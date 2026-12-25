import { formatMoney, percentOff } from "@/lib/format";
import type { Money } from "@/lib/types";

export function Price({
  price,
  compareAtPrice,
  showPercent = false,
}: {
  price: Money;
  compareAtPrice: Money | null;
  showPercent?: boolean;
}) {
  const off = percentOff(price, compareAtPrice);
  return (
    <span className="price">
      {off > 0 && (
        <s className="price-was">
          <span className="sr-only">Was </span>
          {formatMoney(compareAtPrice!)}
        </s>
      )}
      <span className="price-now">
        {off > 0 && <span className="sr-only">Now </span>}
        {formatMoney(price)}
      </span>
      {showPercent && off > 0 && <span className="sale">{off}% off</span>}
    </span>
  );
}
