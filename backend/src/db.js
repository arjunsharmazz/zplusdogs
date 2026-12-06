// Tiny JSON-file database (data/db.json). Seeded from data/seed.js on first run.
const fs = require('fs');
const path = require('path');
const { DATA_DIR } = require('./config');

const DB_FILE = path.join(DATA_DIR, 'db.json');
const clone = v => JSON.parse(JSON.stringify(v));

const db = {};

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function load() {
  const seed = require(path.join(DATA_DIR, 'seed.js'));
  const data = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : clone(seed);
  Object.keys(db).forEach(k => delete db[k]);
  Object.assign(db, data);
  for (const k of ['users', 'courses', 'purchases', 'orders', 'enquiries']) db[k] ||= [];
  if (!Array.isArray(db.clients)) db.clients = clone(seed.clients || []); // first run / upgrade
  db.settings ||= {};
  save();
}

load();

module.exports = { db, save };
