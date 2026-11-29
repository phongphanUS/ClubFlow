import { useEffect, useState } from 'react';
import { requestJson } from './api.js';

export function useResource(path, load = requestJson) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    load(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, load, attempt, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, load, attempt, error });
      });
    return () => controller.abort();
  }, [path, load, attempt]);

  const active = result && result.path === path && result.load === load && result.attempt === attempt ? result : null;
  return {
    loading: !active,
    data: active?.data,
    error: active?.error,
    retry: () => setAttempt((current) => current + 1),
  };
}
