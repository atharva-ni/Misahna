import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { site } from "@/lib/site";

export async function Footer() {
  const categories = await getCategories();
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <Link href="/" className="footer-logo" aria-label="Misahna home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/misahna-primary-white.svg" alt="Misahna" width={176} height={71} loading="lazy" />
          </Link>
          <p className="footer-line">
            Minimal streetwear in cotton, <em>made to be worn</em>.
          </p>
        </div>

        <div className="footer-cols">
          <nav aria-label="Shop">
            <p className="footer-head">Shop</p>
            <ul>
              <li><Link href="/shop">Shop all</Link></li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Help">
            <p className="footer-head">Help</p>
            <ul>
              <li><Link href="/track-order">Track order</Link></li>
              <li><Link href="/policies/shipping">Shipping</Link></li>
              <li><Link href="/policies/returns-and-cancellation">Returns and cancellation</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </nav>
          <nav aria-label="Misahna">
            <p className="footer-head">Misahna</p>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/account">Account</Link></li>
              <li><Link href="/wishlist">Wishlist</Link></li>
            </ul>
          </nav>
          <nav aria-label="Follow">
            <p className="footer-head">Follow</p>
            <ul>
              <li><a href={site.instagram} target="_blank" rel="noopener">Instagram</a></li>
              <li><a href={site.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a href={`mailto:${site.email}`}>Email</a></li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {site.legalName}
            {site.gstin && <> · GSTIN {site.gstin}</>}
          </p>
          <ul className="footer-legal">
            <li><Link href="/policies/privacy">Privacy</Link></li>
            <li><Link href="/policies/terms">Terms</Link></li>
          </ul>
        </div>
      </div>

      {/* the wordmark, wide and faint, behind the links */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/misahna-horizontal-black.svg" alt="" className="footer-mark" aria-hidden="true" loading="lazy" />
    </footer>
  );
}
