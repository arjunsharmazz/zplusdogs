// Site-wide state: contact config (WhatsApp/phone/email) + the logged-in student
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [config, setConfig] = useState({ whatsapp: '', phone: '', email: '', paymentsLive: false });
  const [me, setMe] = useState(null);
  const [meLoaded, setMeLoaded] = useState(false);

  const refreshConfig = useCallback(() => api('/api/config').then(setConfig).catch(() => {}), []);
  useEffect(() => { refreshConfig(); }, [refreshConfig]);

  const refreshMe = useCallback(async () => {
    const u = await api('/api/auth/me').catch(() => null);
    setMe(u); setMeLoaded(true);
    return u;
  }, []);
  useEffect(() => { refreshMe(); }, [refreshMe]);

  const value = useMemo(() => {
    const waUrl = config.whatsapp
      ? `https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hello Zed Plus KENNEL, I would like to know more.')}`
      : '/contact';
    const telUrl = config.phone ? 'tel:' + config.phone.replace(/\s/g, '') : '#';
    const mailUrl = config.email ? 'mailto:' + config.email : '';
    return { config, refreshConfig, waUrl, telUrl, mailUrl, me, meLoaded, setMe, refreshMe };
  }, [config, me, meLoaded, refreshMe, refreshConfig]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
