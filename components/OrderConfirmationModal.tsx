"use client";

import Link from "next/link";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  StoreOrder,
  formatBDT,
  getCartItemKey,
  getPaymentStatusBadgeClass,
  inferPaymentStatus,
} from "@/lib/storage";

function getStatusBadgeStyle(status: StoreOrder["status"]): string {
  switch (status) {
    case "Pending":
      return "border-amber-200 dark:border-amber-800 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300";
    case "Processing":
      return "border-blue-200 dark:border-blue-800 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300";
    case "Shipped":
      return "border-purple-200 dark:border-purple-800 bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300";
    case "Delivered":
      return "border-green-200 dark:border-green-800 bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300";
  }
}

export default function OrderConfirmationModal({
  order,
  onClose,
  mode = "confirmation",
}: {
  order: StoreOrder;
  onClose: () => void;
  mode?: "confirmation" | "invoice";
}) {
  const isInvoiceMode = mode === "invoice";
  useEffect(() => {
    document.body.classList.add("printing-invoice");
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("printing-invoice");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const subtotal =
    order.subtotal ??
    order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = order.discount ?? 0;
  const shipping =
    order.shipping ?? Math.max(0, order.total - (subtotal - discount));
  const isMobileWallet =
    order.paymentMethod.toLowerCase().includes("bkash") ||
    order.paymentMethod.toLowerCase().includes("nagad");
  const paymentStatus = inferPaymentStatus(order);

  const handlePrint = () => {
    window.print();
  };

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      id="printable-invoice-root"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        id="printable-invoice-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-confirmed-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-white dark:bg-neutral-900 shadow-2xl"
      >
        {/* Top Rose Accent Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-[#F472B6] via-[#EC4899] to-[#F472B6]" />

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header & Invoice Metadata */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5 invoice-divider">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 text-xs font-extrabold text-white"
                >
                  TN
                </span>
                <div>
                  <p className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white invoice-heading leading-tight">
                    TuliNova
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 invoice-muted">
                    Online Painting &amp; Art Supplies Store
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 dark:bg-pink-950/60 border border-[#F472B6]/40 px-3 py-1 text-xs font-bold text-[#DB2777] dark:text-[#F472B6]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {isInvoiceMode ? "Official Invoice" : "Order Confirmed!"}
                </span>
                <h2
                  id="order-confirmed-title"
                  className="mt-2 text-2xl font-bold text-gray-900 dark:text-white invoice-heading"
                >
                  {isInvoiceMode ? "Order Invoice" : "Thank you for your order"}
                </h2>
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <div className="flex sm:justify-end items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 invoice-muted">
                  Invoice
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close order confirmation modal"
                  className="print:hidden ml-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 text-lg leading-none font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>
              <p className="text-xl font-extrabold font-mono text-[#EC4899] dark:text-[#F472B6]">
                {order.orderNumber}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 invoice-muted">
                {new Date(order.createdAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>
          </div>

          {/* Customer & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-pink-50/70 dark:bg-pink-950/20 p-4 space-y-1.5 invoice-surface">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                Customer Details
              </h3>
              <p className="font-bold text-gray-900 dark:text-white invoice-heading">
                {order.customerName}
              </p>
              <p className="text-gray-700 dark:text-gray-300 invoice-muted break-all">
                {order.email}
              </p>
              {order.phone && (
                <p className="text-gray-700 dark:text-gray-300 invoice-muted">
                  Phone: <span className="font-semibold">{order.phone}</span>
                </p>
              )}
              <p className="text-gray-700 dark:text-gray-300 invoice-muted">
                {order.address}
              </p>
              {order.notes && (
                <p className="text-xs italic text-gray-600 dark:text-gray-400 invoice-muted pt-1">
                  Note: {order.notes}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-4 space-y-1.5 invoice-subtle">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 invoice-muted">
                Payment Details
              </h3>
              <p className="font-bold text-gray-900 dark:text-white invoice-heading">
                {order.paymentMethod}
              </p>
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getPaymentStatusBadgeClass(
                  paymentStatus
                )}`}
              >
                {paymentStatus}
              </span>
              {order.cardLast4 && (
                <p className="text-gray-700 dark:text-gray-300 invoice-muted">
                  Card:{" "}
                  <span className="font-mono font-semibold">
                    &bull;&bull;&bull;&bull; {order.cardLast4}
                  </span>
                </p>
              )}
              {isMobileWallet && order.senderMobile && (
                <p className="text-gray-700 dark:text-gray-300 invoice-muted">
                  Sender Mobile:{" "}
                  <span className="font-mono font-semibold">
                    {order.senderMobile}
                  </span>
                </p>
              )}
              {isMobileWallet && order.transactionId && (
                <p className="text-gray-700 dark:text-gray-300 invoice-muted">
                  TrxID:{" "}
                  <span className="font-mono font-bold text-[#DB2777] dark:text-[#F472B6]">
                    {order.transactionId}
                  </span>
                </p>
              )}
              {order.promoCode && (
                <p className="text-xs pt-1 text-gray-600 dark:text-gray-400 invoice-muted">
                  Promo Code:{" "}
                  <span className="inline-block rounded bg-pink-100 dark:bg-pink-950/60 px-2 py-0.5 font-mono font-bold text-[#DB2777] dark:text-[#F472B6]">
                    {order.promoCode}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Itemized Products */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 invoice-muted">
              Itemized Products
            </h3>
            <div className="overflow-x-auto print:overflow-visible rounded-xl border border-gray-200 dark:border-gray-800 invoice-divider">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-pink-50/80 dark:bg-pink-950/25 invoice-surface">
                  <tr className="text-left text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300 invoice-muted">
                    <th className="py-2.5 px-3 font-semibold">Item</th>
                    <th className="py-2.5 px-3 font-semibold text-center">
                      Qty
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      Unit Price
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {order.items.map((item) => (
                    <tr key={getCartItemKey(item)}>
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-gray-900 dark:text-white invoice-heading">
                          {item.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="text-gray-500 dark:text-gray-400 invoice-muted">
                            {item.category}
                          </span>
                          {item.canvasSize && (
                            <span className="inline-block rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-neutral-800 px-1.5 py-0.5 text-[10px] font-medium text-gray-700 dark:text-gray-300 print:bg-gray-100 print:text-gray-800 print:border-gray-300">
                              Size: {item.canvasSize}
                            </span>
                          )}
                          {(item.frameStyle || item.framing) && (
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                item.framing === "Framed"
                                  ? "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800 print:bg-amber-50 print:text-amber-900 print:border-amber-300"
                                  : "bg-stone-100 text-stone-700 border-stone-300 dark:bg-neutral-800 dark:text-stone-300 dark:border-neutral-700 print:bg-stone-100 print:text-stone-700 print:border-stone-300"
                              }`}
                            >
                              {item.frameStyle || item.framing}
                            </span>
                          )}
                          {item.kitDetails && (
                            <span className="inline-block rounded-full border border-[#F472B6]/40 bg-pink-50 dark:bg-pink-950/40 px-2 py-0.5 text-[10px] font-semibold text-[#BE185D] dark:text-[#F9A8D4] print:bg-pink-50 print:text-[#BE185D]">
                              {item.kitDetails.boxStyle}
                            </span>
                          )}
                        </div>
                        {item.kitDetails && (
                          <div className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 invoice-muted pl-2 border-l-2 border-[#F472B6]/40 space-y-0.5">
                            <p>{item.kitDetails.items.join(" • ")}</p>
                            {item.kitDetails.giftNote && (
                              <p className="italic">
                                Gift note: &ldquo;{item.kitDetails.giftNote}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-gray-700 dark:text-gray-300 invoice-muted align-top">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right text-gray-700 dark:text-gray-300 invoice-muted whitespace-nowrap align-top">
                        {formatBDT(item.price)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-gray-900 dark:text-white invoice-heading whitespace-nowrap align-top">
                        {formatBDT(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <dl className="w-full sm:w-72 space-y-2 text-sm rounded-xl border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-pink-50/50 dark:bg-pink-950/15 p-4 invoice-surface">
              <div className="flex justify-between">
                <dt className="text-gray-600 dark:text-gray-400 invoice-muted">
                  Subtotal
                </dt>
                <dd className="font-semibold text-gray-900 dark:text-white invoice-heading">
                  {formatBDT(subtotal)}
                </dd>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#DB2777] dark:text-[#F472B6]">
                  <dt>
                    Discount
                    {order.promoCode ? ` (${order.promoCode})` : ""}
                  </dt>
                  <dd className="font-semibold">-{formatBDT(discount)}</dd>
                </div>
              )}

              <div className="flex justify-between">
                <dt className="text-gray-600 dark:text-gray-400 invoice-muted">
                  Delivery Charge
                  {order.promoCode === "FREESHIP" ? " (FREESHIP)" : ""}
                </dt>
                <dd className="font-semibold text-gray-900 dark:text-white invoice-heading">
                  {shipping === 0 ? "৳0 (Free)" : formatBDT(shipping)}
                </dd>
              </div>

              <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#F472B6]/35 dark:border-[#EC4899]/30 invoice-divider text-gray-900 dark:text-white invoice-heading">
                <dt>Grand Total</dt>
                <dd className="text-[#DB2777] dark:text-[#F472B6]">
                  {formatBDT(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-center text-xs text-gray-500 dark:text-gray-400 invoice-muted border-t border-gray-200 dark:border-gray-800 pt-4 invoice-divider">
            Thank you for supporting TuliNova Art Studio. Keep this invoice for
            your order records.
          </p>

          {/* Actions (Hidden when printing) */}
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 cursor-pointer transition-opacity"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path d="M6 9V2h12v7" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Print / Save as PDF
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/orders"
                onClick={onClose}
                className="rounded-lg border border-[#F472B6]/50 px-4 py-2 text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:bg-pink-50 dark:hover:bg-pink-950/30 transition-colors"
              >
                My Orders &rarr;
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
