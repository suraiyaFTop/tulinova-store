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

type PromoCode = "TULINOVA10" | "WELCOME200";
const WELCOME200_MIN_SUBTOTAL = 1000;
const WELCOME200_FLAT_DISCOUNT = 200;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

type CheckoutField = "name" | "email" | "phone" | "address";
type CheckoutFieldErrors = Partial<Record<CheckoutField, string>>;

function validateCheckoutFields(fields: {
  name: string;
  email: string;
  phone: string;
  address: string;
}): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (!fields.name) {
    errors.name = "Please enter your full name.";
  } else if (fields.name.length < 3) {
    errors.name = "Full name must be at least 3 characters long.";
  }

  if (!fields.email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(fields.email)) {
    errors.email =
      "Please enter a valid email address (e.g. name@example.com).";
  }

  const normalizedPhone = fields.phone.replace(/[\s-]+/g, "");
  if (!normalizedPhone) {
    errors.phone = "Please enter your phone number.";
  } else if (!BD_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone =
      "Enter a valid 11-digit Bangladeshi mobile number starting with 013–019 (e.g. 01712-345678).";
  }

  if (!fields.address) {
    errors.address = "Please enter your delivery address.";
  } else if (fields.address.length < 10) {
    errors.address =
      "Delivery address must be at least 10 characters long (include house, road, and area).";
  } else {
    const hasLetters = /[a-zA-Z\u0980-\u09FF]/.test(fields.address);
    const uniqueChars = new Set(
      fields.address.replace(/\s+/g, "").toLowerCase()
    ).size;
    if (!hasLetters || uniqueChars < 3) {
      errors.address =
        "Please enter a complete, valid delivery address (house, road, area, or city).";
    }
  }

  return errors;
}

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
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [lastPlacedOrder, setLastPlacedOrder] = useState<StoreOrder | null>(
    null
  );
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const clearFieldError = (field: CheckoutField) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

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
  const isWelcome200Eligible = subtotal >= WELCOME200_MIN_SUBTOTAL;
  const isAppliedPromoActive =
    appliedPromo === "TULINOVA10" ||
    (appliedPromo === "WELCOME200" && isWelcome200Eligible);
  const effectivePromo = isAppliedPromoActive ? appliedPromo : null;
  const discount =
    effectivePromo === "TULINOVA10"
      ? Math.round(subtotal * 0.1)
      : effectivePromo === "WELCOME200"
        ? Math.min(WELCOME200_FLAT_DISCOUNT, subtotal)
        : 0;
  const shipping = cart.length === 0 || subtotal >= 2000 ? 0 : 80;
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
        message: "Please enter a promo code (try TULINOVA10 or WELCOME200).",
      });
      return;
    }

    if (code === "TULINOVA10") {
      const saved = Math.round(subtotal * 0.1);
      setAppliedPromo("TULINOVA10");
      setPromoInput("TULINOVA10");
      setPromoFeedback({
        type: "success",
        message: `TULINOVA10 applied! You saved 10% (${formatBDT(saved)}) on your subtotal.`,
      });
      return;
    }

    if (code === "WELCOME200") {
      if (subtotal < WELCOME200_MIN_SUBTOTAL) {
        setAppliedPromo(null);
        setPromoFeedback({
          type: "error",
          message: `WELCOME200 requires a minimum subtotal of ${formatBDT(WELCOME200_MIN_SUBTOTAL)}. Add ${formatBDT(WELCOME200_MIN_SUBTOTAL - subtotal)} more to use this code.`,
        });
        return;
      }
      setAppliedPromo("WELCOME200");
      setPromoInput("WELCOME200");
      setPromoFeedback({
        type: "success",
        message: `WELCOME200 applied! Flat ${formatBDT(WELCOME200_FLAT_DISCOUNT)} off your order.`,
      });
      return;
    }

    setPromoFeedback({
      type: "error",
      message: `Invalid promo code "${code}". Try TULINOVA10 or WELCOME200.`,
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
    setFieldErrors({});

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

    const validationErrors = validateCheckoutFields({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      address: trimmedAddress,
    });

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError(
        "Please fix the highlighted fields below before placing your order."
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
      ...(effectivePromo ? { promoCode: effectivePromo } : {}),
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
                    placeholder="TULINOVA10 or WELCOME200"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    disabled={Boolean(appliedPromo)}
                    className="flex-1 min-w-0 border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 rounded-lg bg-white dark:bg-neutral-900 text-sm text-gray-900 dark:text-gray-100 uppercase focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 disabled:opacity-60"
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
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Demo codes:{" "}
                  <span className="font-mono font-semibold text-gray-700 dark:text-gray-300">
                    TULINOVA10
                  </span>{" "}
                  (10% off) &middot;{" "}
                  <span className="font-mono font-semibold text-gray-700 dark:text-gray-300">
                    WELCOME200
                  </span>{" "}
                  (৳200 off ৳1,000+)
                </p>
                {appliedPromo === "WELCOME200" && !isWelcome200Eligible ? (
                  <p
                    role="alert"
                    className="text-xs font-medium text-amber-700 dark:text-amber-400"
                  >
                    WELCOME200 is paused because your subtotal is below{" "}
                    {formatBDT(WELCOME200_MIN_SUBTOTAL)}. Add{" "}
                    {formatBDT(WELCOME200_MIN_SUBTOTAL - subtotal)} more to
                    reactivate it.
                  </p>
                ) : (
                  promoFeedback && (
                    <p
                      role={promoFeedback.type === "error" ? "alert" : "status"}
                      className={`text-xs font-medium ${
                        promoFeedback.type === "success"
                          ? "text-green-700 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {promoFeedback.message}
                    </p>
                  )
                )}
              </div>

              {discount > 0 && effectivePromo && (
                <div className="flex items-center justify-between gap-2 text-[#DB2777] dark:text-[#F472B6]">
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span>
                      Discount ({effectivePromo}{" "}
                      {effectivePromo === "TULINOVA10"
                        ? "— 10% off"
                        : "— ৳200 off"}
                      )
                    </span>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-[11px] font-semibold underline hover:opacity-80 cursor-pointer"
                    >
                      Remove
                    </button>
                  </span>
                  <span className="font-semibold shrink-0">
                    -{formatBDT(discount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Studio Shipping (Free ৳2,000+)
                </span>
                <span className="font-semibold">
                  {shipping === 0 ? "৳0 (Free)" : formatBDT(shipping)}
                </span>
              </div>

              <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#F472B6]/25 dark:border-gray-800">
                <span>Total</span>
                <span className="text-[#DB2777] dark:text-[#F472B6]">
                  {formatBDT(total)}
                </span>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} noValidate className="space-y-3">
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
                  onChange={(e) => {
                    setCustomerNameInput(e.target.value);
                    clearFieldError("name");
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? "checkout-name-error" : undefined
                  }
                  required
                  className={`w-full border p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 ${
                    fieldErrors.name
                      ? "border-red-500 dark:border-red-500 focus:ring-red-400/50"
                      : "border-gray-300 dark:border-gray-700 focus:ring-[#F472B6]/50"
                  }`}
                />
                {fieldErrors.name && (
                  <p
                    id="checkout-name-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {fieldErrors.name}
                  </p>
                )}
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
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    clearFieldError("email");
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "checkout-email-error" : undefined
                  }
                  required
                  className={`w-full border p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? "border-red-500 dark:border-red-500 focus:ring-red-400/50"
                      : "border-gray-300 dark:border-gray-700 focus:ring-[#F472B6]/50"
                  }`}
                />
                {fieldErrors.email && (
                  <p
                    id="checkout-email-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {fieldErrors.email}
                  </p>
                )}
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
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError("phone");
                  }}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "checkout-phone-error" : undefined
                  }
                  required
                  className={`w-full border p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 ${
                    fieldErrors.phone
                      ? "border-red-500 dark:border-red-500 focus:ring-red-400/50"
                      : "border-gray-300 dark:border-gray-700 focus:ring-[#F472B6]/50"
                  }`}
                />
                {fieldErrors.phone && (
                  <p
                    id="checkout-phone-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {fieldErrors.phone}
                  </p>
                )}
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
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clearFieldError("address");
                  }}
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={
                    fieldErrors.address ? "checkout-address-error" : undefined
                  }
                  required
                  className={`w-full border p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 ${
                    fieldErrors.address
                      ? "border-red-500 dark:border-red-500 focus:ring-red-400/50"
                      : "border-gray-300 dark:border-gray-700 focus:ring-[#F472B6]/50"
                  }`}
                />
                {fieldErrors.address && (
                  <p
                    id="checkout-address-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {fieldErrors.address}
                  </p>
                )}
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
