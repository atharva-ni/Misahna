import type { ShopImage } from "../types";

/**
 * The home page is a list of sections. Each one is edited in Shopify admin
 * (Content > Metaobjects) and can be added, removed or reordered there.
 * Text fields accept *word* for italics and a new line for a line break.
 */

export type ContentLink = { label: string; href: string };
export type Focus = "top" | "center" | "bottom";

export type BannerSlide = {
  id: string;
  image: ShopImage | null;
  mobileImage: ShopImage | null;
  focus: Focus;
  eyebrow: string;
  headline: string;
  text: string;
  link: ContentLink | null;
};

/**
 * slider: the main banner, a photo in the logo's clear-space frame with the
 * text over it (text optional, it can be in the image).
 * full: an edge-to-edge photo with the text on a hang tag.
 */
export type BannerLayout = "slider" | "full";

/** One photo card in a feature pair: label, title and a small button on the photo. */
export type FeatureCard = {
  id: string;
  image: ShopImage | null;
  mobileImage: ShopImage | null;
  eyebrow: string;
  title: string;
  link: ContentLink | null;
};

export type Tile = { id: string; title: string; href: string; image: ShopImage | null; note: string };

export type Section =
  | { type: "banner"; id: string; layout: BannerLayout; interval: number; slides: BannerSlide[] }
  | { type: "marquee"; id: string; items: string[]; style: "line" | "bar" }
  | {
      type: "categories";
      id: string;
      title: string;
      /** tiles: big photo cells. shortcuts: a row of product cut-outs. */
      style: "tiles" | "shortcuts";
      tiles: Tile[];
    }
  | {
      type: "products";
      id: string;
      title: string;
      collection: string;
      limit: number;
      /** grid: rows of four. rail: one row that scrolls sideways. tabs: a grid with a tab per product type. */
      style: "grid" | "rail" | "tabs";
      link: ContentLink | null;
    }
  /** Photos side by side on desktop, stacked full width on phones. */
  | { type: "feature"; id: string; title: string; cards: FeatureCard[] }
  | { type: "quote"; id: string; quote: string; attribution: string }
  | { type: "specs"; id: string; style: "tags" | "badges"; items: { label: string; value: string }[] }
  | {
      type: "promo";
      id: string;
      image: ShopImage | null;
      mobileImage: ShopImage | null;
      eyebrow: string;
      headline: string;
      code: string;
      link: ContentLink | null;
    }
  | {
      type: "story";
      id: string;
      caption: string;
      title: string;
      text: string;
      image: ShopImage | null;
      imageSide: "left" | "right";
      link: ContentLink | null;
    };

export type SiteSettings = { announcement: string; announcementLink: string };
