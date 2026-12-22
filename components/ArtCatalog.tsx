"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  PRODUCTS_STORAGE_KEY,
  StockStatus,
  formatBDT,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];

type PriceRange = "ALL" | "UNDER_500" | "500_TO_1500" | "OVER_1500";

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
  const [products] = useLocalStorageState<ArtProduct[]>(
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
  const [justAddedId, setJustAddedId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category.trim()) set.add(p.category.trim());
    });
    if (initialCategory !== "ALL") set.add(initialCategory);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products, initialCategory]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "ALL" || product.category === selectedCategory;

      const matchesPrice =
        priceRange === "ALL" ||
        (priceRange === "UNDER_500" && product.price < 500) ||
        (priceRange === "500_TO_1500" &&
          product.price >= 500 &&
          product.price <= 1500) ||
        (priceRange === "OVER_1500" && product.price > 1500);

      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesPrice && matchesSearch;
    });
  }, [products, selectedCategory, priceRange, normalizedSearch]);

  const handleAddToCart = (product: ArtProduct) => {
    if (product.stockStatus === "Out of Stock" || product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          quantity: 1,
        },
      ];
    });
    setJustAddedId(product.id);
  };

  const cartQtyById = useMemo(() => {
    const map = new Map<number, number>();
    cart.forEach((item) => map.set(item.productId, item.quantity));
    return map;
  }, [cart]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    selectedCategory !== "ALL" ||
    priceRange !== "ALL";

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

      {/* Search, Category & Price Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-4 rounded-lg">
        <input
          type="search"
          placeholder="Search paints, canvases, brushes, easels..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search art supplies"
          className="md:col-span-5 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
          className="md:col-span-3 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
        >
          <option value="ALL">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value as PriceRange)}
          aria-label="Filter by price"
          className="md:col-span-3 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
        >
          <option value="ALL">All Prices (৳)</option>
          <option value="UNDER_500">Under ৳500</option>
          <option value="500_TO_1500">৳500 – ৳1,500</option>
          <option value="OVER_1500">Over ৳1,500</option>
        </select>

        <button
          type="button"
          disabled={!hasActiveFilters}
          onClick={() => {
            setSearchQuery("");
            setSelectedCategory("ALL");
            setPriceRange("ALL");
          }}
          className="md:col-span-1 border border-gray-300 dark:border-gray-700 px-3 py-2 rounded text-sm font-medium bg-white dark:bg-neutral-950 hover:bg-gray-200 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          Reset
        </button>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-lg border border-gray-300 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
          No art supplies match your current search, category, or price filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const inCartQty = cartQtyById.get(product.id) ?? 0;
            const isJustAdded = justAddedId === product.id;
            const isOutOfStock =
              product.stockStatus === "Out of Stock" || product.stock <= 0;

            return (
              <article
                key={product.id}
                className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <Link
                  href={`/shop/${product.id}`}
                  className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black dark:focus-visible:ring-white"
                >
                  <div
                    className={`h-24 ${product.accentClass} text-white p-4 flex flex-col justify-between transition-opacity group-hover:opacity-95`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-black/30 px-2 py-0.5 text-xs font-semibold">
                        {product.category}
                      </span>
                      <span className="rounded bg-white/20 px-2 py-0.5 text-xs font-medium">
                        {product.badge}
                      </span>
                    </div>
                    <p className="text-xs text-white/85 font-mono">
                      SKU #{product.id}
                    </p>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold leading-snug group-hover:underline">
                        {product.name}
                      </h2>
                    </div>
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                          product.stockStatus
                        )}`}
                      >
                        {product.stockStatus} ({product.stock})
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </Link>

                <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-gray-100 dark:border-gray-800">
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
                    disabled={isOutOfStock}
                    onClick={() => handleAddToCart(product)}
                    className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : isJustAdded
                        ? "Added!"
                        : "Add to Cart"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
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
