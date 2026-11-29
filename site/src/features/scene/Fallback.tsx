// Static SVG of the router composition (core + tool ring + style shell). Shown when WebGL is missing or fails,
// and while the 3D chunk loads, so the hero never looks broken.
import { memo, useId, useMemo } from "react";
import type { SceneState } from "../../mcp/types";
import { fibonacciSphere, LAYOUT, ringAngle } from "./geometry";

/** rim colour of the core per scene state (DESIGN.md tokens) */
export const STATE_RIM: Record<SceneState, string> = {
  idle: "#FF5B1F", thinking: "#FFB547", executing: "#FF5B1F", error: "#FF5A4F", offline: "#6E675D",
};

const S = 15; // svg units per world unit
const cosX = Math.cos(LAYOUT.tiltX), sinX = Math.sin(LAYOUT.tiltX);
const cosZ = Math.cos(LAYOUT.tiltZ), sinZ = Math.sin(LAYOUT.tiltZ);

/** a point on the tilted ring, projected orthographically to svg (y down); z>0 is towards the viewer */
function ringPoint(a: number): [number, number, number] {
  const x = Math.cos(a) * LAYOUT.ring, z = Math.sin(a) * LAYOUT.ring;
  const y = -z * sinX, zz = z * cosX;
  return [(x * cosZ - y * sinZ) * S, -(x * sinZ + y * cosZ) * S, zz];
}

const RING_PATH = Array.from({ length: 73 }, (_, i) => ringPoint((i / 72) * Math.PI * 2))
  .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");

// the core: a stretched hexagonal crystal with facet lines
const CORE = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
  return [Math.cos(a) * LAYOUT.core * S, Math.sin(a) * LAYOUT.core * S * 1.3] as const;
});

interface Props { nodes: string[]; tints: string[]; state: SceneState; activeTool: string | null }

function Fallback({ nodes, tints, state, activeTool }: Props) {
  const dots = useMemo(() => {
    const p = fibonacciSphere(tints.length);
    const ry = 0.6, c = Math.cos(ry), s = Math.sin(ry);
    return tints.map((fill, i) => {
      const x = p[i * 3] ?? 0, y = p[i * 3 + 1] ?? 0, z = p[i * 3 + 2] ?? 0;
      const xr = x * c + z * s, zr = -x * s + z * c;
      return { x: xr * LAYOUT.shell * S, y: -y * LAYOUT.shell * S, r: 0.7 + (zr + 1) * 0.35, o: 0.3 + (zr + 1) * 0.3, fill };
    });
  }, [tints]);
  const glowId = useId();
  const rim = STATE_RIM[state];
  const off = state === "offline";
  return (
    <svg viewBox="-96 -50 192 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-hidden="true"
      style={{ filter: off ? "saturate(0.15)" : undefined, opacity: off ? 0.55 : 1 }}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor={rim} stopOpacity="0.35" />
          <stop offset="1" stopColor={rim} stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.fill} opacity={d.o} />)}
      <circle r={LAYOUT.core * S * 3} fill={`url(#${glowId})`} />
      <path d={RING_PATH} fill="none" stroke="#EDE6DA" strokeOpacity="0.18" strokeWidth="0.35" />
      {nodes.map((name, i) => {
        const [x, y] = ringPoint(ringAngle(i, nodes.length));
        const on = name === activeTool && state === "executing";
        return (
          <g key={name}>
            <line x1={x} y1={y} x2={0} y2={0} stroke={on ? "#FF5B1F" : "#EDE6DA"} strokeOpacity={on ? 0.8 : 0.14} strokeWidth="0.3" />
            {on && <circle cx={x} cy={y} r={4} fill="#FF5B1F" opacity="0.2" />}
            <rect x={x - 1.4} y={y - 1.4} width={2.8} height={2.8} transform={`rotate(45 ${x} ${y})`} fill={on ? "#FF5B1F" : "#CFC6B4"} />
          </g>
        );
      })}
      <polygon points={CORE.map(p => p.join(",")).join(" ")} fill="#1A1815" stroke={rim} strokeWidth="0.6" strokeLinejoin="round" />
      <g stroke="#EDE6DA" strokeOpacity="0.22" strokeWidth="0.3">
        {CORE.map(([x, y], i) => i % 2 === 0 && <line key={i} x1={0} y1={0} x2={x} y2={y} />)}
        <polygon points={CORE.filter((_, i) => i % 2 === 1).map(([x, y]) => `${x * 0.45},${y * 0.45}`).join(" ")} fill="none" />
      </g>
    </svg>
  );
}

export default memo(Fallback);
