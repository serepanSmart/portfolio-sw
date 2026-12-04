import type { BufferGeometry } from 'three';

import { box, Builder, cyl, dome, sphere } from './builder';
import { PALETTE as P } from './palette';

export interface AstromechParts {
  body: BufferGeometry;
  head: BufferGeometry;
}

const must = (g: BufferGeometry | null): BufferGeometry => {
  if (!g) {
    throw new Error('Empty droid geometry');
  }
  return g;
};

let astromech: AstromechParts | null = null;

export const getAstromechGeometry = (): AstromechParts => {
  if (astromech) {
    return astromech;
  }
  const body = new Builder();
  body.add(cyl(0.2, 0.19, 0.42, 14), '#e9edf2', {
    noAo: true,
    position: [0, -0.42, 0],
  });
  body.add(box(0.3, 0.06, 0.06), '#2f5fb8', {
    noAo: true,
    position: [0, -0.18, 0.18],
  });
  body.add(box(0.18, 0.1, 0.04), '#2f5fb8', {
    noAo: true,
    position: [0, -0.32, 0.19],
  });
  [-1, 1].forEach((s) => {
    body.add(box(0.07, 0.48, 0.12), '#c9ced6', {
      noAo: true,
      position: [s * 0.24, -0.5, 0],
    });
    body.add(box(0.12, 0.06, 0.2), '#8f96a0', {
      noAo: true,
      position: [s * 0.24, -0.5, 0],
    });
  });
  body.add(box(0.1, 0.12, 0.1), '#8f96a0', {
    noAo: true,
    position: [0, -0.5, 0],
  });

  const head = new Builder();
  head.add(dome(0.2, 0.85, 16), '#c8ced8', { noAo: true });
  head.add(box(0.16, 0.05, 0.05), '#2f5fb8', {
    noAo: true,
    position: [0, 0.08, 0.16],
  });
  head.add(cyl(0.035, 0.035, 0.05, 8), '#121418', {
    noAo: true,
    position: [0.06, 0.1, 0.17],
    rotation: [Math.PI / 2, 0, 0],
  });
  head.add(sphere(0.022, 5), '#ff3b30', {
    noAo: true,
    position: [-0.07, 0.12, 0.16],
  });

  astromech = { body: must(body.build()), head: must(head.build()) };
  return astromech;
};

let mouse: BufferGeometry | null = null;

export const getMouseDroidGeometry = (): BufferGeometry => {
  if (mouse) {
    return mouse;
  }
  const b = new Builder();
  b.add(box(0.26, 0.12, 0.4), '#1d1f22', { noAo: true });
  b.add(box(0.22, 0.06, 0.3), '#3a3e44', {
    noAo: true,
    position: [0, 0.12, -0.02],
  });
  b.add(box(0.06, 0.04, 0.06), '#ff3b30', {
    noAo: true,
    position: [0.07, 0.08, 0.2],
  });
  mouse = must(b.build());
  return mouse;
};

let gonk: BufferGeometry | null = null;

export const getGonkGeometry = (): BufferGeometry => {
  if (gonk) {
    return gonk;
  }
  const b = new Builder();
  [-0.14, 0.14].forEach((x) => {
    b.add(box(0.1, 0.22, 0.16), P.metalDark, {
      noAo: true,
      position: [x, 0, 0],
    });
  });
  b.add(box(0.48, 0.5, 0.4), '#8b8270', { noAo: true, position: [0, 0.2, 0] });
  b.add(box(0.5, 0.06, 0.42), '#6e6656', { noAo: true, position: [0, 0.7, 0] });
  b.add(box(0.2, 0.08, 0.04), '#31302b', {
    noAo: true,
    position: [0, 0.46, 0.21],
  });
  gonk = must(b.build());
  return gonk;
};
