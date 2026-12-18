"use client";

import { useState } from "react";
import { Star, Quote, ChevronDown } from "lucide-react";

export function Stars({ value, size = 16 }) {
  return (
    <span className="rv-stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? "on" : ""} />
      ))}
    </span>
  );
}

/** Card for one book review, with an inline "read full review" toggle. */
export default function ReviewCard({ review, delay = 0 }) {
  const [open, setOpen] = useState(false);

  return (
    <article className={`rv-card spot reveal ${open ? "is-open" : ""}`} style={{ "--d": `${delay}s` }}>
      <Quote className="rv-quote" size={44} aria-hidden="true" />

      <div className="rv-book">
        <div className="rv-cover" style={{ background: review.color }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={review.cover} alt="" loading="lazy" />
        </div>
        <div>
          <span className="rv-genre">{review.genre}</span>
          <strong>{review.book}</strong>
          <small>by {review.author}</small>
        </div>
      </div>

      <Stars value={review.rating} />
      <h3>&ldquo;{review.headline}&rdquo;</h3>
      <p>{open ? review.review : review.excerpt}</p>

      <div className="rv-foot">
        <div className="rv-reviewer">
          <span className="rv-avatar">{review.reviewer.charAt(0)}</span>
          <div>
            <b>{review.reviewer}</b>
            <small>{review.role}</small>
          </div>
        </div>
        <button type="button" className="rv-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? "Show less" : "Full review"} <ChevronDown size={16} />
        </button>
      </div>
    </article>
  );
}
