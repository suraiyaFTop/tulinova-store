const TRUST_ITEMS = [
  {
    title: "Cash on Delivery Available",
    description: "Pay comfortably at your doorstep nationwide.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 12h.01M18 12h.01" />
      </svg>
    ),
  },
  {
    title: "Secure Packaging",
    description: "Corner-protected shipping for canvases & supplies.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
      </svg>
    ),
  },
  {
    title: "Authentic Art Supplies",
    description: "Curated studio-grade pigments, brushes & canvases.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

export default function TrustBadges() {
  return (
    <section
      aria-label="Store guarantees"
      className="mt-10 border-t border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-neutral-900/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {TRUST_ITEMS.map((item) => (
          <div
            key={item.title}
            className="flex items-center justify-start sm:justify-center gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-pink-50 dark:bg-pink-950/30 text-[#DB2777] dark:text-[#F472B6]">
              {item.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-snug">
                {item.title}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-snug">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
