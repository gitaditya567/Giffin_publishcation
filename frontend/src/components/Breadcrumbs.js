"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const LABELS = {
  about: "About Us",
  gallery: "Gallery",
  blog: "Blog",
  "book-reviews": "Book Reviews",
  "book-store": "Book Store",
  "e-book": "E-Books",
  "publish-book": "Publish a Book",
  "publish-chapter": "Publish a Chapter",
  journals: "Research Papers & Journals",
  contact: "Contact Us",
  cart: "Your Cart",
  login: "Sign In",
  signup: "Create Account",
  dashboard: "Dashboard",
  policies: "Policies",
};

export default function Breadcrumbs() {
  const pathname = usePathname();
  if (!pathname || pathname === "/") return null;

  const segment = pathname.split("/").filter(Boolean)[0];
  const label = LABELS[segment] || segment.replace(/-/g, " ");

  return (
    <div className="crumbs">
      <nav className="crumbs-inner" aria-label="Breadcrumb" key={pathname}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Home size={14} /> Home
        </Link>
        <ChevronRight size={14} />
        <strong>{label}</strong>
      </nav>
    </div>
  );
}
