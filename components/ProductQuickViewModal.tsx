"use client";

import { useEffect, useState } from "react";
import FramingSelector from "./FramingSelector";
import MixAndSaveTip from "./MixAndSaveTip";
import ProductImage from "./ProductImage";
import { getProductRatingSummary } from "@/lib/productReviews";
import {
  ArtProduct,
  DEFAULT_FRAME_PRICE,
  FramingOption,
  StockStatus,
  formatBDT,
  getEffectiveUnitPrice,
} from "@/lib/storage";

function StarRating({
  rating,
  sizeClass = "h-4 w-4",
}: {
  rating: number;
  sizeClass?: string;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star - 0.25;
        return (
          <svg
            key={star}
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill={filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.5}
            className={`${sizeClass} ${
              filled
                ? "text-amber-400"
                : "text-gray-300 dark:text-gray-600"
            }`}
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.363-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
          </svg>
        );
      })}
    </div>
  );
}

export default function ProductQuickViewModal({
  product,
  inCartQty,
  getStockBadgeClass,
  onAddToCart,
  onClose,
}: {
  product: ArtProduct;
  inCartQty: number;
  getStockBadgeClass: (status: StockStatus) => string;
  onAddToCart: (
    product: ArtProduct,
    quantity: number,
    framing?: FramingOption
  ) => boolean;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [framing, setFraming] = useState<FramingOption>("Unframed");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const effectiveStatus: StockStatus =
    product.stock <= 0 ? "Out of Stock" : product.stockStatus;
  const isOutOfStock =
    effectiveStatus === "Out of Stock" || product.stock <= 0;
  const maxAddable = isOutOfStock ? 0 : Math.max(0, product.stock - inCartQty);
  const selectedQty =
    maxAddable === 0 ? 0 : Math.min(Math.max(1, quantity), maxAddable);
  const ratingSummary = getProductRatingSummary(product.id);
  const selectedFraming = product.supportsFraming ? framing : undefined;
  const unitPrice = getEffectiveUnitPrice(product, selectedFraming);

  const handleAdd = () => {
    if (isOutOfStock || maxAddable <= 0 || selectedQty <= 0) return;
    const addedImmediately = onAddToCart(product, selectedQty, selectedFraming);
    if (addedImmediately) {
      setJustAdded(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-white dark:bg-neutral-900 shadow-2xl"
      >
        {/* Visual Banner / Product Image Header */}
        <div
          className={`transition-all duration-300 ${
            product.supportsFraming && framing === "Framed"
              ? "p-4 bg-[#e8dfd3] dark:bg-[#2a231d]"
              : ""
          }`}
        >
          <ProductImage
            src={
              product.supportsFraming &&
              framing === "Framed" &&
              product.wallPreviewImage
                ? product.wallPreviewImage
                : product.image
            }
            fallbackSrc={
              product.supportsFraming &&
              framing === "Framed" &&
              product.wallPreviewImage
                ? product.image ?? product.fallbackImage
                : product.fallbackImage
            }
            alt={product.name}
            category={product.category}
            accentClass={product.accentClass}
            className={`w-full aspect-[16/10] transition-all duration-300 ${
              product.supportsFraming && framing === "Framed"
                ? "ring-[10px] ring-[#4a3525] shadow-xl rounded-sm"
                : ""
            }`}
            loading="eager"
          >
            <div className="absolute inset-x-0 top-0 p-4 flex items-start justify-between gap-3 bg-gradient-to-b from-black/45 to-transparent">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-white">
                  {product.category}
                </span>
                <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-900 shadow-xs">
                  {product.badge}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="rounded-full bg-black/55 hover:bg-black/75 text-white h-8 w-8 inline-flex items-center justify-center text-lg font-bold cursor-pointer transition-colors"
              >
                &times;
              </button>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between text-xs text-white font-mono bg-gradient-to-t from-black/55 to-transparent">
              <span>SKU #{product.id}</span>
              <span>
                {product.supportsFraming
                  ? `${framing} Preview`
                  : "TuliNova Studio Selection"}
              </span>
            </div>
          </ProductImage>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Title, Stock, Ratings & Price */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2
                id="quick-view-title"
                className="text-2xl font-bold text-gray-900 dark:text-white leading-snug"
              >
                {product.name}
              </h2>
              <p className="text-2xl font-extrabold text-[#EC4899] dark:text-[#F472B6] shrink-0">
                {formatBDT(unitPrice)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStockBadgeClass(
                  effectiveStatus
                )}`}
              >
                {effectiveStatus} ({product.stock})
              </span>

              <div className="inline-flex items-center gap-1.5 text-sm">
                <StarRating rating={ratingSummary.averageRating} />
                <span className="font-bold text-gray-900 dark:text-gray-100">
                  {ratingSummary.averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  ({ratingSummary.reviewCount} reviews)
                </span>
              </div>

              {inCartQty > 0 && (
                <span className="rounded-full bg-green-100 dark:bg-green-950 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:text-green-300">
                  {inCartQty} in cart
                </span>
              )}
            </div>
          </div>

          {/* Full Product Description */}
          <div className="space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Product Description
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Artwork Specifications (for Paintings / Calligraphy) */}
          {(product.size || product.medium) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {product.size && (
                <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-neutral-950 px-3 py-2">
                  <span className="text-gray-500 dark:text-gray-400">
                    Canvas Size:
                  </span>{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {product.size}
                  </span>
                </div>
              )}
              {product.medium && (
                <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-neutral-950 px-3 py-2">
                  <span className="text-gray-500 dark:text-gray-400">
                    Medium:
                  </span>{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {product.medium}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Framing Option Selector */}
          {product.supportsFraming && (
            <FramingSelector
              basePrice={product.price}
              framePrice={product.framePrice ?? DEFAULT_FRAME_PRICE}
              value={framing}
              onChange={(next) => {
                setFraming(next);
                setJustAdded(false);
              }}
            />
          )}

          {/* Quantity Selector + Add to Cart */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={isOutOfStock || maxAddable === 0 || selectedQty <= 1}
                  onClick={() => {
                    setQuantity((q) => Math.max(1, Math.min(q, maxAddable) - 1));
                    setJustAdded(false);
                  }}
                  className="px-3 py-1.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed rounded-l-lg"
                >
                  -
                </button>
                <span
                  aria-label="Selected quantity"
                  className="px-3.5 py-1.5 text-sm font-bold text-gray-900 dark:text-white min-w-[2.25rem] text-center"
                >
                  {selectedQty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={
                    isOutOfStock || maxAddable === 0 || selectedQty >= maxAddable
                  }
                  onClick={() => {
                    setQuantity((q) =>
                      Math.min(maxAddable, Math.max(1, q) + 1)
                    );
                    setJustAdded(false);
                  }}
                  className="px-3 py-1.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed rounded-r-lg"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isOutOfStock || maxAddable === 0}
              onClick={handleAdd}
              className="rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-opacity"
            >
              {isOutOfStock
                ? "Out of Stock"
                : maxAddable === 0
                  ? "Max Stock in Cart"
                  : justAdded
                    ? `Added ${selectedQty} to Cart!`
                    : `Add ${selectedQty} to Cart — ${formatBDT(unitPrice * selectedQty)}`}
            </button>
          </div>

          {/* Mix & Save Tips */}
          <MixAndSaveTip
            paintColor={product.paintColor}
            mixResultName={product.mixResultName}
          />

          {/* Customer Reviews */}
          <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Customer Reviews
              </h3>
              <span className="text-xs font-medium text-[#EC4899] dark:text-[#F472B6]">
                {ratingSummary.averageRating.toFixed(1)} average &middot;{" "}
                {ratingSummary.reviewCount} verified ratings
              </span>
            </div>

            <div className="space-y-2.5">
              {ratingSummary.reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-neutral-950 p-3 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {review.author}
                      </span>
                      <span className="rounded bg-pink-100 dark:bg-pink-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-[#EC4899] dark:text-[#F472B6]">
                        {review.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating rating={review.rating} sizeClass="h-3.5 w-3.5" />
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
