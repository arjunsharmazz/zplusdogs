// Re-usable page sections
import { Link } from 'react-router-dom';

export function PageHero({ bg, bgPosition, crumb, eyebrow, title, lead, children }) {
  return (
    <section className="page-hero">
      <div className="bg" style={{ backgroundImage: `url('${bg}')`, ...(bgPosition ? { backgroundPosition: bgPosition } : {}) }} />
      <div className="container">
        <div className="crumbs"><Link to="/">Home</Link> / {crumb}</div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, children, lead, style = { marginBottom: 44 } }) {
  return (
    <div className="center" style={style}>
      <div className="eyebrow">{eyebrow}</div>
      <h2>{children}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

export function CtaBand({ title, text, children }) {
  return (
    <section className="section tight">
      <div className="container">
        <div className="cta-band reveal">
          <div><h2>{title}</h2><p>{text}</p></div>
          <div className="actions">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Steps({ items }) {
  return (
    <div className="steps">
      {items.map(([h, p]) => <div key={h} className="step reveal"><h4>{h}</h4><p>{p}</p></div>)}
    </div>
  );
}

export function Story({ img, alt, chip, flip, title, children }) {
  return (
    <div className={'story reveal' + (flip ? ' flip' : '')}>
      <div className="s-img"><img src={img} alt={alt} loading="lazy" /></div>
      <div className="s-body">
        <span className="chip" style={{ alignSelf: 'flex-start', marginBottom: 16 }}>{chip}</span>
        <blockquote>{title}</blockquote>
        {children}
      </div>
    </div>
  );
}

export const YT_VIDEOS = ['https://youtu.be/evgZJUg3Ubg', 'https://youtu.be/ZxDYvxvLtK0', 'https://youtu.be/ykS5ljKnWXU'];
