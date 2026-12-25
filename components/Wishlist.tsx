"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Money, ShopImage } from "@/lib/types";
import { HeartIcon } from "./icons";

export type WishItem = {
  key: string;
  href: string;
  title: string;
  image: ShopImage | null;
  price: Money;
  compareAtPrice: Money | null;
};

type Ctx = {
  items: WishItem[];
  ready: boolean;
  has: (key: string) => boolean;
  toggle: (item: WishItem) => void;
};

const WishlistContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "misahna:wishlist";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  const toggle = useCallback((item: WishItem) => {
    setItems((prev) => {
      const next = prev.some((i) => i.key === item.key)
        ? prev.filter((i) => i.key !== item.key)
        : [item, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({ items, ready, has: (key) => items.some((i) => i.key === key), toggle }),
    [items, ready, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}

export function WishlistButton({ item, variant = "card" }: { item: WishItem; variant?: "card" | "box" }) {
  const { has, toggle } = useWishlist();
  const saved = has(item.key);
  return (
    <button
      type="button"
      className={variant === "card" ? "wish-card" : "wish-box"}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
