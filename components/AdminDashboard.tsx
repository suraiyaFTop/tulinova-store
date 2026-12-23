"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_ART_PRODUCTS,
  DEFAULT_SAMPLE_ORDERS,
} from "@/lib/catalog";
import {
  ArtProduct,
  CURRENT_USER_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
  OrderStatus,
  PRODUCTS_STORAGE_KEY,
  ROLE_LABELS,
  SessionUser,
  StockStatus,
  StoreOrder,
  formatBDT,
  getPaymentStatusBadgeClass,
  getRoleBadgeClass,
  hasStorageKey,
  inferPaymentStatus,
  normalizeUserRole,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_ORDERS: StoreOrder[] = [];
const EMPTY_SUBSCRIBE = () => () => {};

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
];

type StockFilter = "ALL" | StockStatus;
type OrderFilter = "ALL" | OrderStatus;

function useIsClient(): boolean {
  return useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
}

function deriveStockStatus(stock: number): StockStatus {
  if (stock <= 0) return "Out of Stock";
  if (stock <= 5) return "Low Stock";
  return "In Stock";
}

function getEffectiveStockStatus(product: ArtProduct): StockStatus {
  if (product.stock <= 0) return "Out of Stock";
  return product.stockStatus;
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

function getOrderBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    case "Processing":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "Shipped":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800";
    case "Delivered":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800";
  }
}

function DashboardSkeleton() {
  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-6 animate-pulse">
      <div className="h-9 w-72 rounded bg-gray-200 dark:bg-neutral-800" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-xl bg-gray-200 dark:bg-neutral-800"
          />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-gray-200 dark:bg-neutral-800" />
      <div className="h-56 rounded-xl bg-gray-200 dark:bg-neutral-800" />
    </div>
  );
}

