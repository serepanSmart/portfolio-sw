interface Activity {
  calmUntil: number;
  frameRate: number;
  lastInput: number;
  navLockUntil: number;
  overCanvas: boolean;
  visible: boolean;
}

const state: Activity = {
  calmUntil: 0,
  frameRate: 60,
  lastInput: performance.now(),
  navLockUntil: 0,
  overCanvas: false,
  visible: true,
};

export const activity: Readonly<Activity> = state;

export const keepAwake = (): void => {
  state.lastInput = performance.now();
};

export const wake = (holdMs = 0): void => {
  const now = performance.now();
  state.lastInput = now;

  if (holdMs > 0) {
    state.calmUntil = Math.max(state.calmUntil, now + holdMs);
  }
};

export const setFrameRate = (value: number): void => {
  state.frameRate = value;
};

export const setOverCanvas = (value: boolean): void => {
  state.overCanvas = value;
};

export const setVisible = (value: boolean): void => {
  state.visible = value;
};

export const lockNavigation = (ms: number): void => {
  state.navLockUntil = performance.now() + ms;
};

export const unlockNavigation = (): void => {
  state.navLockUntil = 0;
};

export const isNavigationLocked = (): boolean =>
  performance.now() < state.navLockUntil;
