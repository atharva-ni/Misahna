import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopView, type SearchParams } from "@/components/ShopView";
import { getCategories } from "@/lib/catalog";

type Params = Promise<{ category: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  const match = (await getCategories()).find((c) => c.slug === category);
  if (!match) return {};
  return {
    title: match.name,
    description: `Shop Misahna ${match.name.toLowerCase()}: minimal streetwear in white, beige and black. Free delivery across India over ₹999.`,
    alternates: { canonical: `/shop/${match.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { category } = await params;
  const categories = await getCategories();
  if (!categories.some((c) => c.slug === category)) notFound();
  return <ShopView category={category} searchParams={searchParams} />;
}
