import type { BufferGeometry } from 'three';

import type { FillerKind } from '../layout/city';

import { createRng } from '../core/math';

import { adobe, box, Builder, cyl, dome, sphere } from './builder';
import { PALETTE as P } from './palette';

export interface PropGeometry {
  body: BufferGeometry;
  glow: BufferGeometry | null;
}

const must = (g: BufferGeometry | null): BufferGeometry => {
  if (!g) {
    throw new Error('Empty prop geometry');
  }
  return g;
};

const window = (
  glow: Builder,
  x: number,
  y: number,
  z: number,
  ry = 0
): void => {
  glow.add(box(0.26, 0.26, 0.06), P.glowWarm, {
    noAo: true,
    position: [x, y, z],
    rotation: [0, ry, 0],
  });
};

const makeFiller = (kind: FillerKind): PropGeometry => {
  const rng = createRng(kind.length * 97);
  const b = new Builder(rng);
  const g = new Builder(rng);

  switch (kind) {
    case 'hut': {
      b.add(cyl(1.25, 1.35, 0.9, 20), P.adobe);
      b.add(dome(1.25, 0.72, 20), P.adobeLight, { position: [0, 0.88, 0] });
      b.add(adobe(0.9, 1, 0.8, 0.85, 0.2), P.adobe, { position: [0, 0, 1.15] });
      b.add(box(0.5, 0.75, 0.06), P.door, {
        noAo: true,
        position: [0, 0, 1.56],
      });
      window(g, 0.85, 0.6, 0.9, 0.75);
      break;
    }
    case 'block': {
      b.add(adobe(2.6, 1.8, 2.2, 0.86, 0.3), P.adobe);
      b.add(adobe(1.2, 0.8, 1.1, 0.86, 0.2), P.adobeDark, {
        position: [0.5, 1.75, -0.3],
      });
      b.add(cyl(0.18, 0.22, 0.5, 8), P.adobeDark, {
        position: [-0.8, 1.75, 0.4],
      });
      b.add(box(0.6, 1, 0.06), P.door, {
        noAo: true,
        position: [-0.5, 0, 1.0],
      });
      window(g, 0.6, 1.1, 1.0);
      window(g, 1.12, 1.05, 0.2, Math.PI / 2);
      break;
    }
    case 'tower': {
      b.add(adobe(1.8, 3.4, 1.8, 0.78, 0.3), P.adobeLight);
      b.add(dome(0.75, 0.8, 16), P.adobe, { position: [0, 3.38, 0] });
      b.add(cyl(0.04, 0.04, 1.1, 5), P.metalDark, {
        noAo: true,
        position: [0.3, 3.9, 0.1],
      });
      b.add(box(0.55, 1, 0.06), P.door, { noAo: true, position: [0, 0, 0.88] });
      window(g, 0, 2.2, 0.74);
      window(g, 0.7, 1.6, 0, Math.PI / 2);
      break;
    }
    case 'twin': {
      [-1, 1].forEach((side, i) => {
        const r = i === 0 ? 1.15 : 0.95;
        b.add(cyl(r, r * 1.05, 0.9, 20), P.adobe, {
          position: [side * 1.05, 0, 0],
        });
        b.add(dome(r, 0.75, 20), P.adobeLight, {
          position: [side * 1.05, 0.88, 0],
        });
      });
      b.add(adobe(1.2, 0.9, 1.6, 0.9, 0.2), P.adobeDark, {
        position: [0, 0, 0.2],
      });
      b.add(box(0.5, 0.7, 0.06), P.door, {
        noAo: true,
        position: [0, 0, 1.02],
      });
      window(g, -1.05, 0.6, 1.12);
      window(g, 1.05, 0.55, 0.93);
      break;
    }
    case 'yard': {
      [
        [0, 1.9, 4, 0.3],
        [0, -1.9, 4, 0.3],
        [-1.9, 0, 0.3, 4],
        [1.9, 0, 0.3, 4],
      ].forEach(([x, z, w, d]) => {
        b.add(adobe(w, 0.9, d, 0.94, 0.08), P.adobeDark, {
          position: [x, 0, z],
        });
      });
      b.add(cyl(1, 1.05, 0.8, 18), P.adobe, { position: [-0.7, 0, -0.6] });
      b.add(dome(1, 0.7, 18), P.adobeLight, { position: [-0.7, 0.78, -0.6] });
      [0.6, 1.6].forEach((x) => {
        b.add(cyl(0.04, 0.04, 1.4, 5), P.metalDark, { position: [x, 0, 1.4] });
      });
      b.add(box(1.4, 0.05, 1.3), P.cloth[1] ?? P.rust, {
        noAo: true,
        position: [1.1, 1.4, 0.85],
        rotation: [0.2, 0, 0],
      });
      b.add(cyl(0.25, 0.25, 0.5, 10), P.metal, { position: [1.2, 0, -1.2] });
      window(g, -0.7, 0.55, 0.42);
      break;
    }
    default:
      break;
  }

  return { body: must(b.build()), glow: g.build() };
};

