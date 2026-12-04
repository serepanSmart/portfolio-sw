import { useWorldStore } from '@/stores';

import styles from '../world-pane.module.css';

export const Loading = (): React.JSX.Element => {
  const ready = useWorldStore((s) => s.ready);

  return (
    <div
      className={`${styles.loading} ${ready ? styles.loadingDone : ''}`}
      aria-hidden={ready}
    >
      <span className={styles.loadingBar} />
      <span className={styles.loadingText}>Approaching Mos Eisley…</span>
      <span className={styles.loadingCode}>NAV-COMPUTER · PLOTTING COURSE</span>
    </div>
  );
};
