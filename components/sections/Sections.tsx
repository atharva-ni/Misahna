import Link from "next/link";
import { ImageSlot } from "@/components/ImageSlot";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { getCollectionCards } from "@/lib/catalog";
import type { ContentLink, Section, Tile } from "@/lib/content/types";
import { ArtImage } from "./ArtImage";
import { Banner, Frame } from "./Banner";
import { CopyCode } from "./CopyCode";
import { Marquee } from "./Marquee";
import { Motion } from "./Motion";
import { ProductTabs } from "./ProductTabs";
import { Scroller } from "./Scroller";
import { Rich, Words } from "./rich";
import { BADGE_ICONS } from "./badgeIcons";
import { TrustBand } from "./TrustBand";

/** Renders the home page sections in the order they come from Shopify. */
export function Sections({ sections }: { sections: Section[] }) {
  // On phones the trust badges also show as a slim rotating band above the banner.
  const trust = sections.find((s) => s.type === "specs" && s.style === "badges");
  // One steady page heading; banner slides use h2 so it never changes as they rotate.
  return (
    <Motion className="home">
      <h1 className="sr-only">Misahna: minimal streetwear</h1>
      {trust?.type === "specs" && <TrustBand items={trust.items} />}
      {sections.map((s) => (
        <Block key={s.id} section={s} />
      ))}
    </Motion>
  );
}

function Block({ section: s }: { section: Section }) {
  switch (s.type) {
    case "banner":
      return <Banner slides={s.slides} layout={s.layout} interval={s.interval} />;
    case "marquee":
      return <Marquee items={s.items} style={s.style} />;
    case "categories":
      return <Categories section={s} />;
    case "products":
      return <Products section={s} />;
    case "feature":
      return (
        <section className="feature">
          <div className="wrap">
            <Head title={s.title} />
          </div>
          <div className={`feature-grid wrap feature-${Math.min(s.cards.length, 3)}`}>
            {s.cards.map((c) => (
              <Link key={c.id} href={c.link?.href ?? "/shop"} className="feature-card" data-reveal>
                {c.image && (
                  <ArtImage
                    image={c.image}
                    mobile={c.mobileImage}
                    focus="top"
                    sizes={`(max-width: 760px) 100vw, ${Math.round(100 / Math.min(s.cards.length, 3))}vw`}
                  />
                )}
                <span className="feature-text">
                  {c.eyebrow && <span className="feature-eyebrow">{c.eyebrow}</span>}
                  {c.title && <span className="feature-title">{c.title}</span>}
                  {c.link && <span className="btn btn-light btn-sm">{c.link.label}</span>}
                </span>
              </Link>
            ))}
          </div>
        </section>
      );
    case "quote":
      return (
        <section className="quote">
          <div className="wrap">
            <div className="seal" data-reveal>
              <Frame />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/misahna-emblem-black.svg" alt="" className="seal-mark" loading="lazy" />
            </div>
            <blockquote>
              <p className="quote-text" data-words>
                <Words text={s.quote} />
              </p>
              {s.attribution && (
                <footer className="tag" data-reveal>
                  {s.attribution}
                </footer>
              )}
            </blockquote>
          </div>
        </section>
      );
    case "specs":
      return s.style === "badges" ? <Badges items={s.items} /> : <SpecTags items={s.items} />;
    case "promo":
      return (
        <section className="promo wrap">
          <div className="promo-inner" data-reveal>
            <div className="promo-media" data-clip>
              {s.image && (
                <div className="promo-img">
                  <ArtImage image={s.image} mobile={s.mobileImage} sizes="(max-width: 800px) 100vw, 55vw" focus="top" />
                </div>
              )}
            </div>
            <div className="promo-text">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/misahna-emblem-black.svg" alt="" className="watermark" loading="lazy" />
              {s.eyebrow && <p className="tag">{s.eyebrow}</p>}
              <h2 className="promo-title">
                <Rich text={s.headline} />
              </h2>
              {s.code && <CopyCode code={s.code} />}
              {s.link && (
                <Link href={s.link.href} className="btn">
                  {s.link.label}
                </Link>
              )}
            </div>
          </div>
        </section>
      );
    case "story":
      return (
        <section className={`story wrap story-${s.imageSide}`}>
          <div className="story-fig">
            <div className="story-media" data-clip>
              {s.image ? (
                <div className="story-img" data-parallax="10">
                  <ArtImage image={s.image} sizes="(max-width: 800px) 100vw, 50vw" />
                </div>
              ) : (
                <ImageSlot src="" alt="Photo of Misaha and Sana" sizes="50vw" className="story-image" />
              )}
            </div>
          </div>
          <div className="story-text" data-reveal>
            {s.caption && <span className="tag story-cap">{s.caption}</span>}
            <h2 className="h2">
              <Rich text={s.title} />
            </h2>
            {s.text && <p>{s.text}</p>}
            {s.link && (
              <Link href={s.link.href} className="u">
                {s.link.label}
              </Link>
            )}
          </div>
        </section>
      );
  }
}

