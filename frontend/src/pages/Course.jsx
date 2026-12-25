import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { inr, ytThumb } from '../lib/utils';
import { useSite } from '../context/SiteContext';
import { VideoCard, VideoEmbed } from '../components/Video';
import { Check, Globe, Level, Lock, Play, Users, Video } from '../components/Icons';

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = res;
    s.onerror = () => rej(new Error('Could not load payment window.'));
    document.head.appendChild(s);
  });
}

function Player({ course, lesson, autoplay, onBuy }) {
  if (lesson.locked) {
    return (
      <div className="locked-screen" style={{ backgroundImage: `url('${course.thumbnail}')` }}>
        <div>
          <div className="lock-ic"><Lock /></div>
          <h3 style={{ color: '#fff', fontSize: '1.8rem', textTransform: 'uppercase' }}>This lesson is locked</h3>
          <p style={{ color: '#ccc', maxWidth: 380, margin: '0 auto 18px' }}>Buy the course to unlock all {course.lessonCount} lessons.</p>
          <button className="btn btn-red" onClick={onBuy}>Unlock for {inr(course.price)}</button>
        </div>
      </div>
    );
  }
  if (!lesson.videoUrl) {
    return <div className="locked-screen"><div><p style={{ color: '#ccc' }}>Video coming soon.</p></div></div>;
  }
  if (lesson.playMode === 'youtube') {
    return (
      <a className="yt-out" href={lesson.videoUrl} target="_blank" rel="noopener"
        style={{ backgroundImage: `url('${ytThumb(lesson.videoUrl) || course.thumbnail}')` }}>
        <span className="yt-btn"><Play /> Watch on YouTube</span><small>Opens in a new tab</small>
      </a>
    );
  }
  if (autoplay) return <VideoEmbed url={lesson.videoUrl} autoplay />;
  return <VideoCard key={lesson.id} url={lesson.videoUrl} poster={course.thumbnail} className="video-card"
    style={{ position: 'absolute', inset: 0, border: 0, borderRadius: 0 }} />;
}

