const mongoose = require('mongoose');

// A book can be sold as a paperback, an e-book or both: each has its own price (in rupees).
const FORMATS = ['paperback', 'ebook'];
const priceField = { type: Number, min: [0, 'A price cannot be below zero'], default: null };

const BookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a book title'],
    trim: true,
  },
  author: {
    type: String,
    required: [true, 'Please add an author name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  paperbackPrice: priceField,
  ebookPrice: priceField,
  // Kept up to date from the two prices: the lowest price, and the first format on sale.
  price: {
    type: Number,
    min: 0,
  },
  type: {
    type: String,
    enum: FORMATS,
  },
  coverImage: {
    type: String,
    default: '/placeholder-book.jpg',
  },
  fileUrl: {
    type: String, // PDF link for E-books
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    trim: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isNewRelease: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

BookSchema.pre('validate', function setSummary(next) {
  const on = FORMATS.filter((f) => this[`${f}Price`] != null);
  if (!on.length) {
    this.invalidate('paperbackPrice', 'Please add a paperback price, an e-book price or both');
  } else {
    this.type = on[0];
    this.price = Math.min(...on.map((f) => this[`${f}Price`]));
  }
  next();
});

/** The price of one format, or null when the book is not sold in it. */
BookSchema.methods.priceFor = function priceFor(format) {
  return FORMATS.includes(format) ? this[`${format}Price`] ?? null : null;
};

/** Books saved before formats existed had one type and one price: carry that price over once. */
BookSchema.statics.fillFormatPrices = async function fillFormatPrices() {
  const old = await this.find({ paperbackPrice: null, ebookPrice: null, price: { $ne: null } });
  for (const book of old) {
    book[`${book.type === 'ebook' ? 'ebook' : 'paperback'}Price`] = book.price;
    await book.save();
  }
  if (old.length) console.log(`Book prices: ${old.length} book(s) given format prices.`);
};

const Book = mongoose.model('Book', BookSchema);
Book.FORMATS = FORMATS;
module.exports = Book;
