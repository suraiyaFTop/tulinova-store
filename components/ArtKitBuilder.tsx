"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import ProductImage from "./ProductImage";
import { DEFAULT_ART_PRODUCTS } from "@/lib/catalog";
import {
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  PRODUCTS_STORAGE_KEY,
  ensureProductsSeeded,
  formatBDT,
  hasStorageKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_SUBSCRIBE = () => () => {};

type BoxStyleId = "standard" | "premium";

const BOX_STYLES: {
  id: BoxStyleId;
  label: string;
  price: number;
  description: string;
  badge: string;
}[] = [
  {
    id: "standard",
    label: "Standard Craft Box",
    price: 0,
    description:
      "Sturdy eco-friendly kraft art box lined with protective tissue paper.",
    badge: "Included",
  },
  {
    id: "premium",
    label: "Premium Ribbon Box",
    price: 250,
    description:
      "Keepsake rose-trimmed gift box finished with a satin ribbon & printed card.",
    badge: "+৳250",
  },
];

const KIT_BUNDLE_DISCOUNT_RATE = 0.1;
const MAX_GIFT_NOTE_LENGTH = 240;

function createKitMeta(): { kitId: string; productId: number } {
  const now = Date.now();
  return {
    kitId: String(now),
    productId: 9000 + (now % 1000),
  };
}

function isSurfaceProduct(p: ArtProduct): boolean {
  const cat = p.category.toLowerCase();
  return (
    cat.includes("canvas") ||
    cat.includes("sketch") ||
    cat.includes("paper")
  );
}

function isPaintProduct(p: ArtProduct): boolean {
  const cat = p.category.toLowerCase();
  return (
    (cat.includes("paint") && !cat.includes("painting")) ||
    cat.includes("pastel")
  );
}

function isBrushProduct(p: ArtProduct): boolean {
  const cat = p.category.toLowerCase();
  return cat.includes("brush") || cat.includes("knife");
}

function isInStock(p: ArtProduct): boolean {
  return p.stock > 0 && p.stockStatus !== "Out of Stock";
}

function CheckBadge({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
        active
          ? "border-[#EC4899] bg-[#EC4899] text-white"
          : "border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-900"
      }`}
    >
      {active && (
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
          <path
            fillRule="evenodd"
            d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </span>
  );
}

export default function ArtKitBuilder() {
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [storedProducts] = useLocalStorageState<ArtProduct[]>(
    PRODUCTS_STORAGE_KEY,
    EMPTY_PRODUCTS
  );
  const [cart, setCart] = useLocalStorageState<CartItem[]>(
    CART_STORAGE_KEY,
    EMPTY_CART
  );

  const [selectedSurfaceId, setSelectedSurfaceId] = useState<number | null>(
    null
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [boxStyleId, setBoxStyleId] = useState<BoxStyleId>("standard");
  const [giftNote, setGiftNote] = useState("");
  const [addedFeedback, setAddedFeedback] = useState<{
    name: string;
    total: number;
    saved: number;
  } | null>(null);

  useEffect(() => {
    ensureProductsSeeded(DEFAULT_ART_PRODUCTS);
  }, []);

  const products = useMemo(() => {
    if (!isClient) return DEFAULT_ART_PRODUCTS;
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const surfaceProducts = useMemo(
    () => products.filter(isSurfaceProduct),
    [products]
  );

  const paintProducts = useMemo(() => {
    const list = products.filter(isPaintProduct);
    // Show full paint sets & pastel boxes before individual single tubes
    return [...list].sort((a, b) => {
      const aIsSingle = Boolean(a.paintColor || a.mixResultName);
      const bIsSingle = Boolean(b.paintColor || b.mixResultName);
      if (aIsSingle === bIsSingle) return a.id - b.id;
      return aIsSingle ? 1 : -1;
    });
  }, [products]);

  const brushProducts = useMemo(
    () => products.filter(isBrushProduct),
    [products]
  );

  const productById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const selectedSurface =
    selectedSurfaceId !== null
      ? (productById.get(selectedSurfaceId) ?? null)
      : null;

  const selectedAddons = useMemo(
    () =>
      selectedAddonIds
        .map((id) => productById.get(id))
        .filter((p): p is ArtProduct => Boolean(p)),
    [selectedAddonIds, productById]
  );

  const selectedBox =
    BOX_STYLES.find((b) => b.id === boxStyleId) ?? BOX_STYLES[0];

  const itemsSubtotal =
    (selectedSurface?.price ?? 0) +
    selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const preDiscountSubtotal =
    itemsSubtotal + (selectedSurface || selectedAddons.length > 0 ? selectedBox.price : 0);

  const hasSurface = Boolean(selectedSurface);
  const hasAddon = selectedAddons.length > 0;
  const isKitComplete = hasSurface && hasAddon;

  const bundleDiscount = isKitComplete
    ? Math.round(preDiscountSubtotal * KIT_BUNDLE_DISCOUNT_RATE)
    : 0;
  const finalTotal = Math.max(0, preDiscountSubtotal - bundleDiscount);

  const toggleAddon = (productId: number) => {
    setAddedFeedback(null);
    setSelectedAddonIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectSurface = (productId: number) => {
    setAddedFeedback(null);
    setSelectedSurfaceId((prev) => (prev === productId ? null : productId));
  };

  const handleAddKitToCart = () => {
    if (!selectedSurface || selectedAddons.length === 0) return;

    const trimmedNote = giftNote.trim();
    const kitItems = [selectedSurface, ...selectedAddons];
    const itemNames = kitItems.map((p) => p.name);
    const { kitId, productId } = createKitMeta();
    const kitName = `Custom Art Kit (${selectedSurface.name} + ${selectedAddons.length} ${
      selectedAddons.length === 1 ? "item" : "items"
    })`;

    const newCartItem: CartItem = {
      productId,
      name: kitName,
      category: "Custom Art Kit",
      price: finalTotal,
      quantity: 1,
      kitDetails: {
        id: kitId,
        items: itemNames,
        boxStyle: selectedBox.label,
        ...(trimmedNote ? { giftNote: trimmedNote } : {}),
        originalSubtotal: preDiscountSubtotal,
        bundleDiscount,
      },
    };

    setCart((prev) => [...prev, newCartItem]);
    setAddedFeedback({
      name: kitName,
      total: finalTotal,
      saved: bundleDiscount,
    });
  };

  const handleResetKit = () => {
    setSelectedSurfaceId(null);
    setSelectedAddonIds([]);
    setBoxStyleId("standard");
    setGiftNote("");
    setAddedFeedback(null);
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="max-w-6xl mx-auto mt-2 space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-gradient-to-br from-pink-50 via-white to-rose-50/70 dark:from-neutral-900 dark:via-neutral-900 dark:to-pink-950/30 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899] px-3 py-1 text-xs font-bold text-white shadow-xs">
              Automatic 10% Bundle Discount
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Build Your Own Art Kit
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
              Curate a personalized painting gift box in three quick steps: pick
              a base canvas or sketchbook, add paints &amp; brushes, finish with
              a gift note — and save <strong>10% automatically</strong>.
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-gray-900 dark:text-white hover:border-[#EC4899] transition-colors shrink-0"
          >
            <span>View Cart</span>
            <span className="rounded-full bg-[#EC4899] px-2 py-0.5 text-xs font-bold text-white">
              {totalCartItems}
            </span>
          </Link>
        </div>

        {/* 3-Step Mini Progress Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              step: 1,
              title: "Base Surface",
              detail: selectedSurface
                ? selectedSurface.name
                : "Choose 1 canvas or pad",
              done: hasSurface,
            },
            {
              step: 2,
              title: "Paints & Brushes",
              detail: hasAddon
                ? `${selectedAddons.length} ${
                    selectedAddons.length === 1 ? "item" : "items"
                  } selected`
                : "Pick 1 or more tools",
              done: hasAddon,
            },
            {
              step: 3,
              title: "Gift Touch",
              detail: giftNote.trim()
                ? `${selectedBox.label} + Note`
                : selectedBox.label,
              done: isKitComplete,
            },
          ].map((s) => (
            <div
              key={s.step}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                s.done
                  ? "border-[#EC4899]/60 bg-white dark:bg-neutral-950"
                  : "border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-neutral-950/50"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  s.done
                    ? "bg-[#EC4899] text-white"
                    : "bg-gray-200 dark:bg-neutral-800 text-gray-600 dark:text-gray-300"
                }`}
              >
                {s.done ? "✓" : s.step}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 dark:text-white">
                  Step {s.step}: {s.title}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {s.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Split Layout: Builder Steps (Left) + Sticky Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* STEP 1: Base Surface */}
          <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                  Step 1 of 3
                </p>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Choose Your Base Surface
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Select one stretched canvas or heavyweight sketchbook pad.
                </p>
              </div>
              {selectedSurface && (
                <span className="rounded-full bg-pink-100 dark:bg-pink-950/60 border border-[#F472B6]/40 px-3 py-1 text-xs font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                  Selected
                </span>
              )}
            </div>

            {surfaceProducts.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No canvases or sketchbooks found in the catalog.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {surfaceProducts.map((product) => {
                  const selected = selectedSurfaceId === product.id;
                  const available = isInStock(product);
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={!available}
                      aria-pressed={selected}
                      onClick={() => handleSelectSurface(product.id)}
                      className={`group text-left rounded-xl border overflow-hidden transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex flex-col ${
                        selected
                          ? "border-[#EC4899] ring-2 ring-[#F472B6]/45 bg-pink-50/50 dark:bg-pink-950/20"
                          : "border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 shadow-xs hover:shadow-md hover:border-[#F472B6]/70"
                      }`}
                    >
                      <ProductImage
                        src={product.image}
                        fallbackSrc={product.fallbackImage}
                        alt={product.name}
                        category={product.category}
                        accentClass={product.accentClass}
                        className="w-full aspect-[4/3]"
                        imgClassName="transition-transform duration-300 group-hover:scale-105"
                      >
                        <div className="pointer-events-none absolute top-2.5 right-2.5">
                          <CheckBadge active={selected} />
                        </div>
                        <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          {product.badge}
                        </span>
                      </ProductImage>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white leading-snug">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                            {product.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                          <span className="text-base font-extrabold text-gray-900 dark:text-white">
                            {formatBDT(product.price)}
                          </span>
                          <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                            {available
                              ? selected
                                ? "Selected ✓"
                                : "Select Surface"
                              : "Out of Stock"}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* STEP 2: Paints & Brushes (Multi-select) */}
          <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 space-y-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                  Step 2 of 3
                </p>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Pick Paints &amp; Brushes
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Multi-select allowed — mix paint sets, individual tubes,
                  pastels, and brushes.
                </p>
              </div>
              <span className="rounded-full bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 px-3 py-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
                {selectedAddons.length} selected
              </span>
            </div>

            {/* Sub-group A: Brushes & Tools */}
            {brushProducts.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Brushes &amp; Palette Knives
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {brushProducts.map((product) => {
                    const selected = selectedAddonIds.includes(product.id);
                    const available = isInStock(product);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        disabled={!available}
                        aria-pressed={selected}
                        onClick={() => toggleAddon(product.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          selected
                            ? "border-[#EC4899] ring-2 ring-[#F472B6]/40 bg-pink-50/60 dark:bg-pink-950/25"
                            : "border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 shadow-xs hover:shadow-md hover:border-[#F472B6]/70"
                        }`}
                      >
                        <ProductImage
                          src={product.image}
                          fallbackSrc={product.fallbackImage}
                          alt={product.name}
                          category={product.category}
                          accentClass={product.accentClass}
                          className="h-16 w-16 rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight line-clamp-2">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs font-extrabold text-[#DB2777] dark:text-[#F472B6]">
                            {formatBDT(product.price)}
                          </p>
                        </div>
                        <CheckBadge active={selected} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-group B: Paint Sets, Pastels & Acrylic Tubes */}
            {paintProducts.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Paint Sets, Pastels &amp; Studio Acrylics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {paintProducts.map((product) => {
                    const selected = selectedAddonIds.includes(product.id);
                    const available = isInStock(product);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        disabled={!available}
                        aria-pressed={selected}
                        onClick={() => toggleAddon(product.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          selected
                            ? "border-[#EC4899] ring-2 ring-[#F472B6]/40 bg-pink-50/60 dark:bg-pink-950/25"
                            : "border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 shadow-xs hover:shadow-md hover:border-[#F472B6]/70"
                        }`}
                      >
                        <ProductImage
                          src={product.image}
                          fallbackSrc={product.fallbackImage}
                          alt={product.name}
                          category={product.category}
                          accentClass={product.accentClass}
                          className="h-16 w-16 rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight line-clamp-2">
                              {product.name}
                            </p>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#DB2777] dark:text-[#F472B6]">
                              {formatBDT(product.price)}
                            </span>
                            <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                              {product.badge}
                            </span>
                          </div>
                        </div>
                        <CheckBadge active={selected} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* STEP 3: Gift Touch */}
          <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 space-y-5 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                Step 3 of 3
              </p>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Add a Gift Touch
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Choose your packaging style and optionally include a heartfelt
                note printed on cardstock.
              </p>
            </div>

            {/* Box Style Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BOX_STYLES.map((box) => {
                const selected = boxStyleId === box.id;
                return (
                  <button
                    key={box.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setBoxStyleId(box.id);
                      setAddedFeedback(null);
                    }}
                    className={`rounded-xl border p-4 text-left transition-all cursor-pointer space-y-1.5 ${
                      selected
                        ? "border-[#EC4899] ring-2 ring-[#F472B6]/40 bg-pink-50/60 dark:bg-pink-950/25"
                        : "border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 hover:border-[#F472B6]/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                            box.id === "premium"
                              ? "bg-gradient-to-br from-[#DB2777] to-[#F472B6] text-white"
                              : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300"
                          }`}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <rect x="3" y="8" width="18" height="4" rx="1" />
                            <path d="M12 8v13" />
                            <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                            <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                          </svg>
                        </span>
                        {box.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          box.price === 0
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                            : "bg-pink-100 dark:bg-pink-950 text-[#BE185D] dark:text-[#F9A8D4]"
                        }`}
                      >
                        {box.badge}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      {box.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Optional Custom Gift Note */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="kit-gift-note"
                  className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300"
                >
                  Custom Gift Note (Optional)
                </label>
                <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                  {giftNote.length}/{MAX_GIFT_NOTE_LENGTH}
                </span>
              </div>
              <textarea
                id="kit-gift-note"
                rows={3}
                maxLength={MAX_GIFT_NOTE_LENGTH}
                value={giftNote}
                onChange={(e) => {
                  setGiftNote(e.target.value);
                  setAddedFeedback(null);
                }}
                placeholder="Write a personal message to include inside the box (e.g. Happy Birthday! Keep creating beautiful art ✨)"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#EC4899]/25 resize-none"
              />
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Bundle Summary Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
          <div className="rounded-2xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-md space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  Your Art Kit Summary
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isKitComplete
                    ? "10% Bundle Discount unlocked!"
                    : "Select a surface + 1 paint/brush"}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  isKitComplete
                    ? "bg-[#EC4899] text-white"
                    : "bg-gray-100 dark:bg-neutral-800 text-gray-500 dark:text-gray-400"
                }`}
              >
                -10%
              </span>
            </div>

            {/* Selected Items List */}
            <div className="space-y-2.5 text-sm">
              {/* Surface */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Base Surface
                </p>
                {selectedSurface ? (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 px-3 py-2">
                    <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {selectedSurface.name}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {formatBDT(selectedSurface.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedSurfaceId(null)}
                        aria-label={`Remove ${selectedSurface.name}`}
                        className="text-gray-400 hover:text-red-500 font-bold text-xs cursor-pointer"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs italic text-gray-400 dark:text-gray-500">
                    None selected yet (Step 1)
                  </p>
                )}
              </div>

              {/* Paints & Brushes */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Paints &amp; Brushes ({selectedAddons.length})
                </p>
                {selectedAddons.length > 0 ? (
                  <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                    {selectedAddons.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 px-3 py-1.5"
                      >
                        <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                            {formatBDT(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleAddon(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-gray-400 hover:text-red-500 font-bold text-xs cursor-pointer"
                          >
                            &times;
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-gray-400 dark:text-gray-500">
                    None selected yet (Step 2)
                  </p>
                )}
              </div>

              {/* Gift Box */}
              <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-pink-50/50 dark:bg-pink-950/20 px-3 py-2 text-xs">
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {selectedBox.label}
                </span>
                <span className="font-bold text-[#BE185D] dark:text-[#F9A8D4]">
                  {selectedBox.price === 0
                    ? "Free"
                    : `+${formatBDT(selectedBox.price)}`}
                </span>
              </div>

              {/* Gift Note Preview */}
              {giftNote.trim() && (
                <div className="rounded-lg border border-dashed border-[#F472B6]/60 bg-pink-50/40 dark:bg-pink-950/15 p-2.5 text-xs">
                  <p className="font-bold text-[#BE185D] dark:text-[#F9A8D4] text-[10px] uppercase tracking-wider mb-0.5">
                    Gift Card Note
                  </p>
                  <p className="italic text-gray-700 dark:text-gray-300 break-words">
                    &ldquo;{giftNote.trim()}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {/* Pricing Breakdown */}
            <dl className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-3 text-sm">
              <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-gray-900 dark:text-white">
                  {formatBDT(preDiscountSubtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#DB2777] dark:text-[#F472B6]">
                <dt className="font-medium">10% Bundle Discount</dt>
                <dd className="font-bold">
                  {isKitComplete
                    ? `-${formatBDT(bundleDiscount)}`
                    : "Locked"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-2 text-lg font-extrabold">
                <dt className="text-gray-900 dark:text-white">Kit Total</dt>
                <dd className="text-[#DB2777] dark:text-[#F472B6]">
                  {formatBDT(finalTotal)}
                </dd>
              </div>
            </dl>

            {isKitComplete && (
              <p className="text-[11px] text-center font-medium text-emerald-700 dark:text-emerald-300">
                {finalTotal >= 2000
                  ? "This custom kit qualifies for Free Shipping!"
                  : `Add ${formatBDT(2000 - finalTotal)} more for Free Shipping.`}
              </p>
            )}

            {/* Add to Cart Button */}
            <button
              type="button"
              disabled={!isKitComplete}
              onClick={handleAddKitToCart}
              className="w-full rounded-xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-opacity"
            >
              {isKitComplete
                ? `Add Custom Kit to Cart — ${formatBDT(finalTotal)}`
                : "Select Surface + Paint/Brush to Continue"}
            </button>

            {addedFeedback && (
              <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
                <p className="font-bold">
                  Custom kit added to your cart! You saved{" "}
                  {formatBDT(addedFeedback.saved)}.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/cart"
                    className="font-bold underline hover:opacity-80"
                  >
                    View Cart &amp; Checkout &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={handleResetKit}
                    className="font-semibold text-gray-700 dark:text-gray-300 hover:underline cursor-pointer"
                  >
                    Build Another Kit
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
