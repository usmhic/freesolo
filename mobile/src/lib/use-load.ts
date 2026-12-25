import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data for a screen and keeps the last good result while it reloads.
 * `load` must be stable (wrap it in `useCallback`); a new `load` starts over,
 * and answers that arrive late are dropped.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const result = await load();
      if (mine !== latest.current) return;
      setData(result);
      setError(null);
    } catch (e) {
      if (mine === latest.current) setError(e instanceof Error ? e.message : "Something went wrong");
    }
    if (mine === latest.current) setLoading(false);
  }, [load]);

  useEffect(() => {
    setLoading(true);
    void reload();
    return () => {
      latest.current++;
    };
  }, [reload]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  return { data, error, loading, refreshing, refresh, reload, setData };
}

/** Reloads when the user comes back to a screen, since something may have changed meanwhile. */
export function useReloadOnReturn(reload: () => Promise<unknown>) {
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) first.current = false;
      else void reload();
    }, [reload]),
  );
}
