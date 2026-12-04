import { type BufferGeometry, TorusGeometry } from 'three';

import type { BuildingKind } from '@/models';

import { createRng } from '../core/math';

import {
  adobe,
  around,
  box,
  Builder,
  cyl,
  disc,
  dome,
  polar,
  ringWall,
  sphere,
} from './builder';
import { PALETTE as P } from './palette';

export interface BuildingGeometry {
  body: BufferGeometry | null;
  glow: BufferGeometry | null;
}

interface Kit {
  body: Builder;
  glow: Builder;
  rng: () => number;
}

const makeKit = (seed: number): Kit => {
  const rng = createRng(seed);
  return { body: new Builder(rng), glow: new Builder(rng), rng };
};

const finish = (kit: Kit): BuildingGeometry => ({
  body: kit.body.build(),
  glow: kit.glow.build(),
});

const doorway = (
  kit: Kit,
  x: number,
  z: number,
  w = 0.9,
  h = 1.3,
  ry = 0
): void => {
  const dx = Math.sin(ry);
  const dz = Math.cos(ry);
  const px = x * Math.cos(ry) + z * dx;
  const pz = -x * Math.sin(ry) + z * dz;
  kit.body.add(box(w, h - w / 2, 0.12), P.door, {
    noAo: true,
    position: [px, 0, pz],
    rotation: [0, ry, 0],
  });
  kit.body.add(cyl(w / 2, w / 2, 0.12, 14), P.door, {
    noAo: true,
    position: [px, h - w / 2, pz],
    rotation: [Math.PI / 2, ry, 0],
  });
  kit.glow.add(box(w * 0.7, 0.08, 0.05), P.glowWarm, {
    noAo: true,
    position: [px + dx * 0.05, h * 0.55, pz + dz * 0.05],
    rotation: [0, ry, 0],
  });
};

const porthole = (
  kit: Kit,
  pos: [number, number, number],
  ry: number,
  r = 0.2
): void => {
  kit.glow.add(cyl(r, r, 0.08, 10), P.glowWarm, {
    noAo: true,
    position: pos,
    rotation: [Math.PI / 2, ry, 0],
  });
};

const vent = (kit: Kit, x: number, y: number, z: number, s = 1): void => {
  kit.body.add(cyl(0.22 * s, 0.26 * s, 0.6 * s, 10), P.adobeDark, {
    position: [x, y, z],
  });
  kit.body.add(cyl(0.3 * s, 0.3 * s, 0.08 * s, 10), P.metalDark, {
    noAo: true,
    position: [x, y + 0.6 * s, z],
  });
};

const vaporator = (kit: Kit, x: number, z: number, h = 3.2): void => {
  const b = kit.body;
  b.add(cyl(0.16, 0.22, h, 10), P.metal, { position: [x, 0, z] });
  [0.35, 0.55, 0.78].forEach((t, i) => {
    b.add(cyl(0.34 - i * 0.05, 0.34 - i * 0.05, 0.12, 12), P.metalDark, {
      noAo: true,
      position: [x, h * t, z],
    });
  });
  b.add(cyl(0.05, 0.05, 0.6, 6), P.metalDark, {
    noAo: true,
    position: [x, h, z],
  });
  around(3, (a) => {
    const [ox, , oz] = polar(0.55, a);
    b.add(cyl(0.035, 0.035, 0.9, 5), P.metalDark, {
      position: [x + ox * 0.5, 0, z + oz * 0.5],
      rotation: [Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45],
    });
  });
  kit.glow.add(sphere(0.07, 6), P.beacon, {
    noAo: true,
    position: [x, h + 0.6, z],
  });
};

