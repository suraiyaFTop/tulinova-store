"use client";

import { DEFAULT_FRAME_PRICE, FramingOption, formatBDT } from "@/lib/storage";

export default function FramingSelector({
  basePrice,
  framePrice = DEFAULT_FRAME_PRICE,
  value,
  onChange,
}: {
  basePrice: number;
  framePrice?: number;
  value: FramingOption;
  onChange: (next: FramingOption) => void;
}) {
  const options: {
    option: FramingOption;
    label: string;
    subtitle: string;
    price: number;
  }[] = [
    {
      option: "Unframed",
      label: "Unframed",
      subtitle: "Stretched canvas only",
      price: basePrice,
    },
    {
      option: "Framed",
      label: `Framed (+${formatBDT(framePrice)})`,
      subtitle: "Ready-to-hang wooden frame",
      price: basePrice + framePrice,
    },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
          Framing Option
        </span>
        <span className="text-xs font-medium text-[#DB2777] dark:text-[#F472B6]">
          Selected: {value}
        </span>
      </div>
      <div
        role="radiogroup"
        aria-label="Framing option"
        className="grid grid-cols-2 gap-2.5"
      >
        {options.map(({ option, label, subtitle, price }) => {
          const isSelected = value === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option)}
              className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                isSelected
                  ? "border-[#EC4899] bg-pink-50 dark:bg-pink-950/35 ring-2 ring-[#F472B6]/45"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-950 hover:border-[#F472B6]/70"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 rounded-full border shrink-0 flex items-center justify-center ${
                    isSelected
                      ? "border-[#EC4899] bg-[#EC4899]"
                      : "border-gray-400 dark:border-gray-500"
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                {subtitle}
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-900 dark:text-gray-100">
                {formatBDT(price)}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
