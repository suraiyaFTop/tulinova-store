"use client";

import { useEffect } from "react";
import {
  DEFAULT_ART_PRODUCTS,
  DEFAULT_SAMPLE_ORDERS,
} from "@/lib/catalog";
import {
  ORDERS_STORAGE_KEY,
  PRODUCTS_STORAGE_KEY,
  hasStorageKey,
  writeStorage,
} from "@/lib/storage";

export default function StoreSeeder() {
  useEffect(() => {
    if (!hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      writeStorage(PRODUCTS_STORAGE_KEY, DEFAULT_ART_PRODUCTS);
    }
    if (!hasStorageKey(ORDERS_STORAGE_KEY)) {
      writeStorage(ORDERS_STORAGE_KEY, DEFAULT_SAMPLE_ORDERS);
    }
  }, []);

  return null;
}
