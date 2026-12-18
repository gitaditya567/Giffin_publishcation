"use client";

import { useEffect, useRef } from "react";

// Elements that show a word inside the ring. Any element can also set its own with data-cursor="Word".
const LABELS = [
  [".shelf-book, .ob, .book3d", "Open"],
  [".blog-card", "Read"],
];

const TEXT_FIELDS = "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']), textarea, select, [contenteditable='true']";
const CLICKABLE = "a, button, [role='button'], [role='tab'], label, summary, .btn";

/**
 * Desktop-only pointer: a gold pen nib that follows the mouse exactly and a gold
 * ring that trails behind it. The ring grows over links and buttons and shows a
 * label ("Open", "Read") over books and articles. Touch devices keep the normal pointer.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduced ? 1 : 0.18;
    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let raf = 0;
    let visible = false;

    root.classList.add("has-cursor");

    const loop = () => {
      rx += (x - rx) * ease;
      ry += (y - ry) * ease;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!visible) {
        visible = true;
        rx = x;
        ry = y;
        root.classList.add("cursor-visible");
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const setState = (state, text = "") => {
      ring.dataset.state = state;
      dot.dataset.state = state;
      label.textContent = text;
    };

    const onOver = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;

      const custom = t.closest("[data-cursor]");
      if (custom) return setState("label", custom.getAttribute("data-cursor"));

      for (const [selector, text] of LABELS) {
        if (t.closest(selector)) return setState("label", text);
      }
      if (t.closest(TEXT_FIELDS)) return setState("text");
      if (t.closest(CLICKABLE)) return setState("link");
      setState("");
    };

    // a drop of ink spreads where you click
    const onDown = (e) => {
      root.classList.add("cursor-down");
      if (reduced) return;
      const drop = document.createElement("span");
      drop.className = "cur-ink";
      drop.style.left = `${e.clientX}px`;
      drop.style.top = `${e.clientY}px`;
      document.body.appendChild(drop);
      drop.addEventListener("animationend", () => drop.remove(), { once: true });
    };
    const onUp = () => root.classList.remove("cursor-down");
    const onOut = (e) => {
      // relatedTarget is null when the mouse leaves the window or enters an iframe
      if (!e.relatedTarget) {
        visible = false;
        root.classList.remove("cursor-visible");
      }
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseout", onOut, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor", "cursor-visible", "cursor-down");
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cur-ring" aria-hidden="true">
        <span className="cur-circle">
          <span ref={labelRef} className="cur-label" />
        </span>
      </div>
      <div ref={dotRef} className="cur-dot" aria-hidden="true">
        {/* gold pen nib; its tip sits exactly on the pointer */}
        <svg className="cur-nib" width="18" height="30" viewBox="0 0 18 30">
          <defs>
            <linearGradient id="nibGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f1cf7a" />
              <stop offset="0.55" stopColor="#c99a3c" />
              <stop offset="1" stopColor="#8f6420" />
            </linearGradient>
          </defs>
          <path d="M9 29.5 L1.5 15 Q1.5 6.5 5.5 1.5 H12.5 Q16.5 6.5 16.5 15 Z" fill="url(#nibGold)" stroke="#6b4a14" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M5.5 1.5 H12.5" stroke="#6b4a14" strokeWidth="2" />
          <path d="M9 29 V14.5" stroke="#3a2808" strokeWidth="1" strokeLinecap="round" />
          <circle cx="9" cy="12.5" r="2.1" fill="#fffaf0" stroke="#6b4a14" strokeWidth="0.9" />
          <circle cx="9" cy="29.3" r="1.3" fill="#c1272d" />
        </svg>
      </div>
    </>
  );
}
