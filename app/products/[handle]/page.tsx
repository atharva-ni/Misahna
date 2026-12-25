import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/Analytics";
import { ProductGrid } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { getPairings, getProduct } from "@/lib/catalog";
import { colourTitle } from "@/lib/format";
import { coloursOf, colourOf, imagesForColour, sameColour, variantsInColour } from "@/lib/options";
import { site } from "@/lib/site";

type Params = Promise<{ handle: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

function pickColour(colours: string[], requested: unknown, available: (c: string) => boolean) {
  const r = typeof requested === "string" ? requested : null;
  return colours.find((c) => sameColour(c, r)) ?? colours.find(available) ?? colours[0] ?? null;
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return {};
  const colour = pickColour(coloursOf(product), (await searchParams).colour, () => true);
  const title = product.seo.title || colourTitle(product.title, colour);
  const image = imagesForColour(product, colour)[0];
  return {
    title,
    description: product.seo.description || product.description.slice(0, 160) || site.description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: image && !image.url.startsWith("/") ? { images: [{ url: image.url }] } : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const colour = pickColour(coloursOf(product), (await searchParams).colour, (c) =>
    variantsInColour(product, c).some((v) => v.availableForSale),
  );
  const pairings = await getPairings(product, colour);

  const details = [
    product.material ? { label: "Fabric", value: product.material } : null,
    { label: "Delivery", value: site.delivery },
    { label: "Shipping", value: `Free over ₹${site.freeDeliveryOver}` },
    { label: "Payment", value: site.payments },
  ].filter((d): d is { label: string; value: string } => d !== null);

  const url = `${site.url}/products/${product.handle}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProductGroup",
          name: product.title,
          description: product.description,
          url,
          brand: { "@type": "Brand", name: site.name },
          productGroupID: product.handle,
          variesBy: ["https://schema.org/color", "https://schema.org/size"],
          hasVariant: product.variants.map((v) => ({
            "@type": "Product",
            name: `${product.title} ${v.title}`,
            sku: v.id.split("/").pop(),
            color: colourOf(v) ?? undefined,
            image: v.image && !v.image.url.startsWith("/") ? v.image.url : `${site.url}${v.image?.url ?? ""}`,
            offers: {
              "@type": "Offer",
              url,
              priceCurrency: v.price.currencyCode,
              price: v.price.amount,
              availability: v.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          })),
        }}
      />

      <ProductView product={product} initialColour={colour} details={details} />

      {pairings.length > 0 && (
        <section className="pdp-more wrap">
          <div className="sec-head">
            <h2 className="sec-title">Wear it with</h2>
          </div>
          <ProductGrid cards={pairings} />
        </section>
      )}
    </>
  );
}
