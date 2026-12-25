"use client";

import { useEffect, useState } from "react";
import { BADGE_ICONS } from "./badgeIcons";

/**
 * Phones only: the trust badges as a slim band above the banner, showing one
 * at a time. Screen readers get all of them as a list. With reduced motion
 * the band is hidden and the full badge strip shows instead (see CSS).
 */
export function TrustBand({ items }: { items: { label: string; value: string }[] }) {
  const n = items.length;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % n), 3200);
    return () => window.clearInterval(t);
  }, [n]);

  if (!n) return null;
  return (
    <div className="trust-band" role="region" aria-label="Delivery and payment">
      <ul>
        {items.map((it, i) => (
          <li key={it.label} className={i === active ? "is-on" : i === (active - 1 + n) % n ? "is-out" : undefined}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={BADGE_ICONS[i % BADGE_ICONS.length]} stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <strong>{it.label}</strong>
            {it.value && <span>{it.value}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
