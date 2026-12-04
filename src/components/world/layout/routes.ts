import { CatmullRomCurve3, Vector3 } from 'three';

import { wrapAngle } from '../core/math';

import { INNER_RING, OUTER_RING, PLAZA_RADIUS, STREET_ANGLES } from './city';

export interface Route {
  curvature: Float32Array;
  heading: Float32Array;
  length: number;
  samples: number;
  step: number;
  x: Float32Array;
  z: Float32Array;
}

const SAMPLE_STEP = 0.25;

const arc = (
  out: Vector3[],
  r: number,
  from: number,
  to: number,
  step = 2
): void => {
  const span = to - from;
  const n = Math.max(2, Math.ceil((Math.abs(span) * r) / step));
  for (let i = 1; i < n; i += 1) {
    const a = from + (span * i) / n;
    out.push(new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r));
  }
};

const line = (
  out: Vector3[],
  angle: number,
  r0: number,
  r1: number,
  step = 2.5
): void => {
  const n = Math.max(1, Math.ceil(Math.abs(r1 - r0) / step));
  for (let i = 0; i <= n; i += 1) {
    const r = r0 + ((r1 - r0) * i) / n;
    out.push(new Vector3(Math.sin(angle) * r, 0, Math.cos(angle) * r));
  }
};

const offset = (points: Vector3[], amount: number): Vector3[] =>
  points.map((p, i) => {
    const prev = points[(i - 1 + points.length) % points.length] ?? p;
    const next = points[(i + 1) % points.length] ?? p;
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    return new Vector3(p.x - (dz / len) * amount, 0, p.z + (dx / len) * amount);
  });

const sample = (points: Vector3[]): Route => {
  const curve = new CatmullRomCurve3(points, true, 'centripetal', 0.5);
  const length = curve.getLength();
  const samples = Math.ceil(length / SAMPLE_STEP);
  const x = new Float32Array(samples);
  const z = new Float32Array(samples);
  const heading = new Float32Array(samples);
  const curvature = new Float32Array(samples);
  const p = new Vector3();

  for (let i = 0; i < samples; i += 1) {
    curve.getPointAt(i / samples, p);
    x[i] = p.x;
    z[i] = p.z;
  }

  for (let i = 0; i < samples; i += 1) {
    const n = (i + 1) % samples;
    heading[i] = Math.atan2(
      (x[n] ?? 0) - (x[i] ?? 0),
      (z[n] ?? 0) - (z[i] ?? 0)
    );
  }

  const step = length / samples;
  for (let i = 0; i < samples; i += 1) {
    const a = heading[(i - 2 + samples) % samples] ?? 0;
    const b = heading[(i + 2) % samples] ?? 0;
    curvature[i] = -wrapAngle(b - a) / (step * 4);
  }

  return { curvature, heading, length, samples, step, x, z };
};

const blockLoop = (
  a: number,
  b: number,
  lane: number,
  clockwise: boolean
): Route => {
  const sa = STREET_ANGLES[a] ?? 0;
  let sb = STREET_ANGLES[b] ?? 0;
  if (sb <= sa) {
    sb += Math.PI * 2;
  }
  const pts: Vector3[] = [];
  line(pts, sa, INNER_RING, OUTER_RING);
  arc(pts, OUTER_RING, sa, sb);
  line(pts, sb, OUTER_RING, INNER_RING);
  arc(pts, INNER_RING, sb, sa);
  const loop = clockwise ? pts : [...pts].reverse();
  return sample(offset(loop, lane));
};

const ringLoop = (r: number, lane: number, reverse: boolean): Route => {
  const pts: Vector3[] = [];
  arc(pts, r, 0, Math.PI * 2, 2);
  return sample(offset(reverse ? [...pts].reverse() : pts, lane));
};

export const createVehicleRoutes = (): Route[] => [
  ringLoop(OUTER_RING, 0.5, false),
  ringLoop(OUTER_RING, 0.5, true),
  ringLoop(INNER_RING, 0.5, false),
  blockLoop(0, 2, 0.5, true),
  blockLoop(3, 5, 0.5, false),
  blockLoop(5, 0, 0.5, true),
  blockLoop(1, 4, 0.5, false),
];

export const createWalkRoutes = (): Route[] => {
  const side = 1.75;
  return [
    ringLoop(OUTER_RING, side, false),
    ringLoop(OUTER_RING, -side, true),
    ringLoop(INNER_RING, side, true),
    ringLoop(INNER_RING, -side, false),
    ringLoop(PLAZA_RADIUS - 1.2, 0, false),
    blockLoop(0, 1, side, true),
    blockLoop(2, 3, -side, false),
    blockLoop(4, 6, side, true),
    blockLoop(6, 1, -side, false),
  ];
};

export interface RoutePoint {
  curvature: number;
  heading: number;
  x: number;
  z: number;
}

export const sampleRoute = (
  route: Route,
  s: number,
  out: RoutePoint
): RoutePoint => {
  const u = (((s % route.length) + route.length) % route.length) / route.step;
  const i = Math.floor(u) % route.samples;
  const j = (i + 1) % route.samples;
  const t = u - Math.floor(u);
  out.x = (route.x[i] ?? 0) + ((route.x[j] ?? 0) - (route.x[i] ?? 0)) * t;
  out.z = (route.z[i] ?? 0) + ((route.z[j] ?? 0) - (route.z[i] ?? 0)) * t;
  const h0 = route.heading[i] ?? 0;
  out.heading = h0 + wrapAngle((route.heading[j] ?? 0) - h0) * t;
  out.curvature = route.curvature[i] ?? 0;
  return out;
};

export const maxCurvatureAhead = (
  route: Route,
  s: number,
  ahead: number
): number => {
  const start = Math.floor(
    (((s % route.length) + route.length) % route.length) / route.step
  );
  const n = Math.ceil(ahead / route.step);
  let best = 0;
  for (let k = 0; k < n; k += 2) {
    const c = Math.abs(route.curvature[(start + k) % route.samples] ?? 0);
    if (c > best) {
      best = c;
    }
  }
  return best;
};
