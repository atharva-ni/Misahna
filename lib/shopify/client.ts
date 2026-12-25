import "server-only";

const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const publicToken = process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN;
export const apiVersion = process.env.SHOPIFY_API_VERSION || "2026-10";

export const shopifyDomain = domain ?? "";
export const isShopifyConfigured = Boolean(domain && (privateToken || publicToken));

type FetchOptions = {
  /** Seconds to cache. Omit for no caching (carts). */
  revalidate?: number;
  tags?: string[];
};

export class ShopifyError extends Error {}

export async function storefront<T>(
  query: string,
  variables: Record<string, unknown> = {},
  opts: FetchOptions = {},
): Promise<T> {
  if (!isShopifyConfigured) throw new ShopifyError("Shopify is not configured");

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (privateToken) headers["Shopify-Storefront-Private-Token"] = privateToken;
  else headers["X-Shopify-Storefront-Access-Token"] = publicToken!;

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    ...(opts.revalidate !== undefined
      ? { next: { revalidate: opts.revalidate, tags: opts.tags } }
      : { cache: "no-store" as const }),
  });

  if (!res.ok) {
    throw new ShopifyError(`Shopify Storefront API ${res.status}: ${await res.text()}`);
  }
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) {
    throw new ShopifyError(json.errors.map((e) => e.message).join("; "));
  }
  return json.data as T;
}
