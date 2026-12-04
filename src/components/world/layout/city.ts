import { DISTRICTS, RING_START, RING_STEP } from '../config/districts';

import { createRng } from '../core/math';

export const PLAZA_RADIUS = 8.6;
export const INNER_RING = 11;
export const OUTER_RING = 28.5;
export const ROAD_HALF_WIDTH = 1.15;
export const CITY_EDGE = 44;
export const STREET_COUNT = DISTRICTS.length - 1;

export const STREET_ANGLES: readonly number[] = Array.from(
  { length: STREET_COUNT },
  (_, i) => RING_START + (i + 0.5) * RING_STEP
);

const distToSegment = (
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number => {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(
    0,
    Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))
  );
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
};

export const distanceToRoad = (x: number, z: number): number => {
  const r = Math.hypot(x, z);
  let best = Math.min(Math.abs(r - INNER_RING), Math.abs(r - OUTER_RING));

  STREET_ANGLES.forEach((a) => {
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    best = Math.min(
      best,
      distToSegment(
        x,
        z,
        sx * INNER_RING,
        sz * INNER_RING,
        sx * CITY_EDGE,
        sz * CITY_EDGE
      )
    );
  });

  return best;
};

export const distanceToDistrict = (x: number, z: number): number => {
  let best = Infinity;

  DISTRICTS.forEach((d) => {
    best = Math.min(
      best,
      Math.hypot(x - d.position[0], z - d.position[1]) - d.radius
    );
  });

  return best;
};

export type FillerKind = 'hut' | 'block' | 'tower' | 'twin' | 'yard';

export interface FillerPlacement {
  kind: FillerKind;
  rotation: number;
  scale: number;
  shade: number;
  x: number;
  z: number;
}

const FOOTPRINT: Record<FillerKind, number> = {
  block: 1.7,
  hut: 1.45,
  tower: 1.25,
  twin: 2.1,
  yard: 2.2,
};

const pickKind = (r: number, roll: number): FillerKind => {
  if (r < 24) {
    if (roll < 0.35) {
      return 'tower';
    }
    return roll < 0.7 ? 'block' : 'hut';
  }

  if (roll < 0.28) {
    return 'hut';
  }
  if (roll < 0.5) {
    return 'block';
  }
  if (roll < 0.66) {
    return 'twin';
  }
  return roll < 0.84 ? 'yard' : 'tower';
};

export const createFillerLayout = (): FillerPlacement[] => {
  const rng = createRng(1977);
  const placed: FillerPlacement[] = [];
  let attempts = 0;

  while (placed.length < 150 && attempts < 9000) {
    attempts += 1;
    const angle = rng() * Math.PI * 2;
    const r = 13 + Math.sqrt(rng()) * (CITY_EDGE - 9);
    const x = Math.sin(angle) * r;
    const z = Math.cos(angle) * r;
    const kind = pickKind(r, rng());
    const scale = 0.85 + rng() * 0.35;
    const foot = FOOTPRINT[kind] * scale;

    if (distanceToRoad(x, z) < ROAD_HALF_WIDTH + foot + 0.5) {
      continue;
    }
    if (distanceToDistrict(x, z) < foot + 1.1) {
      continue;
    }

    const clash = placed.some(
      (p) =>
        Math.hypot(p.x - x, p.z - z) < foot + FOOTPRINT[p.kind] * p.scale + 0.5
    );

    if (clash) {
      continue;
    }

    placed.push({
      kind,
      rotation: Math.atan2(-x, -z) + (rng() - 0.5) * 0.6,
      scale,
      shade: 0.9 + rng() * 0.18,
      x,
      z,
    });
  }

  return placed;
};

export interface LampPlacement {
  x: number;
  z: number;
}

export const createLampLayout = (): LampPlacement[] => {
  const lamps: LampPlacement[] = [];
  const offset = ROAD_HALF_WIDTH + 0.45;

  [INNER_RING + offset, OUTER_RING - offset].forEach((r, ringIndex) => {
    const n = Math.round((Math.PI * 2 * r) / (ringIndex === 0 ? 7 : 11));

    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + 0.1;
      lamps.push({ x: Math.sin(a) * r, z: Math.cos(a) * r });
    }
  });

  STREET_ANGLES.forEach((a, i) => {
    const side = i % 2 === 0 ? 1 : -1;
    const nx = Math.cos(a) * side * offset;
    const nz = -Math.sin(a) * side * offset;

    for (let r = INNER_RING + 5; r < OUTER_RING - 3; r += 7) {
      lamps.push({ x: Math.sin(a) * r + nx, z: Math.cos(a) * r + nz });
    }
  });

  return lamps;
};
