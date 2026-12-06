// Set the ONE admin login for the panel.
// Usage:  npm run set-admin                (asks for email + password)
// Saves ADMIN_EMAIL and ADMIN_PASSWORD_HASH in .env (the password itself is NOT stored).
const fs = require('fs'), path = require('path'), crypto = require('crypto'), readline = require('readline');
const ENV = path.join(__dirname, '..', '.env');

function save(email, password) {
  email = String(email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email.');
  if (String(password || '').length < 8) throw new Error('Password must be at least 8 characters.');
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  let env = fs.existsSync(ENV) ? fs.readFileSync(ENV, 'utf8')
    : fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8');
  env = env.split(/\r?\n/).filter(l => !/^ADMIN_(EMAIL|PASSWORD|PASSWORD_HASH)=/.test(l)).join('\n').replace(/\n*$/, '\n');
  env += `ADMIN_EMAIL=${email}\nADMIN_PASSWORD_HASH=${salt}:${hash}\n`;
  if (!/^SESSION_SECRET=(?!replace-with)\S{20,}/m.test(env)) {
    env = env.replace(/^SESSION_SECRET=.*$/m, '') + `SESSION_SECRET=${crypto.randomBytes(32).toString('hex')}\n`;
  }
  fs.writeFileSync(ENV, env);
  console.log(`Admin login saved for ${email}. Restart the server (npm start), then open /admin/login`);
}

if (process.env.ADMIN_SET_EMAIL && process.env.ADMIN_SET_PASSWORD) {
  save(process.env.ADMIN_SET_EMAIL, process.env.ADMIN_SET_PASSWORD);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Admin email: ', email => rl.question('Admin password (min 8 chars): ', pw => {
    rl.close();
    try { save(email, pw); } catch (e) { console.error(e.message); process.exit(1); }
  }));
}
