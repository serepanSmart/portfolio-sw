import { useEffect, useMemo, useRef } from 'react';

import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Fog,
  type DirectionalLight,
  type Group,
  type HemisphereLight,
  Mesh,
  type MeshBasicMaterial,
  type PointsMaterial,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three';

import { useTheme } from '@/hooks';
import { useWorldStore } from '@/stores';

import { keepAwake, wake } from '@/runtime/activity';
import { createRng, damp } from '../core/math';
import { SKY_RADIUS, SUN_AZIMUTH } from '../config/sky';
import { skyState } from '../core/sky-state';

import { glowMaterial } from './materials';

interface Look {
  fog: string;
  hemiGround: string;
  hemiIntensity: number;
  hemiSky: string;
  horizon: string;
  sun: string;
  sunIntensity: number;
  zenith: string;
}

const SUNSET: Look = {
  fog: '#f2b07a',
  hemiGround: '#9a5f3c',
  hemiIntensity: 1.45,
  hemiSky: '#ffe0b8',
  horizon: '#f7b26f',
  sun: '#ffcf96',
  sunIntensity: 2.3,
  zenith: '#7f8fc9',
};

const NIGHT: Look = {
  fog: '#252b52',
  hemiGround: '#3a2a3a',
  hemiIntensity: 1.05,
  hemiSky: '#8492d6',
  horizon: '#33386a',
  sun: '#b9c8ff',
  sunIntensity: 1.1,
  zenith: '#0c1030',
};

const SUN_DIR = new Vector3(
  Math.sin(SUN_AZIMUTH) * 62,
  36,
  Math.cos(SUN_AZIMUTH) * 62
);
const MOON_DIR = new Vector3(48, 76, -34);
const SHADOW_EXTENT = 52;

interface CelestialBody {
  azimuth: number;
  color: string;
  elevation: number;
  key: string;
  moon: boolean;
  radius: number;
}

const BODIES: readonly CelestialBody[] = [
  {
    azimuth: SUN_AZIMUTH,
    color: '#fff1c4',
    elevation: 0.15,
    key: 'sun-a',
    moon: false,
    radius: 15,
  },
  {
    azimuth: SUN_AZIMUTH + 0.1,
    color: '#ff9f5a',
    elevation: 0.09,
    key: 'sun-b',
    moon: false,
    radius: 9,
  },
  {
    azimuth: SUN_AZIMUTH - 0.32,
    color: '#e6ecff',
    elevation: 0.2,
    key: 'moon-a',
    moon: true,
    radius: 11,
  },
  {
    azimuth: SUN_AZIMUTH + 0.38,
    color: '#c9b8a6',
    elevation: 0.13,
    key: 'moon-b',
    moon: true,
    radius: 5,
  },
];

const bodyPosition = (body: CelestialBody): [number, number, number] => {
  const flat = Math.cos(body.elevation) * SKY_RADIUS;

  return [
    Math.sin(body.azimuth) * flat,
    Math.sin(body.elevation) * SKY_RADIUS,
    Math.cos(body.azimuth) * flat,
  ];
};

const mixInto = (out: Color, a: string, b: string, t: number): Color =>
  out.set(a).lerp(new Color(b), t);

const skyUniforms = {
  uGround: { value: new Color('#c99c6a') },
  uHorizon: { value: new Color(SUNSET.horizon) },
  uZenith: { value: new Color(SUNSET.zenith) },
};

const skyVertex = `
  varying float vHeight;
  void main() {
    vHeight = normalize(position).y;
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
  }
`;

