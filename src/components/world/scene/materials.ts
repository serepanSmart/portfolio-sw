import {
  Color,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three';

import type { Quality } from '@/models';

export type SurfaceMaterial = MeshLambertMaterial | MeshStandardMaterial;

const surfaceCache = new Map<string, SurfaceMaterial>();

const makeSurface = (quality: Quality): SurfaceMaterial =>
  quality === 'high'
    ? new MeshStandardMaterial({
        metalness: 0,
        roughness: 0.92,
        vertexColors: true,
      })
    : new MeshLambertMaterial({ vertexColors: true });

export const getSurface = (quality: Quality): SurfaceMaterial => {
  const key = `surface:${quality}`;
  const cached = surfaceCache.get(key);
  if (cached) {
    return cached;
  }
  const m = makeSurface(quality);
  surfaceCache.set(key, m);
  return m;
};

export const createTintableSurface = (quality: Quality): SurfaceMaterial =>
  makeSurface(quality);

export const glowMaterial = new MeshBasicMaterial({
  color: new Color('#5a4030'),
  vertexColors: true,
});

export const blobMaterial = new MeshBasicMaterial({
  color: '#000000',
  depthWrite: false,
  opacity: 0.22,
  transparent: true,
});

export const disposeAll = (materials: Material[]): void => {
  materials.forEach((m) => {
    m.dispose();
  });
};
