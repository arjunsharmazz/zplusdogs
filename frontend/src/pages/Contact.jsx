import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { useSite } from '../context/SiteContext';
import { PhoneLink, WaLink } from '../components/Layout';
import { PageHero } from '../components/Sections';
import { Mail, Phone, Pin, WaBubble } from '../components/Icons';

const INTERESTS = ['Belgian Malinois', 'Dutch Shepherd', 'German Shepherd', 'Working Labrador', 'Dog Training', 'Working-Dog Training',
  'Trainer / Handler Education', 'Online Courses', 'Farm-Security Dog'];
const EMPTY = { name: '', location: '', phone: '', interest: '', dogAge: '', experience: '', purpose: '' };

export default function Contact() {
  usePageMeta('Contact Us', 'Enquire about working-breed puppies, professional dog training or courses at Zed Plus KENNEL.');
  const { config, mailUrl } = useSite();
  const [params] = useSearchParams();
  const pre = params.get('interest');
  const [form, setForm] = useState({ ...EMPTY, interest: INTERESTS.includes(pre) ? pre : '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/enquiries', { method: 'POST', body: form });
      setMsg({ ok: true, text: 'Thank you! Your enquiry has been received. We will contact you soon.' });
      setForm(EMPTY);
    } catch (err) { setMsg({ ok: false, text: err.message }); }
    setBusy(false);
  }

  return (
    <>
      <PageHero bg="/img/gsd-pair.jpg" crumb="Contact" eyebrow="Contact Us" title="Connect With Zed Plus KENNEL"
        lead="Whether you are looking for a working-breed puppy, professional dog training or practical education, we would like to understand your requirements." />

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          <div className="reveal">
            <div className="eyebrow">Get in Touch</div>
            <h2>Tell Us About <span className="red">Your Goals</span></h2>
            <ul className="checklist">
              <li>Purposeful breeding</li><li>Puppy and pet-parent guidance</li><li>Working-dog training</li>
              <li>Handler and trainer education</li><li>Farm-security dog requirements</li>
            </ul>
            <div className="contact-list">
              <WaLink className="contact-item"><span className="ic" style={{ background: '#25D366', color: '#fff' }}><WaBubble /></span><span><small>WhatsApp</small><b>Chat with us instantly</b></span></WaLink>
              <PhoneLink className="contact-item"><span className="ic"><Phone /></span><span><small>Phone</small><b>{config.phone}</b></span></PhoneLink>
              <div className="contact-item"><span className="ic"><Pin /></span><span><small>Location</small><b>Meerut, Uttar Pradesh, India</b></span></div>
              {mailUrl && <a className="contact-item" href={mailUrl}><span className="ic"><Mail /></span><span><small>Email</small><b>{config.email}</b></span></a>}
            </div>
          </div>

          <div className="form-card reveal">
            <h3 style={{ fontSize: '1.9rem', textTransform: 'uppercase' }}>Send an Enquiry</h3>
            <p className="muted" style={{ fontSize: '.92rem' }}>Share your details and we will get back to you.</p>
            {msg && <div className={`alert show ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
            <form className="form-grid" onSubmit={submit}>
              <div className="field"><label htmlFor="name">Name *</label><input id="name" required autoComplete="name" value={form.name} onChange={set('name')} /></div>
              <div className="field"><label htmlFor="location">Location</label><input id="location" autoComplete="address-level2" value={form.location} onChange={set('location')} /></div>
              <div className="field"><label htmlFor="phone">Phone / WhatsApp *</label><input id="phone" required inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></div>
              <div className="field"><label htmlFor="interest">Breed or service of interest</label>
                <select id="interest" value={form.interest} onChange={set('interest')}>
                  <option value="">Select…</option>
                  {INTERESTS.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor="dogAge">Dog's age (if relevant)</label><input id="dogAge" value={form.dogAge} onChange={set('dogAge')} /></div>
              <div className="field"><label htmlFor="experience">Previous dog-handling experience</label><input id="experience" value={form.experience} onChange={set('experience')} /></div>
              <div className="field full"><label htmlFor="purpose">Intended purpose or training goal</label><textarea id="purpose" value={form.purpose} onChange={set('purpose')} /></div>
              <div className="full"><button className="btn btn-red btn-block" type="submit" disabled={busy}>Submit Enquiry</button></div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
