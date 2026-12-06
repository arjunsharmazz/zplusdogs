import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/hooks';
import { useSite } from '../context/SiteContext';
import CourseCard, { Skeletons } from '../components/CourseCard';

export default function MyCourses() {
  usePageMeta('My Courses');
  const { me, meLoaded, setMe } = useSite();
  const navigate = useNavigate();
  const [list, setList] = useState(null);

  useEffect(() => {
    if (!meLoaded) return;
    if (!me) { navigate('/login?next=/my-courses', { replace: true }); return; }
    api('/api/my/courses').then(setList).catch(() => setList([]));
  }, [me, meLoaded, navigate]);

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    setMe(null);
    navigate('/');
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div><div className="eyebrow">My Learning</div><h2>Welcome, <span className="red">{me ? me.name.split(' ')[0] : '…'}</span></h2></div>
          <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
        </div>
        <div className="grid-3">
          {list === null ? <Skeletons n={1} /> : list.length ? list.map(c => <CourseCard key={c.id} c={c} />) : (
            <div className="empty" style={{ gridColumn: '1/-1' }}>
              <h3>No courses yet</h3>
              <p>Browse our courses — buy once and watch every video, anytime.</p>
              <Link to="/courses" className="btn btn-red">Browse Courses</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
