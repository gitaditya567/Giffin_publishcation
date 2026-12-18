import {
  BookOpen, CircleHelp, Library, FileText, Images, LayoutDashboard, Mail, Microscope, Newspaper, Package, Settings,
  ShoppingBag, Star, UserCog, Users,
} from "lucide-react";
import { formatPrice } from "../../lib/format";
import { BOOK_CATEGORIES, formatsOf, FORMAT_NAMES } from "../../lib/books";

const lines = (v) => (v || []).join("\n");
const toLines = (v) => v.split("\n").map((l) => l.trim()).filter(Boolean);

// Article text <-> the { h, p } blocks used on the page. A line starting with "## " is a heading.
const bodyToText = (blocks) =>
  (blocks || []).map((b) => [b.h && `## ${b.h}`, b.p].filter(Boolean).join("\n")).join("\n\n");
const textToBody = (value) => {
  const blocks = [];
  for (const chunk of value.split(/\n\s*\n/).map((c) => c.trim()).filter(Boolean)) {
    const heading = /^## +(.+)/.exec(chunk);
    const p = (heading ? chunk.slice(heading[0].length) : chunk).trim();
    const last = blocks[blocks.length - 1];
    if (heading) blocks.push({ h: heading[1].trim(), p });
    else if (last?.h && !last.p) last.p = p;
    else blocks.push({ p });
  }
  return blocks;
};

/**
 * Sections that share one add / edit / delete screen.
 * api: backend path. site: shown on the public pages, so it can be hidden. ordered: can be moved up and down.
 */
