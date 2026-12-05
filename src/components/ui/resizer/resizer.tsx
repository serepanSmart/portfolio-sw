import { useRef } from 'react';

import {
  WORLD_HEIGHT_MAX,
  WORLD_HEIGHT_MIN,
  WORLD_WIDTH_MAX,
  WORLD_WIDTH_MIN,
  useLayoutStore,
} from '@/stores/layout-store';

import styles from './resizer.module.css';

const KEY_STEP = 2;

const isMobileLayout = (): boolean => window.innerWidth <= 900;

export const Resizer = (): React.JSX.Element => {
  const worldHeight = useLayoutStore((s) => s.worldHeight);
  const worldWidth = useLayoutStore((s) => s.worldWidth);
  const resetWorldHeight = useLayoutStore((s) => s.resetWorldHeight);
  const resetWorldWidth = useLayoutStore((s) => s.resetWorldWidth);
  const setWorldHeight = useLayoutStore((s) => s.setWorldHeight);
  const setWorldWidth = useLayoutStore((s) => s.setWorldWidth);
  const dragging = useRef(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    document.body.style.userSelect = 'none';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (!dragging.current) {
      return;
    }
    if (isMobileLayout()) {
      setWorldHeight((e.clientY / window.innerHeight) * 100);
    } else {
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

  const onDoubleClick = (): void => {
    if (isMobileLayout()) {
      resetWorldHeight();
    } else {
      resetWorldWidth();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (isMobileLayout()) {
      if (e.key === 'ArrowUp') {
        setWorldHeight(worldHeight - KEY_STEP);
      } else if (e.key === 'ArrowDown') {
        setWorldHeight(worldHeight + KEY_STEP);
      } else if (e.key === 'Home') {
        setWorldHeight(WORLD_HEIGHT_MIN);
      } else if (e.key === 'End') {
        setWorldHeight(WORLD_HEIGHT_MAX);
      } else {
        return;
      }
    } else {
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
    }

    e.preventDefault();
  };

  const desktopStyle = { left: `calc(${String(worldWidth)}vw - 7px)` };
  const mobileStyle = { top: `calc(${String(worldHeight)}svh - 7px)` };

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
      style={{ ...desktopStyle, ...mobileStyle }}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
      onPointerCancel={onPointerUp}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      title={`Drag to resize · double-click to reset`}
    >
      <span className={styles.grip} />
    </div>
  );
};
