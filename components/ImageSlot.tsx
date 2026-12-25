import Image from "next/image";

/** A photo, or a bone placeholder with a caption until the photo is ready. */
export function ImageSlot({
  src,
  alt,
  sizes,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`slot ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="img-photo" />
      ) : (
        <span className="slot-caption">{alt}</span>
      )}
    </div>
  );
}
