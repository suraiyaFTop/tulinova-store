"use client";

import Link from "next/link";
import { CART_STORAGE_KEY, CartItem, useLocalStorageState } from "@/lib/storage";

const EMPTY_CART: CartItem[] = [];

export default function CartNavLink() {
  const [cart] = useLocalStorageState<CartItem[]>(CART_STORAGE_KEY, EMPTY_CART);
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Link
      href="/cart"
      className="inline-flex items-center gap-1.5 hover:underline text-sm sm:text-base"
    >
      <span>Cart</span>
      <span className="inline-flex items-center justify-center rounded-full bg-white text-black px-2 py-0.5 text-xs font-bold min-w-[1.35rem]">
        {totalCount}
      </span>
    </Link>
  );
}