const fillerCache = new Map<FillerKind, PropGeometry>();

export const getFillerGeometry = (kind: FillerKind): PropGeometry => {
  const cached = fillerCache.get(kind);
  if (cached) {
    return cached;
  }
  const built = makeFiller(kind);
  fillerCache.set(kind, built);
  return built;
};

let lampCache: PropGeometry | null = null;

export const getLampGeometry = (): PropGeometry => {
  if (lampCache) {
    return lampCache;
  }
  const b = new Builder();
  const g = new Builder();
  b.add(cyl(0.18, 0.24, 0.3, 8), P.adobeDark);
  b.add(cyl(0.06, 0.08, 1.7, 6), P.metal, { position: [0, 0.3, 0] });
  b.add(box(0.36, 0.08, 0.14), P.metalDark, {
    noAo: true,
    position: [0, 1.95, 0],
  });
  g.add(box(0.26, 0.08, 0.12), P.glowWarm, {
    noAo: true,
    position: [0, 1.88, 0],
  });
  lampCache = { body: must(b.build()), glow: g.build() };
  return lampCache;
};

let speederCache: PropGeometry | null = null;

export const getSpeederGeometry = (): PropGeometry => {
  if (speederCache) {
    return speederCache;
  }
  const b = new Builder();
  const g = new Builder();
  b.add(adobe(1.05, 0.36, 2.2, 0.75, 0.16), P.metal, { noAo: true });
  b.add(adobe(0.8, 0.12, 0.9, 0.9, 0.05), P.metalDark, {
    noAo: true,
    position: [0, 0.34, -0.15],
  });
  b.add(box(0.7, 0.18, 0.08), P.window, {
    noAo: true,
    position: [0, 0.38, 0.38],
    rotation: [-0.6, 0, 0],
  });
  [-0.42, 0, 0.42].forEach((x, i) => {
    const y = i === 1 ? 0.55 : 0.32;
    b.add(cyl(0.15, 0.17, 0.75, 10), P.metalDark, {
      noAo: true,
      position: [x, y, -0.95],
      rotation: [Math.PI / 2, 0, 0],
    });
    g.add(cyl(0.11, 0.11, 0.04, 10), P.glowCool, {
      noAo: true,
      position: [x, y, -1.34],
      rotation: [Math.PI / 2, 0, 0],
    });
  });
  g.add(box(0.12, 0.06, 0.04), P.glowWarm, {
    noAo: true,
    position: [-0.32, 0.2, 1.1],
  });
  g.add(box(0.12, 0.06, 0.04), P.glowWarm, {
    noAo: true,
    position: [0.32, 0.2, 1.1],
  });
  speederCache = { body: must(b.build()), glow: g.build() };
  return speederCache;
};

let swoopCache: PropGeometry | null = null;

