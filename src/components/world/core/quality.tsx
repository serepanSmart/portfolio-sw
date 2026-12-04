import { useEffect, useRef } from 'react';

import { useFrame } from '@react-three/fiber';

import { activity } from '@/runtime/activity';
import { useWorldStore } from '@/stores';

import type { Quality } from '@/models';

const LADDER: readonly Quality[] = ['low', 'mid', 'high'];

const step = (direction: number): void => {
  const { quality, setQuality } = useWorldStore.getState();
  const index = LADDER.indexOf(quality);
  const next =
    LADDER[Math.max(0, Math.min(LADDER.length - 1, index + direction))];

  if (next && next !== quality) {
    setQuality(next);
  }
};

interface Sample {
  fast: number;
  frames: number;

  patientUntil: number;
  prev: number;
  slow: number;
  time: number;
  wait: number;
}

export const QualityGovernor = (): null => {
  const sample = useRef<Sample>({
    fast: 0,
    frames: 0,
    patientUntil: 0,
    prev: 0,
    slow: 0,
    time: 0,
    wait: 30_000,
  });

  useEffect(() => {
    let alive = true;

    void import('detect-gpu')
      .then(({ getGPUTier }) =>
        getGPUTier({ benchmarksURL: '/gpu-benchmarks' })
      )
      .then((result) => {
        if (!alive || result.type !== 'BENCHMARK') {
          return;
        }

        const { quality, setQuality } = useWorldStore.getState();

        if (result.tier <= 1) {
          setQuality('low');
        } else if (result.tier === 2 && quality === 'high') {
          setQuality('mid');
        }
      })
      .catch((error: unknown) => {
        console.warn('GPU tier detection failed', error);
      });

    return (): void => {
      alive = false;
    };
  }, []);

  useFrame(() => {
    const s = sample.current;
    const now = performance.now();
    const dt = (now - s.prev) / 1000;
    s.prev = now;

    if (dt <= 0 || dt > 0.25) {
      s.time = 0;
      s.frames = 0;
      return;
    }

    s.time += dt;
    s.frames += 1;

    if (s.time < 2) {
      return;
    }

    const fps = s.frames / s.time;
    s.time = 0;
    s.frames = 0;

    if (fps < activity.frameRate * 0.56) {
      s.fast = 0;
      s.slow += 1;

      if (s.slow >= 2) {
        s.slow = 0;
        s.patientUntil = now + s.wait;
        s.wait = Math.min(s.wait * 3, 600_000);
        step(-1);
      }

      return;
    }

    s.slow = 0;

    if (fps > activity.frameRate * 0.88) {
      s.fast += 1;

      if (s.fast >= 3 && now > s.patientUntil) {
        s.fast = 0;
        step(1);
      }
    } else {
      s.fast = 0;
    }
  });

  return null;
};
