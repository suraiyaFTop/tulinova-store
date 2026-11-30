"use client";

import Link from "next/link";
import {
  ART_REQUESTS_STORAGE_KEY,
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  CustomArtRequest,
  ORDERS_STORAGE_KEY,
  PRODUCTS_STORAGE_KEY,
  RegisteredUser,
  StoreOrder,
  USERS_STORAGE_KEY,
  formatBDT,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_ORDERS: StoreOrder[] = [];
const EMPTY_REQUESTS: CustomArtRequest[] = [];
const EMPTY_USERS: RegisteredUser[] = [];

export default function HomeStoreStats() {
  const [products] = useLocalStorageState<ArtProduct[]>(
    PRODUCTS_STORAGE_KEY,
    EMPTY_PRODUCTS
  );
  const [cart] = useLocalStorageState<CartItem[]>(CART_STORAGE_KEY, EMPTY_CART);
  const [orders] = useLocalStorageState<StoreOrder[]>(
    ORDERS_STORAGE_KEY,
    EMPTY_ORDERS
  );
  const [requests] = useLocalStorageState<CustomArtRequest[]>(
    ART_REQUESTS_STORAGE_KEY,
    EMPTY_REQUESTS
  );
  const [users] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    EMPTY_USERS
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <section
      aria-label="Live store stats"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <Link
        href="/shop"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Art Supplies
        </p>
        <p className="mt-2 text-3xl font-bold">{products.length}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Products in localStorage
        </p>
      </Link>

      <Link
        href="/cart"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Items in Cart
        </p>
        <p className="mt-2 text-3xl font-bold">{cartCount}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Subtotal {formatBDT(cartSubtotal)}
        </p>
      </Link>

      <Link
        href="/orders"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Orders &amp; Requests
        </p>
        <p className="mt-2 text-3xl font-bold">
          {orders.length + requests.length}
        </p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {orders.length} orders, {requests.length} custom
        </p>
      </Link>

      <Link
        href="/login"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Registered Artists
        </p>
        <p className="mt-2 text-3xl font-bold">{users.length}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Saved member accounts
        </p>
      </Link>
    </section>
  );
}
