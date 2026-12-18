"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import PageHero from "../../components/PageHero";
import BlogCard from "../../components/BlogCard";
import { useContent } from "../../context/ContentContext";

export default function BlogPage() {
  const { posts: blogPosts } = useContent();
  const blogCategories = ["All", ...new Set(blogPosts.map((p) => p.category))];
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogPosts.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))
    );
  }, [blogPosts, category, query]);

  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero
        eyebrow="Griffin Blog"
        title="Ideas, guides and stories for authors"
        accent="stories"
        subtitle="Practical advice on writing, publishing and research from the Griffin Publication editorial team."
      />

      <div className="wrap list-page">
        <div className="filter-bar reveal">
          <div className="filter-chips" role="tablist" aria-label="Blog categories">
            {blogCategories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={category === c}
                className={`filter-chip ${category === c ? "active" : ""}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="filter-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search articles"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        {posts.length === 0 ? (
          <p className="list-empty">No articles match your search yet.</p>
        ) : (
          <>
            <BlogCard post={featured} featured key={`f-${featured.slug}`} />
            {rest.length > 0 && (
              <div className="blog-grid">
                {rest.map((post, i) => (
                  <BlogCard key={post.slug} post={post} delay={(i % 3) * 0.08} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
