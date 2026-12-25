import type { Cart, CartLine, Money, Product, ShopImage } from "../types";
import { colourOf, sizeOf } from "../options";

type RawMoney = { amount: string; currencyCode: string };
type RawImage = { url: string; altText: string | null; width: number | null; height: number | null };

export type RawProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  availableForSale: boolean;
  seo: { title: string | null; description: string | null };
  images: { nodes: RawImage[] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: {
    nodes: {
      id: string;
      title: string;
      availableForSale: boolean;
      selectedOptions: { name: string; value: string }[];
      price: RawMoney;
      compareAtPrice: RawMoney | null;
      image: RawImage | null;
    }[];
  };
  material: { value: string } | null;
};

export const money = (m: RawMoney): Money => ({ amount: Number(m.amount), currencyCode: m.currencyCode });
const image = (i: RawImage | null): ShopImage | null => (i ? { ...i } : null);

export function normalizeProduct(p: RawProduct): Product {
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    description: p.description,
    descriptionHtml: p.descriptionHtml,
    productType: p.productType,
    tags: p.tags,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    availableForSale: p.availableForSale,
    seo: p.seo,
    images: p.images.nodes.map((i) => image(i)!),
    options: p.options.map((o) => ({ name: o.name, values: o.optionValues.map((v) => v.name) })),
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      availableForSale: v.availableForSale,
      options: Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])),
      price: money(v.price),
      compareAtPrice: v.compareAtPrice ? money(v.compareAtPrice) : null,
      image: image(v.image),
    })),
    material: p.material?.value ?? null,
  };
}

export type RawCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: RawMoney; totalAmount: RawMoney };
  discountCodes: { code: string; applicable: boolean }[];
  lines: {
    nodes: {
      id: string;
      quantity: number;
      cost: { totalAmount: RawMoney; amountPerQuantity: RawMoney };
      merchandise: {
        id: string;
        selectedOptions: { name: string; value: string }[];
        image: RawImage | null;
        product: { handle: string; title: string; featuredImage: RawImage | null };
      };
    }[];
  };
};

export function normalizeCart(c: RawCart): Cart {
  const lines: CartLine[] = c.lines.nodes.map((l) => {
    const options = Object.fromEntries(l.merchandise.selectedOptions.map((o) => [o.name, o.value]));
    const fake = { options } as Parameters<typeof colourOf>[0];
    return {
      id: l.id,
      quantity: l.quantity,
      variantId: l.merchandise.id,
      handle: l.merchandise.product.handle,
      productTitle: l.merchandise.product.title,
      colour: colourOf(fake),
      size: sizeOf(fake),
      image: image(l.merchandise.image ?? l.merchandise.product.featuredImage),
      unitPrice: money(l.cost.amountPerQuantity),
      lineTotal: money(l.cost.totalAmount),
    };
  });
  return {
    id: c.id,
    checkoutUrl: c.checkoutUrl,
    totalQuantity: c.totalQuantity,
    subtotal: money(c.cost.subtotalAmount),
    total: money(c.cost.totalAmount),
    discountCodes: c.discountCodes,
    lines,
  };
}
