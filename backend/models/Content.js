const mongoose = require('mongoose');

/**
 * Website content managed from the admin panel.
 * Every type shares `published` (hidden items never reach the public site)
 * and `position` (display order, lowest first).
 */
const text = (message) => ({ type: String, trim: true, required: [true, message] });
const optional = { type: String, trim: true, default: '' };

const define = (name, fields) =>
  mongoose.model(
    name,
    new mongoose.Schema(
      { ...fields, published: { type: Boolean, default: true }, position: { type: Number, default: 0 } },
      { timestamps: true }
    )
  );

const models = {
  posts: define('Post', {
    slug: {
      ...text('Please add a web address (slug)'),
      unique: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'The web address can only use small letters, numbers and hyphens'],
    },
    title: text('Please add a title'),
    category: text('Please add a category'),
    date: { ...text('Please add a date'), match: [/^\d{4}-\d{2}-\d{2}$/, 'Please add a valid date'] },
    readTime: { type: Number, min: 1, default: 5 },
    author: text('Please add an author'),
    image: text('Please add a cover image'),
    excerpt: text('Please add a short summary'),
    body: {
      type: [{ _id: false, h: String, p: String }],
      validate: [(v) => v.length > 0, 'Please write the article'],
    },
  }),
  reviews: define('Review', {
    book: text('Please add the book title'),
    author: text('Please add the book author'),
    genre: text('Please add a genre'),
    cover: text('Please add a cover image'),
    color: { type: String, default: '#1e293b' },
    rating: { type: Number, min: 1, max: 5, required: [true, 'Please add a rating'] },
    reviewer: text('Please add the reviewer name'),
    role: optional,
    headline: text('Please add a headline'),
    excerpt: text('Please add a short version'),
    review: text('Please add the full review'),
  }),
  gallery: define('GalleryItem', {
    title: text('Please add a title'),
    category: text('Please add a category'),
    image: text('Please add a photo'),
    description: optional,
    ratio: { type: String, enum: ['4 / 5', '4 / 3', '1 / 1', '5 / 4'], default: '4 / 3' },
    focus: optional,
  }),
  team: define('TeamMember', {
    name: text('Please add a name'),
    role: text('Please add a role'),
    image: optional,
    bio: optional,
  }),
  packages: define('Package', {
    name: text('Please add a package name'),
    price: text('Please add a price'),
    description: optional,
    plusHeader: optional,
    includes: [String],
    excludes: [String],
    keyBenefit: optional,
    popular: { type: Boolean, default: false },
  }),
  // Covers in the "Recently published books" strip on the home page
  shelf: define('ShelfBook', {
    title: text('Please add the book title'),
    author: text('Please add the author'),
    image: text('Please add a cover image'),
    color: { type: String, trim: true, match: [/^#[0-9a-fA-F]{6}$/, 'Please pick a cover colour'], default: '#1e293b' },
    series: optional,
  }),
  faqs: define('Faq', {
    question: text('Please add a question'),
    answer: text('Please add an answer'),
  }),
};

const link = { ...optional, match: [/^(https?:\/\/\S+)?$/, 'Links must start with https://'] };

// One document for the whole site. `seeded` lists the types whose starting content was already added.
const Settings = mongoose.model(
  'Settings',
  new mongoose.Schema({
    _id: { type: String, default: 'site' },
    phone: text('Please add a phone number'),
    whatsapp: { ...text('Please add a WhatsApp number'), match: [/^\d{8,15}$/, 'WhatsApp number: digits only, with country code (e.g. 918800711108)'] },
    email: { ...text('Please add an email'), match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please add a valid email'] },
    address: optional,
    officeHours: optional,
    announcement: optional,
    instagram: link,
    youtube: link,
    linkedin: link,
    facebook: link,
    x: link,
    privacyPolicy: optional,
    refundPolicy: optional,
    seeded: { type: [String], select: false },
  })
);

/** Copies the site's original content into the database, once per type. Never overwrites anything. */
async function seedContent() {
  const defaults = require('./defaultContent.json');
  await Settings.updateOne({ _id: 'site' }, { $setOnInsert: { ...defaults.settings, seeded: [] } }, { upsert: true });
  const { seeded } = await Settings.findById('site').select('+seeded');

  for (const [type, Model] of Object.entries(models)) {
    if (seeded.includes(type)) continue;
    if ((await Model.countDocuments()) === 0) {
      await Model.insertMany(defaults[type].map((item, position) => ({ ...item, position })));
    }
    await Settings.updateOne({ _id: 'site' }, { $addToSet: { seeded: type } });
  }
}

module.exports = { models, Settings, seedContent };
