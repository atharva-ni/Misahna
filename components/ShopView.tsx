import Link from "next/link";
import { Suspense } from "react";
import { getCategories, getShop, SORTS, type ShopQuery } from "@/lib/catalog";
import { ProductGrid } from "./ProductCard";
import { ShopFilters, ShopSearch } from "./ShopFilters";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export async function ShopView({ category, searchParams }: { category: string | null; searchParams: SearchParams }) {
  const sp = await searchParams;
  const query: ShopQuery = {
    category: category ?? undefined,
    colour: one(sp.colour),
    size: one(sp.size),
    sort: one(sp.sort),
    q: one(sp.q),
  };
  const [categories, { cards, colours, sizes }] = await Promise.all([getCategories(), getShop(query)]);
  const heading = categories.find((c) => c.slug === category)?.name ?? "Everything";

  const count = `${cards.length} ${cards.length === 1 ? "piece" : "pieces"}`;

  return (
    <div className="shop">
      <header className="shop-hero wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {category ? <Link href="/shop">Shop</Link> : <span aria-current="page">Shop</span>}
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{heading}</span>
            </>
          )}
        </nav>
        <h1 className="shop-title">{heading}</h1>
      </header>
      <div className="shop-bar">
        <div className="wrap shop-bar-in">
          <Suspense>
            <ShopFilters categories={categories} activeCategory={category} colours={colours} sizes={sizes} sorts={SORTS} count={cards.length} />
          </Suspense>
          <div className="shop-tools">
            <p className="shop-count" role="status">
              {count}
            </p>
            <Suspense>
              <ShopSearch />
            </Suspense>
          </div>
        </div>
      </div>
      <div className="wrap shop-grid">
        {cards.length ? (
          <ProductGrid cards={cards} eager={4} />
        ) : (
          <div className="empty">
            <p>Nothing matches that yet. Try another colour, size or search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
