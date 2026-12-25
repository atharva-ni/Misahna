import { getImageProps } from "next/image";
import type { Focus } from "@/lib/content/types";
import type { ShopImage } from "@/lib/types";

const POS: Record<Focus, string> = { top: "50% 18%", center: "50% 50%", bottom: "50% 82%" };

/**
 * A photo that fills its (positioned) parent, with an optional separate
 * phone image. Uses Shopify's CDN or local files through next/image.
 */
export function ArtImage({
  image,
  mobile,
  sizes,
  focus = "center",
  priority = false,
  className = "",
  alt,
}: {
  image: ShopImage;
  mobile?: ShopImage | null;
  sizes: string;
  focus?: Focus;
  priority?: boolean;
  className?: string;
  alt?: string;
}) {
  const altText = alt ?? image.altText ?? "";
  const common = { alt: altText, fill: true, sizes, priority, quality: 82 } as const;
  const desk = getImageProps({ ...common, src: image.url }).props;
  const phone = mobile ? getImageProps({ ...common, src: mobile.url, sizes: "100vw" }).props : null;
  const style = { objectFit: "cover" as const, objectPosition: POS[focus] };
  return (
    <picture className={`art ${className}`}>
      {phone && <source media="(max-width: 760px)" srcSet={phone.srcSet} sizes={phone.sizes} />}
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...desk} style={{ ...desk.style, ...style }} />
    </picture>
  );
}
