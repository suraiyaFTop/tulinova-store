import Link from "next/link";

export const metadata = {
  title: "404 — Page Not Found | TuliNova",
  description:
    "The page you are looking for could not be found. Return to TuliNova Home or browse our art supplies.",
};

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto my-8 sm:my-14">
      <section className="rounded-3xl border border-[#F472B6]/35 dark:border-[#EC4899]/30 bg-gradient-to-br from-[#fdf8f4] via-[#fcf2f6] to-[#f3f0fa] dark:from-[#1f171b] dark:via-[#1a151c] dark:to-[#141720] p-8 sm:p-14 text-center shadow-sm space-y-7">
        {/* Minimalist Blank Canvas Illustration */}
        <div className="mx-auto flex flex-col items-center">
          <div className="relative flex h-40 w-52 sm:h-44 sm:w-60 items-center justify-center rounded-xl border-4 border-amber-800/40 dark:border-amber-700/45 bg-white dark:bg-neutral-900 shadow-inner">
            <div className="absolute inset-2.5 rounded-md border border-dashed border-[#F472B6]/55 dark:border-[#EC4899]/45" />
            <div className="relative z-10 flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-50 dark:bg-pink-950/60 border border-[#F472B6]/40 text-[#DB2777] dark:text-[#F472B6]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z" />
                  <path d="M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7" />
                  <path d="M14.5 17.5 4.5 15" />
                </svg>
              </span>
              <span className="font-mono text-3xl font-extrabold tracking-widest text-[#DB2777] dark:text-[#F472B6]">
                404
              </span>
            </div>
          </div>
          {/* Tiny easel legs hint */}
          <div aria-hidden="true" className="flex items-start gap-16 -mt-0.5">
            <span className="h-4 w-1.5 -rotate-12 rounded-b bg-amber-800/35 dark:bg-amber-700/40" />
            <span className="h-4 w-1.5 rotate-12 rounded-b bg-amber-800/35 dark:bg-amber-700/40" />
          </div>
        </div>

        {/* Copy */}
        <div className="space-y-3 max-w-xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-neutral-900/90 border border-[#F472B6]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6]">
            TuliNova Art Studio
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white leading-snug">
            Oops! This canvas is blank &mdash; Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
            The link you followed may be moved, mistyped, or no longer on display.
            Head back to our gallery or explore fresh art supplies to start your
            next piece.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="rounded-xl bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#F472B6] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            &larr; Return Home
          </Link>
          <Link
            href="/shop"
            className="rounded-xl border border-[#F472B6]/60 bg-white/90 dark:bg-neutral-900/80 px-6 py-2.5 text-sm font-semibold text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors"
          >
            Browse Shop
          </Link>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400">
          Looking for color tools or studio tips? Visit the{" "}
          <Link
            href="/guides"
            className="font-semibold text-[#DB2777] dark:text-[#F472B6] underline underline-offset-2 hover:opacity-80"
          >
            Art Guide
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
