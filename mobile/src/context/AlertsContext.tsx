import React, { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { apiFetch } from "../lib/api";
import type { Alert } from "../lib/types";
import { useAuth } from "./AuthContext";

const POLL_MS = 30_000;

interface AlertsCtx {
  alerts: Alert[] | null;
  error: string | null;
  unread: number;
  reload: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const AlertsContext = createContext<AlertsCtx | null>(null);

/** The alerts list and the number on its tab, shared so that reading one clears the other. */
export function AlertsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [alerts, setAlerts] = useState<Alert[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const { data, error: failed } = await apiFetch<Alert[]>("/api/notifications", { params: { limit: "50" } });
    setError(failed);
    if (Array.isArray(data)) setAlerts(data);
  }, []);

  useEffect(() => {
    setAlerts(null);
    if (!userId) return;
    void reload();
    // No polling in the background: a push says when there is news.
    const timer = setInterval(() => {
      if (AppState.currentState === "active") void reload();
    }, POLL_MS);
    const resumed = AppState.addEventListener("change", (state) => {
      if (state === "active") void reload();
    });
    return () => {
      clearInterval(timer);
      resumed.remove();
    };
  }, [userId, reload]);

  const markRead = useCallback(
    async (id: string) => {
      setAlerts((list) => list?.map((a) => (a.id === id ? { ...a, read: true } : a)) ?? null);
      const { error: failed } = await apiFetch(`/api/notifications/${id}/read`, { method: "POST" });
      if (failed) await reload();
    },
    [reload],
  );

  const markAllRead = useCallback(async () => {
    setAlerts((list) => list?.map((a) => ({ ...a, read: true })) ?? null);
    const { error: failed } = await apiFetch("/api/notifications/read-all", { method: "POST" });
    if (failed) await reload();
  }, [reload]);

  const value = useMemo(
    () => ({ alerts, error, unread: alerts?.filter((a) => !a.read).length ?? 0, reload, markRead, markAllRead }),
    [alerts, error, reload, markRead, markAllRead],
  );
  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}

export function useAlerts() {
  const value = useContext(AlertsContext);
  if (!value) throw new Error("useAlerts must be used inside AlertsProvider");
  return value;
}
