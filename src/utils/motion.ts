export const prefersReducedMotion = (): boolean => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

export const isCoarsePointer = (): boolean => {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
};

export const subscribeReducedMotion = (
  listener: (reduced: boolean) => void
): (() => void) => {
  try {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent): void => {
      listener(event.matches);
    };
    query.addEventListener('change', handler);
    return (): void => {
      query.removeEventListener('change', handler);
    };
  } catch {
    return (): void => undefined;
  }
};
