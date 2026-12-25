export type Money = { amount: number; currencyCode: string };

export type ShopImage = {
  url: string;
  altText: string | null;
  width?: number | null;
  height?: number | null;
};

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  options: Record<string, string>;
  price: Money;
  compareAtPrice: Money | null;
  image: ShopImage | null;
};

export type Product = {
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
  images: ShopImage[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  seo: { title: string | null; description: string | null };
  material: string | null;
};

/** One product in one colour: what a grid card shows. */
export type ProductCard = {
  key: string;
  handle: string;
  colour: string | null;
  title: string;
  href: string;
  image: ShopImage | null;
  /** A second photo for this colour, shown on hover (on a model, or the back). */
  hoverImage: ShopImage | null;
  /** Every colour the product comes in, for the swatches under the card. */
  colours: string[];
  /** A short second line, e.g. "Cotton tshirt". */
  subtitle: string;
  price: Money;
  compareAtPrice: Money | null;
  productType: string;
  tags: string[];
  sizes: string[];
  available: boolean;
  createdAt: string;
};

export type CartLine = {
  id: string;
  quantity: number;
  variantId: string;
  handle: string;
  productTitle: string;
  colour: string | null;
  size: string | null;
  image: ShopImage | null;
  unitPrice: Money;
  lineTotal: Money;
};

export type Cart = {
  id: string;
  checkoutUrl: string | null;
  totalQuantity: number;
  subtotal: Money;
  total: Money;
  discountCodes: { code: string; applicable: boolean }[];
  lines: CartLine[];
};

export type Policy = { title: string; body: string; isHtml: boolean };
