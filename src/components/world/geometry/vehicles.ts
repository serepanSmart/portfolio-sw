import {
  type BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  RingGeometry,
  Shape,
} from 'three';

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
  sphere,
  type Vec3,
} from './builder';

export interface FalconParts {
  body: BufferGeometry;
  glow: BufferGeometry | null;
  legs: BufferGeometry;
}

export interface CrawlerParts {
  body: BufferGeometry;
  glow: BufferGeometry | null;
}

const must = (g: BufferGeometry | null): BufferGeometry => {
  if (!g) {
    throw new Error('Empty vehicle geometry');
  }
  return g;
};

const HULL = '#cdc8bd';
const PANEL = '#a39e94';
const TRIM = '#7f7b74';
const DARK = '#4f4b45';
const RUST = '#96684a';
const ENGINE = '#8fd0ff';
const GLASS = '#c6ecff';

const DISC_Z = -0.5;
const DISC_RADIUS = 3.45;

const topOf = (r: number): number => {
  if (r < 1.5) {
    return 0.56;
  }
  return r < 2.3 ? 0.51 : 0.47;
};

let falconCache: FalconParts | null = null;

export const getFalconGeometry = (): FalconParts => {
  if (falconCache) {
    return falconCache;
  }

  const rng = createRng(1977);
  const b = new Builder(rng);
  const g = new Builder(rng);
  const legs = new Builder(rng);
  const onDisc = (r: number, a: number, y: number): Vec3 => {
    const [x, , z] = polar(r, a);
    return [x, y, z + DISC_Z];
  };

  b.add(cyl(DISC_RADIUS, DISC_RADIUS + 0.12, 0.42, 64), HULL, {
    jitter: 0.05,
    noAo: true,
    position: [0, 0, DISC_Z],
  });
  b.add(cyl(DISC_RADIUS + 0.16, DISC_RADIUS + 0.16, 0.1, 64), DARK, {
    noAo: true,
    position: [0, -0.02, DISC_Z],
  });
  b.add(disc(3.1, 0.05, 56), PANEL, {
    noAo: true,
    position: [0, 0.42, DISC_Z],
  });
  b.add(disc(2.3, 0.05, 48), HULL, {
    noAo: true,
    position: [0, 0.46, DISC_Z],
  });
  b.add(disc(1.5, 0.06, 40), PANEL, {
    noAo: true,
    position: [0, 0.5, DISC_Z],
  });

  b.add(dome(0.95, 0.55, 24), HULL, {
    noAo: true,
    position: [0, 0.56, DISC_Z],
  });
  b.add(box(0.34, 0.2, 0.34), DARK, {
    noAo: true,
    position: [0, 1.0, DISC_Z],
  });
  b.add(cyl(0.03, 0.03, 0.8, 6), DARK, {
    noAo: true,
    position: [0.1, 1.12, DISC_Z + 0.1],
    rotation: [Math.PI / 2, 0, 0],
  });
  b.add(cyl(0.03, 0.03, 0.8, 6), DARK, {
    noAo: true,
    position: [-0.1, 1.12, DISC_Z + 0.1],
    rotation: [Math.PI / 2, 0, 0],
  });

  around(18, (a) => {
    b.add(box(0.07, 0.03, 1.05), DARK, {
      noAo: true,
      position: onDisc(2.5, a, 0.47),
      rotation: [0, a, 0],
    });
  });
  around(
    10,
    (a) => {
      b.add(box(0.06, 0.03, 0.8), TRIM, {
        noAo: true,
        position: onDisc(1.9, a, 0.52),
        rotation: [0, a, 0],
      });
    },
    0.2
  );

  for (let i = 0; i < 6; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = 2.45 + rng() * 0.55;
    b.add(disc(0.3 + rng() * 0.5, 0.012, 14), RUST, {
      noAo: true,
      position: onDisc(r, a, 0.475),
    });
  }

  const palette = [PANEL, TRIM, DARK, HULL];

  for (let i = 0; i < 54; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = 1.05 + rng() * 1.95;
    const size = 0.12 + rng() * 0.28;
    b.add(
      box(size, 0.05 + rng() * 0.14, size * (0.6 + rng() * 0.8)),
      palette[Math.floor(rng() * palette.length)] ?? PANEL,
      {
        noAo: true,
        position: onDisc(r, a, topOf(r)),
        rotation: [0, rng() * 3, 0],
      }
    );
  }

  [-1, 1].forEach((s) => {
    b.add(box(1.3, 0.36, 3.2), HULL, {
      jitter: 0.04,
      noAo: true,
      position: [s * 1.65, 0, 1.9],
    });
    b.add(box(0.95, 0.32, 1.9), HULL, {
      jitter: 0.04,
      noAo: true,
      position: [s * 1.5, 0.02, 4.05],
    });
    b.add(cyl(0.45, 0.5, 0.3, 14), PANEL, {
      noAo: true,
      position: [s * 1.5, 0.02, 5.0],
    });
    b.add(box(0.8, 0.04, 3.4), PANEL, {
      noAo: true,
      position: [s * 1.6, 0.36, 2.6],
    });
    b.add(box(0.12, 0.34, 3.5), DARK, {
      noAo: true,
      position: [s * 0.92, 0, 2.1],
    });
    b.add(box(0.5, 0.1, 0.5), TRIM, {
      noAo: true,
      position: [s * 2.0, 0.4, 3.4],
      rotation: [0, 0.4, 0],
    });
  });
  b.add(box(1.7, 0.05, 2.6), DARK, {
    noAo: true,
    position: [0, 0.02, 2.0],
  });

  b.add(box(1.1, 0.32, 0.9), PANEL, {
    noAo: true,
    position: [-3.4, 0, 2.0],
  });
  b.add(cyl(0.4, 0.4, 2.0, 18), HULL, {
    jitter: 0.04,
    noAo: true,
    position: [-3.8, 0.25, 2.3],
    rotation: [Math.PI / 2, 0, 0],
  });
  b.add(cyl(0.13, 0.4, 0.7, 18), PANEL, {
    noAo: true,
    position: [-3.8, 0.25, 3.65],
    rotation: [Math.PI / 2, 0, 0],
  });
  b.add(box(0.44, 0.05, 1.5), DARK, {
    noAo: true,
    position: [-3.8, 0.63, 2.2],
  });
  b.add(cyl(0.42, 0.32, 0.26, 16), DARK, {
    noAo: true,
    position: [-3.8, 0.25, 1.2],
    rotation: [-Math.PI / 2, 0, 0],
  });
  [-0.2, 0, 0.2].forEach((dx) => {
    g.add(box(0.2, 0.15, 0.06), GLASS, {
      noAo: true,
      position: [-3.8 + dx, 0.43, 3.9],
      rotation: [-0.75, 0, 0],
    });
  });
  g.add(cyl(0.26, 0.26, 0.04, 14), ENGINE, {
    noAo: true,
    position: [-3.8, 0.25, 1.05],
    rotation: [-Math.PI / 2, 0, 0],
  });

  b.add(cyl(0.05, 0.06, 0.55, 6), TRIM, {
    noAo: true,
    position: [2.35, 0.42, 1.25],
  });
  b.add(cyl(0.78, 0.78, 0.06, 26), HULL, {
    noAo: true,
    position: [2.35, 0.95, 1.25],
    rotation: [0.12, 0.35, 0],
    scale: [1, 1, 0.68],
  });
  b.add(cyl(0.52, 0.52, 0.05, 20), PANEL, {
    noAo: true,
    position: [2.35, 1.0, 1.25],
    rotation: [0.12, 0.35, 0],
    scale: [1, 1, 0.68],
  });
  b.add(cyl(0.025, 0.025, 0.6, 5), DARK, {
    noAo: true,
    position: [2.35, 1.05, 1.45],
    rotation: [Math.PI / 2 - 0.2, 0, 0],
  });
  g.add(sphere(0.06, 6), '#ff4636', {
    noAo: true,
    position: [2.35, 1.12, 1.65],
  });

  b.add(box(4.4, 0.38, 0.5), DARK, {
    noAo: true,
    position: [0, 0.02, -3.95],
  });
  [-1.5, -0.5, 0.5, 1.5].forEach((x) => {
    b.add(box(0.7, 0.1, 0.3), TRIM, {
      noAo: true,
      position: [x, 0.4, -3.55],
    });
  });

  const rear = Math.PI;
  g.add(
    new RingGeometry(2.85, 3.5, 40, 1, Math.PI / 2 - 1.15, 2.3).rotateX(
      -Math.PI / 2
    ),
    ENGINE,
    { noAo: true, position: [0, 0.465, DISC_Z] }
  );
  g.add(
    new CylinderGeometry(
      DISC_RADIUS + 0.15,
      DISC_RADIUS + 0.15,
      0.2,
      40,
      1,
      true,
      rear - 1.15,
      2.3
    ),
    ENGINE,
    { noAo: true, position: [0, 0.2, DISC_Z] }
  );

  [
    [0, -3.0],
    [2.3, 0.9],
    [-2.3, 0.9],
  ].forEach(([x, z]) => {
    legs.add(cyl(0.07, 0.09, 1.0, 6), DARK, {
      noAo: true,
      position: [x ?? 0, -0.5, z ?? 0],
    });
    legs.add(cyl(0.34, 0.34, 0.065, 10), DARK, {
      noAo: true,
      position: [x ?? 0, -0.5, z ?? 0],
    });
  });

  falconCache = {
    body: must(b.build()),
    glow: g.build(),
    legs: must(legs.build()),
  };
  return falconCache;
};

