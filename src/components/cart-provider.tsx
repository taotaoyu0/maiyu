"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { CART_STORAGE_KEY, MAX_CART_QUANTITY, cartTotals, type CartItem } from "@/lib/cart";

const EMPTY_CART: CartItem[] = [];
const noopSubscribe = () => () => {};

let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

function getSnapshot(): CartItem[] {
  if (cache === null) cache = readStorage();
  return cache;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CART_STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: CartItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable in private mode; the cart still works in memory.
  }
  listeners.forEach((listener) => listener());
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (item: CartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const addItem = useCallback((item: CartItem) => {
    commit([...getSnapshot(), item]);
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    commit(getSnapshot().map((item) => item.id === id
      ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, quantity)) }
      : item));
  }, []);

  const removeItem = useCallback((id: string) => {
    commit(getSnapshot().filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    commit([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const { count, subtotal } = cartTotals(items);
    return { items, count, subtotal, hydrated, addItem, updateQuantity, removeItem, clearCart };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
