# Misahna store

A custom storefront for Misahna, built with Next.js 16. Shopify runs everything behind it: products, stock, cart, coupons, customer sign-in, orders, checkout and payments (Razorpay).

Without Shopify keys it runs in **demo mode** with 3 sample products in 3 colours, so the whole site can be clicked through.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages

| Page | Path |
| --- | --- |
| Home (sections edited in Shopify) | `/` |
| Shop, with search, category, colour, size and sort | `/shop`, `/shop/tshirts`, … |
| Product: colour and size, image zoom, "Wear it with" | `/products/[handle]?colour=black` |
| Bag: quantities, coupon code, free delivery over ₹999, Shopify checkout | `/bag` |
| Wishlist (saved in the browser) | `/wishlist` |
| Account: email one-time-code sign in, orders, tracking | `/account` |
| About, Contact, Track order | `/about`, `/contact`, `/track-order` |
| Shipping, Returns and cancellation, Privacy, Terms | `/policies/[slug]` |

Also included: sitemap, robots.txt, product structured data, Open Graph previews, Google Analytics 4 and Search Console verification.

## Connect Shopify

### 1. Create the store

Create a **development store** from your Shopify Partner dashboard. When the client is ready, transfer ownership from the Partner dashboard (Stores > … > Transfer ownership). The client then picks a plan and keeps everything.

### 2. Storefront API keys

