// Set the ONE admin login for the panel. It is saved in MongoDB (collection "admins").
// Usage:  npm run set-admin                (asks for email + password)
// The password itself is never stored, only a salted scrypt hash.
// Also makes sure .env has a strong SESSION_SECRET.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), readline = require('readline');
const ENV = path.join(__dirname, '..', '.env');

async function save(email, password) {
  email = String(email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email.');
  if (String(password || '').length < 8) throw new Error('Password must be at least 8 characters.');

  // strong SESSION_SECRET in .env (a config value, not data)
  let env = fs.existsSync(ENV) ? fs.readFileSync(ENV, 'utf8')
    : fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8');
  if (!/^SESSION_SECRET=(?!replace-with)\S{20,}/m.test(env)) {
    env = env.replace(/^SESSION_SECRET=.*$/m, '').replace(/\n*$/, '\n') + `SESSION_SECRET=${crypto.randomBytes(32).toString('hex')}\n`;
    fs.writeFileSync(ENV, env);
    process.env.SESSION_SECRET ||= 'set';
  }

  const { ready, mongoose } = require('../src/db');
  const { Admin } = require('../src/models');
  await ready();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  await Admin.updateOne({ _id: 'admin' }, { $set: { email, salt, hash, updatedAt: new Date() } }, { upsert: true });
  await mongoose.disconnect();
  console.log(`Admin login saved in MongoDB for ${email}. Open /admin/login (no restart needed).`);
}

const done = p => p.then(() => process.exit(0), e => { console.error(e.message); process.exit(1); });

if (process.env.ADMIN_SET_EMAIL && process.env.ADMIN_SET_PASSWORD) {
  done(save(process.env.ADMIN_SET_EMAIL, process.env.ADMIN_SET_PASSWORD));
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Admin email: ', email => rl.question('Admin password (min 8 chars): ', pw => {
    rl.close();
    done(save(email, pw));
  }));
}
