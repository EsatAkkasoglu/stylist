// The WebGL router: faceted core, tilted ring of tool nodes with lines to the core, Fibonacci shell of style points.
// All motion runs in one useFrame on refs; state changes are damped per frame, never snapped (except reduced motion).
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "motion/react";
import type { SceneState } from "../../mcp/types";
import { toolMeta } from "../../data/tools";
import { fibonacciSphere, LAYOUT, ringAngle } from "./geometry";
import { STATE_RIM } from "./Fallback";

export interface SceneProps {
  nodes: string[];
  tints: string[];
  state: SceneState;
  pulse: { tool: string; at: number } | null;
  reduced: boolean;
  labels: boolean;
  low: boolean;
}
type LabelRefs = RefObject<(HTMLSpanElement | null)[]>;

interface Params { intensity: number; glow: number; spin: number; desat: number; dim: number; throb: number }
const PARAMS: Record<SceneState, Params> = {
  idle: { intensity: 0.75, glow: 0.22, spin: 0.12, desat: 0, dim: 1, throb: 0 },
  thinking: { intensity: 0.95, glow: 0.42, spin: 0.38, desat: 0, dim: 1, throb: 1 },
  executing: { intensity: 1.1, glow: 0.45, spin: 0.22, desat: 0, dim: 1, throb: 0 },
  error: { intensity: 1.05, glow: 0.4, spin: 0.12, desat: 0, dim: 1, throb: 0 },
  offline: { intensity: 0.3, glow: 0.04, spin: 0.012, desat: 1, dim: 0.5, throb: 0 },
};
const BONE = new THREE.Color("#EDE6DA");
const BONE_2 = new THREE.Color("#A79F92");
const SIGNAL = new THREE.Color("#FF5B1F");
const PULSES = 3;
const STILL_T = 2.4; // the frozen moment drawn under reduced motion

const CORE_VERT = /* glsl */ `
varying vec3 vView;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vView = mv.xyz; gl_Position = projectionMatrix * mv; }`;
// flat facets from screen-space derivatives, quantised (toon) key light, fresnel rim in the state colour
const CORE_FRAG = /* glsl */ `
uniform vec3 uRim; uniform float uIntensity; uniform float uDesat; uniform float uDim;
varying vec3 vView;
void main() {
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 v = normalize(-vView);
  float ndl = max(dot(n, normalize(vec3(-0.45, 0.75, 0.55))), 0.0);
  vec3 base = mix(vec3(0.012, 0.010, 0.009), vec3(0.12, 0.105, 0.09), floor(ndl * 4.0) / 4.0);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 col = base + uRim * (fres * uIntensity * 1.15 + 0.025 * uIntensity);
  col = mix(col, vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), uDesat) * uDim;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
// style points: per-point drift, depth fade, round soft dots
const PTS_VERT = /* glsl */ `
attribute vec3 aColor; attribute float aPhase;
uniform float uTime; uniform float uSize; uniform float uPR;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec3 p = position * (1.0 + 0.025 * sin(uTime * 0.35 + aPhase))
    + vec3(sin(uTime * 0.21 + aPhase * 1.7), cos(uTime * 0.17 + aPhase * 2.3), sin(uTime * 0.19 + aPhase)) * 0.05;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * uPR * (8.6 / -mv.z);
  vAlpha = mix(0.28, 1.0, smoothstep(-12.0, -5.8, mv.z));
  vColor = aColor;
  gl_Position = projectionMatrix * mv;
}`;
const PTS_FRAG = /* glsl */ `
uniform float uDesat; uniform float uDim;
varying vec3 vColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.18, d) * vAlpha * 0.9;
  vec3 c = mix(vColor, vec3(dot(vColor, vec3(0.2126, 0.7152, 0.0722))), uDesat) * uDim;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

/** soft round glow, drawn locally (no remote textures) */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.25, "rgba(255,255,255,0.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const spriteMat = (map: THREE.Texture) =>
  new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });

/** stepped noise in [0,1) for the error flicker */
const hash = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

