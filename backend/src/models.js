// MongoDB collections (Mongoose schemas).
// Every record keeps its own string `id` (the API and the React app use it); Mongo's internal `_id` is never sent out.
const { Schema, model } = require('mongoose');

const hideId = { versionKey: false, toJSON: { transform: (doc, r) => { delete r._id; return r; } } };
const str = (max, def = '') => ({ type: String, default: def, trim: false, maxlength: max });

// ---------- students ----------
const User = model('User', new Schema({
  id: { type: String, required: true, unique: true },
  name: str(80),
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: str(20),
  salt: { type: String },            // email/password accounts: scrypt salt + hash (password itself is never stored)
  hash: { type: String },
  googleId: { type: String, index: { unique: true, sparse: true } }, // Google sign-in accounts
  avatar: str(500),
  createdAt: { type: Date, default: Date.now },
}, { ...hideId, collection: 'users' }));

// ---------- admin (one account) ----------
const Admin = model('Admin', new Schema({
  _id: { type: String, default: 'admin' },
  email: { type: String, required: true, lowercase: true, trim: true },
  salt: { type: String, required: true },
  hash: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
}, { versionKey: false, collection: 'admins' }));

// ---------- courses + lessons ----------
const Lesson = new Schema({
  id: { type: String, required: true },
  title: str(160),
  duration: str(20),
  summary: str(600),
  videoUrl: str(500),
  playMode: { type: String, enum: ['embed', 'youtube'], default: 'embed' },
  free: { type: Boolean, default: false }, // free preview; all other lessons stay locked until purchase
}, { _id: false });

const Course = model('Course', new Schema({
  id: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  title: str(140),
  subtitle: str(240),
  category: str(60, 'Dog Training'),
  level: str(40, 'Beginner'),
  language: str(40, 'Hindi / English'),
  instructor: str(80, 'Arun Kumar'),
  price: { type: Number, default: 0, min: 0 },
  mrp: { type: Number, default: 0, min: 0 },
  description: str(8000),
  published: { type: Boolean, default: false, index: true },
  tags: { type: [String], default: [] },
  outcomes: { type: [String], default: [] },
  thumbnail: str(500),
  lessons: { type: [Lesson], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
}, { ...hideId, collection: 'courses' }));

// ---------- payments ----------
// An order is created when checkout starts (Razorpay order id, or a demo token); it becomes "paid" after verification.
const Order = model('Order', new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  courseId: { type: String, required: true },
  amount: { type: Number, default: 0 },
  status: { type: String, enum: ['created', 'paid'], default: 'created' },
  demo: { type: Boolean, default: false },
  mode: { type: String, enum: ['test', 'live'] }, // which Razorpay keys made the order (missing on old orders)
  paymentId: { type: String },
  createdAt: { type: Date, default: Date.now },
  paidAt: { type: Date },
}, { ...hideId, collection: 'orders' }));

// A purchase = the student owns the course (this is what unlocks the lessons). One per student per course.
const Purchase = model('Purchase', new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  courseId: { type: String, required: true, index: true },
  amount: { type: Number, default: 0 },
  method: { type: String, enum: ['razorpay', 'demo', 'free'], required: true },
  orderId: { type: String },
  paymentId: { type: String },
  createdAt: { type: Date, default: Date.now },
}, { ...hideId, collection: 'purchases' }).index({ userId: 1, courseId: 1 }, { unique: true }));

// ---------- website content ----------
const Enquiry = model('Enquiry', new Schema({
  id: { type: String, required: true, unique: true },
  name: str(1000), location: str(1000), phone: str(1000), interest: str(1000),
  dogAge: str(1000), purpose: str(1000), experience: str(1000),
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { ...hideId, collection: 'enquiries' }));

const Client = model('Client', new Schema({
  id: { type: String, required: true, unique: true },
  name: str(120), designation: str(160), breed: str(120), service: str(160), testimonial: str(1500),
  photo: str(500),
  order: { type: Number, default: 999 },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { ...hideId, collection: 'clients' }));

// Site settings from the admin panel (one document, _id "site"). Empty values fall back to .env.
const Setting = model('Setting', new Schema({
  _id: { type: String, default: 'site' },
  razorpayKeyId: String,
  razorpayKeySecret: String,
  razorpayWebhookSecret: String,
  googleClientId: String,
  brevoApiKey: String,
  brevoSenderEmail: String,
  whatsapp: String,
  phone: String,
  email: String,
  initializedAt: Date, // set once the first-run import/seed has finished
}, { versionKey: false, collection: 'settings' }));

// Failed-login counters (students + admin). Mongo deletes each record automatically at expireAt.
const LoginAttempt = model('LoginAttempt', new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  until: { type: Number, default: 0 }, // locked until this time (ms); 0 = not locked
  expireAt: { type: Date, required: true, expires: 0 },
}, { versionKey: false, collection: 'loginattempts' }));

// Forgot password: one active code per email (only its hash is stored). Mongo deletes it automatically at expireAt.
const PasswordReset = model('PasswordReset', new Schema({
  email: { type: String, required: true, unique: true },
  salt: { type: String, required: true },
  hash: { type: String, required: true },
  tries: { type: Number, default: 0 },
  expireAt: { type: Date, required: true, expires: 0 },
}, { versionKey: false, collection: 'passwordresets' }));

module.exports = { User, Admin, Course, Order, Purchase, Enquiry, Client, Setting, LoginAttempt, PasswordReset };