const controlTower = (): BuildingGeometry => {
  const kit = makeKit(11);
  const b = kit.body;
  b.add(adobe(9, 1.6, 9, 0.92, 0.5), P.adobe, {
    rotation: [0, Math.PI / 4, 0],
  });
  b.add(dome(3.6, 0.55, 28), P.adobeLight, { position: [0, 1.55, 0] });
  b.add(cyl(0.95, 1.5, 7.2, 22), P.adobeLight, { position: [0, 1.6, 0] });
  around(4, (a) => {
    b.add(cyl(0.18, 0.3, 6.2, 8), P.adobeDark, {
      position: polar(1.35, a, 1.6),
      rotation: [0, a, 0],
    });
  });
  b.add(cyl(2.4, 1.2, 0.7, 30), P.adobe, { position: [0, 8.6, 0] });
  b.add(cyl(2.55, 2.4, 0.18, 30), P.adobeDark, { position: [0, 9.3, 0] });
  b.add(dome(1.7, 0.5, 24), P.adobeLight, { position: [0, 9.48, 0] });
  b.add(cyl(0.05, 0.08, 1.6, 6), P.metalDark, {
    noAo: true,
    position: [0.6, 10.2, 0.2],
  });
  b.add(cyl(0.04, 0.06, 1.1, 6), P.metalDark, {
    noAo: true,
    position: [-0.7, 10.1, -0.3],
  });
  kit.glow.add(cyl(2.42, 2.42, 0.22, 30, true), P.glowCool, {
    noAo: true,
    position: [0, 8.95, 0],
  });
  kit.glow.add(sphere(0.12, 8), P.beacon, {
    noAo: true,
    position: [0.6, 11.85, 0.2],
  });
  around(
    4,
    (a) => {
      const [x, , z] = polar(3.75, a);
      porthole(kit, [x, 1.05, z], a, 0.14);
    },
    Math.PI / 4
  );
  around(4, (a) => {
    vent(kit, ...polar(2.9, a, 1.5));
  });
  around(4, (a) => {
    const [x, , z] = polar(4.38, a);
    kit.body.add(box(1.1, 1.15, 0.14), P.door, {
      noAo: true,
      position: [x, 0, z],
      rotation: [0, a, 0],
    });
  });
  return finish(kit);
};

const cantina = (): BuildingGeometry => {
  const kit = makeKit(21);
  const b = kit.body;
  b.add(cyl(3.5, 3.7, 1.1, 36), P.adobe);
  b.add(dome(3.4, 0.62, 36), P.adobeLight, { position: [0, 1.05, 0] });
  [
    [3.42, 1.05],
    [2.9, 2.0],
  ].forEach(([r, y]) => {
    b.add(ringWall(r * 0.97, r * 1.02, 0.16, 40), P.adobeDark, {
      noAo: true,
      position: [0, y, 0],
    });
  });
  b.add(cyl(0.7, 0.9, 0.7, 16), P.adobe, { position: [0, 3, 0] });
  b.add(dome(0.7, 0.6, 16), P.adobeLight, { position: [0, 3.7, 0] });
  [
    [-3.2, -1.6, 1.5],
    [3.1, -1.9, 1.3],
    [0.3, -3.4, 1.4],
  ].forEach(([x, z, r]) => {
    b.add(cyl(r, r * 1.05, 0.7, 24), P.adobe, {
      jitter: 0.06,
      position: [x, 0, z],
    });
    b.add(dome(r, 0.7, 22), P.adobeLight, {
      jitter: 0.05,
      position: [x, 0.68, z],
    });
  });
  b.add(adobe(2.2, 1.9, 2.6, 0.82, 0.35), P.adobe, { position: [0, 0, 3.2] });
  b.add(cyl(1.1, 1.1, 2.6, 18, false), P.adobeLight, {
    position: [0, 1.9, 1.9],
    rotation: [Math.PI / 2, 0, 0],
    scale: [1, 1, 0.45],
  });
  doorway(kit, 0, 4.52, 0.95, 1.45);
  around(
    6,
    (a) => {
      porthole(kit, polar(3.72, a, 0.62), a, 0.17);
    },
    Math.PI / 6
  );
  vent(kit, -1.6, 2.1, 1.2, 0.9);
  vent(kit, 1.9, 1.9, -0.6, 0.8);
  kit.glow.add(box(1.4, 0.18, 0.06), P.glowCool, {
    noAo: true,
    position: [0, 2.2, 4.5],
  });
  return finish(kit);
};

