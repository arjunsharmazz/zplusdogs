import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useBodyClass, usePageMeta } from '../lib/hooks';
import { initials } from '../lib/utils';
import CourseCard, { Skeletons } from '../components/CourseCard';
import { PhoneLink, WaLink } from '../components/Layout';
import { CtaBand, SectionTitle, Steps, Story, YT_VIDEOS } from '../components/Sections';
import { VideoCard } from '../components/Video';
import { Arrow, Book, Paw, Phone, ShieldCheck, Target, Video, WaBubble } from '../components/Icons';

const fallback = src => e => { e.currentTarget.onerror = null; e.currentTarget.src = src; };

const SERVICES = [
  { to: '/breeding', img: '/img/gsd-pair.jpg', Icon: Paw, title: 'Get a Puppy', text: 'Working-line Malinois, Dutch Shepherd, GSD & Labrador.', cta: 'Our Breeding →' },
  { to: '/training', img: '/img/training-heel.jpg', Icon: Target, title: 'Train Your Dog', text: 'Puppy foundation, obedience and working-dog training.', cta: 'Dog Training →' },
  { to: '/courses', img: '/img/decoy-2.jpg', Icon: Book, title: 'Online Courses', text: 'Video lessons — unlock all with one payment.', cta: 'View Courses →' },
  { to: '/training#working', img: '/img/decoy-1.jpg', Icon: ShieldCheck, title: 'Working Dogs', text: 'Decoy-to-handler and farm-security requirements.', cta: 'Learn More →' },
];

const BREEDS = [
  ['malinois', '01', '/img/decoy-1.jpg', 'Belgian Malinois in bite work training', 'Belgian Malinois', 'Athletic, versatile, highly responsive.'],
  ['dutch', '02', '/img/dutch-sit.jpg', 'Dutch Shepherd sitting', 'Dutch Shepherd', 'Tracking, obedience, structured work.'],
  ['gsd', '03', '/img/gsd-long-front.jpg', 'Long coat German Shepherd', 'German Shepherd', 'Trainable, versatile, dependable.'],
  ['labrador', '04', '/img/lab-stand.jpg', 'Working Labrador standing', 'Working Labrador', 'Cooperation, motivation, retrieving.'],
];

