"use client";

import Link from "next/link";
import { percentOff } from "@/lib/format";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { useWishlist, WishlistButton } from "./Wishlist";

export function WishlistView() {
  const { items, ready } = useWishlist();
  if (!ready) return <div className="grid grid-3" aria-busy="true" />;
  if (!items.length) {
    return (
      <div className="empty">
        <p>Tap the heart on any piece to save it here.</p>
        <Link href="/shop" className="btn">
          Shop everything
        </Link>
      </div>
    );
  }
  return (
    <div className="grid grid-3">
      {items.map((item) => {
        const off = percentOff(item.price, item.compareAtPrice);
        return (
          <article className="card" key={item.key}>
            <Link href={item.href} className="card-link">
              <div className="card-media">
                <ProductImage image={item.image} alt={item.title} sizes="(max-width: 700px) 50vw, 33vw" />
                {off > 0 && <span className="card-badge sale">{off}% off</span>}
              </div>
              <div className="card-meta">
                <h3 className="card-title">{item.title}</h3>
                <Price price={item.price} compareAtPrice={item.compareAtPrice} />
              </div>
            </Link>
            <WishlistButton item={item} />
          </article>
        );
      })}
    </div>
  );
}
