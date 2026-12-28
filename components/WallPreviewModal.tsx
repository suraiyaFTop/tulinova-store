"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import ProductImage from "./ProductImage";
import {
  ArtProduct,
  DEFAULT_FRAME_PRICE,
  FramingOption,
  formatBDT,
} from "@/lib/storage";

export type WallColorId = "cream" | "gray" | "sage" | "charcoal";
export type FrameStyleId = "wood" | "black" | "gold" | "frameless";
export type RoomScaleId = "small" | "medium" | "large";

export interface WallPreviewCartConfig {
  framing: FramingOption;
  frameStyle: string;
  canvasSize: string;
  unitPrice: number;
}

const WALL_COLORS: {
  id: WallColorId;
  label: string;
  swatchHex: string;
  wallStyle: string;
  gradientOverlay: string;
  isDark: boolean;
}[] = [
  {
    id: "cream",
    label: "Warm Cream",
    swatchHex: "#EFE6D8",
    wallStyle: "#EFE6D8",
    gradientOverlay:
      "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(255,252,245,0.55), rgba(210,192,168,0.28) 70%, rgba(168,148,124,0.4))",
    isDark: false,
  },
  {
    id: "gray",
    label: "Soft Gray",
    swatchHex: "#D4D8DD",
    wallStyle: "#D4D8DD",
    gradientOverlay:
      "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(248,250,252,0.5), rgba(185,193,202,0.32) 70%, rgba(128,136,148,0.42))",
    isDark: false,
  },
  {
    id: "sage",
    label: "Sage Green",
    swatchHex: "#B5C2B1",
    wallStyle: "#B5C2B1",
    gradientOverlay:
      "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(235,244,232,0.45), rgba(145,162,140,0.28) 70%, rgba(92,110,88,0.42))",
    isDark: false,
  },
  {
    id: "charcoal",
    label: "Deep Charcoal",
    swatchHex: "#2E3238",
    wallStyle: "#2E3238",
    gradientOverlay:
      "radial-gradient(ellipse 75% 58% at 50% 26%, rgba(110,118,130,0.36), rgba(38,41,47,0.45) 70%, rgba(18,20,24,0.75))",
    isDark: true,
  },
];

const FRAME_STYLES: {
  id: FrameStyleId;
  label: string;
  framing: FramingOption;
  extraOverBaseFrame: number;
  outerFrameClass: string;
  outerFrameStyle: React.CSSProperties;
  matClass: string;
  swatchStyle: React.CSSProperties;
}[] = [
  {
    id: "wood",
    label: "Natural Wood",
    framing: "Framed",
    extraOverBaseFrame: 0,
    outerFrameClass: "p-[10px] sm:p-[13px] rounded-[2px]",
    outerFrameStyle: {
      background:
        "linear-gradient(135deg, #c69a6b 0%, #a97c50 28%, #8d633d 65%, #b3885c 100%)",
      boxShadow:
        "0 22px 38px -12px rgba(0,0,0,0.42), 0 8px 14px -6px rgba(0,0,0,0.28), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -1px 2px rgba(45,25,10,0.45)",
    },
    matClass: "p-[9px] sm:p-[12px] bg-[#faf7f2] shadow-inner",
    swatchStyle: {
      background: "linear-gradient(135deg, #c69a6b, #8d633d)",
    },
  },
  {
    id: "black",
    label: "Matte Black",
    framing: "Framed",
    extraOverBaseFrame: 0,
    outerFrameClass: "p-[10px] sm:p-[13px] rounded-[2px]",
    outerFrameStyle: {
      background:
        "linear-gradient(135deg, #2d2d30 0%, #171719 50%, #0d0d0f 100%)",
      boxShadow:
        "0 22px 38px -12px rgba(0,0,0,0.5), 0 8px 14px -6px rgba(0,0,0,0.34), inset 0 1px 1px rgba(255,255,255,0.16), inset 0 -1px 2px rgba(0,0,0,0.65)",
    },
    matClass: "p-[9px] sm:p-[12px] bg-[#f8f8f7] shadow-inner",
    swatchStyle: {
      background: "linear-gradient(135deg, #3a3a3f, #111113)",
    },
  },
  {
    id: "gold",
    label: "Ornate Gold",
    framing: "Framed",
    extraOverBaseFrame: 300,
    outerFrameClass: "p-[11px] sm:p-[15px] rounded-[2px]",
    outerFrameStyle: {
      background:
        "linear-gradient(135deg, #f3da8a 0%, #c99c3c 25%, #8f6720 50%, #e5c365 78%, #9c7224 100%)",
      boxShadow:
        "0 24px 40px -12px rgba(0,0,0,0.48), 0 8px 14px -6px rgba(0,0,0,0.3), inset 0 0 0 2px rgba(255,244,196,0.5), inset 0 0 0 4px rgba(107,74,16,0.55)",
    },
    matClass:
      "p-[9px] sm:p-[12px] bg-[#fbf8f1] ring-1 ring-[#c8a24a]/60 shadow-inner",
    swatchStyle: {
      background:
        "linear-gradient(135deg, #f3da8a 0%, #b8882c 55%, #e7c970 100%)",
    },
  },
  {
    id: "frameless",
    label: "Frameless Canvas",
    framing: "Unframed",
    extraOverBaseFrame: 0,
    outerFrameClass: "p-0 rounded-[2px]",
    outerFrameStyle: {
      boxShadow:
        "6px 14px 28px -8px rgba(0,0,0,0.42), 3px 4px 0px 0px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.12)",
    },
    matClass: "p-0",
    swatchStyle: {
      background:
        "repeating-linear-gradient(45deg, #e5e7eb, #e5e7eb 4px, #f9fafb 4px, #f9fafb 8px)",
    },
  },
];

