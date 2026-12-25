"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/lib/site";
type Category = { slug: string; name: string };

/**
 * The menu behind the three-line button on phones and tablets: every
 * category, then account and help links. A native modal
 * dialog, so focus stays inside and Escape closes it.
 */
export function MobileMenu({ categories }: { categories: Category[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // close after navigating
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="menu-btn icon-link" onClick={open} aria-label="Menu" aria-haspopup="dialog">
        <MenuIcon />
      </button>
      <dialog
        ref={dialog}
        className="menu"
        aria-label="Menu"
        onClick={(e) => {
          // a click on the backdrop, or on any link, closes the menu
          const t = e.target as HTMLElement;
          if (t === dialog.current || t.closest("a")) close();
        }}
      >
        <div className="menu-in">
          <div className="menu-head">
            <span className="tag">Menu</span>
            <button type="button" className="icon-link" onClick={close} aria-label="Close menu">
              <CloseIcon />
            </button>
          </div>

          <nav aria-label="Categories">
            <ul className="menu-cats">
              <li>
                <Link href="/shop" className="menu-cat">
                  Shop all
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`} className="menu-cat">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="menu-links">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/account">Account</Link></li>
            <li><Link href="/wishlist">Wishlist</Link></li>
            <li><Link href="/track-order">Track order</Link></li>
            <li><Link href="/policies/returns-and-cancellation">Returns</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>

          <div className="menu-foot">
            <span className="tag">Follow</span>
            <span className="menu-social">
              <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
              <a href={site.whatsapp} target="_blank" rel="noopener">WhatsApp</a>
            </span>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/misahna-emblem-black.svg" alt="" className="menu-mark" aria-hidden="true" />
        </div>
      </dialog>
    </>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 6.5h18M3 12h18M3 17.5h18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="m5 5 14 14M19 5 5 19" />
    </svg>
  );
}
