import { useRef } from 'react';

import {
  useLayoutStore,
  WORLD_WIDTH_DEFAULT,
  WORLD_WIDTH_MAX,
  WORLD_WIDTH_MIN,
} from '@/stores/layout-store';

import styles from './resizer.module.css';

const KEY_STEP = 2;

export const Resizer = (): React.JSX.Element => {
  const worldWidth = useLayoutStore((s) => s.worldWidth);
  const setWorldWidth = useLayoutStore((s) => s.setWorldWidth);
  const resetWorldWidth = useLayoutStore((s) => s.resetWorldWidth);
  const dragging = useRef(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    document.body.style.userSelect = 'none';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (dragging.current) {
      setWorldWidth((e.clientX / window.innerWidth) * 100);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>): void => {
    dragging.current = false;
    document.body.style.userSelect = '';

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'ArrowLeft') {
      setWorldWidth(worldWidth - KEY_STEP);
    } else if (e.key === 'ArrowRight') {
      setWorldWidth(worldWidth + KEY_STEP);
    } else if (e.key === 'Home') {
      setWorldWidth(WORLD_WIDTH_MIN);
    } else if (e.key === 'End') {
      setWorldWidth(WORLD_WIDTH_MAX);
    } else {
      return;
    }

    e.preventDefault();
  };

  return (
    <div
      className={styles.resizer}
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize map panel"
      aria-valuemin={WORLD_WIDTH_MIN}
      aria-valuemax={WORLD_WIDTH_MAX}
      aria-valuenow={Math.round(worldWidth)}
      tabIndex={0}
      style={{ left: `calc(${String(worldWidth)}vw - 7px)` }}
      onDoubleClick={resetWorldWidth}
      onKeyDown={onKeyDown}
      onPointerCancel={onPointerUp}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      title={`Drag to resize · double-click to reset (${String(WORLD_WIDTH_DEFAULT)}%)`}
    >
      <span className={styles.grip} />
    </div>
  );
};