const FLAT_WALL_PREVIEW_BY_SKU: Record<number, string> = {
  201: "/images/painting-bismillah-flat.jpg",
  202: "/images/painting-surah-fatiha-flat.jpg",
  203: "/images/painting-sunset-river-flat.jpg",
  204: "/images/painting-misty-mountains-flat.jpg",
  205: "/images/painting-cherry-blossom-flat.jpg",
  206: "/images/painting-ayatul-kursi-flat.jpg",
};

const ROOM_SCALES: {
  id: RoomScaleId;
  name: string;
  dimensions: string;
  widthClass: string;
  imgMaxHeightClass: string;
}[] = [
  {
    id: "small",
    name: "Small",
    dimensions: '12"×16"',
    widthClass: "w-[50%] max-w-[230px]",
    imgMaxHeightClass: "max-h-[200px] sm:max-h-[225px]",
  },
  {
    id: "medium",
    name: "Medium",
    dimensions: '16"×20"',
    widthClass: "w-[66%] max-w-[300px]",
    imgMaxHeightClass: "max-h-[250px] sm:max-h-[285px]",
  },
  {
    id: "large",
    name: "Large",
    dimensions: '24"×36"',
    widthClass: "w-[82%] max-w-[380px]",
    imgMaxHeightClass: "max-h-[295px] sm:max-h-[340px]",
  },
];

function getInitialScale(size?: string): RoomScaleId {
  if (!size) return "medium";
  if (size.includes("12") && size.includes("16")) return "small";
  if (size.includes("24") && size.includes("36")) return "large";
  return "medium";
}

