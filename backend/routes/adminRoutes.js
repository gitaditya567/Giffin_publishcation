const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const User = require('../models/User');
const Book = require('../models/Book');
const Journal = require('../models/Journal');
const Order = require('../models/Order');
const Submission = require('../models/Submission');
const Contact = require('../models/Contact');
const { protect, authorize } = require('../middleware/auth');

// Everything in this file is for admins only
router.use(protect, authorize('admin'));

// @desc    Numbers and newest items for the overview page
// @route   GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const openSubmissions = { status: { $in: ['pending', 'under-review'] } };
    const openOrders = { orderStatus: 'processing' };
    const newMessages = { status: { $nin: ['read', 'replied'] } };
    const [submissions, orders, messages, submissionCount, orderCount, messageCount, books, journals, users, sales] =
      await Promise.all([
        Submission.find(openSubmissions).populate('submittedBy', 'name email').sort({ createdAt: -1 }).limit(5),
        Order.find(openOrders).populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
        Contact.find(newMessages).sort({ createdAt: -1 }).limit(5),
        Submission.countDocuments(openSubmissions),
        Order.countDocuments(openOrders),
        Contact.countDocuments(newMessages),
        Book.countDocuments(),
        Journal.countDocuments(),
        User.countDocuments(),
        Order.aggregate([
          { $match: { paymentStatus: 'paid', orderStatus: { $ne: 'cancelled' } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
      ]);
    res.json({
      success: true,
      data: {
        submissions,
        orders,
        messages,
        counts: {
          submissions: submissionCount,
          orders: orderCount,
          messages: messageCount,
          books,
          journals,
          users,
          sales: sales[0]?.total || 0,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Upload an image for books and site content
// @route   POST /api/admin/images
const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => cb(null, `image-${crypto.randomUUID()}${IMAGE_TYPES[file.mimetype]}`),
  }),
  fileFilter: (req, file, cb) =>
    IMAGE_TYPES[file.mimetype] ? cb(null, true) : cb(new Error('Please choose a JPG, PNG or WebP image')),
  limits: { fileSize: 5 * 1024 * 1024 },
}).single('image');

router.post('/images', (req, res) => {
  upload(req, res, (error) => {
    if (error || !req.file) {
      const message = error?.code === 'LIMIT_FILE_SIZE' ? 'The image is larger than 5 MB' : error?.message || 'Please choose an image';
      return res.status(400).json({ success: false, error: message });
    }
    res.status(201).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
  });
});

// ---------- Users ----------
const isLastAdmin = async (user) => user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) === 1;

const fail = (res, error) => {
  const message =
    error.code === 11000
      ? 'Another account already uses this email'
      : error.errors
        ? Object.values(error.errors).map((e) => e.message).join('. ')
        : error.message;
  res.status(400).json({ success: false, error: message });
};

router.get('/users', async (req, res) => {
  try {
    res.json({ success: true, data: await User.find().sort({ createdAt: -1 }) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ success: true, data: { ...user.toObject(), password: undefined } });
  } catch (error) {
    fail(res, error);
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    const { name, email, role, password } = req.body;
    if (role && role !== user.role && (await isLastAdmin(user))) {
      return res.status(400).json({ success: false, error: 'This is the only admin account, so its role cannot change' });
    }
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role) user.role = role;
    if (password) user.password = password;
    await user.save();
    res.json({ success: true, data: { ...user.toObject(), password: undefined } });
  } catch (error) {
    fail(res, error);
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    if (user.id === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot delete your own account' });
    }
    const [orders, submissions] = await Promise.all([
      Order.countDocuments({ user: user.id }),
      Submission.countDocuments({ submittedBy: user.id }),
    ]);
    if (orders || submissions) {
      return res.status(400).json({
        success: false,
        error: `This account has ${orders} order(s) and ${submissions} submission(s), so it cannot be deleted`,
      });
    }
    await user.deleteOne();
    res.json({ success: true, data: {} });
  } catch (error) {
    fail(res, error);
  }
});

module.exports = router;
