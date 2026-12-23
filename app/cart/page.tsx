"use client";

import Link from "next/link";
import { useState } from "react";
import OrderConfirmationModal from "@/components/OrderConfirmationModal";
import {
  CART_STORAGE_KEY,
  CURRENT_USER_STORAGE_KEY,
  CartItem,
  ORDERS_STORAGE_KEY,
  SessionUser,
  StoreOrder,
  formatBDT,
  getCartItemKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_CART: CartItem[] = [];
const EMPTY_ORDERS: StoreOrder[] = [];

const PAYMENT_COD = "Cash on Delivery";
const PAYMENT_MOBILE_WALLET = "Mobile Wallet (bKash / Nagad)";

type PromoCode = "ART10" | "FREESHIP";

function generateNextOrderNumber(existingOrders: StoreOrder[]): string {
  let maxNumber = 1002;
  for (const order of existingOrders) {
    const match = /^TN-(\d+)$/.exec(order.orderNumber.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `TN-${maxNumber + 1}`;
}

function createTimestamp(): { id: number; createdAt: string } {
  const date = new Date();
  return { id: date.getTime(), createdAt: date.toISOString() };
}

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
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_COD);
  const [senderMobile, setSenderMobile] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [error, setError] = useState("");
  const [lastPlacedOrder, setLastPlacedOrder] = useState<StoreOrder | null>(
    null
  );
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const customerName = customerNameInput ?? currentUser?.name ?? "";
  const email = emailInput ?? currentUser?.email ?? "";
  const isMobileWallet = paymentMethod === PAYMENT_MOBILE_WALLET;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discount = appliedPromo === "ART10" ? Math.round(subtotal * 0.1) : 0;
  const baseShipping = cart.length === 0 || subtotal >= 2000 ? 0 : 80;
  const shipping = appliedPromo === "FREESHIP" ? 0 : baseShipping;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleUpdateQuantity = (itemKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          getCartItemKey(item) === itemKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (itemKey: string) => {
    setCart((prev) => prev.filter((item) => getCartItemKey(item) !== itemKey));
  };

  const handleClearCart = () => {
    setCart([]);
    setAppliedPromo(null);
    setPromoInput("");
    setPromoFeedback(null);
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback({
        type: "error",
        message: "Enter a promo code (try ART10 or FREESHIP).",
      });
      return;
    }

    if (code === "ART10") {
      setAppliedPromo("ART10");
      setPromoInput("ART10");
      setPromoFeedback({
        type: "success",
        message: "ART10 applied! You saved 10% on your subtotal.",
      });
      return;
    }

    if (code === "FREESHIP") {
      setAppliedPromo("FREESHIP");
      setPromoInput("FREESHIP");
      setPromoFeedback({
        type: "success",
        message: "FREESHIP applied! Shipping is now ৳0.",
      });
      return;
    }

    setPromoFeedback({
      type: "error",
      message: `Invalid promo code "${code}". Use ART10 or FREESHIP.`,
    });
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoFeedback(null);
  };

  const handlePaymentChange = (nextMethod: string) => {
    setPaymentMethod(nextMethod);
    if (nextMethod !== PAYMENT_MOBILE_WALLET) {
      setSenderMobile("");
      setTransactionId("");
    }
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
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedSenderMobile = senderMobile.trim();
    const trimmedTrxId = transactionId.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedAddress) {
      setError(
        "Please fill in your full name, email, phone number, and shipping address."
      );
      return;
    }

    if (isMobileWallet && (!trimmedSenderMobile || !trimmedTrxId)) {
      setError(
        "Please provide both the Sender Mobile Number and Transaction ID (TrxID) for bKash / Nagad payment."
      );
      return;
    }

    const { id: now, createdAt } = createTimestamp();
    const orderNumber = generateNextOrderNumber(orders);

    const newOrder: StoreOrder = {
      id: now,
      orderNumber,
      customerName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      address: trimmedAddress,
      paymentMethod,
      ...(isMobileWallet
        ? {
            senderMobile: trimmedSenderMobile,
            transactionId: trimmedTrxId,
          }
        : {}),
      ...(appliedPromo ? { promoCode: appliedPromo } : {}),
      subtotal: Math.round(subtotal),
      discount: Math.round(discount),
      shipping: Math.round(shipping),
      notes: notes.trim() || undefined,
      items: cart,
      total: Math.round(total),
      status: "Pending",
      createdAt,
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    setPhone("");
    setAddress("");
    setSenderMobile("");
    setTransactionId("");
    setNotes("");
    setPromoInput("");
    setAppliedPromo(null);
    setPromoFeedback(null);
    setLastPlacedOrder(newOrder);
    setShowInvoiceModal(true);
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
          className="border border-gray-300 dark:border-gray-700 px-4 py-2 rounded text-sm font-semibold hover:bg-pink-50 dark:hover:bg-neutral-800 hover:border-[#F472B6]/60 transition-colors"
        >
          &larr; Continue Shopping
        </Link>
      </div>

      {lastPlacedOrder && (
        <div className="rounded-xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-pink-50/80 dark:bg-pink-950/25 p-4 text-sm text-gray-900 dark:text-pink-100 flex flex-wrap items-center justify-between gap-3">
          <span>
            Order{" "}
            <strong className="font-mono text-[#DB2777] dark:text-[#F472B6]">
              {lastPlacedOrder.orderNumber}
            </strong>{" "}
            confirmed! Total: <strong>{formatBDT(lastPlacedOrder.total)}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowInvoiceModal(true)}
              className="rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95 cursor-pointer transition-opacity"
            >
              View / Print Invoice
            </button>
            <Link
              href="/orders"
              className="font-semibold text-[#DB2777] dark:text-[#F472B6] underline"
            >
              Track in My Orders &rarr;
            </Link>
          </div>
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
              className="rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              Browse Art Supplies
            </Link>
            <Link
              href="/orders"
              className="rounded-lg border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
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

            {cart.map((item) => {
              const itemKey = getCartItemKey(item);
              return (
                <div
                  key={itemKey}
                  className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#F472B6]/45 transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded bg-pink-50 dark:bg-pink-950/50 border border-[#F472B6]/25 px-2 py-0.5 text-xs font-medium text-[#DB2777] dark:text-[#F472B6]">
                        {item.category}
                      </span>
                      {item.framing && (
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${
                            item.framing === "Framed"
                              ? "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border-amber-300 dark:border-amber-800"
                              : "bg-stone-100 text-stone-700 dark:bg-neutral-800 dark:text-stone-300 border-stone-300 dark:border-neutral-700"
                          }`}
                        >
                          {item.framing}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-bold text-base">{item.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatBDT(item.price)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center rounded border border-gray-300 dark:border-gray-700">
                      <button
                        type="button"
                        onClick={() => handleUpdateQuantity(itemKey, -1)}
                        aria-label={`Decrease quantity of ${item.name}${
                          item.framing ? ` (${item.framing})` : ""
                        }`}
                        className="px-3 py-1 font-bold hover:bg-pink-50 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-sm font-semibold min-w-[2.25rem] text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQuantity(itemKey, 1)}
                        aria-label={`Increase quantity of ${item.name}${
                          item.framing ? ` (${item.framing})` : ""
                        }`}
                        className="px-3 py-1 font-bold hover:bg-pink-50 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-bold min-w-[5rem] text-right">
                      {formatBDT(item.price * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(itemKey)}
                      className="bg-red-600 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Summary & Checkout Form */}
          <section className="lg:col-span-5 rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-pink-50/40 dark:bg-neutral-900 p-6 space-y-5 shadow-sm">
            <h2 className="text-xl font-bold">Checkout Summary</h2>

            {/* Subtotal, Promo Code, Discount, Shipping & Total */}
            <div className="space-y-3 border-b border-[#F472B6]/25 dark:border-gray-800 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Subtotal
                </span>
                <span className="font-semibold">{formatBDT(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#DB2777] dark:text-[#F472B6]">
                  <span>Discount ({appliedPromo} — 10% off)</span>
                  <span className="font-semibold">-{formatBDT(discount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Studio Shipping
                  {appliedPromo === "FREESHIP"
                    ? " (FREESHIP)"
                    : " (Free ৳2,000+)"}
                </span>
                <span className="font-semibold">
                  {shipping === 0 ? "৳0 (Free)" : formatBDT(shipping)}
                </span>
              </div>

              {/* Promo Code Input */}
              <div className="rounded-xl border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-white dark:bg-neutral-950 p-3 space-y-2">
                <label
                  htmlFor="checkout-promo"
                  className="block text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]"
                >
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-promo"
                    type="text"
                    placeholder="ART10 or FREESHIP"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    className="flex-1 min-w-0 border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 rounded-lg bg-white dark:bg-neutral-900 text-sm text-gray-900 dark:text-gray-100 uppercase focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="shrink-0 rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="shrink-0 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95 cursor-pointer transition-opacity"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {promoFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      promoFeedback.type === "success"
                        ? "text-green-700 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#F472B6]/25 dark:border-gray-800">
                <span>Total</span>
                <span className="text-[#DB2777] dark:text-[#F472B6]">
                  {formatBDT(total)}
                </span>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-3">
              {currentUser && (
                <p className="text-xs rounded-lg border border-[#F472B6]/35 bg-pink-100/60 dark:bg-pink-950/30 px-3 py-1.5 text-[#BE185D] dark:text-[#F9A8D4]">
                  Name and email auto-filled from your signed-in account (
                  {currentUser.studentId}).
                </p>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-semibold mb-1"
                >
                  Full Name <span className="text-[#EC4899]">*</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  placeholder="Your Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-sm font-semibold mb-1"
                >
                  Email <span className="text-[#EC4899]">*</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-sm font-semibold mb-1"
                >
                  Phone Number <span className="text-[#EC4899]">*</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  placeholder="e.g. 017XX-XXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-sm font-semibold mb-1"
                >
                  Shipping Address <span className="text-[#EC4899]">*</span>
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  placeholder="House, Road, Area / Campus Hall, City"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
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
                  onChange={(e) => handlePaymentChange(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                >
                  <option value={PAYMENT_COD}>Cash on Delivery</option>
                  <option value={PAYMENT_MOBILE_WALLET}>bKash / Nagad</option>
                </select>
              </div>

              {isMobileWallet && (
                <div className="rounded-xl border border-[#F472B6]/50 dark:border-[#EC4899]/40 bg-pink-100/50 dark:bg-pink-950/25 p-3.5 space-y-3">
                  <p className="text-xs font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                    Enter your bKash / Nagad payment details to confirm:
                  </p>
                  <div>
                    <label
                      htmlFor="checkout-sender-mobile"
                      className="block text-xs font-semibold mb-1"
                    >
                      Sender Mobile Number{" "}
                      <span className="text-[#EC4899]">*</span>
                    </label>
                    <input
                      id="checkout-sender-mobile"
                      type="tel"
                      placeholder="e.g. 017XX-XXXXXX"
                      value={senderMobile}
                      onChange={(e) => setSenderMobile(e.target.value)}
                      required={isMobileWallet}
                      className="w-full border border-[#F472B6]/50 dark:border-[#EC4899]/40 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-trx-id"
                      className="block text-xs font-semibold mb-1"
                    >
                      Transaction ID (TrxID){" "}
                      <span className="text-[#EC4899]">*</span>
                    </label>
                    <input
                      id="checkout-trx-id"
                      type="text"
                      placeholder="e.g. BL8K92MN4Q"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      required={isMobileWallet}
                      className="w-full border border-[#F472B6]/50 dark:border-[#EC4899]/40 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm font-mono text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                    />
                  </div>
                </div>
              )}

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
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 cursor-pointer transition-opacity"
              >
                Place Order ({formatBDT(total)})
              </button>
            </form>
          </section>
        </div>
      )}

      {showInvoiceModal && lastPlacedOrder && (
        <OrderConfirmationModal
          order={lastPlacedOrder}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}
