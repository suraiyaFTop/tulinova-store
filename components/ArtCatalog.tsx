"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import CartToast from "./CartToast";
import MixAndSaveTip from "./MixAndSaveTip";
import MixSavingsAlertModal from "./MixSavingsAlertModal";
import ProductImage from "./ProductImage";
import ProductQuickViewModal from "./ProductQuickViewModal";
import WallPreviewModal, {
  type WallPreviewCartConfig,
} from "./WallPreviewModal";
import { DEFAULT_ART_PRODUCTS } from "@/lib/catalog";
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

type PriceRange = "ALL" | "UNDER_500" | "500_TO_1500" | "OVER_1500";
type SortOption = "DEFAULT" | "PRICE_ASC" | "PRICE_DESC";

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

function ArtCatalogInner({ initialCategory }: { initialCategory: string }) {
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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState<PriceRange>("ALL");
  const [sortOption, setSortOption] = useState<SortOption>("DEFAULT");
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
    if (!isClient) return DEFAULT_ART_PRODUCTS;
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const { categories, categoryCounts } = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      const cat = p.category.trim();
      if (cat) counts.set(cat, (counts.get(cat) ?? 0) + 1);
    });
    if (initialCategory !== "ALL" && !counts.has(initialCategory)) {
      counts.set(initialCategory, 0);
    }
    return {
      categories: Array.from(counts.keys()).sort((a, b) => a.localeCompare(b)),
      categoryCounts: counts,
    };
  }, [products, initialCategory]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "ALL" || product.category === selectedCategory;

      const matchesPrice =
        priceRange === "ALL" ||
        (priceRange === "UNDER_500" && product.price < 500) ||
        (priceRange === "500_TO_1500" &&
          product.price >= 500 &&
          product.price <= 1500) ||
        (priceRange === "OVER_1500" && product.price > 1500);

      const skuVariants = `${product.id} sku ${product.id} sku #${product.id} #${product.id}`;
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.badge.toLowerCase().includes(normalizedSearch) ||
        skuVariants.includes(normalizedSearch) ||
        Boolean(product.size?.toLowerCase().includes(normalizedSearch)) ||
        Boolean(product.medium?.toLowerCase().includes(normalizedSearch));

      return matchesCategory && matchesPrice && matchesSearch;
    });

    if (sortOption === "PRICE_ASC") {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortOption === "PRICE_DESC") {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    return matched;
  }, [products, selectedCategory, priceRange, normalizedSearch, sortOption]);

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

  const cartQtyById = useMemo(() => {
    const map = new Map<number, number>();
    cart.forEach((item) =>
      map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity)
    );
    return map;
  }, [cart]);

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

  const handleAddToCart = (product: ArtProduct) => {
    handleAddWithSavingsCheck(
      product,
      1,
      product.supportsFraming ? "Unframed" : undefined
    );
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

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    selectedCategory !== "ALL" ||
    priceRange !== "ALL" ||
    sortOption !== "DEFAULT";

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setPriceRange("ALL");
    setSortOption("DEFAULT");
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Art Supplies Catalog</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredProducts.length} of {products.length} studio
            products (prices in BDT)
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
        >
          <span>View Cart</span>
          <span className="rounded-full bg-white dark:bg-black text-black dark:text-white px-2 py-0.5 text-xs font-bold">
            {totalCartItems}
          </span>
        </Link>
      </div>

      {/* Search, Category, Price & Sort Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl">
        <div className="relative sm:col-span-2 lg:col-span-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            placeholder="Search by title, SKU, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search art supplies by title, SKU, or category"
            className="w-full border border-gray-300 dark:border-gray-700 py-2 pl-9 pr-3 rounded-lg bg-white dark:bg-neutral-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 focus:border-[#EC4899]"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
          className="lg:col-span-3 border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
        >
          <option value="ALL">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === "Paintings" ? "Paintings & Calligraphy" : category}
            </option>
          ))}
        </select>

        <select
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value as PriceRange)}
          aria-label="Filter by price"
          className="lg:col-span-2 border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
        >
          <option value="ALL">All Prices (৳)</option>
          <option value="UNDER_500">Under ৳500</option>
          <option value="500_TO_1500">৳500 – ৳1,500</option>
          <option value="OVER_1500">Over ৳1,500</option>
        </select>

        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value as SortOption)}
          aria-label="Sort products"
          className="lg:col-span-2 border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
        >
          <option value="DEFAULT">Sort: Default</option>
          <option value="PRICE_ASC">Price: Low to High</option>
          <option value="PRICE_DESC">Price: High to Low</option>
        </select>

        <button
          type="button"
          disabled={!hasActiveFilters}
          onClick={handleClearFilters}
          className="sm:col-span-2 lg:col-span-1 border border-gray-300 dark:border-gray-700 px-3 py-2 rounded-lg text-sm font-medium bg-white dark:bg-neutral-950 hover:bg-gray-200 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          Reset
        </button>
      </div>

      {/* Quick Category Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filters">
        <button
          type="button"
          onClick={() => setSelectedCategory("ALL")}
          aria-pressed={selectedCategory === "ALL"}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            selectedCategory === "ALL"
              ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
              : "border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-300 hover:border-[#F472B6]"
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          const label =
            category === "Paintings" ? "Paintings & Calligraphy" : category;
          const count = categoryCounts.get(category) ?? 0;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={isActive}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "border-[#EC4899] bg-[#EC4899] text-white"
                  : "border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-300 hover:border-[#F472B6]"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-neutral-900/50 px-6 py-12 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-pink-100 dark:bg-pink-950/50 text-[#DB2777] dark:text-[#F472B6]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
              <path d="M8 11h6" />
            </svg>
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              No matching products found
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              We couldn&apos;t find any art supplies or paintings matching your
              current search, category, or price filter.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 cursor-pointer transition-opacity"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const inCartQty = cartQtyById.get(product.id) ?? 0;
            const isJustAdded = justAddedId === product.id;
            const effectiveStatus: StockStatus =
              product.stock <= 0 ? "Out of Stock" : product.stockStatus;
            const isOutOfStock =
              effectiveStatus === "Out of Stock" || product.stock <= 0;
            const isMaxInCart = !isOutOfStock && inCartQty >= product.stock;

            const lowerCategory = product.category.toLowerCase();
            const isPaintProduct =
              Boolean(product.paintColor) ||
              Boolean(product.mixResultName) ||
              (lowerCategory.includes("paint") &&
                !lowerCategory.includes("painting"));
            const isPaintingArtwork =
              Boolean(product.supportsFraming) ||
              lowerCategory.includes("painting");

            return (
              <article
                key={product.id}
                className="group rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm hover:shadow-lg hover:border-[#F472B6]/60 dark:hover:border-[#EC4899]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <Link
                      href={`/shop/${product.id}`}
                      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EC4899]"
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
                        <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/45 to-transparent">
                          <span className="rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            {product.category}
                          </span>
                          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-gray-900 shadow-xs">
                            {product.badge}
                          </span>
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 flex items-center justify-between text-xs text-white bg-gradient-to-t from-black/55 to-transparent">
                          {isPaintingArtwork ? (
                            <span aria-hidden="true" />
                          ) : (
                            <span className="font-mono drop-shadow-xs">
                              SKU #{product.id}
                            </span>
                          )}
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity font-semibold">
                            View Details &rarr;
                          </span>
                        </div>
                      </ProductImage>
                    </Link>

                    {isPaintingArtwork && (
                      <button
                        type="button"
                        onClick={() => setWallPreviewProduct(product)}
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
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold leading-snug">
                        <Link
                          href={`/shop/${product.id}`}
                          className="text-left hover:text-[#EC4899] dark:hover:text-[#F472B6] hover:underline transition-colors"
                        >
                          {product.name}
                        </Link>
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                          effectiveStatus
                        )}`}
                      >
                        {effectiveStatus} ({product.stock})
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        aria-label={`Quick view ${product.name}`}
                        className="text-xs font-semibold text-[#EC4899] dark:text-[#F472B6] hover:underline cursor-pointer"
                      >
                        Quick View
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {product.description}
                    </p>
                    {product.supportsFraming && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                        {product.size && (
                          <span className="rounded bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 font-medium text-gray-700 dark:text-gray-300">
                            {product.size}
                          </span>
                        )}
                        <span className="rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 font-semibold text-amber-900 dark:text-amber-300">
                          Framed +{formatBDT(product.framePrice ?? DEFAULT_FRAME_PRICE)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xl font-bold">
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
                      onClick={() => handleAddToCart(product)}
                      className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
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

                  {isPaintingArtwork && (
                    <button
                      type="button"
                      onClick={() => setWallPreviewProduct(product)}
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
                  )}

                  {isPaintProduct && (
                    <MixAndSaveTip
                      paintColor={product.paintColor}
                      mixResultName={product.mixResultName}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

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
    </div>
  );
}

function ArtCatalogWithParams() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const initialCategory = categoryParam?.trim() || "ALL";

  return (
    <ArtCatalogInner key={initialCategory} initialCategory={initialCategory} />
  );
}

export default function ArtCatalog() {
  return <ArtCatalogWithParams />;
}
