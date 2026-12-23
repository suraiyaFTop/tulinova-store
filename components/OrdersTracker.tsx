"use client";

import Link from "next/link";
import { useState } from "react";
import OrderConfirmationModal from "@/components/OrderConfirmationModal";
import {
  ART_REQUESTS_STORAGE_KEY,
  CURRENT_USER_STORAGE_KEY,
  CustomArtRequest,
  ORDERS_STORAGE_KEY,
  OrderStatus,
  PaymentStatus,
  ROLE_LABELS,
  RequestStatus,
  SessionUser,
  StoreOrder,
  formatBDT,
  getCartItemKey,
  getPaymentStatusBadgeClass,
  getRoleBadgeClass,
  inferPaymentStatus,
  normalizeUserRole,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_ORDERS: StoreOrder[] = [];
const EMPTY_REQUESTS: CustomArtRequest[] = [];

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Unpaid (COD)",
  "Pending Verification",
  "Paid (Demo)",
  "Paid",
];

const REQUEST_STATUSES: RequestStatus[] = [
  "Requested",
  "In Progress",
  "Ready",
  "Completed",
];

const REQUEST_CATEGORIES = [
  "Acrylic Paints",
  "Canvas & Sketchbooks",
  "Brushes",
  "Easels",
  "Pastels & Colors",
  "Custom Commission",
];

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

function getRequestBadgeClass(status: RequestStatus): string {
  switch (status) {
    case "Requested":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    case "In Progress":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "Ready":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    case "Completed":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800";
  }
}

