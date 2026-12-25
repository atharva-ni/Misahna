"use client";

import { useMemo, useState } from "react";
import type { ProductCard as Card } from "@/lib/types";
import { ProductCard } from "../ProductCard";

/** A grid with a tab for each product type, like a store's "Trending" row. */
export function ProductTabs({ cards }: { cards: Card[] }) {
  const types = useMemo(() => [...new Set(cards.map((c) => c.productType).filter(Boolean))], [cards]);
  const [tab, setTab] = useState<string | null>(null);
  const matching = tab ? cards.filter((c) => c.productType === tab) : cards;
  // Whole rows of four on a computer, so the grid never ends with a lone card
  const shown = matching.length > 4 ? matching.slice(0, Math.floor(matching.length / 4) * 4) : matching;
  return (
    <>
      {types.length > 1 && (
        <div className="tabs" role="group" aria-label="Filter by piece">
          {[null, ...types].map((t) => (
            <button key={t ?? "all"} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t ?? "All"}
            </button>
          ))}
        </div>
      )}
      <div className="grid">
        {shown.map((c) => (
          <ProductCard key={c.key} card={c} />
        ))}
      </div>
    </>
  );
}
