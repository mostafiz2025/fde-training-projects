'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, toApiError } from './api';

interface Loaded<T> {
  path: string;
  data?: T;
  error?: ApiError;
}

/** Reads a path again whenever it changes or reload is called. */
export function useLoad<T>(path: string) {
  const [result, setResult] = useState<Loaded<T>>({ path: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    api<T>(path)
      .then((data) => current && setResult({ path, data }))
      .catch((error) => current && setResult({ path, error: toApiError(error) }));
    return () => {
      current = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const ready = result.path === path;
  return { data: ready ? result.data : undefined, error: ready ? result.error : undefined, reload };
}
