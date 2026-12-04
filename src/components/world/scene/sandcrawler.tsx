import { useRef } from 'react';

import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

import { useWorldStore } from '@/stores';

import { getSandcrawlerGeometry } from '../geometry/vehicles';
import { groundHeight } from '../layout/ground';

import { getSurface, glowMaterial } from './materials';

const ORBIT_RADIUS = 66;
const ANGULAR_SPEED = 0.02;
const START_ANGLE = 4.75;
const SCALE = 0.9;
const PROBE = 3.4;

export const Sandcrawler = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const geometry = getSandcrawlerGeometry();
  const group = useRef<Group>(null);
  const angle = useRef(START_ANGLE);

  useFrame((_, delta) => {
    const g = group.current;

    if (!g) {
      return;
    }

    if (!useWorldStore.getState().reducedMotion) {
      angle.current += ANGULAR_SPEED * Math.min(delta, 0.05);
    }

    const a = angle.current;
    const x = Math.sin(a) * ORBIT_RADIUS;
    const z = Math.cos(a) * ORBIT_RADIUS;
    const fx = Math.cos(a);
    const fz = -Math.sin(a);
    const yaw = a + Math.PI / 2;
    const front = groundHeight(x + fx * PROBE, z + fz * PROBE);
    const back = groundHeight(x - fx * PROBE, z - fz * PROBE);
    const right = groundHeight(x - fz * PROBE, z + fx * PROBE);
    const left = groundHeight(x + fz * PROBE, z - fx * PROBE);

    g.position.set(x, (front + back + left + right) / 4 - 0.15, z);
    g.rotation.set(
      -Math.atan2(front - back, PROBE * 2),
      yaw,
      Math.atan2(right - left, PROBE * 2),
      'YXZ'
    );
  });

  const surface = getSurface(quality);

  return (
    <group ref={group} scale={SCALE}>
      <mesh geometry={geometry.body} material={surface} />
      {geometry.glow && (
        <mesh geometry={geometry.glow} material={glowMaterial} />
      )}
    </group>
  );
};
