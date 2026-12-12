"use client";

import { useEffect } from "react";
import { MixSourceRecipe, PAINT_SWATCH_MAP } from "@/lib/colorMixing";
import { ArtProduct, formatBDT } from "@/lib/storage";

export default function MixSavingsAlertModal({
  product,
  quantity,
  recipe,
  onSkipAndSave,
  onAddAnyway,
}: {
  product: ArtProduct;
  quantity: number;
  recipe: MixSourceRecipe;
  onSkipAndSave: () => void;
  onAddAnyway: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkipAndSave();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSkipAndSave]);

  const [colorA, colorB] = recipe.ingredients;
  const swatchA = PAINT_SWATCH_MAP[colorA];
  const swatchB = PAINT_SWATCH_MAP[colorB];
  const savingsAmount = formatBDT(product.price * quantity);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onSkipAndSave}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="mix-savings-alert-title"
        aria-describedby="mix-savings-alert-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#EC4899]/50 dark:border-[#F472B6]/45 bg-white dark:bg-neutral-900 shadow-2xl overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#F472B6] via-[#EC4899] to-[#F472B6]" />

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3 py-1 text-xs font-bold text-white">
              Smart Mix &amp; Save Alert
            </span>
            <button
              type="button"
              onClick={onSkipAndSave}
              aria-label="Close savings alert"
              className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl leading-none font-bold cursor-pointer"
            >
              &times;
            </button>
          </div>

          <div className="space-y-2">
            <h2
              id="mix-savings-alert-title"
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              Save {savingsAmount}! You Already Have {colorA} + {colorB}
            </h2>
            <p
              id="mix-savings-alert-desc"
              className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed"
            >
              Your cart already includes{" "}
              <strong className="text-gray-900 dark:text-white">{colorA}</strong>{" "}
              and{" "}
              <strong className="text-gray-900 dark:text-white">{colorB}</strong>,
              which mix together into{" "}
              <strong className="text-[#EC4899] dark:text-[#F472B6]">
                {recipe.resultName}
              </strong>
              . No need to buy{" "}
              <span className="font-medium">{product.name}</span> separately!
            </p>
          </div>

          {/* Visual formula chip */}
          <div className="rounded-xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-pink-50/75 dark:bg-pink-950/25 px-4 py-3 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-black/15 dark:border-white/25"
                style={{ backgroundColor: swatchA.hex }}
              />
              {colorA}
            </span>
            <span>+</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-black/15 dark:border-white/25"
                style={{ backgroundColor: swatchB.hex }}
              />
              {colorB}
            </span>
            <span>=</span>
            <span className="inline-flex items-center gap-1.5 text-[#EC4899] dark:text-[#F472B6] font-bold">
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-black/15 dark:border-white/25"
                style={{ backgroundColor: recipe.resultHex }}
              />
              {recipe.resultName}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onSkipAndSave}
              className="flex-1 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 cursor-pointer transition-opacity"
            >
              Skip &amp; Save {savingsAmount}
            </button>
            <button
              type="button"
              onClick={onAddAnyway}
              className="rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
            >
              Add Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
