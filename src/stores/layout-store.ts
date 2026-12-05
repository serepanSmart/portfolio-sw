import { create } from 'zustand';

export const WORLD_WIDTH_DEFAULT = 60;
export const WORLD_WIDTH_MAX = 75;
export const WORLD_WIDTH_MIN = 35;

export const WORLD_HEIGHT_DEFAULT = 44;
export const WORLD_HEIGHT_MAX = 70;
export const WORLD_HEIGHT_MIN = 20;

const STORAGE_KEY_WIDTH = 'sv-portfolio-world-width';
const STORAGE_KEY_HEIGHT = 'sv-portfolio-world-height';
const STORAGE_KEY_MODE = 'sv-portfolio-text-mode';

const clampWidth = (value: number): number =>
  Math.min(WORLD_WIDTH_MAX, Math.max(WORLD_WIDTH_MIN, value));

const clampHeight = (value: number): number =>
  Math.min(WORLD_HEIGHT_MAX, Math.max(WORLD_HEIGHT_MIN, value));

const readWidth = (): number => {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY_WIDTH));

    if (Number.isFinite(stored) && stored > 0) {
      return clampWidth(stored);
    }
  } catch {
    return WORLD_WIDTH_DEFAULT;
  }

  return WORLD_WIDTH_DEFAULT;
};

const writeWidth = (value: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY_WIDTH, String(value));
  } catch {
    return;
  }
};

const readHeight = (): number => {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY_HEIGHT));

    if (Number.isFinite(stored) && stored > 0) {
      return clampHeight(stored);
    }
  } catch {
    return WORLD_HEIGHT_DEFAULT;
  }

  return WORLD_HEIGHT_DEFAULT;
};

const writeHeight = (value: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY_HEIGHT, String(value));
  } catch {
    return;
  }
};

const readTextMode = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY_MODE) === 'true';
  } catch {
    return false;
  }
};

const writeTextMode = (value: boolean): void => {
  try {
    localStorage.setItem(STORAGE_KEY_MODE, String(value));
  } catch {
    return;
  }
};

interface LayoutState {
  resetWorldHeight: () => void;
  resetWorldWidth: () => void;
  setTextMode: (value: boolean) => void;
  setWorldHeight: (percent: number) => void;
  setWorldWidth: (percent: number) => void;
  textMode: boolean;
  toggleTextMode: () => void;
  worldHeight: number;
  worldWidth: number;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  resetWorldHeight: (): void => {
    writeHeight(WORLD_HEIGHT_DEFAULT);
    set({ worldHeight: WORLD_HEIGHT_DEFAULT });
  },
  resetWorldWidth: (): void => {
    writeWidth(WORLD_WIDTH_DEFAULT);
    set({ worldWidth: WORLD_WIDTH_DEFAULT });
  },
  setTextMode: (value): void => {
    writeTextMode(value);
    set({ textMode: value });
  },
  setWorldHeight: (percent): void => {
    const next = Math.round(clampHeight(percent) * 10) / 10;
    writeHeight(next);
    set({ worldHeight: next });
  },
  setWorldWidth: (percent): void => {
    const next = Math.round(clampWidth(percent) * 10) / 10;
    writeWidth(next);
    set({ worldWidth: next });
  },
  toggleTextMode: (): void => {
    set((s) => {
      const next = !s.textMode;
      writeTextMode(next);
      return { textMode: next };
    });
  },
  textMode: readTextMode(),
  worldHeight: readHeight(),
  worldWidth: readWidth(),
}));
