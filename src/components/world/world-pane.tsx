import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import { setVisible, wake } from '@/runtime/activity';

import { Labels } from './overlay/labels';
import { Loading } from './overlay/loading';
import { Toolbar } from './overlay/toolbar';
import { useIdleMount } from './overlay/use-idle-mount';
import { ZoomControls } from './overlay/zoom-controls';

import styles from './world-pane.module.css';

const WorldCanvas = lazy(() =>
  import('./world-canvas').then((m) => ({ default: m.WorldCanvas }))
);

export const WorldPane = (): React.JSX.Element => {
  const mountCanvas = useIdleMount();
  const host = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState(
    () => window.innerWidth * window.innerHeight * 0.6
  );
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const el = host.current;

    if (!el) {
      return undefined;
    }

    const resize = new ResizeObserver(([entry]) => {
      if (entry) {
        setArea(entry.contentRect.width * entry.contentRect.height);
        wake(300);
      }
    });
    const visible = new IntersectionObserver(([entry]) => {
      const isVisible = entry?.isIntersecting ?? true;
      setVisible(isVisible);

      if (isVisible) {
        wake(300);
      }
    });

    resize.observe(el);
    visible.observe(el);

    return (): void => {
      resize.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <div className={styles.pane}>
      <div
        ref={host}
        className={styles.stage}
        onPointerDown={() => {
          setHint(false);
        }}
      >
        {mountCanvas && (
          <Suspense fallback={null}>
            <WorldCanvas area={area} />
          </Suspense>
        )}
        <Labels />
        <Loading />
      </div>
      <Toolbar />
      <ZoomControls />
      {hint && (
        <p className={styles.hint}>
          <span className={styles.hintDot} aria-hidden="true" />
          Click to enter · Drag to orbit · Scroll to zoom · Double-click to
          reset
        </p>
      )}
    </div>
  );
};
