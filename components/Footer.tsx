import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 text-gray-300 px-4 sm:px-6 py-6 mt-10">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-center sm:text-left">
        <p>© 2026 TuliNova — Online Painting &amp; Art Supplies Store</p>
        <div className="flex flex-wrap justify-center sm:justify-end items-center gap-x-4 gap-y-2">
          <Link href="/shop" className="hover:text-white hover:underline">
            Shop Catalog
          </Link>
          <Link href="/guides" className="hover:text-white hover:underline">
            Art Guide
          </Link>
          <Link href="/cart" className="hover:text-white hover:underline">
            Cart
          </Link>
          <Link href="/orders" className="hover:text-white hover:underline">
            Orders &amp; Requests
          </Link>
          <Link href="/about" className="hover:text-white hover:underline">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
