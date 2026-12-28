// Admin: Razorpay keys, Google login, Brevo email + contact details
import { useState } from 'react';
import { useAdmin, useAdminData, ViewState } from './AdminContext';
import { useSite } from '../context/SiteContext';

const MODE_TEXT = {
  demo: 'Demo mode – no real money is taken. Add your Razorpay keys below to accept payments.',
  test: 'Razorpay TEST mode – use Razorpay test cards; no real money is taken.',
  live: 'Razorpay LIVE – real payments are being accepted.',
};

function SettingsForm({ s, reload }) {
  const { adminApi, toast, refreshPayMode } = useAdmin();
  const { refreshConfig } = useSite();
  const [form, setForm] = useState({ razorpayKeyId: s.razorpayKeyId || '', razorpayKeySecret: '', razorpayWebhookSecret: '', googleClientId: s.googleClientId || '', brevoApiKey: '', brevoSenderEmail: s.brevoSenderEmail || '', whatsapp: s.whatsapp || '', phone: s.phone || '', email: s.email || '' });
  const [saving, setSaving] = useState(false);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function save(body, okMsg) {
    setSaving(true);
    try {
      await adminApi('/api/admin/settings', { method: 'PUT', body });
      await refreshPayMode();
      refreshConfig();
      toast(okMsg);
      setForm(f => ({ ...f, razorpayKeySecret: '', razorpayWebhookSecret: '', brevoApiKey: '' }));
      reload();
    } catch (err) { toast(err.message, true); }
    setSaving(false);
  }

  async function testEmail() {
    const to = prompt('Send a test email to:');
    if (!to) return;
    setSaving(true);
    try {
      await adminApi('/api/admin/settings/test-email', { method: 'POST', body: { to } });
      toast('Brevo accepted the email. Check the inbox and spam folder.');
    } catch (err) { toast(err.message, true); }
    setSaving(false);
  }

  return (
    <form className="editor" onSubmit={e => { e.preventDefault(); save(form, 'Settings saved'); }}>
      <div className="panel">
        <h2>Razorpay Payment Gateway</h2>
        <div className={'alert show ' + (s.paymentMode === 'demo' ? 'err' : 'ok')}>{MODE_TEXT[s.paymentMode]}</div>
        <div className="form-grid">
          <div className="field full"><label>Key ID</label><input value={form.razorpayKeyId} onChange={set('razorpayKeyId')} placeholder="rzp_test_xxxxxxxx or rzp_live_xxxxxxxx" autoComplete="off" /></div>
          <div className="field full">
            <label>Key Secret {s.razorpaySecretSet ? <span className="status on">Saved</span> : <span className="status off">Not set</span>}</label>
            <input type="password" value={form.razorpayKeySecret} onChange={set('razorpayKeySecret')} autoComplete="new-password"
              placeholder={s.razorpaySecretSet ? 'Leave empty to keep the saved secret' : 'Paste your Razorpay Key Secret'} />
          </div>
          <div className="field full">
            <label>Webhook Secret <small className="muted">(optional, recommended)</small> {s.razorpayWebhookSecretSet ? <span className="status on">Saved</span> : <span className="status off">Not set</span>}</label>
            <input type="password" value={form.razorpayWebhookSecret} onChange={set('razorpayWebhookSecret')} autoComplete="new-password"
              placeholder={s.razorpayWebhookSecretSet ? 'Leave empty to keep the saved secret' : 'Secret you typed when creating the webhook'} />
          </div>
        </div>
        <p className="hint" style={{ margin: '10px 0 0' }}>Webhook URL (Razorpay Dashboard → Webhooks, events <b>payment.captured</b> + <b>order.paid</b>): <code>{window.location.origin}/api/checkout/webhook</code> — unlocks the course even if the student closes the tab right after paying. Works only on your live HTTPS domain.</p>
        <p className="hint" style={{ margin: '14px 0 0' }}>Get keys from <b>Razorpay Dashboard → Account &amp; Settings → API Keys</b>. Test with <b>rzp_test_</b> keys first, then switch to <b>rzp_live_</b> keys after KYC. The secret stays on your server and is never shown again. Students get access only after the payment signature is verified on the server.</p>
        <button type="button" className="mini danger" style={{ marginTop: 14 }} onClick={() => {
          if (confirm('Remove the Razorpay keys saved here? (Keys in the .env file, if any, will still apply.)')) save({ clearRazorpay: true }, 'Keys removed');
        }}>Remove saved keys</button>
      </div>
      <div style={{ display: 'grid', gap: 22, alignContent: 'start' }}>
        <div className="panel">
          <h2>Google Login</h2>
          <div className="field full"><label>Google OAuth Client ID {s.googleClientId ? <span className="status on">On</span> : <span className="status off">Off</span>}</label>
            <input value={form.googleClientId} onChange={set('googleClientId')} placeholder="xxxxxxxx.apps.googleusercontent.com" autoComplete="off" /></div>
          <p className="hint" style={{ margin: '10px 0 0' }}>Google Cloud Console → APIs &amp; Services → Credentials → <b>Create OAuth client ID</b> (Web application). Add <code>{window.location.origin}</code> under <b>Authorised JavaScript origins</b>. Leave empty to hide the Google button.</p>
        </div>
        <div className="panel">
          <h2>Forgot Password Email (Brevo)</h2>
          <div className="form-grid">
            <div className="field full">
              <label>Brevo API Key {s.brevoKeySet ? <span className="status on">Saved</span> : <span className="status off">Not set</span>}</label>
              <input type="password" value={form.brevoApiKey} onChange={set('brevoApiKey')} autoComplete="new-password"
                placeholder={s.brevoKeySet ? 'Leave empty to keep the saved key' : 'xkeysib-...'} />
            </div>
            <div className="field full"><label>Sender email</label><input type="email" value={form.brevoSenderEmail} onChange={set('brevoSenderEmail')} autoComplete="off" /></div>
          </div>
          <p className="hint" style={{ margin: '10px 0 0' }}>Brevo → Settings → <b>SMTP &amp; API → API Keys</b> (permission: Transactional email → All). The sender&apos;s domain must be verified in Brevo under <b>Senders &amp; Domains</b>. Without a key, &quot;Forgot password?&quot; is hidden on the login page.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button type="button" className="mini" disabled={saving || !s.brevoKeySet} onClick={testEmail}>Send test email</button>
            <button type="button" className="mini danger" disabled={saving} onClick={() => {
              if (confirm('Remove the Brevo key saved here? (A key in the server environment, if any, will still apply.)')) save({ clearBrevo: true }, 'Key removed');
            }}>Remove saved key</button>
          </div>
        </div>
        <div className="panel">
          <h2>Contact Details</h2>
          <div className="form-grid">
            <div className="field full"><label>WhatsApp number (with country code)</label><input value={form.whatsapp} onChange={set('whatsapp')} placeholder="919557974899" /></div>
            <div className="field full"><label>Phone (as shown on site)</label><input value={form.phone} onChange={set('phone')} placeholder="+91 95579 74899" /></div>
            <div className="field full"><label>Email (optional)</label><input type="email" value={form.email} onChange={set('email')} placeholder="Leave empty to hide email" /></div>
          </div>
        </div>
        <div className="panel"><button className="btn btn-red btn-block" disabled={saving}>Save Settings</button></div>
      </div>
    </form>
  );
}

export default function Settings() {
  const { adminApi } = useAdmin();
  const { data, error, reload } = useAdminData(() => adminApi('/api/admin/settings'), [adminApi]);
  if (!data) return <ViewState error={error} />;
  // remount the form after every save so it shows the stored values
  return <SettingsForm key={JSON.stringify(data)} s={data} reload={reload} />;
}
