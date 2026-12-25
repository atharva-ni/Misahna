import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer, getSession, isAccountsConfigured, type Customer } from "@/lib/customer-account";
import { formatMoney } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

type SP = Promise<Record<string, string | string[] | undefined>>;

const errors: Record<string, string> = {
  setup: "Sign in isn't switched on yet. It opens once the store is connected to Shopify.",
  state: "That sign-in link has expired. Please try again.",
  failed: "We couldn't sign you in. Please try again.",
};

export default async function AccountPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const session = isAccountsConfigured ? await getSession() : { state: "none" as const };
  if (session.state === "expired") redirect("/account/refresh");

  if (session.state === "ok") {
    let customer: Customer | null = null;
    try {
      customer = await getCustomer(session.accessToken);
    } catch (e) {
      console.error("Customer Account API failed", e);
    }
    if (!customer) {
      return (
        <div className="wrap page narrow">
          <h1 className="h1">Account</h1>
          <p>We couldn’t load your orders just now.</p>
          <p>
            <a href="/account/logout" className="u">
              Sign out
            </a>{" "}
            and sign in again, or <Link href="/contact" className="u">contact us</Link>.
          </p>
        </div>
      );
    }
    return <Orders customer={customer} />;
  }

  const error = typeof sp.error === "string" ? errors[sp.error] : undefined;
  return (
    <div className="wrap page narrow">
      <h1 className="h1">Sign in</h1>
      <p>We’ll send a one-time code. There’s no password to remember.</p>
      <form className="stack-form" action="/account/login" method="get">
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <button type="submit" className="btn btn-block">
          Send code
        </button>
        {error && <p className="form-error">{error}</p>}
      </form>
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function orderStatus(o: Customer["orders"]["nodes"][number]): string {
  const f = o.fulfillments.nodes[0];
  if (f?.status === "SUCCESS") return "Shipped";
  if (o.financialStatus === "REFUNDED") return "Refunded";
  if (o.financialStatus === "VOIDED") return "Cancelled";
  return "Being packed";
}

function Orders({ customer }: { customer: Customer }) {
  const orders = customer.orders.nodes;
  return (
    <div className="wrap page">
      <div className="section-head">
        <h1 className="h1">{customer.firstName ? `Hello, ${customer.firstName}` : "Your account"}</h1>
        <a href="/account/logout" className="u">
          Sign out
        </a>
      </div>
      {customer.emailAddress && <p className="muted">Signed in as {customer.emailAddress.emailAddress}</p>}

      <h2 className="h-small orders-title">Your orders</h2>
      {orders.length === 0 ? (
        <div className="empty">
          <p>No orders yet.</p>
          <Link href="/shop" className="btn">
            Shop everything
          </Link>
        </div>
      ) : (
        <ul className="orders">
          {orders.map((o) => {
            const tracking = o.fulfillments.nodes.flatMap((f) => f.trackingInformation).find((t) => t.url);
            return (
              <li key={o.id} className="order">
                <div>
                  <p className="order-name">Order {o.name}</p>
                  <p className="muted">
                    {dateFmt.format(new Date(o.processedAt))} · {orderStatus(o)}
                  </p>
                  <p className="muted">
                    {o.lineItems.nodes
                      .map((l) => `${l.title}${l.variantTitle ? ` (${l.variantTitle})` : ""} × ${l.quantity}`)
                      .join(", ")}
                  </p>
                </div>
                <div className="order-side">
                  <span>{formatMoney({ amount: Number(o.totalPrice.amount), currencyCode: o.totalPrice.currencyCode })}</span>
                  {tracking?.url && (
                    <a href={tracking.url} target="_blank" rel="noopener" className="u">
                      Track with {tracking.company ?? site.courier}
                    </a>
                  )}
                  <a href={o.statusPageUrl} target="_blank" rel="noopener" className="u">
                    Order details
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
