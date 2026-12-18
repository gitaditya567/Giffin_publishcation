"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { NAV } from "./sections";

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

export default function AdminShell({ children }) {
  const { user, token, loading, logout, apiUrl } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [counts, setCounts] = useState({});
  const toastTimer = useRef(null);
  const logoutRef = useRef(logout);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (!isAdmin) router.replace("/dashboard");
  }, [loading, user, isAdmin, router]);

  const notify = useCallback((text, isError = false) => {
    clearTimeout(toastTimer.current);
    setToast({ text, isError });
    toastTimer.current = setTimeout(() => setToast(null), isError ? 7000 : 3500);
  }, []);

  /** Calls the API as the signed-in admin. Returns the data, or throws an Error with a readable message. */
  const api = useCallback(
    async (path, { method = "GET", body } = {}) => {
      const isForm = body instanceof FormData;
      let res;
      let json;
      try {
        res = await fetch(`${apiUrl}${path}`, {
          method,
          headers: { Authorization: `Bearer ${token}`, ...(body && !isForm && { "Content-Type": "application/json" }) },
          body: isForm ? body : body && JSON.stringify(body),
        });
        json = await res.json();
      } catch {
        throw new Error("The server did not respond. Please try again.");
      }
      if (res.status === 401) {
        logoutRef.current();
        throw new Error("You were signed out. Please sign in again.");
      }
      if (!json.success) throw new Error(json.error || "Something went wrong");
      return json.data;
    },
    [apiUrl, token]
  );

  // Numbers next to the menu items
  const refreshCounts = useCallback(async () => {
    try {
      setCounts((await api("/admin/overview")).counts);
    } catch {
      /* the open page shows its own error */
    }
  }, [api]);

  useEffect(() => {
    setMenuOpen(false);
    if (isAdmin && token) refreshCounts();
  }, [pathname, isAdmin, token, refreshCounts]);

  const value = useMemo(() => ({ api, notify, refreshCounts, user }), [api, notify, refreshCounts, user]);

  if (loading || !isAdmin)
    return (
      <div className="adm adm-wait" role="status">
        Checking your account…
      </div>
    );

  const current = pathname.split("/")[2] || "";

  return (
    <AdminContext.Provider value={value}>
      <div className={`adm ${menuOpen ? "menu-open" : ""}`}>
        <header className="adm-mobile">
          <button type="button" className="adm-icon" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-label="Menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <strong>Griffin admin</strong>
        </header>

        <aside className="adm-side">
          <Link href="/admin" className="adm-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-transparent.png" alt="Griffin Publication admin" />
          </Link>
          <nav aria-label="Admin">
            {NAV.map((group, i) => (
              <div className="adm-group" key={i}>
                {group.title && <h2>{group.title}</h2>}
                {group.items.map(({ key, label, icon: Icon }) => (
                  <Link key={key} href={key ? `/admin/${key}` : "/admin"} aria-current={current === key ? "page" : undefined}>
                    <Icon size={18} /> {label}
                    {["submissions", "orders", "messages"].includes(key) && counts[key] > 0 && (
                      <span className="adm-count" aria-label={`${counts[key]} waiting`}>
                        {counts[key]}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="adm-me">
            <span>{user.name}</span>
            <a href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} /> View website
            </a>
            <button type="button" onClick={logout}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </aside>

        <div className="adm-main">{children}</div>

        <div aria-live="polite">
          {toast && <div className={`adm-toast ${toast.isError ? "is-error" : ""}`}>{toast.text}</div>}
        </div>
      </div>
    </AdminContext.Provider>
  );
}
