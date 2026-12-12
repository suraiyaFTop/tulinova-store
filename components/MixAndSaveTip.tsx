"use client";

import { useState } from "react";
import {
  PAINT_SWATCH_MAP,
  PaintColorName,
  PaintShadeName,
  getMixTipsForColor,
  getRecipeToMakeShade,
} from "@/lib/colorMixing";

const MULTI_SET_HIGHLIGHTS: {
  first: PaintColorName;
  second: PaintColorName;
  resultName: string;
  resultHex: string;
}[] = [
  { first: "Red", second: "Yellow", resultName: "Orange", resultHex: "#F97316" },
  { first: "Blue", second: "Yellow", resultName: "Green", resultHex: "#16A34A" },
  { first: "Red", second: "White", resultName: "Pink", resultHex: "#F472B6" },
];

function ColorDot({
  hex,
  label,
  needsBorder,
}: {
  hex: string;
  label: string;
  needsBorder?: boolean;
}) {
  return (
    <span
      title={label}
      aria-hidden="true"
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
        needsBorder
          ? "border border-gray-400 dark:border-gray-500"
          : "border border-black/15 dark:border-white/20"
      }`}
      style={{ backgroundColor: hex }}
    />
  );
}

function TwoColorFormulaChip({
  first,
  second,
  resultName,
  resultHex,
}: {
  first: PaintColorName;
  second: PaintColorName;
  resultName: string;
  resultHex: string;
}) {
  const swatchA = PAINT_SWATCH_MAP[first];
  const swatchB = PAINT_SWATCH_MAP[second];
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#F472B6]/30 dark:border-[#EC4899]/30 bg-white/90 dark:bg-neutral-900/90 px-2 py-0.5 text-[11px] text-gray-800 dark:text-gray-200">
      <ColorDot
        hex={swatchA.hex}
        label={swatchA.name}
        needsBorder={swatchA.needsBorder}
      />
      <span>{first} +</span>
      <ColorDot
        hex={swatchB.hex}
        label={swatchB.name}
        needsBorder={swatchB.needsBorder}
      />
      <span>{second} =</span>
      <ColorDot hex={resultHex} label={resultName} />
      <span className="font-semibold">{resultName}</span>
    </span>
  );
}

export default function MixAndSaveTip({
  paintColor,
  mixResultName,
}: {
  paintColor?: PaintColorName;
  mixResultName?: PaintShadeName;
}) {
  const [expanded, setExpanded] = useState(false);

  const tips = paintColor ? getMixTipsForColor(paintColor) : [];
  const sourceRecipe =
    !paintColor && mixResultName ? getRecipeToMakeShade(mixResultName) : null;
  const visibleTips = expanded ? tips : tips.slice(0, 3);
  const hiddenCount = tips.length - visibleTips.length;

  return (
    <div className="rounded-lg border border-[#F472B6]/45 dark:border-[#EC4899]/40 bg-pink-50/75 dark:bg-pink-950/25 px-3 py-2 text-xs space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#EC4899] dark:text-[#F472B6]">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-[#F472B6] to-[#EC4899]"
          />
          Mix &amp; Save
        </span>
        <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
          No need to buy separately
        </span>
      </div>

      {paintColor ? (
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1.5">
            {visibleTips.map((tip) => (
              <span
                key={tip.partner}
                className="inline-flex items-center gap-1 rounded-md border border-[#F472B6]/30 dark:border-[#EC4899]/30 bg-white/90 dark:bg-neutral-900/90 px-2 py-0.5 text-[11px] text-gray-800 dark:text-gray-200"
              >
                <ColorDot
                  hex={tip.partnerHex}
                  label={tip.partner}
                  needsBorder={tip.partnerNeedsBorder}
                />
                <span>+ {tip.partner} =</span>
                <ColorDot hex={tip.resultHex} label={tip.resultName} />
                <span className="font-semibold">{tip.resultName}</span>
              </span>
            ))}
          </div>

          {tips.length > 3 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="text-[11px] font-semibold text-[#EC4899] dark:text-[#F472B6] hover:underline cursor-pointer"
            >
              {expanded ? "Show fewer mixes" : `+${hiddenCount} more mixes`}
            </button>
          )}
        </div>
      ) : sourceRecipe ? (
        <div className="flex flex-wrap gap-1.5">
          <TwoColorFormulaChip
            first={sourceRecipe.ingredients[0]}
            second={sourceRecipe.ingredients[1]}
            resultName={sourceRecipe.resultName}
            resultHex={sourceRecipe.resultHex}
          />
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {MULTI_SET_HIGHLIGHTS.map((item) => (
            <TwoColorFormulaChip
              key={`${item.first}-${item.second}`}
              first={item.first}
              second={item.second}
              resultName={item.resultName}
              resultHex={item.resultHex}
            />
          ))}
        </div>
      )}
    </div>
  );
}