const CRAWLER_PLATE = '#9b5b33';
const CRAWLER_MID = '#8b4e2b';
const CRAWLER_STAIN = '#7d4426';
const CRAWLER_TREAD = '#4a4037';
const CRAWLER_STEEL = '#6b625a';
const WINDOW = '#ffb85c';

const HULL_WIDTH = 7;
const HULL_LENGTH = 1.5;

const hullProfile = (): BufferGeometry => {
  const shape = new Shape();
  [
    [2.9, 0],
    [3.4, 1.6],
    [4.9, 6.9],
    [-4.7, 6.9],
    [-4.2, 2.2],
    [-3.5, 0],
  ].forEach(([z, y], index) => {
    const zz = (z ?? 0) * HULL_LENGTH;

    if (index === 0) {
      shape.moveTo(zz, y ?? 0);
    } else {
      shape.lineTo(zz, y ?? 0);
    }
  });
  const g = new ExtrudeGeometry(shape, {
    bevelEnabled: false,
    depth: HULL_WIDTH,
  });
  g.translate(0, 0, -HULL_WIDTH / 2);
  g.rotateY(-Math.PI / 2);
  return g;
};

let crawlerCache: CrawlerParts | null = null;

export const getSandcrawlerGeometry = (): CrawlerParts => {
  if (crawlerCache) {
    return crawlerCache;
  }

  const rng = createRng(1138);
  const b = new Builder(rng);
  const g = new Builder(rng);

  [-1, 1].forEach((s) => {
    [-4.2, 3.8].forEach((z) => {
      b.add(adobe(2.2, 2.6, 3.9, 0.96, 0.8), CRAWLER_TREAD, {
        jitter: 0.1,
        position: [s * 3.9, 0, z],
      });
      b.add(box(2.0, 0.22, 3.0), CRAWLER_STEEL, {
        noAo: true,
        position: [s * 3.9, 1.45, z],
      });
    });
  });

  b.add(hullProfile(), CRAWLER_PLATE, {
    jitter: 0.03,
    position: [0, 1.3, 0],
  });

  [-1, 1].forEach((s) => {
    b.add(box(0.1, 1.5, 1.6), CRAWLER_STAIN, {
      noAo: true,
      position: [s * 3.52, 3.0, -0.4],
    });
    [3.4, 5.0, 6.6].forEach((y) => {
      b.add(box(0.06, 0.1, 11.6), CRAWLER_MID, {
        noAo: true,
        position: [s * 3.52, y, -0.3],
      });
    });
  });

  b.add(box(HULL_WIDTH - 0.6, 0.12, 0.06), CRAWLER_MID, {
    noAo: true,
    position: [0, 3.6, -6.33],
  });
  b.add(box(HULL_WIDTH - 0.6, 0.12, 0.06), CRAWLER_MID, {
    noAo: true,
    position: [0, 5.4, -6.65],
  });

  for (let i = 0; i < 6; i += 1) {
    b.add(box(0.14 + rng() * 0.2, 0.7 + rng() * 1.0, 0.04), CRAWLER_STAIN, {
      noAo: true,
      position: [(rng() - 0.5) * 5, 3.0 + rng() * 0.5, -6.4],
    });
  }

  [-2.2, -0.8, 0.8, 2.2].forEach((x) => {
    b.add(cyl(0.28, 0.32, 0.9, 8), CRAWLER_STEEL, {
      noAo: true,
      position: [x, 8.7, -3.6],
    });
    b.add(cyl(0.36, 0.36, 0.08, 8), CRAWLER_TREAD, {
      noAo: true,
      position: [x, 9.2, -3.6],
    });
  });

  b.add(box(2.6, 0.1, 2.0), CRAWLER_TREAD, {
    noAo: true,
    position: [0, 1.2, 5.2],
    rotation: [0.5, 0, 0],
  });

  b.add(box(0.12, 0.12, 4.2), CRAWLER_STEEL, {
    noAo: true,
    position: [2.8, 9.2, -3.6],
    rotation: [0.4, 0, 0],
  });
  b.add(cyl(0.05, 0.05, 2.4, 5), CRAWLER_TREAD, {
    noAo: true,
    position: [-1.8, 9.4, -5.5],
  });
  b.add(cyl(0.45, 0.45, 0.05, 14), CRAWLER_STEEL, {
    noAo: true,
    position: [-1.8, 11.6, -5.5],
    rotation: [0.5, 0, 0],
  });

  [-2.1, -0.7, 0.7, 2.1].forEach((x) => {
    g.add(box(0.9, 0.5, 0.06), WINDOW, {
      noAo: true,
      position: [x, 6.6, 6.7],
      rotation: [0.3, 0, 0],
    });
  });
  [-2.6, 2.6].forEach((x) => {
    g.add(sphere(0.2, 8), '#fff0c8', {
      noAo: true,
      position: [x, 2.4, 4.95],
    });
  });
  g.add(sphere(0.1, 6), '#ff4636', {
    noAo: true,
    position: [-1.8, 11.8, -5.5],
  });

  crawlerCache = { body: must(b.build()), glow: g.build() };
  return crawlerCache;
};
