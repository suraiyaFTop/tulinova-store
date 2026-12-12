export type PaintColorName =
  | "Red"
  | "Yellow"
  | "Blue"
  | "Green"
  | "Orange"
  | "Purple"
  | "White"
  | "Black";

export type PaintShadeName =
  | PaintColorName
  | "Brown"
  | "Dark Brown"
  | "Olive Brown"
  | "Lime Green"
  | "Teal"
  | "Coral"
  | "Magenta"
  | "Pink"
  | "Sky Blue"
  | "Mint Green"
  | "Grey"
  | "Maroon";

export type MixCategory =
  | "Primary"
  | "Earth"
  | "Tertiary"
  | "Tints & Shades";

export interface PaintSwatch {
  name: PaintColorName;
  productLabel: string;
  hex: string;
  needsBorder?: boolean;
}

export interface ColorMixResult {
  colorA: PaintColorName;
  colorB: PaintColorName;
  resultName: string;
  resultHex: string;
  category: MixCategory | "Custom Blend" | "Pure Shade";
  isExactRecipe: boolean;
}

export interface MixTipItem {
  partner: PaintColorName;
  partnerHex: string;
  partnerNeedsBorder?: boolean;
  resultName: string;
  resultHex: string;
  category: MixCategory;
}

export const PAINT_PALETTE: PaintSwatch[] = [
  { name: "Red", productLabel: "Crimson Red", hex: "#EF4444" },
  { name: "Yellow", productLabel: "Cadmium Yellow", hex: "#FACC15" },
  { name: "Blue", productLabel: "Cobalt Blue", hex: "#2563EB" },
  { name: "Green", productLabel: "Viridian Green", hex: "#16A34A" },
  { name: "Orange", productLabel: "Tangerine Orange", hex: "#F97316" },
  { name: "Purple", productLabel: "Royal Purple", hex: "#9333EA" },
  {
    name: "White",
    productLabel: "Titanium White",
    hex: "#FFFFFF",
    needsBorder: true,
  },
  {
    name: "Black",
    productLabel: "Mars Black",
    hex: "#171717",
    needsBorder: true,
  },
];

export const PAINT_SWATCH_MAP: Record<PaintColorName, PaintSwatch> =
  Object.fromEntries(
    PAINT_PALETTE.map((swatch) => [swatch.name, swatch])
  ) as Record<PaintColorName, PaintSwatch>;

function makeMixKey(a: PaintColorName, b: PaintColorName): string {
  return [a, b].sort((x, y) => x.localeCompare(y)).join("+");
}

interface MixRuleDefinition {
  pair: [PaintColorName, PaintColorName];
  resultName: string;
  resultHex: string;
  category: MixCategory;
}

export const COLOR_MIX_RULES: MixRuleDefinition[] = [
  // Primary mixes
  {
    pair: ["Red", "Yellow"],
    resultName: "Orange",
    resultHex: "#F97316",
    category: "Primary",
  },
  {
    pair: ["Blue", "Yellow"],
    resultName: "Green",
    resultHex: "#16A34A",
    category: "Primary",
  },
  {
    pair: ["Red", "Blue"],
    resultName: "Purple",
    resultHex: "#9333EA",
    category: "Primary",
  },

  // Earth mixes
  {
    pair: ["Red", "Green"],
    resultName: "Brown",
    resultHex: "#78350F",
    category: "Earth",
  },
  {
    pair: ["Blue", "Orange"],
    resultName: "Dark Brown",
    resultHex: "#451A03",
    category: "Earth",
  },
  {
    pair: ["Yellow", "Purple"],
    resultName: "Olive Brown",
    resultHex: "#65621E",
    category: "Earth",
  },

  // Tertiary mixes
  {
    pair: ["Yellow", "Green"],
    resultName: "Lime Green",
    resultHex: "#84CC16",
    category: "Tertiary",
  },
  {
    pair: ["Blue", "Green"],
    resultName: "Teal",
    resultHex: "#0D9488",
    category: "Tertiary",
  },
  {
    pair: ["Red", "Orange"],
    resultName: "Coral",
    resultHex: "#FB7185",
    category: "Tertiary",
  },
  {
    pair: ["Red", "Purple"],
    resultName: "Magenta",
    resultHex: "#D946EF",
    category: "Tertiary",
  },

  // Tints & Shades
  {
    pair: ["Red", "White"],
    resultName: "Pink",
    resultHex: "#F472B6",
    category: "Tints & Shades",
  },
  {
    pair: ["Blue", "White"],
    resultName: "Sky Blue",
    resultHex: "#38BDF8",
    category: "Tints & Shades",
  },
  {
    pair: ["Green", "White"],
    resultName: "Mint Green",
    resultHex: "#6EE7B7",
    category: "Tints & Shades",
  },
  {
    pair: ["Black", "White"],
    resultName: "Grey",
    resultHex: "#9CA3AF",
    category: "Tints & Shades",
  },
  {
    pair: ["Red", "Black"],
    resultName: "Maroon",
    resultHex: "#7F1D1D",
    category: "Tints & Shades",
  },
];

