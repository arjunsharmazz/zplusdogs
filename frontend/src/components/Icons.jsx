// Inline SVG icons used across the site
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 };
const svg = (props, children, extra = {}) => <svg viewBox="0 0 24 24" {...extra} {...props}>{children}</svg>;

export const Sun = p => svg(p, <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>, { ...S, strokeLinecap: 'round', className: 'theme-sun' });
export const Moon = p => svg(p, <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />, { ...S, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'theme-moon' });
export const Menu = p => svg(p, <path d="M4 7h16M4 12h16M4 17h16" />, { ...S, strokeLinecap: 'round' });
export const Close = p => svg(p, <path d="M6 6l12 12M18 6 6 18" />, { ...S, strokeLinecap: 'round' });
export const WhatsApp = p => svg(p, <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.3-.3-.3-.6-.5zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />, { fill: 'currentColor' });
export const WaBubble = p => svg(p, <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />, { fill: 'currentColor' });
export const Play = p => svg(p, <path d="M7 4.5v15l13-7.5z" />, { fill: 'currentColor' });
export const Lock = p => svg(p, <><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>, { ...S, strokeLinecap: 'round' });
export const Eye = p => svg(p, <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>, { ...S, strokeLinejoin: 'round' });
export const EyeOff = p => svg(p, <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /><path d="M4 4l16 16" /></>, { ...S, strokeLinecap: 'round', strokeLinejoin: 'round' });
export const Check = p => svg(p, <path d="M5 12l5 5 9-10" />, { ...S, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' });
export const Video = p => svg(p, <><rect x="3" y="5" width="13" height="14" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>, { ...S, strokeLinecap: 'round' });
export const Users = p => svg(p, <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></>, { ...S, strokeLinecap: 'round' });
export const Level = p => svg(p, <path d="M5 20v-6M12 20V9M19 20V4" />, { ...S, strokeLinecap: 'round' });
export const Globe = p => svg(p, <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>, S);
export const Paw = p => svg(p, <><circle cx="6" cy="10" r="2.2" /><circle cx="10" cy="5.8" r="2.2" /><circle cx="14" cy="5.8" r="2.2" /><circle cx="18" cy="10" r="2.2" /><path d="M12 11c-3 0-6.5 4.5-6.5 7.2C5.5 20 7 21 8.6 21c1.4 0 2.2-.8 3.4-.8s2 .8 3.4.8c1.6 0 3.1-1 3.1-2.8C18.5 15.5 15 11 12 11z" /></>, { fill: 'currentColor' });
export const Target = p => svg(p, <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></>, S);
export const Shield = p => svg(p, <path d="M12 2.5 20 6v6c0 5-3.4 8.6-8 9.5C7.4 20.6 4 17 4 12V6z" />, { ...S, strokeLinejoin: 'round' });
export const ShieldCheck = p => svg(p, <><path d="M12 2.5 20 6v6c0 5-3.4 8.6-8 9.5C7.4 20.6 4 17 4 12V6z" /><path d="m8.5 12 2.5 2.5 4.5-5" strokeLinecap="round" /></>, { ...S, strokeLinejoin: 'round' });
export const Book = p => svg(p, <path d="M3 5.5C3 4.7 3.7 4 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H3zM21 5.5c0-.8-.7-1.5-1.5-1.5H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z" />, { ...S, strokeLinejoin: 'round' });
export const Medal = p => svg(p, <><circle cx="12" cy="15" r="6" /><path d="M8.5 10 6 3h4l2 4 2-4h4l-2.5 7" /></>, { ...S, strokeLinecap: 'round', strokeLinejoin: 'round' });
export const Clock = p => svg(p, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, { ...S, strokeLinecap: 'round' });
export const Phone = p => svg(p, <path d="M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2z" />, { ...S, strokeLinejoin: 'round' });
export const Mail = p => svg(p, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></>, { ...S, strokeLinejoin: 'round' });
export const Pin = p => svg(p, <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>, S);
export const Arrow = p => svg(p, <path d="M5 12h14M13 6l6 6-6 6" />, { ...S, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', width: 18, height: 18 });
export const YouTube = p => svg(p, <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.7 15V9l5.8 3z" />, { fill: 'currentColor' });
export const Instagram = p => svg(p, <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>, S);
export const Facebook = p => svg(p, <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H8v3.6h2.6V22H14V12.1h2.7l.4-3.6z" />, { fill: 'currentColor' });
export const Helicopter = p => svg(p, <path d="M3 12h18M12 3v4M5 7h14M8 21l4-9 4 9" />, { ...S, strokeLinecap: 'round' });
export const Cap = p => svg(p, <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /></>, { ...S, strokeLinejoin: 'round' });

// admin sidebar
export const Dashboard = p => svg(p, <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>, S);
export const PlusCircle = p => svg(p, <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>, { ...S, strokeLinecap: 'round' });
export const Rupee = p => svg(p, <path d="M6 3h12M6 8h12M10 3c4 0 5 2.5 5 5s-2 5-6 5h-1l7 8" />, { ...S, strokeLinecap: 'round' });
export const Card = p => svg(p, <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19M6.5 15h4" /></>, { ...S, strokeLinecap: 'round' });
export const Star = p => svg(p, <path d="M12 2.5 14.8 8.2l6.2.9-4.5 4.4 1.1 6.2L12 16.8l-5.6 2.9 1.1-6.2L3 9.1l6.2-.9z" />, { ...S, strokeLinecap: 'round', strokeLinejoin: 'round' });
export const Gear = p => svg(p, <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>, { ...S, strokeLinecap: 'round' });
