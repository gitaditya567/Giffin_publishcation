const express = require('express');
const router = express.Router();
const { models, Settings } = require('../models/Content');
const { protect, authorize } = require('../middleware/auth');

const admin = [protect, authorize('admin')];
// Articles show newest first; everything else follows the order set in the admin panel
const orderOf = (type) => (type === 'posts' ? { date: -1, createdAt: -1 } : { position: 1, createdAt: 1 });

const fail = (res, error) => {
  const duplicate = error.code === 11000;
  const message = duplicate
    ? 'Another item already uses this web address'
    : error.errors
      ? Object.values(error.errors).map((e) => e.message).join('. ')
      : error.message;
  res.status(400).json({ success: false, error: message });
};

// @desc    Everything the public site shows (published items only)
// @route   GET /api/content
// @access  Public
router.get('/', async (req, res) => {
  try {
    const data = {};
    await Promise.all(
      Object.entries(models).map(async ([type, Model]) => {
        data[type] = await Model.find({ published: true }).sort(orderOf(type)).lean();
      })
    );
    data.settings = await Settings.findById('site').lean();
    if (data.settings) delete data.settings.seeded;
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @desc    Site settings
// @route   GET/PUT /api/content/settings
// @access  Private/Admin
router.get('/settings', ...admin, async (req, res) => {
  try {
    res.json({ success: true, data: await Settings.findById('site') });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/settings', ...admin, async (req, res) => {
  try {
    const { _id, seeded, ...fields } = req.body;
    const data = await Settings.findByIdAndUpdate('site', { $set: fields }, { new: true, runValidators: true });
    res.json({ success: true, data });
  } catch (error) {
    fail(res, error);
  }
});

// All remaining routes work on one content type
router.param('type', (req, res, next, type) => {
  if (!Object.hasOwn(models, type)) return res.status(404).json({ success: false, error: 'Unknown content type' });
  req.Model = models[type];
  next();
});

// @route   GET /api/content/:type   (admin list, includes hidden items)
router.get('/:type', ...admin, async (req, res) => {
  try {
    res.json({ success: true, data: await req.Model.find().sort(orderOf(req.params.type)) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   POST /api/content/:type
router.post('/:type', ...admin, async (req, res) => {
  try {
    const last = await req.Model.findOne().sort({ position: -1 });
    const data = await req.Model.create({ ...req.body, position: last ? last.position + 1 : 0 });
    res.status(201).json({ success: true, data });
  } catch (error) {
    fail(res, error);
  }
});

// @desc    Save a new display order
// @route   PUT /api/content/:type/order   body: { ids: [...] }
router.put('/:type/order', ...admin, async (req, res) => {
  try {
    await req.Model.bulkWrite(
      (req.body.ids || []).map((id, position) => ({ updateOne: { filter: { _id: id }, update: { $set: { position } } } }))
    );
    res.json({ success: true });
  } catch (error) {
    fail(res, error);
  }
});

// @route   PUT /api/content/:type/:id
router.put('/:type/:id', ...admin, async (req, res) => {
  try {
    const { _id, position, ...fields } = req.body;
    const data = await req.Model.findByIdAndUpdate(req.params.id, { $set: fields }, { new: true, runValidators: true });
    if (!data) return res.status(404).json({ success: false, error: 'Item not found' });
    res.json({ success: true, data });
  } catch (error) {
    fail(res, error);
  }
});

// @route   DELETE /api/content/:type/:id
router.delete('/:type/:id', ...admin, async (req, res) => {
  try {
    const data = await req.Model.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ success: false, error: 'Item not found' });
    res.json({ success: true, data: {} });
  } catch (error) {
    fail(res, error);
  }
});

module.exports = router;
