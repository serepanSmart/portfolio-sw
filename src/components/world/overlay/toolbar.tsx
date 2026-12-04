import { useTheme } from '@/hooks';
import { wake } from '@/runtime/activity';
import { goToSection } from '@/runtime/navigation';
import { useLayoutStore, useSectionStore, useWorldStore } from '@/stores';

import { getDistrict } from '../config/districts';

import styles from '../world-pane.module.css';

export const Toolbar = (): React.JSX.Element => {
  const lightsOn = useWorldStore((s) => s.lightsOn);
  const toggleLights = useWorldStore((s) => s.toggleLights);
  const activeSection = useSectionStore((s) => s.activeSection);
  const toggleTextMode = useLayoutStore((s) => s.toggleTextMode);
  const { isDark } = useTheme();
  const current = getDistrict(activeSection);

  return (
    <div className={styles.toolbar}>
      <button
        type="button"
        className={styles.chip}
        onClick={() => {
          goToSection('hero');
        }}
        aria-label="Mos Eisley Spaceport, Tatooine. Show the whole port"
      >
        <span className={styles.chipKey}>TATOOINE</span>
        <span>Mos Eisley Spaceport</span>
        {current.id !== 'hero' && (
          <span className={styles.crumb}>/ {current.locationName}</span>
        )}
      </button>
      {!isDark && (
        <button
          type="button"
          className={`${styles.chip} ${lightsOn ? styles.chipOn : ''}`}
          aria-pressed={lightsOn}
          onClick={() => {
            toggleLights();
            wake(2000);
          }}
        >
          <span aria-hidden="true">✦</span>
          <span>{lightsOn ? 'Lights on' : 'Light up the port'}</span>
        </button>
      )}
      <button
        type="button"
        className={`${styles.chip} ${styles.chipRight}`}
        onClick={toggleTextMode}
      >
        Text view
      </button>
    </div>
  );
};
