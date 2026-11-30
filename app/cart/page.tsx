"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CART_STORAGE_KEY,
  CURRENT_USER_STORAGE_KEY,
  CartItem,
  ORDERS_STORAGE_KEY,
  SessionUser,
  StoreOrder,
  formatBDT,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_CART: CartItem[] = [];
const EMPTY_ORDERS: StoreOrder[] = [];

export default function CartPage() {
  const [cart, setCart] = useLocalStorageState<CartItem[]>(
    CART_STORAGE_KEY,
    EMPTY_CART
  );
  const [orders, setOrders] = useLocalStorageState<StoreOrder[]>(
    ORDERS_STORAGE_KEY,
    EMPTY_ORDERS
  );
  const [currentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );

  const [customerNameInput, setCustomerNameInput] = useState<string | null>(
    null
  );
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");

  const customerName = customerNameInput ?? currentUser?.name ?? "";
  const email = emailInput ?? currentUser?.email ?? "";

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = cart.length === 0 || subtotal >= 2000 ? 0 : 80;
  const total = subtotal + shipping;

  const handleUpdateQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty. Add art supplies before placing an order.");
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName || !trimmedEmail || !trimmedAddress) {
      setError("Please fill in your name, email, and shipping address.");
      return;
    }

    const now = Date.now();
    const orderNumber = `TN-${String(now).slice(-6)}`;

    const newOrder: StoreOrder = {
      id: now,
      orderNumber,
      customerName: trimmedName,
      email: trimmedEmail,
      address: trimmedAddress,
      paymentMethod,
      notes: notes.trim() || undefined,
      items: cart,
      total: Math.round(total),
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    setAddress("");
    setNotes("");
    setPlacedOrderNumber(orderNumber);
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Shopping Cart &amp; Checkout</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Items and orders are automatically saved in localStorage.
          </p>
        </div>
        <Link
          href="/shop"
          className="border border-gray-300 dark:border-gray-700 px-4 py-2 rounded text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
        >
          &larr; Continue Shopping
        </Link>
      </div>

      {placedOrderNumber && (
        <div className="rounded-lg border border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/50 p-4 text-sm text-green-900 dark:text-green-200 flex flex-wrap items-center justify-between gap-3">
          <span>
            Order <strong>{placedOrderNumber}</strong> placed successfully!
          </span>
          <Link href="/orders" className="font-semibold underline">
            Track in My Orders &rarr;
          </Link>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-10 text-center space-y-4">
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            Your shopping cart is empty.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="rounded bg-black dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
            >
              Browse Art Supplies
            </Link>
            <Link
              href="/orders"
              className="rounded border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              View My Orders ({orders.length})
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cart Items */}
          <section className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <button
                type="button"
                onClick={handleClearCart}
                className="text-sm text-red-600 hover:underline cursor-pointer"
              >
                Clear Cart
              </button>
            </div>

            {cart.map((item) => (
              <div
                key={item.productId}
                className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="inline-block rounded bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-bold text-base">{item.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatBDT(item.price)} each
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="inline-flex items-center rounded border border-gray-300 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item.productId, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="px-3 py-1 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-semibold min-w-[2.25rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item.productId, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="px-3 py-1 font-bold hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-bold min-w-[5rem] text-right">
                    {formatBDT(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.productId)}
                    className="bg-red-600 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-red-700 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Summary & Checkout Form */}
          <section className="lg:col-span-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900 p-6 space-y-5">
            <h2 className="text-xl font-bold">Checkout Summary</h2>

            <dl className="space-y-2 text-sm border-b border-gray-200 dark:border-gray-800 pb-4">
              <div className="flex justify-between">
                <dt className="text-gray-600 dark:text-gray-400">Subtotal</dt>
                <dd className="font-semibold">{formatBDT(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600 dark:text-gray-400">
                  Studio Shipping (Free ৳2,000+)
                </dt>
                <dd className="font-semibold">
                  {shipping === 0 ? "Free" : formatBDT(shipping)}
                </dd>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200 dark:border-gray-800">
                <dt>Total</dt>
                <dd>{formatBDT(total)}</dd>
              </div>
            </dl>

            <form onSubmit={handlePlaceOrder} className="space-y-3">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-semibold mb-1"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  placeholder="Your Name"
                  value={customerName}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-sm font-semibold mb-1"
                >
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-sm font-semibold mb-1"
                >
                  Shipping Address
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  placeholder="House, Road, Area / Campus Hall, City"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block text-sm font-semibold mb-1"
                >
                  Payment Method
                </label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
                >
                  <option value="Cash on Delivery">Cash on Delivery</option>
                  <option value="Mobile Wallet (bKash / Nagad)">
                    Mobile Wallet (bKash / Nagad)
                  </option>
                  <option value="Card">Debit / Credit Card</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="block text-sm font-semibold mb-1"
                >
                  Delivery Notes (optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  placeholder="e.g. Call upon arrival"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded bg-black dark:bg-white py-2.5 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
              >
                Place Order ({formatBDT(total)})
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
