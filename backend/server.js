// Zed Plus KENNEL – backend entry point
const { PORT } = require('./src/config');
const app = require('./src/app');
const { paymentMode } = require('./src/utils');

app.listen(PORT, () => {
  const mode = paymentMode();
  console.log(`Zed Plus API running at http://localhost:${PORT}`);
  console.log(mode === 'demo'
    ? 'Payments: DEMO mode (add Razorpay keys in Admin > Settings or .env)'
    : `Razorpay: ${mode.toUpperCase()} keys loaded`);
});
