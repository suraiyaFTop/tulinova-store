"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail("");
    setSubscribed(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setSubscribed(false);
    }, 3500);
  };

  return (
    <footer className="bg-gray-900 border-t border-gray-800 text-gray-300 px-4 sm:px-6 py-7">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Newsletter Signup Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 border-b border-gray-800">
          <div className="text-center md:text-left">
            <p className="text-sm font-bold text-white">
              Stay inspired with TuliNova
            </p>
            <p className="text-xs text-gray-400">
              Get studio tips, new painting drops &amp; seasonal promo codes.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1.5">
            <form
              onSubmit={handleSubscribe}
              className="flex w-full sm:w-auto gap-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="flex-1 sm:w-56 min-w-0 rounded-lg border border-gray-700 bg-gray-950 px-3 py-1.5 text-sm text-white placeholder:text-gray-500 focus:border-[#F472B6] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#F472B6] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1 rounded-full border border-emerald-700/80 bg-emerald-950/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-300"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3 w-3"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.704 5.29a1 1 0 010 1.42l-7.2 7.2a1 1 0 01-1.415 0l-3.6-3.6a1 1 0 111.414-1.42l2.893 2.894 6.493-6.494a1 1 0 011.415 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Subscribed! Thanks for joining.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-center sm:text-left">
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
      </div>
    </footer>
  );
}
