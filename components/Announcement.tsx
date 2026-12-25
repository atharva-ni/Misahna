import Link from "next/link";
import { getSiteSettings } from "@/lib/content";

/**
 * The optional slim bar above the header. Off unless an announcement is set in
 * Shopify: Metaobjects > Site settings. Messages split by " · " show one by one on phones.
 */
export async function Announcement() {
  const { announcement, announcementLink } = await getSiteSettings();
  if (!announcement) return null;
  const parts = announcement.split(/\s+·\s+/).filter(Boolean);
  const text = (
    <span className="announce-text">
      {parts.map((p, i) => (
        <span key={i} className={i > 0 ? "announce-more" : undefined}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          {p}
        </span>
      ))}
    </span>
  );
  return (
    <div className="announce">
      {announcementLink ? <Link href={announcementLink}>{text}</Link> : text}
    </div>
  );
}