const skyFragment = `
  uniform vec3 uHorizon;
  uniform vec3 uZenith;
  uniform vec3 uGround;
  varying float vHeight;
  void main() {
    float h = vHeight;
    vec3 sky = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.55));
    vec3 col = h < 0.0 ? mix(uHorizon, uGround, clamp(-h * 6.0, 0.0, 1.0)) : sky;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const createStars = (): BufferGeometry => {
  const rng = createRng(4);
  const count = 1400;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const theta = rng() * Math.PI * 2;
    const y = 0.05 + rng() * 0.95;
    const r = Math.sqrt(1 - y * y);
    positions[i * 3] = Math.cos(theta) * r * 340;
    positions[i * 3 + 1] = y * 340;
    positions[i * 3 + 2] = Math.sin(theta) * r * 340;
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return g;
};

export const Environment = (): React.JSX.Element => {
  const { isDark } = useTheme();
  const quality = useWorldStore((s) => s.quality);
  const getThree = useThree((s) => s.get);

  const hemi = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const sky = useRef<Mesh>(null);
  const celestial = useRef<Group>(null);
  const sunMaterials = useRef<(MeshBasicMaterial | null)[]>([]);
  const moonMaterials = useRef<(MeshBasicMaterial | null)[]>([]);
  const stars = useRef<PointsMaterial>(null);
  const shadowFrames = useRef(0);
  const initialNight = useRef(isDark ? 1 : 0);

  const skyMaterial = useMemo(
    () =>
      new ShaderMaterial({
        depthWrite: false,
        fog: false,
        fragmentShader: skyFragment,
        side: BackSide,
        uniforms: skyUniforms,
        vertexShader: skyVertex,
      }),
    []
  );
  const skyGeometry = useMemo(() => new SphereGeometry(360, 32, 16), []);
  const starGeometry = useMemo(() => createStars(), []);
  const tmp = useMemo(() => new Color(), []);
  const lightPos = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const { gl, scene } = getThree();
    scene.fog = new Fog(SUNSET.fog, 120, 340);
    scene.background = new Color(SUNSET.horizon);
    skyState.night = initialNight.current;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;

    return (): void => {
      scene.fog = null;
      skyMaterial.dispose();
      skyGeometry.dispose();
      starGeometry.dispose();
    };
  }, [getThree, skyMaterial, skyGeometry, starGeometry]);

  useEffect(() => {
    wake(2600);
    shadowFrames.current = 160;
  }, [isDark, quality]);

  useFrame((state, delta) => {
    const { gl, scene } = state;
    const dt = Math.min(delta, 0.05);
    const target = isDark ? 1 : 0;
    const before = skyState.night;
    skyState.night = damp(skyState.night, target, 2.4, dt);
    const n = skyState.night;
    const { lightsOn } = useWorldStore.getState();
    skyState.glow = damp(skyState.glow, Math.max(n, lightsOn ? 1 : 0), 3, dt);

    if (Math.abs(skyState.night - target) > 0.002) {
      keepAwake();
    }

    const fog = scene.fog;
    if (fog instanceof Fog) {
      mixInto(fog.color, SUNSET.fog, NIGHT.fog, n);
    }
    if (scene.background instanceof Color) {
      mixInto(scene.background, SUNSET.horizon, NIGHT.horizon, n);
    }

    mixInto(skyUniforms.uHorizon.value, SUNSET.horizon, NIGHT.horizon, n);
    mixInto(skyUniforms.uZenith.value, SUNSET.zenith, NIGHT.zenith, n);
    mixInto(skyUniforms.uGround.value, '#d9a56f', '#2a2540', n);

    if (hemi.current) {
      mixInto(hemi.current.color, SUNSET.hemiSky, NIGHT.hemiSky, n);
      mixInto(hemi.current.groundColor, SUNSET.hemiGround, NIGHT.hemiGround, n);
      hemi.current.intensity =
        SUNSET.hemiIntensity + (NIGHT.hemiIntensity - SUNSET.hemiIntensity) * n;
    }

    if (sun.current) {
      mixInto(sun.current.color, SUNSET.sun, NIGHT.sun, n);
      sun.current.intensity =
        SUNSET.sunIntensity + (NIGHT.sunIntensity - SUNSET.sunIntensity) * n;
      lightPos.copy(SUN_DIR).lerp(MOON_DIR, n);
      sun.current.position.copy(lightPos);
    }

    tmp.set('#3a2a20').lerp(new Color('#ffffff'), skyState.glow);
    glowMaterial.color.copy(tmp);

    sky.current?.position.copy(state.camera.position);

    const sky0 = celestial.current;
    if (sky0) {
      sky0.position.copy(state.camera.position);
      sky0.children.forEach((c) => {
        if (c instanceof Mesh) {
          c.lookAt(state.camera.position);
        }
      });
    }
    sunMaterials.current.forEach((m) => {
      if (m) {
        m.opacity = 1 - n;
        m.visible = n < 0.98;
      }
    });
    moonMaterials.current.forEach((m) => {
      if (m) {
        m.opacity = n;
        m.visible = n > 0.02;
      }
    });
    if (stars.current) {
      stars.current.opacity = n * 0.9;
    }

    if (quality === 'high' && Math.abs(before - skyState.night) > 1e-4) {
      shadowFrames.current = Math.max(shadowFrames.current, 6);
    }
    if (shadowFrames.current > 0) {
      shadowFrames.current -= 1;
      if (shadowFrames.current % 3 === 0) {
        gl.shadowMap.needsUpdate = true;
      }
    }
  });

  const shadows = quality === 'high';

  return (
    <>
      <hemisphereLight
        ref={hemi}
        args={[SUNSET.hemiSky, SUNSET.hemiGround, SUNSET.hemiIntensity]}
      />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        intensity={SUNSET.sunIntensity}
        position={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]}
        shadow-bias={-0.0006}
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.04}
      >
        <orthographicCamera
          args={[
            -SHADOW_EXTENT,
            SHADOW_EXTENT,
            SHADOW_EXTENT,
            -SHADOW_EXTENT,
            1,
            220,
          ]}
          attach="shadow-camera"
        />
      </directionalLight>

      <mesh
        ref={sky}
        geometry={skyGeometry}
        material={skyMaterial}
        renderOrder={-10}
      />

      <group ref={celestial}>
        {BODIES.map((body, i) => (
          <mesh key={body.key} position={bodyPosition(body)} renderOrder={-9}>
            <circleGeometry args={[body.radius, 32]} />
            <meshBasicMaterial
              ref={(m: MeshBasicMaterial | null) => {
                const list = body.moon ? moonMaterials : sunMaterials;
                list.current[body.moon ? i - 2 : i] = m;
              }}
              color={body.color}
              depthWrite={false}
              fog={false}
              opacity={body.moon ? 0 : 1}
              transparent
            />
          </mesh>
        ))}
        <points geometry={starGeometry} renderOrder={-9}>
          <pointsMaterial
            ref={stars}
            blending={AdditiveBlending}
            color="#ffffff"
            depthWrite={false}
            fog={false}
            opacity={0}
            size={1.6}
            sizeAttenuation={false}
            transparent
          />
        </points>
      </group>
    </>
  );
};
