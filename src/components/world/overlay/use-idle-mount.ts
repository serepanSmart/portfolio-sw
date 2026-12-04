import { useEffect, useState } from 'react';

export const useIdleMount = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = (): void => {
      setReady(true);
    };

    const id = window.setTimeout(start, 350);

    return (): void => {
      window.clearTimeout(id);
    };
  }, []);

  return ready;
};
