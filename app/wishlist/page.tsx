import type { Metadata } from "next";
import { WishlistView } from "@/components/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <div className="wrap page">
      <h1 className="h1">Wishlist</h1>
      <WishlistView />
    </div>
  );
}
