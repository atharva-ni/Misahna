"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { addToBag } from "@/app/actions";
import { colourTitle, slugify } from "@/lib/format";
import {
  coloursOf,
  colourOf,
  imagesForColour,
  sameColour,
  sizeOf,
  sizesOf,
  swatch,
  variantsInColour,
} from "@/lib/options";
import type { Product, ShopImage } from "@/lib/types";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { WishlistButton } from "./Wishlist";

type Details = { label: string; value: string }[];

export function ProductView({
  product,
  initialColour,
  details,
}: {
  product: Product;
  initialColour: string | null;
  details: Details;
}) {
  const colours = coloursOf(product);
  const sizes = sizesOf(product);
  const [colour, setColour] = useState<string | null>(initialColour);
  const [size, setSize] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const inColour = variantsInColour(product, colour);
  const variant =
    product.variants.find(
      (v) => sameColour(colourOf(v), colour) && (sizes.length === 0 || sameColour(sizeOf(v), size)),
    ) ?? null;
  const shown = variant ?? inColour.reduce((a, b) => (b.price.amount < a.price.amount ? b : a), inColour[0]);
  const images = useMemo(() => imagesForColour(product, colour), [product, colour]);
  const title = colourTitle(product.title, colour);
  const soldOut = !inColour.some((v) => v.availableForSale);

  function chooseColour(c: string) {
    setColour(c);
    setMessage(null);
    const url = new URL(window.location.href);
    url.searchParams.set("colour", c.toLowerCase());
    window.history.replaceState(null, "", url);
    // Keep the size if it's in stock in the new colour.
    if (size && !product.variants.some((v) => sameColour(colourOf(v), c) && sameColour(sizeOf(v), size) && v.availableForSale)) {
      setSize(null);
    }
  }

  function add() {
    if (sizes.length && !size) {
      setMessage({ kind: "error", text: "Choose a size." });
      return;
    }
    if (!variant || !variant.availableForSale) return;
    startTransition(async () => {
      const res = await addToBag(variant.id);
      setMessage(res.ok ? { kind: "ok", text: `${title}, size ${size}, is in your bag.` } : { kind: "error", text: res.error });
    });
  }

  return (
    <div className="pdp">
      <Gallery images={images} title={title} />

      <div className="pdp-info">
        <div className="pdp-sticky">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/shop">Shop</Link>
            {product.productType && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/shop/${slugify(product.productType)}`}>{product.productType}</Link>
              </>
            )}
          </nav>
          <h1 className="pdp-title">{title}</h1>
          <div className="pdp-price">
            <Price price={shown.price} compareAtPrice={shown.compareAtPrice} showPercent />
          </div>

          {colours.length > 0 && (
            <fieldset className="opt">
              <legend>
                Colour <span className="opt-value">{colour}</span>
              </legend>
              <div className="opt-row">
                {colours.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="opt-swatch"
                    aria-pressed={sameColour(c, colour)}
                    aria-label={c}
                    title={c}
                    onClick={() => chooseColour(c)}
                  >
                    <span style={{ background: swatch(c) }} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {sizes.length > 0 && (
            <fieldset className="opt">
              <legend>
                Size {size && <span className="opt-value">{size}</span>}
              </legend>
              <div className="opt-sizes">
                {sizes.map((s) => {
                  const v = inColour.find((x) => sameColour(sizeOf(x), s));
                  const available = !!v?.availableForSale;
                  return (
                    <button
                      key={s}
                      type="button"
                      className="opt-size"
                      aria-pressed={sameColour(s, size)}
                      disabled={!available}
                      aria-label={available ? s : `${s}, sold out`}
                      onClick={() => {
                        setSize(s);
                        setMessage(null);
                      }}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="pdp-actions">
            <button type="button" className="btn btn-block" onClick={add} disabled={pending || soldOut}>
              {soldOut ? "Sold out" : pending ? "Adding…" : "Add to bag"}
            </button>
            <WishlistButton
              variant="box"
              item={{
                key: `${product.handle}:${colour ?? ""}`,
                href: `/products/${product.handle}${colour ? `?colour=${encodeURIComponent(colour.toLowerCase())}` : ""}`,
                title,
                image: images[0] ?? null,
                price: shown.price,
                compareAtPrice: shown.compareAtPrice,
              }}
            />
          </div>
          <p className={`pdp-message ${message?.kind === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
            {message?.text}
            {message?.kind === "ok" && (
              <>
                {" "}
                <Link href="/bag" className="u">
                  View bag
                </Link>
              </>
            )}
          </p>

          {product.descriptionHtml && (
            <div className="pdp-description rich" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          )}

          <dl className="details">
            {details.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Gallery({ images, title }: { images: ShopImage[]; title: string }) {
  return (
    <div className="gallery" aria-label={`${title} images`}>
      {images.length === 0 && <div className="gallery-item" />}
      {images.map((img, i) => (
        <ZoomImage key={img.url} image={img} alt={i === 0 ? title : `${title}, image ${i + 1}`} priority={i === 0} />
      ))}
    </div>
  );
}

/** Hover (or tap) to zoom 2x, following the pointer. */
function ZoomImage({ image, alt, priority }: { image: ShopImage; alt: string; priority: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);

  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <div
      ref={ref}
      className={`gallery-item zoomable ${zoomed ? "is-zoomed" : ""}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setZoomed(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setZoomed(false)}
      onPointerMove={move}
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") {
          move(e as unknown as React.PointerEvent);
          setZoomed((z) => !z);
        }
      }}
    >
      <ProductImage image={image} alt={alt} sizes="(max-width: 900px) 100vw, 55vw" priority={priority} />
    </div>
  );
}
