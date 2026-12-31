"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { PaintColorName, PaintShadeName } from "./colorMixing";

export const PRODUCTS_STORAGE_KEY = "tulinova_products";
export const CART_STORAGE_KEY = "tulinova_cart";
export const ORDERS_STORAGE_KEY = "tulinova_orders";
export const ART_REQUESTS_STORAGE_KEY = "tulinova_art_requests";
export const SUPPORT_APPLICATIONS_STORAGE_KEY = "tulinova_support_applications";

// Keep user/theme keys compatible with any already-registered localStorage accounts.
export const USERS_STORAGE_KEY = "campusconnect_users";
export const CURRENT_USER_STORAGE_KEY = "campusconnect_current_user";
export const THEME_STORAGE_KEY = "campusconnect_theme";

export type ThemeMode = "light" | "dark";

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type FramingOption = "Unframed" | "Framed";

export const DEFAULT_FRAME_PRICE = 800;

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
  image?: string;
  wallPreviewImage?: string;
  fallbackImage?: string;
  size?: string;
  medium?: string;
  supportsFraming?: boolean;
  framePrice?: number;
  paintColor?: PaintColorName;
  mixResultName?: PaintShadeName;
  searchKeywords?: string[];
}

export interface CartKitDetails {
  id: string;
  items: string[];
  boxStyle: string;
  giftNote?: string;
  originalSubtotal: number;
  bundleDiscount: number;
}

export interface CartItem {
  productId: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  framing?: FramingOption;
  frameStyle?: string;
  canvasSize?: string;
  kitDetails?: CartKitDetails;
}

export function getCartItemKey(
  item: Pick<
    CartItem,
    "productId" | "framing" | "frameStyle" | "canvasSize" | "kitDetails"
  >
): string {
  const parts = [String(item.productId)];
  if (item.framing) parts.push(item.framing);
  if (item.frameStyle) parts.push(item.frameStyle);
  if (item.canvasSize) parts.push(item.canvasSize);
  if (item.kitDetails?.id) parts.push(`kit:${item.kitDetails.id}`);
  return parts.join("::");
}

export function getEffectiveUnitPrice(
  product: Pick<ArtProduct, "price" | "supportsFraming" | "framePrice">,
  framing?: FramingOption
): number {
  if (product.supportsFraming && framing === "Framed") {
    return product.price + (product.framePrice ?? DEFAULT_FRAME_PRICE);
  }
  return product.price;
}

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered";

export type PaymentStatus =
  | "Unpaid (COD)"
  | "Pending Verification"
  | "Paid (Demo)"
  | "Paid";

export interface StoreOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  paymentMethod: string;
  paymentStatus?: PaymentStatus;
  senderMobile?: string;
  transactionId?: string;
  cardLast4?: string;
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

export function inferPaymentStatus(
  order: Pick<StoreOrder, "paymentMethod" | "paymentStatus">
): PaymentStatus {
  if (order.paymentStatus) return order.paymentStatus;
  const method = order.paymentMethod.toLowerCase();
  if (method.includes("card")) return "Paid (Demo)";
  if (method.includes("bkash") || method.includes("nagad")) {
    return "Pending Verification";
  }
  return "Unpaid (COD)";
}

export function getPaymentStatusBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case "Paid":
    case "Paid (Demo)":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    case "Pending Verification":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    case "Unpaid (COD)":
      return "bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-slate-300 border-slate-200 dark:border-neutral-700";
  }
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

export type SupportProgram =
  | "student-discount"
  | "autistic-child-support"
  | "orphanage-underprivileged";

export type SupportApplicationStatus =
  | "Pending Review"
  | "Under Review"
  | "Approved"
  | "Completed"
  | "Declined";

export interface SupportApplication {
  referenceId: string;
  program: SupportProgram;
  programLabel: string;
  applicantName: string;
  email: string;
  phone: string;
  organization: string;
  verificationId?: string;
  kitType: string;
  quantity: number;
  notes?: string;
  attachmentName?: string | null;
  status?: SupportApplicationStatus;
  submittedAt: string;
}

export type UserRole = "customer" | "inventory_manager" | "admin";

export interface RegisteredUser {
  id: number;
  name: string;
  studentId: string;
  department: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export type SessionUser = Omit<RegisteredUser, "password">;

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  inventory_manager: "Inventory Manager",
  admin: "Admin",
};

export function getRoleBadgeClass(role: UserRole): string {
  switch (role) {
    case "admin":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800";
    case "inventory_manager":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "customer":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
  }
}

export function normalizeUserRole(role: unknown): UserRole {
  if (role === "admin" || role === "inventory_manager" || role === "customer") {
    return role;
  }
  return "customer";
}

