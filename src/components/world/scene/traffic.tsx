import { useMemo, useRef } from 'react';

import { useFrame } from '@react-three/fiber';
import { type InstancedMesh, Object3D } from 'three';

import { useWorldStore } from '@/stores';

import { createRng, damp, wrapAngle } from '../core/math';
import {
  getBlobGeometry,
  getSpeederGeometry,
  getSwoopGeometry,
} from '../geometry/props';
import {
  createVehicleRoutes,
  maxCurvatureAhead,
  type Route,
  type RoutePoint,
  sampleRoute,
} from '../layout/routes';

import { blobMaterial, getSurface, glowMaterial } from './materials';

interface Vehicle {
  accel: number;
  bank: number;
  height: number;
  heightVel: number;
  maxSpeed: number;
  phase: number;
  pitch: number;
  route: number;
  s: number;
  speed: number;
  swoop: boolean;
  yaw: number;
}

const LATERAL_LIMIT = 2.4;
const ACCELERATION = 2.6;
const BRAKING = 5.5;
const MIN_GAP = 4.5;
const HOVER = 0.55;

const dummy = new Object3D();
const point: RoutePoint = { curvature: 0, heading: 0, x: 0, z: 0 };

const createVehicles = (routes: Route[]): Vehicle[] => {
  const rng = createRng(42);
  const list: Vehicle[] = [];
  routes.forEach((route, r) => {
    const count = r < 2 ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      const swoop = rng() < 0.3;
      list.push({
        accel: 0,
        bank: 0,
        height: HOVER,
        heightVel: 0,
        maxSpeed: (swoop ? 8.5 : 6) * (0.8 + rng() * 0.35),
        phase: rng() * 10,
        pitch: 0,
        route: r,
        s: (route.length * (i + rng() * 0.4)) / count,
        speed: 2,
        swoop,
        yaw: 0,
      });
    }
  });
  return list;
};

export const Traffic = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const routes = useMemo(() => createVehicleRoutes(), []);
  const vehicles = useMemo(() => createVehicles(routes), [routes]);
  const speeders = vehicles.filter((v) => !v.swoop);
  const swoops = vehicles.filter((v) => v.swoop);

  const speederBody = useRef<InstancedMesh>(null);
  const speederGlow = useRef<InstancedMesh>(null);
  const swoopBody = useRef<InstancedMesh>(null);
  const swoopGlow = useRef<InstancedMesh>(null);
  const blobs = useRef<InstancedMesh>(null);

  const speederGeo = getSpeederGeometry();
  const swoopGeo = getSwoopGeometry();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = state.clock.elapsedTime;
    const slow = useWorldStore.getState().reducedMotion ? 0.35 : 1;

    vehicles.forEach((v) => {
      const route = routes[v.route];
      if (!route) {
        return;
      }

      const ahead = 3 + (v.speed * v.speed) / (2 * BRAKING);
      const k = maxCurvatureAhead(route, v.s, ahead);
      let target = Math.min(
        v.maxSpeed,
        Math.sqrt(LATERAL_LIMIT / Math.max(k, 1e-3))
      );

      vehicles.forEach((o) => {
        if (o === v || o.route !== v.route) {
          return;
        }
        const gap =
          (((o.s - v.s) % route.length) + route.length) % route.length;
        if (gap < MIN_GAP * 2.2) {
          target = Math.min(
            target,
            Math.max(0, (gap - MIN_GAP) * 1.2 + o.speed * 0.5)
          );
        }
      });
      target *= slow;

      const dv = target - v.speed;
      const accel =
        dv > 0 ? Math.min(dv / dt, ACCELERATION) : Math.max(dv / dt, -BRAKING);
      v.speed = Math.max(0, v.speed + accel * dt);
      v.accel = damp(v.accel, accel, 6, dt);
      v.s += v.speed * dt;

      sampleRoute(route, v.s, point);
      const prevYaw = v.yaw;
      v.yaw = v.yaw + wrapAngle(point.heading - v.yaw) * Math.min(1, dt * 10);
      const yawRate = wrapAngle(v.yaw - prevYaw) / dt;

      const bankTarget = Math.max(
        -0.55,
        Math.min(0.55, yawRate * v.speed * (v.swoop ? 0.11 : 0.07))
      );
      v.bank = damp(v.bank, bankTarget, 5, dt);
      v.pitch = damp(v.pitch, -v.accel * 0.025, 4, dt);

      const rest =
        HOVER + Math.sin(t * 2.1 + v.phase) * 0.05 + (v.swoop ? 0.15 : 0);
      const springForce =
        (rest - v.height) * 60 - v.heightVel * 9 + Math.abs(v.accel) * 0.12;
      v.heightVel += springForce * dt;
      v.height += v.heightVel * dt;
      v.phase += dt * 0.01;
    });

    const write = (
      list: Vehicle[],
      body: InstancedMesh | null,
      glow: InstancedMesh | null,
      offset: number
    ): void => {
      list.forEach((v, i) => {
        const route = routes[v.route];
        if (!route) {
          return;
        }
        sampleRoute(route, v.s, point);
        dummy.position.set(point.x, v.height, point.z);
        dummy.rotation.set(v.pitch, v.yaw, v.bank, 'YXZ');
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        body?.setMatrixAt(i, dummy.matrix);
        glow?.setMatrixAt(i, dummy.matrix);

        const s = 0.8 + (HOVER - v.height) * 0.4;
        dummy.position.set(point.x, 0.03, point.z);
        dummy.rotation.set(0, v.yaw, 0);
        dummy.scale.set(
          v.swoop ? 0.5 * s : 0.75 * s,
          1,
          v.swoop ? 1 * s : 1.3 * s
        );
        dummy.updateMatrix();
        blobs.current?.setMatrixAt(offset + i, dummy.matrix);
      });
      [body, glow].forEach((m) => {
        if (m) {
          m.instanceMatrix.needsUpdate = true;
        }
      });
    };

    write(speeders, speederBody.current, speederGlow.current, 0);
    write(swoops, swoopBody.current, swoopGlow.current, speeders.length);
    if (blobs.current) {
      blobs.current.instanceMatrix.needsUpdate = true;
    }
  });

  const surface = getSurface(quality);

  return (
    <>
      <instancedMesh
        ref={speederBody}
        args={[speederGeo.body, undefined, speeders.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      {speederGeo.glow && (
        <instancedMesh
          ref={speederGlow}
          args={[speederGeo.glow, glowMaterial, speeders.length]}
          frustumCulled={false}
        />
      )}
      <instancedMesh
        ref={swoopBody}
        args={[swoopGeo.body, undefined, swoops.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      {swoopGeo.glow && (
        <instancedMesh
          ref={swoopGlow}
          args={[swoopGeo.glow, glowMaterial, swoops.length]}
          frustumCulled={false}
        />
      )}
      <instancedMesh
        ref={blobs}
        args={[getBlobGeometry(), blobMaterial, vehicles.length]}
        frustumCulled={false}
        renderOrder={1}
      />
    </>
  );
};
