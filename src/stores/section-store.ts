import { create } from 'zustand';

import type { SectionId } from '@/models';

interface SectionState {
  activeSection: SectionId;
  setActiveSection: (id: SectionId) => void;
}

export const useSectionStore = create<SectionState>((set) => ({
  activeSection: 'hero',
  setActiveSection: (id): void => {
    set({ activeSection: id });
  },
}));