export const DEFAULT_DEMO_USERS: RegisteredUser[] = [
  {
    id: 1,
    name: "TuliNova Admin",
    studentId: "ADMIN-001",
    department: "Administration",
    email: "admin@tulinova.com",
    password: "admin123",
    role: "admin",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Inventory Manager",
    studentId: "MGR-001",
    department: "Inventory & Operations",
    email: "manager@tulinova.com",
    password: "manager123",
    role: "inventory_manager",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

/**
 * Ensure default demo accounts exist in localStorage and normalize any legacy
 * user records missing a `role` field to `"customer"`.
 */
export function ensureDemoUsersSeeded(): void {
  if (typeof window === "undefined") return;
  const rawExists = hasStorageKey(USERS_STORAGE_KEY);
  const existing = readStorage<RegisteredUser[]>(USERS_STORAGE_KEY, []);

  let changed = !rawExists || !Array.isArray(existing);
  const normalized = Array.isArray(existing)
    ? existing.map((user) => {
        const role = normalizeUserRole(user.role);
        if (user.role !== role) {
          changed = true;
          return { ...user, role };
        }
        return user;
      })
    : [];

  const existingEmails = new Set(
    normalized.map((u) => u.email.trim().toLowerCase())
  );
  const missingDefaults = DEFAULT_DEMO_USERS.filter(
    (demo) => !existingEmails.has(demo.email.trim().toLowerCase())
  );

  if (missingDefaults.length > 0) {
    writeStorage<RegisteredUser[]>(USERS_STORAGE_KEY, [
      ...missingDefaults,
      ...normalized,
    ]);
    return;
  }

  if (changed) {
    writeStorage<RegisteredUser[]>(USERS_STORAGE_KEY, normalized);
  }
}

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
    const rawParsed = raw === null ? fallback : (JSON.parse(raw) as unknown);
    const isInvalidArray = Array.isArray(fallback) && !Array.isArray(rawParsed);
    const isUnexpectedNull = rawParsed === null && fallback !== null;
    const parsed =
      isInvalidArray || isUnexpectedNull ? fallback : (rawParsed as T);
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
    const lowerItemImage = item.image?.trim().toLowerCase() ?? "";
    const lowerDefImage = def.image?.trim().toLowerCase() ?? "";
    const needsImage = Boolean(
      def.image &&
        (!lowerItemImage ||
          (lowerItemImage.endsWith(".jpg.jpeg") &&
            !lowerDefImage.endsWith(".jpg.jpeg")) ||
          (lowerItemImage.endsWith(".svg") && !lowerDefImage.endsWith(".svg")))
    );
    const lowerItemWallPreview =
      item.wallPreviewImage?.trim().toLowerCase() ?? "";
    const lowerDefWallPreview =
      def.wallPreviewImage?.trim().toLowerCase() ?? "";
    const needsWallPreviewImage = Boolean(
      def.wallPreviewImage &&
        (!lowerItemWallPreview ||
          (lowerItemWallPreview.endsWith(".jpg.jpeg") &&
            !lowerDefWallPreview.endsWith(".jpg.jpeg")) ||
          (lowerItemWallPreview.endsWith(".svg") &&
            !lowerDefWallPreview.endsWith(".svg")))
    );
    const needsFallbackImage = Boolean(def.fallbackImage && !item.fallbackImage);
    const lowerItemFallback = item.fallbackImage?.trim().toLowerCase() ?? "";
    const shouldClearStaleFallback = Boolean(
      def.image &&
        !def.fallbackImage &&
        (lowerItemFallback.endsWith(".svg") ||
          lowerItemFallback.endsWith(".jpg.jpeg"))
    );
    const needsSize = Boolean(def.size && !item.size);
    const needsMedium = Boolean(def.medium && !item.medium);
    const needsSupportsFraming = Boolean(
      def.supportsFraming && item.supportsFraming === undefined
    );
    const needsFramePrice = Boolean(
      def.framePrice !== undefined && item.framePrice === undefined
    );
    const needsSearchKeywords = Boolean(
      def.searchKeywords &&
        (!Array.isArray(item.searchKeywords) ||
          JSON.stringify(item.searchKeywords) !==
            JSON.stringify(def.searchKeywords))
    );
    if (
      needsPaintColor ||
      needsMixResult ||
      needsImage ||
      needsWallPreviewImage ||
      needsFallbackImage ||
      shouldClearStaleFallback ||
      needsSize ||
      needsMedium ||
      needsSupportsFraming ||
      needsFramePrice ||
      needsSearchKeywords
    ) {
      changed = true;
      const next: ArtProduct = {
        ...item,
        ...(needsPaintColor ? { paintColor: def.paintColor } : {}),
        ...(needsMixResult ? { mixResultName: def.mixResultName } : {}),
        ...(needsImage ? { image: def.image } : {}),
        ...(needsWallPreviewImage
          ? { wallPreviewImage: def.wallPreviewImage }
          : {}),
        ...(needsFallbackImage ? { fallbackImage: def.fallbackImage } : {}),
        ...(needsSize ? { size: def.size } : {}),
        ...(needsMedium ? { medium: def.medium } : {}),
        ...(needsSupportsFraming
          ? { supportsFraming: def.supportsFraming }
          : {}),
        ...(needsFramePrice ? { framePrice: def.framePrice } : {}),
        ...(needsSearchKeywords ? { searchKeywords: def.searchKeywords } : {}),
      };
      if (shouldClearStaleFallback) {
        delete next.fallbackImage;
      }
      return next;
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
