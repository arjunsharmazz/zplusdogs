import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import CourseCard, { Skeletons } from '../components/CourseCard';
import { PageHero } from '../components/Sections';
import { Clock, Paw, Play, Shield } from '../components/Icons';

export default function Courses() {
  usePageMeta('Dog Training Courses', 'Paid and free video courses on puppy training, dog training foundations and working-dog handler education by Zed Plus KENNEL.');
  const [all, setAll] = useState(null);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');

  useEffect(() => { api('/api/courses').then(setAll).catch(() => setAll([])); }, []);

  const cats = useMemo(() => ['All', ...new Set((all || []).map(c => c.category))], [all]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (all || []).filter(c => (cat === 'All' || c.category === cat) &&
      (!s || `${c.title} ${c.subtitle} ${(c.tags || []).join(' ')}`.toLowerCase().includes(s)));
  }, [all, cat, q]);

  return (
    <>
      <PageHero bg="/img/decoy-2.jpg" bgPosition="center 30%" crumb="Courses" eyebrow="Courses & Learning" title="Learn Dog Training With Zed Plus"
        lead="Practical video courses for pet parents, aspiring trainers and working-dog handlers. Pay once with Razorpay and every video of the course unlocks instantly." />

      <section className="section">
        <div className="container">
          <div className="filters">
            {all && cats.map(c => <button key={c} className={c === cat ? 'active' : ''} onClick={() => setCat(c)}>{c}</button>)}
            <input type="search" placeholder="Search courses…" aria-label="Search courses" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="grid-3">
            {all === null ? <Skeletons /> : list.length ? list.map(c => <CourseCard key={c.id} c={c} />)
              : <div className="empty" style={{ gridColumn: '1/-1' }}>No courses found.</div>}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container grid-4">
          {[[Play, 'Instant Unlock', 'All videos open right after payment.'], [Shield, 'Secure Payment', 'UPI, cards and net-banking via Razorpay.'],
            [Clock, 'Watch Anytime', 'Stream on mobile, tablet or computer.'], [Paw, 'Real Kennel Dogs', 'Filmed with our own dogs and handlers.']]
            .map(([Icon, h, p]) => <div key={h} className="card reveal"><div className="ic"><Icon /></div><h3>{h}</h3><p>{p}</p></div>)}
        </div>
      </section>
    </>
  );
}
