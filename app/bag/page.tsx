import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton, CouponForm, QuantityControls } from "@/components/BagControls";
import { ProductImage } from "@/components/ProductImage";
import { getCart } from "@/lib/cart";
import { colourTitle, formatMoney } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default async function BagPage() {
  const cart = await getCart();

  if (!cart || cart.lines.length === 0) {
    return (
      <div className="wrap page">
        <h1 className="h1">Your bag</h1>
        <div className="empty">
          <p>Your bag is empty.</p>
          <Link href="/shop" className="btn">
            Shop everything
          </Link>
        </div>
      </div>
    );
  }

  const discount = Math.max(0, cart.subtotal.amount - cart.total.amount);
  const remaining = site.freeDeliveryOver - cart.total.amount;
  const currency = cart.total.currencyCode;

  return (
    <div className="wrap page">
      <h1 className="h1">Your bag</h1>
      <div className="bag">
        <ul className="bag-lines">
          {cart.lines.map((line) => {
            const title = colourTitle(line.productTitle, line.colour);
            const href = `/products/${line.handle}${line.colour ? `?colour=${encodeURIComponent(line.colour.toLowerCase())}` : ""}`;
            return (
              <li key={line.id} className="bag-line">
                <Link href={href} className="bag-thumb" tabIndex={-1} aria-hidden="true">
                  <ProductImage image={line.image} alt="" sizes="140px" />
                </Link>
                <div className="bag-line-body">
                  <div className="bag-line-top">
                    <div>
                      <Link href={href}>{title}</Link>
                      {line.size && <p className="muted">Size {line.size}</p>}
                    </div>
                    <span>{formatMoney(line.lineTotal)}</span>
                  </div>
                  <QuantityControls lineId={line.id} quantity={line.quantity} title={title} />
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="h-small">
            Order total
          </h2>
          <dl className="summary-rows">
            <div>
              <dt>Items</dt>
              <dd>{formatMoney(cart.subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div>
                <dt>Discount</dt>
                <dd>−{formatMoney({ amount: discount, currencyCode: currency })}</dd>
              </div>
            )}
            <div>
              <dt>Delivery</dt>
              <dd>{remaining <= 0 ? "Free" : "Calculated at checkout"}</dd>
            </div>
          </dl>
          <dl className="summary-total">
            <div>
              <dt>Total</dt>
              <dd>{formatMoney(cart.total)}</dd>
            </div>
          </dl>
          <p className="summary-note">Includes GST</p>
          {remaining > 0 && (
            <p className="summary-note">
              Add {formatMoney({ amount: remaining, currencyCode: currency })} more for free delivery.
            </p>
          )}

          <CouponForm applied={cart.discountCodes} />
          <CheckoutButton />
          <p className="summary-note">Pay by UPI, credit card or debit card.</p>
        </aside>
      </div>
    </div>
  );
}
