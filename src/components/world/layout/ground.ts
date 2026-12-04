import { fbm, smoothstep } from '../core/math';

import { CITY_EDGE } from './city';

export const FLAT_RADIUS = CITY_EDGE + 4;

export const groundHeight = (x: number, z: number): number => {
  const r = Math.hypot(x, z);
  const rise = smoothstep(FLAT_RADIUS, FLAT_RADIUS + 50, r);
  const dunes =
    Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2.2) * 2.6 +
    fbm(x * 0.02, z * 0.02, 4) * 9;
  return rise * dunes;
};
