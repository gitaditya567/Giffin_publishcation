import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, PenLine } from "lucide-react";
import BlogCard from "../../../components/BlogCard";
import { getContent } from "../../../lib/content";
import { formatDate } from "../../../lib/format";

export async function generateStaticParams() {
  return (await getContent()).posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = (await getContent()).posts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: `${post.title} | Griffin Publication Blog`, description: post.excerpt };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const { posts } = await getContent();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="post">
      <header className="post-head wrap">
        <Link href="/blog" className="post-back">
          <ArrowLeft size={16} /> All articles
        </Link>
        <span className="blog-cat static">{post.category}</span>
        <h1>{post.title}</h1>
        <p className="post-lead">{post.excerpt}</p>
        <div className="blog-meta">
          <span><PenLine size={14} /> {post.author}</span>
          <span><CalendarDays size={14} /> {formatDate(post.date)}</span>
          <span><Clock size={14} /> {post.readTime} min read</span>
        </div>
      </header>

      <div className="post-cover wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" />
      </div>

      <div className="post-body">
        {post.body.map((block, i) => (
          <section key={i} className="reveal">
            {block.h && <h2>{block.h}</h2>}
            <p>{block.p}</p>
          </section>
        ))}

        <div className="soft-cta reveal" style={{ marginTop: 56 }}>
          <h2>
            Ready to <em style={{ color: "var(--primary-color)" }}>publish</em> your work?
          </h2>
          <p>Talk to our editorial team about your manuscript, chapter or research paper.</p>
          <div className="actions">
            <Link href="/publish-book" className="btn btn-primary btn-lg">
              Publish with us <ArrowRight size={18} />
            </Link>
            <Link href="/contact" className="btn btn-outline btn-lg">
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      <section className="section bg-paper-2" style={{ paddingTop: 80, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="section-head reveal" style={{ marginBottom: 40 }}>
            <span className="eyebrow">Keep reading</span>
            <h2 className="section-title">
              More from the <em>blog</em>
            </h2>
          </div>
          <div className="blog-grid">
            {related.map((p, i) => (
              <BlogCard key={p.slug} post={p} delay={i * 0.08} />
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