export default function OrdersTracker() {
  const [orders, setOrders] = useLocalStorageState<StoreOrder[]>(
    ORDERS_STORAGE_KEY,
    EMPTY_ORDERS
  );
  const [requests, setRequests] = useLocalStorageState<CustomArtRequest[]>(
    ART_REQUESTS_STORAGE_KEY,
    EMPTY_REQUESTS
  );
  const [currentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );

  const userRole = currentUser ? normalizeUserRole(currentUser.role) : null;
  const canManageOrders =
    userRole === "admin" || userRole === "inventory_manager";
  const canDeleteOrders = userRole === "admin";
  const normalizedUserEmail = currentUser?.email.trim().toLowerCase() ?? "";

  const visibleOrders = !currentUser
    ? EMPTY_ORDERS
    : canManageOrders
      ? orders
      : orders.filter(
          (order) => order.email.trim().toLowerCase() === normalizedUserEmail
        );

  // Order inline editing state
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editOrderAddress, setEditOrderAddress] = useState("");
  const [editOrderNotes, setEditOrderNotes] = useState("");
  const [editOrderStatus, setEditOrderStatus] =
    useState<OrderStatus>("Pending");
  const [editOrderPaymentStatus, setEditOrderPaymentStatus] =
    useState<PaymentStatus>("Unpaid (COD)");
  const [invoiceOrder, setInvoiceOrder] = useState<StoreOrder | null>(null);

  // New custom art request state
  const [reqTitle, setReqTitle] = useState("");
  const [reqCategory, setReqCategory] = useState("Custom Commission");
  const [reqDetails, setReqDetails] = useState("");
  const [reqError, setReqError] = useState("");

  // Custom art request inline editing state
  const [editingReqId, setEditingReqId] = useState<number | null>(null);
  const [editReqTitle, setEditReqTitle] = useState("");
  const [editReqCategory, setEditReqCategory] = useState("Custom Commission");
  const [editReqDetails, setEditReqDetails] = useState("");
  const [editReqStatus, setEditReqStatus] =
    useState<RequestStatus>("Requested");

  const startEditOrder = (order: StoreOrder) => {
    if (!canManageOrders) return;
    setEditingOrderId(order.id);
    setEditOrderAddress(order.address);
    setEditOrderNotes(order.notes ?? "");
    setEditOrderStatus(order.status);
    setEditOrderPaymentStatus(inferPaymentStatus(order));
  };

  const saveEditOrder = (orderId: number) => {
    if (!canManageOrders) return;
    const trimmedAddress = editOrderAddress.trim();
    if (!trimmedAddress) return;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              address: trimmedAddress,
              notes: editOrderNotes.trim() || undefined,
              status: editOrderStatus,
              paymentStatus: editOrderPaymentStatus,
            }
          : order
      )
    );
    setEditingOrderId(null);
  };

  const deleteOrder = (orderId: number) => {
    if (!canDeleteOrders) return;
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
    if (editingOrderId === orderId) setEditingOrderId(null);
  };

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = reqTitle.trim();
    if (!trimmedTitle) {
      setReqError("Please enter a title for your custom art request.");
      return;
    }

    const newRequest: CustomArtRequest = {
      id: Date.now(),
      title: trimmedTitle,
      category: reqCategory,
      details: reqDetails.trim(),
      status: "Requested",
      createdAt: new Date().toISOString(),
    };

    setRequests((prev) => [newRequest, ...prev]);
    setReqTitle("");
    setReqDetails("");
    setReqError("");
  };

  const startEditRequest = (req: CustomArtRequest) => {
    setEditingReqId(req.id);
    setEditReqTitle(req.title);
    setEditReqCategory(req.category);
    setEditReqDetails(req.details);
    setEditReqStatus(req.status);
  };

  const saveEditRequest = (reqId: number) => {
    const trimmedTitle = editReqTitle.trim();
    if (!trimmedTitle) return;
    setRequests((prev) =>
      prev.map((req) =>
        req.id === reqId
          ? {
              ...req,
              title: trimmedTitle,
              category: editReqCategory,
              details: editReqDetails.trim(),
              status: editReqStatus,
            }
          : req
      )
    );
    setEditingReqId(null);
  };

  const deleteRequest = (reqId: number) => {
    setRequests((prev) => prev.filter((req) => req.id !== reqId));
    if (editingReqId === reqId) setEditingReqId(null);
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold">
              {canManageOrders
                ? "Orders Management & Custom Art Requests"
                : "My Orders & Custom Art Requests"}
            </h1>
            {userRole && (
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
                  userRole
                )}`}
              >
                {ROLE_LABELS[userRole]}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {canManageOrders
              ? "View all customer orders, update order statuses, and track custom art requests."
              : "Track your store orders and request custom art supplies or commissions."}
          </p>
        </div>
        <Link
          href="/shop"
          className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
        >
          Shop Art Supplies
        </Link>
      </div>

      {/* Section 1: Store Orders */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {canManageOrders
              ? `All Orders (${visibleOrders.length})`
              : `My Orders (${visibleOrders.length})`}
          </h2>
          <Link href="/cart" className="text-sm font-semibold underline">
            Go to Cart &rarr;
          </Link>
        </div>

        {!currentUser ? (
          <div className="rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-neutral-900 p-6 text-center space-y-3">
            <p className="text-gray-700 dark:text-gray-300 font-medium">
              Please log in to view your orders.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="rounded border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                Register
              </Link>
            </div>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="rounded-lg border border-gray-300 dark:border-gray-700 p-6 text-center text-gray-500 dark:text-gray-400">
            {canManageOrders ? (
              "No orders placed yet."
            ) : (
              <>
                No orders found for <strong>{currentUser.email}</strong> yet.
                Add items from the{" "}
                <Link href="/shop" className="underline font-semibold">
                  Shop Catalog
                </Link>{" "}
                and check out on{" "}
                <Link href="/cart" className="underline font-semibold">
                  Cart
                </Link>
                .
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order) => {
              const isEditing = canManageOrders && editingOrderId === order.id;
              const paymentStatus = inferPaymentStatus(order);
              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-lg font-mono">
                          {order.orderNumber}
                        </h3>
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getOrderBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {order.customerName} ({order.email})
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        {order.phone && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-950 px-2 py-0.5 text-gray-700 dark:text-gray-300">
                            <span className="font-semibold">Phone:</span>{" "}
                            <span className="font-mono">{order.phone}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#F472B6]/40 bg-pink-50 dark:bg-pink-950/30 px-2 py-0.5 text-[#BE185D] dark:text-[#F9A8D4] font-medium">
                          {order.paymentMethod}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${getPaymentStatusBadgeClass(
                            paymentStatus
                          )}`}
                        >
                          {paymentStatus}
                        </span>
                        {order.cardLast4 && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-950 px-2 py-0.5 text-gray-700 dark:text-gray-300 font-mono">
                            &bull;&bull;&bull;&bull; {order.cardLast4}
                          </span>
                        )}
                        {order.senderMobile && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-950 px-2 py-0.5 text-gray-700 dark:text-gray-300">
                            <span className="font-semibold">Sender:</span>{" "}
                            <span className="font-mono">
                              {order.senderMobile}
                            </span>
                          </span>
                        )}
                        {order.transactionId && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#F472B6]/45 bg-pink-100/70 dark:bg-pink-950/45 px-2 py-0.5 text-[#BE185D] dark:text-[#F9A8D4]">
                            <span className="font-semibold">TrxID:</span>{" "}
                            <span className="font-mono font-bold">
                              {order.transactionId}
                            </span>
                          </span>
                        )}
                        {order.promoCode && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40 px-2 py-0.5 text-green-700 dark:text-green-300 font-semibold">
                            Promo: {order.promoCode}
                            {order.discount && order.discount > 0
                              ? ` (-${formatBDT(order.discount)})`
                              : ""}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold">
                        {formatBDT(order.total)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {(() => {
                          const d = new Date(order.createdAt);
                          return Number.isNaN(d.getTime())
                            ? order.createdAt
                            : d.toLocaleDateString();
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* Ordered Items */}
                  <ul className="rounded bg-gray-50 dark:bg-neutral-950 border border-gray-200 dark:border-gray-800 p-3 text-sm space-y-1">
                    {order.items.map((item) => (
                      <li
                        key={getCartItemKey(item)}
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>
                            {item.name} &times; {item.quantity}
                          </span>
                          {item.framing && (
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                item.framing === "Framed"
                                  ? "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border-amber-300 dark:border-amber-800"
                                  : "bg-stone-100 text-stone-700 dark:bg-neutral-800 dark:text-stone-300 border-stone-300 dark:border-neutral-700"
                              }`}
                            >
                              {item.framing}
                            </span>
                          )}
                        </span>
                        <span className="font-medium">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {isEditing ? (
                    <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Order Status
                          </label>
                          <select
                            value={editOrderStatus}
                            onChange={(e) =>
                              setEditOrderStatus(e.target.value as OrderStatus)
                            }
                            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Payment Status
                          </label>
                          <select
                            value={editOrderPaymentStatus}
                            onChange={(e) =>
                              setEditOrderPaymentStatus(
                                e.target.value as PaymentStatus
                              )
                            }
                            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                          >
                            {PAYMENT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Notes
                          </label>
                          <input
                            type="text"
                            value={editOrderNotes}
                            onChange={(e) => setEditOrderNotes(e.target.value)}
                            placeholder="Delivery notes..."
                            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Shipping Address
                        </label>
                        <input
                          type="text"
                          value={editOrderAddress}
                          onChange={(e) => setEditOrderAddress(e.target.value)}
                          className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditOrder(order.id)}
                          className="bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 rounded text-sm font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingOrderId(null)}
                          className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded text-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm pt-1">
                      <div className="text-gray-600 dark:text-gray-400">
                        <span>Ship to: {order.address}</span>
                        {order.notes && (
                          <span className="ml-2 italic">
                            ({order.notes})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="rounded border border-[#F472B6]/60 px-3 py-1 text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:bg-pink-50 dark:hover:bg-pink-950/30 cursor-pointer"
                        >
                          Invoice
                        </button>
                        {canManageOrders && (
                          <button
                            type="button"
                            onClick={() => startEditOrder(order)}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 cursor-pointer"
                          >
                            Edit Status
                          </button>
                        )}
                        {canDeleteOrders && (
                          <button
                            type="button"
                            onClick={() => deleteOrder(order.id)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Custom Art Requests */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">
          Custom Art Requests ({requests.length})
        </h2>

        <form
          onSubmit={handleAddRequest}
          className="bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-4 rounded-lg grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <input
            type="text"
            placeholder="Request title (e.g. Custom 36×48 Linen Canvas)"
            value={reqTitle}
            onChange={(e) => {
              setReqTitle(e.target.value);
              if (reqError) setReqError("");
            }}
            aria-label="Request title"
            className="md:col-span-5 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
          <select
            value={reqCategory}
            onChange={(e) => setReqCategory(e.target.value)}
            aria-label="Request category"
            className="md:col-span-3 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          >
            {REQUEST_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Details / Size / Color notes"
            value={reqDetails}
            onChange={(e) => setReqDetails(e.target.value)}
            aria-label="Request details"
            className="md:col-span-2 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
          <button
            type="submit"
            className="md:col-span-2 bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
          >
            Add Request
          </button>
        </form>

        {reqError && (
          <p className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 rounded">
            {reqError}
          </p>
        )}

        {requests.length === 0 ? (
          <div className="rounded-lg border border-gray-300 dark:border-gray-700 p-6 text-center text-gray-500 dark:text-gray-400">
            No custom art requests yet. Submit one above for custom canvas
            sizes, bulk paint orders, or commissions!
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => {
              const isEditing = editingReqId === req.id;
              return (
                <article
                  key={req.id}
                  className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-4 space-y-3"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={editReqTitle}
                          onChange={(e) => setEditReqTitle(e.target.value)}
                          className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                        />
                        <select
                          value={editReqCategory}
                          onChange={(e) => setEditReqCategory(e.target.value)}
                          className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                        >
                          {REQUEST_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editReqStatus}
                          onChange={(e) =>
                            setEditReqStatus(e.target.value as RequestStatus)
                          }
                          className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                        >
                          {REQUEST_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={editReqDetails}
                        onChange={(e) => setEditReqDetails(e.target.value)}
                        placeholder="Details..."
                        className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditRequest(req.id)}
                          className="bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 rounded text-sm font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingReqId(null)}
                          className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded text-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base">{req.title}</h3>
                          <span className="rounded bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                            {req.category}
                          </span>
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRequestBadgeClass(
                              req.status
                            )}`}
                          >
                            {req.status}
                          </span>
                        </div>
                        {req.details && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {req.details}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditRequest(req)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRequest(req.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {invoiceOrder && (
        <OrderConfirmationModal
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