export default function WallPreviewModal({
  product,
  inCartQty,
  onAddToCart,
  onClose,
}: {
  product: ArtProduct;
  inCartQty: number;
  onAddToCart: (product: ArtProduct, config: WallPreviewCartConfig) => void;
  onClose: () => void;
}) {
  const [wallColorId, setWallColorId] = useState<WallColorId>("cream");
  const [frameStyleId, setFrameStyleId] = useState<FrameStyleId>("wood");
  const [roomScaleId, setRoomScaleId] = useState<RoomScaleId>(() =>
    getInitialScale(product.size)
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.classList.add("overflow-hidden");
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const wall =
    WALL_COLORS.find((w) => w.id === wallColorId) ?? WALL_COLORS[0];
  const frame =
    FRAME_STYLES.find((f) => f.id === frameStyleId) ?? FRAME_STYLES[0];
  const scale =
    ROOM_SCALES.find((s) => s.id === roomScaleId) ?? ROOM_SCALES[1];

  const baseFrameFee = product.framePrice ?? DEFAULT_FRAME_PRICE;
  const wallPreviewSrc =
    FLAT_WALL_PREVIEW_BY_SKU[product.id] ??
    product.wallPreviewImage ??
    product.image;
  const wallPreviewFallbackSrc =
    wallPreviewSrc !== product.image
      ? product.image ?? product.fallbackImage
      : product.fallbackImage;
  const frameSurcharge =
    frame.framing === "Framed" ? baseFrameFee + frame.extraOverBaseFrame : 0;
  const estimatedPrice = product.price + frameSurcharge;

  const isOutOfStock =
    product.stockStatus === "Out of Stock" || product.stock <= 0;
  const isMaxInCart = !isOutOfStock && inCartQty >= product.stock;

  const handleAdd = () => {
    if (isOutOfStock || isMaxInCart) return;
    onAddToCart(product, {
      framing: frame.framing,
      frameStyle: frame.label,
      canvasSize: scale.dimensions,
      unitPrice: estimatedPrice,
    });
    setJustAdded(true);
  };

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-5"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wall-preview-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-white dark:bg-neutral-900 shadow-2xl"
      >
        {/* Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xs px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 dark:bg-pink-950/60 border border-[#F472B6]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#BE185D] dark:text-[#F472B6]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Preview on Wall
              </span>
              <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                SKU #{product.id}
              </span>
            </div>
            <h2
              id="wall-preview-title"
              className="mt-0.5 text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate"
            >
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wall preview modal"
            className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-700 hover:text-gray-900 dark:hover:text-white text-xl leading-none font-bold cursor-pointer transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Interior Room Wall Mockup */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              className="relative flex-1 min-h-[380px] sm:min-h-[470px] lg:min-h-[540px] flex flex-col items-center justify-between overflow-hidden transition-colors duration-500 select-none"
              style={{ backgroundColor: wall.wallStyle }}
            >
              {/* Soft Gallery Lighting Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{ background: wall.gradientOverlay }}
              />

              {/* Subtle Overhead Wall Spotlight Beam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[78%] h-[65%] opacity-40"
                style={{
                  background:
                    "radial-gradient(ellipse at top, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 72%)",
                }}
              />

              {/* Floating Room Meta Badge */}
              <div className="relative z-10 w-full flex items-center justify-between px-4 pt-3.5 text-[11px] font-semibold">
                <span
                  className={`rounded-full px-2.5 py-1 backdrop-blur-xs border ${
                    wall.isDark
                      ? "bg-white/10 border-white/20 text-white/90"
                      : "bg-white/70 border-black/10 text-gray-800"
                  }`}
                >
                  {wall.label} Wall
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 backdrop-blur-xs border ${
                    wall.isDark
                      ? "bg-white/10 border-white/20 text-white/90"
                      : "bg-white/70 border-black/10 text-gray-800"
                  }`}
                >
                  {scale.name} ({scale.dimensions})
                </span>
              </div>

              {/* Center Artwork on Wall */}
              <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-6 py-4">
                <div
                  className={`flex flex-col items-center transition-all duration-300 ease-out ${scale.widthClass}`}
                >
                  {/* Hanging nail highlight */}
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-1 h-1.5 w-1.5 rounded-full bg-black/20"
                  />

                  <div
                    className={`mx-auto w-fit max-w-full transition-all duration-300 ${frame.outerFrameClass}`}
                    style={frame.outerFrameStyle}
                  >
                    <div
                      className={`transition-all duration-300 ${frame.matClass}`}
                    >
                      <ProductImage
                        src={wallPreviewSrc}
                        fallbackSrc={wallPreviewFallbackSrc}
                        alt={product.name}
                        category={product.category}
                        accentClass={product.accentClass}
                        fit="contain"
                        loading="eager"
                        className="max-w-full transition-all duration-300"
                        imgClassName={`transition-all duration-300 ${scale.imgMaxHeightClass}`}
                      />
                    </div>
                  </div>

                  {/* Subtle size & frame caption under frame */}
                  <p
                    className={`mt-3 text-center text-[11px] font-semibold tracking-wide transition-colors ${
                      wall.isDark ? "text-white/75" : "text-gray-700/85"
                    }`}
                  >
                    {scale.dimensions} &bull; {frame.label}
                  </p>
                </div>
              </div>

              {/* Bottom Interior Room Scene (Console Shelf, Vase & Baseboard) */}
              <div
                aria-hidden="true"
                className="relative z-10 w-full mt-auto pt-2"
              >
                {/* Minimalist ceramic vase & plant silhouette resting on console */}
                <div className="max-w-md mx-auto px-8 flex items-end justify-between -mb-[2px]">
                  <div className="flex items-end gap-1.5">
                    {/* Small books stack */}
                    <div className="flex flex-col items-start">
                      <div className="w-14 h-2.5 rounded-[1px] bg-[#c7bfb5] shadow-xs" />
                      <div className="w-16 h-3 rounded-[1px] bg-[#4a4540] shadow-xs" />
                    </div>
                  </div>

                  {/* Ceramic vase with botanical stem */}
                  <div className="relative flex flex-col items-center">
                    <svg
                      viewBox="0 0 48 64"
                      className="h-12 sm:h-14 w-auto drop-shadow-sm"
                      fill="none"
                    >
                      <path
                        d="M24 34V10M24 22c-5-2-9-6-10-12M24 18c5-2 8-5 9-10M24 28c-4-1-7-3-8-7"
                        stroke={wall.isDark ? "#97a892" : "#5c6d56"}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <ellipse
                        cx="14"
                        cy="9"
                        rx="3.5"
                        ry="2"
                        transform="rotate(-35 14 9)"
                        fill={wall.isDark ? "#b4c3af" : "#72866b"}
                      />
                      <ellipse
                        cx="33"
                        cy="7"
                        rx="3.5"
                        ry="2"
                        transform="rotate(30 33 7)"
                        fill={wall.isDark ? "#b4c3af" : "#72866b"}
                      />
                      <path
                        d="M19 34h10l1.5 5c2.5 4 3 9 2.5 15-.4 4-3 7-9 7s-8.6-3-9-7c-.5-6 0-11 2.5-15L19 34Z"
                        fill="#e8e0d5"
                        stroke="#c8bbb0"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                </div>

                {/* Wooden console table top edge */}
                <div className="mx-auto max-w-lg px-5">
                  <div className="h-3.5 rounded-t-sm bg-gradient-to-b from-[#9c724c] to-[#6e4e32] shadow-md" />
                  <div className="h-7 bg-gradient-to-b from-[#5d4129] to-[#3c2a1b] relative">
                    <div className="mx-6 h-full border-x border-black/25 bg-black/10" />
                  </div>
                </div>

                {/* Baseboard trim */}
                <div className="h-3 w-full bg-gradient-to-b from-black/15 to-black/30 border-t border-white/25" />
              </div>
            </div>
          </div>

          {/* Right: Live Customization Controls */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 flex flex-col justify-between bg-white dark:bg-neutral-900 lg:border-l border-t lg:border-t-0 border-gray-200 dark:border-gray-800">
            <div className="space-y-5">
              {/* Wall Color Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                    Wall Color
                  </span>
                  <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                    {wall.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                  {WALL_COLORS.map((color) => {
                    const isSelected = wallColorId === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setWallColorId(color.id)}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 text-gray-900 dark:text-white ring-2 ring-[#F472B6]/40"
                            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-950 text-gray-700 dark:text-gray-300 hover:border-[#F472B6]/60"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 rounded-full border border-black/20 dark:border-white/25 shrink-0 shadow-xs"
                          style={{ backgroundColor: color.swatchHex }}
                        />
                        <span className="truncate">{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Frame Style Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                    Frame Style
                  </span>
                  <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                    {frame.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {FRAME_STYLES.map((option) => {
                    const isSelected = frameStyleId === option.id;
                    const fee =
                      option.framing === "Framed"
                        ? baseFrameFee + option.extraOverBaseFrame
                        : 0;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setFrameStyleId(option.id);
                          setJustAdded(false);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 ring-2 ring-[#F472B6]/40"
                            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-950 hover:border-[#F472B6]/60"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 rounded-sm border border-black/20 dark:border-white/25 shrink-0"
                            style={option.swatchStyle}
                          />
                          <span className="text-xs font-bold text-gray-900 dark:text-white leading-tight">
                            {option.label}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                          {fee === 0 ? "Included" : `+${formatBDT(fee)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Room Scale / Size Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                    Room Scale / Size
                  </span>
                  <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                    {scale.dimensions}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {ROOM_SCALES.map((opt) => {
                    const isSelected = roomScaleId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setRoomScaleId(opt.id);
                          setJustAdded(false);
                        }}
                        className={`rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 ring-2 ring-[#F472B6]/40"
                            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-950 hover:border-[#F472B6]/60"
                        }`}
                      >
                        <p className="text-xs font-bold text-gray-900 dark:text-white">
                          {opt.name}
                        </p>
                        <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 mt-0.5">
                          {opt.dimensions}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Price Summary & Add to Cart */}
            <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>Selected Size</span>
                  <span className="font-semibold text-gray-900 dark:text-white font-mono">
                    {scale.dimensions}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>Frame Option</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {frame.label}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>Base Artwork Price</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formatBDT(product.price)}
                  </span>
                </div>
                {frameSurcharge > 0 && (
                  <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                    <span>Studio Frame Upgrade</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      +{formatBDT(frameSurcharge)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-2 text-sm font-extrabold">
                  <span className="text-gray-900 dark:text-white">
                    Estimated Total
                  </span>
                  <span className="text-[#DB2777] dark:text-[#F472B6] text-base">
                    {formatBDT(estimatedPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isOutOfStock || isMaxInCart}
                onClick={handleAdd}
                className="w-full rounded-xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-opacity"
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : isMaxInCart
                    ? "Max Stock in Cart"
                    : justAdded
                      ? "Added to Cart!"
                      : `Add to Cart — ${formatBDT(estimatedPrice)}`}
              </button>

              {justAdded ? (
                <div className="flex items-center justify-between rounded-lg border border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/40 px-3 py-2 text-xs text-green-800 dark:text-green-200">
                  <span>
                    Saved with {frame.label} &bull; {scale.dimensions}
                  </span>
                  <Link
                    href="/cart"
                    onClick={onClose}
                    className="font-bold underline ml-2 shrink-0"
                  >
                    View Cart &rarr;
                  </Link>
                </div>
              ) : (
                <p className="text-center text-[11px] text-gray-500 dark:text-gray-400">
                  {product.medium ?? "Original canvas edition"} &middot; Wall
                  mockup is an illustrative scale preview.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
