"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu, X, ChevronDown, ShoppingBag, Phone, Mail, ArrowRight, LogOut, LayoutDashboard, User,
  Award, Star, Users, Handshake, BookOpen, FileText, Microscope, Newspaper, Images,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useContact } from "../context/ContentContext";

const NAV = [
  { name: "Home", href: "/" },
  {
    name: "About",
    href: "/about",
    children: [
      { name: "Who We Are", desc: "Our story and publishing values", href: "/about#who-we-are", icon: Award },
      { name: "About Founder", desc: "The vision behind Griffin", href: "/about#about-founder", icon: Star },
      { name: "Meet Our Team", desc: "Editors, advisors and support", href: "/about#our-team", icon: Users },
      { name: "Our Partners", desc: "Academies, forums and institutes", href: "/about#our-partners", icon: Handshake },
    ],
  },
  {
    name: "Publish",
    href: "/publish-book",
    children: [
      { name: "Publish a Book", desc: "ISBN, editing, design and distribution", href: "/publish-book", icon: BookOpen },
      { name: "Publish a Chapter", desc: "Contribute to edited volumes", href: "/publish-chapter", icon: FileText },
      { name: "Research Papers / Journals", desc: "Submit to peer-reviewed journals", href: "/journals", icon: Microscope },
    ],
  },
  { name: "Book Store", href: "/book-store" },
  { name: "E-Books", href: "/e-book" },
  {
    name: "Explore",
    href: "/blog",
    children: [
      { name: "Blog", desc: "Guides and insights for authors", href: "/blog", icon: Newspaper },
      { name: "Book Reviews", desc: "What reviewers say about our titles", href: "/book-reviews", icon: Star },
      { name: "Gallery", desc: "Events, launches and moments", href: "/gallery", icon: Images },
    ],
  },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cart, logout } = useApp();
  const contact = useContact();
  const panelHref = user?.role === "admin" ? "/admin" : "/dashboard";
  const panelName = user?.role === "admin" ? "Admin panel" : "Dashboard";
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // name of the open nav dropdown
  const accountRef = useRef(null);

  const cartCount = (cart || []).reduce((sum, item) => sum + (item.quantity || 0), 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setDrawerOpen(false);
    setAccountOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setAccountOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  const isActive = (item) => {
    if (item.href === "/") return pathname === "/";
    if (item.children)
      return item.children.some((c) => {
        const base = c.href.split("#")[0];
        return pathname === base || pathname.startsWith(`${base}/`);
      });
    return pathname === item.href;
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setDrawerOpen(false);
    router.push("/");
  };

  const initials = user?.name
    ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "";

  let drawerIndex = 0;

  return (
    <>
      {/* Utility bar */}
      <div className="utility-bar">
        <div className="utility-inner">
          <div className="utility-left">
            <a href={contact.phoneHref}>
              <Phone size={13} /> {contact.phone}
            </a>
            <span className="utility-sep hide-sm" />
            <a href={contact.mailHref} className="hide-sm">
              <Mail size={13} /> {contact.email}
            </a>
          </div>
          <div className="utility-right">
            {contact.announcement && (
              <span className="utility-note">
                <span className="dot" /> {contact.announcement}
              </span>
            )}
            {!user && (
              <>
                <span className="utility-sep hide-sm" />
                <Link href="/login">Sign in</Link>
                <Link href="/signup">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Griffin Publication home">
            <img src="/logo-transparent.png" alt="Griffin Publication" />
          </Link>

          <nav aria-label="Primary">
            <ul className="nav-menu">
              {NAV.map((item) => (
                <li
                  key={item.name}
                  className={`nav-item ${openMenu === item.name ? "open" : ""}`}
                  {...(item.children && {
                    onMouseEnter: () => setOpenMenu(item.name),
                    onMouseLeave: () => setOpenMenu(null),
                    // Keyboard focus opens the menu; focus left over from a mouse click does not
                    onFocus: (e) => e.target.matches(":focus-visible") && setOpenMenu(item.name),
                    onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && setOpenMenu(null),
                    onKeyDown: (e) => e.key === "Escape" && setOpenMenu(null),
                    onClick: () => setOpenMenu(null),
                  })}
                >
                  {item.children ? (
                    <>
                      <Link href={item.href} className={`nav-link ${isActive(item) ? "active" : ""}`}>
                        {item.name} <ChevronDown size={14} className="chev" />
                      </Link>
                      <div className="dropdown" role="menu">
                        {item.children.map((child) => {
                          const Icon = child.icon;
                          return (
                            <Link key={child.href} href={child.href} className="dropdown-link" role="menuitem">
                              <span className="dropdown-icon">
                                <Icon size={17} />
                              </span>
                              <span className="dropdown-text">
                                <strong>{child.name}</strong>
                                <span>{child.desc}</span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <Link href={item.href} className={`nav-link ${isActive(item) ? "active" : ""}`}>
                      {item.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <Link href="/cart" className="icon-btn" aria-label={`Cart (${cartCount} items)`}>
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="cart-badge" key={cartCount}>
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className={`account hide-md ${accountOpen ? "open" : ""}`} ref={accountRef}>
                <button
                  className="account-trigger"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="avatar">{initials || <User size={15} />}</span>
                  {user.name?.split(" ")[0]}
                  <ChevronDown size={14} />
                </button>
                <div className="dropdown" role="menu">
                  <div className="account-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link href={panelHref} className="account-item" role="menuitem">
                    <LayoutDashboard size={16} /> {panelName}
                  </Link>
                  <Link href="/cart" className="account-item" role="menuitem">
                    <ShoppingBag size={16} /> My Cart
                  </Link>
                  <button className="account-item" onClick={handleLogout} role="menuitem">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="icon-btn hide-md" aria-label="Sign in">
                <User size={18} />
              </Link>
            )}

            <Link href="/publish-book" className="btn btn-primary btn-sm hide-md">
              Publish with us <ArrowRight size={16} />
            </Link>

            <button
              className="icon-btn menu-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`drawer-overlay ${drawerOpen ? "open" : ""}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="drawer-head">
          <img src="/logo-transparent.png" alt="Griffin Publication" />
          <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="drawer-body">
          {NAV.map((item) => {
            if (item.children) {
              return (
                <div key={item.name}>
                  <div className="drawer-group-title">{item.name}</div>
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={`drawer-link ${pathname === child.href ? "active" : ""}`}
                      style={{ transitionDelay: drawerOpen ? `${0.05 + drawerIndex++ * 0.03}s` : "0s" }}
                      onClick={() => setDrawerOpen(false)}
                    >
                      {child.name} <ArrowRight size={16} />
                    </Link>
                  ))}
                </div>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`drawer-link ${isActive(item) ? "active" : ""}`}
                style={{ transitionDelay: drawerOpen ? `${0.05 + drawerIndex++ * 0.03}s` : "0s" }}
                onClick={() => setDrawerOpen(false)}
              >
                {item.name} <ArrowRight size={16} />
              </Link>
            );
          })}
        </div>
        <div className="drawer-foot">
          {user ? (
            <>
              <Link href={panelHref} className="btn btn-dark">
                <LayoutDashboard size={16} /> {panelName}
              </Link>
              <button className="btn btn-outline" onClick={handleLogout}>
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/publish-book" className="btn btn-primary">
                Publish with us <ArrowRight size={16} />
              </Link>
              <Link href="/login" className="btn btn-outline">
                Sign in / Register
              </Link>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
