import { useEffect, useMemo, useRef } from 'react';

import { type ThreeEvent, useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  Color,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  RingGeometry,
} from 'three';

import { DISTRICTS } from '../config/districts';
import { useSectionStore, useWorldStore } from '@/stores';

import type { District } from '@/models';

import { wake } from '@/runtime/activity';
import { goToSection } from '@/runtime/navigation';
import { damp } from '../core/math';
import { cameraInput } from '../core/camera-input';
import { getBuildingGeometry } from '../geometry/buildings';

import { createTintableSurface, glowMaterial } from './materials';

const DRAG_CLICK_TOLERANCE = 8;
const WHITE = new Color('#ffffff');
const HOVER_TINT = new Color('#fff4dc');
const ACTIVE_TINT = new Color('#fff0cf');

interface BuildingProps {
  district: District;
}

const Building = ({ district }: BuildingProps): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const geometry = getBuildingGeometry(district.kind);
  const lift = useRef<Group>(null);
  const highlight = useRef(0);
  const material = useMemo(() => createTintableSurface(quality), [quality]);
  const accent = useMemo(() => new Color(district.accent), [district.accent]);

  useEffect(
    () => (): void => {
      material.dispose();
    },
    [material]
  );

  useFrame((_, delta) => {
    const { hovered } = useWorldStore.getState();
    const stop = useSectionStore.getState().activeSection;
    const isHover = hovered === district.id;
    const isActive = stop === district.id && district.id !== 'hero';
    let target = 0;
    if (isHover) {
      target = 1;
    } else if (isActive) {
      target = 0.45;
    }
    const before = highlight.current;
    highlight.current = damp(
      highlight.current,
      target,
      9,
      Math.min(delta, 0.05)
    );
    const h = highlight.current;

    if (Math.abs(before - h) < 1e-4 && h < 1e-3) {
      return;
    }

    material.color
      .copy(isHover ? HOVER_TINT : ACTIVE_TINT)
      .multiplyScalar(1 + h * 0.18);
    material.color.lerp(WHITE, 1 - h);
    material.emissive.copy(accent).multiplyScalar(h * 0.07);
    if (lift.current) {
      lift.current.position.y = h * 0.35;
    }
  });

  const onOver = (e: ThreeEvent<PointerEvent>): void => {
    e.stopPropagation();
    if (cameraInput.drag.active) {
      return;
    }
    useWorldStore.getState().setHovered(district.id);
    document.body.style.cursor = 'pointer';
    wake(1200);
  };

  const onOut = (): void => {
    if (useWorldStore.getState().hovered === district.id) {
      useWorldStore.getState().setHovered(null);
    }
    document.body.style.cursor = '';
    wake(800);
  };

  const onClick = (e: ThreeEvent<MouseEvent>): void => {
    e.stopPropagation();
    if (cameraInput.drag.travel > DRAG_CLICK_TOLERANCE) {
      return;
    }
    goToSection(district.id);
  };

  return (
    <group
      position={[district.position[0], 0, district.position[1]]}
      rotation={[0, district.rotation + Math.PI, 0]}
    >
      <group ref={lift}>
        {geometry.body && (
          <mesh
            castShadow
            geometry={geometry.body}
            material={material}
            receiveShadow
          />
        )}
        {geometry.glow && (
          <mesh geometry={geometry.glow} material={glowMaterial} />
        )}
      </group>
      <mesh
        position={[0, district.labelHeight / 2, 0]}
        visible={false}
        onClick={onClick}
        onPointerOut={onOut}
        onPointerOver={onOver}
      >
        <cylinderGeometry
          args={[district.radius, district.radius, district.labelHeight, 12]}
        />
      </mesh>
    </group>
  );
};

const HighlightRing = (): React.JSX.Element => {
  const mesh = useRef<Mesh>(null);
  const mat = useRef<MeshBasicMaterial>(null);
  const geometry = useMemo(
    () => new RingGeometry(0.9, 1, 64).rotateX(-Math.PI / 2),
    []
  );
  const state = useRef({ opacity: 0, r: 5, x: 0, z: 0 });
  const tint = useMemo(() => new Color(), []);

  useEffect(
    () => (): void => {
      geometry.dispose();
    },
    [geometry]
  );

  useFrame((frame, delta) => {
    const { hovered } = useWorldStore.getState();
    const stop = useSectionStore.getState().activeSection;
    const id = hovered ?? (stop === 'hero' ? null : stop);
    const d = id ? DISTRICTS.find((x) => x.id === id) : undefined;
    const s = state.current;
    const dt = Math.min(delta, 0.05);

    if (d) {
      const snap = s.opacity < 0.02;
      s.x = snap ? d.position[0] : damp(s.x, d.position[0], 12, dt);
      s.z = snap ? d.position[1] : damp(s.z, d.position[1], 12, dt);
      s.r = snap ? d.radius + 0.9 : damp(s.r, d.radius + 0.9, 12, dt);
      tint.set(d.accent);
    }
    const target = d ? (hovered ? 0.9 : 0.55) : 0;
    s.opacity = damp(s.opacity, target, 10, dt);

    if (mesh.current && mat.current) {
      const pulse = 1 + Math.sin(frame.clock.elapsedTime * 3) * 0.02;
      mesh.current.visible = s.opacity > 0.01;
      mesh.current.position.set(s.x, 0.06, s.z);
      mesh.current.scale.setScalar(s.r * pulse);
      mat.current.opacity = s.opacity;
      mat.current.color.copy(tint);
    }
  });

  return (
    <mesh ref={mesh} geometry={geometry} renderOrder={2} visible={false}>
      <meshBasicMaterial
        ref={mat}
        blending={AdditiveBlending}
        depthWrite={false}
        transparent
      />
    </mesh>
  );
};

export const Districts = (): React.JSX.Element => (
  <>
    {DISTRICTS.map((d) => (
      <Building key={d.id} district={d} />
    ))}
    <HighlightRing />
  </>
);
