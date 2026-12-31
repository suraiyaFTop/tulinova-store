"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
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
  SUPPORT_APPLICATIONS_STORAGE_KEY,
  SessionUser,
  StoreOrder,
  SupportApplication,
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
const EMPTY_SUPPORT_APPLICATIONS: SupportApplication[] = [];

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

interface TimelineStep {
  key: string;
  label: string;
  subtitle: string;
  icon: ReactNode;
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

function getSupportStatusBadgeClass(status: string): string {
  switch (status) {
    case "Approved":
    case "Completed":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800";
    case "Under Review":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "Declined":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
  }
}

function formatOrderDate(createdAt: string): string {
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return createdAt;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatOrderDateTime(createdAt: string): string {
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return createdAt;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    // Skip Friday (5) and Saturday (6) weekend in Bangladesh
    if (day !== 5 && day !== 6) {
      added += 1;
    }
  }
  return result;
}

function getDeliveryEstimate(order: Pick<StoreOrder, "createdAt" | "address" | "status">): {
  windowLabel: string;
  shortLabel: string;
  regionLabel: string;
} {
  const isDhaka = (order.address ?? "").toLowerCase().includes("dhaka");
  const minDays = isDhaka ? 2 : 4;
  const maxDays = isDhaka ? 3 : 6;
  const regionLabel = isDhaka
    ? "Inside Dhaka (2–3 business days)"
    : "Outside Dhaka (4–6 business days)";

  if (order.status === "Delivered") {
    return {
      windowLabel: "Delivered",
      shortLabel: "Completed",
      regionLabel: isDhaka ? "Delivered in Dhaka" : "Delivered nationwide",
    };
  }

  const parsed = new Date(order.createdAt);
  if (Number.isNaN(parsed.getTime())) {
    return {
      windowLabel: `${minDays}–${maxDays} business days`,
      shortLabel: `${minDays}–${maxDays} days`,
      regionLabel,
    };
  }

  const minDate = addBusinessDays(parsed, minDays);
  const maxDate = addBusinessDays(parsed, maxDays);
  const sameYear = minDate.getFullYear() === maxDate.getFullYear();

  const minStr = minDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const maxStr = maxDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const shortMax = maxDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return {
    windowLabel: `${minStr} – ${maxStr}`,
    shortLabel: `Est. ${shortMax}`,
    regionLabel,
  };
}

function getTimelineProgress(
  order: StoreOrder,
  paymentStatus: PaymentStatus
): {
  activeIndex: number;
  isDelivered: boolean;
  steps: TimelineStep[];
} {
  const isPaid = paymentStatus === "Paid" || paymentStatus === "Paid (Demo)";
  const isDelivered = order.status === "Delivered";

  let activeIndex: number;
  switch (order.status) {
    case "Delivered":
      activeIndex = 4;
      break;
    case "Shipped":
      activeIndex = 3;
      break;
    case "Processing":
      activeIndex = 2;
      break;
    case "Pending":
    default:
      activeIndex = isPaid ? 2 : 1;
      break;
  }

  const paymentSubtitle = isPaid
    ? paymentStatus
    : paymentStatus === "Unpaid (COD)"
      ? order.status === "Pending"
        ? "Pay on delivery"
        : "COD confirmed"
      : order.status === "Pending"
        ? "Awaiting check"
        : "Verified";

  const estimate = getDeliveryEstimate(order);

  const steps: TimelineStep[] = [
    {
      key: "placed",
      label: "Order Placed",
      subtitle: formatOrderDate(order.createdAt),
      icon: (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      key: "payment",
      label: "Payment Verified",
      subtitle: paymentSubtitle,
      icon: (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      key: "packing",
      label: "Packing",
      subtitle:
        activeIndex > 2
          ? "Packed"
          : activeIndex === 2
            ? "Preparing items"
            : "Upcoming",
      icon: (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="m7.5 4.27 9 5.15" />
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      ),
    },
    {
      key: "delivery",
      label: "Out for Delivery",
      subtitle:
        activeIndex > 3
          ? "Dispatched"
          : activeIndex === 3
            ? "On the way"
            : "Upcoming",
      icon: (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
          <circle cx="17" cy="18" r="2" />
          <circle cx="7" cy="18" r="2" />
        </svg>
      ),
    },
    {
      key: "delivered",
      label: "Delivered",
      subtitle: isDelivered ? "Completed" : estimate.shortLabel,
      icon: (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
  ];

  return { activeIndex, isDelivered, steps };
}

function matchesOrderLookup(order: StoreOrder, rawQuery: string): boolean {
  const query = rawQuery.trim();
  if (!query) return true;

  const qLower = query.toLowerCase();
  const qCompact = qLower.replace(/[\s-]/g, "");
  const qDigits = query.replace(/\D/g, "");

  const orderNumLower = order.orderNumber.toLowerCase();
  const orderNumCompact = orderNumLower.replace(/[\s-]/g, "");

  if (orderNumLower.includes(qLower) || orderNumCompact.includes(qCompact)) {
    return true;
  }

  if (qCompact.length >= 3 && String(order.id).includes(qCompact)) {
    return true;
  }

  if (qDigits.length >= 3) {
    const phoneDigits = (order.phone ?? "").replace(/\D/g, "");
    const senderDigits = (order.senderMobile ?? "").replace(/\D/g, "");
    if (
      (phoneDigits && phoneDigits.includes(qDigits)) ||
      (senderDigits && senderDigits.includes(qDigits))
    ) {
      return true;
    }
  }

  return false;
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4"
    >
      <path
        fillRule="evenodd"
        d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function OrderStatusTimeline({
  order,
  paymentStatus,
}: {
  order: StoreOrder;
  paymentStatus: PaymentStatus;
}) {
  const { activeIndex, isDelivered, steps } = getTimelineProgress(
    order,
    paymentStatus
  );
  const progressPercent = (activeIndex / (steps.length - 1)) * 100;

  return (
    <div className="rounded-xl border border-[#F472B6]/25 dark:border-[#EC4899]/25 bg-pink-50/40 dark:bg-neutral-950/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#BE185D] dark:text-[#F472B6]">
          Order Progress
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isDelivered
                ? "bg-emerald-500"
                : "bg-[#EC4899] animate-pulse"
            }`}
          />
          {isDelivered
            ? "Delivered"
            : `Current step: ${steps[activeIndex].label}`}
        </span>
      </div>

      {/* Desktop / Tablet horizontal timeline */}
      <div className="hidden sm:block relative">
        <div
          aria-hidden="true"
          className="absolute top-[18px] left-[10%] right-[10%] h-1 rounded-full bg-gray-200 dark:bg-neutral-800"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#F472B6] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ol
          aria-label="Order tracking timeline"
          className="relative grid grid-cols-5 gap-2"
        >
          {steps.map((step, index) => {
            const isCompleted = isDelivered || index < activeIndex;
            const isActive = !isDelivered && index === activeIndex;

            return (
              <li
                key={step.key}
                aria-current={isActive ? "step" : undefined}
                className="flex flex-col items-center text-center"
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-all ${
                    isCompleted
                      ? "bg-[#EC4899] text-white shadow-sm shadow-pink-500/25"
                      : isActive
                        ? "bg-white dark:bg-neutral-900 border-2 border-[#EC4899] text-[#DB2777] dark:text-[#F472B6] ring-4 ring-pink-100 dark:ring-pink-950/70"
                        : "bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {isCompleted ? <CheckIcon /> : step.icon}
                </span>

                <span
                  className={`mt-2.5 text-xs font-bold leading-tight ${
                    isCompleted || isActive
                      ? "text-gray-900 dark:text-white"
                      : "text-gray-400 dark:text-gray-500"
                  } ${isActive ? "text-[#BE185D] dark:text-[#F9A8D4]" : ""}`}
                >
                  {step.label}
                </span>
                <span
                  className={`mt-0.5 text-[11px] leading-tight ${
                    isCompleted || isActive
                      ? "text-gray-600 dark:text-gray-400"
                      : "text-gray-400 dark:text-gray-600"
                  }`}
                >
                  {step.subtitle}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile vertical timeline */}
      <ol aria-label="Order tracking timeline" className="sm:hidden space-y-0">
        {steps.map((step, index) => {
          const isCompleted = isDelivered || index < activeIndex;
          const isActive = !isDelivered && index === activeIndex;
          const isLast = index === steps.length - 1;
          const connectorFilled = isDelivered || index < activeIndex;

          return (
            <li
              key={step.key}
              aria-current={isActive ? "step" : undefined}
              className="relative flex items-start gap-3 pb-4 last:pb-0"
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-8 left-[15px] bottom-0 w-0.5 ${
                    connectorFilled
                      ? "bg-[#EC4899]"
                      : "bg-gray-200 dark:bg-neutral-800"
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isCompleted
                    ? "bg-[#EC4899] text-white shadow-sm shadow-pink-500/25"
                    : isActive
                      ? "bg-white dark:bg-neutral-900 border-2 border-[#EC4899] text-[#DB2777] dark:text-[#F472B6] ring-4 ring-pink-100 dark:ring-pink-950/70"
                      : "bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 text-gray-400 dark:text-gray-500"
                }`}
              >
                {isCompleted ? <CheckIcon /> : step.icon}
              </span>

              <div className="pt-0.5 min-w-0">
                <p
                  className={`text-sm font-bold leading-tight ${
                    isActive
                      ? "text-[#BE185D] dark:text-[#F9A8D4]"
                      : isCompleted
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {step.label}
                  {isActive && (
                    <span className="ml-2 inline-block rounded-full bg-pink-100 dark:bg-pink-950/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#BE185D] dark:text-[#F9A8D4]">
                      Active
                    </span>
                  )}
                </p>
                <p
                  className={`mt-0.5 text-xs ${
                    isCompleted || isActive
                      ? "text-gray-600 dark:text-gray-400"
                      : "text-gray-400 dark:text-gray-600"
                  }`}
                >
                  {step.subtitle}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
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
  const [supportApplications] = useLocalStorageState<SupportApplication[]>(
    SUPPORT_APPLICATIONS_STORAGE_KEY,
    EMPTY_SUPPORT_APPLICATIONS
  );
  const [currentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );

  // Order lookup / search state
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedSearch = searchQuery.trim();
  const isSearching = trimmedSearch.length > 0;

  const userRole = currentUser ? normalizeUserRole(currentUser.role) : null;
  const canManageOrders =
    userRole === "admin" || userRole === "inventory_manager";
  const canDeleteOrders = userRole === "admin";
  const normalizedUserEmail = currentUser?.email.trim().toLowerCase() ?? "";

  const accountOrders = !currentUser
    ? EMPTY_ORDERS
    : canManageOrders
      ? orders
      : orders.filter(
          (order) => order.email.trim().toLowerCase() === normalizedUserEmail
        );

  const visibleOrders = isSearching
    ? orders.filter((order) => matchesOrderLookup(order, trimmedSearch))
    : accountOrders;

  const sortedSupportApplications = [...supportApplications].sort((a, b) => {
    const timeA = Date.parse(a.submittedAt);
    const timeB = Date.parse(b.submittedAt);
    if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
    if (Number.isNaN(timeA)) return 1;
    if (Number.isNaN(timeB)) return -1;
    return timeB - timeA;
  });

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

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery((prev) => prev.trim());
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
                : "Order Tracking & Custom Art Requests"}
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
              ? "Search and manage all customer orders, update fulfillment steps, and track custom art requests."
              : "Track any TuliNova order by Order ID or phone number, and submit custom art requests."}
          </p>
        </div>
        <Link
          href="/shop"
          className="rounded bg-black dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
        >
          Shop Art Supplies
        </Link>
      </div>

      {/* Section 1: Track Your Order Search / Lookup Bar */}
      <section className="rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-gradient-to-br from-pink-50 via-white to-rose-50/60 dark:from-neutral-900 dark:via-neutral-900 dark:to-pink-950/25 p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EC4899] text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              Track Your Order
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Enter your <strong>Order ID</strong> (e.g.{" "}
              <span className="font-mono font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                TN-1001
              </span>
              ) or <strong>Phone Number</strong> (e.g.{" "}
              <span className="font-mono font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                017XX-XXXXXX
              </span>
              ) to see live delivery progress.
            </p>
          </div>
          {isSearching && (
            <span className="inline-flex items-center rounded-full border border-[#F472B6]/45 bg-white dark:bg-neutral-950 px-3 py-1 text-xs font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
              {visibleOrders.length}{" "}
              {visibleOrders.length === 1 ? "match" : "matches"} found
            </span>
          )}
        </div>

        <form
          onSubmit={handleTrackSubmit}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID (e.g. TN-1002) or Phone Number..."
              aria-label="Track your order by Order ID or phone number"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-4 py-2.5 pr-10 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#EC4899]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-neutral-800 dark:hover:text-gray-200 cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 sm:flex-none rounded-xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            >
              Track Order
            </button>
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Section 2: Store Orders */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold">
            {isSearching
              ? `Search Results (${visibleOrders.length})`
              : canManageOrders
                ? `All Orders (${visibleOrders.length})`
                : `My Orders (${visibleOrders.length})`}
          </h2>
          <Link href="/cart" className="text-sm font-semibold underline">
            Go to Cart &rarr;
          </Link>
        </div>

        {!currentUser && !isSearching ? (
          <div className="rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-neutral-900 p-6 text-center space-y-3">
            <p className="text-gray-700 dark:text-gray-300 font-medium">
              Use the <strong>Track Your Order</strong> bar above to look up an
              order instantly, or log in to view all orders linked to your
              account.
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
          <div className="rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-neutral-900/60 p-6 text-center text-gray-500 dark:text-gray-400 space-y-3">
            {isSearching ? (
              <>
                <p>
                  No orders matched{" "}
                  <strong className="text-gray-900 dark:text-white font-mono">
                    &ldquo;{trimmedSearch}&rdquo;
                  </strong>
                  . Check the Order ID (e.g.{" "}
                  <span className="font-mono">TN-1001</span>) or enter at least
                  3 digits of the phone number used at checkout.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="rounded-lg border border-[#F472B6]/60 px-4 py-1.5 text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:bg-pink-50 dark:hover:bg-pink-950/30 cursor-pointer"
                >
                  Clear Search
                </button>
              </>
            ) : canManageOrders ? (
              "No orders placed yet."
            ) : (
              <>
                No orders found for <strong>{currentUser?.email}</strong> yet.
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
          <div className="space-y-5">
            {visibleOrders.map((order) => {
              const isEditing = canManageOrders && editingOrderId === order.id;
              const paymentStatus = inferPaymentStatus(order);
              const estimate = getDeliveryEstimate(order);

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm space-y-5"
                >
                  {/* Header: Order Number, Status, Customer, Total */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-lg font-mono text-gray-900 dark:text-white">
                          {order.orderNumber}
                        </h3>
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getOrderBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusBadgeClass(
                            paymentStatus
                          )}`}
                        >
                          {paymentStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {order.customerName} ({order.email})
                        {order.phone && (
                          <span className="ml-2 font-mono text-xs text-gray-500 dark:text-gray-400">
                            &bull; {order.phone}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Order Total
                      </p>
                      <p className="text-xl font-extrabold text-[#DB2777] dark:text-[#F472B6]">
                        {formatBDT(order.total)}
                      </p>
                    </div>
                  </div>

                  {/* Visual 5-Step Status Timeline */}
                  <OrderStatusTimeline
                    order={order}
                    paymentStatus={paymentStatus}
                  />

                  {/* Order Details & Delivery Estimate Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-3 space-y-1">
                      <p className="font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Order Date
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatOrderDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-3 space-y-1">
                      <p className="font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Payment
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                        {order.paymentMethod}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getPaymentStatusBadgeClass(
                            paymentStatus
                          )}`}
                        >
                          {paymentStatus}
                        </span>
                        {order.cardLast4 && (
                          <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400">
                            &bull;&bull;&bull;&bull; {order.cardLast4}
                          </span>
                        )}
                        {order.senderMobile && (
                          <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400">
                            From: {order.senderMobile}
                          </span>
                        )}
                      </div>
                    </div>

                    {order.transactionId && (
                      <div className="rounded-xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-pink-50/70 dark:bg-pink-950/25 p-3 space-y-1">
                        <p className="font-bold uppercase tracking-wider text-[#BE185D] dark:text-[#F472B6]">
                          Transaction ID
                        </p>
                        <p className="text-sm font-mono font-bold text-[#9D174D] dark:text-[#F9A8D4] break-all">
                          {order.transactionId}
                        </p>
                        <p className="text-[11px] text-[#BE185D]/80 dark:text-[#F9A8D4]/75">
                          Reference code
                        </p>
                      </div>
                    )}

                    <div
                      className={`rounded-xl border p-3 space-y-1 ${
                        order.status === "Delivered"
                          ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25"
                          : "border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-pink-50/50 dark:bg-pink-950/20"
                      } ${!order.transactionId ? "lg:col-span-2" : ""}`}
                    >
                      <p
                        className={`font-bold uppercase tracking-wider ${
                          order.status === "Delivered"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-[#BE185D] dark:text-[#F472B6]"
                        }`}
                      >
                        {order.status === "Delivered"
                          ? "Delivery Status"
                          : "Estimated Delivery"}
                      </p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        {estimate.windowLabel}
                      </p>
                      <p className="text-[11px] text-gray-600 dark:text-gray-400">
                        {estimate.regionLabel}
                      </p>
                    </div>
                  </div>

                  {/* Promo Badge & Download / Print Invoice Action */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {order.promoCode && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40 px-2.5 py-1.5 text-xs text-green-700 dark:text-green-300 font-semibold">
                        Promo Applied: {order.promoCode}
                        {order.discount && order.discount > 0
                          ? ` (-${formatBDT(order.discount)})`
                          : ""}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#F472B6]/60 bg-pink-50/60 dark:bg-pink-950/25 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:bg-pink-100 dark:hover:bg-pink-950/45 cursor-pointer transition-colors"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0"
                      >
                        <path d="M6 9V2h12v7" />
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                        <rect x="6" y="14" width="12" height="8" />
                      </svg>
                      Download / Print Invoice
                    </button>
                  </div>

                  {/* Ordered Items */}
                  <ul className="rounded-xl bg-gray-50 dark:bg-neutral-950 border border-gray-200 dark:border-gray-800 p-3.5 text-sm space-y-1.5">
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
                              {item.frameStyle || item.framing}
                            </span>
                          )}
                          {item.kitDetails && (
                            <span className="inline-block rounded-full border border-[#F472B6]/40 bg-pink-50 dark:bg-pink-950/40 px-2 py-0.5 text-[11px] font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                              {item.kitDetails.boxStyle}
                            </span>
                          )}
                        </span>
                        <span className="font-medium">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                        {item.kitDetails && (
                          <div className="w-full text-xs text-gray-500 dark:text-gray-400 pl-2 border-l-2 border-[#F472B6]/40 space-y-0.5">
                            <p>{item.kitDetails.items.join(" • ")}</p>
                            {item.kitDetails.giftNote && (
                              <p className="italic text-[#BE185D] dark:text-[#F9A8D4]">
                                Gift note: &ldquo;{item.kitDetails.giftNote}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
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
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          Ship to:
                        </span>{" "}
                        {order.address}
                        {order.notes && (
                          <span className="ml-2 italic">
                            ({order.notes})
                          </span>
                        )}
                      </div>
                      {(canManageOrders || canDeleteOrders) && (
                        <div className="flex flex-wrap items-center gap-2">
                          {canManageOrders && (
                            <button
                              type="button"
                              onClick={() => startEditOrder(order)}
                              className="bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 cursor-pointer"
                            >
                              Edit Status
                            </button>
                          )}
                          {canDeleteOrders && (
                            <button
                              type="button"
                              onClick={() => deleteOrder(order.id)}
                              className="bg-red-600 text-white px-3.5 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700 cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Custom Art Requests */}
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

      {/* Section 4: Community Support Applications */}
      <section
        aria-labelledby="support-applications-heading"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="support-applications-heading"
              className="text-2xl font-bold"
            >
              Community Support Applications ({sortedSupportApplications.length})
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Submitted student, inclusive art care, and orphanage support
              requests saved in localStorage.
            </p>
          </div>
          <Link
            href="/community-support#apply"
            className="rounded-lg border border-[#F472B6]/50 px-3.5 py-2 text-xs font-semibold text-[#DB2777] dark:text-[#F472B6] hover:bg-pink-50 dark:hover:bg-pink-950/30 transition-colors"
          >
            New Support Application &rarr;
          </Link>
        </div>

        {sortedSupportApplications.length === 0 ? (
          <div className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 p-8 text-center space-y-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No community support applications yet. Applications submitted on
              the Community Support page will appear here.
            </p>
            <Link
              href="/community-support#apply"
              className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              Go to Community Support
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedSupportApplications.map((app, index) => {
              const statusLabel = app.status ?? "Pending Review";
              return (
                <article
                  key={`${app.referenceId}-${index}`}
                  className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 space-y-4 hover:border-[#F472B6]/45 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#DB2777] dark:text-[#F472B6]">
                          {app.referenceId}
                        </span>
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getSupportStatusBadgeClass(
                            statusLabel
                          )}`}
                        >
                          {statusLabel}
                        </span>
                        {app.programLabel && (
                          <span className="inline-block rounded-full border border-[#F472B6]/35 bg-pink-50 dark:bg-pink-950/35 px-2.5 py-0.5 text-xs font-medium text-[#BE185D] dark:text-[#F9A8D4]">
                            {app.programLabel}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {app.applicantName}
                      </h3>
                    </div>

                    <div className="text-left sm:text-right text-xs text-gray-500 dark:text-gray-400">
                      <p className="font-semibold uppercase tracking-wide">
                        Submitted
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                        {formatOrderDate(app.submittedAt)}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-neutral-950/60 p-3.5 text-sm">
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Email
                      </dt>
                      <dd className="mt-0.5 font-medium text-gray-900 dark:text-gray-100 break-words">
                        {app.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Phone
                      </dt>
                      <dd className="mt-0.5 font-medium font-mono text-gray-900 dark:text-gray-100">
                        {app.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Institution / Organization
                      </dt>
                      <dd className="mt-0.5 font-medium text-gray-900 dark:text-gray-100">
                        {app.organization}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Requested Kit
                      </dt>
                      <dd className="mt-0.5 font-medium text-gray-900 dark:text-gray-100">
                        {app.kitType}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Quantity
                      </dt>
                      <dd className="mt-0.5 font-medium text-gray-900 dark:text-gray-100">
                        {app.quantity} {app.quantity === 1 ? "kit" : "kits"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Submission Date
                      </dt>
                      <dd className="mt-0.5 font-medium text-gray-900 dark:text-gray-100">
                        {formatOrderDateTime(app.submittedAt)}
                      </dd>
                    </div>
                  </dl>

                  {(app.verificationId || app.notes || app.attachmentName) && (
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
                      {app.verificationId && (
                        <p>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">
                            Verification ID:
                          </span>{" "}
                          {app.verificationId}
                        </p>
                      )}
                      {app.attachmentName && (
                        <p>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">
                            Document:
                          </span>{" "}
                          {app.attachmentName}
                        </p>
                      )}
                      {app.notes && (
                        <p className="w-full italic">
                          <span className="not-italic font-semibold text-gray-700 dark:text-gray-300">
                            Notes:
                          </span>{" "}
                          {app.notes}
                        </p>
                      )}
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
          mode="invoice"
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
