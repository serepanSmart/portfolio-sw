import { useEffect } from 'react';

import { useThree } from '@react-three/fiber';

import { activity, setFrameRate } from '@/runtime/activity';
import { useWorldStore } from '@/stores';

const IDLE_WINDOW_OVER = 45_000;
const IDLE_WINDOW = 20_000;
const IDLE_WINDOW_REDUCED = 1_500;

export const FrameDriver = (): null => {
  const advance = useThree((s) => s.advance);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    let lastRender = 0;
    let frame = 0;
    let clock = 0;
    let interval = 16.7;

    const tick = (now: number): void => {
      raf = requestAnimationFrame(tick);
      const raw = now - last;
      last = now;

      if (raw > 0 && raw < 100) {
        interval += (raw - interval) * 0.05;
      }

      const { quality, reducedMotion } = useWorldStore.getState();
      let window = activity.overCanvas ? IDLE_WINDOW_OVER : IDLE_WINDOW;

      if (reducedMotion) {
        window = IDLE_WINDOW_REDUCED;
      }

      const awake =
        now - activity.lastInput < window || now < activity.calmUntil;

      if (document.hidden || !activity.visible || !awake) {
        lastRender = now;
        return;
      }

      const skip = (interval < 11 ? 2 : 1) * (quality === 'low' ? 2 : 1);
      setFrameRate(1000 / (interval * skip));
      frame += 1;

      if (frame % skip !== 0) {
        return;
      }

      clock += Math.min(now - lastRender, 100) / 1000;
      lastRender = now;
      advance(clock);
    };

    raf = requestAnimationFrame(tick);

    return (): void => {
      cancelAnimationFrame(raf);
    };
  }, [advance]);

  return null;
};
