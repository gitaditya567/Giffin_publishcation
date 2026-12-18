const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

const escape = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Copies sold of each book, counting every order that was not cancelled.
const copiesSold = async () => {
  const rows = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.book', sold: { $sum: '$items.quantity' } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.sold]));
};

// @desc    Get all books (with filters)
// @route   GET /api/books?search=&category=&type=paperback|ebook&newRelease=true&isFeatured=true&sort=latest|bestsellers|price
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, type, isFeatured, newRelease, search, sort } = req.query;
    const query = {};

    if (category) query.category = String(category);
    if (Book.FORMATS.includes(type)) query[`${type}Price`] = { $ne: null };
    if (isFeatured) query.isFeatured = isFeatured === 'true';
    if (newRelease === 'true') query.isNewRelease = true;
    if (search) {
      const words = { $regex: escape(String(search).trim()), $options: 'i' };
      query.$or = [{ title: words }, { author: words }, { category: words }, { description: words }];
    }

    let books = await Book.find(query).sort({ createdAt: -1 });

    if (sort === 'price') {
      // the price the card shows first: the chosen format, else the paperback, else the e-book
      const cost = (b) => b.priceFor(Book.FORMATS.includes(type) ? type : b.type) ?? Infinity;
      books = books.sort((a, b) => cost(a) - cost(b));
    } else if (sort === 'bestsellers') {
      const sold = await copiesSold();
      books = books.sort((a, b) => (sold.get(String(b._id)) || 0) - (sold.get(String(a._id)) || 0));
    }

    res.status(200).json({ success: true, count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Get single book
// @route   GET /api/books/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, error: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { _id, createdAt, price, type, ...fields } = req.body;
    const book = await Book.create(fields);
    res.status(201).json({ success: true, data: book });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, error: 'Book not found' });
    }
    const { _id, createdAt, price, type, ...changes } = req.body;
    book.set(changes);
    await book.save(); // save, not update, so the summary price and format are worked out again
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, error: 'Book not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
