"use client";

import Link from "next/link";
import { useState } from "react";
import { swatch } from "@/lib/options";
import type { ShopImage } from "@/lib/types";
import { ProductImage } from "./ProductImage";

export type HeroOption = { colour: string; alt: string; image: ShopImage | null };

export function Hero({
  headline,
  options,
  ctaLabel,
  ctaHref,
}: {
  headline: string;
  options: HeroOption[];
  ctaLabel: string;
  ctaHref: string;
}) {
  const [active, setActive] = useState(0);
  const current = options[active];
  return (
    <section className="hero">
      <div className="hero-media">
        {options.map((o, i) => (
          <div key={o.colour} className="hero-image" hidden={i !== active}>
            <ProductImage image={o.image} alt={o.alt} sizes="100vw" priority={i === 0} />
          </div>
        ))}
      </div>
      <div className="hero-bar wrap">
        <h1 className="hero-title">{headline}</h1>
        <div className="hero-actions">
          {options.length > 1 && (
            <div className="hero-dots" role="group" aria-label="Colour">
              {options.map((o, i) => (
                <button
                  key={o.colour}
                  type="button"
                  className="dot"
                  style={{ background: swatch(o.colour) }}
                  aria-pressed={i === active}
                  aria-label={o.colour}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
          )}
          <Link href={current ? `${ctaHref}?colour=${current.colour.toLowerCase()}` : ctaHref} className="u">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
