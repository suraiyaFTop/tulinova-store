"use client";

import { useCallback, useSyncExternalStore } from "react";

export const PROJECTS_STORAGE_KEY = "campusconnect_projects";
export const TASKS_STORAGE_KEY = "campusconnect_react_tasks";
export const USERS_STORAGE_KEY = "campusconnect_users";
export const CURRENT_USER_STORAGE_KEY = "campusconnect_current_user";
export const THEME_STORAGE_KEY = "campusconnect_theme";

export type ThemeMode = "light" | "dark";

export interface ProjectEntry {
  id: number;
  name: string;
  department: string;
  project: string;
}

export interface ReactTask {
  id: number;
  title: string;
  department?: string;
  completed: boolean;
  createdAt: string;
}

export interface RegisteredUser {
  id: number;
  name: string;
  studentId: string;
  department: string;
  email: string;
  password: string;
  createdAt: string;
}

export type SessionUser = Omit<RegisteredUser, "password">;

const STORAGE_EVENT = "campusconnect:storage";

// Cache parsed values per key so useSyncExternalStore gets referentially stable snapshots.
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.value as T;
    }
    const parsed = raw === null ? fallback : (JSON.parse(raw) as T);
    snapshotCache.set(key, { raw, value: parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(value);
  window.localStorage.setItem(key, raw);
  snapshotCache.set(key, { raw, value });
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }));
}

export function hasStorageKey(key: string): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(key) !== null;
}

/**
 * Subscribe to a JSON-serialized localStorage key without SSR hydration mismatches.
 * Callers must pass a module-level constant for `fallback` so server snapshots stay stable.
 */
export function useLocalStorageState<T>(
  key: string,
  fallback: T
): [T, (next: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      const handleCustom = (e: Event) => {
        const custom = e as CustomEvent<{ key: string }>;
        if (custom.detail?.key === key) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", handleStorage);
      window.addEventListener(STORAGE_EVENT, handleCustom);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(STORAGE_EVENT, handleCustom);
      };
    },
    [key]
  );

  const getSnapshot = useCallback(() => readStorage<T>(key, fallback), [key, fallback]);
  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setState = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = readStorage<T>(key, fallback);
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      writeStorage<T>(key, resolved);
    },
    [key, fallback]
  );

  return [state, setState];
}
