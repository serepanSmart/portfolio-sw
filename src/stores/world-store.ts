import { create } from 'zustand';

import type { DistrictId, Quality } from '@/models';
import {
  isCoarsePointer,
  prefersReducedMotion,
  subscribeReducedMotion,
} from '@/utils/motion';

interface WorldState {
  hovered: DistrictId | null;
  lightsOn: boolean;
  quality: Quality;
  ready: boolean;
  reducedMotion: boolean;
  setHovered: (id: DistrictId | null) => void;
  setQuality: (quality: Quality) => void;
  setReady: () => void;
  toggleLights: () => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  hovered: null,
  lightsOn: false,
  quality: isCoarsePointer() ? 'mid' : 'high',
  ready: false,
  reducedMotion: prefersReducedMotion(),
  setHovered: (id): void => {
    set({ hovered: id });
  },
  setQuality: (quality): void => {
    set({ quality });
  },
  setReady: (): void => {
    set({ ready: true });
  },
  toggleLights: (): void => {
    set((s) => ({ lightsOn: !s.lightsOn }));
  },
}));

subscribeReducedMotion((reduced) => {
  useWorldStore.setState({ reducedMotion: reduced });
});
