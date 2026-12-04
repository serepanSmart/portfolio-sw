import { useRef } from 'react';

import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';

import { useSectionStore, useWorldStore } from '@/stores';
import { keepAwake } from '@/runtime/activity';

import { getDistrict } from '../config/districts';
import { DEFAULT_FOV } from '../config/sky';

import { type FlightState, type RigState, stepRig } from './camera/step-rig';
import { useOrbitInput } from './camera/use-orbit-input';

const createRig = (): RigState => {
  const start = getDistrict('hero').view;

  return {
    az: start.az - 0.5,
    dist: start.dist * 1.35,
    el: Math.min(1.25, start.el + 0.15),
    fov: start.fov ?? DEFAULT_FOV,
    hold: 0,
    panX: 0,
    panZ: 0,
    spin: 0,
    x: 0,
    z: 0,
  };
};

export const CameraRig = (): null => {
  const gl = useThree((s) => s.gl);
  const rig = useRef<RigState>(createRig());
  const flight = useRef<FlightState>({
    from: 0,
    lastStop: 'hero',
    progress: 1,
  });

  useOrbitInput(gl.domElement, rig);

  useFrame((state, delta) => {
    const r = rig.current;
    const { camera, size } = state;
    const district = getDistrict(useSectionStore.getState().activeSection);

    const moving = stepRig(r, flight.current, {
      aspect: size.width / Math.max(size.height, 1),
      district,
      dt: Math.min(delta, 0.05),
      elapsed: state.clock.elapsedTime,
      reducedMotion: useWorldStore.getState().reducedMotion,
    });

    const cosEl = Math.cos(r.el);
    camera.position.set(
      r.x + Math.sin(r.az) * cosEl * r.dist,
      Math.sin(r.el) * r.dist,
      r.z + Math.cos(r.az) * cosEl * r.dist
    );
    camera.lookAt(r.x, district.id === 'hero' ? 0 : 1.4, r.z);

    if (camera instanceof PerspectiveCamera) {
      const far = Math.max(460, r.dist * 4);

      if (camera.far !== far || Math.abs(camera.fov - r.fov) > 0.01) {
        camera.far = far;
        camera.fov = r.fov;
        camera.updateProjectionMatrix();
      }
    }

    if (moving) {
      keepAwake();
    }
  });

  return null;
};
