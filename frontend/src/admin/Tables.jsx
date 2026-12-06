import { Link } from 'react-router-dom';
import { fmtDate, inr } from '../lib/utils';
import { useAdmin } from './AdminContext';

export function CourseTable({ list, onChange }) {
  const { adminApi, toast } = useAdmin();
  if (!list.length) return <div className="empty">No courses yet. <Link to="/admin/courses/new" className="red">Add your first course</Link>.</div>;

  async function del(c) {
    if (!confirm(`Delete "${c.title}"? This cannot be undone. Students who bought it will lose access.`)) return;
    try { await adminApi('/api/admin/courses/' + c.id, { method: 'DELETE' }); toast('Course deleted'); onChange(); }
    catch (e) { toast(e.message, true); }
  }

  return (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Course</th><th>Category</th><th>Lessons</th><th>Price</th><th>Sales</th><th>Status</th><th /></tr></thead>
      <tbody>
        {list.map(c => (
          <tr key={c.id}>
            <td><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><img className="thumb" src={c.thumbnail} alt="" /><span className="ttl">{c.title}</span></div></td>
            <td>{c.category}</td><td>{c.lessons.length}</td><td>{Number(c.price) ? inr(c.price) : 'Free'}</td><td>{c.sales}</td>
            <td><span className={'status ' + (c.published ? 'on' : 'off')}>{c.published ? 'Published' : 'Draft'}</span></td>
            <td><div className="row-actions">
              <a className="mini" href={`/courses/${encodeURIComponent(c.slug)}`} target="_blank" rel="noopener">View</a>
              <Link className="mini" to={`/admin/courses/${c.id}/edit`}>Edit</Link>
              <button className="mini danger" onClick={() => del(c)}>Delete</button>
            </div></td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}

export function SalesTable({ list }) {
  if (!list.length) return <div className="empty">No sales yet.</div>;
  return (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Amount</th><th>Payment</th></tr></thead>
      <tbody>
        {list.map(p => (
          <tr key={p.id}>
            <td>{fmtDate(p.createdAt)}</td>
            <td><b>{p.userName || ''}</b><br /><small className="muted">{p.userEmail || ''}</small></td>
            <td>{p.courseTitle}</td><td>{inr(p.amount)}</td>
            <td>{p.method === 'demo' ? <span className="status off">Demo</span>
              : p.method === 'free' ? <span className="status off">Free</span>
                : <><span className="status on">Paid</span><br /><small className="muted">{p.paymentId || ''}</small></>}</td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}
