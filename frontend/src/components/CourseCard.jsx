import { Link } from 'react-router-dom';
import { inr } from '../lib/utils';
import { Globe, Level, Video } from './Icons';

export default function CourseCard({ c }) {
  return (
    <Link className="course-card reveal" to={`/courses/${encodeURIComponent(c.slug)}`}>
      <div className="course-thumb">
        <img src={c.thumbnail} alt={c.title} loading="lazy" />
        <span className="chip">{c.category}</span>
        {c.owned && <span className="chip owned">Enrolled</span>}
      </div>
      <div className="course-body">
        <h3>{c.title}</h3>
        <div className="sub">{c.subtitle || ''}</div>
        {c.tags?.length > 0 && <div className="tag-row">{c.tags.slice(0, 4).map(t => <span key={t}>#{t}</span>)}</div>}
        <div className="course-meta">
          <span><Video />{c.lessonCount} Lessons</span>
          <span><Level />{c.level}</span>
          <span><Globe />{c.language || ''}</span>
        </div>
        <div className="instructor">
          <img src="/img/arun-kumar.webp" alt="" style={{ objectPosition: 'center top' }} />By <b>{c.instructor || 'Arun Kumar'}</b>
        </div>
        <div className="course-foot">
          <div className="price">{Number(c.price) ? inr(c.price) : 'Free'}{c.mrp > c.price && <s>{inr(c.mrp)}</s>}</div>
          <span className="btn btn-red btn-sm">{c.owned ? 'Continue' : 'Start Learning'}</span>
        </div>
      </div>
    </Link>
  );
}

export function Skeletons({ n = 3 }) {
  return Array.from({ length: n }, (_, i) => <div key={i} className="skeleton" />);
}
