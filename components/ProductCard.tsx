import Link from "next/link";
import { swatch } from "@/lib/options";
import type { ProductCard as Card } from "@/lib/types";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { WishlistButton } from "./Wishlist";

export function ProductCard({ card, priority = false }: { card: Card; priority?: boolean }) {
  const sizes = "(max-width: 700px) 50vw, 25vw";
  return (
    <article className="card">
      <Link href={card.href} className="card-link">
        <div className={`card-media${card.hoverImage ? " has-hover" : ""}`}>
          <ProductImage image={card.image} alt={card.title} sizes={sizes} priority={priority} className="card-img" />
          {card.hoverImage && (
            <ProductImage image={card.hoverImage} alt="" sizes={sizes} className="card-img card-img-hover" />
          )}
          {!card.available && <span className="card-badge">Sold out</span>}
          {card.available && card.sizes.length > 0 && (
            <span className="card-sizes" aria-hidden="true">
              {card.sizes.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </span>
          )}
        </div>
        <div className="card-meta">
          <div className="card-names">
            <h3 className="card-title">{card.title}</h3>
            {card.subtitle && <p className="card-sub">{card.subtitle}</p>}
          </div>
          <Price price={card.price} compareAtPrice={card.compareAtPrice} />
        </div>
        {card.colours.length > 1 && (
          <p className="card-swatches">
            <span className="sr-only">Comes in {card.colours.join(", ")}</span>
            {card.colours.map((c) => (
              <span
                key={c}
                className="card-swatch"
                data-on={c === card.colour}
                style={{ background: swatch(c) }}
                aria-hidden="true"
              />
            ))}
          </p>
        )}
      </Link>
      <WishlistButton
        item={{
          key: card.key,
          href: card.href,
          title: card.title,
          image: card.image,
          price: card.price,
          compareAtPrice: card.compareAtPrice,
        }}
      />
    </article>
  );
}

export function ProductGrid({ cards, eager = 0 }: { cards: Card[]; eager?: number }) {
  return (
    <div className="grid">
      {cards.map((c, i) => (
        <ProductCard key={c.key} card={c} priority={i < eager} />
      ))}
    </div>
  );
}
