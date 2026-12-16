// Zed Plus KENNEL – backend entry point
const { PORT, MONGODB_URI, MONGODB_DB } = require('./src/config');

if (!MONGODB_URI) {
  console.error('MONGODB_URI is missing. Put your MongoDB connection string in backend/.env, e.g.\n'
    + '  MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/zedplus');
  process.exit(1);
}

const app = require('./src/app');
const { ready } = require('./src/db');
const { getSettings, paymentMode } = require('./src/utils');

ready().then(async () => {
  const mode = paymentMode(await getSettings());
  app.listen(PORT, () => {
    console.log(`Zed Plus API running at http://localhost:${PORT}`);
    console.log(`MongoDB connected (database "${MONGODB_DB}")`);
    console.log(mode === 'demo'
      ? 'Payments: DEMO mode (add Razorpay keys in Admin > Settings or .env)'
      : `Razorpay: ${mode.toUpperCase()} keys loaded`);
  });
}, err => {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
});
