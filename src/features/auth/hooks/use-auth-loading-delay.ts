import { useEffect, useRef, useState } from "react";

const MIN_LOADING_DURATION_MS = 800;

export function useAuthLoadingDelay(isLoading: boolean) {
  const [keepVisible, setKeepVisible] = useState(true);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    startedAt.current ??= performance.now();

    if (isLoading) {
      setKeepVisible(true);
      return;
    }

    const remaining = Math.max(
      0,
      MIN_LOADING_DURATION_MS - (performance.now() - startedAt.current),
    );
    const timer = window.setTimeout(() => {
      startedAt.current = null;
      setKeepVisible(false);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [isLoading]);

  return isLoading || keepVisible;
}
