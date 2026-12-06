import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/hooks';
import { WaLink } from '../components/Layout';
import { CtaBand, PageHero, Story } from '../components/Sections';

const BREEDS = [
  {
    id: 'malinois', num: '01', first: 'Belgian', red: 'Malinois', interest: 'Belgian Malinois', btn: 'Enquire About Malinois',
    imgs: [['/img/decoy-1.jpg', 'Belgian Malinois bite work'], ['/img/decoy-2.jpg', 'Malinois grip on sleeve'], ['/img/training-heel.jpg', 'Focused heel work']],
    lead: 'An athletic and versatile working breed known for its energy, responsiveness and potential in demanding training environments.',
    tags: ['Athletic', 'Versatile', 'High energy', 'Responsive'],
    note: <><b>Featured Story — Zed.</b> Zed's working ability, training journey and development — and, where verified, the achievements and working roles of his progeny.</>,
  },
  {
    id: 'dutch', num: '02', first: 'Dutch', red: 'Shepherd', interest: 'Dutch Shepherd', btn: 'Enquire About Dutch Shepherd', flip: true,
    imgs: [['/img/dutch-sit.jpg', 'Dutch Shepherd sitting'], ['/img/training-heel.jpg', 'Dutch Shepherd heel training'], ['/img/decoy-2.jpg', 'Working dog training']],
    lead: "A versatile working breed with potential for tracking, obedience and other structured activities, depending on the individual dog's qualities.",
    tags: ['Tracking', 'Obedience', 'Versatile', 'Structured work'],
    muted: "Our focus is to present the breed's working potential and our approach to purposeful development.",
  },
  {
    id: 'gsd', num: '03', first: 'German Shepherd', red: 'Dog', interest: 'German Shepherd', btn: 'Enquire About GSD',
    imgs: [['/img/gsd-face.jpg', 'German Shepherd portrait'], ['/img/gsd-down.jpg', 'German Shepherd in down position'], ['/img/gsd-pair.jpg', 'Two German Shepherd youngsters']],
    lead: 'A versatile breed valued for its trainability, suitability for different roles and potential for structured working activities.',
    tags: ['Trainable', 'Versatile', 'Structured work', 'Multiple roles'],
    muted: 'Our breeding goals, training approach and real examples of canine development.',
  },
  {
    id: 'labrador', num: '04', first: 'Working', red: 'Labrador', interest: 'Working Labrador', btn: 'Enquire About Labrador', flip: true,
    imgs: [['/img/lab-happy.jpg', 'Working Labrador', '55% center'], ['/img/lab-stand.jpg', 'Labrador standing'], ['/img/gsd-sit.jpg', 'Kennel dog sitting']],
    lead: 'A working-focused Labrador programme that highlights cooperation, motivation, retrieving ability and suitability for structured work.',
    tags: ['Cooperative', 'Motivated', 'Retrieving', 'Structured work'],
  },
];

export default function Breeding() {
  usePageMeta('Our Breeding', 'Meerut-based purposeful breeding of Belgian Malinois, Dutch Shepherd, German Shepherd and Working Labrador — focused on working ability and generational development.');
  return (
    <>
      <PageHero bg="/img/gsd-long-side.jpg" crumb="Our Breeding" eyebrow="Our Breeding"
        title="Purposeful Breeding. Proven Development. Generational Vision."
        lead="Breeding is about more than producing puppies. It is about understanding working ability, temperament, development and the long-term outcomes of breeding decisions." />

      <section className="section tight alt">
        <div className="container grid-4">
          {[['Temperament', 'Stable, confident dogs suited to their purpose.'], ['Working Ability', 'Drive, focus and trainability shown in real work.'],
            ['Development', 'Raised, trained and evaluated beyond puppy years.'], ['Progeny Outcomes', 'We follow how qualities carry into the next generation.']]
            .map(([h, p]) => <div key={h} className="card reveal"><h3>{h}</h3><p>{p}</p></div>)}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container">
          {BREEDS.map(b => (
            <div key={b.id} className={'breed-block reveal' + (b.flip ? ' flip' : '')} id={b.id}>
              <div className="bb-media">
                {b.imgs.map(([src, alt, pos], i) => (
                  <img key={src + i} className={i === 0 ? 'tall' : 'sq'} src={src} alt={alt} style={pos ? { objectPosition: pos } : undefined} />
                ))}
              </div>
              <div>
                <div className="bb-num">{b.num}</div>
                <h2>{b.first} <span className="red">{b.red}</span></h2>
                <p className="lead">{b.lead}</p>
                <div className="tags">{b.tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
                {b.note && <div className="note" style={{ marginBottom: 20 }}>{b.note}</div>}
                {b.muted && <p className="muted">{b.muted}</p>}
                <Link to={`/contact?interest=${encodeURIComponent(b.interest)}`} className="btn btn-red">{b.btn}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <Story img="/img/lab-stand.jpg" alt="Working Labrador at Zed Plus KENNEL" chip="Featured Story — Mack"
            title={<>Ten Years Old. Still Active. <span className="red">A Legacy Beyond Himself.</span></>}>
            <p className="muted">In 2026, Mack is 10 years old. According to our experience, he remains fit and high-energy.</p>
            <p className="muted">His progeny are reported to be working in various defence-service roles and living with pet parents as companions.</p>
            <p>Mack's story represents our long-term vision: evaluating dogs beyond their puppy years and observing how their qualities and progeny develop over time.</p>
          </Story>
        </div>
      </section>

      <CtaBand title="Puppy Availability & Planned Litters" text="Share your purpose and experience — we will guide you to the right breed and litter.">
        <Link to="/contact" className="btn btn-white">Puppy Enquiry</Link>
        <WaLink className="btn btn-ghost-white">WhatsApp</WaLink>
      </CtaBand>
    </>
  );
}
