// Starter sections shown until the home page entries exist in Shopify.
// Banner, promo, tile and story photos come from Misahna's Instagram
// (public/demo/ig). Each banner has a wide desktop image and a 4:5 phone image.
import type { ShopImage } from "../types";
import type { BannerSlide, Section, SiteSettings, Tile } from "./types";

const img = (url: string, altText: string, width: number, height: number): ShopImage => ({ url, altText, width, height });

const ig = (name: string, alt: string, w: number, h: number) => img(`/demo/ig/${name}.jpg`, alt, w, h);
const wide = (name: string, alt: string) => ig(`${name}-w`, alt, 2400, 1200);
const phone = (name: string, alt: string) => ig(`${name}-m`, alt, 1080, 1350);
const PHOTO = {
  golden: wide("hero-golden", "Model in a white printed tshirt in golden light"),
  goldenM: phone("hero-golden", "Model in a white printed tshirt in golden light"),
  loverboy: wide("hero-loverboy", "Model in the black Lover boy tshirt against the sky"),
  loverboyM: phone("hero-loverboy", "Model in the black Lover boy tshirt against the sky"),
  hoodie: wide("hero-hoodie", "Model in a black High vibes hoodie against a beige wall"),
  hoodieM: phone("hero-hoodie", "Model in a black High vibes hoodie against a beige wall"),
  studio: ig("promo-studio-w", "Model in a black Misahna tshirt", 2400, 1500),
  studioM: phone("promo-studio", "Model in a black Misahna tshirt"),
  tshirts: ig("tile-tshirts", "Model in the black Love maze tshirt", 1080, 1440),
  hoodies: ig("tile-hoodies", "Model in a black printed hoodie", 1080, 1440),
  duo: ig("story-duo", "Two models in black Misahna pieces", 1080, 1350),
  featureGolden: ig("feature-golden", "The back print of a white tshirt in golden light", 1200, 1500),
  featureLoverboy: ig("feature-loverboy", "The Lover boy club print on the back of a black tshirt", 1200, 1500),
};

// Placeholder product photos: cut-outs for shortcuts, model shots for tiles.
const cut = (name: string, alt: string, h: number) => img(`/demo/products/${name}.webp`, alt, 1000, h);
const CUTOUT = {
  hoodieWhite: cut("hoodie-white", "White hoodie", 1273),
  hoodieBeige: cut("hoodie-beige", "Beige hoodie", 1273),
  tshirtBlack: cut("tshirt-black", "Black tshirt", 947),
  sweatshirtBeige: cut("sweatshirt-beige", "Beige sweatshirt", 892),
  sweatshirtBlack: cut("sweatshirt-black", "Black sweatshirt", 892),
};

const worn = (name: string, alt: string) => img(`/demo/products/${name}-on.jpg`, alt, 1000, 1250);
const MODEL = {
  sweatshirtBeige: worn("sweatshirt-beige", "Model in a beige sweatshirt"),
};

const slides: BannerSlide[] = [
  {
    id: "slide-1",
    image: PHOTO.golden,
    mobileImage: PHOTO.goldenM,
    focus: "top",
    eyebrow: "New season",
    headline: "Made to be worn,\n*styled* and owned.",
    text: "Minimal streetwear in cotton, from two sisters.",
    link: { label: "Shop tshirts", href: "/shop/tshirts" },
  },
  {
    id: "slide-2",
    image: PHOTO.loverboy,
    mobileImage: PHOTO.loverboyM,
    focus: "top",
    eyebrow: "The oversized tee",
    headline: "Quiet up front,\n*loud* on the back.",
    text: "Heavy cotton tshirts with prints made to be seen.",
    link: { label: "Shop tshirts", href: "/shop/tshirts" },
  },
  {
    id: "slide-3",
    image: PHOTO.hoodie,
    mobileImage: PHOTO.hoodieM,
    focus: "top",
    eyebrow: "Everyday pieces",
    headline: "Layer on *layer*.",
    text: "Tshirts, sweatshirts and hoodies in white, beige and black.",
    link: { label: "Shop hoodies", href: "/shop/hoodies" },
  },
];

