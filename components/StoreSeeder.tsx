"use client";

import { useEffect } from "react";
import {
  DEFAULT_ART_PRODUCTS,
  DEFAULT_SAMPLE_ORDERS,
} from "@/lib/catalog";
import {
  ORDERS_STORAGE_KEY,
  ensureProductsSeeded,
  hasStorageKey,
  writeStorage,
} from "@/lib/storage";

export default function StoreSeeder() {
  useEffect(() => {
    ensureProductsSeeded(DEFAULT_ART_PRODUCTS);
    if (!hasStorageKey(ORDERS_STORAGE_KEY)) {
      writeStorage(ORDERS_STORAGE_KEY, DEFAULT_SAMPLE_ORDERS);
    }
  }, []);

  return null;
}
