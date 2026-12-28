"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatBDT } from "@/lib/storage";

type MediumKey = "acrylic" | "oil" | "watercolor";
type CoatsCount = 1 | 2 | 3;

interface CanvasOption {
  id: string;
  label: string;
  widthIn: number;
  heightIn: number;
  areaSqIn: number;
  description: string;
}

interface MediumConfig {
  key: MediumKey;
  label: string;
  tagline: string;
  mlPerSqInPerCoat: number;
  costPerMlBDT: number;
  tubeSizeMl: number;
  tubeUnitLabel: string;
  shopHref: string;
  shopLabel: string;
  accentDot: string;
  tip: string;
}

const CANVAS_SIZES: CanvasOption[] = [
  {
    id: "8x10",
    label: '8×10"',
    widthIn: 8,
    heightIn: 10,
    areaSqIn: 80,
    description: "Small desk study",
  },
  {
    id: "12x16",
    label: '12×16"',
    widthIn: 12,
    heightIn: 16,
    areaSqIn: 192,
    description: "Portrait & minimalist",
  },
  {
    id: "16x20",
    label: '16×20"',
    widthIn: 16,
    heightIn: 20,
    areaSqIn: 320,
    description: "Standard gallery",
  },
  {
    id: "18x24",
    label: '18×24"',
    widthIn: 18,
    heightIn: 24,
    areaSqIn: 432,
    description: "Feature wall art",
  },
  {
    id: "24x36",
    label: '24×36"',
    widthIn: 24,
    heightIn: 36,
    areaSqIn: 864,
    description: "Large statement",
  },
];

const MEDIUMS: Record<MediumKey, MediumConfig> = {
  acrylic: {
    key: "acrylic",
    label: "Acrylic",
    tagline: "Fast-drying, opaque layering",
    mlPerSqInPerCoat: 0.085,
    costPerMlBDT: 2.0,
    tubeSizeMl: 120,
    tubeUnitLabel: "120ml studio tube",
    shopHref: "/shop?category=Acrylic%20Paints",
    shopLabel: "Shop Acrylic Paints",
    accentDot: "bg-rose-500",
    tip: "Based on TuliNova 120ml acrylic tubes (৳200–৳240). Thin base coats slightly with water to stretch coverage further.",
  },
  oil: {
    key: "oil",
    label: "Oil",
    tagline: "Rich blending & slow drying",
    mlPerSqInPerCoat: 0.075,
    costPerMlBDT: 4.5,
    tubeSizeMl: 60,
    tubeUnitLabel: "60ml oil tube",
    shopHref: "/shop?category=Brushes",
    shopLabel: "Shop Studio Brushes",
    accentDot: "bg-amber-500",
    tip: "Oil pigments spread further on primed linen or cotton canvas. Work 'fat over lean' when building 2–3 coats.",
  },
  watercolor: {
    key: "watercolor",
    label: "Watercolor",
    tagline: "Translucent luminous washes",
    mlPerSqInPerCoat: 0.025,
    costPerMlBDT: 6.0,
    tubeSizeMl: 15,
    tubeUnitLabel: "15ml pigment tube",
    shopHref: "/shop?category=Pastels%20%26%20Colors",
    shopLabel: "Shop Watercolors",
    accentDot: "bg-sky-500",
    tip: "Watercolors dilute heavily with water; use 300gsm cold-press paper so multi-layer washes stay flat without buckling.",
  },
};

const MEDIUM_ORDER: MediumKey[] = ["acrylic", "oil", "watercolor"];

const COAT_OPTIONS: { value: CoatsCount; label: string; subtitle: string }[] = [
  { value: 1, label: "1 Coat", subtitle: "Light wash / sketch" },
  { value: 2, label: "2 Coats", subtitle: "Standard coverage" },
  { value: 3, label: "3 Coats", subtitle: "Rich & textured" },
];

