import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { formatDate } from "../lib/format";

/** Card for one blog post. `featured` renders the wide, side-by-side version. */
export default function BlogCard({ post, featured = false, delay = 0 }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`blog-card spot reveal ${featured ? "is-featured" : ""}`}
      style={{ "--d": `${delay}s` }}
    >
      <div className="blog-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" loading="lazy" />
        <span className="blog-cat">{post.category}</span>
      </div>
      <div className="blog-body">
        <div className="blog-meta">
          <span><CalendarDays size={14} /> {formatDate(post.date)}</span>
          <span><Clock size={14} /> {post.readTime} min read</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="blog-more">
          Read article <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
