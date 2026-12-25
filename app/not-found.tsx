import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page narrow">
      <h1 className="h1">Page not found</h1>
      <p>This page has moved or doesn’t exist.</p>
      <Link href="/shop" className="btn">
        Shop everything
      </Link>
    </div>
  );
}
