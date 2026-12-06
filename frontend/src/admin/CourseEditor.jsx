// Add / edit a course: details, outcomes, lessons (reorder), thumbnail, pricing
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAdmin, useAdminData, ViewState } from './AdminContext';
import ImageDrop from './ImageDrop';

const CATEGORIES = ['Pet Parents', 'Trainer Education', 'Working Dogs', 'Breeding', 'Free Resources'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
const emptyLesson = () => ({ title: '', duration: '', summary: '', videoUrl: '', playMode: 'embed', free: false });
const NEW_COURSE = {
  title: '', subtitle: '', category: 'Pet Parents', level: 'Beginner', language: 'Hindi / English', instructor: 'Arun Kumar',
  price: 999, mrp: 1999, description: '', published: true, tags: [], outcomes: [''], lessons: [emptyLesson()], thumbnail: '',
};

function Editor({ initial, id }) {
  const { adminApi, toast } = useAdmin();
  const navigate = useNavigate();
  const [c, setC] = useState(() => ({
    ...initial,
    tagsText: (initial.tags || []).join(', '),
    outcomes: initial.outcomes?.length ? [...initial.outcomes] : [''],
    lessons: initial.lessons.map(l => ({ ...emptyLesson(), ...l })),
  }));
  const [thumbFile, setThumbFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = k => e => setC(s => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setOutcome = (i, v) => setC(s => ({ ...s, outcomes: s.outcomes.map((o, j) => (j === i ? v : o)) }));
  const setLesson = (i, k, v) => setC(s => ({ ...s, lessons: s.lessons.map((l, j) => (j === i ? { ...l, [k]: v } : l)) }));
  const moveLesson = (a, b) => setC(s => {
    const lessons = [...s.lessons];
    [lessons[a], lessons[b]] = [lessons[b], lessons[a]];
    return { ...s, lessons };
  });
  const removeLesson = i => {
    if (c.lessons[i].title && !confirm('Remove this lesson?')) return;
    setC(s => ({ ...s, lessons: s.lessons.filter((_, j) => j !== i) }));
  };

  const cats = CATEGORIES.includes(c.category) ? CATEGORIES : [...CATEGORIES, c.category];
  const tags = c.tagsText.split(',').map(t => t.trim()).filter(Boolean);

  async function submit(e) {
    e.preventDefault();
    const clean = c.lessons.filter(l => l.title.trim());
    if (!clean.length) return toast('Add at least one lesson with a title', true);
    if (clean.some(l => !l.videoUrl.trim()) && !confirm('Some lessons have no video link yet. Save anyway?')) return;
    const fd = new FormData();
    ['title', 'subtitle', 'category', 'level', 'language', 'instructor', 'description', 'price', 'mrp'].forEach(k => fd.set(k, c[k] ?? ''));
    fd.set('published', c.published ? 'true' : 'false');
    fd.set('lessons', JSON.stringify(clean));
    fd.set('outcomes', JSON.stringify(c.outcomes.map(o => o.trim()).filter(Boolean)));
    fd.set('tags', JSON.stringify(tags));
    if (thumbFile) fd.set('thumbnail', thumbFile);
    setSaving(true);
    try {
      const saved = await adminApi(id ? '/api/admin/courses/' + id : '/api/admin/courses', { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'Changes saved' : 'Course created');
      if (!id) navigate(`/admin/courses/${saved.id}/edit`, { replace: true });
    } catch (err) { toast(err.message, true); }
    setSaving(false);
  }

  return (
    <form className="editor" onSubmit={submit}>
      <div>
        <div className="panel">
          <h2>Course Details</h2>
          <div className="form-grid">
            <div className="field full"><label>Course title *</label><input required value={c.title} onChange={set('title')} placeholder="e.g. Puppy Foundation for Pet Parents" /></div>
            <div className="field full"><label>Short subtitle</label><input value={c.subtitle} onChange={set('subtitle')} placeholder="One line that sells the course" /></div>
            <div className="field"><label>Category (course type)</label><select value={c.category} onChange={set('category')}>{cats.map(x => <option key={x}>{x}</option>)}</select></div>
            <div className="field"><label>Level</label><select value={c.level} onChange={set('level')}>{LEVELS.map(x => <option key={x}>{x}</option>)}</select></div>
            <div className="field"><label>Language</label><input value={c.language} onChange={set('language')} /></div>
            <div className="field"><label>Instructor</label><input value={c.instructor} onChange={set('instructor')} /></div>
            <div className="field full">
              <label>Tags <small className="muted">(comma separated — e.g. Puppy, Obedience, Malinois)</small></label>
              <input value={c.tagsText} onChange={set('tagsText')} placeholder="Puppy, Obedience, Working Dogs" />
              <div className="tag-preview">{tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
            </div>
            <div className="field full"><label>Full description</label><textarea style={{ minHeight: 160 }} value={c.description} onChange={set('description')} placeholder="What is this course about? Who is it for?" /></div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>What Students Will Learn</h2>
            <button type="button" className="mini" onClick={() => setC(s => ({ ...s, outcomes: [...s.outcomes, ''] }))}>+ Add point</button></div>
          <div>
            {c.outcomes.map((o, i) => (
              <div key={i} className="outcome-row">
                <input value={o} onChange={e => setOutcome(i, e.target.value)} placeholder="e.g. Recall, sit and down foundations" autoFocus={i > 0 && i === c.outcomes.length - 1 && !o} />
                <button type="button" className="mini danger" onClick={() => setC(s => ({ ...s, outcomes: s.outcomes.filter((_, j) => j !== i) }))}>✕</button>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Lessons / Videos</h2>
            <button type="button" className="btn btn-red btn-sm" onClick={() => setC(s => ({ ...s, lessons: [...s.lessons, emptyLesson()] }))}>+ Add Lesson</button></div>
          <p className="hint" style={{ margin: '-6px 0 16px' }}>Every video is <b>locked 🔒</b> until the student pays — after a successful Razorpay payment all videos of the course unlock automatically. Tick <b>Free preview</b> only on a lesson you want anyone to watch without paying. Paste a YouTube link (use <b>Unlisted</b> videos), Vimeo or .mp4 link, and choose for each video: <b>Play on website</b> (video plays inside your site) or <b>Open on YouTube</b> (button takes the student to YouTube).</p>
          <div>
            {c.lessons.length ? c.lessons.map((l, i) => (
              <div key={l.id || 'new-' + i} className="lesson-ed">
                <div className="lesson-ed-head">
                  <span className="n">{i + 1}</span>
                  {l.free ? <span className="free-tag">FREE PREVIEW</span> : <span className="sp muted" style={{ fontSize: '.8rem' }}>🔒 Unlocks after payment</span>}
                  <label className="lesson-free-toggle"><input type="checkbox" checked={Boolean(l.free)} onChange={e => setLesson(i, 'free', e.target.checked)} /> Free preview</label>
                  <button type="button" className="mini" disabled={i === 0} onClick={() => moveLesson(i, i - 1)} aria-label="Move up">↑</button>
                  <button type="button" className="mini" disabled={i === c.lessons.length - 1} onClick={() => moveLesson(i, i + 1)} aria-label="Move down">↓</button>
                  <button type="button" className="mini danger" onClick={() => removeLesson(i)}>Remove</button>
                </div>
                <div className="form-grid">
                  <div className="field"><input value={l.title} onChange={e => setLesson(i, 'title', e.target.value)} placeholder="Lesson title *" /></div>
                  <div className="field"><input value={l.duration} onChange={e => setLesson(i, 'duration', e.target.value)} placeholder="Duration e.g. 12:30" /></div>
                  <div className="field"><input value={l.videoUrl} onChange={e => setLesson(i, 'videoUrl', e.target.value)} placeholder="YouTube video link — https://youtu.be/…" aria-label="YouTube video link" /></div>
                  <div className="field">
                    <select value={l.playMode === 'youtube' ? 'youtube' : 'embed'} onChange={e => setLesson(i, 'playMode', e.target.value)} aria-label="How the video opens">
                      <option value="embed">▶ Play on website</option>
                      <option value="youtube">↗ Open on YouTube</option>
                    </select>
                  </div>
                  <div className="field full"><textarea value={l.summary} onChange={e => setLesson(i, 'summary', e.target.value)} placeholder="Short summary (optional)" /></div>
                </div>
              </div>
            )) : <div className="empty">No lessons yet.</div>}
          </div>
        </div>
      </div>

      <div style={{ position: 'sticky', top: 20, display: 'grid', gap: 22, alignSelf: 'start' }}>
        <div className="panel">
          <h2>Thumbnail</h2>
          <ImageDrop current={c.thumbnail} onFile={setThumbFile} hint="JPG / PNG / WEBP, max 6 MB · 16:10 looks best" />
        </div>
        <div className="panel">
          <h2>Pricing &amp; Publish</h2>
          <div className="form-grid">
            <div className="field"><label>Price (₹)</label><input type="number" min="0" step="1" value={c.price} onChange={set('price')} /></div>
            <div className="field"><label>MRP (₹, optional)</label><input type="number" min="0" step="1" value={c.mrp || ''} onChange={set('mrp')} /></div>
          </div>
          <p className="hint">Set price 0 for a free course.</p>
          <label className="switch" style={{ margin: '16px 0 20px' }}><input type="checkbox" checked={c.published} onChange={set('published')} /> Published (visible on website)</label>
          <button className="btn btn-red btn-block" type="submit" disabled={saving}>{id ? 'Save Changes' : 'Create Course'}</button>
          {id && <a className="btn btn-outline btn-block" style={{ marginTop: 10 }} href={`/courses/${encodeURIComponent(c.slug)}`} target="_blank" rel="noopener">Preview Course</a>}
        </div>
      </div>
    </form>
  );
}

export default function CourseEditor() {
  const { id } = useParams();
  const { adminApi } = useAdmin();
  const { data, error } = useAdminData(async () => {
    if (!id) return NEW_COURSE;
    const c = (await adminApi('/api/admin/courses')).find(x => x.id === id);
    if (!c) throw new Error('Course not found');
    return c;
  }, [id, adminApi]);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!data) return <ViewState error={error} />;
  // key forces a fresh form when switching between courses / after creating one
  return <Editor key={id || 'new'} initial={data} id={id} />;
}