export default function AdminDashboard() {
  const isClient = useIsClient();

  const [currentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );
  const [storedProducts, setProducts] = useLocalStorageState<ArtProduct[]>(
    PRODUCTS_STORAGE_KEY,
    EMPTY_PRODUCTS
  );
  const [storedOrders, setOrders] = useLocalStorageState<StoreOrder[]>(
    ORDERS_STORAGE_KEY,
    EMPTY_ORDERS
  );

  const [stockFilter, setStockFilter] = useState<StockFilter>("ALL");
  const [inventorySearch, setInventorySearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("ALL");

  // Admin-only inline price editor & delete confirmations
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<
    number | null
  >(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<
    number | null
  >(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const products = useMemo(() => {
    if (!isClient) return EMPTY_PRODUCTS;
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const orders = useMemo(() => {
    if (!isClient) return EMPTY_ORDERS;
    if (storedOrders.length === 0 && !hasStorageKey(ORDERS_STORAGE_KEY)) {
      return DEFAULT_SAMPLE_ORDERS;
    }
    return storedOrders;
  }, [isClient, storedOrders]);

  const filteredProducts = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return products.filter((product) => {
      const effectiveStatus = getEffectiveStockStatus(product);
      const matchesStatus =
        stockFilter === "ALL" || effectiveStatus === stockFilter;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        String(product.id).includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [products, stockFilter, inventorySearch]);

  const sortedFilteredOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .filter((order) => orderFilter === "ALL" || order.status === orderFilter);
  }, [orders, orderFilter]);

  if (!isClient) {
    return <DashboardSkeleton />;
  }

  const userRole = currentUser ? normalizeUserRole(currentUser.role) : null;
  const isAuthorized = userRole === "admin" || userRole === "inventory_manager";
  const isAdmin = userRole === "admin";

  if (!currentUser || !isAuthorized) {
    return (
      <div className="max-w-5xl mx-auto mt-6 space-y-6">
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-neutral-900 p-8 sm:p-10 text-center space-y-4 shadow-sm">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-2xl font-bold">
            !
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">Access Denied</h1>
          {currentUser && userRole ? (
            <div className="mx-auto max-w-md space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <p>
                You are signed in as{" "}
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {currentUser.email}
                </span>
                .
              </p>
              <p>
                Your current role is{" "}
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
                    userRole
                  )}`}
                >
                  {ROLE_LABELS[userRole]}
                </span>
                . Only{" "}
                <strong className="text-gray-900 dark:text-gray-100">
                  Inventory Manager
                </strong>{" "}
                and{" "}
                <strong className="text-gray-900 dark:text-gray-100">
                  Admin
                </strong>{" "}
                accounts can access this dashboard.
              </p>
            </div>
          ) : (
            <p className="mx-auto max-w-md text-sm text-gray-600 dark:text-gray-400">
              Please sign in with an{" "}
              <strong className="text-gray-900 dark:text-gray-100">
                Inventory Manager
              </strong>{" "}
              or{" "}
              <strong className="text-gray-900 dark:text-gray-100">
                Admin
              </strong>{" "}
              account to view the TuliNova management dashboard.
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="rounded bg-black dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
            >
              {currentUser ? "Switch Account" : "Log In"}
            </Link>
            <Link
              href="/shop"
              className="rounded border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              Go to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Summary metrics
  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter(
    (p) => getEffectiveStockStatus(p) === "Low Stock"
  ).length;
  const outOfStockCount = products.filter(
    (p) => getEffectiveStockStatus(p) === "Out of Stock"
  ).length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "Pending" || o.status === "Processing"
  ).length;

  const updateProductStock = (productId: number, rawNextStock: number) => {
    const nextStock = Math.max(0, Math.floor(rawNextStock));
    const nextStatus = deriveStockStatus(nextStock);
    let updatedName = "";

    setProducts(
      products.map((p) => {
        if (p.id === productId) {
          updatedName = p.name;
          return { ...p, stock: nextStock, stockStatus: nextStatus };
        }
        return p;
      })
    );

    if (updatedName) {
      showToast(`${updatedName} stock set to ${nextStock} (${nextStatus}).`);
    }
  };

  const startPriceEdit = (product: ArtProduct) => {
    if (!isAdmin) return;
    setEditingPriceId(product.id);
    setPriceDraft(String(product.price));
  };

  const savePriceEdit = (productId: number) => {
    if (!isAdmin) return;
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const nextPrice = Math.round(parsed);
    let updatedName = "";

    setProducts(
      products.map((p) => {
        if (p.id === productId) {
          updatedName = p.name;
          return { ...p, price: nextPrice };
        }
        return p;
      })
    );

    setEditingPriceId(null);
    if (updatedName) {
      showToast(`Updated price for ${updatedName} to ${formatBDT(nextPrice)}.`);
    }
  };

  const deleteProduct = (productId: number) => {
    if (!isAdmin) return;
    const target = products.find((p) => p.id === productId);
    setProducts(products.filter((p) => p.id !== productId));
    setConfirmDeleteProductId(null);
    if (target) {
      showToast(`Removed ${target.name} from inventory.`);
    }
  };

  const updateOrderStatus = (orderId: number, nextStatus: OrderStatus) => {
    let orderNumber = "";
    setOrders(
      orders.map((order) => {
        if (order.id === orderId) {
          orderNumber = order.orderNumber;
          return { ...order, status: nextStatus };
        }
        return order;
      })
    );
    if (orderNumber) {
      showToast(`Order ${orderNumber} updated to ${nextStatus}.`);
    }
  };

  const deleteOrder = (orderId: number) => {
    if (!isAdmin) return;
    const target = orders.find((o) => o.id === orderId);
    setOrders(orders.filter((order) => order.id !== orderId));
    setConfirmDeleteOrderId(null);
    if (target) {
      showToast(`Deleted order ${target.orderNumber}.`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold">
              {isAdmin ? "Admin Dashboard" : "Inventory Manager Dashboard"}
            </h1>
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
                userRole
              )}`}
            >
              {ROLE_LABELS[userRole]}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Signed in as{" "}
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {currentUser.name}
            </span>{" "}
            ({currentUser.email}). Manage stock levels and fulfill customer
            orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className="rounded border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
          >
            View Shop
          </Link>
          <Link
            href="/orders"
            className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
          >
            Orders &amp; Requests
          </Link>
        </div>
      </div>

      {/* Role Permissions Banner */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900 px-4 py-3 text-xs sm:text-sm text-gray-700 dark:text-gray-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          {isAdmin ? (
            <>
              <strong className="text-purple-700 dark:text-purple-300">
                Full Admin Access:
              </strong>{" "}
              You can update stock levels, edit prices, remove products, update
              order statuses, and delete orders.
            </>
          ) : (
            <>
              <strong className="text-blue-700 dark:text-blue-300">
                Inventory Manager Access:
              </strong>{" "}
              You can update stock quantities and order fulfillment statuses.
              Price edits and record deletions are restricted to Admin accounts.
            </>
          )}
        </span>
      </div>

      {/* Summary Stat Cards */}
      <section
        aria-label="Store summary statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Total Products
          </p>
          <p className="mt-2 text-3xl font-bold">{totalProducts}</p>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            {totalUnits.toLocaleString("en-US")} total units in stock
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-neutral-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            Low Stock Items
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-700 dark:text-amber-300">
            {lowStockCount}
          </p>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            5 units or fewer remaining
          </p>
        </div>

        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-neutral-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-400">
            Out of Stock Items
          </p>
          <p className="mt-2 text-3xl font-bold text-red-700 dark:text-red-300">
            {outOfStockCount}
          </p>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            Needs immediate restock
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Total Orders
          </p>
          <p className="mt-2 text-3xl font-bold">{totalOrders}</p>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            {formatBDT(totalRevenue)} revenue &bull; {pendingOrdersCount} active
          </p>
        </div>
      </section>

      {/* Inventory Management Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Inventory Management</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {filteredProducts.length} of {products.length} products.
              Stock status auto-updates at 0 (Out) and 1–5 (Low).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Filter SKU, name, category..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              aria-label="Search inventory"
              className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded text-sm bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
            />
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as StockFilter)}
              aria-label="Filter by stock status"
              className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded text-sm bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
            >
              <option value="ALL">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden">
          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No products match the current inventory filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-neutral-950 border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">SKU</th>
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Stock Control</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      <span className="inline-flex items-center gap-1.5">
                        Admin Actions
                        <span
                          className={`inline-block rounded-full border px-1.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal ${getRoleBadgeClass(
                            "admin"
                          )}`}
                        >
                          Admin
                        </span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredProducts.map((product) => {
                    const effectiveStatus = getEffectiveStockStatus(product);
                    const isEditingPrice = isAdmin && editingPriceId === product.id;
                    const isConfirmingDelete =
                      isAdmin && confirmDeleteProductId === product.id;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          <Link
                            href={`/shop/${product.id}`}
                            className="hover:underline"
                          >
                            #{product.id}
                          </Link>
                        </td>

                        <td className="px-4 py-3 min-w-[12rem]">
                          <Link
                            href={`/shop/${product.id}`}
                            className="inline-flex items-center gap-2 font-semibold hover:underline"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2.5 w-2.5 rounded-full shrink-0 ${product.accentClass}`}
                            />
                            <span>{product.name}</span>
                          </Link>
                        </td>

                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {product.category}
                        </td>

                        <td className="px-4 py-3 font-semibold whitespace-nowrap">
                          {isEditingPrice ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                aria-label={`New price for ${product.name}`}
                                className="w-20 border border-gray-300 dark:border-gray-700 px-2 py-1 rounded text-xs bg-white dark:bg-neutral-950"
                              />
                              <button
                                type="button"
                                onClick={() => savePriceEdit(product.id)}
                                className="rounded bg-black dark:bg-white text-white dark:text-black px-2 py-1 text-xs font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPriceId(null)}
                                className="rounded border border-gray-300 dark:border-gray-700 px-2 py-1 text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            formatBDT(product.price)
                          )}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                              effectiveStatus
                            )}`}
                          >
                            {effectiveStatus}
                          </span>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="inline-flex items-center rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950">
                            <button
                              type="button"
                              disabled={product.stock <= 0}
                              onClick={() =>
                                updateProductStock(
                                  product.id,
                                  product.stock - 1
                                )
                              }
                              aria-label={`Decrease stock of ${product.name}`}
                              className="px-2.5 py-1 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={product.stock}
                              onChange={(e) => {
                                const val =
                                  e.target.value === ""
                                    ? 0
                                    : Number(e.target.value);
                                if (Number.isFinite(val)) {
                                  updateProductStock(product.id, val);
                                }
                              }}
                              aria-label={`Stock quantity for ${product.name}`}
                              className="w-14 py-1 text-center text-sm font-semibold bg-transparent focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProductStock(
                                  product.id,
                                  product.stock + 1
                                )
                              }
                              aria-label={`Increase stock of ${product.name}`}
                              className="px-2.5 py-1 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isAdmin ? (
                            isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => deleteProduct(product.id)}
                                  className="rounded bg-red-600 text-white px-2.5 py-1 text-xs font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteProductId(null)
                                  }
                                  className="rounded border border-gray-300 dark:border-gray-700 px-2 py-1 text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startPriceEdit(product)}
                                  className="rounded border border-gray-300 dark:border-gray-700 px-2.5 py-1 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                                >
                                  Price
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteProductId(product.id)
                                  }
                                  className="rounded bg-red-600 text-white px-2.5 py-1 text-xs font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            )
                          ) : (
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              Admin only
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Orders Management Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Orders Management</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {sortedFilteredOrders.length} of {orders.length} orders.
              Update fulfillment status directly below.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value as OrderFilter)}
              aria-label="Filter orders by status"
              className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded text-sm bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
            >
              <option value="ALL">All Statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <Link
              href="/orders"
              className="text-sm font-semibold underline whitespace-nowrap"
            >
              Full Orders &rarr;
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden">
          {sortedFilteredOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No orders match the selected status filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-neutral-950 border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Items</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Update Status</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      <span className="inline-flex items-center gap-1.5">
                        Remove
                        <span
                          className={`inline-block rounded-full border px-1.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal ${getRoleBadgeClass(
                            "admin"
                          )}`}
                        >
                          Admin
                        </span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {sortedFilteredOrders.map((order) => {
                    const itemCount = order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    );
                    const paymentStatus = inferPaymentStatus(order);
                    const isConfirmingDelete =
                      isAdmin && confirmDeleteOrderId === order.id;

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition-colors"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-mono font-bold">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </td>

                        <td className="px-4 py-3 min-w-[11rem]">
                          <p className="font-semibold">{order.customerName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[13rem]">
                            {order.email}
                          </p>
                        </td>

                        <td className="px-4 py-3 min-w-[10rem]">
                          <p className="font-medium">
                            {itemCount} {itemCount === 1 ? "item" : "items"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[16rem]">
                            {order.items
                              .map(
                                (i) =>
                                  `${i.name}${
                                    i.framing ? ` (${i.framing})` : ""
                                  } ×${i.quantity}`
                              )
                              .join(", ")}
                          </p>
                        </td>

                        <td className="px-4 py-3 min-w-[11rem]">
                          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[11rem]">
                            {order.paymentMethod}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${getPaymentStatusBadgeClass(
                                paymentStatus
                              )}`}
                            >
                              {paymentStatus}
                            </span>
                          </div>
                          {order.transactionId && (
                            <p className="mt-0.5 text-[11px] font-mono text-[#DB2777] dark:text-[#F472B6]">
                              TrxID: {order.transactionId}
                            </p>
                          )}
                          {order.cardLast4 && (
                            <p className="mt-0.5 text-[11px] font-mono text-gray-500 dark:text-gray-400">
                              Card &bull;&bull;&bull;&bull; {order.cardLast4}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3 font-bold whitespace-nowrap">
                          {formatBDT(order.total)}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getOrderBadgeClass(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            aria-label={`Update status for order ${order.orderNumber}`}
                            className="border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 rounded text-xs font-medium bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 cursor-pointer"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isAdmin ? (
                            isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => deleteOrder(order.id)}
                                  className="rounded bg-red-600 text-white px-2.5 py-1 text-xs font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteOrderId(null)}
                                  className="rounded border border-gray-300 dark:border-gray-700 px-2 py-1 text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(order.id)}
                                className="rounded bg-red-600 text-white px-2.5 py-1 text-xs font-semibold hover:bg-red-700 cursor-pointer"
                              >
                                Delete
                              </button>
                            )
                          ) : (
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              Admin only
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-gray-800 dark:border-gray-200 bg-black dark:bg-white text-white dark:text-black px-4 py-3 shadow-lg flex items-center gap-3"
        >
          <p className="text-sm font-medium">{toastMessage}</p>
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
