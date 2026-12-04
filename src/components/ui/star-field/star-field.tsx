import { useEffect, useRef } from 'react';

import { useSectionStore } from '@/stores';
import { prefersReducedMotion } from '@/utils/motion';

import styles from './star-field.module.css';

// "Punch it, Chewie!" — Han Solo

interface Star {
  hue: number;
  px: number;
  py: number;
  x: number;
  y: number;
  z: number;
}

const STAR_COUNT = 420;
const DEPTH = 1;
const CRUISE = 0.09;
const JUMP = 2.4;
const JUMP_MS = 1300;

const spawn = (star: Star, far: boolean): void => {
  const angle = Math.random() * Math.PI * 2;
  const radius = 0.04 + Math.random() * 1.1;
  star.x = Math.cos(angle) * radius;
  star.y = Math.sin(angle) * radius;
  star.z = far ? DEPTH : 0.05 + Math.random() * DEPTH;
  star.px = Number.NaN;
  star.py = Number.NaN;
  star.hue = Math.random();
};

const createStars = (): Star[] =>
  Array.from({ length: STAR_COUNT }, () => {
    const star: Star = { hue: 0, px: 0, py: 0, x: 0, y: 0, z: 0 };
    spawn(star, false);
    return star;
  });

const HyperspaceCanvas = (): React.JSX.Element => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) {
      return undefined;
    }

    const stars = createStars();
    const reduced = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = performance.now();
    let speed = CRUISE;
    let jumpUntil = 0;

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars.forEach((s) => {
        s.px = Number.NaN;
      });
    };

    const unsubscribe = useSectionStore.subscribe((state, prev) => {
      if (!reduced && state.activeSection !== prev.activeSection) {
        jumpUntil = performance.now() + JUMP_MS;
      }
    });

    const frame = (now: number): void => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (document.hidden) {
        return;
      }

      const jumping = now < jumpUntil;
      const target = jumping ? JUMP : CRUISE * (reduced ? 0.3 : 1);
      speed += (target - speed) * (1 - Math.exp(-(jumping ? 5 : 2.2) * dt));
      const streak = Math.min(1, (speed - CRUISE) / (JUMP - CRUISE));

      ctx.fillStyle = `rgba(2, 3, 10, ${String(0.55 - streak * 0.35)})`;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const focal = Math.max(width, height) * 0.5;

      stars.forEach((s) => {
        s.z -= speed * dt;

        if (s.z <= 0.02) {
          spawn(s, true);
          return;
        }

        const sx = cx + (s.x / s.z) * focal;
        const sy = cy + (s.y / s.z) * focal;

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
          spawn(s, true);
          return;
        }

        const near = 1 - s.z / DEPTH;
        const alpha = Math.min(1, near * 1.4);
        const blue = 200 + Math.round(s.hue * 55);

        if (!Number.isNaN(s.px)) {
          ctx.strokeStyle = `rgba(${String(190 + streak * 40)}, ${String(215 + streak * 25)}, ${String(blue)}, ${String(alpha)})`;
          ctx.lineWidth = 0.6 + near * (1.4 + streak * 1.2);
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        s.px = sx;
        s.py = sy;
      });

      if (streak > 0.05) {
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, focal * 0.6);
        glow.addColorStop(0, `rgba(170, 210, 255, ${String(streak * 0.25)})`);
        glow.addColorStop(1, 'rgba(170, 210, 255, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }
    };

    resize();
    ctx.fillStyle = 'rgb(2, 3, 10)';
    ctx.fillRect(0, 0, width, height);
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);

    return (): void => {
      cancelAnimationFrame(raf);
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
  );
};

export const StarField = (): React.JSX.Element => <HyperspaceCanvas />;
