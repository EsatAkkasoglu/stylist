// Pure layout for the router scene, shared by the WebGL rig and the SVG fallback so both draw one composition.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** n points spread evenly on the unit sphere (Fibonacci lattice), packed x,y,z. Offset rows, so n=1 works. */
export function fibonacciSphere(n: number): Float32Array {
  const count = Math.max(0, Math.floor(n));
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * i + 1) / count;
    const r = Math.sqrt(1 - y * y);
    const t = i * GOLDEN_ANGLE;
    out[i * 3] = Math.cos(t) * r;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(t) * r;
  }
  return out;
}

/** angle of tool node i of n on the orbit ring, starting at the front */
export const ringAngle = (i: number, n: number) => (i / Math.max(1, n)) * Math.PI * 2 + Math.PI / 2;

/** scene dimensions in world units */
export const LAYOUT = { core: 0.62, ring: 1.95, shell: 3.05, tiltX: 0.42, tiltZ: -0.2 } as const;

/** keep a style tint readable as a dot on the #0B0A09 page: same hue, lightness lifted to at least `minL` */
export function visibleTint(hex: string, minL = 0.55): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m?.[1]) return "#A79F92";
  const v = parseInt(m[1], 16);
  const r = (v >> 16 & 255) / 255, g = (v >> 8 & 255) / 255, b = (v & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (l >= minL) return `#${m[1].toUpperCase()}`;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const c = (1 - Math.abs(2 * minL - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), o = minL - c / 2;
  const [R, G, B] = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x];
  return "#" + [R, G, B].map(n => Math.round((n + o) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}
