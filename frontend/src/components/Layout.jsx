// Public site layout: header, mobile menu, footer, floating WhatsApp button
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useRevealObserver, useScrollRestore } from '../lib/hooks';
import { toggleTheme } from '../lib/utils';
import { Close, Facebook, Instagram, Menu, Moon, Pin, Sun, WhatsApp, YouTube } from './Icons';
import { SOCIAL } from '../lib/social';

const LOGO = '/img/logo.png';
const NAV = [['/', 'Home'], ['/about', 'About'], ['/breeding', 'Our Breeding'], ['/training', 'Dog Training'],
  ['/courses', 'Courses'], ['/clients', 'Clients'], ['/contact', 'Contact']];

const logoFallback = e => { e.currentTarget.onerror = null; e.currentTarget.src = '/img/logo.svg'; };

function Brand({ alt = 'Zed Plus KENNEL', onClick }) {
  return (
    <Link className="brand" to="/" onClick={onClick}>
      <img src={LOGO} alt={alt} onError={logoFallback} />
      <span className="brand-text">Zed Plus<small>Kennel</small></span>
    </Link>
  );
}

function NavLinks({ onClick }) {
  const { pathname } = useLocation();
  return NAV.map(([to, label]) => (
    <NavLink key={to} to={to} end={to === '/'} onClick={onClick}
      className={({ isActive }) => (isActive || (to === '/courses' && pathname.startsWith('/courses')) ? 'active' : '')}>
      {label}
    </NavLink>
  ));
}

// external link helper: WhatsApp opens in a new tab
export function WaLink({ children, ...props }) {
  const { waUrl } = useSite();
  const ext = waUrl.startsWith('http');
  return <a href={waUrl} {...(ext ? { target: '_blank', rel: 'noopener' } : {})} {...props}>{children}</a>;
}

export function PhoneLink({ children, ...props }) {
  const { telUrl, config } = useSite();
  return <a href={telUrl} {...props}>{children ?? config.phone}</a>;
}

function Header({ onMenu }) {
  const { me } = useSite();
  return (
    <header className="site-header">
      <div className="topbar"><div className="container">
        <span className="tag">Purposeful Breeding • Working-Dog Development • Professional Dog Training</span>
        <span>Meerut, Uttar Pradesh &nbsp;·&nbsp; <PhoneLink /> &nbsp;·&nbsp; Since 2014</span>
      </div></div>
      <div className="container nav">
        <Brand />
        <nav className="nav-links" aria-label="Main"><NavLinks /></nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode"><Moon /><Sun /></button>
          {me ? <Link className="account-link" to="/my-courses">My Courses</Link> : <Link className="account-link" to="/login">Login</Link>}
          <Link className="btn btn-red btn-sm hide-md" to="/courses">Paid Courses</Link>
          <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu /></button>
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ open, onClose }) {
  const { me } = useSite();
  return (
    <div className={'mobile-menu' + (open ? ' open' : '')}>
      <div className="mm-head">
        <Brand alt="" onClick={onClose} />
        <button className="icon-btn" onClick={onClose} aria-label="Close menu"><Close /></button>
      </div>
      <nav>
        <NavLinks onClick={onClose} />
        {me ? <Link to="/my-courses" onClick={onClose}>My Courses</Link> : <Link to="/login" onClick={onClose}>Login / Sign up</Link>}
      </nav>
      <Link className="btn btn-red btn-block" to="/courses" onClick={onClose}>Paid Courses</Link>
    </div>
  );
}

function Footer() {
  const { config, mailUrl } = useSite();
  return (
    <footer className="site-footer"><div className="container">
      <div className="footer-grid">
        <div>
          <Brand alt="" />
          <div className="footer-tag">We believe in generations' development — not genetics alone.</div>
          <p style={{ fontSize: '.9rem' }}>Purposeful breeding, practical dog training and handler education since 2014. Meerut, Uttar Pradesh, India.</p>
          <div className="socials">
            <a href={SOCIAL.facebook} target="_blank" rel="noopener" aria-label="Facebook"><Facebook /></a>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener" aria-label="YouTube"><YouTube /></a>
            <a href={SOCIAL.instagram} target="_blank" rel="noopener" aria-label="Instagram"><Instagram /></a>
            <a href={SOCIAL.whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp"><WhatsApp /></a>
            <a href={SOCIAL.map} target="_blank" rel="noopener" aria-label="Google Maps location"><Pin /></a>
          </div>
        </div>
        <div><h4>Explore</h4><ul>{NAV.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul></div>
        <div><h4>Learn</h4><ul>
          <li><Link to="/courses">Paid Video Courses</Link></li>
          <li><Link to="/training">Puppy Training</Link></li>
          <li><Link to="/training#working">Working-Dog Training</Link></li>
          <li><Link to="/training#trainer">Trainer Education</Link></li>
          <li><Link to="/my-courses">My Courses</Link></li>
        </ul></div>
        <div><h4>Contact</h4><ul>
          <li><PhoneLink /></li>
          {mailUrl && <li><a href={mailUrl}>{config.email}</a></li>}
          <li><WaLink>Chat on WhatsApp</WaLink></li>
          <li><a href={SOCIAL.map} target="_blank" rel="noopener">Dabathwa, Meerut (Map)</a></li>
          <li><Link to="/contact" className="btn btn-red btn-sm" style={{ marginTop: 8 }}>Send Enquiry</Link></li>
        </ul></div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Zed Plus KENNEL. All rights reserved.</span>
        <span><Link to="/privacy">Privacy Policy</Link> · <Link to="/terms">Terms of Service</Link> · <Link to="/admin/login" rel="nofollow">Admin Login</Link></span>
      </div>
    </div></footer>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  useScrollRestore();
  useRevealObserver();
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <>
      <Header onMenu={() => setMenuOpen(true)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main><Outlet /></main>
      <Footer />
      <WaLink className="wa-float" aria-label="Chat on WhatsApp"><WhatsApp /></WaLink>
    </>
  );
}
