import Link from "next/link";
import HomeShowcase from "@/components/HomeShowcase";
import HomeStoreStats from "@/components/HomeStoreStats";
import { FEATURED_COLLECTIONS } from "@/lib/catalog";

const STUDIO_PERKS = [
  {
    title: "Curated Studio Quality",
    dotClass: "bg-rose-400",
    description:
      "Lightfast acrylic pigments, kiln-dried stretched cotton canvases, and precision brushes selected for every skill level.",
  },
  {
    title: "Instant Browser Persistence",
    dotClass: "bg-amber-400",
    description:
      "Your cart, orders, custom art requests, and account stay saved across refreshes via localStorage.",
  },
  {
    title: "Custom Canvas & Commissions",
    dotClass: "bg-sky-400",
    description:
      "Need a custom canvas size or bulk studio supply kit? Submit and track requests in My Orders.",
  },
];

export default function Home() {
  return (
    <div className="-mx-6 -mt-6 md:-mx-8 md:-mt-8">
      {/* Full-Width Hero Banner */}
      <section className="relative w-full min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] flex items-center overflow-hidden bg-neutral-900">
        <img
          src="/images/painting-misty-mountains.jpg"
          alt="Atmospheric misty green mountain ridges painting from the TuliNova collection"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20"
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 md:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-gradient-to-r from-rose-400 to-amber-300"
                />
                TuliNova Art Studio
              </span>
              <span className="text-xs font-medium text-white/85">
                Free shipping over ৳2,000
              </span>
            </div>

            <div className="space-y-3.5">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.1] text-white drop-shadow-sm">
                Bring every canvas{" "}
                <span className="bg-gradient-to-r from-[#F9A8D4] via-rose-300 to-amber-200 bg-clip-text text-transparent">
                  softly to life
                </span>
              </h1>
              <p className="max-w-xl text-base sm:text-lg text-white/90 leading-relaxed drop-shadow-xs">
                Studio-grade acrylics, stretched cotton canvases, fine brushes,
                and original calligraphy &amp; landscape wall art—crafted to
                elevate your creative space.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalog-showcase"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-6 py-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity shadow-md"
              >
                Shop Art Supplies &rarr;
              </a>
              <Link
                href="/shop?category=Paintings"
                className="inline-flex items-center justify-center rounded-xl border border-white/40 bg-white/15 backdrop-blur-xs px-6 py-3 text-sm font-semibold text-white hover:bg-white hover:text-gray-900 transition-colors"
              >
                Explore Wall Art
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-rose-400"
                />
                Studio-grade pigments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-amber-300"
                />
                100% cotton canvases
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-300"
                />
                Preview art on your wall
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 md:px-8 pt-12 space-y-14">

      {/* Featured Categories */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
              Browse by Medium
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
          >
            View full catalog &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {FEATURED_COLLECTIONS.map((col) => (
            <Link
              key={col.title}
              href={col.href}
              className="group rounded-2xl border border-gray-200/90 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-xs hover:shadow-md hover:border-[#F472B6]/60 dark:hover:border-[#EC4899]/50 transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f8f3ef] dark:bg-neutral-800">
                <img
                  src={col.image}
                  alt={col.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${
                    col.imagePosition ?? "object-center"
                  } transition-transform duration-500 group-hover:scale-105`}
                />
                <div
                  className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${col.swatchClass}`}
                />
              </div>
              <div className="p-4 flex-grow flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    {col.itemCountLabel}
                  </span>
                  <h3 className="mt-0.5 text-base font-bold group-hover:text-[#DB2777] dark:group-hover:text-[#F472B6] transition-colors">
                    {col.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                    {col.tagline}
                  </p>
                </div>
                <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 group-hover:translate-x-0.5 transition-transform inline-block">
                  Shop {col.title} &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Best-Selling Products + Interactive Color Mixing Lab */}
      <HomeShowcase />

      {/* Live Store Stats from localStorage */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Your Studio Snapshot
          </h2>
          <Link
            href="/orders"
            className="text-sm font-semibold underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
          >
            My Orders &amp; Requests &rarr;
          </Link>
        </div>
        <HomeStoreStats />
      </section>

      {/* Studio Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STUDIO_PERKS.map((perk) => (
          <div
            key={perk.title}
            className="rounded-2xl border border-gray-200/90 dark:border-gray-800 bg-[#fcfaf8] dark:bg-neutral-900 p-6 space-y-2"
          >
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${perk.dotClass}`}
              />
              <h3 className="font-bold text-base">{perk.title}</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {perk.description}
            </p>
          </div>
        ))}
      </section>
      </div>
    </div>
  );
}
