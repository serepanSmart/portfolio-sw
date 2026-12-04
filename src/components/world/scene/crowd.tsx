import { useLayoutEffect, useMemo, useRef } from 'react';

import { useFrame } from '@react-three/fiber';
import { Color, type InstancedMesh, Object3D } from 'three';

import { useWorldStore } from '@/stores';

import { createRng, damp, wrapAngle } from '../core/math';
import {
  getAstromechGeometry,
  getGonkGeometry,
  getMouseDroidGeometry,
} from '../geometry/droids';
import {
  getBlobGeometry,
  getBlueAlienGeometry,
  GREEN_HIP_H,
  getGreenAlienGeometry,
  getJawaGeometry,
  getSandSlugGeometry,
  getWalkerGeometry,
} from '../geometry/props';
import {
  createWalkRoutes,
  type Route,
  type RoutePoint,
  sampleRoute,
} from '../layout/routes';

import { blobMaterial, getSurface } from './materials';

const AGENT_KINDS = [
  'walker',
  'jawa',
  'astromech',
  'mouse',
  'gonk',
  'green',
  'blue',
  'slug',
] as const;

type AgentKind = (typeof AGENT_KINDS)[number];

interface Agent {
  idle: number;
  kind: AgentKind;
  lane: number;
  phase: number;
  route: number;
  s: number;
  speed: number;
  stride: number;
  wander: number;
  walkSpeed: number;
  yaw: number;
}

const ROBES = [
  '#cdb79a',
  '#9c7d5c',
  '#6f5a48',
  '#d7c8b0',
  '#7d6a5e',
  '#a6896a',
  '#5d6470',
  '#8a5a4a',
];

const COUNTS: Record<AgentKind, number> = {
  astromech: 5,
  blue: 14,
  gonk: 3,
  green: 14,
  jawa: 10,
  mouse: 4,
  slug: 3,
  walker: 40,
};

const SPEED: Record<AgentKind, [number, number]> = {
  astromech: [0.9, 1.3],
  blue: [0.7, 1.1],
  gonk: [0.35, 0.5],
  green: [0.8, 1.2],
  jawa: [0.8, 1.1],
  mouse: [2.6, 3.4],
  slug: [0.22, 0.32],
  walker: [0.75, 1.25],
};

const PERSONAL_SPACE: Record<AgentKind, number> = {
  astromech: 1.1,
  blue: 1.1,
  gonk: 1.1,
  green: 1.1,
  jawa: 1,
  mouse: 0.8,
  slug: 3.2,
  walker: 1.1,
};

const STRIDE: Record<AgentKind, number> = {
  astromech: 0.6,
  blue: 1,
  gonk: 0.6,
  green: 1.05,
  jawa: 0.6,
  mouse: 0.6,
  slug: 1.4,
  walker: 1.05,
};

const dummy = new Object3D();
const point: RoutePoint = { curvature: 0, heading: 0, x: 0, z: 0 };
const color = new Color();

const createAgents = (routes: Route[]): Agent[] => {
  const rng = createRng(2187);
  const agents: Agent[] = [];
  AGENT_KINDS.forEach((kind) => {
    for (let i = 0; i < COUNTS[kind]; i += 1) {
      const route = Math.floor(rng() * routes.length);
      const [lo, hi] = SPEED[kind];
      const walkSpeed = lo + rng() * (hi - lo);
      agents.push({
        idle: 0,
        kind,
        lane: kind === 'slug' ? 0 : (rng() - 0.5) * 0.8,
        phase: rng() * Math.PI * 2,
        route,
        s: rng() * (routes[route]?.length ?? 1),
        speed: walkSpeed,
        stride: STRIDE[kind],
        wander: 2 + rng() * 10,
        walkSpeed,
        yaw: 0,
      });
    }
  });
  return agents;
};

