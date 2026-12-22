"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { PaintColorName, PaintShadeName } from "./colorMixing";

export const PRODUCTS_STORAGE_KEY = "tulinova_products";
export const CART_STORAGE_KEY = "tulinova_cart";
export const ORDERS_STORAGE_KEY = "tulinova_orders";
export const ART_REQUESTS_STORAGE_KEY = "tulinova_art_requests";

// Keep user/theme keys compatible with any already-registered localStorage accounts.
export const USERS_STORAGE_KEY = "campusconnect_users";
export const CURRENT_USER_STORAGE_KEY = "campusconnect_current_user";
export const THEME_STORAGE_KEY = "campusconnect_theme";

export type ThemeMode = "light" | "dark";

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export interface ArtProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  stockStatus: StockStatus;
  description: string;
  badge: string;
  accentClass: string;
  paintColor?: PaintColorName;
  mixResultName?: PaintShadeName;
}

export interface CartItem {
  productId: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
}

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered";

export interface StoreOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  paymentMethod: string;
  senderMobile?: string;
  transactionId?: string;
  promoCode?: string;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  notes?: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type RequestStatus = "Requested" | "In Progress" | "Ready" | "Completed";

export interface CustomArtRequest {
  id: number;
  title: string;
  category: string;
  details: string;
  status: RequestStatus;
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

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

const STORAGE_EVENT = "tulinova:storage";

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

export function ensureProductsSeeded(defaults: ArtProduct[]): void {
  if (typeof window === "undefined") return;
  if (!hasStorageKey(PRODUCTS_STORAGE_KEY)) {
    writeStorage(PRODUCTS_STORAGE_KEY, defaults);
    return;
  }
  const existing = readStorage<ArtProduct[]>(PRODUCTS_STORAGE_KEY, []);
  if (!Array.isArray(existing)) return;

  const defaultById = new Map(defaults.map((p) => [p.id, p]));
  let changed = false;

  const merged = existing.map((item) => {
    const def = defaultById.get(item.id);
    if (!def) return item;
    const needsPaintColor = Boolean(def.paintColor && !item.paintColor);
    const needsMixResult = Boolean(def.mixResultName && !item.mixResultName);
    if (needsPaintColor || needsMixResult) {
      changed = true;
      return {
        ...item,
        ...(needsPaintColor ? { paintColor: def.paintColor } : {}),
        ...(needsMixResult ? { mixResultName: def.mixResultName } : {}),
      };
    }
    return item;
  });

  const existingIds = new Set(existing.map((item) => item.id));
  for (const def of defaults) {
    if (!existingIds.has(def.id)) {
      merged.push(def);
      changed = true;
    }
  }

  if (changed) {
    writeStorage(PRODUCTS_STORAGE_KEY, merged);
  }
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

  const getSnapshot = useCallback(
    () => readStorage<T>(key, fallback),
    [key, fallback]
  );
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
