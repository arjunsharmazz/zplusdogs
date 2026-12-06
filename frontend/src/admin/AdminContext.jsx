// Admin panel shared state: api wrapper (redirects to login on 401), toast, payment mode, enquiry badge
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const navigate = useNavigate();
  const [toastState, setToastState] = useState({ msg: '', err: false, show: false });
  const [paymentMode, setPaymentMode] = useState('demo');
  const [unread, setUnread] = useState(0);
  const timer = useRef();

  const toast = useCallback((msg, err = false) => {
    setToastState({ msg, err, show: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastState(t => ({ ...t, show: false })), 2600);
  }, []);

  const adminApi = useCallback(async (url, opts) => {
    try { return await api(url, opts); } catch (e) {
      if (e.status === 401) { navigate('/admin/login', { replace: true }); throw new Error('Session expired'); }
      throw e;
    }
  }, [navigate]);

  const refreshBadge = useCallback(async () => {
    try { const s = await adminApi('/api/admin/stats'); setUnread(s.unreadEnquiries); } catch { /* ignore */ }
  }, [adminApi]);

  const refreshPayMode = useCallback(async () => {
    const me = await adminApi('/api/admin/me');
    setPaymentMode(me.paymentMode);
    return me;
  }, [adminApi]);

  return (
    <AdminContext.Provider value={{ adminApi, toast, paymentMode, setPaymentMode, refreshPayMode, unread, refreshBadge }}>
      {children}
      <div className={'toast' + (toastState.show ? ' show' : '') + (toastState.err ? ' err' : '')}>{toastState.msg}</div>
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);

// Loads data for an admin view when it mounts (and whenever deps change); also refreshes the enquiry badge
export function useAdminData(loader, deps = []) {
  const { refreshBadge } = useAdmin();
  const [state, setState] = useState({ data: null, error: null });
  const reload = useCallback(() => {
    refreshBadge();
    return loader().then(data => setState({ data, error: null }))
      .catch(e => { if (e.message !== 'Session expired') setState({ data: null, error: e.message }); });
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setState({ data: null, error: null }); reload(); }, [reload]);
  return { ...state, reload };
}

export function ViewState({ error }) {
  return <div className="panel muted">{error || 'Loading…'}</div>;
}
