import Link from "next/link";

export default function About() {
  return (
    <div className="max-w-3xl mx-auto mt-10 space-y-4">
      <h1 className="text-3xl font-bold">About TuliNova</h1>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
        TuliNova is an online painting and art supplies store crafted for studio
        artists, hobbyists, and art students. From heavy-body acrylic paints and
        triple-primed canvases to precision Taklon brushes and hardwood studio
        easels, TuliNova brings curated creative essentials together in one place.
      </p>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
        Browse the catalog, manage your shopping cart and orders, or submit
        custom canvas and commission requests—with all store data saved right in
        your browser&apos;s localStorage.
      </p>
      <div className="pt-2 flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-200"
        >
          Browse Art Catalog
        </Link>
        <Link
          href="/orders"
          className="border border-gray-300 dark:border-gray-700 px-4 py-2 rounded text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
        >
          Orders &amp; Custom Requests
        </Link>
      </div>
    </div>
  );
}
