// Sample catalogue used until Shopify is connected. Prices for sweatshirts and
// hoodies are placeholders: the design leaves them as "[price]".
import type { Product, ShopImage, Variant } from "../types";

const COLOURS = ["White", "Beige", "Black"] as const;
const SIZES = ["S", "M", "L", "XL"] as const;

type Def = {
  handle: string;
  title: string;
  productType: string;
  price: number;
  compareAt: number | null;
  createdAt: string;
  description: string;
  image: string;
};

const defs: Def[] = [
  {
    handle: "tshirt",
    title: "Tshirt",
    productType: "Tshirts",
    price: 1169,
    compareAt: 1299,
    createdAt: "2026-12-20T00:00:00Z",
    description:
      "A clean, everyday tshirt in soft cotton. Relaxed through the body, made to be layered or worn on its own.",
    image: "tshirt",
  },
  {
    handle: "sweatshirt",
    title: "Sweatshirt",
    productType: "Sweatshirts",
    price: 1899,
    compareAt: null,
    createdAt: "2026-12-18T00:00:00Z",
    description:
      "A crew-neck sweatshirt in brushed cotton with ribbed cuffs and hem. Easy to style up or down.",
    image: "sweatshirt",
  },
  {
    handle: "hoodie",
    title: "Hoodie",
    productType: "Hoodies",
    price: 2199,
    compareAt: null,
    createdAt: "2026-12-16T00:00:00Z",
    description:
      "A heavyweight cotton hoodie with a lined hood, drawcords and a front pocket. Made for every body type.",
    image: "hoodie",
  },
];

// A few sizes sold out so the store shows that state.
const soldOut = new Set(["sweatshirt/Black/XL", "hoodie/Beige/S"]);

// Placeholder photos (Unsplash): a cut-out product shot per colour and one on a model.
function packshot(d: Def, colour: string): ShopImage {
  return {
    url: `/demo/products/${d.image}-${colour.toLowerCase()}.webp`,
    altText: `${colour} ${d.title.toLowerCase()}`,
    width: 1000,
    height: 1000,
  };
}

function onModel(d: Def, colour: string): ShopImage {
  return {
    url: `/demo/products/${d.image}-${colour.toLowerCase()}-on.jpg`,
    altText: `${colour} ${d.title.toLowerCase()}, worn`,
    width: 1000,
    height: 1250,
  };
}

function toProduct(d: Def, i: number): Product {
  const variants: Variant[] = [];
  for (const colour of COLOURS) {
    for (const size of SIZES) {
      variants.push({
        id: `demo:${d.handle}:${colour}:${size}`,
        title: `${colour} / ${size}`,
        availableForSale: !soldOut.has(`${d.handle}/${colour}/${size}`),
        options: { Colour: colour, Size: size },
        price: { amount: d.price, currencyCode: "INR" },
        compareAtPrice: d.compareAt ? { amount: d.compareAt, currencyCode: "INR" } : null,
        image: packshot(d, colour),
      });
    }
  }
  return {
    id: `demo:product:${i}`,
    handle: d.handle,
    title: d.title,
    description: d.description,
    descriptionHtml: `<p>${d.description}</p>`,
    productType: d.productType,
    tags: [],
    createdAt: d.createdAt,
    updatedAt: d.createdAt,
    availableForSale: true,
    images: COLOURS.flatMap((c) => [packshot(d, c), onModel(d, c)]),
    options: [
      { name: "Colour", values: [...COLOURS] },
      { name: "Size", values: [...SIZES] },
    ],
    variants,
    seo: { title: null, description: null },
    material: "Cotton",
  };
}

export const demoProducts: Product[] = defs.map(toProduct);

/** Matches the design's "Everyday pieces" row. */
export const demoFeatured = ["tshirt:Black", "sweatshirt:Beige", "hoodie:White", "tshirt:White"];

/** A sample code so the coupon box can be tried in demo mode. */
export const demoDiscounts: Record<string, number> = { NEWYEAR10: 0.1 };