const edit: Tile[] = [
  { id: "e-tshirts", title: "Tshirts", href: "/shop/tshirts", image: PHOTO.tshirts, note: "From ₹1,169" },
  { id: "e-sweatshirts", title: "Sweatshirts", href: "/shop/sweatshirts", image: MODEL.sweatshirtBeige, note: "Brushed cotton" },
  { id: "e-hoodies", title: "Hoodies", href: "/shop/hoodies", image: PHOTO.hoodies, note: "Heavyweight" },
];

export const demoHome: Section[] = [
  { type: "banner", id: "banner", layout: "slider", interval: 6, slides },
  {
    type: "categories",
    id: "shortcuts",
    title: "Shop by category",
    style: "shortcuts",
    tiles: [
      { id: "s-hoodies", title: "Hoodies", href: "/shop/hoodies", image: CUTOUT.hoodieWhite, note: "" },
      { id: "s-tshirts", title: "Tshirts", href: "/shop/tshirts", image: CUTOUT.tshirtBlack, note: "" },
      { id: "s-sweatshirts", title: "Sweatshirts", href: "/shop/sweatshirts", image: CUTOUT.sweatshirtBeige, note: "" },
      { id: "s-beige", title: "All beige", href: "/shop?colour=beige", image: CUTOUT.hoodieBeige, note: "New" },
      { id: "s-black", title: "All black", href: "/shop?colour=black", image: CUTOUT.sweatshirtBlack, note: "" },
    ],
  },
  {
    type: "specs",
    id: "trust",
    style: "badges",
    items: [
      { label: "Free delivery", value: "On orders over ₹999" },
      { label: "3 to 6 days", value: "Delivered across India" },
      { label: "Secure payment", value: "UPI, credit and debit cards" },
      { label: "Sizes S to XL", value: "Made for every body type" },
    ],
  },
  {
    type: "feature",
    id: "feature",
    title: "Featured",
    cards: [
      {
        id: "f-golden",
        image: PHOTO.featureGolden,
        mobileImage: null,
        eyebrow: "The white tee",
        title: "If not now, then when?",
        link: { label: "Shop", href: "/shop/tshirts" },
      },
      {
        id: "f-loverboy",
        image: PHOTO.featureLoverboy,
        mobileImage: null,
        eyebrow: "The black tee",
        title: "Lover boy club",
        link: { label: "Shop", href: "/shop/tshirts" },
      },
    ],
  },
  {
    type: "products",
    id: "trending",
    title: "Trending now",
    collection: "",
    limit: 8,
    style: "grid",
    link: { label: "View all", href: "/shop" },
  },
  {
    type: "promo",
    id: "promo",
    image: PHOTO.studio,
    mobileImage: PHOTO.studioM,
    eyebrow: "New year edit",
    headline: "10% off\n*everything*",
    code: "NEWYEAR10",
    link: { label: "Shop the edit", href: "/shop" },
  },
  { type: "categories", id: "edit", title: "Wear it your way", style: "tiles", tiles: edit },
  { type: "quote", id: "quote", quote: "Streetwear has *no* boundaries.", attribution: "Misaha & Sana, founders" },
  {
    type: "products",
    id: "new",
    title: "New in",
    collection: "",
    limit: 8,
    style: "rail",
    link: { label: "View all", href: "/shop?sort=newest" },
  },
  {
    type: "story",
    id: "story",
    caption: "Our story",
    title: "Two sisters.\n*One* vision.",
    text: "Misaha brings the styling, Sana the strategy. Together they turn everyday silhouettes into statement pieces, made to be worn by every age and every body type.",
    image: PHOTO.duo,
    imageSide: "left",
    link: { label: "Meet the founders", href: "/about" },
  },
];

export const demoSettings: SiteSettings = {
  announcement: "",
  announcementLink: "",
};
