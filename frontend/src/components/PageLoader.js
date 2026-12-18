"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Short on purpose: the loader only covers the moment before the page can be used.
const MIN_FIRST_LOAD = 600; // ms from the start of the visit
const MIN_ROUTE = 250; // ms the book stays on page changes
const SAFETY = 5000; // never block the page longer than this

/**
 * Full-screen "book opening" loader.
 * - Shown on first load (server-rendered, so it appears instantly).
 * - Shown again whenever an internal link is clicked or back/forward is used,
 *   and hidden once the new route has rendered.
 */
export default function PageLoader() {
  const pathname = usePathname();
  const [state, setState] = useState("show"); // "show" | "hide" | "off"
  const shownAt = useRef(Date.now());
  const firstPath = useRef(pathname);
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const hideAfter = (minMs) => {
    const wait = Math.max(0, minMs - (Date.now() - shownAt.current));
    clearTimers();
    timers.current.push(
      setTimeout(() => {
        setState("hide");
        timers.current.push(setTimeout(() => setState("off"), 700));
      }, wait)
    );
  };

  const show = () => {
    clearTimers();
    shownAt.current = Date.now();
    setState("show");
    timers.current.push(setTimeout(() => hideAfter(0), SAFETY));
  };

  // First load: open as soon as the page works (this runs once React has taken over).
  // Images keep loading in the background; waiting for them kept phones on the loader for many seconds.
  useEffect(() => {
    shownAt.current = performance.timeOrigin;
    hideAfter(MIN_FIRST_LOAD);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start the loader when the user navigates to another page
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page / hash links
      show();
    };
    const onPop = () => show();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New route rendered: close the book
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    hideAfter(MIN_ROUTE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Lock scrolling while the loader covers the page
  useEffect(() => {
    document.documentElement.style.overflow = state === "show" ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [state]);

  if (state === "off") return null;

  return (
    <div className={`pl ${state === "hide" ? "pl-hide" : ""}`} role="status" aria-live="polite" aria-label="Loading page">
      <div className="pl-stage">
        <div className="pl-book">
          <span className="pl-cover" />
          <span className="pl-page pl-left" />
          <span className="pl-page pl-right" />
          <span className="pl-leaf" style={{ "--n": 0 }} />
          <span className="pl-leaf" style={{ "--n": 1 }} />
          <span className="pl-leaf" style={{ "--n": 2 }} />
          <span className="pl-leaf" style={{ "--n": 3 }} />
          <span className="pl-front">
            <span className="pl-front-title">Griffin</span>
          </span>
        </div>
        <span className="pl-shadow" />
      </div>
      <img src="/logo-transparent.png" alt="Griffin Publication" className="pl-logo" />
      <p className="pl-text">
        Opening your next chapter
        <span className="pl-dots">
          <i />
          <i />
          <i />
        </span>
      </p>
    </div>
  );
}
