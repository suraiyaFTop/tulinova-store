"use client";

import { useState } from "react";

function PlaceholderIcon({ category }: { category: string }) {
  const lower = category.toLowerCase();

  if (lower.includes("paint") || lower.includes("acrylic")) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-14 h-14 text-white/90 drop-shadow-sm"
      >
        <path
          d="M32 8C18.745 8 8 18.745 8 32s10.745 24 24 24c3.866 0 6-2.462 6-5.5 0-1.564-.583-2.99-1.535-4.072-.892-1.013-.188-2.678 1.16-2.678H43c7.18 0 13-5.82 13-13C56 18.18 45.255 8 32 8Z"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="28" r="3" fill="currentColor" />
        <circle cx="28" cy="19" r="3" fill="currentColor" />
        <circle cx="40" cy="20" r="3" fill="currentColor" />
        <circle cx="45" cy="30" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (lower.includes("canvas") || lower.includes("sketch")) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-14 h-14 text-white/90 drop-shadow-sm"
      >
        <rect
          x="10"
          y="12"
          width="44"
          height="40"
          rx="4"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M16 42l10-12 8 9 7-8 7 11"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="23" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (lower.includes("brush") || lower.includes("knife")) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-14 h-14 text-white/90 drop-shadow-sm"
      >
        <path
          d="M49 11L25 35"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M25 35c-4-1-9 1-11 6-1.5 3.7-2.5 7-6 9 4.5 1 11.5 1.5 16-3 3.5-3.5 3-9 1-12Z"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M36 24l4 4"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (lower.includes("easel")) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-14 h-14 text-white/90 drop-shadow-sm"
      >
        <rect
          x="16"
          y="14"
          width="32"
          height="24"
          rx="2"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M32 8v6M12 38h40M23 38l-6 18M41 38l6 18M32 38v14"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="w-14 h-14 text-white/90 drop-shadow-sm"
    >
      <path
        d="M14 44L44 14l6 6-30 30H14v-6Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 20l6 6M14 54h36"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ProductImage({
  src,
  fallbackSrc,
  alt,
  category = "Art Supplies",
  accentClass = "bg-rose-500",
  className = "",
  imgClassName = "",
  fit = "cover",
  loading = "lazy",
  children,
}: {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  category?: string;
  accentClass?: string;
  className?: string;
  imgClassName?: string;
  fit?: "cover" | "contain";
  loading?: "eager" | "lazy";
  children?: React.ReactNode;
}) {
  const [failedSrcs, setFailedSrcs] = useState<string[]>([]);
  const activeSrc =
    src && !failedSrcs.includes(src)
      ? src
      : fallbackSrc && !failedSrcs.includes(fallbackSrc)
        ? fallbackSrc
        : null;
  const showImage = Boolean(activeSrc);

  return (
    <div
      className={`relative overflow-hidden ${
        showImage
          ? fit === "contain"
            ? "bg-[#faf7f2] dark:bg-neutral-900"
            : "bg-[#f8f3ef] dark:bg-neutral-800"
          : accentClass
      } ${className}`}
    >
      {showImage && activeSrc ? (
        <img
          src={activeSrc}
          alt={alt}
          loading={loading}
          onError={() =>
            setFailedSrcs((prev) =>
              prev.includes(activeSrc) ? prev : [...prev, activeSrc]
            )
          }
          className={`${
            fit === "contain"
              ? "max-w-full h-auto object-contain mx-auto block"
              : "w-full h-full object-cover"
          } ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/10 via-transparent to-black/25 text-white p-4 text-center">
          <PlaceholderIcon category={category} />
          <span className="text-xs font-medium text-white/90 line-clamp-2 max-w-[14rem]">
            {alt}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