export const getSwoopGeometry = (): PropGeometry => {
  if (swoopCache) {
    return swoopCache;
  }
  const b = new Builder();
  const g = new Builder();
  b.add(cyl(0.2, 0.26, 1.5, 10), P.rust, {
    noAo: true,
    position: [0, 0.3, 0.25],
    rotation: [Math.PI / 2, 0, 0],
  });
  b.add(adobe(0.3, 0.12, 0.8, 0.8, 0.04), P.metalDark, {
    noAo: true,
    position: [0, 0.48, -0.45],
  });
  b.add(box(0.9, 0.05, 0.14), P.metalDark, {
    noAo: true,
    position: [0, 0.35, 0.9],
  });
  g.add(cyl(0.16, 0.16, 0.04, 10), P.glowCool, {
    noAo: true,
    position: [0, 0.3, -0.52],
    rotation: [Math.PI / 2, 0, 0],
  });
  swoopCache = { body: must(b.build()), glow: g.build() };
  return swoopCache;
};

let walkerCache: BufferGeometry | null = null;

export const getWalkerGeometry = (): BufferGeometry => {
  if (walkerCache) {
    return walkerCache;
  }
  const b = new Builder();
  b.add(cyl(0.14, 0.27, 0.78, 10), '#ffffff', { noAo: true });
  b.add(cyl(0.16, 0.15, 0.14, 10), '#ffffff', {
    noAo: true,
    position: [0, 0.74, 0],
  });
  b.add(sphere(0.14, 10), '#e0c2a0', { noAo: true, position: [0, 0.98, 0.02] });
  b.add(dome(0.17, 1.1, 10), '#ffffff', {
    noAo: true,
    position: [0, 0.96, -0.03],
  });
  walkerCache = must(b.build());
  return walkerCache;
};

let jawaCache: BufferGeometry | null = null;

export const getJawaGeometry = (): BufferGeometry => {
  if (jawaCache) {
    return jawaCache;
  }
  const b = new Builder();
  b.add(cyl(0.1, 0.2, 0.5, 8), '#6b4a2b', { noAo: true });
  b.add(cyl(0.02, 0.12, 0.22, 8), '#5a3c22', {
    noAo: true,
    position: [0, 0.48, 0],
  });
  b.add(sphere(0.035, 4), '#ffd84a', {
    noAo: true,
    position: [-0.045, 0.56, 0.08],
  });
  b.add(sphere(0.035, 4), '#ffd84a', {
    noAo: true,
    position: [0.045, 0.56, 0.08],
  });
  jawaCache = must(b.build());
  return jawaCache;
};

let shadowBlob: BufferGeometry | null = null;

export const getBlobGeometry = (): BufferGeometry => {
  if (shadowBlob) {
    return shadowBlob;
  }
  const b = new Builder();
  b.add(cyl(1, 1, 0.001, 16), '#000000', { noAo: true });
  shadowBlob = must(b.build());
  return shadowBlob;
};

export interface GreenAlienParts {
  body: BufferGeometry;
  legL: BufferGeometry;
  legR: BufferGeometry;
}

// Top of leg (hip joint) sits at y = GREEN_HIP_H; leg hangs downward from there.
export const GREEN_HIP_H = 0.42;

const makeLeg = (xOffset: number): BufferGeometry => {
  const lb = new Builder();
  // cyl already translates bottom to y=0, so position at y=-GREEN_HIP_H
  // puts the top (pivot) at y=0 in mesh space.
  lb.add(cyl(0.045, 0.05, GREEN_HIP_H, 6), '#3d3a33', {
    noAo: true,
    position: [xOffset, -GREEN_HIP_H, 0],
  });
  return must(lb.build());
};

let greenAlienCache: GreenAlienParts | null = null;

