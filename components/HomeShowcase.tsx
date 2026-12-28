"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import CartToast from "./CartToast";
import ColorMixingLab from "./ColorMixingLab";
import MixSavingsAlertModal from "./MixSavingsAlertModal";
import ProductImage from "./ProductImage";
import ProductQuickViewModal from "./ProductQuickViewModal";
import WallPreviewModal, {
  type WallPreviewCartConfig,
} from "./WallPreviewModal";
import { DEFAULT_ART_PRODUCTS, FEATURED_PRODUCT_IDS } from "@/lib/catalog";
import {
  MixSourceRecipe,
  PaintColorName,
  findExistingMixPairInCart,
} from "@/lib/colorMixing";
import {
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  DEFAULT_FRAME_PRICE,
  FramingOption,
  PRODUCTS_STORAGE_KEY,
  StockStatus,
  ensureProductsSeeded,
  formatBDT,
  getCartItemKey,
  getEffectiveUnitPrice,
  hasStorageKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_SUBSCRIBE = () => () => {};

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

export default function HomeShowcase() {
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
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ArtProduct | null>(
    null
  );
  const [wallPreviewProduct, setWallPreviewProduct] =
    useState<ArtProduct | null>(null);
  const [mixSavingsPrompt, setMixSavingsPrompt] = useState<{
    product: ArtProduct;
    quantity: number;
    framing?: FramingOption;
    recipe: MixSourceRecipe;
  } | null>(null);

  useEffect(() => {
    ensureProductsSeeded(DEFAULT_ART_PRODUCTS);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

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

  const products = useMemo(() => {
    if (!isClient) {
      return DEFAULT_ART_PRODUCTS;
    }
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const featuredProducts = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const picked = FEATURED_PRODUCT_IDS.map((id) => byId.get(id)).filter(
      (p): p is ArtProduct => Boolean(p)
    );
    return picked.length > 0 ? picked : products.slice(0, 6);
  }, [products]);

  const featuredPaintings = useMemo(() => {
    return products.filter((p) => p.category === "Paintings");
  }, [products]);

  const cartQtyById = useMemo(() => {
    const map = new Map<number, number>();
    cart.forEach((item) =>
      map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity)
    );
    return map;
  }, [cart]);

  const cartPaintColors = useMemo(() => {
    const productById = new Map(products.map((p) => [p.id, p]));
    const colors = new Set<PaintColorName>();
    for (const item of cart) {
      const matched = productById.get(item.productId);
      if (matched?.paintColor) {
        colors.add(matched.paintColor);
      }
    }
    return colors;
  }, [cart, products]);

  const addProductsToCart = (
    itemsToAdd: {
      product: ArtProduct;
      quantity?: number;
      framing?: FramingOption;
      frameStyle?: string;
      canvasSize?: string;
      unitPrice?: number;
    }[]
  ) => {
    const validItems = itemsToAdd.filter(
      ({ product, quantity = 1 }) =>
        quantity > 0 &&
        product.stockStatus !== "Out of Stock" &&
        product.stock > 0
    );
    if (validItems.length === 0) return;

    setCart((prev) => {
      const next = [...prev];
      for (const {
        product,
        quantity = 1,
        framing,
        frameStyle,
        canvasSize,
        unitPrice: overrideUnitPrice,
      } of validItems) {
        const resolvedFraming = product.supportsFraming
          ? framing ?? "Unframed"
          : undefined;
        const unitPrice =
          overrideUnitPrice ?? getEffectiveUnitPrice(product, resolvedFraming);
        const targetKey = getCartItemKey({
          productId: product.id,
          framing: resolvedFraming,
          frameStyle,
          canvasSize,
        });
        const totalInCart = next
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        const maxAddable = Math.max(0, product.stock - totalInCart);
        const addQty = Math.min(quantity, maxAddable);
        if (addQty <= 0) continue;

        const index = next.findIndex(
          (item) => getCartItemKey(item) === targetKey
        );
        if (index >= 0) {
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + addQty,
          };
        } else {
          next.push({
            productId: product.id,
            name: product.name,
            category: product.category,
            price: unitPrice,
            quantity: addQty,
            ...(resolvedFraming ? { framing: resolvedFraming } : {}),
            ...(frameStyle ? { frameStyle } : {}),
            ...(canvasSize ? { canvasSize } : {}),
          });
        }
      }
      return next;
    });
  };

  const handleAddFromWallPreview = (
    product: ArtProduct,
    config: WallPreviewCartConfig
  ) => {
    addProductsToCart([
      {
        product,
        quantity: 1,
        framing: config.framing,
        frameStyle: config.frameStyle,
        canvasSize: config.canvasSize,
        unitPrice: config.unitPrice,
      },
    ]);
    setJustAddedId(product.id);
    showToast(
      `Added ${product.name} (${config.frameStyle}, ${config.canvasSize}) to your cart.`
    );
  };

  const handleAddWithSavingsCheck = (
    product: ArtProduct,
    quantity = 1,
    framing?: FramingOption
  ): boolean => {
    const inCartQty = cartQtyById.get(product.id) ?? 0;
    if (
      product.stockStatus === "Out of Stock" ||
      product.stock <= 0 ||
      inCartQty >= product.stock
    ) {
      return false;
    }

    const targetShade = product.mixResultName ?? product.paintColor;
    if (targetShade) {
      const recipe = findExistingMixPairInCart(targetShade, cartPaintColors);
      if (recipe) {
        setMixSavingsPrompt({ product, quantity, framing, recipe });
        return false;
      }
    }

    addProductsToCart([{ product, quantity, framing }]);
    setJustAddedId(product.id);
    const framingLabel = product.supportsFraming && framing ? ` (${framing})` : "";
    showToast(
      `Added ${quantity > 1 ? `${quantity} × ` : ""}${product.name}${framingLabel} to your cart.`
    );
    return true;
  };

  const handleAddBothToCart = (productA: ArtProduct, productB: ArtProduct) => {
    addProductsToCart([{ product: productA }, { product: productB }]);
    showToast(`Added ${productA.name} & ${productB.name} to your cart.`);
  };

  return (
    <>
      {/* Featured & Best-Selling Products Grid */}
      <section id="catalog-showcase" className="scroll-mt-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
              Studio Favorites
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
              Best-Selling Supplies
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Artist-loved paints, canvases, sketchbooks, and hardwood easels.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-gray-900 dark:text-gray-100 underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
          >
            View all {products.length} products &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => {
            const inCartQty = cartQtyById.get(product.id) ?? 0;
            const isJustAdded = justAddedId === product.id;
            const effectiveStatus: StockStatus =
              product.stock <= 0 ? "Out of Stock" : product.stockStatus;
            const isOutOfStock =
              effectiveStatus === "Out of Stock" || product.stock <= 0;
            const isMaxInCart = !isOutOfStock && inCartQty >= product.stock;

            return (
              <article
                key={product.id}
                className="group rounded-2xl border border-gray-200/90 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm hover:shadow-lg hover:border-[#F472B6]/60 dark:hover:border-[#EC4899]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <Link
                    href={`/shop/${product.id}`}
                    className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EC4899]"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      category={product.category}
                      accentClass={product.accentClass}
                      className="w-full aspect-[4/3]"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/40 to-transparent">
                        <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-gray-900 shadow-xs">
                          {product.badge}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${getStockBadgeClass(
                            effectiveStatus
                          )}`}
                        >
                          {effectiveStatus}
                        </span>
                      </div>
                    </ProductImage>
                  </Link>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        {product.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        aria-label={`Quick view ${product.name}`}
                        className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline cursor-pointer"
                      >
                        Quick View
                      </button>
                    </div>

                    <h3 className="text-lg font-bold leading-snug">
                      <Link
                        href={`/shop/${product.id}`}
                        className="hover:text-[#DB2777] dark:hover:text-[#F472B6] hover:underline transition-colors"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {formatBDT(product.price)}
                    </p>
                    {inCartQty > 0 && (
                      <p className="text-xs text-green-700 dark:text-green-400 font-medium">
                        {inCartQty} in cart
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock || isMaxInCart}
                    onClick={() => handleAddWithSavingsCheck(product, 1)}
                    className="rounded-lg bg-gray-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-gray-900 hover:bg-[#DB2777] dark:hover:bg-[#F472B6] hover:text-white transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : isMaxInCart
                        ? "Max in Cart"
                        : isJustAdded
                          ? "Added!"
                          : "Add to Cart"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Paintings & Calligraphy Showcase */}
      {featuredPaintings.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                Original Canvas Art
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
                Paintings &amp; Calligraphy
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Finished Arabic calligraphy, serene landscapes, and floral
                canvases — available Unframed or Framed (+
                {formatBDT(DEFAULT_FRAME_PRICE)}).
              </p>
            </div>
            <Link
              href="/shop?category=Paintings"
              className="text-sm font-semibold text-gray-900 dark:text-gray-100 underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
            >
              Browse all artworks &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPaintings.slice(0, 3).map((artwork) => {
              const inCartQty = cartQtyById.get(artwork.id) ?? 0;
              return (
                <article
                  key={artwork.id}
                  className="group rounded-2xl border border-gray-200/90 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm hover:shadow-lg hover:border-amber-400/70 dark:hover:border-amber-500/50 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative">
                      <Link
                        href={`/shop/${artwork.id}`}
                        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
                      >
                        <ProductImage
                          src={artwork.image}
                          fallbackSrc={artwork.fallbackImage}
                          alt={artwork.name}
                          category={artwork.category}
                          accentClass={artwork.accentClass}
                          className="w-full aspect-[4/3]"
                          imgClassName="transition-transform duration-300 group-hover:scale-105"
                        >
                          <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/40 to-transparent">
                            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-gray-900 shadow-xs">
                              {artwork.badge}
                            </span>
                            {artwork.size && (
                              <span className="rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                {artwork.size}
                              </span>
                            )}
                          </div>
                        </ProductImage>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setWallPreviewProduct(artwork)}
                        className="absolute bottom-2.5 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-neutral-900/92 backdrop-blur-xs border border-[#F472B6]/60 px-2.5 py-1 text-[11px] font-bold text-[#BE185D] dark:text-[#F9A8D4] shadow-sm hover:bg-[#EC4899] hover:text-white hover:border-[#EC4899] transition-colors cursor-pointer"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3 w-3"
                        >
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        Try on your wall
                      </button>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                          Framed +{formatBDT(artwork.framePrice ?? DEFAULT_FRAME_PRICE)} available
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(artwork)}
                          aria-label={`Quick view ${artwork.name}`}
                          className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline cursor-pointer"
                        >
                          Quick View
                        </button>
                      </div>

                      <h3 className="text-lg font-bold leading-snug">
                        <Link
                          href={`/shop/${artwork.id}`}
                          className="hover:text-[#DB2777] dark:hover:text-[#F472B6] hover:underline transition-colors"
                        >
                          {artwork.name}
                        </Link>
                      </h3>

                      {artwork.medium && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {artwork.medium}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">
                          {formatBDT(artwork.price)}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          {inCartQty > 0 ? `${inCartQty} in cart` : "Unframed base"}
                        </p>
                      </div>
                      <Link
                        href={`/shop/${artwork.id}`}
                        className="rounded-lg border border-gray-300 dark:border-gray-700 px-3.5 py-2 text-xs font-semibold hover:border-[#DB2777] hover:text-[#DB2777] dark:hover:border-[#F472B6] dark:hover:text-[#F472B6] transition-colors"
                      >
                        Select Frame &rarr;
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWallPreviewProduct(artwork)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F472B6]/55 bg-pink-50/75 dark:bg-pink-950/25 px-3 py-2 text-xs font-bold text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-100 dark:hover:bg-pink-950/50 transition-colors cursor-pointer"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3.5 w-3.5"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      Try on your wall
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Build Your Own Art Kit Banner */}
      <section className="rounded-2xl border border-[#F472B6]/45 dark:border-[#EC4899]/35 bg-gradient-to-r from-pink-50 via-white to-rose-50 dark:from-neutral-900 dark:via-neutral-900 dark:to-pink-950/30 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-[#EC4899] px-3 py-1 text-xs font-bold text-white">
              Bundle &amp; Save 10%
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Build Your Own Art Kit
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
              Mix a stretched canvas or sketchbook with your favorite paints,
              brushes, and a gift box note — we automatically apply a{" "}
              <strong className="text-[#DB2777] dark:text-[#F472B6]">
                10% bundle discount
              </strong>{" "}
              at checkout.
            </p>
          </div>
          <Link
            href="/kit-builder"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-6 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
          >
            Start Building Kit &rarr;
          </Link>
        </div>
      </section>

      {/* Interactive Color Mixing Lab */}
      <section id="color-mixing-lab" className="scroll-mt-8 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
              Interactive Studio Tool
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
              Color Mixing Lab
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Preview pigment blends before buying and add matching paint pairs
              straight to your cart.
            </p>
          </div>
          <Link
            href="/guides"
            className="text-sm font-semibold underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
          >
            Open Art Guide &rarr;
          </Link>
        </div>

        <ColorMixingLab
          products={products}
          onAddBothToCart={handleAddBothToCart}
        />
      </section>

      {quickViewProduct && (
        <ProductQuickViewModal
          key={quickViewProduct.id}
          product={quickViewProduct}
          inCartQty={cartQtyById.get(quickViewProduct.id) ?? 0}
          getStockBadgeClass={getStockBadgeClass}
          onAddToCart={handleAddWithSavingsCheck}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      {wallPreviewProduct && (
        <WallPreviewModal
          key={wallPreviewProduct.id}
          product={wallPreviewProduct}
          inCartQty={cartQtyById.get(wallPreviewProduct.id) ?? 0}
          onAddToCart={handleAddFromWallPreview}
          onClose={() => setWallPreviewProduct(null)}
        />
      )}

      {mixSavingsPrompt && (
        <MixSavingsAlertModal
          product={mixSavingsPrompt.product}
          quantity={mixSavingsPrompt.quantity}
          recipe={mixSavingsPrompt.recipe}
          onSkipAndSave={() => setMixSavingsPrompt(null)}
          onAddAnyway={() => {
            addProductsToCart([
              {
                product: mixSavingsPrompt.product,
                quantity: mixSavingsPrompt.quantity,
                framing: mixSavingsPrompt.framing,
              },
            ]);
            setJustAddedId(mixSavingsPrompt.product.id);
            showToast(`Added ${mixSavingsPrompt.product.name} to your cart.`);
            setMixSavingsPrompt(null);
          }}
        />
      )}

      {toastMessage && (
        <CartToast
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      )}
    </>
  );
}