In the store admin: **Sales channels > Headless** (install it from the Shopify App Store if it's missing) > **Create storefront**. Copy these into `.env.local` (start from `.env.example`):

```
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_PRIVATE_TOKEN=...
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

In the Headless storefront's Storefront API permissions, make sure products, product tags, collections and checkouts are readable.

### 3. Customer sign-in (one-time code)

1. Settings > Customer accounts: choose the **new customer accounts** (passwordless).
2. Headless storefront > **Customer Account API** > Application setup:
   - Client type: **Public**
   - Callback URI: `https://your-domain.com/account/callback`
   - JavaScript origin: `https://your-domain.com`
   - Logout URI: `https://your-domain.com/`
3. Copy the Client ID into `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID`.

Shopify only accepts `https` addresses here, so test sign-in on the deployed site, or locally through a tunnel such as ngrok.

### 4. Products

For each product:

- **Title** in sentence case, without the colour: `Tshirt`, `Boxy tee`. The site shows "Black tshirt" for each colour.
- **Product type**: `Tshirts`, `Sweatshirts` or `Hoodies`. These become the shop's categories.
- **Options** named `Colour` (or `Color`) and `Size`. Each colour shows as its own card in the shop.
- **Compare-at price** for the strikethrough MRP and the "10% off" label.
- **Images**: attach an image to each variant, so each colour shows its own photo. Extra photos whose alt text includes the colour name ("Black tshirt back") appear on that colour's page.
- **Fabric**: optional metafield `custom.material` (single line text), shown as "Fabric" on the product page.

For the home page "Everyday pieces" row, create a collection with the handle `everyday-pieces`. Otherwise the newest pieces show there.

### 5. In Shopify admin

- **Payments**: add Razorpay (Settings > Payments > Add payment methods).
- **Shipping**: free shipping on orders over ₹999, with a rate for smaller orders. Use the Delhivery app for fulfilment and tracking.
- **Discounts**: create codes such as `NEWYEAR10`. Shoppers enter them in the bag.
- **Policies**: Settings > Policies. Whatever is written there shows on the site automatically.
- **Notifications**: Settings > Notifications. Add the logo and colours for branded emails.
- **Taxes**: prices include GST (Settings > Taxes and duties).
- **Facebook & Instagram** channel for the Instagram shop.

### 6. Optional: refresh products instantly

Pages update within 60 seconds of a change in Shopify. For instant updates, add webhooks (Settings > Notifications > Webhooks) for product create, update and delete pointing to `https://your-domain.com/api/revalidate`, and set `SHOPIFY_WEBHOOK_SECRET`.

### 7. Home page content (banners and sections)

The home page is a list of sections the team edits in Shopify admin, with no code changes: swap banners, change text and links, add, remove or reorder sections. It uses metaobjects (Content > Metaobjects). Until the entries exist, the starter sections in `lib/content/demo.ts` are shown.

Create these definitions in Settings > Custom data > Metaobjects. Turn on **Storefronts** access for every one. Field keys must match exactly. "Choice" means a single-line text field with those values as its allowed list.

| Definition (type) | Fields |
| --- | --- |
| `home_page` | `sections`: list of mixed references (all the `section_…` types below) |
| `site_settings` | `announcement` (single-line text), `announcement_link` (single-line text) |
| `banner_slide` | `image` (file: image), `mobile_image` (file: image, optional, upright photo for phones), `focus` (choice: top, center, bottom), `eyebrow`, `headline` (multi-line), `text` (multi-line), `button_label`, `button_link` |
| `section_banner` | `layout` (choice: slider, full), `interval` (integer, seconds per slide), `slides` (list of `banner_slide`) |
| `section_marquee` | `items` (multi-line, one message per line), `style` (choice: line, bar) |
| `tile` | `title`, `link`, `image` (file: image), `note` (small badge such as "New") |
| `section_categories` | `title`, `style` (choice: tiles, shortcuts), `tiles` (list of `tile`) |
| `section_products` | `title`, `collection` (collection reference; empty shows the newest), `limit` (integer), `style` (choice: grid, rail, tabs), `button_label`, `button_link` |
| `feature_card` | `image`, `mobile_image` (optional), `eyebrow`, `title`, `button_label`, `button_link` |
| `section_feature` | `title`, `cards` (list of `feature_card`; two or three photos side by side on desktop, stacked on phones) |
| `section_quote` | `quote` (multi-line), `attribution` |
| `section_specs` | `items` (multi-line, one `Label: Value` per line), `style` (choice: tags, badges) |
| `section_promo` | `image`, `mobile_image`, `eyebrow`, `headline` (multi-line), `code` (coupon code shown with a Copy button), `button_label`, `button_link` |
| `section_story` | `caption`, `title`, `text` (multi-line), `image`, `image_side` (choice: left, right), `button_label`, `button_link` |

Then create the entries:

- A `site_settings` entry with the handle `settings`.
- A `home_page` entry with the handle `home`. Add sections to its list in the order they should appear.

Links can be paths such as `/shop/hoodies` or `/shop?colour=beige`. In headlines, `*word*` sets a word in italics and a new line breaks the line. Text never sits on the photo except in the `slider` layout (where it is optional, so artwork with built-in text also works), so any photo can be uploaded.

To see edits straight away instead of within 60 seconds, also point metaobject create, update and delete webhooks at `/api/revalidate`.

## Deploy

Deploy to Vercel (or any Node host): import the repo, add the variables from `.env.example`, deploy, then point the domain at it.

## Before launch

- [ ] Grievance officer name and contact, and GSTIN: set `NEXT_PUBLIC_GRIEVANCE_OFFICER` and `NEXT_PUBLIC_GSTIN` (Consumer Protection (E-Commerce) Rules, 2020)
- [ ] Photos of Misaha and Sana: add to `public/images/` and set `photos` in `lib/site.ts`
- [ ] Returns, cancellation, privacy and terms policies written in Shopify
- [ ] Real sweatshirt and hoodie prices (the design left them as "[price]")
- [ ] Google Analytics measurement ID and Search Console verification code
- [ ] Demo banner, promo, tile and story photos are taken from Misahna's Instagram (`public/demo/ig/`); set the real ones in Shopify, with a wide desktop image and a 4:5 `mobile_image` for each banner slide. The product cut-outs and the sweatshirts tile photo in `public/demo/products/` are placeholders; product photos come from Shopify once products are added

## Where things live

- `lib/site.ts`: store details (phone, address, delivery text, photos)
- `lib/catalog.ts`: products, filters, recommendations
- `lib/content/`: home page sections from Shopify metaobjects, and the starter sections
- `components/sections/`: one component per section type, and the scroll motion (`Motion.tsx`)
- `lib/cart.ts`: Shopify cart (and the demo cart)
- `lib/customer-account.ts`: sign in and orders
- `app/globals.css`: all styling, with brand colours at the top
- `public/brand/`: logos from the brand kit
