// Sends email through Brevo's HTTPS API (key + sender come from Admin → Settings, else .env)
const { brevoKey, brevoSender } = require('./utils');

// s = settings from getSettings(). Throws an Error with Brevo's own message when the email is refused.
async function sendMail(s, { to, subject, text, html }) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'api-key': brevoKey(s) },
    body: JSON.stringify({
      sender: { name: 'Zed Plus KENNEL', email: brevoSender(s) },
      to: [{ email: to }], subject, textContent: text, htmlContent: html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (r.ok) return;
  const d = await r.json().catch(() => ({}));
  throw new Error(d.message || `Brevo error ${r.status}`);
}

const layout = body => `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#222">
<h2 style="color:#c8102e;margin:0 0 16px">Zed Plus KENNEL</h2>${body}</div>`;

const sendResetCode = (s, to, code, minutes) => sendMail(s, {
  to,
  subject: 'Your password reset code',
  text: `Your Zed Plus KENNEL password reset code is ${code}. It is valid for ${minutes} minutes.\n\nIf you did not ask for this, ignore this email. Never share this code with anyone.`,
  html: layout(`<p>Use this code to set a new password:</p>
<p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:20px 0">${code}</p>
<p>It is valid for ${minutes} minutes.</p>
<p style="color:#666;font-size:13px">If you did not ask for this, ignore this email. Never share this code with anyone.</p>`),
});

const sendTest = (s, to) => sendMail(s, {
  to, subject: 'Zed Plus KENNEL test email',
  text: 'Email sending works. Forgot password is ready to use.',
  html: layout('<p>Email sending works. Forgot password is ready to use.</p>'),
});

module.exports = { sendResetCode, sendTest };
