"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CartNavLink from "./CartNavLink";
import DashboardNavLink from "./DashboardNavLink";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/kit-builder", label: "Custom Kit" },
  { href: "/guides", label: "Art Guide" },
  { href: "/community-support", label: "TuliNova Support" },
  { href: "/orders", label: "Orders" },
  { href: "/about", label: "About" },
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" },
];

export default function Navbar() {
  const pathname = usePathname();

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
        {NAV_LINKS.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? "font-bold text-[#F472B6] underline decoration-[#EC4899] decoration-2 underline-offset-4"
                  : link.href === "/kit-builder"
                    ? "font-semibold text-[#F9A8D4] hover:text-white hover:underline"
                    : "text-gray-200 hover:text-white hover:underline"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        <DashboardNavLink />
        <CartNavLink />
        <ThemeToggle />
      </div>
    </nav>
  );
}
