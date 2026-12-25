import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPolicy, POLICY_PAGES, type PolicySlug } from "@/lib/policies";

type Params = Promise<{ slug: string }>;

const isSlug = (s: string): s is PolicySlug => s in POLICY_PAGES;

export function generateStaticParams() {
  return Object.keys(POLICY_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (!isSlug(slug)) return {};
  return { title: POLICY_PAGES[slug].label, alternates: { canonical: `/policies/${slug}` } };
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const policy = await getPolicy(slug);
  return (
    <div className="wrap page narrow-text">
      <h1 className="h1">{policy.title}</h1>
      {policy.isHtml ? (
        <div className="rich" dangerouslySetInnerHTML={{ __html: policy.body }} />
      ) : (
        <div className="rich">
          {policy.body.split("\n\n").map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
    </div>
  );
}