const bazaar = (): BuildingGeometry => {
  const kit = makeKit(31);
  const b = kit.body;
  const { rng } = kit;
  b.add(adobe(8.5, 2.4, 2.4, 0.9, 0.3), P.adobe, { position: [0, 0, -2.2] });
  b.add(adobe(2.4, 3.6, 2.4, 0.84, 0.3), P.adobeLight, {
    position: [-3.3, 0, -2.3],
  });
  b.add(dome(1.05, 0.7, 18), P.adobeLight, { position: [-3.3, 3.55, -2.3] });
  b.add(adobe(2, 3, 2, 0.84, 0.3), P.adobeLight, { position: [3.4, 0, -2.4] });
  for (let i = 0; i < 4; i += 1) {
    const x = -3 + i * 2;
    const cloth = P.cloth[i % P.cloth.length] ?? P.rust;
    b.add(box(1.5, 0.75, 0.8), P.adobeDark, {
      jitter: 0.1,
      position: [x, 0, 0.3],
    });
    [-0.7, 0.7].forEach((ox) => {
      b.add(cyl(0.05, 0.05, 1.9, 5), P.metalDark, { position: [x + ox, 0, 1] });
    });
    b.add(box(1.8, 0.06, 2.2), cloth, {
      noAo: true,
      position: [x, 1.95, 0],
      rotation: [0.28, 0, 0],
    });
    for (let k = 0; k < 3; k += 1) {
      b.add(box(0.28, 0.24, 0.28), rng() > 0.5 ? P.metal : P.rust, {
        jitter: 0.2,
        position: [x - 0.45 + k * 0.45, 0.75, 0.3],
        rotation: [0, rng(), 0],
      });
    }
    kit.glow.add(sphere(0.09, 6), P.glowWarm, {
      noAo: true,
      position: [x, 1.72, 0.9],
    });
  }
  for (let i = 0; i < 9; i += 1) {
    const x = -4 + rng() * 8;
    const z = 1.8 + rng() * 1.8;
    if (rng() > 0.5) {
      b.add(box(0.5, 0.5, 0.5), P.rust, {
        jitter: 0.3,
        position: [x, 0, z],
        rotation: [0, rng() * 3, 0],
      });
    } else {
      b.add(cyl(0.22, 0.22, 0.6, 10), P.metal, {
        jitter: 0.3,
        position: [x, 0, z],
      });
    }
  }
  [-2, 0, 2].forEach((x) => {
    doorway(kit, x, -0.98, 0.8, 1.35);
  });
  [-3.3, 3.4].forEach((x) => {
    porthole(kit, [x, 2.6, -1.05], 0, 0.18);
  });
  return finish(kit);
};

const dockingBay = (): BuildingGeometry => {
  const kit = makeKit(41);
  const b = kit.body;
  b.add(ringWall(5.1, 6, 2.2, 48), P.adobe);
  b.add(disc(5.15, 0.05, 48), P.sandDark, { noAo: true });
  b.add(ringWall(1.8, 2.15, 0.06, 32), P.roadEdge, {
    noAo: true,
    position: [0, 0.05, 0],
  });
  around(
    10,
    (a) => {
      b.add(adobe(0.9, 2.5, 1.2, 0.7, 0.2), P.adobeDark, {
        position: polar(6.1, a),
        rotation: [0, a, 0],
      });
    },
    0.31
  );
  b.add(adobe(3.4, 3, 1.5, 0.9, 0.3), P.adobeLight, { position: [0, 0, 5.6] });
  doorway(kit, 0, 6.38, 1.6, 2.2);
  b.add(box(0.2, 3.4, 0.2), P.metalDark, { position: [-4.3, 0, -2.4] });
  b.add(box(2.6, 0.18, 0.4), P.metalDark, { position: [-3.1, 3.3, -2.4] });
  [
    [3.6, -2.8],
    [4.2, -1.2],
  ].forEach(([x, z]) => {
    b.add(cyl(0.45, 0.45, 1.4, 14), P.metal, { position: [x, 0, z] });
    b.add(dome(0.45, 0.6, 14), P.metal, { position: [x, 1.4, z] });
  });
  around(16, (a) => {
    kit.glow.add(box(0.28, 0.1, 0.1), P.glowWarm, {
      noAo: true,
      position: polar(5.55, a, 2.25),
      rotation: [0, a, 0],
    });
  });
  around(8, (a) => {
    kit.glow.add(box(0.5, 0.03, 0.18), P.glowCool, {
      noAo: true,
      position: polar(3.4, a, 0.06),
      rotation: [0, a, 0],
    });
  });
  return finish(kit);
};

