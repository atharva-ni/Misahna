import type { Money } from "./types";

export function formatMoney(m: Money): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: m.currencyCode || "INR",
    minimumFractionDigits: m.amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(m.amount);
}

export function percentOff(price: Money, compareAt: Money | null): number {
  if (!compareAt || compareAt.amount <= price.amount) return 0;
  return Math.round((1 - price.amount / compareAt.amount) * 100);
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "Tshirt" in "Black" → "Black tshirt" (the design's sentence case). */
export function colourTitle(title: string, colour: string | null): string {
  if (!colour) return title;
  if (title.toLowerCase().includes(colour.toLowerCase())) return title;
  return `${colour} ${title.charAt(0).toLowerCase()}${title.slice(1)}`;
}
