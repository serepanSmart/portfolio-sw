import { useLayoutEffect, useMemo, useRef } from 'react';

import { Color, type InstancedMesh, Matrix4, Object3D } from 'three';

import { useWorldStore } from '@/stores';

import {
  createFillerLayout,
  createLampLayout,
  type FillerKind,
  type FillerPlacement,
} from '../layout/city';
import { getFillerGeometry, getLampGeometry } from '../geometry/props';

import { getSurface, glowMaterial } from './materials';

const KINDS: readonly FillerKind[] = ['hut', 'block', 'tower', 'twin', 'yard'];

const dummy = new Object3D();
const color = new Color();

const writeMatrices = (
  mesh: InstancedMesh | null,
  items: readonly FillerPlacement[],
  withColor: boolean
): void => {
  if (!mesh) {
    return;
  }

  items.forEach((p, i) => {
    dummy.position.set(p.x, 0, p.z);
    dummy.rotation.set(0, p.rotation, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    if (withColor) {
      mesh.setColorAt(i, color.setScalar(p.shade));
    }
  });

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.computeBoundingSphere();
};

interface GroupProps {
  items: readonly FillerPlacement[];
  kind: FillerKind;
}

const FillerGroup = ({ items, kind }: GroupProps): React.JSX.Element | null => {
  const quality = useWorldStore((s) => s.quality);
  const body = useRef<InstancedMesh>(null);
  const glow = useRef<InstancedMesh>(null);
  const geometry = getFillerGeometry(kind);

  useLayoutEffect(() => {
    writeMatrices(body.current, items, true);
    writeMatrices(glow.current, items, false);
  }, [items, quality]);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      <instancedMesh
        ref={body}
        args={[geometry.body, undefined, items.length]}
        material={getSurface(quality)}
        castShadow
        receiveShadow
      />
      {geometry.glow && (
        <instancedMesh
          ref={glow}
          args={[geometry.glow, glowMaterial, items.length]}
        />
      )}
    </>
  );
};

const Lamps = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const lamps = useMemo(() => createLampLayout(), []);
  const body = useRef<InstancedMesh>(null);
  const glow = useRef<InstancedMesh>(null);
  const geometry = getLampGeometry();

  useLayoutEffect(() => {
    const m = new Matrix4();
    lamps.forEach((l, i) => {
      dummy.position.set(l.x, 0, l.z);
      dummy.rotation.set(0, Math.atan2(l.x, l.z), 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      m.copy(dummy.matrix);
      body.current?.setMatrixAt(i, m);
      glow.current?.setMatrixAt(i, m);
    });
    [body.current, glow.current].forEach((mesh) => {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    });
  }, [lamps, quality]);

  return (
    <>
      <instancedMesh
        ref={body}
        args={[geometry.body, undefined, lamps.length]}
        material={getSurface(quality)}
      />
      {geometry.glow && (
        <instancedMesh
          ref={glow}
          args={[geometry.glow, glowMaterial, lamps.length]}
        />
      )}
    </>
  );
};

export const City = (): React.JSX.Element => {
  const layout = useMemo(() => createFillerLayout(), []);
  const groups = useMemo(
    () =>
      KINDS.map((kind) => ({
        items: layout.filter((p) => p.kind === kind),
        kind,
      })),
    [layout]
  );

  return (
    <>
      {groups.map((g) => (
        <FillerGroup key={g.kind} items={g.items} kind={g.kind} />
      ))}
      <Lamps />
    </>
  );
};
