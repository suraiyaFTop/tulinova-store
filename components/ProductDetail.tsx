"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DEFAULT_ART_PRODUCTS } from "@/lib/catalog";
import FramingSelector from "./FramingSelector";
import ProductImage from "./ProductImage";
import WallPreviewModal, {
  type WallPreviewCartConfig,
} from "./WallPreviewModal";
import {
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  DEFAULT_FRAME_PRICE,
  FramingOption,
  PRODUCTS_STORAGE_KEY,
  StockStatus,
  formatBDT,
  getCartItemKey,
  getEffectiveUnitPrice,
  hasStorageKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_SUBSCRIBE = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
}

function getStockBadgeClass(status: StockStatus): string {
  switch (status) {
    case "In Stock":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800";
    case "Low Stock":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    case "Out of Stock":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800";
  }
}

function ProductDetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-8 animate-pulse">
      <div className="h-5 w-40 rounded bg-gray-200 dark:bg-neutral-800" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-6 h-80 sm:h-96 rounded-xl bg-gray-200 dark:bg-neutral-800" />
        <div className="md:col-span-6 space-y-4">
          <div className="h-6 w-28 rounded bg-gray-200 dark:bg-neutral-800" />
          <div className="h-9 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />
          <div className="h-6 w-24 rounded-full bg-gray-200 dark:bg-neutral-800" />
          <div className="h-9 w-32 rounded bg-gray-200 dark:bg-neutral-800" />
          <div className="h-20 w-full rounded bg-gray-200 dark:bg-neutral-800" />
          <div className="h-12 w-full rounded bg-gray-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

