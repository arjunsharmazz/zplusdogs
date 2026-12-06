import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/hooks';
import { CtaBand, PageHero, SectionTitle, Steps, YT_VIDEOS } from '../components/Sections';
import { VideoCard } from '../components/Video';

const PROGRAMS = [
  {
    id: 'puppy', img: '/img/gsd-pair.jpg', alt: 'German Shepherd puppies', chip: 'A · Puppies', title: 'Puppy & Pet Parent Training',
    items: ['Puppy socialization and environmental exposure', 'Recall, sit, down, place and heel foundations', 'Crate training and house manners',
      'Leash pulling and everyday behaviour challenges', 'Motivation, rewards and communication', 'Practical guidance for consistent home routines'],
  },
  {
    id: 'working', img: '/img/dutch-sit.jpg', alt: 'Working dog focused', pos: 'center 30%', chip: 'B · Working Dogs', title: 'Advanced & Working-Dog Training',
    items: ['Engagement and obedience foundations', 'Controlled drive development', 'Tracking and scent-work foundations',
      'Environmental confidence and focus', 'Task-specific preparation for suitable dogs', 'Handler communication and control'],
  },
  {
    id: 'decoy', img: '/img/decoy-1.jpg', alt: 'Decoy work with Malinois', pos: 'center 25%', chip: 'C · Decoy & Handler', title: 'Decoy-to-Handler Development',
    items: ['Understanding decoy and handler responsibilities', 'Reading canine body language and behaviour', 'Timing, engagement and communication',
      'Structured practical training sessions', 'Control, safety and teamwork', 'Consistency across training environments'],
  },
  {
    id: 'trainer', img: '/img/training-heel.jpg', alt: 'Trainer teaching heel', pos: 'center 35%', chip: 'D · Trainers', title: 'Dog Trainer Education',
    items: ['Marker training and reward timing', 'Motivation and reward systems', 'Lure training and foundational learning',
      'Reinforcement and punishment concepts', 'Equipment selection and correct use', 'Session planning, observation & case-based learning'],
  },
];

export default function Training() {
  usePageMeta('Dog Training & Working Dog Development', 'Explore puppy foundations, pet-parent education, working-dog development and handler learning at Zed Plus KENNEL.');
  return (
    <>
      <PageHero bg="/img/training-heel.jpg" bgPosition="center 30%" crumb="Dog Training" eyebrow="Dog Training & Canine Development"
        title="Better Dogs. Better Handlers. Better Understanding."
        lead="Effective dog training begins with understanding the dog. Our approach is practical and purpose-driven — at Zed Plus, we develop both ends of the leash.">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
          <Link to="/contact?interest=Dog%20Training" className="btn btn-red">Book Training</Link>
          <Link to="/courses" className="btn btn-ghost-white">Online Courses</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Programmes" lead="We focus not only on what a dog learns, but also on how the handler communicates, how training is structured and how learning continues in everyday life.">
            Training <span className="red">Programmes</span>
          </SectionTitle>
          <div className="grid-2" style={{ alignItems: 'stretch', gap: 26 }}>
            {PROGRAMS.map(p => (
              <div key={p.id} className="program reveal" id={p.id}>
                <div className="p-img"><img src={p.img} alt={p.alt} loading="lazy" style={p.pos ? { objectPosition: p.pos } : undefined} /></div>
                <div className="p-body">
                  <span className="chip">{p.chip}</span>
                  <h3>{p.title}</h3>
                  <ul>{p.items.map(i => <li key={i}>{i}</li>)}</ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <SectionTitle eyebrow="Our Training Philosophy">Five Steps. <span className="red">One Partnership.</span></SectionTitle>
          <Steps items={[
            ['Understand the Dog', 'Observe behaviour, motivation and the environment before choosing a training approach.'],
            ['Build Clear Communication', 'Help the dog understand what is expected and which behaviours are being reinforced.'],
            ['Develop the Foundation', 'Establish useful skills and reliable routines before increasing difficulty.'],
            ['Train the Handler', 'Help people communicate consistently and understand canine behaviour.'],
            ['Apply in Real Life', 'Progress from controlled practice towards everyday environments and practical requirements.'],
          ]} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><div className="eyebrow">Training Videos</div><h2>See Our <span className="red">Training in Action</span></h2></div>
            <Link to="/courses" className="btn btn-red">Get Full Video Courses</Link>
          </div>
          <div className="grid-3">{YT_VIDEOS.map(v => <VideoCard key={v} url={v} />)}</div>
        </div>
      </section>

      <CtaBand title="Start Training With Zed Plus" text="One-to-one sessions, working-dog programmes or online courses — tell us your goal.">
        <Link to="/contact?interest=Dog%20Training" className="btn btn-white">Book a Session</Link>
        <Link to="/courses" className="btn btn-ghost-white">Browse Courses</Link>
      </CtaBand>
    </>
  );
}