/** Section title. Its link, if any, sits under the section (see Foot). */
function Head({ title }: { title: string }) {
  if (!title) return null;
  return (
    <div className="sec-head" data-reveal>
      <h2 className="sec-title">{title}</h2>
    </div>
  );
}

// Categories show straight away (no fade-in), so the section never looks empty.
function Categories({ section: s }: { section: Extract<Section, { type: "categories" }> }) {
  if (s.style === "shortcuts") {
    return (
      <section className="cats-shortcuts">
        <Scroller
          head={<Head title={s.title} />}
          label={s.title || "Categories"}
          className={`shortcuts${s.tiles.length <= 6 ? " shortcuts-fit" : ""}`}
        >
          {s.tiles.map((t) => (
            <li key={t.id}>
              <Link href={t.href} className="shortcut">
                <span className="shortcut-media">{t.image && <ShortcutImage tile={t} />}</span>
                <span className="shortcut-name">
                  {t.title}
                  {t.note && <span className="shortcut-note">{t.note}</span>}
                </span>
              </Link>
            </li>
          ))}
        </Scroller>
      </section>
    );
  }
  return (
    <section className="cats-tiles wrap">
      <Head title={s.title} />
      <div className="tiles">
        {s.tiles.map((t) => (
          <Link key={t.id} href={t.href} className="tile">
            <div className="tile-media" data-clip>
              {t.image && (
                <div className="tile-img">
                  <ArtImage image={t.image} sizes="(max-width: 800px) 100vw, 33vw" focus="top" />
                </div>
              )}
              <span className="tile-over">
                <span className="tile-over-name">{t.title}</span>
                {t.note && <span className="tile-over-note">{t.note}</span>}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ShortcutImage({ tile }: { tile: Tile }) {
  // Cut-outs and drawings sit inside the cell; photos fill it.
  const cut = tile.image!.url.endsWith(".svg") || tile.image!.url.endsWith(".webp") || tile.image!.url.endsWith(".png");
  return cut ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={tile.image!.url} alt="" className="shortcut-cut" />
  ) : (
    <ArtImage image={tile.image!} sizes="200px" focus="top" alt="" />
  );
}

function Foot({ link }: { link?: ContentLink | null }) {
  if (!link) return null;
  return (
    <div className="sec-foot">
      <Link href={link.href} className="btn btn-line">
        {link.label}
      </Link>
    </div>
  );
}

async function Products({ section: s }: { section: Extract<Section, { type: "products" }> }) {
  const cards = await getCollectionCards(s.collection, s.limit);
  if (!cards.length) return null;
  if (s.style === "rail") {
    return (
      <section className="prods prods-rail">
        <Scroller head={<Head title={s.title} />} label={s.title || "Products"} className="rail">
          {cards.map((c) => (
            <li key={c.key} data-reveal>
              <ProductCard card={c} />
            </li>
          ))}
        </Scroller>
        <div className="wrap">
          <Foot link={s.link} />
        </div>
      </section>
    );
  }
  return (
    <section className={`prods prods-${s.style}`}>
      <div className="wrap">
        <Head title={s.title} />
        {s.style === "tabs" ? (
          <ProductTabs cards={cards} />
        ) : (
          <div data-reveal>
            <ProductGrid cards={cards} />
          </div>
        )}
        <Foot link={s.link} />
      </div>
    </section>
  );
}

function SpecTags({ items }: { items: { label: string; value: string }[] }) {
  return (
    <section className="spec">
      <div className="wrap">
        <span className="spec-rule" data-draw />
        <dl className="spec-row">
          {items.map((it) => (
            <div key={it.label} data-reveal>
              <dt className="tag">{it.label}</dt>
              <dd>{it.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Badges({ items }: { items: { label: string; value: string }[] }) {
  return (
    <section className="badges wrap">
      <ul>
        {items.map((it, i) => (
          <li key={it.label} data-reveal>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={BADGE_ICONS[i % BADGE_ICONS.length]} stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span>
              <strong>{it.label}</strong>
              {it.value && <span className="muted">{it.value}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