function ProductDetailInner({
  productIdParam,
}: {
  productIdParam: string;
}) {
  const isClient = useIsClient();
  const [storedProducts] = useLocalStorageState<ArtProduct[]>(
    PRODUCTS_STORAGE_KEY,
    EMPTY_PRODUCTS
  );
  const [cart, setCart] = useLocalStorageState<CartItem[]>(
    CART_STORAGE_KEY,
    EMPTY_CART
  );

  const [quantity, setQuantity] = useState(1);
  const [framing, setFraming] = useState<FramingOption>("Unframed");
  const [isWallPreviewOpen, setIsWallPreviewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const products = useMemo(() => {
    if (!isClient) return EMPTY_PRODUCTS;
    // Before StoreSeeder writes the key on a fresh browser, fall back to the default catalog
    // so direct visits to /shop/101 don't briefly flash "Product not found".
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const parsedId = /^\d+$/.test(productIdParam)
    ? Number(productIdParam)
    : null;

  const product = useMemo(() => {
    if (parsedId === null) return undefined;
    return products.find((p) => p.id === parsedId);
  }, [products, parsedId]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id);
    const sameCategory = others.filter((p) => p.category === product.category);
    const differentCategory = others.filter(
      (p) => p.category !== product.category
    );
    return [...sameCategory, ...differentCategory].slice(0, 3);
  }, [products, product]);

  const inCartQty = useMemo(() => {
    if (!product) return 0;
    return cart
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);
  }, [cart, product]);

  if (!isClient) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto mt-6 space-y-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:underline"
        >
          &larr; Back to Shop
        </Link>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800 text-2xl font-bold text-gray-500 dark:text-gray-400">
            ?
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">Product not found</h1>
          <p className="mx-auto max-w-md text-sm text-gray-600 dark:text-gray-400">
            We couldn&apos;t find an art supply matching ID{" "}
            <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
              {productIdParam}
            </span>
            . It may have been removed or the link may be invalid.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="rounded bg-black dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
            >
              Back to Shop
            </Link>
            <Link
              href="/"
              className="rounded border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOutOfStock =
    product.stockStatus === "Out of Stock" || product.stock <= 0;
  const maxAddable = isOutOfStock ? 0 : Math.max(0, product.stock - inCartQty);
  const selectedQty =
    maxAddable === 0 ? 0 : Math.min(Math.max(1, quantity), maxAddable);
  const effectiveStatus: StockStatus =
    product.stock <= 0 ? "Out of Stock" : product.stockStatus;
  const selectedFraming = product.supportsFraming ? framing : undefined;
  const unitPrice = getEffectiveUnitPrice(product, selectedFraming);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, Math.min(prev, maxAddable) - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(maxAddable, Math.max(1, prev) + 1));
  };

  const handleAddToCart = () => {
    if (isOutOfStock || maxAddable <= 0 || selectedQty <= 0) return;

    const targetKey = getCartItemKey({
      productId: product.id,
      framing: selectedFraming,
    });

    setCart((prev) => {
      const existing = prev.find((item) => getCartItemKey(item) === targetKey);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + selectedQty);
        return prev.map((item) =>
          getCartItemKey(item) === targetKey
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: unitPrice,
          quantity: selectedQty,
          ...(selectedFraming ? { framing: selectedFraming } : {}),
        },
      ];
    });

    const unitLabel = selectedQty === 1 ? "item" : "items";
    const framingLabel = selectedFraming ? ` — ${selectedFraming}` : "";
    showToast(
      `Added ${selectedQty} ${unitLabel} (${product.name}${framingLabel}) to cart.`
    );
    setQuantity(1);
  };

  const handleAddFromWallPreview = (
    itemProduct: ArtProduct,
    config: WallPreviewCartConfig
  ) => {
    if (isOutOfStock || maxAddable <= 0) return;

    const targetKey = getCartItemKey({
      productId: itemProduct.id,
      framing: config.framing,
      frameStyle: config.frameStyle,
      canvasSize: config.canvasSize,
    });

    setCart((prev) => {
      const existing = prev.find((item) => getCartItemKey(item) === targetKey);
      if (existing) {
        const nextQty = Math.min(itemProduct.stock, existing.quantity + 1);
        return prev.map((item) =>
          getCartItemKey(item) === targetKey
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: itemProduct.id,
          name: itemProduct.name,
          category: itemProduct.category,
          price: config.unitPrice,
          quantity: 1,
          framing: config.framing,
          frameStyle: config.frameStyle,
          canvasSize: config.canvasSize,
        },
      ];
    });

    showToast(
      `Added ${itemProduct.name} (${config.frameStyle}, ${config.canvasSize}) to cart.`
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-10">
      {/* Navigation / Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 font-semibold text-gray-900 dark:text-gray-100 hover:underline"
          >
            &larr; Back to Shop
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:underline"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate max-w-[14rem] sm:max-w-xs text-gray-500 dark:text-gray-400">
            {product.name}
          </span>
        </nav>

        <Link
          href="/cart"
          className="text-sm font-semibold underline hover:text-gray-700 dark:hover:text-gray-300"
        >
          View Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </Link>
      </div>

      {/* Main Product Layout */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Visual Preview / Product Image */}
        <div className="md:col-span-6 space-y-3">
          <div
            className={`rounded-2xl transition-all duration-300 ${
              product.supportsFraming && framing === "Framed"
                ? "p-5 bg-[#e8dfd3] dark:bg-[#2a231d] border border-[#cbbba6] dark:border-[#4b3f33] shadow-lg"
                : ""
            }`}
          >
            <ProductImage
              src={
                product.supportsFraming &&
                framing === "Framed" &&
                product.wallPreviewImage
                  ? product.wallPreviewImage
                  : product.image
              }
              fallbackSrc={
                product.supportsFraming &&
                framing === "Framed" &&
                product.wallPreviewImage
                  ? product.image ?? product.fallbackImage
                  : product.fallbackImage
              }
              alt={product.name}
              category={product.category}
              accentClass={product.accentClass}
              loading="eager"
              className={`aspect-square transition-all duration-300 ${
                product.supportsFraming && framing === "Framed"
                  ? "rounded-sm ring-[12px] ring-[#4a3525] shadow-2xl"
                  : "rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 p-4 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-black/45 to-transparent">
                <span className="rounded-full bg-black/55 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-white">
                  {product.category}
                </span>
                <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-900 shadow-xs">
                  {product.badge}
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 flex items-center justify-between gap-2 text-xs text-white bg-gradient-to-t from-black/55 to-transparent">
                <span className="font-mono">SKU #{product.id}</span>
                <span>
                  {product.supportsFraming
                    ? `${framing} Preview`
                    : "TuliNova Studio Edition"}
                </span>
              </div>
            </ProductImage>
          </div>

          {(product.supportsFraming ||
            product.category.toLowerCase().includes("painting")) && (
            <button
              type="button"
              onClick={() => setIsWallPreviewOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#F472B6]/60 bg-pink-50 dark:bg-pink-950/30 px-4 py-3 text-sm font-bold text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-100 dark:hover:bg-pink-950/55 transition-colors cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Preview on Wall
            </button>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="md:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded bg-gray-100 dark:bg-neutral-800 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:text-gray-300">
                {product.category}
              </span>
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                  effectiveStatus
                )}`}
              >
                {effectiveStatus}
                {isOutOfStock ? "" : ` (${product.stock} available)`}
              </span>
              {inCartQty > 0 && (
                <span className="inline-block rounded-full bg-gray-900 dark:bg-gray-100 text-white dark:text-black px-2.5 py-0.5 text-xs font-semibold">
                  {inCartQty} in cart
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3">
              <p className="text-3xl font-bold">{formatBDT(unitPrice)}</p>
              {selectedFraming === "Framed" && (
                <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                  Includes {formatBDT(product.framePrice ?? DEFAULT_FRAME_PRICE)}{" "}
                  studio frame
                </span>
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Free studio shipping on orders over ৳2,000
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Description
            </h2>
            <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Framing Option Selector (for Paintings & Calligraphy) */}
          {product.supportsFraming && (
            <FramingSelector
              basePrice={product.price}
              framePrice={product.framePrice ?? DEFAULT_FRAME_PRICE}
              value={framing}
              onChange={setFraming}
            />
          )}

          {/* Quantity Selector & Add to Cart */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm font-semibold">Quantity</span>
              <div className="inline-flex items-center rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950">
                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={isOutOfStock || maxAddable === 0 || selectedQty <= 1}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-2 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  -
                </button>
                <span
                  aria-live="polite"
                  className="px-4 py-2 text-sm font-semibold min-w-[3rem] text-center"
                >
                  {selectedQty}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  disabled={
                    isOutOfStock || maxAddable === 0 || selectedQty >= maxAddable
                  }
                  aria-label="Increase quantity"
                  className="px-3.5 py-2 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            </div>

            {!isOutOfStock && maxAddable === 0 ? (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                All {product.stock} available units are already in your cart.
              </p>
            ) : !isOutOfStock && selectedQty >= maxAddable ? (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Maximum available stock selected ({maxAddable} left to add).
              </p>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={isOutOfStock || maxAddable === 0}
                onClick={handleAddToCart}
                className="flex-1 rounded bg-black dark:bg-white px-5 py-3 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : maxAddable === 0
                    ? "Max Stock in Cart"
                    : selectedQty > 1
                      ? `Add ${selectedQty} to Cart — ${formatBDT(
                          unitPrice * selectedQty
                        )}`
                      : `Add to Cart — ${formatBDT(unitPrice)}`}
              </button>

              {inCartQty > 0 && (
                <Link
                  href="/cart"
                  className="inline-flex items-center justify-center rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-5 py-3 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  View Cart &rarr;
                </Link>
              )}
            </div>

            {toastMessage && (
              <div className="rounded-lg border border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/50 px-3.5 py-2.5 text-sm text-green-900 dark:text-green-200 flex flex-wrap items-center justify-between gap-2">
                <span>{toastMessage}</span>
                <Link href="/cart" className="font-semibold underline">
                  Go to Cart &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Product Meta Summary */}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {product.size && (
              <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
                <dt className="text-xs text-gray-500 dark:text-gray-400">
                  Canvas Size
                </dt>
                <dd className="mt-0.5 font-semibold">{product.size}</dd>
              </div>
            )}
            {product.medium && (
              <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
                <dt className="text-xs text-gray-500 dark:text-gray-400">
                  Medium
                </dt>
                <dd className="mt-0.5 font-semibold">{product.medium}</dd>
              </div>
            )}
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <dt className="text-xs text-gray-500 dark:text-gray-400">SKU</dt>
              <dd className="mt-0.5 font-mono font-semibold">#{product.id}</dd>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <dt className="text-xs text-gray-500 dark:text-gray-400">
                Collection
              </dt>
              <dd className="mt-0.5 font-semibold">{product.badge}</dd>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <dt className="text-xs text-gray-500 dark:text-gray-400">
                Availability
              </dt>
              <dd className="mt-0.5 font-semibold">
                {isOutOfStock ? "Out of Stock" : `${product.stock} in stock`}
              </dd>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
              <dt className="text-xs text-gray-500 dark:text-gray-400">
                Shipping
              </dt>
              <dd className="mt-0.5 font-semibold">৳80 (Free ৳2,000+)</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-gray-200 dark:border-gray-800 pt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold">Related Products</h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                More studio picks to pair with {product.name}
              </p>
            </div>
            <Link href="/shop" className="text-sm font-semibold underline">
              View full catalog &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedProducts.map((related) => {
              const relatedStatus: StockStatus =
                related.stock <= 0 ? "Out of Stock" : related.stockStatus;

              return (
                <Link
                  key={related.id}
                  href={`/shop/${related.id}`}
                  className="group rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <ProductImage
                      src={related.image}
                      fallbackSrc={related.fallbackImage}
                      alt={related.name}
                      category={related.category}
                      accentClass={related.accentClass}
                      className="w-full aspect-[4/3]"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/45 to-transparent">
                        <span className="rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          {related.category}
                        </span>
                        <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-gray-900 shadow-xs">
                          {related.badge}
                        </span>
                      </div>
                    </ProductImage>

                    <div className="p-4 space-y-2">
                      <h3 className="font-bold text-base leading-snug group-hover:underline">
                        {related.name}
                      </h3>
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                          relatedStatus
                        )}`}
                      >
                        {relatedStatus}
                      </span>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 flex items-center justify-between gap-2 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-lg font-bold">
                      {formatBDT(related.price)}
                    </p>
                    <span className="text-sm font-semibold group-hover:underline">
                      View Details &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {isWallPreviewOpen && (
        <WallPreviewModal
          key={product.id}
          product={product}
          inCartQty={inCartQty}
          onAddToCart={handleAddFromWallPreview}
          onClose={() => setIsWallPreviewOpen(false)}
        />
      )}

      {/* Floating Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-gray-800 dark:border-gray-200 bg-black dark:bg-white text-white dark:text-black px-4 py-3 shadow-lg flex items-start gap-3"
        >
          <div className="text-sm space-y-1">
            <p className="font-semibold">Added to cart</p>
            <p className="text-xs text-gray-300 dark:text-gray-700">
              {toastMessage}
            </p>
            <Link
              href="/cart"
              className="inline-block text-xs font-semibold underline pt-0.5"
            >
              View Cart &amp; Checkout &rarr;
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-gray-400 hover:text-white dark:text-gray-600 dark:hover:text-black text-sm font-bold leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProductDetail({
  productIdParam,
}: {
  productIdParam: string;
}) {
  return (
    <ProductDetailInner key={productIdParam} productIdParam={productIdParam} />
  );
}