export const Crowd = (): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const routes = useMemo(() => createWalkRoutes(), []);
  const agents = useMemo(() => createAgents(routes), [routes]);
  const rng = useMemo(() => createRng(66), []);
  const byRoute = useMemo(() => {
    const groups: Agent[][] = routes.map(() => []);
    agents.forEach((a) => {
      groups[a.route]?.push(a);
    });
    return groups;
  }, [agents, routes]);
  const byKind = useMemo(() => {
    const map: Record<AgentKind, Agent[]> = {
      astromech: [],
      blue: [],
      gonk: [],
      green: [],
      jawa: [],
      mouse: [],
      slug: [],
      walker: [],
    };
    agents.forEach((a) => {
      map[a.kind].push(a);
    });
    return map;
  }, [agents]);

  const walkers = useRef<InstancedMesh>(null);
  const jawas = useRef<InstancedMesh>(null);
  const r2Body = useRef<InstancedMesh>(null);
  const r2Head = useRef<InstancedMesh>(null);
  const mice = useRef<InstancedMesh>(null);
  const gonks = useRef<InstancedMesh>(null);
  const greens = useRef<InstancedMesh>(null);
  const greenLegL = useRef<InstancedMesh>(null);
  const greenLegR = useRef<InstancedMesh>(null);
  const blues = useRef<InstancedMesh>(null);
  const slugBody = useRef<InstancedMesh>(null);
  const slugTail = useRef<InstancedMesh>(null);
  const blobs = useRef<InstancedMesh>(null);

  const astromech = getAstromechGeometry();
  const green = getGreenAlienGeometry();
  const slug = getSandSlugGeometry();
  const surface = getSurface(quality);

  useLayoutEffect(() => {
    const robeRng = createRng(7);
    byKind.walker.forEach((_, i) => {
      walkers.current?.setColorAt(
        i,
        color.set(ROBES[Math.floor(robeRng() * ROBES.length)] ?? '#cdb79a')
      );
    });
    if (walkers.current?.instanceColor) {
      walkers.current.instanceColor.needsUpdate = true;
    }
  }, [byKind, quality]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = state.clock.elapsedTime;
    const reduced = useWorldStore.getState().reducedMotion;

    agents.forEach((a) => {
      const route = routes[a.route];
      if (!route) {
        return;
      }

      a.wander -= dt;
      if (a.wander <= 0) {
        a.wander = 4 + rng() * 12;
        if (a.kind !== 'mouse' && a.kind !== 'slug' && rng() < 0.35) {
          a.idle = 1 + rng() * 3.5;
        }
      }

      let target = a.idle > 0 ? 0 : a.walkSpeed;
      if (a.idle > 0) {
        a.idle -= dt;
      }

      if (a.kind === 'mouse') {
        target = Math.sin(t * 2.3 + a.phase) > -0.1 ? a.walkSpeed : 0;
      }

      (byRoute[a.route] ?? []).forEach((o) => {
        if (o === a) {
          return;
        }
        const gap =
          (((o.s - a.s) % route.length) + route.length) % route.length;
        const space = Math.max(PERSONAL_SPACE[a.kind], PERSONAL_SPACE[o.kind]);
        const narrow = o.kind === 'slug' || a.kind === 'slug';
        if (gap < space && (narrow || Math.abs(o.lane - a.lane) < 0.45)) {
          target = Math.min(target, o.speed * 0.8);
        }
      });
      if (reduced) {
        target *= 0.4;
      }

      a.speed = damp(a.speed, target, a.kind === 'mouse' ? 14 : 4, dt);
      a.s += a.speed * dt;
      a.phase += (a.speed / a.stride) * Math.PI * 2 * dt;
    });

    const place = (list: Agent[], fn: (a: Agent, i: number) => void): void => {
      list.forEach((a, i) => {
        const route = routes[a.route];
        if (!route) {
          return;
        }
        sampleRoute(route, a.s, point);
        const look = a.idle > 0 ? Math.sin(t * 0.7 + a.lane * 9) * 0.9 : 0;
        a.yaw += wrapAngle(point.heading + look - a.yaw) * Math.min(1, dt * 6);
        const nx = Math.cos(point.heading);
        const nz = -Math.sin(point.heading);
        dummy.position.set(point.x + nx * a.lane, 0, point.z + nz * a.lane);
        fn(a, i);
      });
    };

    let blob = 0;
    const writeBlob = (r: number): void => {
      dummy.position.y = 0.025;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(r, 1, r);
      dummy.updateMatrix();
      blobs.current?.setMatrixAt(blob, dummy.matrix);
      blob += 1;
    };

    const walk = (
      list: Agent[],
      mesh: InstancedMesh | null,
      lean: number,
      blobSize: number
    ): void => {
      place(list, (a, i) => {
        const walking = Math.min(1, a.speed / a.walkSpeed);
        dummy.position.y = Math.abs(Math.sin(a.phase)) * 0.05 * walking;
        dummy.rotation.set(
          lean * walking,
          a.yaw,
          Math.sin(a.phase) * 0.06 * walking,
          'YXZ'
        );
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh?.setMatrixAt(i, dummy.matrix);
        writeBlob(blobSize);
      });
    };

    walk(byKind.walker, walkers.current, 0.08, 0.3);
    walk(byKind.blue, blues.current, 0.05, 0.3);

    place(byKind.green, (a, i) => {
      const walking = Math.min(1, a.speed / a.walkSpeed);
      dummy.position.y = Math.abs(Math.sin(a.phase)) * 0.03 * walking;
      dummy.rotation.set(0.1 * walking, a.yaw, 0, 'YXZ');
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      greens.current?.setMatrixAt(i, dummy.matrix);

      const swing = 0.38 * walking;
      dummy.position.y = GREEN_HIP_H;
      dummy.scale.setScalar(1);

      dummy.rotation.set(Math.sin(a.phase) * swing, a.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      greenLegL.current?.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(Math.sin(a.phase + Math.PI) * swing, a.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      greenLegR.current?.setMatrixAt(i, dummy.matrix);

      writeBlob(0.28);
    });

    place(byKind.slug, (a, i) => {
      const wave = Math.sin(a.phase);
      dummy.position.y = 0;
      dummy.rotation.set(0, a.yaw, 0);
      dummy.scale.set(1 - wave * 0.035, 1 + wave * 0.05, 1 + wave * 0.06);
      dummy.updateMatrix();
      slugBody.current?.setMatrixAt(i, dummy.matrix);
      dummy.rotation.set(0, a.yaw + Math.sin(a.phase * 0.5) * 0.22, 0);
      dummy.scale.set(1, 1 - wave * 0.04, 1 - wave * 0.05);
      dummy.updateMatrix();
      slugTail.current?.setMatrixAt(i, dummy.matrix);
      writeBlob(1.25);
    });

    place(byKind.jawa, (a, i) => {
      const walking = Math.min(1, a.speed / a.walkSpeed);
      dummy.position.y = Math.abs(Math.sin(a.phase * 1.4)) * 0.05 * walking;
      dummy.rotation.set(
        0.1 * walking,
        a.yaw,
        Math.sin(a.phase * 1.4) * 0.1 * walking,
        'YXZ'
      );
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      jawas.current?.setMatrixAt(i, dummy.matrix);
      writeBlob(0.22);
    });

    place(byKind.astromech, (a, i) => {
      const walking = Math.min(1, a.speed / a.walkSpeed);
      const rock = Math.sin(a.phase) * 0.07 * walking;
      dummy.position.y = 0.5;
      dummy.rotation.set(0.12 * walking, a.yaw, rock, 'YXZ');
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      r2Body.current?.setMatrixAt(i, dummy.matrix);
      const scan =
        Math.sin(t * (a.idle > 0 ? 1.6 : 0.5) + a.lane * 13) *
        (a.idle > 0 ? 1.4 : 0.5);
      dummy.rotation.set(0.12 * walking, a.yaw + scan, rock, 'YXZ');
      dummy.updateMatrix();
      r2Head.current?.setMatrixAt(i, dummy.matrix);
      writeBlob(0.3);
    });

    place(byKind.mouse, (a, i) => {
      dummy.position.y = 0.03;
      dummy.rotation.set(0, a.yaw + Math.sin(t * 9 + a.lane) * 0.08, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mice.current?.setMatrixAt(i, dummy.matrix);
      writeBlob(0.24);
    });

    place(byKind.gonk, (a, i) => {
      const walking = Math.min(1, a.speed / a.walkSpeed);
      dummy.position.y = 0.11 + Math.abs(Math.sin(a.phase)) * 0.04 * walking;
      dummy.rotation.set(0, a.yaw, Math.sin(a.phase) * 0.12 * walking);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      gonks.current?.setMatrixAt(i, dummy.matrix);
      writeBlob(0.36);
    });

    [
      walkers,
      jawas,
      r2Body,
      r2Head,
      mice,
      gonks,
      greens,
      greenLegL,
      greenLegR,
      blues,
      slugBody,
      slugTail,
      blobs,
    ].forEach((ref) => {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true;
      }
    });
  });

  return (
    <>
      <instancedMesh
        ref={walkers}
        args={[getWalkerGeometry(), undefined, byKind.walker.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={jawas}
        args={[getJawaGeometry(), undefined, byKind.jawa.length]}
        material={surface}
        frustumCulled={false}
      />
      <instancedMesh
        ref={r2Body}
        args={[astromech.body, undefined, byKind.astromech.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={r2Head}
        args={[astromech.head, undefined, byKind.astromech.length]}
        material={surface}
        frustumCulled={false}
      />
      <instancedMesh
        ref={mice}
        args={[getMouseDroidGeometry(), undefined, byKind.mouse.length]}
        material={surface}
        frustumCulled={false}
      />
      <instancedMesh
        ref={gonks}
        args={[getGonkGeometry(), undefined, byKind.gonk.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={greens}
        args={[green.body, undefined, byKind.green.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={greenLegL}
        args={[green.legL, undefined, byKind.green.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={greenLegR}
        args={[green.legR, undefined, byKind.green.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={blues}
        args={[getBlueAlienGeometry(), undefined, byKind.blue.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={slugBody}
        args={[slug.body, undefined, byKind.slug.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={slugTail}
        args={[slug.tail, undefined, byKind.slug.length]}
        material={surface}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={blobs}
        args={[getBlobGeometry(), blobMaterial, agents.length]}
        frustumCulled={false}
        renderOrder={1}
      />
    </>
  );
};