export const getGreenAlienGeometry = (): GreenAlienParts => {
  if (greenAlienCache) {
    return greenAlienCache;
  }
  const skin = '#5aa84a';
  const b = new Builder();
  // Body only — legs are separate meshes so they can be animated independently.
  b.add(cyl(0.12, 0.16, 0.44, 10), '#8a6f4a', {
    noAo: true,
    position: [0, 0.4, 0],
  });
  b.add(box(0.36, 0.06, 0.2), '#5a4a32', {
    noAo: true,
    position: [0, 0.78, 0],
  });
  b.add(cyl(0.05, 0.06, 0.08, 8), skin, { noAo: true, position: [0, 0.82, 0] });
  b.add(sphere(0.14, 12), skin, {
    noAo: true,
    position: [0, 1.0, 0],
    scale: [0.9, 1.25, 1],
  });
  [0.08, 0.16, 0.24].forEach((y, i) => {
    b.add(box(0.03, 0.05, 0.16 - i * 0.03), '#3f7a34', {
      noAo: true,
      position: [0, 1.0 + y, -0.02 - i * 0.03],
    });
  });
  [-1, 1].forEach((s) => {
    b.add(box(0.06, 0.02, 0.02), '#f2d24a', {
      noAo: true,
      position: [s * 0.05, 1.03, 0.13],
    });
  });
  greenAlienCache = {
    body: must(b.build()),
    legL: makeLeg(-0.07),
    legR: makeLeg(0.07),
  };
  return greenAlienCache;
};

let blueAlienCache: BufferGeometry | null = null;

export const getBlueAlienGeometry = (): BufferGeometry => {
  if (blueAlienCache) {
    return blueAlienCache;
  }
  const skin = '#4a8ed6';
  const b = new Builder();
  b.add(cyl(0.12, 0.26, 0.78, 12), '#5b3a6e', { noAo: true });
  b.add(cyl(0.16, 0.14, 0.12, 10), '#7e5a92', {
    noAo: true,
    position: [0, 0.72, 0],
  });
  b.add(sphere(0.135, 12), skin, { noAo: true, position: [0, 0.98, 0.02] });
  b.add(dome(0.17, 0.9, 12), '#7e5a92', {
    noAo: true,
    position: [0, 0.98, -0.04],
  });
  [-1, 1].forEach((s) => {
    b.add(box(0.03, 0.16, 0.22), skin, {
      noAo: true,
      position: [s * 0.17, 1.02, -0.02],
      rotation: [0.3, 0, s * 0.5],
    });
    b.add(sphere(0.024, 5), '#f4f0e0', {
      noAo: true,
      position: [s * 0.05, 1.0, 0.14],
    });
  });
  blueAlienCache = must(b.build());
  return blueAlienCache;
};

export interface SlugParts {
  body: BufferGeometry;
  tail: BufferGeometry;
}

let slugCache: SlugParts | null = null;

export const getSandSlugGeometry = (): SlugParts => {
  if (slugCache) {
    return slugCache;
  }
  const skin = '#a3864f';
  const belly = '#d1b78a';
  const b = new Builder();
  b.add(sphere(0.85, 16), skin, {
    noAo: true,
    position: [0, 0.7, 0],
    scale: [1, 0.8, 1.25],
  });
  b.add(sphere(0.6, 14), belly, {
    noAo: true,
    position: [0, 0.5, 0.55],
    scale: [1, 0.6, 0.8],
  });
  b.add(sphere(0.55, 14), skin, {
    noAo: true,
    position: [0, 1.15, 0.7],
    scale: [1.1, 0.7, 0.9],
  });
  [-0.45, -0.15, 0.15, 0.45].forEach((x, i) => {
    b.add(cyl(0.04, 0.12, 0.5 - Math.abs(x) * 0.3, 6), '#7a5f35', {
      noAo: true,
      position: [x, 1.1 + (i % 2) * 0.05, -0.1],
      rotation: [-0.35, 0, x * 0.4],
    });
  });
  b.add(box(0.6, 0.05, 0.06), '#3b2a1c', {
    noAo: true,
    position: [0, 1.0, 1.18],
  });

  const t = new Builder();
  [
    [0.62, 0.44, -0.45],
    [0.48, 0.32, -0.95],
    [0.34, 0.22, -1.38],
    [0.2, 0.13, -1.74],
  ].forEach(([r, y, z]) => {
    t.add(sphere(r, 12), skin, {
      noAo: true,
      position: [0, y, z],
      scale: [1, 0.72, 1.1],
    });
  });

  slugCache = { body: must(b.build()), tail: must(t.build()) };
  return slugCache;
};
