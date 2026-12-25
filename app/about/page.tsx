import type { Metadata } from "next";
import { ImageSlot } from "@/components/ImageSlot";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Only Misahna is a streetwear brand born from a shared vision between two sisters, Misaha and Sana, in Pune.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap page">
      <h1 className="h1">Streetwear has no boundaries.</h1>
      <div className="about-intro">
        <p className="lead">
          The Only Misahna is a streetwear brand born from a shared vision between two sisters: a space to
          experiment with trends, push techniques and turn everyday silhouettes into bold expressions.
        </p>
        <p>
          Every piece is designed to make a statement. It is made to be worn, styled and owned by all age groups and
          every body type.
        </p>
      </div>
      <div className="founders">
        <figure>
          <ImageSlot src={site.photos.misaha} alt="Photo of Misaha" sizes="(max-width: 800px) 100vw, 50vw" className="founder-image" />
          <figcaption>
            <h2 className="founder-name">Misaha, stylist</h2>
            <p>A fashion stylist with a passion for storytelling. She uses clothing to spark conversation and connect with people.</p>
          </figcaption>
        </figure>
        <figure>
          <ImageSlot src={site.photos.sana} alt="Photo of Sana" sizes="(max-width: 800px) 100vw, 50vw" className="founder-image" />
          <figcaption>
            <h2 className="founder-name">Sana, strategist</h2>
            <p>The strategy and finance mind. She turns that creative energy into a grounded brand, built to last.</p>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
