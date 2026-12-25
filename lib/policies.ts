import "server-only";
import { isShopifyConfigured, storefront } from "./shopify/client";
import { POLICIES_QUERY } from "./shopify/queries";
import { site } from "./site";
import type { Policy } from "./types";

export const POLICY_PAGES = {
  shipping: { label: "Shipping", shopifyKey: "shippingPolicy" },
  "returns-and-cancellation": { label: "Returns and cancellation", shopifyKey: "refundPolicy" },
  privacy: { label: "Privacy", shopifyKey: "privacyPolicy" },
  terms: { label: "Terms", shopifyKey: "termsOfService" },
} as const;

export type PolicySlug = keyof typeof POLICY_PAGES;

const contactLine = `For any question, write to ${site.email} or WhatsApp ${site.phoneDisplay}.`;

// Shown until the policy is written in Shopify (Settings > Policies).
// Only states facts from the requirements form; the rest is for Misahna to confirm.
const fallback: Record<PolicySlug, Policy> = {
  shipping: {
    title: "Shipping",
    isHtml: false,
    body: [
      "We deliver across India with Delhivery.",
      "Orders arrive 3 to 6 days after you order.",
      `Delivery is free on orders over ₹${site.freeDeliveryOver}.`,
      "When your order ships, we email you a link to track it.",
      contactLine,
    ].join("\n\n"),
  },
  "returns-and-cancellation": {
    title: "Returns and cancellation",
    isHtml: false,
    body: ["Our full returns and cancellation policy is being finalised.", contactLine].join("\n\n"),
  },
  privacy: {
    title: "Privacy",
    isHtml: false,
    body: ["Our full privacy policy is being finalised.", contactLine].join("\n\n"),
  },
  terms: {
    title: "Terms",
    isHtml: false,
    body: ["Our full terms of service are being finalised.", contactLine].join("\n\n"),
  },
};

export async function getPolicy(slug: PolicySlug): Promise<Policy> {
  if (isShopifyConfigured) {
    try {
      const data = await storefront<{ shop: Record<string, { title: string; body: string } | null> }>(
        POLICIES_QUERY,
        {},
        { revalidate: 3600, tags: ["policies"] },
      );
      const p = data.shop[POLICY_PAGES[slug].shopifyKey];
      if (p?.body) return { title: POLICY_PAGES[slug].label, body: p.body, isHtml: true };
    } catch {}
  }
  return fallback[slug];
}
