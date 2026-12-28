// Admin shell: auth check, sidebar navigation, top bar
import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import '../styles/admin.css';
import { useBodyClass, usePageMeta } from '../lib/hooks';
import { toggleTheme } from '../lib/utils';
import { AdminProvider, useAdmin } from './AdminContext';
import { Card, Dashboard, Gear, Mail, Menu, Moon, PlusCircle, Rupee, Star, Sun, Users, Video } from '../components/Icons';

const NAV = [
  ['/admin', 'Dashboard', Dashboard, true],
  ['/admin/courses', 'Courses', Video, true],
  ['/admin/courses/new', 'Add Course', PlusCircle, true],
  ['/admin/payments', 'Payments', Card],
  ['/admin/sales', 'Sales', Rupee],
  ['/admin/students', 'Students', Users],
  ['/admin/enquiries', 'Enquiries', Mail],
  ['/admin/clients', 'Clients', Star],
  ['/admin/settings', 'Settings', Gear],
];

function title(pathname) {
  if (pathname === '/admin/courses/new') return 'Add New Course';
  if (/^\/admin\/courses\/[^/]+\/edit/.test(pathname)) return 'Edit Course';
  if (pathname === '/admin/courses') return 'Courses';
  if (pathname.startsWith('/admin/clients/')) return 'Client';
  return {
    '/admin/payments': 'Payments',
    '/admin/sales': 'Sales', '/admin/students': 'Students', '/admin/enquiries': 'Enquiries',
    '/admin/clients': 'Clients', '/admin/settings': 'Settings',
  }[pathname] || 'Dashboard';
}

function Shell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { paymentMode, setPaymentMode, unread } = useAdmin();
  const [ready, setReady] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);

  useEffect(() => {
    api('/api/admin/me').then(me => {
      if (!me.isAdmin) return navigate('/admin/login', { replace: true });
      setPaymentMode(me.paymentMode);
      setReady(true);
    }).catch(() => navigate('/admin/login', { replace: true }));
  }, [navigate, setPaymentMode]);

  useEffect(() => setSideOpen(false), [pathname]);

  async function logout() {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    navigate('/admin/login', { replace: true });
  }

  if (!ready) return null;

  const isActive = (to, exact) => {
    if (to === '/admin/courses') return pathname === to || /^\/admin\/courses\/[^/]+\/edit/.test(pathname);
    if (to === '/admin/clients') return pathname.startsWith('/admin/clients');
    return exact ? pathname === to : pathname.startsWith(to);
  };

  return (
    <div className="adm">
      <aside className={'adm-side' + (sideOpen ? ' open' : '')}>
        <a className="brand" href="/" target="_blank" rel="noopener"><img src="/img/logo.png" alt="Zed Plus logo" /><span className="brand-text">Zed Plus<small>Admin</small></span></a>
        <nav>
          {NAV.map(([to, label, Icon, exact]) => (
            <NavLink key={to} to={to} end className={() => (isActive(to, exact) ? 'active' : '')}>
              <Icon />{label}{label === 'Enquiries' && unread > 0 && <span className="badge">{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noopener" className="btn btn-outline btn-sm btn-block">View Website</a>
          <button className="btn btn-sm btn-block" onClick={logout} style={{ background: 'var(--bg-alt)', color: 'var(--text)' }}>Logout</button>
        </div>
      </aside>
      <main className="adm-main">
        <div className="adm-top">
          <button className="icon-btn adm-menu" onClick={() => setSideOpen(o => !o)} aria-label="Menu"><Menu /></button>
          <h1>{title(pathname)}</h1>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className={'pay-mode ' + (paymentMode === 'demo' ? 'demo' : 'live')}>
              {paymentMode === 'live' ? 'Razorpay LIVE' : paymentMode === 'test' ? 'Razorpay TEST mode' : 'Payments: Demo mode'}
            </span>
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode"><Moon /><Sun /></button>
          </div>
        </div>
        <Suspense fallback={<div className="panel muted">Loading…</div>}><Outlet /></Suspense>
      </main>
    </div>
  );
}

export default function AdminLayout() {
  usePageMeta('Admin Panel');
  useBodyClass('admin');
  return <AdminProvider><Shell /></AdminProvider>;
}
