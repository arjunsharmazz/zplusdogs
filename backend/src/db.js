// MongoDB connection + first-run setup.
// ready() connects once (and is safe to call on every request, also on serverless hosts like Vercel).
// The first time a database is used it is filled automatically:
//   - from the old JSON database (data/db.json) and the old uploads/ folder, if they exist, otherwise
//   - from the starter data in data/seed.js
//   - the admin login from .env (ADMIN_EMAIL + ADMIN_PASSWORD_HASH / ADMIN_PASSWORD) becomes the admin account in Mongo
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const { MONGODB_URI, MONGODB_DB, DATA_DIR, UPLOAD_DIR, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_PASSWORD_HASH } = require('./config');
const M = require('./models');

mongoose.set('strictQuery', true);

let readyPromise = null;
function ready() {
  if (!readyPromise) {
    readyPromise = (async () => {
      if (!MONGODB_URI) throw new Error('MONGODB_URI is not set. Add your MongoDB connection string to backend/.env');
      await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB, serverSelectionTimeoutMS: 10000 });
      await Promise.all(Object.values(M).map(m => m.init())); // build indexes (unique email, slug, …)
      await initialize();
      return mongoose.connection;
    })().catch(err => { readyPromise = null; throw err; }); // allow a retry on the next request
  }
  return readyPromise;
}

// Express middleware: wait for the database before handling the request
const dbReady = (req, res, next) => ready().then(() => next(), err => {
  console.error('MongoDB not available:', err.message);
  res.status(503).json({ error: 'Database is not available right now. Please try again shortly.' });
});

// ---------- uploaded images (GridFS bucket "uploads" → collections uploads.files + uploads.chunks) ----------
const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

function storeFile(filename, buffer, contentType) {
  return new Promise((resolve, reject) => {
    const up = bucket().openUploadStream(filename, { metadata: { contentType } });
    up.on('error', reject).on('finish', () => resolve('/uploads/' + filename));
    up.end(buffer);
  });
}

// ---------- first run ----------
async function initialize({ force = false, log = () => {} } = {}) {
  const s = await M.Setting.findById('site').lean();
  if (s?.initializedAt && !force) return;

  const jsonFile = path.join(DATA_DIR, 'db.json');
  let data, source;
  if (fs.existsSync(jsonFile)) { data = JSON.parse(fs.readFileSync(jsonFile, 'utf8')); source = 'data/db.json'; }
  else { data = require(path.join(DATA_DIR, 'seed.js')); source = 'data/seed.js'; }
  if (!Array.isArray(data.clients)) data.clients = require(path.join(DATA_DIR, 'seed.js')).clients || [];

  // insert records that are not in Mongo yet (matched by id); never overwrites anything already in Mongo
  const put = async (Model, rows, key = 'id') => {
    rows = (rows || []).filter(r => r && r[key]);
    if (!rows.length) return 0;
    const r = await Model.bulkWrite(rows.map(doc => ({
      updateOne: { filter: { [key]: doc[key] }, update: { $setOnInsert: doc }, upsert: true },
    })), { ordered: false });
    return r.upsertedCount;
  };
  const counts = {
    users: await put(M.User, data.users),
    courses: await put(M.Course, data.courses),
    orders: await put(M.Order, data.orders),
    purchases: await put(M.Purchase, data.purchases),
    enquiries: await put(M.Enquiry, data.enquiries),
    clients: await put(M.Client, data.clients),
  };

  // old uploads/ folder → GridFS
  let files = 0;
  if (fs.existsSync(UPLOAD_DIR)) {
    for (const name of fs.readdirSync(UPLOAD_DIR)) {
      const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
      if (!type || !/^[\w.-]+$/.test(name)) continue;
      if (await bucket().find({ filename: name }).limit(1).hasNext()) continue;
      await storeFile(name, fs.readFileSync(path.join(UPLOAD_DIR, name)), type);
      files++;
    }
  }

  // admin login from .env → admins collection (only if no admin exists yet)
  let admin = false;
  if (ADMIN_EMAIL && !(await M.Admin.exists({ _id: 'admin' }))) {
    let salt, hash;
    if (ADMIN_PASSWORD_HASH) [salt, hash] = ADMIN_PASSWORD_HASH.split(':');
    else if (ADMIN_PASSWORD) {
      salt = crypto.randomBytes(16).toString('hex');
      hash = crypto.scryptSync(ADMIN_PASSWORD, salt, 64).toString('hex');
    }
    if (salt && hash) {
      await M.Admin.updateOne({ _id: 'admin' }, { $setOnInsert: { email: ADMIN_EMAIL, salt, hash } }, { upsert: true });
      admin = true;
    }
  }

  // settings: keep values already in Mongo, fill the rest from the old file
  const old = data.settings || {};
  const fill = {};
  for (const k of ['razorpayKeyId', 'razorpayKeySecret', 'razorpayWebhookSecret', 'googleClientId', 'whatsapp', 'phone', 'email'])
    if (old[k] !== undefined && (s?.[k] ?? '') === '') fill[k] = old[k];
  await M.Setting.updateOne({ _id: 'site' }, { $set: { ...fill, initializedAt: s?.initializedAt || new Date() } }, { upsert: true });

  const msg = `MongoDB: imported from ${source} → ` + Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(', ')
    + `, images ${files}` + (admin ? ', admin login' : '');
  console.log(msg);
  log(msg);
}

module.exports = { mongoose, ready, dbReady, initialize, bucket, storeFile, IMAGE_TYPES };
