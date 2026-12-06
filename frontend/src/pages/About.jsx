import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/hooks';
import { PageHero, SectionTitle } from '../components/Sections';
import { Cap, Helicopter, Medal, Shield } from '../components/Icons';

const QUALIFICATIONS = [
  [Shield, 'Offshore Fire & Safety', 'Worked with ONGC in offshore fire and safety operations.'],
  [Helicopter, 'Helicopter Landing Ops', 'Experience in helicopter landing operations and industrial safety.'],
  [Cap, 'Education', 'Higher Secondary (PCM); graduation in History & Defence Studies.'],
  [Medal, 'Certifications', 'NEBOSH IGC, HAI and ADISSM qualifications. PSA-certified decoy.'],
];

export default function About() {
  usePageMeta('About the Founder', 'Meet Arun Kumar — dog training coach, breeder and PSA-certified decoy, founder of Zed Plus KENNEL.');
  return (
    <>
      <PageHero bg="/img/decoy-1.jpg" crumb="About" eyebrow="About the Founder" title="Arun Kumar"
        lead={<>Dog Training Coach &nbsp;|&nbsp; Breeder &nbsp;|&nbsp; PSA-Certified Decoy</>} />

      <section className="section">
        <div className="container grid-2">
          <div className="img-stack reveal">
            <div className="main"><img src="/img/arun-kumar.webp" alt="Arun Kumar, founder of Zed Plus KENNEL" style={{ objectPosition: 'center top' }} /></div>
            <div className="small"><img src="/img/founder-award.webp" alt="Arun Kumar receiving a certificate at a dog sport seminar" style={{ objectPosition: '30% center' }} /></div>
            <div className="exp"><b>PSA</b><span>Certified Decoy</span></div>
          </div>
          <div className="reveal">
            <div className="eyebrow">My Journey</div>
            <h2>Built on Discipline, Safety <span className="red">&amp; Canine Development</span></h2>
            <p>My professional journey began in the field of industrial safety, where discipline, observation, responsibility and structured working practices were essential.</p>
            <p>I have worked in offshore fire and safety with ONGC, in helicopter landing operations, and as an industrial safety officer.</p>
            <p>My journey later developed into a passion for dogs, canine behaviour, training and purposeful breeding. Today, my work combines practical dog training, handler development and breeding with a long-term vision for canine development.</p>
            <p className="muted">As a dog training coach and PSA-certified decoy, I value practical experience, clear communication and the relationship between a dog's potential and the way that potential is developed.</p>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <SectionTitle eyebrow="Background">Education <span className="red">&amp; Qualifications</span></SectionTitle>
          <div className="grid-4">
            {QUALIFICATIONS.map(([Icon, h, p]) => (
              <div key={h} className="card reveal"><div className="ic"><Icon /></div><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2">
          <div className="reveal">
            <div className="eyebrow">My Philosophy</div>
            <h2>A Dog's Value Is Not <span className="red">Genetics Alone</span></h2>
            <p className="lead">Temperament, working ability, development, training and the outcomes seen across generations all matter.</p>
            <p>At Zed Plus KENNEL, my focus is on developing dogs with purpose and helping people understand how to bring out their potential responsibly.</p>
            <p className="red" style={{ fontFamily: 'var(--font-head)', fontSize: '1.6rem', fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.1, marginTop: 24 }}>
              We believe in generations' development — not genetics alone.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
              <Link to="/training" className="btn btn-red">Dog Training</Link>
              <Link to="/courses" className="btn btn-outline">Learn With Me</Link>
            </div>
          </div>
          <div className="reveal" style={{ borderRadius: 22, overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
            <img src="/img/founder-puppy.webp" alt="Zed Plus team with a German Shepherd puppy" style={{ width: '100%', aspectRatio: 1, objectFit: 'cover' }} />
          </div>
        </div>
      </section>
    </>
  );
}
