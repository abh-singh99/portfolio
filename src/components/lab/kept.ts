'use client';

import { useCallback, useState } from 'react';

// Demo progress that survives switching demos and closing the window, until the
// page is reloaded. The demos only ever run in the browser.
const store = new Map<string, unknown>();

export function useKept<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => (store.has(key) ? (store.get(key) as T) : initial));
  const set = useCallback(
    (next: T) => {
      store.set(key, next);
      setValue(next);
    },
    [key],
  );
  return [value, set] as const;
}