export default function Course() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshMe } = useSite();
  const [course, setCourse] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [buying, setBuying] = useState(false);
  const [demoOrder, setDemoOrder] = useState(null);
  const playerRef = useRef(null);

  usePageMeta(course?.title || 'Course', 'Dog training video course by Zed Plus KENNEL. Pay once, unlock every video.');

  const load = useCallback(() => api('/api/courses/' + encodeURIComponent(slug)).then(setCourse), [slug]);

  useEffect(() => {
    setCourse(null); setNotFound(false); setCurrent(0); setAutoplay(false);
    load().catch(() => setNotFound(true));
  }, [load]);

  function play(i) {
    setCurrent(i); setAutoplay(true);
    if (window.innerWidth < 1080) playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function unlocked() {
    await load(); setAutoplay(false); setBuying(false);
  }

  async function buy() {
    const me = await refreshMe();
    if (!me) { navigate('/login?next=' + encodeURIComponent(location.pathname)); return; }
    setBuying(true);
    try {
      const r = await api('/api/checkout/course/' + course.id, { method: 'POST' });
      if (r.owned) return unlocked();
      if (r.demo) { setDemoOrder(r); return; }
      await loadRazorpay();
      let failed = ''; // last failed attempt; Razorpay lets the student retry inside its own window
      const rzp = new window.Razorpay({
        key: r.keyId, order_id: r.orderId, amount: r.amount, currency: r.currency,
        name: 'Zed Plus KENNEL', description: r.title, image: window.location.origin + '/img/logo.svg', prefill: r.prefill,
        theme: { color: '#E10A0F' },
        handler: async resp => {
          try { await api('/api/checkout/verify', { method: 'POST', body: resp }); }
          catch (e) {
            alert(`${e.message}\n\nIf money was deducted, please contact us with this Payment ID: ${resp.razorpay_payment_id}`);
            setBuying(false);
            return;
          }
          unlocked().catch(() => window.location.reload());
        },
        modal: { ondismiss: () => { setBuying(false); if (failed) alert('Payment failed: ' + failed); } },
      });
      rzp.on('payment.failed', r => { failed = r.error?.description || 'Please try again.'; });
      rzp.open();
    } catch (e) { alert(e.message); setBuying(false); }
  }

  async function confirmDemo() {
    try {
      await api('/api/checkout/demo-complete', { method: 'POST', body: { orderId: demoOrder.orderId } });
      setDemoOrder(null); unlocked();
    } catch (e) { alert(e.message); }
  }

  if (notFound) {
    return (
      <>
        <section className="course-hero"><div className="bg" /><div className="container">
          <div className="crumbs"><Link to="/">Home</Link> / <Link to="/courses">Courses</Link></div>
          <h1>Course not found</h1>
        </div></section>
        <div className="container"><div className="course-layout">
          <div className="empty" style={{ gridColumn: '1/-1' }}>Course not found. <Link className="red" to="/courses">See all courses</Link></div>
        </div></div>
      </>
    );
  }

  if (!course) {
    return (
      <section className="course-hero"><div className="bg" /><div className="container">
        <div className="crumbs"><Link to="/">Home</Link> / <Link to="/courses">Courses</Link> / …</div>
        <h1>Loading…</h1>
      </div></section>
    );
  }

  const lesson = course.lessons[current] || course.lessons[0];
  const save = course.mrp > course.price ? Math.round((1 - course.price / course.mrp) * 100) : 0;

  return (
    <>
      <section className="course-hero">
        <div className="bg" style={{ backgroundImage: `url('${course.thumbnail}')` }} />
        <div className="container">
          <div className="crumbs"><Link to="/">Home</Link> / <Link to="/courses">Courses</Link> / <span>{course.title}</span></div>
          <span className="chip" style={{ background: 'var(--red)', color: '#fff', marginBottom: 14 }}>{course.category}</span>
          <h1>{course.title}</h1>
          <p className="sub">{course.subtitle || ''}</p>
          <div className="tag-row">{(course.tags || []).map(t => <span key={t}>#{t}</span>)}</div>
          <div className="course-meta">
            <span><Video />{course.lessonCount} Lessons</span>
            <span><Level />{course.level}</span>
            <span><Globe />{course.language || ''}</span>
            <span><Users />By {course.instructor || 'Arun Kumar'}</span>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="course-layout">
          <div>
            <div className="player" ref={playerRef}>
              {lesson ? <Player course={course} lesson={lesson} autoplay={autoplay} onBuy={buy} />
                : <div className="locked-screen"><div><p style={{ color: '#ccc' }}>Lessons coming soon.</p></div></div>}
            </div>
            {lesson && (
              <div className="now-playing">
                <span className="chip">Lesson {current + 1}{lesson.free && !course.owned ? ' · Free Preview' : ''}</span>
                <h2 style={{ marginTop: 10 }}>{lesson.title}</h2>
                <p className="muted">{lesson.summary || ''}</p>
              </div>
            )}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ textTransform: 'uppercase' }}>What You'll Learn</h3>
              <ul className="checklist cols" style={{ margin: '14px 0 0' }}>
                {(course.outcomes?.length ? course.outcomes : ['Practical, step-by-step lessons']).map(o => <li key={o}>{o}</li>)}
              </ul>
            </div>
            <div className="card">
              <h3 style={{ textTransform: 'uppercase' }}>About This Course</h3>
              <div className="desc-box">{course.description || ''}</div>
              <div className="instructor" style={{ margin: '22px 0 0' }}>
                <img src="/img/arun-kumar.webp" alt="Arun Kumar" style={{ width: 52, height: 52, objectPosition: 'center top' }} />
                <div><b>{course.instructor || 'Arun Kumar'}</b><br /><small className="muted">Dog Training Coach · Breeder · PSA-Certified Decoy</small></div>
              </div>
            </div>
          </div>

          <aside className="sticky-side">
            <div className="buy-card">
              {course.owned ? (
                <>
                  <span className="chip" style={{ background: '#1f8a4c', color: '#fff' }}>You own this course</span>
                  <h3 style={{ margin: '14px 0 6px' }}>All lessons unlocked</h3>
                  <p className="muted" style={{ fontSize: '.9rem', margin: 0 }}>Pick any lesson from the list below.</p>
                </>
              ) : (
                <>
                  <div className="price">
                    {Number(course.price) ? inr(course.price) : 'Free'}
                    {course.mrp > course.price && <s>{inr(course.mrp)}</s>}
                    {save > 0 && <span className="save">{save}% OFF</span>}
                  </div>
                  <button className="btn btn-red btn-block" style={{ marginTop: 18 }} onClick={buy} disabled={buying}>
                    {Number(course.price) ? 'Buy Now & Unlock All' : 'Enroll Free'}
                  </button>
                  <ul>
                    {course.lessons.some(l => l.free)
                      ? <li><Play />Free preview lesson included</li>
                      : <li><Lock />All videos unlock right after payment</li>}
                    <li><Video />{course.lessonCount} video lessons</li>
                    <li><Check />Watch anytime, on any device</li>
                    <li><Lock />Secure payment by Razorpay (UPI, cards, net-banking)</li>
                  </ul>
                </>
              )}
            </div>
            <div className="curriculum">
              <div className="c-head"><h3>Course Content</h3><small className="muted">{course.lessons.length} lessons</small></div>
              <div>
                {course.lessons.map((l, i) => (
                  <button key={l.id || i} className={'lesson' + (i === current ? ' active' : '')} onClick={() => play(i)}>
                    <span className="n">{i + 1}</span>
                    <span className="t"><b>{l.title}</b><small>{l.duration || ''}</small></span>
                    <span className="st">{l.free && !course.owned && <span className="free-tag">FREE</span>}{l.locked ? <Lock /> : <Play />}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* payment modal (demo mode) */}
      <div className={'modal' + (demoOrder ? ' open' : '')} role="dialog" aria-modal="true" aria-labelledby="payTitle">
        <div className="modal-box">
          <h3 id="payTitle" style={{ textTransform: 'uppercase', fontSize: '1.8rem' }}>Complete Purchase</h3>
          <div className="demo-flag"><b>Demo mode:</b> Razorpay keys are not added yet, so no real payment is taken. Add your keys in Admin → Settings (or the backend <code>.env</code> file) to accept real payments.</div>
          {demoOrder && <p className="muted">{demoOrder.title} — {inr(demoOrder.amount)}</p>}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button className="btn btn-red" style={{ flex: 1 }} onClick={confirmDemo}>Simulate Payment</button>
            <button className="btn btn-outline" onClick={() => { setDemoOrder(null); setBuying(false); }}>Cancel</button>
          </div>
        </div>
      </div>
    </>
  );
}
