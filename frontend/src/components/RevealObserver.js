"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Adds a scroll-reveal animation to any element with the `reveal` class.
 * Optional modifiers: reveal-left, reveal-right, reveal-zoom.
 * Optional stagger: style={{ "--d": "0.1s" }}.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    const scan = () => {
      document.querySelectorAll(".reveal:not(.is-visible):not([data-reveal-bound])").forEach((el) => {
        el.setAttribute("data-reveal-bound", "");
        io.observe(el);
      });
    };

    scan();
    // Pick up content rendered later (e.g. data fetched from the API).
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      document.querySelectorAll("[data-reveal-bound]").forEach((el) => el.removeAttribute("data-reveal-bound"));
    };
  }, [pathname]);

  return null;
}
