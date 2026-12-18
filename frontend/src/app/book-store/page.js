"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, Loader2, Search, ShoppingCart } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatPrice } from "../../lib/format";
import { BOOK_CATEGORIES, FORMAT_NAMES, formatsOf, priceOf } from "../../lib/books";
import PageHero from "../../components/PageHero";

const NEW = "new";
const TABS = [["all", "All Books"], ...BOOK_CATEGORIES.map((c) => [c, c]), [NEW, "New Releases"]];
const SORTS = [
  ["latest", "Latest Releases"],
  ["bestsellers", "Bestsellers"],
  ["price", "Price: Low to High"],
];
const NO_COVER = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400";

export default function BookStore() {
  const { addToCart, apiUrl } = useApp();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("latest");
  const [chosen, setChosen] = useState({}); // book id -> format picked on its card
  const [added, setAdded] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams({ sort });
    if (search.trim()) params.set("search", search.trim());
    if (tab === NEW) params.set("newRelease", "true");
    else if (tab !== "all") params.set("category", tab);

    const stop = new AbortController();
    // wait for a pause in typing before searching
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await (await fetch(`${apiUrl}/books?${params}`, { signal: stop.signal })).json();
        if (!data.success) throw new Error(data.error);
        setBooks(data.data);
        setFailed(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setBooks([]);
        setFailed(true);
      }
      setLoading(false);
    }, search ? 300 : 0);

    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [apiUrl, search, tab, sort]);

  const formatOf = (book) => chosen[book._id] || formatsOf(book)[0]?.format;

  const add = (book) => {
    const format = formatOf(book);
    addToCart(book, format);
    setAdded(`${book._id}:${format}`);
    setTimeout(() => setAdded(null), 1500);
  };

  return (
    <>
      <PageHero
        eyebrow="Book Store"
        title="The Griffin Bookstore"
        accent="Bookstore"
        subtitle="Explore original fiction, insightful non-fiction, poetry, and inspiring biographies from our growing community of authors."
      />

      <div className="container bs">
        <div className="bs-bar">
          <label className="bs-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              className="form-control"
              placeholder="Search by book title, author name, or keyword..."
              aria-label="Search books"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="bs-row">
            <div className="bs-tabs" role="tablist" aria-label="Categories">
              {TABS.map(([value, name]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  className={`bs-tab ${tab === value ? "active" : ""}`}
                  onClick={() => setTab(value)}
                >
                  {name}
                </button>
              ))}
            </div>

            <label className="bs-sort">
              <span>Sort by</span>
              <select className="form-control form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <div className="bs-state">
            <Loader2 className="animate-spin" size={40} style={{ color: "var(--primary-color)" }} />
          </div>
        ) : books.length === 0 ? (
          <div className="bs-state">
            <BookOpen size={48} />
            <h3>{failed ? "The books could not be loaded" : "No books found"}</h3>
            <p>
              {failed
                ? "Please check your connection and try again."
                : search
                  ? "Try another title, author name or keyword."
                  : "There are no books in this section yet. Please check back soon."}
            </p>
          </div>
        ) : (
          <div className="bs-grid">
            {books.map((book) => {
              const formats = formatsOf(book);
              const format = formatOf(book);
              const isAdded = added === `${book._id}:${format}`;
              return (
                <article key={book._id} className="bs-card reveal">
                  <div className="bs-cover">
                    <img src={book.coverImage || NO_COVER} alt={`Cover of ${book.title}`} loading="lazy" />
                    {book.isNewRelease && <span className="bs-new">New</span>}
                  </div>

                  <div className="bs-body">
                    <h3>{book.title}</h3>
                    <p className="bs-author">by {book.author}</p>

                    <div className="bs-formats" role="radiogroup" aria-label={`Format of ${book.title}`}>
                      {formats.map((f) => (
                        <button
                          key={f.format}
                          type="button"
                          role="radio"
                          aria-checked={format === f.format}
                          className={format === f.format ? "active" : ""}
                          onClick={() => setChosen((c) => ({ ...c, [book._id]: f.format }))}
                        >
                          {FORMAT_NAMES[f.format]}
                        </button>
                      ))}
                    </div>

                    <div className="bs-buy">
                      <span className="bs-price">{formatPrice(priceOf(book, format))}</span>
                      <button
                        type="button"
                        className={`btn btn-primary bs-add ${isAdded ? "is-added" : ""}`}
                        onClick={() => add(book)}
                      >
                        {isAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
                        {isAdded ? "Added" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
