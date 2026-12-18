"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHero from "../../components/PageHero";
import ReviewCard, { Stars } from "../../components/ReviewCard";
import { useContent } from "../../context/ContentContext";

export default function BookReviewsPage() {
  const { reviews: bookReviews } = useContent();
  const reviewGenres = ["All", ...new Set(bookReviews.map((r) => r.genre))];
  const [genre, setGenre] = useState("All");

  const reviews = useMemo(
    () => bookReviews.filter((r) => genre === "All" || r.genre === genre),
    [bookReviews, genre]
  );

  const average = (bookReviews.reduce((s, r) => s + r.rating, 0) / (bookReviews.length || 1)).toFixed(1);

  return (
    <>
      <PageHero
        eyebrow="Book Reviews"
        title="Honest reviews of the books we publish"
        accent="books"
        subtitle="Read what our reviewers think about recent Griffin titles, then find your next read in the Book Store."
      />

      <div className="wrap list-page">
        <div className="rv-summary reveal">
          <div className="rv-score">
            <b>{average}</b>
            <div>
              <Stars value={Math.round(average)} size={18} />
              <small>Average rating across {bookReviews.length} reviews</small>
            </div>
          </div>
          <div className="filter-chips" role="tablist" aria-label="Review genres">
            {reviewGenres.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={genre === g}
                className={`filter-chip ${genre === g ? "active" : ""}`}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="list-empty">No reviews in this genre yet.</p>
        ) : (
          <div className="rv-grid">
            {reviews.map((r, i) => (
              <ReviewCard key={r._id} review={r} delay={(i % 3) * 0.08} />
            ))}
          </div>
        )}

        <div className="soft-cta reveal" style={{ marginTop: 70 }}>
          <h2>
            Want your book <em style={{ color: "var(--primary-color)" }}>reviewed</em>?
          </h2>
          <p>Published with Griffin? Get in touch and we will consider your title for an editorial review.</p>
          <div className="actions">
            <Link href="/contact" className="btn btn-primary btn-lg">
              Contact Us <ArrowRight size={18} />
            </Link>
            <Link href="/book-store" className="btn btn-outline btn-lg">
              Visit the Book Store
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
