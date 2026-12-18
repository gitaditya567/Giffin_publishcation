"use client";

import { useEffect } from "react";

const SPOT_SELECTOR =
  ".card-glass, .service-card, .why-item, .mv-card, .faq-item, .process-step, .stat, .spot, .ui-card";
const TILT_SELECTOR = ".tilt";

/**
 * Site-wide micro-interactions:
 *  - cursor spotlight on cards (sets --mx / --my)
 *  - subtle 3D tilt on elements with `.tilt`
 *  - click ripple on every `.btn`
 */
export default function InteractiveFX() {
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tilted = null;

    const onMove = (e) => {
      const card = e.target.closest?.(SPOT_SELECTOR);
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }

      if (reduced) return;
      const t = e.target.closest?.(TILT_SELECTOR);
      if (tilted && tilted !== t) {
        tilted.style.transform = "";
        tilted = null;
      }
      if (t) {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
        tilted = t;
      }
    };

    const onLeaveDoc = () => {
      if (tilted) tilted.style.transform = "";
      tilted = null;
    };

    const onDown = (e) => {
      const btn = e.target.closest?.(".btn, .ripple");
      if (!btn || reduced) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const span = document.createElement("span");
      span.className = "ripple-ink";
      span.style.width = span.style.height = `${size}px`;
      span.style.left = `${e.clientX - r.left - size / 2}px`;
      span.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(span);
      span.addEventListener("animationend", () => span.remove());
    };

    if (finePointer) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", onLeaveDoc);
    }
    document.addEventListener("pointerdown", onDown);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeaveDoc);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return null;
}
