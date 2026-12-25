import Image from "next/image";
import type { ShopImage } from "@/lib/types";

/** Cut-out product shots (transparent PNG, WebP or SVG) sit inside the tile; photos fill it. */
export function isCutout(url: string): boolean {
  return /\.(png|webp|svg)(\?|$)/i.test(url) && url.startsWith("/");
}

/** Fills its (positioned) parent. */
export function ProductImage({
  image,
  sizes,
  priority = false,
  alt,
  className = "",
}: {
  image: ShopImage | null;
  sizes: string;
  priority?: boolean;
  alt?: string;
  className?: string;
}) {
  if (!image) return null;
  const altText = alt ?? image.altText ?? "";
  if (isCutout(image.url)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image.url}
        alt={altText}
        className={`img-illustration ${className}`}
        loading={priority ? "eager" : "lazy"}
        draggable={false}
      />
    );
  }
  return (
    <Image src={image.url} alt={altText} fill sizes={sizes} priority={priority} className={`img-photo ${className}`} />
  );
}
