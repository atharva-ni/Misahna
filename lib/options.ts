import type { Product, ShopImage, Variant } from "./types";

const COLOUR_KEYS = ["colour", "color"];
const SIZE_KEYS = ["size"];
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL", "4XL"];

const SWATCHES: Record<string, string> = {
  white: "#FFFFFF",
  beige: "#CFC09F",
  black: "#000000",
  bone: "#F1EDE6",
  stone: "#6B645A",
  grey: "#9A9A9A",
  gray: "#9A9A9A",
  brown: "#6B4B32",
  navy: "#1F2A44",
  olive: "#6B6B3A",
  red: "#8E2F25",
  green: "#3E5A3A",
  blue: "#3A5A8A",
  cream: "#F3EBDD",
};

export function swatch(colour: string): string {
  return SWATCHES[colour.toLowerCase()] ?? "#D9D4CC";
}

function pick(v: Variant, keys: string[]): string | null {
  for (const [k, val] of Object.entries(v.options)) {
    if (keys.includes(k.toLowerCase())) return val;
  }
  return null;
}

export const colourOf = (v: Variant) => pick(v, COLOUR_KEYS);
export const sizeOf = (v: Variant) => pick(v, SIZE_KEYS);

export function optionName(product: Product, kind: "colour" | "size"): string | null {
  const keys = kind === "colour" ? COLOUR_KEYS : SIZE_KEYS;
  return product.options.find((o) => keys.includes(o.name.toLowerCase()))?.name ?? null;
}

export function coloursOf(product: Product): string[] {
  const name = optionName(product, "colour");
  return name ? product.options.find((o) => o.name === name)!.values : [];
}

export function sizesOf(product: Product): string[] {
  const name = optionName(product, "size");
  const values = name ? product.options.find((o) => o.name === name)!.values : [];
  return sortSizes(values);
}

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.toUpperCase());
    if (ia === -1 && ib === -1) return a.localeCompare(b, undefined, { numeric: true });
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

export const sameColour = (a: string | null, b: string | null) =>
  (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

export function variantsInColour(product: Product, colour: string | null): Variant[] {
  if (!colour) return product.variants;
  return product.variants.filter((v) => sameColour(colourOf(v), colour));
}

/**
 * Images for one colour: the colour's variant images first, then any product
 * image whose alt text names the colour. Falls back to every image.
 */
export function imagesForColour(product: Product, colour: string | null): ShopImage[] {
  if (!colour) return product.images;
  const seen = new Set<string>();
  const out: ShopImage[] = [];
  const add = (img: ShopImage | null) => {
    if (img && !seen.has(img.url)) {
      seen.add(img.url);
      out.push(img);
    }
  };
  variantsInColour(product, colour).forEach((v) => add(v.image));
  const c = colour.toLowerCase();
  product.images.filter((i) => i.altText?.toLowerCase().includes(c)).forEach(add);
  return out.length ? out : product.images;
}
