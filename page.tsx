"use client";

import Link from "next/link";
import { useState } from "react";
import OrderConfirmationModal from "@/components/OrderConfirmationModal";
import {
  CART_STORAGE_KEY,
  CURRENT_USER_STORAGE_KEY,
  CartItem,
  ORDERS_STORAGE_KEY,
  PaymentStatus,
  SessionUser,
  StoreOrder,
  formatBDT,
  getCartItemKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_CART: CartItem[] = [];
const EMPTY_ORDERS: StoreOrder[] = [];

const PAYMENT_COD = "Cash on Delivery (COD)";
const PAYMENT_BKASH = "bKash (Send Money / Payment)";
const PAYMENT_NAGAD = "Nagad";
const PAYMENT_CARD = "Card Payment (Demo)";

const DEMO_MERCHANT_NUMBER = "01700-000000";
const FREE_SHIPPING_THRESHOLD = 2000;

const PAYMENT_OPTIONS: {
  value: string;
  title: string;
  subtitle: string;
  badge?: string;
}[] = [
  {
    value: PAYMENT_COD,
    title: "Cash on Delivery (COD)",
    subtitle: "Pay when your parcel arrives",
  },
  {
    value: PAYMENT_BKASH,
    title: "bKash (Send Money / Payment)",
    subtitle: `Send to ${DEMO_MERCHANT_NUMBER}`,
    badge: "Mobile Wallet",
  },
  {
    value: PAYMENT_NAGAD,
    title: "Nagad",
    subtitle: `Send to ${DEMO_MERCHANT_NUMBER}`,
    badge: "Mobile Wallet",
  },
  {
    value: PAYMENT_CARD,
    title: "Card Payment (Demo)",
    subtitle: "Instant simulated checkout",
    badge: "Demo",
  },
];

type PromoCode = "ART10" | "FREESHIP";

const AVAILABLE_PROMO_CODES: { code: PromoCode; benefit: string }[] = [
  { code: "ART10", benefit: "10% off" },
  { code: "FREESHIP", benefit: "Free shipping" },
];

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
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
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
  const isBkash = paymentMethod === PAYMENT_BKASH;
  const isNagad = paymentMethod === PAYMENT_NAGAD;
  const isMobileWallet = isBkash || isNagad;
  const isCardPayment = paymentMethod === PAYMENT_CARD;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discount = appliedPromo === "ART10" ? Math.round(subtotal * 0.1) : 0;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const hasFreeShippingBySubtotal = subtotal >= FREE_SHIPPING_THRESHOLD;
  const hasFreeShipping =
    hasFreeShippingBySubtotal || appliedPromo === "FREESHIP";
  const baseShipping =
    cart.length === 0 || hasFreeShippingBySubtotal ? 0 : 80;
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
    if (nextMethod !== PAYMENT_BKASH && nextMethod !== PAYMENT_NAGAD) {
      setSenderMobile("");
      setTransactionId("");
    }
    if (nextMethod !== PAYMENT_CARD) {
      setCardNumber("");
      setCardExpiry("");
      setCardCvv("");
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
    const cardDigits = cardNumber.replace(/\D/g, "");
    const trimmedExpiry = cardExpiry.trim();
    const cvvDigits = cardCvv.replace(/\D/g, "");

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedAddress) {
      setError(
        "Please fill in your full name, email, phone number, and shipping address."
      );
      return;
    }

    if (isMobileWallet && (!trimmedSenderMobile || !trimmedTrxId)) {
      const walletLabel = isBkash ? "bKash" : "Nagad";
      setError(
        `Please provide both the Sender Phone Number and Transaction ID (TrxID) for ${walletLabel} payment.`
      );
      return;
    }

    if (isCardPayment) {
      const validExpiry = /^(0[1-9]|1[0-2])\/\d{2}$/.test(trimmedExpiry);
      if (
        cardDigits.length < 12 ||
        cardDigits.length > 19 ||
        !validExpiry ||
        cvvDigits.length < 3 ||
        cvvDigits.length > 4
      ) {
        setError(
          "Please enter valid demo card details (12–19 digit Card Number, Expiry MM/YY, and 3–4 digit CVV)."
        );
        return;
      }
    }

    const paymentStatus: PaymentStatus = isMobileWallet
      ? "Pending Verification"
      : isCardPayment
        ? "Paid (Demo)"
        : "Unpaid (COD)";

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
      paymentStatus,
      ...(isMobileWallet
        ? {
            senderMobile: trimmedSenderMobile,
            transactionId: trimmedTrxId,
          }
        : {}),
      ...(isCardPayment
        ? {
            cardLast4: cardDigits.slice(-4),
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
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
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
        <div className="space-y-6">
          {/* Free Shipping Progress Bar */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 shadow-sm transition-colors ${
              hasFreeShipping
                ? "border-emerald-300/80 dark:border-emerald-800/70 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/60 dark:from-emerald-950/35 dark:via-neutral-900 dark:to-neutral-900"
                : "border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-gradient-to-r from-pink-50/90 via-white to-rose-50/60 dark:from-pink-950/30 dark:via-neutral-900 dark:to-neutral-900"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
                    hasFreeShipping
                      ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                      : "bg-gradient-to-br from-[#DB2777] to-[#F472B6]"
                  }`}
                >
                  {hasFreeShipping ? (
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-5 w-5"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                      <path d="M15 18H9" />
                      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                      <circle cx="17" cy="18" r="2" />
                      <circle cx="7" cy="18" r="2" />
                    </svg>
                  )}
                </span>

                <p className="text-sm font-medium text-gray-800 dark:text-gray-100 leading-snug">
                  {hasFreeShippingBySubtotal ? (
                    <>
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        Congratulations! Free shipping unlocked!
                      </strong>{" "}
                      Your order qualifies for free Studio Shipping.
                    </>
                  ) : appliedPromo === "FREESHIP" ? (
                    <>
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        Free shipping unlocked!
                      </strong>{" "}
                      Applied via promo code{" "}
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        FREESHIP
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Add{" "}
                      <strong className="text-[#DB2777] dark:text-[#F472B6]">
                        {formatBDT(remainingForFreeShipping)}
                      </strong>{" "}
                      more to unlock{" "}
                      <strong className="text-gray-900 dark:text-white">
                        Free Studio Shipping
                      </strong>{" "}
                      (orders {formatBDT(FREE_SHIPPING_THRESHOLD)}+).{" "}
                      <Link
                        href="/shop"
                        className="font-semibold text-[#DB2777] dark:text-[#F472B6] underline hover:opacity-80 whitespace-nowrap"
                      >
                        Add items &rarr;
                      </Link>
                    </>
                  )}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  hasFreeShipping
                    ? "border-emerald-300 dark:border-emerald-700 bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300"
                    : "border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-pink-100/70 dark:bg-pink-950/50 text-[#BE185D] dark:text-[#F9A8D4]"
                }`}
              >
                {hasFreeShipping
                  ? "Unlocked • ৳0"
                  : `${formatBDT(subtotal)} / ${formatBDT(FREE_SHIPPING_THRESHOLD)}`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Free shipping progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={hasFreeShipping ? 100 : freeShippingProgress}
              className={`h-2.5 w-full overflow-hidden rounded-full ${
                hasFreeShipping
                  ? "bg-emerald-100 dark:bg-emerald-950/80"
                  : "bg-pink-100 dark:bg-neutral-800"
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  hasFreeShipping
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                    : "bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#F472B6]"
                }`}
                style={{
                  width: `${hasFreeShipping ? 100 : freeShippingProgress}%`,
                }}
              />
            </div>
          </div>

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
                          {item.frameStyle || item.framing}
                        </span>
                      )}
                      {item.canvasSize && (
                        <span className="inline-block rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-800 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                          {item.canvasSize}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-bold text-base">{item.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatBDT(item.price)} each
                    </p>
                    {item.kitDetails && (
                      <div className="mt-2 rounded-lg border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-pink-50/70 dark:bg-pink-950/25 p-2.5 text-xs space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block rounded-full bg-[#EC4899] px-2 py-0.5 text-[10px] font-bold text-white">
                            10% Bundle Saved (-{formatBDT(item.kitDetails.bundleDiscount)})
                          </span>
                          <span className="inline-block rounded-full border border-[#F472B6]/40 bg-white dark:bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                            {item.kitDetails.boxStyle}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 leading-snug">
                          <span className="font-semibold">Includes:</span>{" "}
                          {item.kitDetails.items.join(" • ")}
                        </p>
                        {item.kitDetails.giftNote && (
                          <p className="italic text-[#9D174D] dark:text-[#F9A8D4]">
                            Gift note: &ldquo;{item.kitDetails.giftNote}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 sm:gap-3 w-full sm:w-auto">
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

                {/* Available Promo Codes Helper Box */}
                <div className="rounded-lg border border-dashed border-[#F472B6]/45 dark:border-[#EC4899]/35 bg-pink-50/60 dark:bg-pink-950/20 px-2.5 py-2 space-y-1.5">
                  <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                    Available Promo Codes{" "}
                    <span className="font-normal">(click to fill)</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_PROMO_CODES.map(({ code, benefit }) => {
                      const isApplied = appliedPromo === code;
                      const isFilled =
                        !isApplied && promoInput.trim().toUpperCase() === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setPromoInput(code);
                            if (promoFeedback?.type === "error") {
                              setPromoFeedback(null);
                            }
                          }}
                          title={`Fill promo code ${code} (${benefit})`}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 ${
                            isApplied
                              ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                              : isFilled
                                ? "border-[#EC4899] bg-pink-100 dark:bg-pink-950/60 text-[#BE185D] dark:text-[#F9A8D4]"
                                : "border-[#F472B6]/45 dark:border-[#EC4899]/35 bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-200 hover:border-[#EC4899] hover:bg-pink-50 dark:hover:bg-pink-950/40"
                          }`}
                        >
                          <span
                            className={`font-mono font-bold ${
                              isApplied
                                ? "text-emerald-700 dark:text-emerald-300"
                                : "text-[#DB2777] dark:text-[#F472B6]"
                            }`}
                          >
                            {code}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            &bull; {benefit}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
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

              <div className="space-y-2">
                <span className="block text-sm font-semibold">
                  Payment Method
                </span>
                <div
                  role="radiogroup"
                  aria-label="Payment method"
                  className="grid grid-cols-1 gap-2"
                >
                  {PAYMENT_OPTIONS.map((option) => {
                    const isSelected = paymentMethod === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-all ${
                          isSelected
                            ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 ring-2 ring-[#F472B6]/40"
                            : "border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 hover:border-[#F472B6]/70"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="payment-method"
                            value={option.value}
                            checked={isSelected}
                            onChange={() => handlePaymentChange(option.value)}
                            className="mt-1 accent-[#EC4899]"
                          />
                          <div>
                            <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
                              {option.title}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                              {option.subtitle}
                            </p>
                          </div>
                        </div>
                        {option.badge && (
                          <span className="shrink-0 rounded-full bg-white/90 dark:bg-neutral-800 border border-[#F472B6]/40 px-2 py-0.5 text-[10px] font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                            {option.badge}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {isMobileWallet && (
                <div className="rounded-xl border border-[#F472B6]/50 dark:border-[#EC4899]/40 bg-pink-100/50 dark:bg-pink-950/25 p-3.5 space-y-3">
                  <div className="rounded-lg bg-white/90 dark:bg-neutral-950 border border-[#F472B6]/35 p-3 text-xs space-y-1">
                    <p className="font-bold text-[#BE185D] dark:text-[#F9A8D4]">
                      {isBkash ? "bKash" : "Nagad"} Payment Instructions (Demo)
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      Send <strong>{formatBDT(total)}</strong> via{" "}
                      <strong>{isBkash ? "bKash" : "Nagad"}</strong>{" "}
                      Send Money / Payment to our demo merchant number{" "}
                      <span className="font-mono font-bold text-gray-900 dark:text-white">
                        {DEMO_MERCHANT_NUMBER}
                      </span>
                      , then enter your details below for verification.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-sender-mobile"
                      className="block text-xs font-semibold mb-1"
                    >
                      Sender Phone Number{" "}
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

              {isCardPayment && (
                <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5 space-y-3">
                  <div className="rounded-lg bg-white/90 dark:bg-neutral-950 border border-emerald-200 dark:border-emerald-800 p-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                    <strong>Demo Checkout Only:</strong> Do not enter a real
                    bank card. Only the last 4 digits are stored with your
                    simulated order (marked as <em>Paid (Demo)</em>).
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-card-number"
                      className="block text-xs font-semibold mb-1"
                    >
                      Card Number <span className="text-[#EC4899]">*</span>
                    </label>
                    <input
                      id="checkout-card-number"
                      type="text"
                      inputMode="numeric"
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required={isCardPayment}
                      className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm font-mono text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="checkout-card-expiry"
                        className="block text-xs font-semibold mb-1"
                      >
                        Expiry (MM/YY) <span className="text-[#EC4899]">*</span>
                      </label>
                      <input
                        id="checkout-card-expiry"
                        type="text"
                        placeholder="12/28"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        required={isCardPayment}
                        className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm font-mono text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-card-cvv"
                        className="block text-xs font-semibold mb-1"
                      >
                        CVV <span className="text-[#EC4899]">*</span>
                      </label>
                      <input
                        id="checkout-card-cvv"
                        type="password"
                        inputMode="numeric"
                        placeholder="123"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        required={isCardPayment}
                        className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-sm font-mono text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                      />
                    </div>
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
