const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Book = require('../models/Book');
const { protect, authorize } = require('../middleware/auth');

// @desc    Create a new bookstore order
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Please add items to your cart' });
    }

    // Prices come from the catalogue, never from the browser.
    const lines = [];
    for (const item of items) {
      const book = mongoose.isValidObjectId(item.book) ? await Book.findById(item.book) : null;
      if (!book) {
        return res.status(400).json({ success: false, error: 'A book in your cart is no longer available' });
      }
      const format = item.format || book.type;
      const price = book.priceFor(format);
      const quantity = Number(item.quantity);
      if (price == null) {
        return res.status(400).json({ success: false, error: `"${book.title}" is not sold as ${format === 'ebook' ? 'an e-book' : 'a paperback'}` });
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        return res.status(400).json({ success: false, error: 'Please choose a quantity between 1 and 100' });
      }
      lines.push({ book: book._id, format, quantity, price });
    }
    const totalAmount = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

    const order = await Order.create({
      user: req.user.id,
      items: lines,
      totalAmount,
      shippingAddress,
      paymentStatus: 'paid', // Simulating successful immediate payment in mock flow
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// @desc    Get order history of current user
// @route   GET /api/orders/my
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.book', 'title author coverImage type')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Get all orders (admin only)
// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.book', 'title author type')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const updateFields = {};
    if (orderStatus) updateFields.orderStatus = orderStatus;
    if (paymentStatus) updateFields.paymentStatus = paymentStatus;

    order = await Order.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
