"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  COLOR_MIX_RULES,
  MixCategory,
  PAINT_PALETTE,
  PAINT_SWATCH_MAP,
  PaintColorName,
  lookupColorMix,
} from "@/lib/colorMixing";
import { ArtProduct, formatBDT } from "@/lib/storage";

const RECIPE_GROUPS: MixCategory[] = [
  "Primary",
  "Earth",
  "Tertiary",
  "Tints & Shades",
];

function SwatchSelector({
  label,
  selectedColor,
  onSelect,
}: {
  label: string;
  selectedColor: PaintColorName;
  onSelect: (color: PaintColorName) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
          {label}
        </span>
        <span className="text-xs font-semibold text-[#EC4899] dark:text-[#F472B6]">
          {PAINT_SWATCH_MAP[selectedColor].productLabel}
        </span>
      </div>

      <div
        role="group"
        aria-label={label}
        className="grid grid-cols-4 gap-2"
      >
        {PAINT_PALETTE.map((swatch) => {
          const isSelected = swatch.name === selectedColor;
          return (
            <button
              key={swatch.name}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${label}: ${swatch.name}`}
              onClick={() => onSelect(swatch.name)}
              className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-all cursor-pointer ${
                isSelected
                  ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/40 ring-2 ring-[#F472B6]/60 text-gray-900 dark:text-white"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-950 hover:border-[#F472B6] text-gray-700 dark:text-gray-300"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-6 w-6 rounded-full shadow-sm ${
                  swatch.needsBorder
                    ? "border border-gray-400 dark:border-gray-500"
                    : "border border-black/15 dark:border-white/20"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
              <span className="truncate max-w-full">{swatch.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ColorMixingLab({
  products,
  onAddBothToCart,
}: {
  products: ArtProduct[];
  onAddBothToCart: (productA: ArtProduct, productB: ArtProduct) => void;
}) {
  const [colorA, setColorA] = useState<PaintColorName>("Red");
  const [colorB, setColorB] = useState<PaintColorName>("Yellow");
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [showAllRecipes, setShowAllRecipes] = useState(false);

  const productByColor = useMemo(() => {
    const map = new Map<PaintColorName, ArtProduct>();
    for (const product of products) {
      if (product.paintColor) {
        map.set(product.paintColor, product);
      }
    }
    return map;
  }, [products]);

  const mix = useMemo(() => lookupColorMix(colorA, colorB), [colorA, colorB]);
  const swatchA = PAINT_SWATCH_MAP[colorA];
  const swatchB = PAINT_SWATCH_MAP[colorB];

  const productA = productByColor.get(colorA);
  const productB = productByColor.get(colorB);
  const pairKey = `${colorA}+${colorB}`;
  const isJustAdded = addedKey === pairKey;

  const isSameColor = colorA === colorB;
  const bothAvailable =
    Boolean(productA) &&
    Boolean(productB) &&
    productA?.stockStatus !== "Out of Stock" &&
    productB?.stockStatus !== "Out of Stock" &&
    (isSameColor
      ? (productA?.stock ?? 0) >= 2
      : (productA?.stock ?? 0) > 0 && (productB?.stock ?? 0) > 0);

  const combinedPrice = (productA?.price ?? 0) + (productB?.price ?? 0);

  const handleSelectA = (next: PaintColorName) => {
    setColorA(next);
    setAddedKey(null);
  };

  const handleSelectB = (next: PaintColorName) => {
    setColorB(next);
    setAddedKey(null);
  };

  const handleAddBoth = () => {
    if (!productA || !productB || !bothAvailable) return;
    onAddBothToCart(productA, productB);
    setAddedKey(pairKey);
  };

  return (
    <section
      aria-label="Color Mixing Lab"
      className="rounded-xl border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-[#F472B6] via-[#EC4899] to-[#F472B6]" />

      <div className="p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-2.5 py-0.5 text-xs font-bold text-white">
                Color Mixing Guide
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Mix 2 studio paints to unlock new shades
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
              Color Mixing Lab
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowAllRecipes((prev) => !prev)}
            className="rounded-lg border border-[#F472B6]/60 dark:border-[#EC4899]/50 bg-pink-50 dark:bg-pink-950/30 px-3 py-1.5 text-xs font-semibold text-[#EC4899] dark:text-[#F472B6] hover:bg-pink-100 dark:hover:bg-pink-950/50 cursor-pointer"
          >
            {showAllRecipes
              ? "Hide 15-Color Mixing Chart"
              : "Browse All 15 Mix Recipes"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Two visual swatch selectors */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SwatchSelector
              label="First Paint Color"
              selectedColor={colorA}
              onSelect={handleSelectA}
            />
            <SwatchSelector
              label="Second Paint Color"
              selectedColor={colorB}
              onSelect={handleSelectB}
            />
          </div>

          {/* Live mixed color preview + Add Both Colors to Cart */}
          <div className="lg:col-span-5 rounded-xl border border-[#F472B6]/40 dark:border-[#EC4899]/35 bg-pink-50/70 dark:bg-pink-950/20 p-4 flex flex-col justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                aria-label={`Live preview of ${mix.resultName}`}
                className="h-20 w-20 shrink-0 rounded-2xl border border-black/15 dark:border-white/20 shadow-md ring-2 ring-[#F472B6]/50 transition-colors duration-200"
                style={{ backgroundColor: mix.resultHex }}
              />

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#EC4899]/15 dark:bg-[#F472B6]/20 px-2 py-0.5 text-[11px] font-bold text-[#EC4899] dark:text-[#F472B6]">
                    {mix.isExactRecipe ? `${mix.category} Mix` : mix.category}
                  </span>
                  <span className="font-mono text-[11px] text-gray-500 dark:text-gray-400">
                    {mix.resultHex}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">
                  {mix.resultName}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-3 rounded-full ${
                      swatchA.needsBorder
                        ? "border border-gray-400"
                        : "border border-black/15"
                    }`}
                    style={{ backgroundColor: swatchA.hex }}
                  />
                  <span className="font-medium">{colorA}</span>
                  <span>+</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-3 rounded-full ${
                      swatchB.needsBorder
                        ? "border border-gray-400"
                        : "border border-black/15"
                    }`}
                    style={{ backgroundColor: swatchB.hex }}
                  />
                  <span className="font-medium">{colorB}</span>
                  <span>=</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {mix.resultName}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#F472B6]/25 dark:border-[#EC4899]/25 pt-3">
              {productA && productB ? (
                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300">
                  <span className="truncate pr-2">
                    {colorA === colorB
                      ? `2× ${productA.name}`
                      : `${colorA} + ${colorB} Studio Tubes`}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white shrink-0">
                    {formatBDT(combinedPrice)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Matching studio paint tubes are currently unavailable in catalog.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!bothAvailable}
                  onClick={handleAddBoth}
                  className="flex-1 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-opacity"
                >
                  {isJustAdded
                    ? "Added Both Colors to Cart!"
                    : "Add Both Colors to Cart"}
                </button>

                {isJustAdded && (
                  <Link
                    href="/cart"
                    className="rounded-lg border border-[#EC4899] dark:border-[#F472B6] px-3 py-2.5 text-xs font-bold text-[#EC4899] dark:text-[#F472B6] hover:bg-pink-100 dark:hover:bg-pink-950/40"
                  >
                    View Cart &rarr;
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible 15-color chart */}
        {showAllRecipes && (
          <div className="border-t border-gray-200 dark:border-gray-800 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {RECIPE_GROUPS.map((group) => {
              const groupRules = COLOR_MIX_RULES.filter(
                (rule) => rule.category === group
              );
              return (
                <div
                  key={group}
                  className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-950 p-3 space-y-2"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#EC4899] dark:text-[#F472B6]">
                    {group}
                  </h3>
                  <div className="space-y-1.5">
                    {groupRules.map((rule) => {
                      const [first, second] = rule.pair;
                      const s1 = PAINT_SWATCH_MAP[first];
                      const s2 = PAINT_SWATCH_MAP[second];
                      return (
                        <button
                          key={`${first}+${second}`}
                          type="button"
                          onClick={() => {
                            setColorA(first);
                            setColorB(second);
                            setAddedKey(null);
                          }}
                          className="w-full flex items-center justify-between gap-2 rounded-md border border-transparent hover:border-[#F472B6]/60 bg-white dark:bg-neutral-900 px-2 py-1.5 text-left text-xs cursor-pointer transition-colors"
                        >
                          <span className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/25"
                              style={{ backgroundColor: s1.hex }}
                            />
                            <span>{first} +</span>
                            <span
                              aria-hidden="true"
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/25"
                              style={{ backgroundColor: s2.hex }}
                            />
                            <span>{second}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-gray-900 dark:text-white shrink-0">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/25"
                              style={{ backgroundColor: rule.resultHex }}
                            />
                            {rule.resultName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
