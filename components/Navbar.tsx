import Link from "next/link";
import CartNavLink from "./CartNavLink";
import DashboardNavLink from "./DashboardNavLink";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/kit-builder", label: "Custom Kit" },
  { href: "/guides", label: "Art Guide" },
  { href: "/orders", label: "Orders" },
  { href: "/about", label: "About" },
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" },
];

export default function Navbar() {
  return (
    <nav className="bg-black text-white border-b border-gray-800 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap lg:flex-nowrap justify-between items-center gap-x-4 gap-y-3">
      <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight shrink-0">
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-rose-500 via-amber-400 to-sky-500 text-xs font-extrabold text-black"
        >
          TN
        </span>
        <span>TuliNova</span>
      </Link>
      <div className="flex flex-wrap lg:flex-nowrap items-center gap-x-3 xl:gap-x-4 gap-y-2">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={
              link.href === "/kit-builder"
                ? "text-sm whitespace-nowrap font-semibold text-[#F9A8D4] hover:text-white hover:underline transition-colors"
                : "hover:underline text-sm whitespace-nowrap"
            }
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
