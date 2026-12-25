"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addLine, getCart, setDiscountCode, updateLine } from "@/lib/cart";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function addToBag(variantId: string): Promise<ActionResult> {
  try {
    await addLine(variantId, 1);
  } catch {
    return { ok: false, error: "We couldn't add that to your bag. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function changeQuantity(lineId: string, quantity: number): Promise<ActionResult> {
  try {
    await updateLine(lineId, Math.max(0, Math.min(quantity, 99)));
  } catch {
    return { ok: false, error: "We couldn't update your bag. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function applyCoupon(code: string): Promise<ActionResult> {
  const clean = code.trim();
  try {
    const ok = await setDiscountCode(clean || null);
    revalidatePath("/bag");
    if (!ok) return { ok: false, error: `${clean.toUpperCase()} doesn't apply to this bag.` };
    return { ok: true };
  } catch {
    return { ok: false, error: "We couldn't apply that code. Please try again." };
  }
}

export async function goToCheckout(): Promise<ActionResult> {
  const cart = await getCart();
  if (!cart?.lines.length) return { ok: false, error: "Your bag is empty." };
  if (!cart.checkoutUrl) {
    return { ok: false, error: "Checkout opens once the store is connected to Shopify. This is a demo bag." };
  }
  redirect(cart.checkoutUrl);
}