export const CONTENT = {
  books: {
    api: "/books",
    one: "book",
    title: "title",
    detail: (b) =>
      [b.author, b.category, ...formatsOf(b).map((f) => `${FORMAT_NAMES[f.format]} ${formatPrice(f.price)}`), b.isNewRelease && "New release"]
        .filter(Boolean)
        .join(" · "),
    image: "coverImage",
    fields: [
      { name: "title", label: "Title", required: true, wide: true },
      { name: "author", label: "Author", required: true },
      {
        name: "category",
        label: "Category",
        required: true,
        suggest: BOOK_CATEGORIES,
        hint: "Fiction, Non-Fiction, Poetry & Anthologies or Self-Help & Biography puts the book under that Book Store tab.",
      },
      { name: "paperbackPrice", label: "Paperback price (₹)", type: "number", step: "0.01", min: 0, hint: "Leave empty if there is no paperback." },
      { name: "ebookPrice", label: "E-book price (₹)", type: "number", step: "0.01", min: 0, hint: "Leave empty if there is no e-book." },
      { name: "coverImage", label: "Cover", type: "image", required: true, wide: true },
      { name: "description", label: "Description", type: "textarea", rows: 5, required: true, wide: true },
      { name: "isNewRelease", label: "Show under New Releases", type: "checkbox" },
      { name: "isFeatured", label: "Featured book", type: "checkbox" },
    ],
  },
  journals: {
    api: "/journals",
    one: "journal",
    title: "title",
    detail: (j) => `ISSN ${j.issn} · ${j.frequency}`,
    fields: [
      { name: "title", label: "Title", required: true, wide: true },
      { name: "issn", label: "ISSN", required: true },
      { name: "frequency", label: "Frequency", initial: "Quarterly", required: true, suggest: true },
      { name: "impactFactor", label: "Impact factor", initial: "Not Applicable", required: true },
      { name: "indexing", label: "Indexed in", type: "textarea", rows: 4, hint: "One per line", toForm: lines, fromForm: toLines, wide: true },
      { name: "description", label: "Description", type: "textarea", rows: 5, required: true, wide: true },
    ],
  },
  blog: {
    api: "/content/posts",
    one: "article",
    site: true,
    title: "title",
    detail: (p) => `${p.category} · ${p.date}`,
    image: "image",
    view: (p) => `/blog/${p.slug}`,
    fields: [
      { name: "title", label: "Title", required: true, wide: true },
      { name: "slug", label: "Web address", required: true, from: "title", hint: "The last part of the link: /blog/web-address", wide: true },
      { name: "category", label: "Category", required: true, suggest: true },
      { name: "author", label: "Author", required: true, initial: "Griffin Editorial Desk" },
      { name: "date", label: "Date", type: "date", required: true, initial: () => new Date().toLocaleDateString("en-CA") },
      { name: "readTime", label: "Reading time (minutes)", type: "number", min: 1, initial: 5, required: true },
      { name: "image", label: "Cover image", type: "image", required: true, wide: true },
      { name: "excerpt", label: "Short summary", type: "textarea", rows: 3, required: true, wide: true },
      {
        name: "body", label: "Article", type: "textarea", rows: 16, required: true, wide: true,
        hint: "Leave an empty line between paragraphs. Start a line with ## to make it a heading.",
        toForm: bodyToText, fromForm: textToBody,
      },
    ],
  },
  reviews: {
    api: "/content/reviews",
    one: "review",
    site: true,
    ordered: true,
    title: "book",
    detail: (r) => `${r.rating} of 5 · ${r.reviewer}`,
    image: "cover",
    note: "The first three reviews also appear on the home page.",
    fields: [
      { name: "book", label: "Book title", required: true, wide: true },
      { name: "author", label: "Book author", required: true },
      { name: "genre", label: "Genre", required: true, suggest: true },
      { name: "cover", label: "Book cover", type: "image", required: true, wide: true },
      { name: "reviewer", label: "Reviewer", required: true },
      { name: "role", label: "Reviewer's role" },
      { name: "rating", label: "Rating (1 to 5)", type: "number", min: 1, max: 5, step: 1, initial: 5, required: true },
      { name: "headline", label: "Headline", required: true, wide: true },
      { name: "excerpt", label: "Short version", type: "textarea", rows: 3, required: true, wide: true },
      { name: "review", label: "Full review", type: "textarea", rows: 7, required: true, wide: true },
    ],
  },
  shelf: {
    api: "/content/shelf",
    one: "book",
    site: true,
    ordered: true,
    title: "title",
    detail: (b) => b.author,
    image: "image",
    note: "These covers move across the “Recently published books” strip on the home page, in this order.",
    fields: [
      { name: "image", label: "Cover picture", type: "image", required: true, wide: true },
      { name: "title", label: "Book title", required: true, wide: true },
      { name: "author", label: "Author", required: true },
      { name: "color", label: "Cover colour", type: "color", initial: "#1e293b", required: true, hint: "The book's colour around the picture." },
      { name: "series", label: "Line above the title", wide: true, placeholder: "Academic Textbook Series", hint: "Leave empty to show nothing." },
    ],
  },
  gallery: {
    api: "/content/gallery",
    one: "photo",
    site: true,
    ordered: true,
    title: "title",
    detail: (g) => g.category,
    image: "image",
    fields: [
      { name: "image", label: "Photo", type: "image", required: true, wide: true },
      { name: "title", label: "Title", required: true, wide: true },
      { name: "category", label: "Category", required: true, suggest: true },
      {
        name: "ratio", label: "Shape on the page", type: "select", initial: "4 / 3",
        options: [["4 / 5", "Tall"], ["1 / 1", "Square"], ["5 / 4", "Slightly wide"], ["4 / 3", "Wide"]],
      },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
    ],
  },
  team: {
    api: "/content/team",
    one: "team member",
    site: true,
    ordered: true,
    title: "name",
    detail: (t) => t.role,
    image: "image",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "role", label: "Role", required: true },
      { name: "image", label: "Photo", type: "image", wide: true },
      { name: "bio", label: "About", type: "textarea", rows: 4, wide: true },
    ],
  },
  packages: {
    api: "/content/packages",
    one: "package",
    site: true,
    ordered: true,
    title: "name",
    detail: (p) => `${p.price}${p.popular ? " · Most popular" : ""}`,
    note: "Packages also fill the “I am interested in” list on the Contact page. Prices mentioned inside answers are edited under FAQs.",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "price", label: "Price", required: true, placeholder: "₹25,000" },
      { name: "description", label: "Description", type: "textarea", rows: 2, wide: true },
      { name: "plusHeader", label: "Line above the list", wide: true, placeholder: "Includes Everything in Starter Package PLUS:" },
      { name: "includes", label: "Included", type: "textarea", rows: 7, hint: "One per line", toForm: lines, fromForm: toLines, wide: true },
      { name: "excludes", label: "Not included", type: "textarea", rows: 2, hint: "One per line", toForm: lines, fromForm: toLines, wide: true },
      { name: "keyBenefit", label: "Key benefit", type: "textarea", rows: 2, wide: true },
      { name: "popular", label: "Show the “Most popular” label", type: "checkbox" },
    ],
  },
  faqs: {
    api: "/content/faqs",
    one: "question",
    site: true,
    ordered: true,
    title: "question",
    detail: (f) => f.answer,
    fields: [
      { name: "question", label: "Question", required: true, wide: true },
      { name: "answer", label: "Answer", type: "textarea", rows: 6, required: true, wide: true },
    ],
  },
};

export const NAV = [
  { items: [{ key: "", label: "Overview", icon: LayoutDashboard }] },
  {
    title: "Requests",
    items: [
      { key: "submissions", label: "Submissions", icon: FileText },
      { key: "orders", label: "Orders", icon: ShoppingBag },
      { key: "messages", label: "Messages", icon: Mail },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { key: "books", label: "Books", icon: BookOpen },
      { key: "journals", label: "Journals", icon: Microscope },
    ],
  },
  {
    title: "Website",
    items: [
      { key: "packages", label: "Packages", icon: Package },
      { key: "blog", label: "Blog", icon: Newspaper },
      { key: "shelf", label: "Home: recent books", icon: Library },
      { key: "gallery", label: "Gallery", icon: Images },
      { key: "reviews", label: "Book reviews", icon: Star },
      { key: "team", label: "Team", icon: Users },
      { key: "faqs", label: "FAQs", icon: CircleHelp },
    ],
  },
  {
    title: "Administration",
    items: [
      { key: "users", label: "Users", icon: UserCog },
      { key: "settings", label: "Settings", icon: Settings },
    ],
  },
];

export const labelOf = (key) => NAV.flatMap((g) => g.items).find((i) => i.key === key)?.label;
