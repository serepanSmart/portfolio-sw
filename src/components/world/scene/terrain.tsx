import { useEffect, useMemo } from 'react';

import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  PlaneGeometry,
} from 'three';

import { useWorldStore } from '@/stores';

import { createRng, fbm, noise2, smoothstep } from '../core/math';
import { adobe, Builder, cyl, dome, ringWall } from '../geometry/builder';
import { PALETTE as P } from '../geometry/palette';
import {
  distanceToRoad,
  INNER_RING,
  OUTER_RING,
  PLAZA_RADIUS,
  ROAD_HALF_WIDTH,
  STREET_ANGLES,
} from '../layout/city';
import { FLAT_RADIUS, groundHeight } from '../layout/ground';

import { getSurface } from './materials';

const SIZE = 420;

const sandA = new Color(P.sandLight);
const sandB = new Color(P.sand);
const sandC = new Color(P.sandDark);
const roadA = new Color(P.road);
const roadEdge = new Color(P.roadEdge);
const plaza = new Color('#ecd0a4');
const tmp = new Color();

const createGround = (): BufferGeometry => {
  const segments = 150;
  const g = new PlaneGeometry(SIZE, SIZE, segments, segments).rotateX(
    -Math.PI / 2
  );
  g.deleteAttribute('uv');
  const pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = groundHeight(x, z);
    pos.setY(i, y);
    const r = Math.hypot(x, z);
    const n = fbm(x * 0.08, z * 0.08, 3);
    const ripple = 0.5 + 0.5 * Math.sin(x * 0.9 + z * 0.35 + n * 5);
    tmp
      .copy(sandB)
      .lerp(sandA, n * 0.9)
      .lerp(sandC, (1 - ripple) * 0.18);

    tmp.multiplyScalar(0.92 + (y / 14) * 0.12);

    if (r < FLAT_RADIUS) {
      const road = distanceToRoad(x, z);
      const onRoad =
        1 - smoothstep(ROAD_HALF_WIDTH - 0.15, ROAD_HALF_WIDTH + 0.35, road);
      const edge =
        smoothstep(ROAD_HALF_WIDTH - 0.3, ROAD_HALF_WIDTH, road) *
        (1 - smoothstep(ROAD_HALF_WIDTH, ROAD_HALF_WIDTH + 0.5, road));
      tmp.lerp(roadA, onRoad).lerp(roadEdge, edge * 0.9);
      const onPlaza = 1 - smoothstep(PLAZA_RADIUS - 0.4, PLAZA_RADIUS + 0.2, r);
      tmp.lerp(plaza, onPlaza * 0.9);
      tmp.multiplyScalar(1 - onRoad * 0.06 * noise2(x * 1.4, z * 1.4));
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
};

const createRocks = (): BufferGeometry | null => {
  const rng = createRng(1138);
  const b = new Builder(rng);

  for (let i = 0; i < 46; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = FLAT_RADIUS + 14 + rng() * 120;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    const w = 4 + rng() * 10;
    const h = 3 + rng() * (r > 110 ? 22 : 10);
    const y = groundHeight(x, z) - 0.8;
    b.add(
      adobe(w, h, w * (0.6 + rng() * 0.6), 0.7 + rng() * 0.2, 0.9),
      rng() > 0.4 ? P.rock : P.rockDark,
      {
        jitter: 0.18,
        position: [x, y, z],
        rotation: [0, rng() * 3, 0],
      }
    );
    if (rng() > 0.5) {
      b.add(adobe(w * 0.6, h * 0.5, w * 0.5, 0.8, 0.6), P.rockDark, {
        jitter: 0.2,
        position: [x + w * 0.5, y, z + 1],
        rotation: [0, rng() * 3, 0],
      });
    }
  }

  for (let i = 0; i < 40; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = OUTER_RING + 4 + rng() * 22;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (distanceToRoad(x, z) < 2.4) {
      continue;
    }
    b.add(dome(0.4 + rng() * 0.7, 0.6, 8), P.rock, {
      jitter: 0.2,
      position: [x, groundHeight(x, z) - 0.05, z],
      rotation: [0, rng() * 3, 0],
    });
  }

  b.add(ringWall(PLAZA_RADIUS - 0.25, PLAZA_RADIUS, 0.16, 64), P.adobeDark, {
    noAo: true,
  });
  b.add(
    ringWall(
      INNER_RING + ROAD_HALF_WIDTH,
      INNER_RING + ROAD_HALF_WIDTH + 0.22,
      0.1,
      64
    ),
    P.adobeDark,
    {
      noAo: true,
    }
  );

  const wallR = OUTER_RING + ROAD_HALF_WIDTH + 0.5;
  for (let i = 0; i < 62; i += 1) {
    const a = (i / 62) * Math.PI * 2;
    const nearStreet = STREET_ANGLES.some((s) => {
      const d = Math.abs(((a - s + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      return d < 0.09;
    });
    if (nearStreet || rng() < 0.12) {
      continue;
    }
    b.add(adobe(2.9, 0.7 + rng() * 0.25, 0.42, 0.9, 0.12), P.adobe, {
      jitter: 0.1,
      position: [Math.sin(a) * wallR, 0, Math.cos(a) * wallR],
      rotation: [0, a, 0],
    });
  }

  [0.8, 2.4, 4].forEach((ang) => {
    const x = Math.sin(ang) * (PLAZA_RADIUS - 1.6);
    const z = Math.cos(ang) * (PLAZA_RADIUS - 1.6);
    b.add(cyl(0.45, 0.5, 0.45, 12), P.adobeDark, { position: [x, 0, z] });
  });

  return b.build();
};

export const Terrain = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const ground = useMemo(() => createGround(), []);
  const rocks = useMemo(() => createRocks(), []);
  const material = getSurface(quality);

  useEffect(
    () => (): void => {
      ground.dispose();
      rocks?.dispose();
    },
    [ground, rocks]
  );

  return (
    <>
      <mesh geometry={ground} material={material} receiveShadow />
      {rocks && (
        <mesh castShadow geometry={rocks} material={material} receiveShadow />
      )}
    </>
  );
};
