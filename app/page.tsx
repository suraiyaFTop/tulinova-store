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
    <div className="max-w-6xl mx-auto mt-2 space-y-14">
      {/* Artistic Editorial Hero Section */}
      <section className="rounded-3xl bg-gradient-to-br from-[#fdf8f4] via-[#fcf2f6] to-[#f3f0fa] dark:from-[#1f171b] dark:via-[#1a151c] dark:to-[#141720] border border-[#f472b6]/25 dark:border-[#ec4899]/25 p-6 sm:p-10 lg:p-12 shadow-xs overflow-hidden relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-rose-300/20 dark:bg-rose-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-200/25 dark:bg-amber-500/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-neutral-900/90 border border-[#f472b6]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6] shadow-xs">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                />
                TuliNova Art Studio
              </span>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                Free shipping over ৳2,000
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-gray-900 dark:text-white">
                Bring every canvas{" "}
                <span className="bg-gradient-to-r from-[#DB2777] via-rose-500 to-amber-500 bg-clip-text text-transparent">
                  softly to life
                </span>
              </h1>
              <p className="max-w-xl text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                Discover luminous acrylic paints, triple-primed cotton canvases,
                fine watercolor brushes, heavyweight sketchbooks, and heirloom
                wooden easels—thoughtfully curated for modern artists.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-xl bg-gray-900 dark:bg-white px-6 py-3 text-sm font-semibold text-white dark:text-gray-900 hover:bg-[#DB2777] dark:hover:bg-[#F472B6] hover:text-white transition-colors shadow-sm"
              >
                Shop Now &rarr;
              </Link>
              <a
                href="#color-mixing-lab"
                className="inline-flex items-center justify-center rounded-xl border border-[#f472b6]/60 bg-white/80 dark:bg-neutral-900/70 px-6 py-3 text-sm font-semibold text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors"
              >
                Color Mixing Lab
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-gray-600 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                Studio-grade pigments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                100% cotton canvases
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Custom commissions
              </span>
            </div>
          </div>

          {/* Hero Banner Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-white/80 dark:border-white/10 shadow-lg aspect-[16/11] bg-[#f8f3ef] dark:bg-neutral-800">
              <img
                src="/images/hero-studio.jpg"
                alt="Sunlit TuliNova artist studio table with acrylic paint tubes, mixing palette, watercolor brushes, sketchbook, and stretched canvas"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm border border-white/60 dark:border-gray-700/60 px-4 py-2.5 shadow-sm">
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">
                    New Season Studio Essentials
                  </p>
                  <p className="text-[11px] text-gray-600 dark:text-gray-300">
                    Acrylics, brushes, canvases &amp; mixable primary hues
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="text-xs font-bold text-[#DB2777] dark:text-[#F472B6] hover:underline whitespace-nowrap"
                >
                  Explore &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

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
  );
}
