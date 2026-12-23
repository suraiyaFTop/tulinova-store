import Link from "next/link";
import CartNavLink from "./CartNavLink";
import DashboardNavLink from "./DashboardNavLink";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/guides", label: "Art Guide" },
  { href: "/orders", label: "Orders" },
  { href: "/about", label: "About" },
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" },
];

export default function Navbar() {
  return (
    <nav className="bg-black text-white border-b border-gray-800 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap justify-between items-center gap-x-4 gap-y-3">
      <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight shrink-0">
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-rose-500 via-amber-400 to-sky-500 text-xs font-extrabold text-black"
        >
          TN
        </span>
        <span>TuliNova</span>
      </Link>
      <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-5 gap-y-2">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="hover:underline text-sm sm:text-base whitespace-nowrap"
          >
            {link.label}
          </Link>
        ))}
        <DashboardNavLink />
        <CartNavLink />
        <ThemeToggle />
      </div>
    </nav>
  );
}
