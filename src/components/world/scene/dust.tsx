import { useEffect, useMemo } from 'react';

import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  ShaderMaterial,
} from 'three';

import { createRng } from '../core/math';
import { skyState } from '../core/sky-state';

const COUNT = 900;

const vertex = `
  uniform float uTime;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float t = uTime * (0.6 + aSeed * 0.8);
    p.x = mod(p.x + t * 2.2 + 90.0, 180.0) - 90.0;
    p.z += sin(t * 0.7 + aSeed * 20.0) * 1.5;
    p.y += sin(t * 1.3 + aSeed * 40.0) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.2 + aSeed * 2.2) * (120.0 / -mv.z);
    vAlpha = smoothstep(220.0, 40.0, -mv.z) * (0.35 + 0.65 * aSeed);
  }
`;

const fragment = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = 1.0 - smoothstep(0.2, 0.5, length(c));
    gl_FragColor = vec4(uColor, d * vAlpha * uOpacity);
  }
`;

const uniforms = {
  uColor: { value: new Color('#ffe3b8') },
  uOpacity: { value: 0.5 },
  uTime: { value: 0 },
};

export const Dust = (): React.JSX.Element => {
  const geometry = useMemo(() => {
    const rng = createRng(9);
    const pos = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i += 1) {
      pos[i * 3] = (rng() - 0.5) * 180;
      pos[i * 3 + 1] = 0.2 + rng() * rng() * 9;
      pos[i * 3 + 2] = (rng() - 0.5) * 180;
      seed[i] = rng();
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
    return g;
  }, []);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        blending: AdditiveBlending,
        depthWrite: false,
        fragmentShader: fragment,
        transparent: true,
        uniforms,
        vertexShader: vertex,
      }),
    []
  );

  useEffect(
    () => (): void => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uOpacity.value = 0.45 - skyState.night * 0.3;
  });

  return (
    <points
      frustumCulled={false}
      geometry={geometry}
      material={material}
      renderOrder={3}
    />
  );
};
