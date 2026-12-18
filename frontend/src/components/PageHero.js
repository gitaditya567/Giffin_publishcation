"use client";

import { useRef } from "react";
import { Sparkles, BookOpen, Feather, Award, Globe2, PenTool, Library } from "lucide-react";

const FLOATERS = [
  { Icon: BookOpen, cls: "f1", depth: 18 },
  { Icon: Feather, cls: "f2", depth: -14 },
  { Icon: Award, cls: "f3", depth: 22 },
  { Icon: Globe2, cls: "f4", depth: -20 },
  { Icon: PenTool, cls: "f5", depth: 12 },
  { Icon: Library, cls: "f6", depth: -10 },
];

/**
 * Light, animated banner shared by inner pages.
 * `accent` is a word/phrase inside `title` rendered in italic crimson.
 */
export default function PageHero({ eyebrow, title, accent, subtitle, children, compact = false }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  const onLeave = () => {
    ref.current?.style.setProperty("--px", 0);
    ref.current?.style.setProperty("--py", 0);
  };

  // Split title into words so each can animate in; mark the accent words.
  const accentWords = accent ? accent.split(" ") : [];
  let accentIdx = 0;
  const words = title.split(" ").map((w) => {
    const isAccent = accentIdx < accentWords.length && w.replace(/[^\w&-]/g, "") === accentWords[accentIdx].replace(/[^\w&-]/g, "");
    if (isAccent) accentIdx++;
    return { w, isAccent };
  });

  return (
    <section
      ref={ref}
      className={`page-hero ${compact ? "compact" : ""}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="ph-bg" aria-hidden="true">
        <span className="ph-blob b1" />
        <span className="ph-blob b2" />
        <span className="ph-grid" />
        {FLOATERS.map(({ Icon, cls, depth }) => (
          <span key={cls} className={`ph-float ${cls}`} style={{ "--depth": depth }}>
            <Icon size={20} />
          </span>
        ))}
      </div>

      <div className="ph-inner">
        {eyebrow && (
          <span className="ph-badge">
            <Sparkles size={14} /> {eyebrow}
          </span>
        )}
        <h1 className="ph-title">
          {words.map(({ w, isAccent }, i) => (
            <span key={i} className="ph-word" style={{ "--i": i }}>
              {isAccent ? <em>{w}</em> : w}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>
        {subtitle && <p className="ph-sub">{subtitle}</p>}
        {children && <div className="ph-actions">{children}</div>}
      </div>
    </section>
  );
}