const homestead = (): BuildingGeometry => {
  const kit = makeKit(71);
  const b = kit.body;
  b.add(ringWall(2.4, 2.9, 0.5, 32), P.adobeDark);
  b.add(disc(2.45, 0.04, 32), P.sandDark, { noAo: true });
  b.add(cyl(1.3, 1.4, 1, 24), P.adobe, { position: [-3.6, 0, 1.6] });
  b.add(dome(1.3, 0.85, 24), P.adobeLight, { position: [-3.6, 1, 1.6] });
  doorway(kit, -3.6, 2.9, 0.8, 1.2);
  b.add(adobe(1.8, 1.3, 1.8, 0.85, 0.3), P.adobe, { position: [3.4, 0, -1.8] });
  b.add(dome(0.85, 0.6, 16), P.adobeLight, { position: [3.4, 1.28, -1.8] });
  porthole(kit, [3.4, 0.8, -0.88], 0, 0.15);
  [
    [2.6, 2.4, 3.4],
    [4.4, 1.2, 2.8],
    [-1.6, -3.6, 3.6],
    [0.8, -4.2, 3],
    [-4.4, -2.2, 2.6],
  ].forEach(([x, z, h]) => {
    vaporator(kit, x, z, h);
  });
  return finish(kit);
};

const commsTower = (): BuildingGeometry => {
  const kit = makeKit(81);
  const b = kit.body;
  b.add(cyl(2.2, 2.6, 1.1, 24), P.adobe);
  b.add(dome(2.2, 0.4, 24), P.adobeLight, { position: [0, 1.08, 0] });
  const h = 10;
  around(3, (a) => {
    const [x, , z] = polar(0.9, a);
    b.add(cyl(0.06, 0.11, h, 6), P.metal, {
      position: [x, 1.3, z],
      rotation: [Math.cos(a) * -0.085, 0, Math.sin(a) * 0.085],
    });
  });
  for (let i = 1; i < 7; i += 1) {
    const y = 1.3 + (i / 7) * h;
    const r = 0.9 - (i / 7) * 0.85;
    b.add(cyl(r + 0.05, r + 0.05, 0.08, 12, true), P.metalDark, {
      noAo: true,
      position: [0, y, 0],
    });
  }
  b.add(dome(1.1, 0.35, 18), P.metal, {
    noAo: true,
    position: [0.2, 7.8, 0.4],
    rotation: [-1.9, 0, 0],
  });
  b.add(dome(0.7, 0.35, 14), P.metal, {
    noAo: true,
    position: [-0.3, 5.4, -0.2],
    rotation: [-1.5, 2.2, 0],
  });
  doorway(kit, 0, 2.48, 0.9, 1);
  kit.glow.add(sphere(0.16, 8), P.beacon, {
    noAo: true,
    position: [0, 11.4, 0],
  });
  kit.glow.add(sphere(0.1, 6), P.beacon, { noAo: true, position: [0, 6.6, 0] });
  around(
    5,
    (a) => {
      porthole(kit, polar(2.45, a, 0.62), a, 0.14);
    },
    0.6
  );
  return finish(kit);
};

