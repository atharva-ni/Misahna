import Link from "next/link";
import { getCart } from "@/lib/cart";
import { getCategories } from "@/lib/catalog";
import { BagIcon, SearchIcon, UserIcon } from "./icons";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const [cart, categories] = await Promise.all([getCart(), getCategories()]);
  const count = cart?.totalQuantity ?? 0;
  return (
    <header className="header">
      <div className="header-inner wrap">
        <div className="header-left">
          <MobileMenu categories={categories} />
          <nav className="header-nav" aria-label="Main">
            <Link href="/shop">Shop</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/shop/${c.slug}`}>
                {c.name}
              </Link>
            ))}
            <Link href="/about">About</Link>
          </nav>
        </div>
        <Link href="/" className="header-logo" aria-label="Misahna home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/misahna-horizontal-black.svg" alt="Misahna" width={280} height={44} />
        </Link>
        <div className="header-right">
          <Link href="/shop#search" aria-label="Search" className="icon-link">
            <SearchIcon />
          </Link>
          <Link href="/account" aria-label="Account" className="icon-link hide-mobile">
            <UserIcon />
          </Link>
          <Link
            href="/bag"
            aria-label={count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag"}
            className="icon-link bag-link"
          >
            <BagIcon />
            {count > 0 && (
              <span className="bag-count" aria-hidden="true">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
