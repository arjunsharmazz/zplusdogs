// Zed Plus KENNEL – Admin panel
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const fmtDate = d => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
async function api(url, opts = {}) {
  const o = { credentials: 'same-origin', ...opts };
  if (o.body && !(o.body instanceof FormData)) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(o.body); }
  const r = await fetch(url, o);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.endsWith('/login')) { showLogin(); throw new Error('Session expired'); }
  if (!r.ok) throw new Error(data.error || 'Request failed');
  return data;
}
function toast(msg, err) { const t = $('toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 2600); }

document.getElementById('themeToggle').onclick = () => {
  const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('zp-theme', t); } catch { /* blocked */ }
};
$('sideToggle').onclick = () => $('side').classList.toggle('open');

// ---------- auth (login is a separate page: /admin/login) ----------
function showLogin() { location.replace('/admin/login' + (location.hash || '')); }
function setPayMode(mode) {
  const pm = $('payMode');
  pm.className = 'pay-mode ' + (mode === 'demo' ? 'demo' : 'live');
  pm.textContent = mode === 'live' ? 'Razorpay LIVE' : mode === 'test' ? 'Razorpay TEST mode' : 'Payments: Demo mode';
}
async function boot() {
  const me = await api('/api/admin/me');
  if (!me.isAdmin) return showLogin();
  $('appView').hidden = false;
  setPayMode(me.paymentMode);
  route();
}
$('logoutBtn').onclick = async () => { await api('/api/admin/logout', { method: 'POST' }); location.replace('/admin/login'); };

// ---------- router ----------
const TITLES = { dashboard: 'Dashboard', courses: 'Courses', new: 'Add New Course', edit: 'Edit Course', sales: 'Sales', students: 'Students', enquiries: 'Enquiries', clients: 'Clients', client: 'Client', settings: 'Settings & Payments' };
window.addEventListener('hashchange', route);
async function route() {
  const [view, id] = (location.hash.slice(1) || 'dashboard').split('/');
  document.querySelectorAll('.adm-side nav a').forEach(a => a.classList.toggle('active', a.dataset.view === view || (view === 'edit' && a.dataset.view === 'courses') || (view === 'client' && a.dataset.view === 'clients')));
  $('viewTitle').textContent = TITLES[view] || 'Dashboard';
  $('side').classList.remove('open');
  $('view').innerHTML = '<div class="panel muted">Loading…</div>';
  try {
    if (view === 'courses') await viewCourses();
    else if (view === 'new') await viewEditor(null);
    else if (view === 'edit') await viewEditor(id);
    else if (view === 'sales') await viewSales();
    else if (view === 'students') await viewStudents();
    else if (view === 'enquiries') await viewEnquiries();
    else if (view === 'clients') await viewClients();
    else if (view === 'client') await viewClientEditor(id === 'new' ? null : id);
    else if (view === 'settings') await viewSettings();
    else await viewDashboard();
  } catch (e) { if (e.message !== 'Session expired') $('view').innerHTML = `<div class="panel">${esc(e.message)}</div>`; }
  refreshBadge();
}
async function refreshBadge() {
  try { const s = await api('/api/admin/stats'); const b = $('enqBadge'); b.hidden = !s.unreadEnquiries; b.textContent = s.unreadEnquiries; } catch { /* ignore */ }
}

// ---------- dashboard ----------
async function viewDashboard() {
  const [s, sales, courses] = await Promise.all([api('/api/admin/stats'), api('/api/admin/sales'), api('/api/admin/courses')]);
  $('view').innerHTML = `
    <div class="stats">
      <div class="stat red"><small>Revenue</small><b>${inr(s.revenue)}</b></div>
      <div class="stat"><small>Courses sold</small><b>${s.sales}</b></div>
      <div class="stat"><small>Students</small><b>${s.students}</b></div>
      <div class="stat"><small>Courses (published)</small><b>${s.courses} <span style="font-size:1.2rem;color:var(--muted)">(${s.published})</span></b></div>
    </div>
    <div class="panel"><div class="panel-head"><h2>Your Courses</h2><a href="#new" class="btn btn-red btn-sm">+ Add Course</a></div>${courseTable(courses)}</div>
    <div class="panel"><div class="panel-head"><h2>Recent Sales</h2><a href="#sales" class="mini">View all</a></div>${salesTable(sales.slice(0, 6))}</div>`;
  bindCourseActions();
}

// ---------- courses ----------
function courseTable(list) {
  if (!list.length) return '<div class="empty">No courses yet. <a href="#new" class="red">Add your first course</a>.</div>';
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Course</th><th>Category</th><th>Lessons</th><th>Price</th><th>Sales</th><th>Status</th><th></th></tr></thead><tbody>
    ${list.map(c => `<tr>
      <td><div style="display:flex;gap:12px;align-items:center"><img class="thumb" src="${esc(c.thumbnail)}" alt=""><span class="ttl">${esc(c.title)}</span></div></td>
      <td>${esc(c.category)}</td><td>${c.lessons.length}</td><td>${Number(c.price) ? inr(c.price) : 'Free'}</td><td>${c.sales}</td>
      <td><span class="status ${c.published ? 'on' : 'off'}">${c.published ? 'Published' : 'Draft'}</span></td>
      <td><div class="row-actions"><a class="mini" href="/course?c=${encodeURIComponent(c.slug)}" target="_blank">View</a><a class="mini" href="#edit/${c.id}">Edit</a><button class="mini danger" data-del="${c.id}" data-title="${esc(c.title)}">Delete</button></div></td>
    </tr>`).join('')}</tbody></table></div>`;
}
function bindCourseActions() {
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm(`Delete "${b.dataset.title}"? This cannot be undone. Students who bought it will lose access.`)) return;
    await api('/api/admin/courses/' + b.dataset.del, { method: 'DELETE' });
    toast('Course deleted'); route();
  });
}
async function viewCourses() {
  const list = await api('/api/admin/courses');
  $('view').innerHTML = `<div class="panel"><div class="panel-head"><h2>All Courses (${list.length})</h2><a href="#new" class="btn btn-red btn-sm">+ Add Course</a></div>${courseTable(list)}</div>`;
  bindCourseActions();
}

// ---------- course editor ----------
async function viewEditor(id) {
  let c = { title: '', subtitle: '', category: 'Pet Parents', level: 'Beginner', language: 'Hindi / English', instructor: 'Arun Kumar', price: 999, mrp: 1999, description: '', published: true, tags: [], outcomes: [''], lessons: [{ title: '', duration: '', summary: '', videoUrl: '', playMode: 'embed' }], thumbnail: '' };
  if (id) { c = (await api('/api/admin/courses')).find(x => x.id === id); if (!c) throw new Error('Course not found'); }
  const cats = ['Pet Parents', 'Trainer Education', 'Working Dogs', 'Breeding', 'Free Resources'];
  if (!cats.includes(c.category)) cats.push(c.category);

  $('view').innerHTML = `
  <form id="courseForm" class="editor">
    <div>
      <div class="panel">
        <h2>Course Details</h2>
        <div class="form-grid">
          <div class="field full"><label>Course title *</label><input name="title" required value="${esc(c.title)}" placeholder="e.g. Puppy Foundation for Pet Parents"></div>
          <div class="field full"><label>Short subtitle</label><input name="subtitle" value="${esc(c.subtitle)}" placeholder="One line that sells the course"></div>
          <div class="field"><label>Category (course type)</label><select name="category">${cats.map(x => `<option ${x === c.category ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
          <div class="field"><label>Level</label><select name="level">${['Beginner', 'Intermediate', 'Advanced', 'All Levels'].map(x => `<option ${x === c.level ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div class="field"><label>Language</label><input name="language" value="${esc(c.language)}"></div>
          <div class="field"><label>Instructor</label><input name="instructor" value="${esc(c.instructor)}"></div>
          <div class="field full"><label>Tags <small class="muted">(comma separated — e.g. Puppy, Obedience, Malinois)</small></label><input name="tags" value="${esc((c.tags || []).join(', '))}" placeholder="Puppy, Obedience, Working Dogs"><div class="tag-preview" id="tagPreview"></div></div>
          <div class="field full"><label>Full description</label><textarea name="description" style="min-height:160px" placeholder="What is this course about? Who is it for?">${esc(c.description)}</textarea></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h2>What Students Will Learn</h2><button type="button" class="mini" id="addOutcome">+ Add point</button></div>
        <div id="outcomes"></div>
      </div>

      <div class="panel">
        <div class="panel-head"><h2>Lessons / Videos</h2><button type="button" class="btn btn-red btn-sm" id="addLesson">+ Add Lesson</button></div>
        <p class="hint" style="margin:-6px 0 16px">Lesson 1 is always a <b>free preview</b>. All other lessons unlock only after successful payment. Paste a YouTube (unlisted), Vimeo or .mp4 link, and choose for each video: <b>Play on website</b> (video plays inside your site) or <b>Open on YouTube</b> (button takes the student to YouTube).</p>
        <div id="lessonList"></div>
      </div>
    </div>

    <div style="position:sticky;top:20px;display:grid;gap:22px">
      <div class="panel">
        <h2>Thumbnail</h2>
        <label class="thumb-drop" id="drop">${c.thumbnail ? `<img src="${esc(c.thumbnail)}" alt="">` : ''}<span>Click or drop an image<br><small>JPG / PNG / WEBP, max 6 MB · 16:10 looks best</small></span><input type="file" name="thumbnail" accept="image/*" id="thumbInput"></label>
      </div>
      <div class="panel">
        <h2>Pricing & Publish</h2>
        <div class="form-grid">
          <div class="field"><label>Price (₹)</label><input name="price" type="number" min="0" step="1" value="${Number(c.price)}"></div>
          <div class="field"><label>MRP (₹, optional)</label><input name="mrp" type="number" min="0" step="1" value="${Number(c.mrp) || ''}"></div>
        </div>
        <p class="hint">Set price 0 for a free course.</p>
        <label class="switch" style="margin:16px 0 20px"><input type="checkbox" name="published" ${c.published ? 'checked' : ''}> Published (visible on website)</label>
        <button class="btn btn-red btn-block" type="submit" id="saveBtn">${id ? 'Save Changes' : 'Create Course'}</button>
        ${id ? `<a class="btn btn-outline btn-block" style="margin-top:10px" href="/course?c=${encodeURIComponent(c.slug)}" target="_blank">Preview Course</a>` : ''}
      </div>
    </div>
  </form>`;

  // outcomes
  let outcomes = (c.outcomes && c.outcomes.length ? c.outcomes : ['']).slice();
  const renderOutcomes = () => {
    $('outcomes').innerHTML = outcomes.map((o, i) => `<div class="outcome-row"><input value="${esc(o)}" data-o="${i}" placeholder="e.g. Recall, sit and down foundations"><button type="button" class="mini danger" data-ro="${i}">✕</button></div>`).join('');
  };
  $('outcomes').oninput = e => { if (e.target.dataset.o !== undefined) outcomes[e.target.dataset.o] = e.target.value; };
  $('outcomes').onclick = e => { const i = e.target.dataset.ro; if (i !== undefined) { outcomes.splice(i, 1); renderOutcomes(); } };
  $('addOutcome').onclick = () => { outcomes.push(''); renderOutcomes(); $('outcomes').lastElementChild.querySelector('input').focus(); };
  renderOutcomes();

  // lessons
  let lessons = c.lessons.map(l => ({ ...l }));
  const renderLessons = () => {
    $('lessonList').innerHTML = lessons.map((l, i) => `
      <div class="lesson-ed">
        <div class="lesson-ed-head"><span class="n">${i + 1}</span>${i === 0 ? '<span class="free-tag">FREE PREVIEW</span>' : '<span class="sp muted" style="font-size:.8rem">🔒 Paid</span>'}
          <button type="button" class="mini" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
          <button type="button" class="mini" data-down="${i}" ${i === lessons.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
          <button type="button" class="mini danger" data-rm="${i}">Remove</button></div>
        <div class="form-grid">
          <div class="field"><input data-l="${i}" data-k="title" value="${esc(l.title)}" placeholder="Lesson title *"></div>
          <div class="field"><input data-l="${i}" data-k="duration" value="${esc(l.duration)}" placeholder="Duration e.g. 12:30"></div>
          <div class="field"><input data-l="${i}" data-k="videoUrl" value="${esc(l.videoUrl)}" placeholder="Video link — https://youtu.be/…"></div>
          <div class="field"><select data-l="${i}" data-k="playMode" aria-label="How the video opens">
            <option value="embed" ${l.playMode !== 'youtube' ? 'selected' : ''}>▶ Play on website</option>
            <option value="youtube" ${l.playMode === 'youtube' ? 'selected' : ''}>↗ Open on YouTube</option></select></div>
          <div class="field full"><textarea data-l="${i}" data-k="summary" placeholder="Short summary (optional)">${esc(l.summary)}</textarea></div>
        </div>
      </div>`).join('') || '<div class="empty">No lessons yet.</div>';
  };
  $('lessonList').oninput = $('lessonList').onchange = e => { const t = e.target; if (t.dataset.l !== undefined) lessons[t.dataset.l][t.dataset.k] = t.value; };
  // tags preview
  const tagInput = $('courseForm').tags;
  const renderTags = () => { $('tagPreview').innerHTML = tagInput.value.split(',').map(t => t.trim()).filter(Boolean).map(t => `<span class="chip">${esc(t)}</span>`).join(''); };
  tagInput.oninput = renderTags; renderTags();
  $('lessonList').onclick = e => {
    const d = e.target.dataset;
    const swap = (a, b) => { [lessons[a], lessons[b]] = [lessons[b], lessons[a]]; renderLessons(); };
    if (d.rm !== undefined) { if (lessons[d.rm].title && !confirm('Remove this lesson?')) return; lessons.splice(d.rm, 1); renderLessons(); }
    if (d.up !== undefined) swap(+d.up, +d.up - 1);
    if (d.down !== undefined) swap(+d.down, +d.down + 1);
  };
  $('addLesson').onclick = () => { lessons.push({ title: '', duration: '', summary: '', videoUrl: '', playMode: 'embed' }); renderLessons(); $('lessonList').lastElementChild.querySelector('input').focus(); };
  renderLessons();

  // thumbnail preview + drag/drop
  const drop = $('drop'), input = $('thumbInput');
  const preview = file => { if (!file) return; const u = URL.createObjectURL(file); let img = drop.querySelector('img'); if (!img) { img = document.createElement('img'); drop.prepend(img); } img.src = u; };
  input.onchange = () => preview(input.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('drag'); };
  drop.ondragleave = () => drop.classList.remove('drag');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('drag'); if (e.dataTransfer.files[0]) { input.files = e.dataTransfer.files; preview(input.files[0]); } };

  $('courseForm').onsubmit = async e => {
    e.preventDefault();
    const clean = lessons.filter(l => l.title.trim());
    if (!clean.length) return toast('Add at least one lesson with a title', true);
    if (clean.some(l => !l.videoUrl.trim()) && !confirm('Some lessons have no video link yet. Save anyway?')) return;
    const fd = new FormData(e.target);
    fd.set('published', e.target.published.checked ? 'true' : 'false');
    fd.set('lessons', JSON.stringify(clean));
    fd.set('outcomes', JSON.stringify(outcomes.map(o => o.trim()).filter(Boolean)));
    fd.set('tags', JSON.stringify(tagInput.value.split(',').map(t => t.trim()).filter(Boolean)));
    if (!input.files.length) fd.delete('thumbnail');
    const btn = $('saveBtn'); btn.disabled = true;
    try {
      const saved = await api(id ? '/api/admin/courses/' + id : '/api/admin/courses', { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'Changes saved' : 'Course created');
      location.hash = 'edit/' + saved.id;
      if (id) route();
    } catch (err) { toast(err.message, true); }
    btn.disabled = false;
  };
}

// ---------- sales / students / enquiries ----------
function salesTable(list) {
  if (!list.length) return '<div class="empty">No sales yet.</div>';
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Amount</th><th>Payment</th></tr></thead><tbody>
    ${list.map(p => `<tr><td>${fmtDate(p.createdAt)}</td><td><b>${esc(p.userName || '')}</b><br><small class="muted">${esc(p.userEmail || '')}</small></td><td>${esc(p.courseTitle)}</td><td>${inr(p.amount)}</td>
      <td>${p.method === 'demo' ? '<span class="status off">Demo</span>' : p.method === 'free' ? '<span class="status off">Free</span>' : `<span class="status on">Paid</span><br><small class="muted">${esc(p.paymentId || '')}</small>`}</td></tr>`).join('')}
  </tbody></table></div>`;
}
async function viewSales() {
  const list = await api('/api/admin/sales');
  $('view').innerHTML = `<div class="panel"><h2>All Sales (${list.length})</h2>${salesTable(list)}</div>`;
}
async function viewStudents() {
  const list = await api('/api/admin/students');
  $('view').innerHTML = `<div class="panel"><h2>Students (${list.length})</h2>${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Courses</th><th>Joined</th></tr></thead><tbody>
    ${list.map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td><td>${u.courses}</td><td>${fmtDate(u.createdAt)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No students yet.</div>'}</div>`;
}
async function viewEnquiries() {
  const list = await api('/api/admin/enquiries');
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
  $('view').innerHTML = `<div class="panel"><h2>Enquiries (${list.length})</h2>${list.length ? list.map(e => `
    <div class="enq ${e.read ? '' : 'unread'}">
      <div class="enq-head"><div><b style="font-size:1.05rem">${esc(e.name)}</b> ${e.read ? '' : '<span class="chip">New</span>'}<br><small class="muted">${fmtDate(e.createdAt)}</small></div>
        <div class="row-actions"><a class="mini" href="https://wa.me/${esc(String(e.phone).replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp</a><a class="mini" href="tel:${esc(e.phone)}">Call</a>${e.read ? '' : `<button class="mini" data-read="${e.id}">Mark read</button>`}</div></div>
      <dl>${row('Phone', e.phone)}${row('Location', e.location)}${row('Interest', e.interest)}${row("Dog's age", e.dogAge)}${row('Purpose / goal', e.purpose)}${row('Experience', e.experience)}</dl>
    </div>`).join('') : '<div class="empty">No enquiries yet.</div>'}</div>`;
  document.querySelectorAll('[data-read]').forEach(b => b.onclick = async () => { await api(`/api/admin/enquiries/${b.dataset.read}/read`, { method: 'POST' }); route(); });
}

// ---------- clients ----------
const initials = n => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
async function viewClients() {
  const list = await api('/api/admin/clients');
  $('view').innerHTML = `<div class="panel"><div class="panel-head"><h2>Clients (${list.length})</h2><a href="#client/new" class="btn btn-red btn-sm">+ Add Client</a></div>
    <p class="hint" style="margin:-6px 0 16px">These appear on the public <a class="red" href="/clients" target="_blank">Clients page</a>. Please add only real clients, with their permission, and use photos you have the right to use.</p>
    ${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Client</th><th>Breed / Service</th><th>Order</th><th>Status</th><th></th></tr></thead><tbody>
    ${list.map(c => `<tr>
      <td><div style="display:flex;gap:12px;align-items:center">${c.photo ? `<img class="avatar" src="${esc(c.photo)}" alt="">` : `<span class="avatar">${esc(initials(c.name))}</span>`}<span><b class="ttl">${esc(c.name)}</b><br><small class="muted">${esc(c.designation)}</small></span></div></td>
      <td>${esc([c.breed, c.service].filter(Boolean).join(' · ')) || '<span class="muted">—</span>'}</td><td>${c.order === 999 ? '—' : c.order}</td>
      <td><span class="status ${c.published ? 'on' : 'off'}">${c.published ? 'Visible' : 'Hidden'}</span>${c.featured ? ' <span class="chip">Featured</span>' : ''}</td>
      <td><div class="row-actions"><a class="mini" href="#client/${c.id}">Edit</a><button class="mini danger" data-cdel="${c.id}" data-name="${esc(c.name)}">Delete</button></div></td>
    </tr>`).join('')}</tbody></table></div>` : '<div class="empty">No clients yet. <a href="#client/new" class="red">Add your first client</a>.</div>'}</div>`;
  document.querySelectorAll('[data-cdel]').forEach(b => b.onclick = async () => {
    if (!confirm(`Remove "${b.dataset.name}" from the clients list?`)) return;
    await api('/api/admin/clients/' + b.dataset.cdel, { method: 'DELETE' }); toast('Client removed'); route();
  });
}
async function viewClientEditor(id) {
  let c = { name: '', designation: '', breed: '', service: '', testimonial: '', order: '', featured: false, published: true, photo: '' };
  if (id) { c = (await api('/api/admin/clients')).find(x => x.id === id); if (!c) throw new Error('Client not found'); }
  $('view').innerHTML = `
  <form id="clientForm" class="editor">
    <div class="panel">
      <h2>${id ? 'Edit Client' : 'Add Client'}</h2>
      <div class="form-grid">
        <div class="field full"><label>Name *</label><input name="name" required value="${esc(c.name)}" placeholder="e.g. Virender Sehwag"></div>
        <div class="field full"><label>Designation / who they are</label><input name="designation" value="${esc(c.designation)}" placeholder="e.g. Former Indian international cricketer"></div>
        <div class="field"><label>Dog breed (optional)</label><input name="breed" value="${esc(c.breed)}" placeholder="e.g. German Shepherd"></div>
        <div class="field"><label>Service taken (optional)</label><input name="service" value="${esc(c.service)}" placeholder="e.g. Puppy, Training, Protection dog"></div>
        <div class="field full"><label>Testimonial / what they said (optional)</label><textarea name="testimonial" style="min-height:120px" placeholder="Only add words the client actually said or approved.">${esc(c.testimonial)}</textarea></div>
        <div class="field"><label>Display order (1 = first)</label><input name="order" type="number" min="0" value="${c.order === 999 ? '' : esc(c.order)}"></div>
        <div class="field checks">
          <label class="check"><input type="checkbox" name="featured" ${c.featured ? 'checked' : ''}> Featured (show on home page)</label>
          <label class="check"><input type="checkbox" name="published" ${c.published ? 'checked' : ''}> Visible on website</label>
        </div>
      </div>
    </div>
    <div style="display:grid;gap:22px;align-content:start">
      <div class="panel">
        <h2>Photo</h2>
        <label class="thumb-drop square" id="cdrop">${c.photo ? `<img src="${esc(c.photo)}" alt="">` : ''}<span>Click or drop a photo<br><small>Square photo looks best · max 6 MB</small></span><input type="file" name="photo" accept="image/*" id="cphoto"></label>
        ${c.photo ? '<label class="check" style="margin-top:12px"><input type="checkbox" name="removePhoto"> Remove current photo</label>' : ''}
      </div>
      <div class="panel" style="display:grid;gap:10px">
        <button class="btn btn-red btn-block" id="csave">${id ? 'Save Changes' : 'Add Client'}</button>
        <a href="#clients" class="btn btn-outline btn-block">Cancel</a>
      </div>
    </div>
  </form>`;
  const f = $('clientForm');
  $('cphoto').onchange = () => { const file = $('cphoto').files[0]; if (!file) return; const d = $('cdrop'); let img = d.querySelector('img'); if (!img) { img = document.createElement('img'); d.prepend(img); } img.src = URL.createObjectURL(file); };
  f.onsubmit = async e => {
    e.preventDefault(); $('csave').disabled = true;
    const fd = new FormData(f);
    ['featured', 'published'].forEach(k => fd.set(k, f[k].checked ? 'true' : 'false'));
    fd.set('removePhoto', f.removePhoto && f.removePhoto.checked ? 'true' : 'false');
    if (!$('cphoto').files.length) fd.delete('photo');
    try {
      await api('/api/admin/clients' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'Client updated' : 'Client added'); location.hash = 'clients';
    } catch (err) { toast(err.message, true); $('csave').disabled = false; }
  };
}

// ---------- settings ----------
async function viewSettings() {
  const s = await api('/api/admin/settings');
  const modeTxt = { demo: 'Demo mode – no real money is taken. Add your Razorpay keys below to accept payments.', test: 'Razorpay TEST mode – use Razorpay test cards; no real money is taken.', live: 'Razorpay LIVE – real payments are being accepted.' };
  $('view').innerHTML = `
  <form id="setForm" class="editor">
    <div class="panel">
      <h2>Razorpay Payment Gateway</h2>
      <div class="alert show ${s.paymentMode === 'demo' ? 'err' : 'ok'}">${modeTxt[s.paymentMode]}</div>
      <div class="form-grid">
        <div class="field full"><label>Key ID</label><input name="razorpayKeyId" value="${esc(s.razorpayKeyId)}" placeholder="rzp_test_xxxxxxxx or rzp_live_xxxxxxxx" autocomplete="off"></div>
        <div class="field full"><label>Key Secret ${s.razorpaySecretSet ? '<span class="status on">Saved</span>' : '<span class="status off">Not set</span>'}</label><input name="razorpayKeySecret" type="password" placeholder="${s.razorpaySecretSet ? 'Leave empty to keep the saved secret' : 'Paste your Razorpay Key Secret'}" autocomplete="new-password"></div>
      </div>
      <p class="hint" style="margin:14px 0 0">Get keys from <b>Razorpay Dashboard → Account &amp; Settings → API Keys</b>. Test with <b>rzp_test_</b> keys first, then switch to <b>rzp_live_</b> keys after KYC. The secret stays on your server and is never shown again. Students get access only after the payment signature is verified on the server.</p>
      <button type="button" class="mini danger" id="clearRzp" style="margin-top:14px">Remove saved keys</button>
    </div>
    <div style="display:grid;gap:22px;align-content:start">
      <div class="panel">
        <h2>Contact Details</h2>
        <div class="form-grid">
          <div class="field full"><label>WhatsApp number (with country code)</label><input name="whatsapp" value="${esc(s.whatsapp)}" placeholder="919557974899"></div>
          <div class="field full"><label>Phone (as shown on site)</label><input name="phone" value="${esc(s.phone)}" placeholder="+91 95579 74899"></div>
          <div class="field full"><label>Email (optional)</label><input name="email" type="email" value="${esc(s.email)}" placeholder="Leave empty to hide email"></div>
        </div>
      </div>
      <div class="panel"><button class="btn btn-red btn-block" id="setSave">Save Settings</button></div>
    </div>
  </form>`;
  const f = $('setForm');
  const save = async body => {
    const r = await api('/api/admin/settings', { method: 'PUT', body });
    const me = await api('/api/admin/me'); setPayMode(me.paymentMode); return r;
  };
  f.onsubmit = async e => {
    e.preventDefault(); $('setSave').disabled = true;
    try { await save(Object.fromEntries(new FormData(f))); toast('Settings saved'); route(); }
    catch (err) { toast(err.message, true); $('setSave').disabled = false; }
  };
  $('clearRzp').onclick = async () => {
    if (!confirm('Remove the Razorpay keys saved here? (Keys in the .env file, if any, will still apply.)')) return;
    try { await save({ clearRazorpay: true }); toast('Keys removed'); route(); } catch (err) { toast(err.message, true); }
  };
}

boot().catch(showLogin);
