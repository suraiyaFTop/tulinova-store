import Link from "next/link";
import HomeStoreStats from "@/components/HomeStoreStats";
import { FEATURED_COLLECTIONS } from "@/lib/catalog";

const STUDIO_PERKS = [
  {
    title: "Curated Studio Quality",
    description:
      "Lightfast acrylic pigments, kiln-dried stretched cotton canvases, and precision brushes.",
  },
  {
    title: "Instant Browser Persistence",
    description:
      "Your cart, orders, custom art requests, and account stay saved across refreshes via localStorage.",
  },
  {
    title: "Custom Canvas & Commissions",
    description:
      "Need a custom canvas size or bulk studio supply kit? Submit and track requests in My Orders.",
  },
];

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-10">
      {/* Art-Supplies E-Commerce Hero Banner */}
      <section className="rounded-xl bg-black text-white p-8 md:p-10 border border-gray-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
            TuliNova Art Store
          </span>
          <span className="text-xs text-gray-400">
            Free studio shipping on orders over ৳2,000
          </span>
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">
          Online Painting &amp; Art Supplies Store
        </h1>
        <p className="mt-3 max-w-2xl text-gray-300 text-base sm:text-lg leading-relaxed">
          Discover studio-grade acrylic paints, triple-primed canvases,
          sketchbooks, fine brushes, and hardwood easels—crafted to bring every
          creative vision to life.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-gray-200 transition-colors"
          >
            Shop Art Supplies
          </Link>
          <Link
            href="/cart"
            className="rounded border border-gray-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-900 transition-colors"
          >
            View Cart &amp; Checkout
          </Link>
          <Link
            href="/orders"
            className="rounded border border-gray-700 px-5 py-2.5 text-sm font-semibold text-gray-200 hover:bg-gray-900 transition-colors"
          >
            My Orders &amp; Requests
          </Link>
        </div>
      </section>

      {/* Live Store Stats from localStorage */}
      <HomeStoreStats />

      {/* Featured Art Collections */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold">Featured Art Collections</h2>
          <Link href="/shop" className="text-sm font-semibold underline">
            View full catalog &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_COLLECTIONS.map((col) => (
            <Link
              key={col.category}
              href={`/shop?category=${encodeURIComponent(col.category)}`}
              className="group rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 overflow-hidden hover:border-black dark:hover:border-gray-500 transition-colors flex flex-col"
            >
              <div
                className={`h-2.5 w-full bg-gradient-to-r ${col.swatchClass}`}
              />
              <div className="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {col.itemCountLabel}
                  </span>
                  <h3 className="mt-1 text-lg font-bold group-hover:underline">
                    {col.category}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {col.tagline}
                  </p>
                </div>
                <span className="mt-4 inline-block text-sm font-semibold">
                  Explore collection &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Studio Highlights & Account Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STUDIO_PERKS.map((perk) => (
          <div
            key={perk.title}
            className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900 p-5"
          >
            <h3 className="font-bold text-base">{perk.title}</h3>
            <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {perk.description}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
