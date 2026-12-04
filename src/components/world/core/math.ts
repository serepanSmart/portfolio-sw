export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const damp = (
  current: number,
  target: number,
  lambda: number,
  dt: number
): number => current + (target - current) * (1 - Math.exp(-lambda * dt));

export const wrapAngle = (a: number): number => {
  const twoPi = Math.PI * 2;
  let r = (a + Math.PI) % twoPi;

  if (r < 0) {
    r += twoPi;
  }

  return r - Math.PI;
};

export const dampAngle = (
  current: number,
  target: number,
  lambda: number,
  dt: number
): number =>
  current + wrapAngle(target - current) * (1 - Math.exp(-lambda * dt));

export const createRng = (seed: number): (() => number) => {
  let a = seed >>> 0;

  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hash2 = (x: number, z: number): number => {
  const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return h - Math.floor(h);
};

export const noise2 = (x: number, z: number): number => {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
};

export const fbm = (x: number, z: number, octaves = 4): number => {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i += 1) {
    sum += noise2(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }

  return sum / norm;
};
