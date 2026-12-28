"use client";

import Link from "next/link";

export interface CartToastProps {
  message: string;
  onDismiss: () => void;
  title?: string;
}

export default function CartToast({
  message,
  onDismiss,
  title = "Added to cart!",
}: CartToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[80] w-[calc(100vw-2.5rem)] max-w-sm rounded-xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-gray-900/95 dark:bg-neutral-900/95 backdrop-blur-sm text-white px-4 py-3 shadow-xl flex items-start gap-3 transition-all duration-300"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
        >
          <path d="M4.5 10.5 8 14l7.5-8" />
        </svg>
      </span>
      <div className="min-w-0 flex-1 text-sm space-y-0.5">
        <p className="font-semibold leading-tight">{title}</p>
        <p className="text-xs text-gray-300 leading-snug">{message}</p>
        <Link
          href="/cart"
          onClick={onDismiss}
          className="inline-block pt-1 text-xs font-semibold text-[#F9A8D4] hover:text-white underline underline-offset-2 transition-colors"
        >
          View Cart &amp; Checkout &rarr;
        </Link>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 text-gray-400 hover:text-white text-base font-bold leading-none cursor-pointer transition-colors"
      >
        &times;
      </button>
    </div>
  );
}
