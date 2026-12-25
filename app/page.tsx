import { JsonLd } from "@/components/Analytics";
import { Sections } from "@/components/sections/Sections";
import { getHomeSections } from "@/lib/content";
import { site } from "@/lib/site";

// The home page. Sections come from the Shopify entry home_page/home and
// can be added, removed or reordered there.
export default async function Home() {
  const sections = await getHomeSections();
  return (
    <>
      <OrganizationLd />
      <Sections sections={sections} />
    </>
  );
}

function OrganizationLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name: site.name,
        legalName: site.legalName,
        url: site.url,
        logo: `${site.url}/android-chrome-512x512.png`,
        email: site.email,
        telephone: site.phone,
        sameAs: [site.instagram],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Sanu Mansion, Sun Empire Society, Phase 1, Sinhagad Road",
          addressLocality: "Pune",
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
      }}
    />
  );
}