function getRecommendedBrush(
  canvasId: string,
  medium: MediumKey
): { primary: string; detail: string } {
  if (medium === "watercolor") {
    switch (canvasId) {
      case "8x10":
        return { primary: 'Mop #8 / 1/2" Flat', detail: "Round #4 detail" };
      case "12x16":
        return { primary: 'Wash 3/4" Flat', detail: "Round #6 liner" };
      case "16x20":
        return { primary: 'Wash 1" Flat', detail: "Round #8 detail" };
      case "18x24":
        return { primary: 'Hake 1.5" Wash', detail: "Round #10 detail" };
      case "24x36":
      default:
        return { primary: 'Hake 2" Wash', detail: "Mop #14 & Round #10" };
    }
  }

  switch (canvasId) {
    case "8x10":
      return { primary: "Flat #4–#6", detail: "Round #2–#4 liner" };
    case "12x16":
      return { primary: "Flat #8–#10", detail: "Round #4–#6 detail" };
    case "16x20":
      return { primary: "Flat #10–#12", detail: "Filbert #8 & Round #4" };
    case "18x24":
      return { primary: 'Flat #12–#16 / 1.5"', detail: "Filbert #10 & Liner" };
    case "24x36":
    default:
      return { primary: 'Broad Flat 2"', detail: "Filbert #12 & Knife" };
  }
}

function formatMl(value: number): string {
  if (value >= 100) return `${Math.round(value)} ml`;
  return `${Number(value.toFixed(1))} ml`;
}

