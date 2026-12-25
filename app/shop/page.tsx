import type { Metadata } from "next";
import { ShopView, type SearchParams } from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Shop everything",
  description: "Shop Misahna tshirts, sweatshirts and hoodies in white, beige and black. Free delivery across India over ₹999.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  return <ShopView category={null} searchParams={searchParams} />;
}
