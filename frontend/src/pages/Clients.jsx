import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { initials } from '../lib/utils';
import { Skeletons } from '../components/CourseCard';
import { PageHero } from '../components/Sections';

function ClientCard({ c }) {
  return (
    <article className={'client-card reveal' + (c.featured ? ' featured' : '')}>
      <div className="client-photo">{c.photo ? <img src={c.photo} alt={c.name} loading="lazy" /> : <span>{initials(c.name)}</span>}</div>
      <h3>{c.name}</h3>
      {c.designation && <div className="client-role">{c.designation}</div>}
      {(c.breed || c.service) && (
        <div className="tag-row" style={{ justifyContent: 'center' }}>
          {[c.breed, c.service].filter(Boolean).map(t => <span key={t}>{t}</span>)}
        </div>
      )}
      {c.testimonial && <blockquote>“{c.testimonial}”</blockquote>}
    </article>
  );
}

export default function Clients() {
  usePageMeta('Our Clients', 'People who have trusted Zed Plus KENNEL, Meerut, for dogs, puppies and dog training.');
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { api('/api/clients').then(setList).catch(() => setError(true)); }, []);

  return (
    <>
      <PageHero bg="/img/gsd-pair.jpg" bgPosition="center 40%" crumb="Clients" eyebrow="Trusted By" title="Our Clients"
        lead="Some of the people who have trusted Zed Plus KENNEL with their dogs." />

      <section className="section">
        <div className="container">
          <div className="client-grid">
            {error ? <div className="empty" style={{ gridColumn: '1/-1' }}>Could not load clients.</div>
              : list === null ? <Skeletons />
                : list.length ? list.map(c => <ClientCard key={c.id} c={c} />)
                  : <div className="empty" style={{ gridColumn: '1/-1' }}>Client list coming soon.</div>}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="eyebrow">Your dog next?</div>
          <h2>Get a puppy or start training with Zed Plus</h2>
          <p className="lead" style={{ margin: '0 auto 24px', maxWidth: 560 }}>Tell us about your home and what you need. Arun Kumar will guide you personally.</p>
          <Link to="/contact" className="btn btn-red">Send an Enquiry</Link>
        </div>
      </section>
    </>
  );
}
