// Admin list views: dashboard, courses, sales, students, enquiries
import { Link } from 'react-router-dom';
import { fmtDate, inr } from '../lib/utils';
import { useAdmin, useAdminData, ViewState } from './AdminContext';
import { CourseTable, SalesTable } from './Tables';

export function DashboardView() {
  const { adminApi } = useAdmin();
  const { data, error, reload } = useAdminData(() => Promise.all([
    adminApi('/api/admin/stats'), adminApi('/api/admin/sales'), adminApi('/api/admin/courses'),
  ]), [adminApi]);
  if (!data) return <ViewState error={error} />;
  const [s, sales, courses] = data;
  return (
    <>
      <div className="stats">
        <div className="stat red"><small>Revenue</small><b>{inr(s.revenue)}</b></div>
        <div className="stat"><small>Courses sold</small><b>{s.sales}</b></div>
        <div className="stat"><small>Students</small><b>{s.students}</b></div>
        <div className="stat"><small>Courses (published)</small><b>{s.courses} <span style={{ fontSize: '1.2rem', color: 'var(--muted)' }}>({s.published})</span></b></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h2>Your Courses</h2><Link to="/admin/courses/new" className="btn btn-red btn-sm">+ Add Course</Link></div>
        <CourseTable list={courses} onChange={reload} />
      </div>
      <div className="panel">
        <div className="panel-head"><h2>Recent Sales</h2><Link to="/admin/sales" className="mini">View all</Link></div>
        <SalesTable list={sales.slice(0, 6)} />
      </div>
    </>
  );
}

export function CoursesView() {
  const { adminApi } = useAdmin();
  const { data, error, reload } = useAdminData(() => adminApi('/api/admin/courses'), [adminApi]);
  if (!data) return <ViewState error={error} />;
  return (
    <div className="panel">
      <div className="panel-head"><h2>All Courses ({data.length})</h2><Link to="/admin/courses/new" className="btn btn-red btn-sm">+ Add Course</Link></div>
      <CourseTable list={data} onChange={reload} />
    </div>
  );
}

export function SalesView() {
  const { adminApi } = useAdmin();
  const { data, error } = useAdminData(() => adminApi('/api/admin/sales'), [adminApi]);
  if (!data) return <ViewState error={error} />;
  return <div className="panel"><h2>All Sales ({data.length})</h2><SalesTable list={data} /></div>;
}

export function StudentsView() {
  const { adminApi } = useAdmin();
  const { data, error } = useAdminData(() => adminApi('/api/admin/students'), [adminApi]);
  if (!data) return <ViewState error={error} />;
  return (
    <div className="panel">
      <h2>Students ({data.length})</h2>
      {data.length ? (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Courses</th><th>Joined</th></tr></thead>
          <tbody>{data.map(u => (
            <tr key={u.id}><td><b>{u.name}</b></td><td>{u.email}</td><td>{u.phone}</td><td>{u.courses}</td><td>{fmtDate(u.createdAt)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <div className="empty">No students yet.</div>}
    </div>
  );
}

export function EnquiriesView() {
  const { adminApi, toast } = useAdmin();
  const { data, error, reload } = useAdminData(() => adminApi('/api/admin/enquiries'), [adminApi]);
  if (!data) return <ViewState error={error} />;

  async function markRead(id) {
    try { await adminApi(`/api/admin/enquiries/${id}/read`, { method: 'POST' }); reload(); }
    catch (e) { toast(e.message, true); }
  }
  const row = (k, v) => (v ? <><dt>{k}</dt><dd>{v}</dd></> : null);

  return (
    <div className="panel">
      <h2>Enquiries ({data.length})</h2>
      {data.length ? data.map(e => (
        <div key={e.id} className={'enq' + (e.read ? '' : ' unread')}>
          <div className="enq-head">
            <div><b style={{ fontSize: '1.05rem' }}>{e.name}</b> {!e.read && <span className="chip">New</span>}<br /><small className="muted">{fmtDate(e.createdAt)}</small></div>
            <div className="row-actions">
              <a className="mini" href={`https://wa.me/${String(e.phone).replace(/\D/g, '')}`} target="_blank" rel="noopener">WhatsApp</a>
              <a className="mini" href={`tel:${e.phone}`}>Call</a>
              {!e.read && <button className="mini" onClick={() => markRead(e.id)}>Mark read</button>}
            </div>
          </div>
          <dl>
            {row('Phone', e.phone)}{row('Location', e.location)}{row('Interest', e.interest)}
            {row("Dog's age", e.dogAge)}{row('Purpose / goal', e.purpose)}{row('Experience', e.experience)}
          </dl>
        </div>
      )) : <div className="empty">No enquiries yet.</div>}
    </div>
  );
}
