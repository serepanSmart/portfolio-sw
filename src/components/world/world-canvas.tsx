import { useCallback, useEffect, useState } from 'react';

import { Canvas } from '@react-three/fiber';
import { useThree } from '@react-three/fiber';

import { useLayoutStore, useWorldStore } from '@/stores';

import { FrameDriver } from './core/frame-driver';
import { dprFor } from './core/dpr';
import { QualityGovernor } from './core/quality';
import { CameraRig } from './scene/camera-rig';
import { City } from './scene/city';
import { Crowd } from './scene/crowd';
import { Districts } from './scene/districts';
import { Dust } from './scene/dust';
import { Environment } from './scene/environment';
import { Falcon } from './scene/falcon';
import { LabelSync } from './scene/label-sync';
import { Sandcrawler } from './scene/sandcrawler';
import { Terrain } from './scene/terrain';
import { Traffic } from './scene/traffic';

interface WorldCanvasProps {
  area: number;
}

const Ready = (): null => {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      useWorldStore.getState().setReady();
    });
    return (): void => {
      cancelAnimationFrame(id);
    };
  }, []);
  return null;
};

interface ContextGuardProps {
  onContextLost: () => void;
}

const ContextGuard = ({ onContextLost }: ContextGuardProps): null => {
  const { gl } = useThree();
  useEffect(() => {
    const handle = (event: Event): void => {
      event.preventDefault();
      onContextLost();
    };
    gl.domElement.addEventListener('webglcontextlost', handle);
    return (): void => {
      gl.domElement.removeEventListener('webglcontextlost', handle);
    };
  }, [gl, onContextLost]);
  return null;
};

export const WorldCanvas = ({ area }: WorldCanvasProps): React.JSX.Element => {
  const quality = useWorldStore((s) => s.quality);
  const [failed, setFailed] = useState(false);
  const dpr = dprFor(quality, area);

  const handleContextLost = useCallback((): void => {
    setFailed(true);
    useLayoutStore.getState().setTextMode(true);
  }, []);

  if (failed) {
    return <div aria-hidden="true" />;
  }

  return (
    <Canvas
      camera={{ far: 600, fov: 30, near: 0.5, position: [60, 80, 90] }}
      dpr={dpr}
      flat
      frameloop="never"
      gl={{
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      shadows={quality === 'high' ? 'percentage' : false}
    >
      <ContextGuard onContextLost={handleContextLost} />
      <FrameDriver />
      <QualityGovernor />
      <Environment />
      <Terrain />
      <City />
      <Districts />
      <Traffic />
      <Falcon />
      <Sandcrawler />
      <Crowd />
      <Dust />
      <CameraRig />
      <LabelSync />
      <Ready />
    </Canvas>
  );
};