/**
 * Order-independent lookup map keyed by sorted "ColorA+ColorB".
 */
export const COLOR_MIX_LOOKUP: Record<
  string,
  { resultName: string; resultHex: string; category: MixCategory }
> = Object.fromEntries(
  COLOR_MIX_RULES.map((rule) => [
    makeMixKey(rule.pair[0], rule.pair[1]),
    {
      resultName: rule.resultName,
      resultHex: rule.resultHex,
      category: rule.category,
    },
  ])
);

function blendHexColors(hexA: string, hexB: string): string {
  const parse = (hex: string) => {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const toHex = (n: number) =>
    Math.round(n).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex((r1 + r2) / 2)}${toHex((g1 + g2) / 2)}${toHex((b1 + b2) / 2)}`;
}

/**
 * Look up the mixed color result for any two paint colors (order-independent).
 * Falls back to a tint/shade/custom pigment blend for pairs outside the 15 named recipes.
 */
export function lookupColorMix(
  colorA: PaintColorName,
  colorB: PaintColorName
): ColorMixResult {
  if (colorA === colorB) {
    return {
      colorA,
      colorB,
      resultName: `Pure ${colorA}`,
      resultHex: PAINT_SWATCH_MAP[colorA].hex,
      category: "Pure Shade",
      isExactRecipe: false,
    };
  }

  const exact = COLOR_MIX_LOOKUP[makeMixKey(colorA, colorB)];
  if (exact) {
    return {
      colorA,
      colorB,
      resultName: exact.resultName,
      resultHex: exact.resultHex,
      category: exact.category,
      isExactRecipe: true,
    };
  }

  const blendedHex = blendHexColors(
    PAINT_SWATCH_MAP[colorA].hex,
    PAINT_SWATCH_MAP[colorB].hex
  );

  let customName = `${colorA}-${colorB} Blend`;
  if (colorA === "White" || colorB === "White") {
    const base = colorA === "White" ? colorB : colorA;
    customName = `Soft ${base}`;
  } else if (colorA === "Black" || colorB === "Black") {
    const base = colorA === "Black" ? colorB : colorA;
    customName = `Deep ${base}`;
  }

  return {
    colorA,
    colorB,
    resultName: customName,
    resultHex: blendedHex,
    category: "Custom Blend",
    isExactRecipe: false,
  };
}

/**
 * Return all third-color mixes that can be created using the given paint color.
 */
export function getMixTipsForColor(color: PaintColorName): MixTipItem[] {
  const tips: MixTipItem[] = [];
  for (const rule of COLOR_MIX_RULES) {
    const [first, second] = rule.pair;
    if (first === color || second === color) {
      const partner = first === color ? second : first;
      const partnerSwatch = PAINT_SWATCH_MAP[partner];
      tips.push({
        partner,
        partnerHex: partnerSwatch.hex,
        partnerNeedsBorder: partnerSwatch.needsBorder,
        resultName: rule.resultName,
        resultHex: rule.resultHex,
        category: rule.category,
      });
    }
  }
  return tips;
}

export interface MixSourceRecipe {
  ingredients: [PaintColorName, PaintColorName];
  resultName: PaintShadeName;
  resultHex: string;
  category: MixCategory;
}

/**
 * Find the base-color recipe that produces a secondary/mixed paint shade.
 */
export function getRecipeToMakeShade(
  targetShade: PaintShadeName
): MixSourceRecipe | null {
  const rule = COLOR_MIX_RULES.find((r) => r.resultName === targetShade);
  if (!rule) return null;
  return {
    ingredients: rule.pair,
    resultName: rule.resultName as PaintShadeName,
    resultHex: rule.resultHex,
    category: rule.category,
  };
}

/**
 * Check if the user's cart already contains both base colors needed to mix `targetShade`.
 */
export function findExistingMixPairInCart(
  targetShade: PaintShadeName,
  cartColors: Set<PaintColorName>
): MixSourceRecipe | null {
  for (const rule of COLOR_MIX_RULES) {
    if (
      rule.resultName === targetShade &&
      cartColors.has(rule.pair[0]) &&
      cartColors.has(rule.pair[1])
    ) {
      return {
        ingredients: rule.pair,
        resultName: rule.resultName as PaintShadeName,
        resultHex: rule.resultHex,
        category: rule.category,
      };
    }
  }
  return null;
}
