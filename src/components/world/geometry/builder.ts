import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { smoothstep } from '../core/math';

export type Vec3 = [number, number, number];

export interface Transform {
  position?: Vec3;
  rotation?: Vec3;
  scale?: Vec3 | number;
}

interface AddOptions extends Transform {
  noAo?: boolean;
  jitter?: number;
}

const matrix = new Matrix4();
const quaternion = new Quaternion();
const euler = new Euler();
const position = new Vector3();
const scale = new Vector3();
const tint = new Color();

const UNUSED_ATTRIBUTES = ['uv', 'uv1', 'uv2'];

const toTransformMatrix = (t: Transform): Matrix4 => {
  const [px, py, pz] = t.position ?? [0, 0, 0];
  const [rx, ry, rz] = t.rotation ?? [0, 0, 0];
  const s = t.scale ?? 1;
  position.set(px, py, pz);
  quaternion.setFromEuler(euler.set(rx, ry, rz, 'YXZ'));

  if (typeof s === 'number') {
    scale.set(s, s, s);
  } else {
    scale.set(s[0], s[1], s[2]);
  }

  return matrix.compose(position, quaternion, scale);
};

export class Builder {
  private readonly parts: BufferGeometry[] = [];

  constructor(private readonly rng: () => number = Math.random) {}

  add(source: BufferGeometry, color: string, options: AddOptions = {}): this {
    const geometry = source.index ? source.toNonIndexed() : source.clone();
    source.dispose();

    UNUSED_ATTRIBUTES.forEach((name) => {
      if (geometry.hasAttribute(name)) {
        geometry.deleteAttribute(name);
      }
    });

    if (!geometry.hasAttribute('normal')) {
      geometry.computeVertexNormals();
    }

    geometry.applyMatrix4(toTransformMatrix(options));

    const pos = geometry.getAttribute('position');
    const colors = new Float32Array(pos.count * 3);
    const jitter = options.jitter ?? 0;
    tint.set(color).multiplyScalar(1 - jitter / 2 + this.rng() * jitter);

    for (let i = 0; i < pos.count; i += 1) {
      const ao = options.noAo
        ? 1
        : 0.68 + 0.32 * smoothstep(0, 1.6, pos.getY(i));
      colors[i * 3] = tint.r * ao;
      colors[i * 3 + 1] = tint.g * ao;
      colors[i * 3 + 2] = tint.b * ao;
    }

    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    this.parts.push(geometry);
    return this;
  }

  addMerged(source: BufferGeometry | null, t: Transform = {}): this {
    if (source) {
      const geometry = source.clone();
      geometry.applyMatrix4(toTransformMatrix(t));
      this.parts.push(geometry);
    }

    return this;
  }

  get isEmpty(): boolean {
    return this.parts.length === 0;
  }

  build(): BufferGeometry | null {
    if (this.parts.length === 0) {
      return null;
    }

    const merged = mergeGeometries(this.parts, false);
    this.parts.forEach((p) => {
      p.dispose();
    });
    this.parts.length = 0;
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    return merged;
  }
}

export const box = (w: number, h: number, d: number): BufferGeometry =>
  new BoxGeometry(w, h, d).translate(0, h / 2, 0);

export const adobe = (
  w: number,
  h: number,
  d: number,
  taper = 0.86,
  radius = 0.22
): BufferGeometry => {
  const r = Math.min(radius, w / 4, h / 4, d / 4);
  const g = new RoundedBoxGeometry(w, h, d, 2, r).translate(0, h / 2, 0);
  const pos = g.getAttribute('position');

  for (let i = 0; i < pos.count; i += 1) {
    const k = 1 + (taper - 1) * (pos.getY(i) / h);
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }

  g.computeVertexNormals();
  return g;
};

export const cyl = (
  rTop: number,
  rBottom: number,
  h: number,
  segments = 20,
  open = false
): BufferGeometry =>
  new CylinderGeometry(rTop, rBottom, h, segments, 1, open).translate(
    0,
    h / 2,
    0
  );

export const dome = (r: number, squash = 1, segments = 20): BufferGeometry =>
  new SphereGeometry(
    r,
    segments,
    Math.max(5, Math.round(segments / 2.4)),
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  ).scale(1, squash, 1);

export const sphere = (r: number, segments = 12): BufferGeometry =>
  new SphereGeometry(r, segments, Math.max(4, Math.round(segments * 0.6)));

export const ringWall = (
  rInner: number,
  rOuter: number,
  h: number,
  segments = 40
): BufferGeometry =>
  new LatheGeometry(
    [
      new Vector2(rInner, 0),
      new Vector2(rOuter, 0),
      new Vector2(rOuter * 0.985, h),
      new Vector2(rInner * 1.01, h),
      new Vector2(rInner, 0),
    ],
    segments
  );

export const disc = (r: number, h = 0.06, segments = 36): BufferGeometry =>
  cyl(r, r, h, segments);

export const around = (
  n: number,
  fn: (angle: number, index: number) => void,
  offset = 0
): void => {
  for (let i = 0; i < n; i += 1) {
    fn(offset + (i / n) * Math.PI * 2, i);
  }
};

export const polar = (r: number, a: number, y = 0): Vec3 => [
  Math.sin(a) * r,
  y,
  Math.cos(a) * r,
];
