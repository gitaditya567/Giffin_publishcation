// Formats and categories shared by the Book Store, the cart and the admin panel.

export const FORMAT_NAMES = { paperback: "Paperback", ebook: "E-Book" };

/** Categories shown as tabs in the Book Store. */
export const BOOK_CATEGORIES = ["Fiction", "Non-Fiction", "Poetry & Anthologies", "Self-Help & Biography"];

/** The formats a book is sold in, with their prices: [{ format, price }]. */
export const formatsOf = (book) => {
  const list = Object.keys(FORMAT_NAMES)
    .filter((f) => book?.[`${f}Price`] != null)
    .map((f) => ({ format: f, price: book[`${f}Price`] }));
  // books saved before formats existed have a single type and price
  if (!list.length && book?.type && book.price != null) list.push({ format: book.type, price: book.price });
  return list;
};

export const priceOf = (book, format) => formatsOf(book).find((f) => f.format === format)?.price ?? null;

/** One cart line per book and format. */
export const cartKey = (item) => `${item.book._id}:${item.format || item.book.type}`;
