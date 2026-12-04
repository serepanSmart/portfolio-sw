import { useSectionStore } from '@/stores/section-store';
import { useWorldStore } from '@/stores/world-store';

import type { SectionId } from '@/models';

import { lockNavigation, unlockNavigation, wake } from './activity';

const NAV_LOCK_MS = 4000;

let release: (() => void) | null = null;

export const goToSection = (id: SectionId): void => {
  lockNavigation(NAV_LOCK_MS);

  if (release) {
    window.removeEventListener('scrollend', release);
  }

  release = (): void => {
    unlockNavigation();
    release = null;
  };
  window.addEventListener('scrollend', release, { once: true });

  useSectionStore.getState().setActiveSection(id);
  wake(2600);

  const el = document.getElementById(id);

  if (el) {
    const reduced = useWorldStore.getState().reducedMotion;
    el.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }
};
