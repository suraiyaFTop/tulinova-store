"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ExtractedColor {
  hex: string;
  r: number;
  g: number;
  b: number;
  percentage: number;
  label: string;
}

interface ColorBucket {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
}

interface WeightedPoint {
  r: number;
  g: number;
  b: number;
  weight: number;
}

const MAX_CANVAS_SIZE = 160;
const PALETTE_COUNT = 5;
const KMEANS_ITERATIONS = 8;

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function colorDistanceSq(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Slight perceptual weighting toward green/red sensitivity
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
}

function getContrastTextClass(r: number, g: number, b: number): string {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? "text-gray-900" : "text-white";
}

function describeBrightness(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta < 18) {
    if (max > 225) return "Light Neutral";
    if (max > 140) return "Mid Neutral";
    if (max > 60) return "Charcoal";
    return "Deep Neutral";
  }
  const lum = (max + min) / 2;
  if (lum > 205) return "Tint";
  if (lum < 65) return "Shade";
  return delta > 110 ? "Vibrant" : "Muted";
}

function extractDominantColors(
  image: HTMLImageElement,
  targetCount: number = PALETTE_COUNT
): ExtractedColor[] {
  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;
  if (!naturalWidth || !naturalHeight) return [];

  const scale = Math.min(1, MAX_CANVAS_SIZE / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  // Quantize opaque pixels into 5-bit bins (32x32x32) for fast, accurate clustering
  const buckets = new Map<number, ColorBucket>();
  let totalPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
    totalPixels += 1;
  }

  if (totalPixels === 0 || buckets.size === 0) return [];

  const points: WeightedPoint[] = Array.from(buckets.values()).map((bucket) => ({
    r: bucket.rSum / bucket.count,
    g: bucket.gSum / bucket.count,
    b: bucket.bSum / bucket.count,
    weight: bucket.count,
  }));

  // Fewer unique color buckets than requested
  if (points.length <= targetCount) {
    return points
      .sort((a, b) => b.weight - a.weight)
      .map((pt) => {
        const r = clampByte(pt.r);
        const g = clampByte(pt.g);
        const b = clampByte(pt.b);
        return {
          hex: rgbToHex(r, g, b),
          r,
          g,
          b,
          percentage: Math.max(1, Math.round((pt.weight / totalPixels) * 100)),
          label: describeBrightness(r, g, b),
        };
      });
  }

  // Deterministic farthest-first weighted centroid initialization
  const sortedByWeight = [...points].sort((a, b) => b.weight - a.weight);
  const centroids: { r: number; g: number; b: number }[] = [
    {
      r: sortedByWeight[0].r,
      g: sortedByWeight[0].g,
      b: sortedByWeight[0].b,
    },
  ];

  while (centroids.length < targetCount) {
    let bestPoint: WeightedPoint | null = null;
    let bestScore = -1;

    for (const pt of points) {
      let minDistSq = Infinity;
      for (const c of centroids) {
        const dSq = colorDistanceSq(pt.r, pt.g, pt.b, c.r, c.g, c.b);
        if (dSq < minDistSq) minDistSq = dSq;
      }
      if (minDistSq < 1) continue;
      // Balance visual distinctness with dominance in the image
      const score = minDistSq * Math.sqrt(pt.weight);
      if (score > bestScore) {
        bestScore = score;
        bestPoint = pt;
      }
    }

    if (!bestPoint) break;
    centroids.push({ r: bestPoint.r, g: bestPoint.g, b: bestPoint.b });
  }

  const k = centroids.length;
  const assignments = new Int32Array(points.length);

  for (let iter = 0; iter < KMEANS_ITERATIONS; iter++) {
    const rSums = new Float64Array(k);
    const gSums = new Float64Array(k);
    const bSums = new Float64Array(k);
    const wSums = new Float64Array(k);
    let changed = false;

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      let nearestIdx = 0;
      let nearestDist = Infinity;

      for (let j = 0; j < k; j++) {
        const c = centroids[j];
        const dSq = colorDistanceSq(pt.r, pt.g, pt.b, c.r, c.g, c.b);
        if (dSq < nearestDist) {
          nearestDist = dSq;
          nearestIdx = j;
        }
      }

      if (assignments[i] !== nearestIdx) {
        assignments[i] = nearestIdx;
        changed = true;
      }

      rSums[nearestIdx] += pt.r * pt.weight;
      gSums[nearestIdx] += pt.g * pt.weight;
      bSums[nearestIdx] += pt.b * pt.weight;
      wSums[nearestIdx] += pt.weight;
    }

    for (let j = 0; j < k; j++) {
      if (wSums[j] > 0) {
        centroids[j].r = rSums[j] / wSums[j];
        centroids[j].g = gSums[j] / wSums[j];
        centroids[j].b = bSums[j] / wSums[j];
      }
    }

    if (!changed && iter > 0) break;
  }

  // Gather final cluster totals and deduplicate identical hex results
  const finalWeights = new Float64Array(k);
  for (let i = 0; i < points.length; i++) {
    finalWeights[assignments[i]] += points[i].weight;
  }

  const resultsByHex = new Map<string, ExtractedColor>();
  for (let j = 0; j < k; j++) {
    if (finalWeights[j] <= 0) continue;
    const r = clampByte(centroids[j].r);
    const g = clampByte(centroids[j].g);
    const b = clampByte(centroids[j].b);
    const hex = rgbToHex(r, g, b);
    const pct = (finalWeights[j] / totalPixels) * 100;

    const existing = resultsByHex.get(hex);
    if (existing) {
      existing.percentage += pct;
    } else {
      resultsByHex.set(hex, {
        hex,
        r,
        g,
        b,
        percentage: pct,
        label: describeBrightness(r, g, b),
      });
    }
  }

  return Array.from(resultsByHex.values())
    .sort((a, b) => b.percentage - a.percentage)
    .map((color) => ({
      ...color,
      percentage: Math.max(1, Math.round(color.percentage)),
    }));
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy copy method
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function PaletteExtractor({
  showHeader = true,
}: {
  showHeader?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [palette, setPalette] = useState<ExtractedColor[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showCopiedFeedback = useCallback((target: string) => {
    setCopiedTarget(target);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopiedTarget(null);
    }, 1800);
  }, []);

  const processFile = useCallback((file: File | undefined) => {
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (PNG, JPG, WEBP, GIF, or SVG).");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setIsExtracting(true);
    setFileName(file.name);
    setPalette([]);
    setImageDimensions(null);
    setCopiedTarget(null);

    const img = new Image();
    img.onload = () => {
      try {
        const extracted = extractDominantColors(img, PALETTE_COUNT);
        if (extracted.length === 0) {
          URL.revokeObjectURL(objectUrl);
          setError(
            "Could not extract visible colors from this image. Try an image with non-transparent pixels."
          );
          setIsExtracting(false);
          return;
        }
        setPreviewUrl(objectUrl);
        setImageDimensions({
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
        setPalette(extracted);
      } catch {
        URL.revokeObjectURL(objectUrl);
        setError("Failed to analyze this image. Please try another photo.");
      } finally {
        setIsExtracting(false);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("Unable to load this image file. Please try another photo.");
      setIsExtracting(false);
    };
    img.src = objectUrl;
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleClear = () => {
    setPreviewUrl(null);
    setFileName("");
    setImageDimensions(null);
    setPalette([]);
    setError("");
    setCopiedTarget(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopyHex = async (hex: string) => {
    const ok = await copyTextToClipboard(hex);
    if (ok) {
      showCopiedFeedback(hex);
    } else {
      setError("Clipboard access was blocked by your browser.");
    }
  };

  const handleCopyAll = async () => {
    if (palette.length === 0) return;
    const hexList = palette.map((color) => color.hex).join(", ");
    const ok = await copyTextToClipboard(hexList);
    if (ok) {
      showCopiedFeedback("ALL");
    } else {
      setError("Clipboard access was blocked by your browser.");
    }
  };

  const totalBarWeight = palette.reduce((sum, c) => sum + c.percentage, 0) || 1;

  return (
    <section className="rounded-2xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-white dark:bg-neutral-900 p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      {(showHeader || palette.length > 0) && (
        <div
          className={`flex flex-wrap items-start gap-3 ${
            showHeader ? "justify-between" : "justify-end"
          }`}
        >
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
                  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                </svg>
                Studio Color Tool &bull; HTML5 Canvas
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Photo to Color Palette Extractor
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
                Upload any reference photo to extract its top 5 dominant hex
                colors directly in your browser—no uploads, no external APIs.
                Click any swatch code to copy it for your artwork.
              </p>
            </div>
          )}

          {palette.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAll}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  copiedTarget === "ALL"
                    ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                    : "border-[#F472B6]/50 dark:border-[#EC4899]/40 bg-pink-50/70 dark:bg-pink-950/30 text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-100 dark:hover:bg-pink-950/60"
                }`}
              >
                {copiedTarget === "ALL"
                  ? "Copied All Hex!"
                  : "Copy All Hex Codes"}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg border border-gray-300 dark:border-gray-700 px-3.5 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload reference image for palette extraction"
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Upload Dropzone / Preview */}
      {!previewUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F472B6]/60 ${
            isDragging
              ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 scale-[1.01]"
              : "border-[#F472B6]/50 dark:border-[#EC4899]/40 bg-pink-50/40 dark:bg-neutral-950/70 hover:border-[#EC4899] hover:bg-pink-50/80 dark:hover:bg-pink-950/20"
          }`}
        >
          <span
            aria-hidden="true"
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DB2777] via-[#EC4899] to-[#F472B6] text-white shadow-sm"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </span>
          <p className="text-base font-bold text-gray-900 dark:text-white">
            {isExtracting
              ? "Extracting dominant colors..."
              : "Drop a reference image here, or click to browse"}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Supports PNG, JPG, WEBP, GIF &amp; SVG &bull; Processed 100% locally
          </p>
          <span className="mt-5 inline-flex items-center rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2 text-sm font-bold text-white shadow-sm">
            Choose Reference Image
          </span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Reference Image Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-4">
            <div className="lg:col-span-5 flex items-center justify-center rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-2 max-h-72 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={`Uploaded reference: ${fileName}`}
                className="max-h-64 w-auto max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
                    Reference Preview
                  </p>
                  <p className="mt-0.5 text-base font-bold text-gray-900 dark:text-white truncate max-w-md">
                    {fileName}
                  </p>
                  {imageDimensions && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {imageDimensions.width} &times; {imageDimensions.height} px
                      &bull; {palette.length} dominant{" "}
                      {palette.length === 1 ? "color" : "colors"} found
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Upload Another
                </button>
              </div>

              {/* Proportional Palette Strip */}
              {palette.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                    Palette Balance
                  </p>
                  <div
                    className="flex h-10 w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/15 shadow-inner"
                    aria-label="Proportional color palette strip"
                  >
                    {palette.map((color) => (
                      <button
                        key={`strip-${color.hex}`}
                        type="button"
                        onClick={() => handleCopyHex(color.hex)}
                        title={`Copy ${color.hex} (${color.percentage}%)`}
                        aria-label={`Copy ${color.hex}, ${color.percentage}% of image`}
                        className="h-full transition-opacity hover:opacity-90 cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white/80"
                        style={{
                          width: `${(color.percentage / totalBarWeight) * 100}%`,
                          backgroundColor: color.hex,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dominant Color Swatches */}
          {isExtracting ? (
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-6">
              Analyzing pixels on canvas&hellip;
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                  Top {palette.length} Dominant Colors
                </h3>
                <span
                  aria-live="polite"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 min-h-[1rem]"
                >
                  {copiedTarget === "ALL"
                    ? "All hex codes copied to clipboard!"
                    : copiedTarget
                      ? `${copiedTarget} copied to clipboard!`
                      : "Click a hex code button to copy"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {palette.map((color, index) => {
                  const isCopied = copiedTarget === color.hex;
                  const contrastClass = getContrastTextClass(
                    color.r,
                    color.g,
                    color.b
                  );

                  return (
                    <article
                      key={color.hex}
                      className="group overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 shadow-sm hover:border-[#F472B6]/60 transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyHex(color.hex)}
                        aria-label={`Copy swatch color ${color.hex}`}
                        className="relative flex h-28 sm:h-32 w-full flex-col items-start justify-between p-3 text-left transition-transform cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#F472B6]"
                        style={{ backgroundColor: color.hex }}
                      >
                        <span
                          className={`rounded-full bg-black/20 backdrop-blur-xs px-2 py-0.5 text-[11px] font-bold ${
                            contrastClass === "text-gray-900"
                              ? "bg-white/60 text-gray-900"
                              : "bg-black/35 text-white"
                          }`}
                        >
                          #{index + 1} &bull; {color.percentage}%
                        </span>
                        <span
                          className={`text-[11px] font-semibold opacity-90 ${contrastClass}`}
                        >
                          {color.label}
                        </span>
                      </button>

                      <div className="p-3 space-y-2">
                        <button
                          type="button"
                          onClick={() => handleCopyHex(color.hex)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
                            isCopied
                              ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                              : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-gray-100 hover:border-[#F472B6] hover:bg-pink-50 dark:hover:bg-pink-950/30 hover:text-[#DB2777] dark:hover:text-[#F472B6]"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="h-3.5 w-3.5 shrink-0"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Copied!
                            </>
                          ) : (
                            <>
                              <span>{color.hex}</span>
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-3.5 w-3.5 shrink-0 opacity-70"
                              >
                                <rect
                                  x="9"
                                  y="9"
                                  width="13"
                                  height="13"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            </>
                          )}
                        </button>

                        <p className="text-center font-mono text-[11px] text-gray-500 dark:text-gray-400">
                          rgb({color.r}, {color.g}, {color.b})
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
