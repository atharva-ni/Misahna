import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Track order",
  description: "Track your Misahna order. Orders arrive with Delhivery 3 to 6 days after you order.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  const ask = `${site.whatsapp}?text=${encodeURIComponent("Hi Misahna, can you check my order? Order number: ")}`;
  return (
    <div className="wrap page two-col">
      <div>
        <h1 className="h1">Track order</h1>
        <p>
          Your shipping email has a link that shows where your order is. You can also sign in with the email you
          ordered with to see every order.
        </p>
        <Link href="/account" className="btn">
          See my orders
        </Link>
      </div>
      <div className="aside-block">
        <h2 className="h-small">Can’t find the email?</h2>
        <p>
          Orders arrive with {site.courier}, 3 to 6 days after you order. Send us your order number and we’ll check
          it for you.
        </p>
        <a href={ask} target="_blank" rel="noopener" className="u">
          Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}
