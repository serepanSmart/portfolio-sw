import { goToSection } from '@/runtime/navigation';
import { wake } from '@/runtime/activity';
import { useWorldStore } from '@/stores';
import { cssVars } from '@/utils/css-vars';

import { DISTRICTS } from '../config/districts';
import { registerLabel } from '../core/label-registry';

import styles from '../world-pane.module.css';

export const Labels = (): React.JSX.Element => (
  <div className={styles.labels} aria-hidden="true">
    {DISTRICTS.map((d, index) => (
      <button
        key={d.id}
        ref={(el) => {
          registerLabel(d.id, el);
        }}
        type="button"
        tabIndex={-1}
        className={styles.label}
        data-visible="false"
        style={cssVars({ '--accent': d.accent })}
        onClick={() => {
          goToSection(d.id);
        }}
        onPointerEnter={() => {
          useWorldStore.getState().setHovered(d.id);
          wake(800);
        }}
        onPointerLeave={() => {
          useWorldStore.getState().setHovered(null);
          wake(800);
        }}
      >
        <span className={styles.labelCode}>
          SEC-{String(index).padStart(2, '0')}
        </span>
        <span className={styles.labelTitle}>{d.label}</span>
        <span className={styles.labelPlace}>{d.locationName}</span>
      </button>
    ))}
  </div>
);
