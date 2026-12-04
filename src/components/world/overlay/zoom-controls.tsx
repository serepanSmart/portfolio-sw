import { wake } from '@/runtime/activity';
import { goToSection } from '@/runtime/navigation';
import { useSectionStore } from '@/stores';

import { requestViewReset, ZOOM_STEP, zoomBy } from '../core/camera-input';

import styles from '../world-pane.module.css';

export const ZoomControls = (): React.JSX.Element => {
  const activeSection = useSectionStore((s) => s.activeSection);

  const zoom = (factor: number): void => {
    zoomBy(factor);
    wake(1200);
  };

  return (
    <div className={styles.zoom} role="group" aria-label="Camera controls">
      <button
        type="button"
        className={styles.zoomBtn}
        aria-label="Zoom in"
        onClick={() => {
          zoom(1 / ZOOM_STEP);
        }}
      >
        +
      </button>
      <button
        type="button"
        className={styles.zoomBtn}
        aria-label="Zoom out"
        onClick={() => {
          zoom(ZOOM_STEP);
        }}
      >
        −
      </button>
      <button
        type="button"
        className={`${styles.zoomBtn} ${styles.zoomWide}`}
        onClick={() => {
          requestViewReset();
          wake(1500);
        }}
      >
        Reset view
      </button>
      {activeSection !== 'hero' && (
        <button
          type="button"
          className={`${styles.zoomBtn} ${styles.zoomWide}`}
          onClick={() => {
            goToSection('hero');
          }}
        >
          Whole port
        </button>
      )}
    </div>
  );
};
