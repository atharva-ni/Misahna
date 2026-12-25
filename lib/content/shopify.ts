import "server-only";
import type { ShopImage } from "../types";
import type { BannerLayout, BannerSlide, ContentLink, FeatureCard, Focus, Section, SiteSettings, Tile } from "./types";

// ---------- Queries ----------

const LEAF = /* GraphQL */ `
  fragment Leaf on MetafieldReference {
    ... on MediaImage { image { url altText width height } }
    ... on Collection { handle title }
  }
`;

export const HOME_QUERY = /* GraphQL */ `
  ${LEAF}
  query Home($handle: String!) {
    page: metaobject(handle: { type: "home_page", handle: $handle }) {
      sections: field(key: "sections") {
        references(first: 30) {
          nodes {
            ... on Metaobject {
              id
              type
              fields {
                key
                value
                reference { ...Leaf }
                references(first: 24) {
                  nodes {
                    ...Leaf
                    ... on Metaobject { id type fields { key value reference { ...Leaf } } }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const SETTINGS_QUERY = /* GraphQL */ `
  query Settings {
    settings: metaobject(handle: { type: "site_settings", handle: "settings" }) {
      fields { key value }
    }
  }
`;

// ---------- Raw shapes ----------

type RawImage = { url: string; altText: string | null; width: number | null; height: number | null };
type RawLeaf = {
  image?: RawImage;
  handle?: string;
  title?: string;
  id?: string;
  type?: string;
  fields?: RawField[];
};
type RawField = {
  key: string;
  value: string | null;
  reference?: RawLeaf | null;
  references?: { nodes: RawLeaf[] } | null;
};
type RawObject = { id: string; type: string; fields: RawField[] };

export type HomeResponse = { page: { sections: { references: { nodes: RawObject[] } | null } | null } | null };
export type SettingsResponse = { settings: { fields: { key: string; value: string | null }[] } | null };

// ---------- Field readers ----------

function reader(o: { fields?: RawField[] }) {
  const get = (k: string) => o.fields?.find((f) => f.key === k);
  const text = (k: string, fallback = "") => get(k)?.value?.trim() || fallback;
  const num = (k: string, fallback: number) => {
    const n = Number(get(k)?.value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };
  const image = (k: string): ShopImage | null => {
    const img = get(k)?.reference?.image;
    return img ? { url: img.url, altText: img.altText, width: img.width, height: img.height } : null;
  };
  const list = (k: string) => (get(k)?.references?.nodes ?? []).filter((n): n is RawObject => !!n.fields);
  const handle = (k: string) => get(k)?.reference?.handle ?? text(k);
  const lines = (k: string) =>
    text(k)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  const link = (labelKey = "button_label", hrefKey = "button_link"): ContentLink | null => {
    const label = text(labelKey);
    const href = text(hrefKey);
    return label && href ? { label, href } : null;
  };
  function choice<T extends string>(k: string, options: readonly T[], fallback: T): T {
    const v = text(k).toLowerCase() as T;
    return options.includes(v) ? v : fallback;
  }
  return { text, num, image, list, handle, lines, link, choice };
}

// ---------- Section parsers ----------

const FOCUS = ["top", "center", "bottom"] as const;
const LAYOUTS: readonly BannerLayout[] = ["slider", "full"];

function slide(o: RawObject): BannerSlide {
  const r = reader(o);
  return {
    id: o.id,
    image: r.image("image"),
    mobileImage: r.image("mobile_image"),
    focus: r.choice<Focus>("focus", FOCUS, "center"),
    eyebrow: r.text("eyebrow"),
    headline: r.text("headline"),
    text: r.text("text"),
    link: r.link(),
  };
}

function tile(o: RawObject): Tile {
  const r = reader(o);
  return { id: o.id, title: r.text("title"), href: r.text("link", "/shop"), image: r.image("image"), note: r.text("note") };
}

function card(o: RawObject): FeatureCard {
  const r = reader(o);
  return {
    id: o.id,
    image: r.image("image"),
    mobileImage: r.image("mobile_image"),
    eyebrow: r.text("eyebrow"),
    title: r.text("title"),
    link: r.link(),
  };
}

function section(o: RawObject): Section | null {
  const r = reader(o);
  const kind = o.type.replace(/^section_/, "");
  switch (kind) {
    case "banner": {
      const slides = r.list("slides").map(slide).filter((s) => s.image);
      if (!slides.length) return null;
      return { type: "banner", id: o.id, layout: r.choice("layout", LAYOUTS, "slider"), interval: r.num("interval", 6), slides };
    }
    case "marquee": {
      const items = r.lines("items");
      return items.length ? { type: "marquee", id: o.id, items, style: r.choice("style", ["line", "bar"] as const, "line") } : null;
    }
    case "categories": {
      const tiles = r.list("tiles").map(tile).filter((t) => t.title);
      if (!tiles.length) return null;
      return {
        type: "categories",
        id: o.id,
        title: r.text("title"),
        style: r.choice("style", ["tiles", "shortcuts"] as const, "tiles"),
        tiles,
      };
    }
    case "products":
      return {
        type: "products",
        id: o.id,
        title: r.text("title", "New in"),
        collection: r.handle("collection"),
        limit: r.num("limit", 8),
        style: r.choice("style", ["grid", "rail", "tabs"] as const, "grid"),
        link: r.link(),
      };
    case "feature": {
      const cards = r.list("cards").map(card).filter((c) => c.image);
      return cards.length ? { type: "feature", id: o.id, title: r.text("title"), cards } : null;
    }
    case "quote": {
      const quote = r.text("quote");
      return quote ? { type: "quote", id: o.id, quote, attribution: r.text("attribution") } : null;
    }
    case "specs": {
      const items = r.lines("items").map((l) => {
        const [label, ...rest] = l.split(":");
        return { label: label.trim(), value: rest.join(":").trim() };
      });
      return items.length
        ? { type: "specs", id: o.id, style: r.choice("style", ["tags", "badges"] as const, "tags"), items }
        : null;
    }
    case "promo":
      return {
        type: "promo",
        id: o.id,
        image: r.image("image"),
        mobileImage: r.image("mobile_image"),
        eyebrow: r.text("eyebrow"),
        headline: r.text("headline"),
        code: r.text("code"),
        link: r.link(),
      };
    case "story":
      return {
        type: "story",
        id: o.id,
        caption: r.text("caption"),
        title: r.text("title"),
        text: r.text("text"),
        image: r.image("image"),
        imageSide: r.choice("image_side", ["left", "right"] as const, "left"),
        link: r.link(),
      };
    default:
      return null;
  }
}

export function parseHome(data: HomeResponse): Section[] | null {
  const nodes = data.page?.sections?.references?.nodes;
  if (!nodes) return null;
  return nodes.filter((n) => n?.type).map(section).filter((s): s is Section => !!s);
}

export function parseSettings(data: SettingsResponse): SiteSettings | null {
  if (!data.settings) return null;
  const r = reader(data.settings as { fields: RawField[] });
  return { announcement: r.text("announcement"), announcementLink: r.text("announcement_link") };
}
