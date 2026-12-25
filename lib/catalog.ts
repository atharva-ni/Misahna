import "server-only";
import { cache } from "react";
import { isShopifyConfigured, storefront } from "./shopify/client";
import {
  COLLECTION_HANDLES_QUERY,
  PRODUCT_QUERY,
  PRODUCTS_QUERY,
  RECOMMENDATIONS_QUERY,
} from "./shopify/queries";
import { normalizeProduct, type RawProduct } from "./shopify/normalize";
import { demoFeatured, demoProducts } from "./demo/data";
import { colourTitle, slugify } from "./format";
import { coloursOf, imagesForColour, sameColour, sizeOf, sortSizes, variantsInColour } from "./options";
import type { Product, ProductCard } from "./types";

const REVALIDATE = 60;
const TAGS = ["products"];

export const getAllProducts = cache(async (): Promise<Product[]> => {
  if (!isShopifyConfigured) return demoProducts;
  const out: Product[] = [];
  let cursor: string | null = null;
  do {
    const data: {
      products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: RawProduct[] };
    } = await storefront(PRODUCTS_QUERY, { cursor }, { revalidate: REVALIDATE, tags: TAGS });
    out.push(...data.products.nodes.map(normalizeProduct));
    cursor = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
  } while (cursor);
  return out;
});

export const getProduct = cache(async (handle: string): Promise<Product | null> => {
  if (!isShopifyConfigured) return demoProducts.find((p) => p.handle === handle) ?? null;
  const data = await storefront<{ product: RawProduct | null }>(
    PRODUCT_QUERY,
    { handle },
    { revalidate: REVALIDATE, tags: TAGS },
  );
  return data.product ? normalizeProduct(data.product) : null;
});

/** Split a product into one card per colour (or one card if it has no colours). */
export function productCards(product: Product): ProductCard[] {
  const colours = coloursOf(product);
  const list = colours.length ? colours : [null];
  return list
    .map((colour) => {
      const variants = variantsInColour(product, colour);
      if (!variants.length) return null;
      const cheapest = variants.reduce((a, b) => (b.price.amount < a.price.amount ? b : a));
      const sizes = sortSizes(
        variants.filter((v) => v.availableForSale).map((v) => sizeOf(v)).filter((s): s is string => !!s),
      );
      const images = imagesForColour(product, colour);
      const card: ProductCard = {
        key: `${product.handle}:${colour ?? ""}`,
        handle: product.handle,
        colour,
        title: colourTitle(product.title, colour),
        href: colour
          ? `/products/${product.handle}?colour=${encodeURIComponent(colour.toLowerCase())}`
          : `/products/${product.handle}`,
        image: images[0] ?? null,
        hoverImage: images[1] ?? null,
        colours,
        subtitle: subtitleOf(product),
        price: cheapest.price,
        compareAtPrice: cheapest.compareAtPrice,
        productType: product.productType,
        tags: product.tags,
        sizes,
        available: variants.some((v) => v.availableForSale),
        createdAt: product.createdAt,
      };
      return card;
    })
    .filter((c): c is ProductCard => c !== null);
}

/** "Cotton tshirt": the material and the product type, singular. */
function subtitleOf(product: Product): string {
  const type = product.productType.replace(/s$/i, "").toLowerCase();
  const material = product.material?.trim() ?? "";
  if (!type) return material;
  return material ? `${material.charAt(0).toUpperCase()}${material.slice(1).toLowerCase()} ${type}` : type.charAt(0).toUpperCase() + type.slice(1);
}

export type Category = { slug: string; name: string };

export async function getCategories(): Promise<Category[]> {
  const products = await getAllProducts();
  const names = [...new Set(products.map((p) => p.productType).filter(Boolean))];
  return names.map((name) => ({ slug: slugify(name), name }));
}

export type ShopQuery = {
  category?: string;
  colour?: string;
  size?: string;
  sort?: string;
  q?: string;
};

export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
] as const;