export default function Home() {
  usePageMeta(null);
  useBodyClass('home has-mbar');
  const [courses, setCourses] = useState(null);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    api('/api/courses').then(setCourses).catch(() => setCourses([]));
    api('/api/clients').then(list => setClients(list.filter(c => c.featured).slice(0, 6))).catch(() => {});
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="hx">
        <div className="hx-bg"><img src="/img/malinois-portrait.jpg" onError={fallback('/img/gsd-face.jpg')} alt="Working dog at Zed Plus KENNEL" /></div>
        <div className="container hx-grid">
          <div className="hx-copy">
            <div className="hx-brand"><img src="/img/logo.png" alt="Zed Plus Working Dog logo" /><div><b>Zed Plus KENNEL</b><span>Meerut, Uttar Pradesh · Since 2014</span></div></div>
            <h1>Dog Breeding, <span className="red">Training</span> &amp; Courses</h1>
            <p className="lead">Working-breed puppies, dog training and video courses — guided personally by founder <b>Arun Kumar</b>.</p>
            <div className="hx-pills"><span>Belgian Malinois</span><span>Dutch Shepherd</span><span>German Shepherd</span><span>Working Labrador</span></div>
            <div className="hero-actions">
              <Link to="/contact" className="btn btn-red">Send Enquiry <Arrow /></Link>
              <Link to="/courses" className="btn btn-ghost-white">Explore Courses</Link>
            </div>
          </div>
          <div className="hx-photo">
            <img src="/img/malinois-portrait.jpg" onError={fallback('/img/gsd-face.jpg')} alt="Working dog at Zed Plus KENNEL" />
            <div className="float-badge fb-1"><span className="ic"><Paw /></span><div><b>Since 2014</b>Canine development</div></div>
            <div className="float-badge fb-2"><span className="ic"><ShieldCheck /></span><div><b>PSA-Certified</b>Decoy</div></div>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="section tight">
        <div className="container">
          <SectionTitle eyebrow="What We Do" style={{ marginBottom: 26 }}>How Can We <span className="red">Help You?</span></SectionTitle>
          <div className="svc-grid">
            {SERVICES.map(({ to, img, Icon, title, text, cta }) => (
              <Link key={title} className="svc reveal" to={to}>
                <img src={img} alt="" loading="lazy" />
                <div><span className="svc-ic"><Icon /></span><h3>{title}</h3><p>{text}</p><b>{cta}</b></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="section alt">
        <div className="container founder">
          <div className="founder-photo reveal">
            <img src="/img/arun-with-dog.jpg" onError={fallback('/img/arun-kumar.webp')} alt="Arun Kumar, founder of Zed Plus KENNEL, with a German Shepherd" />
            <div className="founder-tag"><b>Arun Kumar</b><span>Founder · Zed Plus KENNEL</span></div>
          </div>
          <div className="reveal">
            <div className="eyebrow">Meet the Founder</div>
            <h2>Arun Kumar — <span className="red">Breeder, Trainer, Decoy</span></h2>
            <p className="lead">Since 2014, Arun Kumar has been working across dog breeding, training and practical canine development — for pet parents and for professional working-dog requirements.</p>
            <ul className="checklist cols">
              <li>Purposeful working-breed breeding</li><li>Puppy &amp; pet-parent guidance</li><li>Working-dog development</li>
              <li>Decoy-to-handler training</li><li>Trainer education</li><li>PSA-certified decoy</li>
            </ul>
            <div className="hero-actions" style={{ margin: 0 }}>
              <Link to="/about" className="btn btn-red">About Arun Kumar</Link>
              <PhoneLink className="btn btn-outline">Call Now</PhoneLink>
            </div>
          </div>
        </div>
      </section>

      {/* CLIENTS STRIP */}
      {clients.length > 0 && (
        <section className="section tight">
          <div className="container">
            <div className="section-head">
              <div><div className="eyebrow">Trusted By</div><h2>Our <span className="red">Clients</span></h2></div>
              <Link to="/clients" className="btn btn-outline">View All Clients</Link>
            </div>
            <div className="client-strip">
              {clients.map(c => (
                <Link key={c.id} className="cs-item" to="/clients">
                  {c.photo ? <img src={c.photo} alt="" /> : <span>{initials(c.name)}</span>}
                  <div><b>{c.name}</b><small>{c.designation || ''}</small></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* COURSES */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <div><div className="eyebrow">Popular Courses</div><h2>Learn Dog Training <span className="red">With Zed Plus</span></h2></div>
            <Link to="/courses" className="btn btn-outline">View All Courses</Link>
          </div>
          <div className="grid-3">
            {courses === null ? <Skeletons /> : courses.length
              ? courses.slice(0, 3).map(c => <CourseCard key={c.id} c={c} />)
              : <div className="empty" style={{ gridColumn: '1/-1' }}>New courses are coming soon.</div>}
          </div>
        </div>
      </section>

      {/* BREEDS */}
      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Our Breeding" lead="We present our breeds through their speciality, training, working ability and real examples of their progeny's development.">
            Four Working Breeds. <span className="red">One Vision.</span>
          </SectionTitle>
          <div className="grid-4">
            {BREEDS.map(([id, num, img, alt, title, text]) => (
              <Link key={id} className="breed-card reveal" to={`/breeding#${id}`}>
                <span className="num">{num}</span><img src={img} alt={alt} loading="lazy" />
                <div className="bc-body"><h3>{title}</h3><p>{text}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="numbers">
        <div className="container">
          <div><b>2014</b><span>Established</span></div>
          <div><b>4<em>+</em></b><span>Working breeds</span></div>
          <div><b>10<em>+</em></b><span>Years of experience</span></div>
          <div><b>PSA</b><span>Certified decoy</span></div>
        </div>
      </section>

      {/* FEATURED STORIES */}
      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Featured Stories">A Legacy <span className="red">Beyond Genetics</span></SectionTitle>
          <Story img="/img/lab-happy.jpg" alt="Working Labrador at Zed Plus KENNEL" chip="Working Labrador"
            title={<>Mack — Ten Years Old. Still Active. <span className="red">A Legacy Beyond Himself.</span></>}>
            <p className="muted">In 2026, Mack is 10 years old. According to our experience, he remains fit and high-energy. His progeny are reported to be working in various defence-service roles and living with pet parents as companions.</p>
            <Link to="/breeding#labrador" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>Read Mack's Story</Link>
          </Story>
          <Story flip img="/img/decoy-2.jpg" alt="Belgian Malinois training at Zed Plus KENNEL" chip="Belgian Malinois"
            title={<>Zed — Working Ability <span className="red">&amp; Development.</span></>}>
            <p className="muted">Zed's story follows his working ability, training journey and development — and the working roles of his progeny.</p>
            <Link to="/breeding#malinois" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>See Zed's Journey</Link>
          </Story>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="section alt">
        <div className="container">
          <SectionTitle eyebrow="Our Training Philosophy">We Develop <span className="red">Both Ends of the Leash</span></SectionTitle>
          <Steps items={[
            ['Understand the Dog', 'Observe behaviour, motivation and environment first.'],
            ['Clear Communication', 'Help the dog understand what is expected.'],
            ['Build the Foundation', 'Reliable skills before increasing difficulty.'],
            ['Train the Handler', 'Consistent, confident communication.'],
            ['Apply in Real Life', 'From controlled practice to everyday life.'],
          ]} />
        </div>
      </section>

      {/* VIDEOS */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><div className="eyebrow">Watch Us Train</div><h2>From Our <span className="red">YouTube Channel</span></h2></div>
            <Link to="/courses" className="btn btn-red">Unlock Full Courses</Link>
          </div>
          <div className="grid-3">{YT_VIDEOS.map(v => <VideoCard key={v} url={v} />)}</div>
        </div>
      </section>

      <CtaBand title="Looking for a Working-Breed Puppy or Training?" text="Tell us about your requirements — we would like to understand your goals.">
        <Link to="/contact" className="btn btn-white">Send Enquiry</Link>
        <WaLink className="btn btn-ghost-white">WhatsApp Us</WaLink>
      </CtaBand>

      {/* phone: quick action bar */}
      <nav className="m-bar" aria-label="Quick contact">
        <PhoneLink><Phone />Call</PhoneLink>
        <WaLink className="wa"><WaBubble />WhatsApp</WaLink>
        <Link to="/courses"><Video />Courses</Link>
        <Link to="/contact" className="go">Enquire</Link>
      </nav>
    </>
  );
}
