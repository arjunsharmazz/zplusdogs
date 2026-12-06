// Admin: clients list + add/edit client
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { initials } from '../lib/utils';
import { useAdmin, useAdminData, ViewState } from './AdminContext';
import ImageDrop from './ImageDrop';

export function ClientsView() {
  const { adminApi, toast } = useAdmin();
  const { data, error, reload } = useAdminData(() => adminApi('/api/admin/clients'), [adminApi]);
  if (!data) return <ViewState error={error} />;

  async function del(c) {
    if (!confirm(`Remove "${c.name}" from the clients list?`)) return;
    try { await adminApi('/api/admin/clients/' + c.id, { method: 'DELETE' }); toast('Client removed'); reload(); }
    catch (e) { toast(e.message, true); }
  }

  return (
    <div className="panel">
      <div className="panel-head"><h2>Clients ({data.length})</h2><Link to="/admin/clients/new" className="btn btn-red btn-sm">+ Add Client</Link></div>
      <p className="hint" style={{ margin: '-6px 0 16px' }}>These appear on the public <a className="red" href="/clients" target="_blank" rel="noopener">Clients page</a>. Please add only real clients, with their permission, and use photos you have the right to use.</p>
      {data.length ? (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Client</th><th>Breed / Service</th><th>Order</th><th>Status</th><th /></tr></thead>
          <tbody>{data.map(c => (
            <tr key={c.id}>
              <td><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {c.photo ? <img className="avatar" src={c.photo} alt="" /> : <span className="avatar">{initials(c.name)}</span>}
                <span><b className="ttl">{c.name}</b><br /><small className="muted">{c.designation}</small></span>
              </div></td>
              <td>{[c.breed, c.service].filter(Boolean).join(' · ') || <span className="muted">—</span>}</td>
              <td>{c.order === 999 ? '—' : c.order}</td>
              <td><span className={'status ' + (c.published ? 'on' : 'off')}>{c.published ? 'Visible' : 'Hidden'}</span>{c.featured && <> <span className="chip">Featured</span></>}</td>
              <td><div className="row-actions">
                <Link className="mini" to={`/admin/clients/${c.id}`}>Edit</Link>
                <button className="mini danger" onClick={() => del(c)}>Delete</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <div className="empty">No clients yet. <Link to="/admin/clients/new" className="red">Add your first client</Link>.</div>}
    </div>
  );
}

const NEW_CLIENT = { name: '', designation: '', breed: '', service: '', testimonial: '', order: 999, featured: false, published: true, photo: '' };

function ClientForm({ initial, id }) {
  const { adminApi, toast } = useAdmin();
  const navigate = useNavigate();
  const [c, setC] = useState({ ...initial, order: initial.order === 999 ? '' : initial.order });
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = k => e => setC(s => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    ['name', 'designation', 'breed', 'service', 'testimonial'].forEach(k => fd.set(k, c[k] || ''));
    fd.set('order', c.order ?? '');
    fd.set('featured', c.featured ? 'true' : 'false');
    fd.set('published', c.published ? 'true' : 'false');
    fd.set('removePhoto', removePhoto ? 'true' : 'false');
    if (photo) fd.set('photo', photo);
    try {
      await adminApi('/api/admin/clients' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'Client updated' : 'Client added');
      navigate('/admin/clients');
    } catch (err) { toast(err.message, true); setSaving(false); }
  }

  return (
    <form className="editor" onSubmit={submit}>
      <div className="panel">
        <h2>{id ? 'Edit Client' : 'Add Client'}</h2>
        <div className="form-grid">
          <div className="field full"><label>Name *</label><input required value={c.name} onChange={set('name')} placeholder="e.g. Virender Sehwag" /></div>
          <div className="field full"><label>Designation / who they are</label><input value={c.designation} onChange={set('designation')} placeholder="e.g. Former Indian international cricketer" /></div>
          <div className="field"><label>Dog breed (optional)</label><input value={c.breed} onChange={set('breed')} placeholder="e.g. German Shepherd" /></div>
          <div className="field"><label>Service taken (optional)</label><input value={c.service} onChange={set('service')} placeholder="e.g. Puppy, Training, Protection dog" /></div>
          <div className="field full"><label>Testimonial / what they said (optional)</label><textarea style={{ minHeight: 120 }} value={c.testimonial} onChange={set('testimonial')} placeholder="Only add words the client actually said or approved." /></div>
          <div className="field"><label>Display order (1 = first)</label><input type="number" min="0" value={c.order} onChange={set('order')} /></div>
          <div className="field checks">
            <label className="check"><input type="checkbox" checked={c.featured} onChange={set('featured')} /> Featured (show on home page)</label>
            <label className="check"><input type="checkbox" checked={c.published} onChange={set('published')} /> Visible on website</label>
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 22, alignContent: 'start' }}>
        <div className="panel">
          <h2>Photo</h2>
          <ImageDrop square current={removePhoto ? '' : c.photo} onFile={f => { setPhoto(f); setRemovePhoto(false); }} hint="Square photo looks best · max 6 MB" />
          {c.photo && <label className="check" style={{ marginTop: 12 }}><input type="checkbox" checked={removePhoto} onChange={e => setRemovePhoto(e.target.checked)} /> Remove current photo</label>}
        </div>
        <div className="panel" style={{ display: 'grid', gap: 10 }}>
          <button className="btn btn-red btn-block" disabled={saving}>{id ? 'Save Changes' : 'Add Client'}</button>
          <Link to="/admin/clients" className="btn btn-outline btn-block">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

export function ClientEditor() {
  const { id: rawId } = useParams();
  const id = rawId === 'new' ? null : rawId;
  const { adminApi } = useAdmin();
  const { data, error } = useAdminData(async () => {
    if (!id) return NEW_CLIENT;
    const c = (await adminApi('/api/admin/clients')).find(x => x.id === id);
    if (!c) throw new Error('Client not found');
    return c;
  }, [id, adminApi]);
  if (!data) return <ViewState error={error} />;
  return <ClientForm key={id || 'new'} initial={data} id={id} />;
}
