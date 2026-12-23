"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import ColorMixingLab from "./ColorMixingLab";
import { DEFAULT_ART_PRODUCTS } from "@/lib/catalog";
import {
  ArtProduct,
  CART_STORAGE_KEY,
  CartItem,
  PRODUCTS_STORAGE_KEY,
  ensureProductsSeeded,
  hasStorageKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PRODUCTS: ArtProduct[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_SUBSCRIBE = () => () => {};

export default function ArtGuideColorLab() {
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [storedProducts] = useLocalStorageState<ArtProduct[]>(
    PRODUCTS_STORAGE_KEY,
    EMPTY_PRODUCTS
  );
  const [, setCart] = useLocalStorageState<CartItem[]>(
    CART_STORAGE_KEY,
    EMPTY_CART
  );

  useEffect(() => {
    ensureProductsSeeded(DEFAULT_ART_PRODUCTS);
  }, []);

  const products = useMemo(() => {
    if (!isClient) return DEFAULT_ART_PRODUCTS;
    if (storedProducts.length === 0 && !hasStorageKey(PRODUCTS_STORAGE_KEY)) {
      return DEFAULT_ART_PRODUCTS;
    }
    return storedProducts;
  }, [isClient, storedProducts]);

  const handleAddBothToCart = (productA: ArtProduct, productB: ArtProduct) => {
    const validItems = [productA, productB].filter(
      (product) => product.stockStatus !== "Out of Stock" && product.stock > 0
    );
    if (validItems.length === 0) return;

    setCart((prev) => {
      const next = [...prev];
      for (const product of validItems) {
        const index = next.findIndex(
          (item) => item.productId === product.id && !item.framing
        );
        const totalInCart = next
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (totalInCart >= product.stock) continue;
        if (index >= 0) {
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + 1,
          };
        } else {
          next.push({
            productId: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            quantity: 1,
          });
        }
      }
      return next;
    });
  };

  return (
    <ColorMixingLab
      products={products}
      onAddBothToCart={handleAddBothToCart}
    />
  );
}
