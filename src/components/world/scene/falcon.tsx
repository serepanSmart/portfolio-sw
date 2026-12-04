import { useEffect, useMemo, useRef } from 'react';

import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  RingGeometry,
} from 'three';

import { getDistrict } from '../config/districts';
import { useWorldStore } from '@/stores';

import { clamp, smoothstep } from '../core/math';
import { getFalconGeometry } from '../geometry/vehicles';

import { getSurface, glowMaterial } from './materials';

type Phase = 'arrive' | 'descend' | 'parked' | 'ascend' | 'depart' | 'away';

const DURATION: Record<Phase, number> = {
  arrive: 9,
  ascend: 4.5,
  away: 14,
  depart: 8,
  descend: 6,
  parked: 18,
};

const ORDER: readonly Phase[] = [
  'arrive',
  'descend',
  'parked',
  'ascend',
  'depart',
  'away',
];

const HOVER_HEIGHT = 9;
const CRUISE_HEIGHT = 34;
const TRAVEL = 150;
const PAD_HEIGHT = 0.55;

const easeInOut = (t: number): number => t * t * (3 - 2 * t);

export const Falcon = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const geometry = getFalconGeometry();
  const bay = getDistrict('experience');
  const ship = useRef<Group>(null);
  const legs = useRef<Mesh>(null);
  const dust = useRef<Mesh>(null);
  const dustMat = useRef<MeshBasicMaterial>(null);
  const flight = useRef({ phase: 0, time: DURATION.parked * 0.4 });
  const dustGeometry = useMemo(
    () => new RingGeometry(0.6, 1, 48).rotateX(-Math.PI / 2),
    []
  );

  useEffect(
    () => (): void => {
      dustGeometry.dispose();
    },
    [dustGeometry]
  );

  const [bx, bz] = bay.position;
  const heading = bay.rotation;
  const outX = Math.sin(heading);
  const outZ = Math.cos(heading);
  // Falcon prongs (nose) point along +Z in model space → no offset needed
  const facingY = heading;

  useFrame((state, delta) => {
    const f = flight.current;
    const reduced = useWorldStore.getState().reducedMotion;
    f.phase = reduced ? 2 : f.phase;
    const phase = ORDER[f.phase] ?? 'parked';
    f.time += Math.min(delta, 0.05);
    if (!reduced && f.time >= DURATION[phase]) {
      f.time = 0;
      f.phase = (f.phase + 1) % ORDER.length;
    }
    const t = clamp(f.time / DURATION[phase], 0, 1);
    const e = easeInOut(t);

    let y = PAD_HEIGHT;
    let away = 0;
    let tilt = 0;
    let gear = 1;
    let thrust = 0;
    let spin = 0;

    switch (phase) {
      case 'arrive':
        away = 1 - e;
        y = HOVER_HEIGHT + (CRUISE_HEIGHT - HOVER_HEIGHT) * (1 - e);
        tilt = -0.18 * (1 - t);
        gear = 0;
        thrust = 1;
        spin = (1 - e) * 0.6;
        break;
      case 'descend':
        y = PAD_HEIGHT + (HOVER_HEIGHT - PAD_HEIGHT) * (1 - e);
        gear = smoothstep(0.35, 0.8, t);
        thrust = 1 - t * 0.6;
        break;
      case 'parked':
        thrust = 0;
        break;
      case 'ascend':
        y = PAD_HEIGHT + (HOVER_HEIGHT - PAD_HEIGHT) * e;
        gear = 1 - smoothstep(0.1, 0.5, t);
        thrust = 0.5 + t * 0.5;
        break;
      case 'depart':
        away = e;
        y = HOVER_HEIGHT + (CRUISE_HEIGHT - HOVER_HEIGHT) * e;
        // nose pitches down as it accelerates away (negative = nose down)
        tilt = -0.22 * smoothstep(0.15, 0.7, t);
        gear = 0;
        thrust = 1;
        spin = -e * 0.6;
        break;
      case 'away':
        away = 1;
        y = CRUISE_HEIGHT;
        gear = 0;
        break;
      default:
        break;
    }

    const g = ship.current;
    if (g) {
      g.visible = phase !== 'away';
      const bob =
        phase === 'parked' ? 0 : Math.sin(state.clock.elapsedTime * 1.7) * 0.06;
      g.position.set(
        bx + outX * TRAVEL * away,
        y + bob,
        bz + outZ * TRAVEL * away
      );
      g.rotation.set(tilt, facingY + spin, 0, 'YXZ');
    }
    if (legs.current) {
      legs.current.visible = gear > 0.02;
      legs.current.scale.set(1, Math.max(gear, 0.02), 1);
    }

    const ground = clamp(1 - (y - PAD_HEIGHT) / (HOVER_HEIGHT + 2), 0, 1);
    const blast = thrust * ground * (away > 0.05 ? 0 : 1);
    if (dust.current && dustMat.current) {
      dust.current.visible = blast > 0.02;
      dust.current.position.set(bx, 0.08, bz);
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 9) * 0.04;
      dust.current.scale.setScalar((3.2 + (1 - ground) * 2.5) * pulse);
      dustMat.current.opacity = blast * 0.5;
    }
  });

  const surface = getSurface(quality);

  return (
    <>
      <group ref={ship} scale={[1.1, 1.1, 1.1]}>
        <mesh castShadow geometry={geometry.body} material={surface} />
        {geometry.glow && (
          <mesh geometry={geometry.glow} material={glowMaterial} />
        )}
        <mesh
          ref={legs}
          geometry={geometry.legs}
          material={surface}
          position={[0, 0, 0]}
        />
      </group>
      <mesh ref={dust} geometry={dustGeometry} renderOrder={2} visible={false}>
        <meshBasicMaterial
          ref={dustMat}
          blending={AdditiveBlending}
          color="#ffe1b0"
          depthWrite={false}
          transparent
        />
      </mesh>
    </>
  );
};
