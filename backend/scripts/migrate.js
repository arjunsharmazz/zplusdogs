// Copy the old JSON database (data/db.json) and the uploads/ folder into MongoDB.
// Usage:  npm run migrate
// This also happens automatically the first time the server starts with an empty database.
// Safe to run again: records already in MongoDB (same id) are kept as they are, only missing ones are added.
const { ready, initialize, mongoose } = require('../src/db');

(async () => {
  await ready();
  await initialize({ force: true });
  await mongoose.disconnect();
})().catch(e => { console.error('Migration failed:', e.message); process.exit(1); });
