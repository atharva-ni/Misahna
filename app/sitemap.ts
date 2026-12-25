import type { MetadataRoute } from "next";
import { getAllProducts, getCategories } from "@/lib/catalog";
import { POLICY_PAGES } from "@/lib/policies";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const pages = ["", "/shop", "/about", "/contact", "/track-order"].map((p) => ({ url: `${site.url}${p}` }));
  return [
    ...pages,
    ...categories.map((c) => ({ url: `${site.url}/shop/${c.slug}` })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.handle}`, lastModified: p.updatedAt })),
    ...Object.keys(POLICY_PAGES).map((s) => ({ url: `${site.url}/policies/${s}` })),
  ];
}