export async function getShop(query: ShopQuery) {
  const products = await getAllProducts();
  let cards = products.flatMap(productCards);

  const colours = [...new Set(cards.map((c) => c.colour).filter((c): c is string => !!c))];
  const sizes = sortSizes([...new Set(products.flatMap((p) => p.variants.map(sizeOf)).filter((s): s is string => !!s))]);

  if (query.category) cards = cards.filter((c) => slugify(c.productType) === query.category);
  if (query.colour) cards = cards.filter((c) => sameColour(c.colour, query.colour!));
  if (query.size) cards = cards.filter((c) => c.sizes.some((s) => s.toLowerCase() === query.size!.toLowerCase()));
  if (query.q) {
    const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
    cards = cards.filter((c) => {
      const hay = [c.title, c.productType, ...c.tags].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w) || hay.includes(w.replace(/s$/, "")));
    });
  }

  const sort = query.sort ?? "newest";
  cards = [...cards].sort((a, b) => {
    if (sort === "price-asc") return a.price.amount - b.price.amount;
    if (sort === "price-desc") return b.price.amount - a.price.amount;
    return b.createdAt.localeCompare(a.createdAt);
  });
  // Sold-out pieces go last.
  cards.sort((a, b) => Number(b.available) - Number(a.available));

  return { cards, colours, sizes };
}

export async function getFeatured(collectionHandle: string): Promise<ProductCard[]> {
  const products = await getAllProducts();
  const all = products.flatMap(productCards);

  if (!isShopifyConfigured) {
    return demoFeatured.map((k) => all.find((c) => c.key === k)).filter((c): c is ProductCard => !!c);
  }
  try {
    const data = await storefront<{ collection: { products: { nodes: { handle: string }[] } } | null }>(
      COLLECTION_HANDLES_QUERY,
      { handle: collectionHandle },
      { revalidate: REVALIDATE, tags: TAGS },
    );
    const handles = data.collection?.products.nodes.map((n) => n.handle) ?? [];
    if (handles.length) {
      return mix(handles.map((h) => all.filter((c) => c.handle === h))).slice(0, 4);
    }
  } catch {
    // Fall through to newest.
  }
  return all.filter((c) => c.available).slice(0, 4);
}

/** Take one card from each group in turn, so a row shows variety. */
function mix(groups: ProductCard[][]): ProductCard[] {
  const out: ProductCard[] = [];
  const max = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < max; i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}

/** "Wear it with": Shopify recommendations, topped up with other product types. */
export async function getPairings(product: Product, colour: string | null): Promise<ProductCard[]> {
  const products = await getAllProducts();
  let handles: string[] = [];
  if (isShopifyConfigured) {
    try {
      const data = await storefront<{
        complementary: { handle: string }[] | null;
        related: { handle: string }[] | null;
      }>(RECOMMENDATIONS_QUERY, { productId: product.id }, { revalidate: REVALIDATE, tags: TAGS });
      handles = [...(data.complementary ?? []), ...(data.related ?? [])].map((p) => p.handle);
    } catch {
      handles = [];
    }
  }
  const others = products
    .filter((p) => p.handle !== product.handle)
    .sort((a, b) => Number(a.productType === product.productType) - Number(b.productType === product.productType));
  const ordered = [
    ...handles.map((h) => products.find((p) => p.handle === h)).filter((p): p is Product => !!p),
    ...others,
  ].filter((p, i, arr) => p.handle !== product.handle && arr.findIndex((q) => q.handle === p.handle) === i);

  // Lead with colours that differ from the one being viewed.
  const groups = ordered.map((p) =>
    productCards(p)
      .filter((c) => c.available)
      .sort((a, b) => Number(sameColour(a.colour, colour)) - Number(sameColour(b.colour, colour))),
  );
  return mix(groups).slice(0, 4);
}

/**
 * Cards for a home page product section: the collection's pieces when it
 * exists, otherwise the newest available ones.
 */
export async function getCollectionCards(collectionHandle: string, limit: number): Promise<ProductCard[]> {
  const products = await getAllProducts();
  const all = products.flatMap(productCards);
  if (isShopifyConfigured && collectionHandle) {
    try {
      const data = await storefront<{ collection: { products: { nodes: { handle: string }[] } } | null }>(
        COLLECTION_HANDLES_QUERY,
        { handle: collectionHandle },
        { revalidate: REVALIDATE, tags: TAGS },
      );
      const handles = data.collection?.products.nodes.map((n) => n.handle) ?? [];
      if (handles.length) return mix(handles.map((h) => all.filter((c) => c.handle === h))).slice(0, limit);
    } catch {
      // Fall through to newest.
    }
  }
  const byNewest = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return mix(groupBy(byNewest.filter((c) => c.available), (c) => c.handle)).slice(0, limit);
}

function groupBy<T>(items: T[], key: (t: T) => string): T[][] {
  const map = new Map<string, T[]>();
  for (const i of items) map.set(key(i), [...(map.get(key(i)) ?? []), i]);
  return [...map.values()];
}