export default function PaintCalculator({
  showHeader = true,
}: {
  showHeader?: boolean;
}) {
  const [canvasId, setCanvasId] = useState<string>("16x20");
  const [mediumKey, setMediumKey] = useState<MediumKey>("acrylic");
  const [coats, setCoats] = useState<CoatsCount>(2);

  const selectedCanvas =
    CANVAS_SIZES.find((c) => c.id === canvasId) ?? CANVAS_SIZES[2];
  const selectedMedium = MEDIUMS[mediumKey];

  const estimate = useMemo(() => {
    const mlPerCoat =
      selectedCanvas.areaSqIn * selectedMedium.mlPerSqInPerCoat;
    const totalMl = Math.max(1, mlPerCoat * coats);
    const approxCost = Math.round(totalMl * selectedMedium.costPerMlBDT);
    const costPerCoat = Math.round(mlPerCoat * selectedMedium.costPerMlBDT);
    const suggestedTubes = Math.max(
      1,
      Math.ceil(totalMl / selectedMedium.tubeSizeMl)
    );
    const brush = getRecommendedBrush(selectedCanvas.id, selectedMedium.key);
    const areaCmSq = Math.round(selectedCanvas.areaSqIn * 6.4516);

    return {
      mlPerCoat,
      totalMl,
      approxCost,
      costPerCoat,
      suggestedTubes,
      brush,
      areaCmSq,
    };
  }, [selectedCanvas, selectedMedium, coats]);

  // Scale canvas silhouette cleanly relative to the largest option (24x36)
  const previewMaxHeight = 76;
  const previewHeight = Math.max(
    28,
    Math.round((selectedCanvas.heightIn / 36) * previewMaxHeight)
  );
  const previewWidth = Math.max(
    22,
    Math.round((selectedCanvas.widthIn / 36) * previewMaxHeight)
  );

  return (
    <section className="rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-white dark:bg-neutral-900 p-5 sm:p-7 shadow-sm space-y-6">
      {showHeader && (
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-pink-50 dark:bg-pink-950/40 px-3 py-0.5 text-xs font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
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
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="10" x2="10" y2="10" />
              <line x1="14" y1="10" x2="16" y2="10" />
              <line x1="8" y1="14" x2="10" y2="14" />
              <line x1="14" y1="14" x2="16" y2="14" />
              <line x1="8" y1="18" x2="16" y2="18" />
            </svg>
            Studio Planning Tool
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Paint Coverage &amp; Cost Calculator
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
            Pick your canvas size, medium, and layer count to estimate total
            paint needed in milliliters, recommended brush sizes, and
            approximate cost in BDT (৳).
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Canvas Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                1. Canvas Size
              </span>
              <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                {selectedCanvas.areaSqIn} sq in ({estimate.areaCmSq} cm&sup2;)
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Canvas size"
              className="grid grid-cols-2 sm:grid-cols-5 gap-2"
            >
              {CANVAS_SIZES.map((size) => {
                const isSelected = size.id === selectedCanvas.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setCanvasId(size.id)}
                    className={`rounded-xl border px-3 py-2.5 text-center transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F472B6]/60 ${
                      isSelected
                        ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/40 ring-2 ring-[#F472B6]/45 text-[#BE185D] dark:text-[#F9A8D4]"
                        : "border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-neutral-950 text-gray-800 dark:text-gray-200 hover:border-[#F472B6]/70 hover:bg-pink-50/40 dark:hover:bg-pink-950/20"
                    }`}
                  >
                    <p className="text-sm font-bold leading-tight">
                      {size.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">
                      {size.areaSqIn} in&sup2;
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Medium Selector */}
          <div className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              2. Painting Medium
            </span>
            <div
              role="radiogroup"
              aria-label="Painting medium"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              {MEDIUM_ORDER.map((key) => {
                const medium = MEDIUMS[key];
                const isSelected = medium.key === mediumKey;
                return (
                  <button
                    key={medium.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setMediumKey(medium.key)}
                    className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F472B6]/60 ${
                      isSelected
                        ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/40 ring-2 ring-[#F472B6]/45"
                        : "border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-neutral-950 hover:border-[#F472B6]/70 hover:bg-pink-50/40 dark:hover:bg-pink-950/20"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${medium.accentDot}`}
                      />
                      <span
                        className={`text-sm font-bold ${
                          isSelected
                            ? "text-[#BE185D] dark:text-[#F9A8D4]"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {medium.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {medium.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coats / Layers Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                3. Number of Layers / Coats
              </span>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                {coats} {coats === 1 ? "layer" : "layers"} selected
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Number of layers or coats"
              className="grid grid-cols-3 gap-2.5"
            >
              {COAT_OPTIONS.map((option) => {
                const isSelected = option.value === coats;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setCoats(option.value)}
                    className={`rounded-xl border px-3 py-3 text-center transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F472B6]/60 ${
                      isSelected
                        ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/40 ring-2 ring-[#F472B6]/45"
                        : "border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-neutral-950 hover:border-[#F472B6]/70 hover:bg-pink-50/40 dark:hover:bg-pink-950/20"
                    }`}
                  >
                    <p
                      className={`text-sm font-bold ${
                        isSelected
                          ? "text-[#BE185D] dark:text-[#F9A8D4]"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {option.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                      {option.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Studio Tip */}
          <p className="rounded-xl border border-[#F472B6]/30 dark:border-[#EC4899]/25 bg-pink-50/50 dark:bg-pink-950/20 px-4 py-3 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
            <strong className="text-[#BE185D] dark:text-[#F9A8D4]">
              Studio Tip:
            </strong>{" "}
            {selectedMedium.tip}
          </p>
        </div>

        {/* Live Calculation Summary */}
        <aside
          aria-live="polite"
          className="lg:col-span-5 rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-gradient-to-br from-pink-50/80 via-white to-rose-50/50 dark:from-pink-950/30 dark:via-neutral-950 dark:to-neutral-900 p-5 space-y-5 shadow-xs"
        >
          {/* Proportional Canvas Preview Header */}
          <div className="flex items-center justify-between gap-4 border-b border-[#F472B6]/25 dark:border-gray-800 pb-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                Estimated Requirement
              </p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                {selectedCanvas.label} &bull; {selectedMedium.label}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {selectedCanvas.description} &bull; {coats}{" "}
                {coats === 1 ? "coat" : "coats"}
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-2">
              <div
                aria-hidden="true"
                className="flex items-center justify-center rounded-sm border-2 border-[#EC4899]/80 bg-pink-100/70 dark:bg-pink-950/50 text-[9px] font-bold text-[#BE185D] dark:text-[#F9A8D4] transition-all duration-300"
                style={{ width: previewWidth, height: previewHeight }}
              >
                {selectedCanvas.label}
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="space-y-3">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-3.5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Paint Needed
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-gray-900 dark:text-white">
                  {formatMl(estimate.totalMl)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  ~{formatMl(estimate.mlPerCoat)} per coat
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#F472B6]/40 bg-pink-50 dark:bg-pink-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#BE185D] dark:text-[#F9A8D4]">
                &asymp; {estimate.suggestedTubes}{" "}
                {estimate.suggestedTubes === 1
                  ? selectedMedium.tubeUnitLabel
                  : `${selectedMedium.tubeUnitLabel}s`}
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Recommended Brush Size
              </p>
              <p className="mt-0.5 text-base font-bold text-gray-900 dark:text-white">
                {estimate.brush.primary}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Detail work: {estimate.brush.detail}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/25 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Approximate Cost
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
                  {formatBDT(estimate.approxCost)}
                </p>
                <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
                  ~{formatBDT(estimate.costPerCoat)} per coat (estimate)
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-emerald-300 dark:border-emerald-700 bg-white/80 dark:bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                BDT (৳)
              </span>
            </div>
          </div>

          {/* Action Links */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href={selectedMedium.shopHref}
              className="flex-1 text-center rounded-xl bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              {selectedMedium.shopLabel}
            </Link>
            <Link
              href="/shop?category=Canvas%20%26%20Sketchbooks"
              className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Browse Canvases
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
