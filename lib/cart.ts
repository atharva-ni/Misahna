import "server-only";
import { cookies } from "next/headers";
import { isShopifyConfigured, storefront } from "./shopify/client";
import {
  CART_CREATE,
  CART_DISCOUNT_CODES_UPDATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
} from "./shopify/queries";
import { normalizeCart, type RawCart } from "./shopify/normalize";
import { demoDiscounts, demoProducts } from "./demo/data";
import { colourOf, sizeOf } from "./options";
import type { Cart, CartLine } from "./types";

const CART_COOKIE = "cartId";
const DEMO_COOKIE = "demoCart";
const MAX_AGE = 60 * 60 * 24 * 30;

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

/* ----------------------------- Shopify cart ----------------------------- */

type Payload = { cart: RawCart | null; userErrors: { message: string }[] };

function unwrap(p: Payload): Cart {
  if (p.userErrors.length) throw new Error(p.userErrors.map((e) => e.message).join("; "));
  if (!p.cart) throw new Error("Cart not returned");
  return normalizeCart(p.cart);
}

async function shopifyGetCart(): Promise<Cart | null> {
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  const data = await storefront<{ cart: RawCart | null }>(CART_QUERY, { id });
  return data.cart ? normalizeCart(data.cart) : null;
}

/* ------------------------------ Demo cart ------------------------------- */

type DemoState = { lines: { v: string; q: number }[]; codes: string[] };

async function readDemo(): Promise<DemoState> {
  try {
    const raw = (await cookies()).get(DEMO_COOKIE)?.value;
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {}
  return { lines: [], codes: [] };
}

async function writeDemo(state: DemoState) {
  (await cookies()).set(DEMO_COOKIE, JSON.stringify(state), cookieOpts);
}

function demoCart(state: DemoState): Cart {
  const lines: CartLine[] = [];
  for (const { v, q } of state.lines) {
    for (const p of demoProducts) {
      const variant = p.variants.find((x) => x.id === v);
      if (!variant) continue;
      lines.push({
        id: v,
        quantity: q,
        variantId: v,
        handle: p.handle,
        productTitle: p.title,
        colour: colourOf(variant),
        size: sizeOf(variant),
        image: variant.image,
        unitPrice: variant.price,
        lineTotal: { amount: variant.price.amount * q, currencyCode: "INR" },
      });
    }
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotal.amount, 0);
  const codes = state.codes.map((code) => ({ code, applicable: code in demoDiscounts }));
  const off = codes.filter((c) => c.applicable).reduce((s, c) => s + demoDiscounts[c.code], 0);
  return {
    id: "demo",
    checkoutUrl: null,
    totalQuantity: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: { amount: subtotal, currencyCode: "INR" },
    total: { amount: Math.round(subtotal * (1 - off)), currencyCode: "INR" },
    discountCodes: codes,
    lines,
  };
}

/* ------------------------------ Public API ------------------------------ */

export async function getCart(): Promise<Cart | null> {
  if (!isShopifyConfigured) {
    const state = await readDemo();
    return state.lines.length ? demoCart(state) : null;
  }
  try {
    return await shopifyGetCart();
  } catch {
    return null;
  }
}

export async function addLine(variantId: string, quantity = 1): Promise<Cart> {
  if (!isShopifyConfigured) {
    const state = await readDemo();
    const line = state.lines.find((l) => l.v === variantId);
    if (line) line.q += quantity;
    else state.lines.push({ v: variantId, q: quantity });
    await writeDemo(state);
    return demoCart(state);
  }
  const jar = await cookies();
  const id = jar.get(CART_COOKIE)?.value;
  const lines = [{ merchandiseId: variantId, quantity }];
  if (id) {
    try {
      const data = await storefront<{ cartLinesAdd: Payload }>(CART_LINES_ADD, { cartId: id, lines });
      return unwrap(data.cartLinesAdd);
    } catch {
      // The cart may have expired or been checked out: start a new one.
    }
  }
  const data = await storefront<{ cartCreate: Payload }>(CART_CREATE, { lines });
  const cart = unwrap(data.cartCreate);
  jar.set(CART_COOKIE, cart.id, cookieOpts);
  return cart;
}

export async function updateLine(lineId: string, quantity: number): Promise<void> {
  if (!isShopifyConfigured) {
    const state = await readDemo();
    state.lines = state.lines
      .map((l) => (l.v === lineId ? { ...l, q: quantity } : l))
      .filter((l) => l.q > 0);
    await writeDemo(state);
    return;
  }
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return;
  if (quantity <= 0) {
    unwrap((await storefront<{ cartLinesRemove: Payload }>(CART_LINES_REMOVE, { cartId, lineIds: [lineId] })).cartLinesRemove);
  } else {
    unwrap(
      (await storefront<{ cartLinesUpdate: Payload }>(CART_LINES_UPDATE, { cartId, lines: [{ id: lineId, quantity }] }))
        .cartLinesUpdate,
    );
  }
}

/** Returns false if the code doesn't apply to this bag. */
export async function setDiscountCode(code: string | null): Promise<boolean> {
  const codes = code ? [code.trim().toUpperCase()] : [];
  if (!isShopifyConfigured) {
    const state = await readDemo();
    state.codes = codes;
    await writeDemo(state);
    return codes.every((c) => c in demoDiscounts);
  }
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return false;
  const cart = unwrap(
    (await storefront<{ cartDiscountCodesUpdate: Payload }>(CART_DISCOUNT_CODES_UPDATE, { cartId, discountCodes: codes }))
      .cartDiscountCodesUpdate,
  );
  return cart.discountCodes.every((c) => c.applicable);
}
