"use client";

import { usePathname } from "next/navigation";

/** Hides the public site's header, footer and effects inside the admin panel. */
export default function PublicOnly({ children }) {
  const pathname = usePathname();
  return pathname === "/admin" || pathname.startsWith("/admin/") ? null : children;
}
