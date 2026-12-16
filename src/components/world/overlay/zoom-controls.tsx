import { wake } from '@/runtime/activity';
import { goToSection } from '@/runtime/navigation';
import { useSectionStore } from '@/stores';

import { requestViewReset, ZOOM_STEP, zoomBy } from '../core/camera-input';

import styles from '../world-pane.module.css';

const handleZoomIn = (): void => {
  zoomBy(1 / ZOOM_STEP);
  wake(1200);
};

const handleZoomOut = (): void => {
  zoomBy(ZOOM_STEP);
  wake(1200);
};

const handleReset = (): void => {
  requestViewReset();
  wake(1500);
};

const handleGoHome = (): void => {
  goToSection('hero');
};

export const ZoomControls = (): React.JSX.Element => {
  const activeSection = useSectionStore((s) => s.activeSection);

  return (
    <div className={styles.zoom} role="group" aria-label="Camera controls">
      <button
        type="button"
        className={styles.zoomBtn}
        aria-label="Zoom in"
        onClick={handleZoomIn}
      >
        +
      </button>
      <button
        type="button"
        className={styles.zoomBtn}
        aria-label="Zoom out"
        onClick={handleZoomOut}
      >
        −
      </button>
      <button
        type="button"
        className={`${styles.zoomBtn} ${styles.zoomWide}`}
        onClick={handleReset}
      >
        Reset view
      </button>
      {activeSection !== 'hero' && (
        <button
          type="button"
          className={`${styles.zoomBtn} ${styles.zoomWide}`}
          onClick={handleGoHome}
        >
          Whole port
        </button>
      )}
    </div>
  );
};