function Rig({ nodes, tints, state, pulse, reduced, labels, low, labelEls }: SceneProps & { labelEls: LabelRefs }) {
  const { camera, size, invalidate } = useThree();
  const dpr = useThree(s => s.viewport.dpr);
  const n = nodes.length;

  // ---- static resources ----
  const res = useMemo(() => {
    const tex = glowTexture();
    const ico = new THREE.IcosahedronGeometry(LAYOUT.core, 0);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERT, fragmentShader: CORE_FRAG,
      uniforms: { uRim: { value: new THREE.Color(STATE_RIM.idle) }, uIntensity: { value: 0.75 }, uDesat: { value: 0 }, uDim: { value: 1 } },
    });
    const edges = new THREE.EdgesGeometry(ico);
    const edgeMat = new THREE.LineBasicMaterial({ color: BONE, transparent: true, opacity: 0.22, depthWrite: false });
    const cage = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(LAYOUT.core * 1.9, 1));
    const cageMat = new THREE.LineBasicMaterial({ color: BONE, transparent: true, opacity: 0.05, depthWrite: false });
    const seg = low ? 64 : 160;
    const ring = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: seg }, (_, i) => new THREE.Vector3(Math.cos((i / seg) * Math.PI * 2) * LAYOUT.ring, 0, Math.sin((i / seg) * Math.PI * 2) * LAYOUT.ring)));
    const ringMat = new THREE.LineBasicMaterial({ color: BONE, transparent: true, opacity: 0.16, depthWrite: false });
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    const coreGlow = spriteMat(tex);
    const pulseMats = Array.from({ length: PULSES }, () => spriteMat(tex));
    return { tex, ico, coreMat, edges, edgeMat, cage, cageMat, ring, ringMat, nodeGeo, coreGlow, pulseMats };
  }, [low]);

  // ---- per-node resources ----
  const nodeRes = useMemo(() => {
    const pos = Array.from({ length: n }, (_, i) => {
      const a = ringAngle(i, n);
      return new THREE.Vector3(Math.cos(a) * LAYOUT.ring, 0, Math.sin(a) * LAYOUT.ring);
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos.flatMap(p => [p.x, p.y, p.z, 0, 0, 0])), 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const mats = pos.map(() => new THREE.MeshBasicMaterial({ color: BONE_2.clone() }));
    const halos = pos.map(() => spriteMat(res.tex));
    return { pos, lineGeo, lineMat, mats, halos, glow: new Float32Array(n) };
  }, [n, res.tex]);

  // ---- style points ----
  const pts = useMemo(() => {
    const unit = fibonacciSphere(tints.length);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(unit.map(v => v * LAYOUT.shell), 3));
    const col = new Float32Array(tints.length * 3), phase = new Float32Array(tints.length), c = new THREE.Color();
    tints.forEach((hex, i) => { c.set(hex); col.set([c.r, c.g, c.b], i * 3); phase[i] = (i * 2.399) % (Math.PI * 2); });
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: PTS_VERT, fragmentShader: PTS_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: STILL_T }, uSize: { value: low ? 6 : 9 }, uPR: { value: 1 }, uDesat: { value: 0 }, uDim: { value: 1 } },
    });
    return { geo, mat };
  }, [tints, low]);

  useEffect(() => () => {
    Object.values(res).forEach(r => (Array.isArray(r) ? r.forEach(m => m.dispose()) : r.dispose()));
  }, [res]);
  useEffect(() => () => {
    nodeRes.lineGeo.dispose(); nodeRes.lineMat.dispose();
    nodeRes.mats.forEach(m => m.dispose()); nodeRes.halos.forEach(m => m.dispose());
  }, [nodeRes]);
  useEffect(() => () => { pts.geo.dispose(); pts.mat.dispose(); }, [pts]);

  // ---- camera: keep the ring in frame on narrow screens ----
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.set(0, 0.25, Math.min(17, 8.6 * Math.max(1, 1.25 / aspect)));
    camera.lookAt(0, 0, 0);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  // ---- pointer parallax, mouse only (the hero layers text over the canvas, so listen on window) ----
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reduced) { mouse.current = { x: 0, y: 0 }; return; }
    const on = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [reduced]);

  // ---- pulse envelope: a call that resolves within a frame still shows one visible shot ----
  const mountedAt = useRef(Date.now());
  const shotUntil = useRef(0);
  useEffect(() => {
    if (pulse && pulse.at > mountedAt.current - 300) shotUntil.current = performance.now() + 1100;
  }, [pulse]);
  const active = pulse ? nodes.indexOf(pulse.tool) : -1;

  // demand mode (reduced motion) draws only when asked
  useEffect(() => { invalidate(); }, [state, pulse, tints, nodes, reduced, labels, invalidate]);

  // ---- refs ----
  const rig = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const cage = useRef<THREE.LineSegments>(null);
  const spin = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Group>(null);
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const halos = useRef<(THREE.Sprite | null)[]>([]);
  const pulseSprites = useRef<(THREE.Sprite | null)[]>([]);
  const glowSprite = useRef<THREE.Sprite>(null);
  const live = useRef({ ...PARAMS.idle, rim: new THREE.Color(STATE_RIM.idle), err: 0, exec: 0, t: STILL_T, angle: 0.6 });
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), c: new THREE.Color(), rim: new THREE.Color() }), []);

  useFrame((_, delta) => {
    const L = live.current, P = PARAMS[state];
    const dt = Math.min(delta, 0.05);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    const damp = (key: keyof Params) => { L[key] += (P[key] - L[key]) * k; };
    (["intensity", "glow", "spin", "desat", "dim", "throb"] as const).forEach(damp);
    L.rim.lerp(tmp.rim.set(STATE_RIM[state]), k);
    L.err += ((state === "error" ? 1 : 0) - L.err) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
    const firing = active >= 0 && (state === "executing" || (!reduced && performance.now() < shotUntil.current));
    L.exec += ((firing ? 1 : 0) - L.exec) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
    if (!reduced) { L.t += dt; L.angle += L.spin * dt; }
    const t = L.t;

    // rig: pointer parallax, a few degrees
    if (rig.current) {
      const m = mouse.current, kp = reduced ? 1 : 1 - Math.exp(-dt * 2.5);
      rig.current.rotation.x += (m.y * 0.07 - rig.current.rotation.x) * kp;
      rig.current.rotation.y += (m.x * 0.1 - rig.current.rotation.y) * kp;
    }

    // core: breathing, thinking throb, error flicker + jitter
    const breath = 1 + 0.022 * Math.sin(t * 1.1) * L.dim;
    const throb = L.throb * (0.5 + 0.5 * Math.sin(t * 4.2));
    const flicker = L.err > 0.02 ? 1 - L.err * 0.75 * (hash(Math.floor(t * 18)) > 0.55 ? 1 : 0) : 1;
    const intensity = (L.intensity + throb * 0.7 + L.exec * 0.3) * flicker;
    if (core.current) {
      core.current.rotation.y = L.angle * 1.4;
      core.current.rotation.x = Math.sin(t * 0.3) * 0.18;
      core.current.scale.set(breath, breath * 1.28, breath);
      const j = reduced ? 0 : L.err * 0.045;
      core.current.position.set((hash(t * 31) - 0.5) * j, (hash(t * 17 + 3) - 0.5) * j, 0);
    }
    if (cage.current) cage.current.rotation.set(-t * 0.05, -L.angle * 0.7, 0);
    const u = res.coreMat.uniforms;
    (u.uRim!.value as THREE.Color).copy(L.rim);
    u.uIntensity!.value = intensity;
    u.uDesat!.value = L.desat;
    u.uDim!.value = L.dim;
    res.edgeMat.opacity = 0.22 * L.dim;
    res.cageMat.opacity = 0.05 * L.dim;
    res.ringMat.opacity = 0.16 * L.dim;
    if (glowSprite.current) {
      res.coreGlow.color.copy(L.rim);
      res.coreGlow.opacity = (L.glow + throb * 0.35 + L.exec * 0.2) * flicker;
      const s = 3.4 * breath * (1 + throb * 0.12);
      glowSprite.current.scale.set(s, s, 1);
    }

    // ring + nodes + lines
    if (spin.current) spin.current.rotation.y = L.angle * 0.55;
    const colors = nodeRes.lineGeo.getAttribute("color") as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const g0 = nodeRes.glow[i] ?? 0;
      const g = g0 + ((i === active ? L.exec : 0) - g0) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
      nodeRes.glow[i] = g;
      tmp.c.copy(BONE_2).lerp(SIGNAL, g).multiplyScalar(L.dim);
      nodeRes.mats[i]?.color.copy(tmp.c);
      const halo = halos.current[i], hm = nodeRes.halos[i];
      if (halo && hm) {
        hm.color.copy(SIGNAL);
        hm.opacity = 0.06 * L.dim + g * 0.6;
        const hs = 0.42 + g * 0.22;
        halo.scale.set(hs, hs, 1);
      }
      tmp.c.copy(BONE).multiplyScalar(0.16 * L.dim).lerp(SIGNAL, g * 0.85);
      colors.setXYZ(i * 2, tmp.c.r, tmp.c.g, tmp.c.b);
      tmp.c.copy(BONE).multiplyScalar(0.05 * L.dim).lerp(SIGNAL, g * 0.5);
      colors.setXYZ(i * 2 + 1, tmp.c.r, tmp.c.g, tmp.c.b);
      // labels: projected to the overlay, fading on the far side of the ring
      const el = labels ? labelEls.current[i] : null, mesh = nodeMeshes.current[i];
      if (el && mesh) {
        mesh.getWorldPosition(tmp.v);
        const op = Math.max(g, THREE.MathUtils.smoothstep(tmp.v.z, -LAYOUT.ring * 0.15, LAYOUT.ring * 0.55)) * (0.5 + 0.5 * L.dim);
        tmp.v.project(camera);
        el.style.transform = `translate3d(${((tmp.v.x + 1) / 2 * size.width).toFixed(1)}px, ${((1 - tmp.v.y) / 2 * size.height).toFixed(1)}px, 0) translate(-50%, calc(-100% - 14px))`;
        el.style.opacity = op.toFixed(2);
      }
    }
    colors.needsUpdate = true;

    // light pulses: node -> core along the active line
    const from = active >= 0 ? nodeRes.pos[active] : undefined;
    for (let p = 0; p < PULSES; p++) {
      const sp = pulseSprites.current[p], pm = res.pulseMats[p];
      if (!sp || !pm) continue;
      const tp = (t * 0.9 + p / PULSES) % 1;
      if (from) sp.position.copy(from).multiplyScalar(1 - tp);
      pm.color.copy(SIGNAL);
      pm.opacity = from ? L.exec * Math.sin(Math.PI * tp) : 0;
      sp.scale.setScalar(0.26 * (0.6 + 0.4 * Math.sin(Math.PI * tp)));
    }

    // style shell: slow drift
    if (shell.current) shell.current.rotation.set(0.12, L.angle * 0.22 + 0.6, 0);
    const pu = pts.mat.uniforms;
    pu.uTime!.value = t;
    pu.uPR!.value = dpr;
    pu.uDesat!.value = L.desat;
    pu.uDim!.value = 0.2 + 0.8 * L.dim * L.dim;
  });

  return (
    <group ref={rig}>
      <sprite ref={glowSprite} material={res.coreGlow} renderOrder={-1} />
      <group ref={core}>
        <mesh geometry={res.ico} material={res.coreMat} />
        <lineSegments geometry={res.edges} material={res.edgeMat} scale={1.002} />
      </group>
      <lineSegments ref={cage} geometry={res.cage} material={res.cageMat} />
      <group rotation={[0, 0, LAYOUT.tiltZ]}>
        <group rotation={[LAYOUT.tiltX, 0, 0]}>
          <group ref={spin}>
            <lineLoop geometry={res.ring} material={res.ringMat} />
            <lineSegments geometry={nodeRes.lineGeo} material={nodeRes.lineMat} />
            {nodes.map((name, i) => {
              const p = nodeRes.pos[i];
              if (!p) return null;
              return (
                <group key={name} position={p}>
                  <mesh ref={el => { nodeMeshes.current[i] = el; }} geometry={res.nodeGeo} material={nodeRes.mats[i]} />
                  <sprite ref={el => { halos.current[i] = el; }} material={nodeRes.halos[i]} />
                </group>
              );
            })}
            {Array.from({ length: PULSES }, (_, p) => (
              <sprite key={p} ref={el => { pulseSprites.current[p] = el; }} material={res.pulseMats[p]} />
            ))}
          </group>
        </group>
      </group>
      <group ref={shell}>
        <points geometry={pts.geo} material={pts.mat} />
      </group>
    </group>
  );
}

export default function GLScene(props: SceneProps & { frameloop: "always" | "demand" | "never"; onLost: () => void }) {
  const { frameloop, onLost, ...rest } = props;
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.64, ease: [0.16, 1, 0.3, 1] }}>
      <Canvas
        flat
        frameloop={frameloop}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
        camera={{ fov: 36, near: 0.1, far: 60, position: [0, 0.25, 8.6] }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); onLost(); }, { once: true });
        }}
      >
        <Rig {...rest} labelEls={labelEls} />
      </Canvas>
      {rest.labels && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {rest.nodes.map((name, i) => (
            <span
              key={name}
              ref={el => { labelEls.current[i] = el; }}
              className="absolute top-0 left-0 flex flex-col items-center whitespace-nowrap font-mono text-[11px] leading-tight opacity-0 will-change-transform select-none"
            >
              <span className="text-bone">{toolMeta(name).tr}</span>
              <span className="text-bone-2">{name}</span>
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
