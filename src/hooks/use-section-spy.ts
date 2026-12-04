import { useEffect } from 'react';

import { SECTION_IDS } from '@/data';
import { isNavigationLocked, wake } from '@/runtime/activity';
import { useSectionStore } from '@/stores';

import type { SectionId } from '@/models';

// "Stay on target." — Gold Five

const isSectionId = (value: string): value is SectionId =>
  SECTION_IDS.some((id) => id === value);

export const useSectionSpy = (): void => {
  useEffect(() => {
    const visible = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;

          if (!isSectionId(id)) {
            return;
          }

          if (entry.isIntersecting) {
            visible.set(id, entry.boundingClientRect.top);
          } else {
            visible.delete(id);
          }
        });

        if (isNavigationLocked()) {
          return;
        }

        let best: SectionId | null = null;
        let bestTop = -Infinity;

        visible.forEach((top, id) => {
          if (top > bestTop) {
            best = id;
            bestTop = top;
          }
        });

        const { activeSection, setActiveSection } = useSectionStore.getState();

        if (best && best !== activeSection) {
          setActiveSection(best);
          wake(2600);
        }
      },
      { rootMargin: '-35% 0px -64% 0px', threshold: 0 }
    );

    const observed = new Set<Element>();

    const attach = (): void => {
      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);

        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };

    const mutations = new MutationObserver(attach);
    mutations.observe(document.body, { childList: true, subtree: true });
    attach();

    return (): void => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);
};