const kenobiHut = (): BuildingGeometry => {
  const kit = makeKit(91);
  const b = kit.body;
  const { rng } = kit;
  b.add(cyl(2.2, 2.35, 1.1, 28), P.adobe, { jitter: 0.04 });
  b.add(dome(2.25, 0.82, 28), P.adobeLight, { position: [0, 1.05, 0] });
  b.add(ringWall(2.1, 2.3, 0.14, 32), P.adobeDark, {
    noAo: true,
    position: [0, 1.0, 0],
  });
  b.add(adobe(1.5, 1.2, 1.7, 0.84, 0.3), P.adobe, { position: [2.5, 0, 0.9] });
  b.add(dome(0.85, 0.65, 18), P.adobeLight, { position: [2.5, 1.18, 0.9] });
  doorway(kit, 0, 2.3, 0.9, 1.5);
  b.add(box(2.4, 0.08, 1.4), P.cloth[2] ?? P.rust, {
    noAo: true,
    position: [-2.6, 1.3, 1.3],
    rotation: [0.2, 0.2, 0],
  });
  [-3.6, -1.6].forEach((x) => {
    b.add(cyl(0.05, 0.05, 1.35, 5), P.metalDark, { position: [x, 0, 1.9] });
  });
  [
    [-5.2, -3.4, 3.4, 3.4],
    [-2.6, -5.6, 2.6, 2.8],
    [-6.6, -0.8, 2.2, 2.4],
  ].forEach(([x, z, h, w]) => {
    b.add(adobe(w, h, w * 0.8, 0.7, 0.9), rng() > 0.5 ? P.rock : P.rockDark, {
      jitter: 0.18,
      position: [x, 0, z],
      rotation: [0, rng() * 3, 0],
    });
  });
  vaporator(kit, 3.6, -1.6, 2.6);
  b.add(cyl(0.3, 0.34, 0.5, 10), P.metal, { position: [-2.4, 0, 3] });
  kit.glow.add(sphere(0.18, 8), P.glowCool, {
    noAo: true,
    position: [0, 3.9, 0],
  });
  kit.glow.add(cyl(0.34, 0.34, 0.08, 14), P.glowCool, {
    noAo: true,
    position: [-2.4, 0.5, 3],
  });
  return finish(kit);
};

const canyon = (): BuildingGeometry => {
  const kit = makeKit(101);
  const b = kit.body;
  const { rng } = kit;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 5; i += 1) {
      const z = -5.6 + i * 2.8;
      const h = 3 + rng() * 3.4 + (i === 2 ? 0.6 : 0);
      const w = 3 + rng() * 1.6;
      b.add(adobe(w, h, 3.4 + rng() * 1.2, 0.72 + rng() * 0.15, 0.9), P.rock, {
        jitter: 0.2,
        position: [side * (3.5 + rng() * 0.5), 0, z],
        rotation: [0, rng() * 0.5, 0],
      });
      if (rng() > 0.4) {
        b.add(adobe(w * 0.6, h * 0.55, w * 0.5, 0.8, 0.7), P.rockDark, {
          jitter: 0.2,
          position: [side * (5.2 + rng() * 0.6), 0, z + 0.4],
          rotation: [0, rng() * 3, 0],
        });
      }
    }
  });
  const archY = 5.4;
  b.add(new TorusGeometry(3.2, 0.85, 8, 20, Math.PI), P.rockDark, {
    jitter: 0.1,
    position: [0, archY - 3.2, -0.2],
    rotation: [0, 0, 0],
  });
  b.add(box(1.6, archY - 3.2, 1.7), P.rockDark, {
    jitter: 0.1,
    position: [-3.2, 0, -0.2],
  });
  b.add(box(1.6, archY - 3.2, 1.7), P.rockDark, {
    jitter: 0.1,
    position: [3.2, 0, -0.2],
  });
  for (let i = 0; i < 9; i += 1) {
    b.add(dome(0.3 + rng() * 0.55, 0.65, 8), P.rock, {
      jitter: 0.25,
      position: [(rng() - 0.5) * 4, 0, -5 + rng() * 10],
      rotation: [0, rng() * 3, 0],
    });
  }
  kit.glow.add(sphere(0.14, 8), P.glowWarm, {
    noAo: true,
    position: [0, archY + 1.1, -0.2],
  });
  return finish(kit);
};

const FACTORIES: Record<BuildingKind, () => BuildingGeometry> = {
  bazaar,
  canyon,
  cantina,
  'comms-tower': commsTower,
  'control-tower': controlTower,
  'docking-bay': dockingBay,
  homestead,
  'kenobi-hut': kenobiHut,
};

const cache = new Map<BuildingKind, BuildingGeometry>();

export const getBuildingGeometry = (kind: BuildingKind): BuildingGeometry => {
  const cached = cache.get(kind);

  if (cached) {
    return cached;
  }

  const built = FACTORIES[kind]();
  cache.set(kind, built);
  return built;
};
