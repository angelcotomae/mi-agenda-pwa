import React, { useState, useEffect, useRef, useMemo, useContext, createContext, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { putPhoto, getPhoto, delPhotos, photoKeys, putAudio, getAudio, delAudios, audioKeys, allRecords, replaceAll, takeInbox } from './db.js';
import { onUpdateReady } from './pwa.js';

/* ───────────── Iconos (trazos de lucide, en línea) ───────────── */
const ICONS = {
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  list: '<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  stop: '<rect width="12" height="12" x="6" y="6" rx="2"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m12 19-7-7 7-7M19 12H5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  undo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8.5 9.5c0 3 2.5 6 6 6l1.2-1.4-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2Z"/>',
  calplus: '<path d="M8 2v4M16 2v4M21 12V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8M3 10h18M16 19h6M19 16v6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  skip: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
  listcheck: '<rect x="3" y="4" width="6" height="6" rx="1"/><path d="m4.5 7 1 1 2-2"/><path d="M13 7h8M13 17h8"/><rect x="3" y="14" width="6" height="6" rx="1"/>',
  audio: '<path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"/>',
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.7-.75 1.7-1.7 0-.43-.18-.83-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.56C22 6.04 17.5 2 12 2Z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
};
function Icon({ n, s = 22, className = '', sw = 2 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[n] }} />
  );
}

/* ───────────── Utilidades ───────────── */
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const byTime = (a, b) => (a.time || '').localeCompare(b.time || '');
const fmtDay = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => parseYmd(s).toLocaleDateString('es-ES', o);
const fmtStamp = (t) => new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const PALETTE = ['#E53935', '#D81B60', '#8E24AA', '#3949AB', '#1E88E5', '#00ACC1',
  '#00897B', '#43A047', '#C0CA33', '#FDD835', '#FB8C00', '#6D4C41'];
const PRIO = {
  urgent: { label: 'Urgente', color: '#E53935', rank: 0 },
  remember: { label: 'No olvidar', color: '#FB8C00', rank: 1 },
  calm: { label: 'Sin prisa', color: '#43A047', rank: 2 },
};
const ALERTS = [['0', 'A la hora exacta'], ['5', '5 min antes'], ['15', '15 min antes'],
  ['30', '30 min antes'], ['60', '1 hora antes'], ['1440', '1 día antes']];
const alertLabel = (v) => (ALERTS.find((a) => a[0] === String(v)) || [])[1] || '';
const DEFAULT_TAGS = [
  { id: 't-trabajo', name: 'Trabajo', color: '#E53935' },
  { id: 't-personal', name: 'Personal', color: '#1E88E5' },
];

const hex2rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgb2hex = (a) => '#' + a.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((x, i) => x * (1 - t) + B[i] * t)); };
const lum = (h) => {
  const c = hex2rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const textOn = (h) => (lum(h) > 0.42 ? '#1a1c22' : '#ffffff');
// Tono elegante de fondo + texto con contraste automático
function cardTheme(color, dark) {
  const base = dark ? '#1b1d23' : '#ffffff';
  const bg = color ? mix(color, base, dark ? 0.6 : 0.76) : (dark ? '#23262e' : '#ffffff');
  const light = lum(bg) > 0.33;
  return {
    bg,
    fg: light ? '#1a1c22' : '#f3f4f8',
    sub: light ? 'rgba(26,28,34,.66)' : 'rgba(243,244,248,.72)',
    border: color ? mix(color, base, dark ? 0.35 : 0.5) : (dark ? '#353945' : '#dfe3ee'),
  };
}
function colorOf(n, tags) {
  const tag = n.tagId && tags.find((t) => t.id === n.tagId);
  const pc = n.priority && PRIO[n.priority] ? PRIO[n.priority].color : null;
  if (n.colorFrom === 'prio' && pc) return pc;
  if (tag) return tag.color;
  return pc || null;
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* ───────────── Compartir: WhatsApp y Google Calendar ───────────── */
function shareText(n, tags) {
  const tag = tags.find((t) => t.id === n.tagId);
  const lines = ['📌 ' + n.text.trim()];
  (n.checklist || []).forEach((i) => lines.push((i.done ? '☑ ' : '☐ ') + i.text));
  if (n.date) lines.push('📅 ' + cap(fmtDay(n.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + (n.time ? ' · ' + n.time + ' h' : ''));
  else if (n.priority && PRIO[n.priority]) lines.push('⚑ ' + PRIO[n.priority].label);
  if (tag) lines.push('🏷️ ' + tag.name);
  return lines.join('\n');
}
const waLink = (n, tags) => 'https://wa.me/?text=' + encodeURIComponent(shareText(n, tags));
function gcalLink(n, tags) {
  const tag = tags.find((t) => t.id === n.tagId);
  const title = n.text.trim().split('\n')[0].slice(0, 120);
  const items = (n.checklist || []).map((i) => (i.done ? '☑ ' : '☐ ') + i.text).join('\n');
  const details = [n.text.trim(), items, tag ? 'Etiqueta: ' + tag.name : '', 'Creado con Mi agenda'].filter(Boolean).join('\n\n');
  const p = new URLSearchParams({ action: 'TEMPLATE', text: title, details });
  if (n.date) {
    const compact = (d) => ymd(d).replace(/-/g, '');
    if (n.time) {
      const [h, m] = n.time.split(':').map(Number);
      const s = parseYmd(n.date); s.setHours(h, m, 0, 0);
      const e = new Date(s.getTime() + 3600e3);
      const f = (x) => compact(x) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00';
      p.set('dates', f(s) + '/' + f(e));
      try { p.set('ctz', Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { }
    } else {
      p.set('dates', compact(parseYmd(n.date)) + '/' + compact(addDays(parseYmd(n.date), 1)));
    }
  }
  return 'https://calendar.google.com/calendar/render?' + p.toString().replace(/\+/g, '%20');
}
// Une título, texto y enlace compartidos sin repetir
function joinShared(...items) {
  let parts = [];
  items.forEach((raw) => {
    const s = String(raw || '').trim();
    if (!s || parts.some((p) => p.includes(s))) return;
    parts = parts.filter((p) => !s.includes(p));
    parts.push(s);
  });
  return parts.join('\n');
}

/* ───────────── Fotos ───────────── */
// Reduce la foto (máx. 1200 px de ancho, JPEG 0.75) antes de guardarla
async function compressImage(file, maxW = 1200, q = 0.75) {
  let src, w, h, cleanup = () => { };
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' });
    w = src.width; h = src.height; cleanup = () => src.close && src.close();
  } catch {
    const url = URL.createObjectURL(file);
    src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
    w = src.naturalWidth; h = src.naturalHeight; cleanup = () => URL.revokeObjectURL(url);
  }
  const k = Math.min(1, maxW / w);
  const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(src, 0, 0, cw, ch);
  cleanup();
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', q));
  if (!blob) throw new Error('compress');
  return blob;
}

const photoCache = new Map(); // id -> URL temporal de la foto
const photoLoading = new Map();
function loadPhotoUrl(id) {
  if (photoCache.has(id)) return Promise.resolve(photoCache.get(id));
  if (!photoLoading.has(id)) {
    photoLoading.set(id, getPhoto(id)
      .then((r) => { const u = r && r.blob ? URL.createObjectURL(r.blob) : null; if (u) photoCache.set(id, u); return u; })
      .catch(() => null)
      .finally(() => photoLoading.delete(id)));
  }
  return photoLoading.get(id);
}
function usePhotoUrls(ids) {
  const list = ids || [];
  const key = list.join('|');
  const [, bump] = useState(0);
  useEffect(() => {
    let alive = true;
    list.forEach((id) => { if (id && !photoCache.has(id)) loadPhotoUrl(id).then(() => alive && bump((x) => x + 1)); });
    return () => { alive = false; };
  }, [key]);
  return list.map((id) => (id ? photoCache.get(id) || null : null));
}

const ViewerCtx = createContext(() => { });

function Thumbs({ ids, size = 72, className = '' }) {
  const open = useContext(ViewerCtx);
  const urls = usePhotoUrls(ids);
  if (!ids || !ids.length) return null;
  const ok = urls.filter(Boolean);
  return (
    <div className={'flex gap-2 overflow-x-auto no-bar ' + className}>
      {ids.map((id, i) => (
        <button key={id} onClick={(e) => { e.stopPropagation(); if (urls[i]) open(ok, ok.indexOf(urls[i])); }}
          className="shrink-0 rounded-2xl overflow-hidden bg-black/10 active:scale-95 transition" style={{ width: size, height: size }}
          aria-label={`Ver foto ${i + 1} a pantalla completa`}>
          {urls[i] ? <img src={urls[i]} alt="" draggable={false} className="w-full h-full object-cover" />
            : <span className="w-full h-full grid place-items-center opacity-50"><Icon n="image" s={20} /></span>}
        </button>
      ))}
    </div>
  );
}

// Visor a pantalla completa con zoom (pellizcar, doble toque, rueda del ratón) y deslizar entre fotos
function PhotoViewer({ urls, index, onClose }) {
  const [i, setI] = useState(Math.min(index, urls.length - 1));
  const [zoomed, setZoomed] = useState(false);
  const boxRef = useRef(null), imgRef = useRef(null);
  const st = useRef({ s: 1, x: 0, y: 0 });
  const ptrs = useRef(new Map());
  const g = useRef(null), lastTap = useRef(0);
  const many = urls.length > 1;

  const apply = (anim, extraX = 0) => {
    const el = imgRef.current; if (!el) return;
    const { s, x, y } = st.current;
    el.style.transition = anim ? 'transform .22s ease' : 'none';
    el.style.transform = `translate(${x + extraX}px, ${y}px) scale(${s})`;
    setZoomed(s > 1.01);
  };
  const clamp = () => {
    const el = imgRef.current, box = boxRef.current; if (!el || !box) return;
    const { s } = st.current;
    if (s <= 1) { st.current = { s: 1, x: 0, y: 0 }; return; }
    const mx = Math.max(0, (el.offsetWidth * s - box.clientWidth) / 2), my = Math.max(0, (el.offsetHeight * s - box.clientHeight) / 2);
    st.current.x = Math.min(mx, Math.max(-mx, st.current.x));
    st.current.y = Math.min(my, Math.max(-my, st.current.y));
  };
  const zoomAt = (ns, cx, cy) => {
    const { s, x, y } = st.current;
    ns = Math.min(6, Math.max(1, ns));
    const k = ns / s;
    st.current = { s: ns, x: cx - (cx - x) * k, y: cy - (cy - y) * k };
    clamp();
  };
  const go = (d) => setI((v) => (v + d + urls.length) % urls.length);
  useEffect(() => { st.current = { s: 1, x: 0, y: 0 }; apply(false); }, [i]);
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'ArrowRight' && many) go(1);
      if (e.key === 'ArrowLeft' && many) go(-1);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [many]);

  const rel = (e) => { const r = boxRef.current.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  const begin = () => {
    const pts = [...ptrs.current.values()], base = { ...st.current };
    if (pts.length >= 2) { const [a, b] = pts; g.current = { pinch: true, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], base }; }
    else if (pts.length === 1) g.current = { pinch: false, p: pts[0], base };
    else g.current = null;
  };
  const down = (e) => {
    try { boxRef.current.setPointerCapture(e.pointerId); } catch { }
    ptrs.current.set(e.pointerId, rel(e));
    if (ptrs.current.size === 1) {
      const now = Date.now();
      if (now - lastTap.current < 300) {
        lastTap.current = 0;
        const [cx, cy] = rel(e);
        if (st.current.s > 1.01) st.current = { s: 1, x: 0, y: 0 }; else zoomAt(2.5, cx, cy);
        apply(true); g.current = null; return;
      }
      lastTap.current = now;
    }
    begin();
  };
  const move = (e) => {
    if (!ptrs.current.has(e.pointerId)) return;
    ptrs.current.set(e.pointerId, rel(e));
    const G = g.current; if (!G) return;
    const pts = [...ptrs.current.values()];
    if (G.pinch && pts.length >= 2) {
      const [a, b] = pts;
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      st.current = { ...G.base };
      zoomAt(G.base.s * d / G.d, G.c[0], G.c[1]);
      st.current.x += c[0] - G.c[0]; st.current.y += c[1] - G.c[1];
      clamp(); apply(false);
    } else if (!G.pinch && pts.length === 1) {
      const dx = pts[0][0] - G.p[0], dy = pts[0][1] - G.p[1];
      if (G.base.s > 1.01) { st.current = { ...G.base, x: G.base.x + dx, y: G.base.y + dy }; clamp(); apply(false); }
      else if (many) apply(false, dx);
    }
  };
  const up = (e) => {
    const G = g.current;
    const last = ptrs.current.get(e.pointerId);
    ptrs.current.delete(e.pointerId);
    if (G && !G.pinch && G.base.s <= 1.01 && ptrs.current.size === 0 && last) {
      const dx = last[0] - G.p[0];
      if (many && Math.abs(dx) > 60) { g.current = null; go(dx < 0 ? 1 : -1); return; }
      apply(true);
    }
    if (st.current.s < 1.01) { st.current = { s: 1, x: 0, y: 0 }; apply(true); }
    begin();
  };
  const wheel = (e) => { const [cx, cy] = rel(e); zoomAt(st.current.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), cx, cy); apply(false); };

  return (
    <div className="fixed inset-0 z-[90] bg-black text-white fade-in" role="dialog" aria-label="Foto a pantalla completa">
      <div ref={boxRef} className="absolute inset-0 flex items-center justify-center overflow-hidden select-none" style={{ touchAction: 'none' }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}>
        <img ref={imgRef} src={urls[i]} alt={`Foto ${i + 1}`} draggable={false} className="max-w-full max-h-full object-contain will-change-transform" />
      </div>
      <div className="absolute top-0 inset-x-0 flex items-center justify-between p-2 bg-gradient-to-b from-black/60 to-transparent" style={{ paddingTop: 'max(8px, env(safe-area-inset-top))' }}>
        <span className="pl-3 text-[15px] tabular-nums opacity-85">{many ? `${i + 1} / ${urls.length}` : ''}</span>
        <button aria-label="Cerrar" onClick={onClose} className="w-12 h-12 grid place-items-center rounded-full bg-white/15 active:scale-95 transition"><Icon n="x" s={24} /></button>
      </div>
      {many && !zoomed && (
        <>
          <button aria-label="Foto anterior" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-12 grid place-items-center rounded-full bg-white/15"><Icon n="left" s={26} /></button>
          <button aria-label="Foto siguiente" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 grid place-items-center rounded-full bg-white/15"><Icon n="right" s={26} /></button>
        </>
      )}
      {!zoomed && <p className="absolute bottom-0 inset-x-0 text-center text-[13px] text-white/60 pb-5 pointer-events-none">Pellizca o toca dos veces para hacer zoom</p>}
    </div>
  );
}

/* Botones rápidos de cada nota: editar, WhatsApp y Google Calendar */
function NoteActions({ n, tags, onEdit, color = 'var(--on)', border = 'var(--line)' }) {
  const cls = 'h-10 px-3 rounded-full inline-flex items-center gap-1.5 text-[13px] font-semibold border active:scale-95 transition';
  const st = { borderColor: border, color };
  return (
    <div className="flex flex-wrap gap-2">
      {onEdit && <button onClick={onEdit} className={cls} style={st}><Icon n="pencil" s={15} />Editar</button>}
      <a href={waLink(n, tags)} target="_blank" rel="noopener noreferrer" className={cls} style={st} aria-label="Enviar por WhatsApp">
        <Icon n="chat" s={16} />WhatsApp
      </a>
      <a href={gcalLink(n, tags)} target="_blank" rel="noopener noreferrer" className={cls} style={st} aria-label="Añadir a Google Calendar">
        <Icon n="calplus" s={16} />Google Calendar
      </a>
    </div>
  );
}

/* ───────────── Repetición ───────────── */
const REPEATS = [['', 'No repetir'], ['daily', 'Cada día'], ['weekly', 'Cada semana'], ['monthly', 'Cada mes'], ['yearly', 'Cada año']];
const repeatLabel = (r) => (REPEATS.find((x) => x[0] === r) || [])[1] || '';
// Próxima fecha de una tarea repetitiva (los meses cortos se ajustan al último día)
function nextDate(dateStr, rule, anchorDay) {
  const d = parseYmd(dateStr);
  if (rule === 'daily') return ymd(addDays(d, 1));
  if (rule === 'weekly') return ymd(addDays(d, 7));
  if (rule === 'monthly' || rule === 'yearly') {
    const day = anchorDay || d.getDate();
    const y = d.getFullYear() + (rule === 'yearly' ? 1 : 0);
    const m = d.getMonth() + (rule === 'monthly' ? 1 : 0);
    const last = new Date(y, m + 1, 0).getDate();
    return ymd(new Date(y, m, Math.min(day, last)));
  }
  return null;
}

/* ───────────── Checklist ───────────── */
// Convierte las líneas «- algo», «* algo», «[ ] algo» o «[x] algo» en casillas
function splitChecklist(text) {
  const items = [], rest = [];
  String(text || '').split('\n').forEach((line) => {
    const m = line.match(/^\s*(?:[-*•]|\[( |x|X)?\])\s+(.+)$/);
    if (m && m[2].trim()) items.push({ id: uid(), text: m[2].trim(), done: /x/i.test(m[1] || '') });
    else rest.push(line);
  });
  return { text: rest.join('\n').trim(), items };
}

// Acciones sobre notas accesibles desde cualquier tarjeta
const OpsCtx = createContext({ toggleItem: () => { }, postpone: () => { } });

function ChecklistView({ n, color, sub, bg, readOnly }) {
  const ops = useContext(OpsCtx);
  const items = n.checklist || [];
  if (!items.length) return null;
  const doneN = items.filter((i) => i.done).length;
  return (
    <div className="mt-2" onClick={(e) => e.stopPropagation()}>
      <p className="text-[12px] font-semibold tabular-nums" style={{ color: sub }}>{doneN}/{items.length} completados</p>
      <ul className="mt-0.5">
        {items.map((it) => (
          <li key={it.id}>
            <button disabled={readOnly} onClick={() => ops.toggleItem(n.id, it.id)} aria-pressed={it.done}
              className="w-full flex items-start gap-3 py-[7px] text-left disabled:cursor-default">
              <span className="mt-[1px] w-[22px] h-[22px] rounded-[7px] border-2 grid place-items-center shrink-0 transition-colors"
                style={it.done ? { background: color, borderColor: color, color: bg } : { borderColor: sub }}>
                {it.done && <Icon n="check" s={14} sw={3.4} />}
              </span>
              <span className={'flex-1 min-w-0 text-[15px] leading-snug break-words transition-opacity ' + (it.done ? 'line-through opacity-55' : '')}>{it.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Audio ───────────── */
const fmtSec = (s) => `${Math.floor((s || 0) / 60)}:${pad(Math.floor((s || 0) % 60))}`;
const audioCache = new Map();
function loadAudioUrl(id) {
  if (audioCache.has(id)) return Promise.resolve(audioCache.get(id));
  return getAudio(id).then((r) => { const u = r && r.blob ? URL.createObjectURL(r.blob) : null; if (u) audioCache.set(id, u); return u; }).catch(() => null);
}
// Ids de fotos/audios recién guardados: la limpieza automática no los toca
const freshMedia = new Set();

function AudioClip({ id, url, dur, onRemove }) {
  const [src, setSrc] = useState(url || (id && audioCache.get(id)) || null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const aRef = useRef(null);
  useEffect(() => { if (!src && id) loadAudioUrl(id).then((u) => u && setSrc(u)); }, [id]);
  useEffect(() => () => { try { aRef.current && aRef.current.pause(); } catch { } }, []);
  const total = dur || 0;
  const pct = total ? Math.min(100, (t / total) * 100) : 0;
  const toggle = (e) => {
    e.stopPropagation();
    const a = aRef.current; if (!a || !src) return;
    if (a.paused) a.play().catch(() => { }); else a.pause();
  };
  const seek = (e) => {
    e.stopPropagation();
    const a = aRef.current; if (!a || !total) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * total));
    setT(a.currentTime);
  };
  return (
    <div className="audio-clip" onClick={(e) => e.stopPropagation()}>
      <button onClick={toggle} disabled={!src} aria-label={playing ? 'Pausar audio' : 'Reproducir audio'}
        className="w-9 h-9 rounded-full grid place-items-center shrink-0 bg-[var(--p)] text-[var(--onp)] active:scale-90 transition disabled:opacity-40">
        <Icon n={playing ? 'pause' : 'play'} s={16} />
      </button>
      <button onClick={seek} aria-label="Posición del audio" className="flex-1 h-9 flex items-center min-w-[60px]">
        <span className="audio-track"><span style={{ width: pct + '%' }} /></span>
      </button>
      <span className="text-[12px] tabular-nums opacity-75 w-9 text-right shrink-0">{fmtSec(playing || t ? t : total)}</span>
      {onRemove && <button onClick={(e) => { e.stopPropagation(); onRemove(); }} aria-label="Quitar audio" className="w-8 h-8 -mr-1 grid place-items-center rounded-full opacity-70"><Icon n="x" s={16} /></button>}
      {src && <audio ref={aRef} src={src} preload="metadata" className="hidden"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setT(0); }} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} />}
    </div>
  );
}
function AudioList({ audios, className = 'mt-3' }) {
  if (!audios || !audios.length) return null;
  return <div className={'grid gap-2 ' + className}>{audios.map((a) => <AudioClip key={a.id} id={a.id} dur={a.dur} />)}</div>;
}

/* ───────────── Deslizar filas ───────────── */
const buzz = (ms = 30) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { } };
// Derecha: Hecha · Izquierda: botones «Mañana» y «Eliminar»
function SwipeRow({ onDone, onTomorrow, onDelete, round = '', bg, children }) {
  const [dx, setDx] = useState(0);
  const [anim, setAnim] = useState(false);
  const [open, setOpen] = useState(false);
  const st = useRef(null), moved = useRef(false), ref = useRef(null);
  const OPEN = 176, DONE = 96;
  const down = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    st.current = { x: e.clientX, y: e.clientY, base: open ? -OPEN : 0, drag: false, buzzed: false };
    moved.current = false;
  };
  const move = (e) => {
    const s = st.current; if (!s) return;
    const ddx = e.clientX - s.x, ddy = e.clientY - s.y;
    if (!s.drag) {
      if (Math.abs(ddx) > 10 && Math.abs(ddx) > Math.abs(ddy) * 1.3) {
        s.drag = true; moved.current = true; setAnim(false);
        try { ref.current.setPointerCapture(e.pointerId); } catch { }
      } else if (Math.abs(ddy) > 10) { st.current = null; return; } else return;
    }
    const v = Math.max(-OPEN - 30, Math.min(150, s.base + ddx));
    if (v > DONE && !s.buzzed) { buzz(); s.buzzed = true; }
    if (v <= DONE) s.buzzed = false;
    setDx(v);
  };
  const up = () => {
    const s = st.current; st.current = null;
    if (!s || !s.drag) return;
    setAnim(true);
    if (dx > DONE) { buzz(); setDx(600); setTimeout(onDone, 180); }
    else if (dx < -56) { if (!open) buzz(15); setDx(-OPEN); setOpen(true); }
    else { setDx(0); setOpen(false); }
  };
  const close = () => { setAnim(true); setDx(0); setOpen(false); };
  const act = (fn) => (e) => { e.stopPropagation(); buzz(); close(); fn(); };
  return (
    <div className={'relative overflow-hidden ' + round}>
      {dx > 0 && (
        <div className="absolute inset-0 flex items-center pl-5 gap-2 text-white text-[15px] font-semibold transition-colors"
          style={{ background: dx > DONE ? '#2e7d32' : '#81c784' }}>
          <Icon n="check" s={22} sw={2.6} />Hecha
        </div>
      )}
      {dx < 0 && (
        <div className="absolute inset-y-0 right-0 flex" style={{ width: OPEN }}>
          <button onClick={act(onTomorrow)} className="flex-1 bg-[#1E88E5] text-white flex flex-col items-center justify-center gap-1 text-[12px] font-semibold">
            <Icon n="skip" s={20} />Mañana
          </button>
          <button onClick={act(onDelete)} className="flex-1 bg-[#E53935] text-white flex flex-col items-center justify-center gap-1 text-[12px] font-semibold">
            <Icon n="trash" s={20} />Eliminar
          </button>
        </div>
      )}
      <div ref={ref} className="relative"
        style={{ transform: `translateX(${dx}px)`, transition: anim ? 'transform .22s ease' : 'none', touchAction: 'pan-y', background: bg }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClickCapture={(e) => {
          if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false; return; }
          if (open) { e.stopPropagation(); e.preventDefault(); close(); }
        }}>
        {children}
      </div>
    </div>
  );
}

/* ───────────── Texto de las fotos (OCR, se carga solo cuando hace falta) ───────────── */
let ocrWorkerP = null;
async function ocrImage(blob) {
  if (!ocrWorkerP) {
    ocrWorkerP = import('tesseract.js')
      .then((T) => (T.createWorker || T.default.createWorker)('spa', 1, { logger: () => { } }));
    ocrWorkerP.catch(() => { ocrWorkerP = null; });
  }
  const w = await ocrWorkerP;
  const { data } = await w.recognize(blob);
  return ((data && data.text) || '').replace(/\s+/g, ' ').trim().slice(0, 4000);
}
function ocrRelease() {
  const p = ocrWorkerP; ocrWorkerP = null;
  if (p) p.then((w) => w.terminate()).catch(() => { });
}

/* ───────────── Búsqueda ───────────── */
function noteHay(n, tags) {
  const tag = tags.find((t) => t.id === n.tagId);
  return {
    main: [n.text, ...(n.checklist || []).map((i) => i.text), tag ? tag.name : '', n.priority && PRIO[n.priority] ? PRIO[n.priority].label : ''].filter(Boolean).join(' · '),
    ocr: Object.values(n.ocr || {}).filter(Boolean).join(' · '),
  };
}
function snippet(src, i, len) {
  const a = Math.max(0, i - 28), b = Math.min(src.length, i + len + 60);
  return { pre: (a > 0 ? '…' : '') + src.slice(a, i), hit: src.slice(i, i + len), post: src.slice(i + len, b) + (b < src.length ? '…' : '') };
}

/* ───────────── Analizador de fechas y horas en español ───────────── */
const L = '(?<![\\p{L}\\d])', R = '(?![\\p{L}\\d])';
const WORDNUM = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
const WD = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
const MES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 };
const HOUR = '(\\d{1,2}|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)';
const RX = {
  time: new RegExp(L + '(?:a|sobre|hacia|para)\\s+las?\\s+' + HOUR + '(?:\\s*[:.h]\\s*(\\d{2}))?(?:\\s*(?:h|hrs?|horas?)' + R + ')?' +
    '(\\s+y\\s+media|\\s+y\\s+cuarto|\\s+menos\\s+cuarto)?' +
    '(\\s+(?:de\\s+la\\s+(?:mañana|manana|tarde|noche|madrugada)|am|pm|a\\.\\s?m\\.|p\\.\\s?m\\.))?' + R, 'iu'),
  noon: new RegExp(L + '(?:a|al)\\s+mediod[ií]a' + R, 'iu'),
  pasado: new RegExp(L + 'pasado\\s+ma[ñn]ana' + R, 'iu'),
  manana: new RegExp(L + '(?<!(?:la|esta)\\s+)ma[ñn]ana' + R, 'iu'),
  hoy: new RegExp(L + '(?:hoy|esta\\s+tarde|esta\\s+noche)' + R, 'iu'),
  wd: new RegExp(L + '(?:(?:el|este|esta)\\s+)?(?:pr[oó]ximo\\s+)?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)(?:\\s+que\\s+viene|\\s+pr[oó]ximo)?' + R, 'iu'),
  dm: new RegExp(L + '(?:el\\s+)?(\\d{1,2})\\s+de\\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)' + R, 'iu'),
};

function parseES(text, now = new Date()) {
  let t = text, date = null, time = null;
  const found = [];
  const take = (re, fn) => {
    const m = t.match(re);
    if (!m) return;
    if (fn(m) === false) return;
    t = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length);
    found.push(m[0].trim());
  };
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  take(RX.time, (m) => {
    let h = WORDNUM[norm(m[1])] ?? Number(m[1]);
    let mi = m[2] ? Number(m[2]) : 0;
    const frac = norm(m[3] || '');
    if (frac.includes('media')) mi = 30;
    else if (frac.includes('menos')) { h -= 1; mi = 45; }
    else if (frac.includes('cuarto')) mi = 15;
    const suf = norm(m[4] || '');
    if (/tarde|noche|p\.?\s?m/.test(suf) && h < 12) h += 12;
    if (/manana|madrugada|a\.?\s?m/.test(suf) && h === 12) h = 0;
    if (h < 0) h = 23;
    if (h > 23 || mi > 59) return false;
    time = `${pad(h)}:${pad(mi)}`;
  });
  if (!time) take(RX.noon, () => { time = '12:00'; });

  take(RX.pasado, () => { date = addDays(today, 2); });
  if (!date) take(RX.manana, () => { date = addDays(today, 1); });
  if (!date) take(RX.hoy, () => { date = today; });
  if (!date) take(RX.wd, (m) => {
    const target = WD[norm(m[1])];
    let diff = (target - today.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    date = addDays(today, diff);
  });
  if (!date) take(RX.dm, (m) => {
    const d = Number(m[1]), mo = MES[norm(m[2])];
    let c = new Date(today.getFullYear(), mo, d);
    if (c.getMonth() !== mo) return false;
    if (c < today) c = new Date(today.getFullYear() + 1, mo, d);
    date = c;
  });

  let clean = t.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1')
    .replace(/^[\s,;:.\-]+/, '').replace(/[\s,;:\-]+$/, '');
  if (found.length && /\s$/.test(text) && clean) clean += ' ';
  return { text: clean, date, time, found };
}

/* ───────────── Persistencia ───────────── */
function useStored(key, init) {
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem('agenda.' + key);
      return r != null ? JSON.parse(r) : init;
    } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem('agenda.' + key, JSON.stringify(v)); } catch { } }, [key, v]);
  return [v, setV];
}

/* ───────────── Piezas pequeñas ───────────── */
const Dot = ({ c, s = 10 }) => <span className="inline-block rounded-full shrink-0" style={{ width: s, height: s, background: c || '#9aa0b0' }} />;

function IconBtn({ label, onClick, children, className = '' }) {
  return (
    <button aria-label={label} title={label} onClick={onClick}
      className={'relative w-11 h-11 grid place-items-center rounded-full text-[var(--on)] hover:bg-[var(--s2)] active:scale-95 transition ' + className}>
      {children}
    </button>
  );
}

function TopBar({ title, onBack, right }) {
  return (
    <div className="flex items-center gap-1 px-2 pt-3 pb-2 shrink-0">
      <IconBtn label="Volver" onClick={onBack}><Icon n="back" /></IconBtn>
      <h2 className="flex-1 text-[22px] font-semibold tracking-tight truncate">{title}</h2>
      {right}
    </div>
  );
}

function Sheet({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 fade-in" onClick={onClose}>
      <div className="w-full bg-[var(--s)] rounded-t-[28px] p-5 pb-6 sheet-up max-h-[90%] overflow-y-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="w-10 h-1 rounded-full bg-[var(--line)] mx-auto mb-4" />
        <h3 className="text-[20px] font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function Empty({ icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center text-center px-8 py-12 text-[var(--on2)]">
      <div className="w-16 h-16 rounded-[22px] bg-[var(--s1)] grid place-items-center mb-4 text-[var(--p)]"><Icon n={icon} s={28} /></div>
      <p className="text-[17px] font-semibold text-[var(--on)]">{title}</p>
      {body && <p className="mt-1 text-[15px]">{body}</p>}
      {action}
    </div>
  );
}

function Fab({ onClick }) {
  return (
    <button aria-label="Nueva nota" onClick={onClick}
      className="absolute right-5 bottom-6 z-20 w-16 h-16 rounded-[20px] bg-[var(--pc)] text-[var(--onpc)] grid place-items-center shadow-lg active:scale-95 transition">
      <Icon n="plus" s={28} />
    </button>
  );
}

/* Tarjeta de tarea (calendario y pendientes) */
function TaskCard({ n, tags, dark, onDone, onDelete, onEdit, showTime }) {
  const c = colorOf(n, tags), th = cardTheme(c, dark);
  const tag = tags.find((t) => t.id === n.tagId);
  return (
    <div className="rounded-[24px] p-4 flex gap-3 border pop-in" style={{ background: th.bg, color: th.fg, borderColor: th.border }}>
      {showTime && (
        <div className="w-[58px] shrink-0 text-right tabular-nums pt-0.5">
          {n.time ? <span className="text-[18px] font-semibold leading-none whitespace-nowrap">{n.time}</span>
            : <span className="text-[13px] font-medium leading-tight" style={{ color: th.sub }}>Todo el día</span>}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[16px] leading-snug break-words whitespace-pre-wrap">{n.text}</p>
        <ChecklistView n={n} color={th.fg} sub={th.sub} bg={th.bg} />
        <Thumbs ids={n.photos} size={76} className="mt-3" />
        <AudioList audios={n.audios} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[13px]" style={{ color: th.sub }}>
          {n.repeat && <span className="inline-flex items-center gap-1"><Icon n="repeat" s={14} />{repeatLabel(n.repeat)}</span>}
          {tag && <span className="inline-flex items-center gap-1.5"><Dot c={tag.color} s={8} />{tag.name}</span>}
          {n.priority && !n.date && <span className="inline-flex items-center gap-1.5"><Dot c={PRIO[n.priority].color} s={8} />{PRIO[n.priority].label}</span>}
          {n.date && n.time && n.alert != null && <span className="inline-flex items-center gap-1"><Icon n="bell" s={14} />{alertLabel(n.alert)}</span>}
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={onDone} className="h-11 px-4 rounded-full inline-flex items-center gap-1.5 text-[14px] font-semibold active:scale-95 transition" style={{ background: th.fg, color: th.bg }}>
            <Icon n="check" s={18} />Hecha
          </button>
          <button onClick={onDelete} className="h-11 px-4 rounded-full inline-flex items-center gap-1.5 text-[14px] font-medium border active:scale-95 transition" style={{ borderColor: th.sub, color: th.fg }}>
            <Icon n="trash" s={17} />Eliminar
          </button>
        </div>
        <div className="mt-2"><NoteActions n={n} tags={tags} onEdit={onEdit} color={th.fg} border={th.sub} /></div>
      </div>
    </div>
  );
}

/* ───────────── Pantalla principal ───────────── */
function Home({ go, notes, tags, mode, cycleTheme, doneCount, newNote }) {
  const now = new Date(), today = ymd(now);
  const pend = notes.filter((n) => !n.date).length;
  const todays = notes.filter((n) => n.date === today).sort(byTime);
  const upcoming = notes.filter((n) => n.date && n.date > today).length;
  const dateStr = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const month = now.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
  const modeLabel = { system: 'Tema: sistema', light: 'Tema: claro', dark: 'Tema: oscuro' }[mode];
  return (
    <div className="flex-1 overflow-y-auto px-5 pb-10">
      <header className="flex items-start justify-between pt-7 pb-5">
        <div>
          <h1 className="text-[36px] font-bold leading-none tracking-tight">Mi agenda</h1>
          <p className="mt-2 text-[16px] text-[var(--on2)] first-letter:uppercase">{dateStr}</p>
        </div>
        <div className="flex -mr-2">
          <IconBtn label="Tareas hechas" onClick={() => go('done')}>
            <Icon n="history" />
            {doneCount > 0 && <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--p)] text-[var(--onp)] text-[11px] font-bold grid place-items-center">{doneCount > 99 ? '99+' : doneCount}</span>}
          </IconBtn>
          <IconBtn label={modeLabel + ' (cambiar)'} onClick={cycleTheme}>
            <Icon n={mode === 'system' ? 'monitor' : mode === 'dark' ? 'moon' : 'sun'} />
          </IconBtn>
          <IconBtn label="Ajustes y copia de seguridad" onClick={() => go('settings')}><Icon n="settings" /></IconBtn>
        </div>
      </header>

      <button onClick={() => go('search')} className="w-full h-12 mb-4 px-4 rounded-full bg-[var(--s1)] border border-[var(--line)] flex items-center gap-3 text-[var(--on2)] text-[16px] active:scale-[.99] transition">
        <Icon n="search" s={20} />Buscar en toda la agenda
      </button>

      <div className="grid gap-3">
        <button onClick={() => go('calendar')} className="home-card bg-[var(--pc)] text-[var(--onpc)]">
          <span className="w-[72px] h-[78px] rounded-[18px] bg-[var(--s)] text-[var(--on)] flex flex-col items-center justify-center shadow-sm shrink-0">
            <span className="text-[12px] font-semibold uppercase text-[var(--p)] leading-none">{month}</span>
            <span className="text-[34px] font-bold leading-none mt-1 tabular-nums">{now.getDate()}</span>
          </span>
          <span className="flex-1 text-left">
            <span className="block text-[22px] font-semibold leading-tight">Calendario</span>
            <span className="block text-[15px] opacity-80 mt-1">{todays.length ? `${todays.length} hoy` : 'Nada hoy'} · {upcoming} próximas</span>
          </span>
          <Icon n="right" className="opacity-60" />
        </button>

        <button onClick={newNote} className="home-card bg-[var(--p)] text-[var(--onp)] min-h-[132px]">
          <span className="w-14 h-14 rounded-[18px] bg-white/20 grid place-items-center shrink-0"><Icon n="pen" s={28} /></span>
          <span className="flex-1 text-left">
            <span className="block text-[24px] font-semibold leading-tight">Nueva nota</span>
            <span className="block text-[15px] opacity-85 mt-1">Escribe o dicta: «llamar a Ana mañana a las 10»</span>
          </span>
          <span className="w-12 h-12 rounded-full bg-white/20 grid place-items-center shrink-0"><Icon n="mic" s={22} /></span>
        </button>

        <button onClick={() => go('pending')} className="home-card bg-[var(--s1)] text-[var(--on)] border border-[var(--line)]">
          <span className="w-14 h-14 rounded-[18px] bg-[var(--s2)] grid place-items-center shrink-0 text-[var(--p)]"><Icon n="list" s={26} /></span>
          <span className="flex-1 text-left">
            <span className="block text-[20px] font-semibold leading-tight">Pendientes en cualquier momento</span>
            <span className="block text-[15px] text-[var(--on2)] mt-1">Tareas activas sin fecha</span>
          </span>
          <span className="text-[44px] font-bold leading-none tabular-nums text-[var(--p)]">{pend}</span>
        </button>
      </div>

      <section className="mt-8">
        <h2 className="text-[15px] font-semibold text-[var(--on2)] mb-2 px-1">Hoy</h2>
        {todays.length === 0 ? (
          <p className="px-1 text-[15px] text-[var(--on2)]">Sin nada programado para hoy.</p>
        ) : (
          <div className="rounded-[24px] bg-[var(--s1)] divide-y divide-[var(--line)] overflow-hidden">
            {todays.slice(0, 4).map((n) => (
              <button key={n.id} onClick={() => go('calendar')} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <span className="w-[48px] tabular-nums font-semibold text-[15px] whitespace-nowrap">{n.time || '—'}</span>
                <Dot c={colorOf(n, tags)} />
                <span className="flex-1 truncate text-[15px]">{n.text}</span>
                {n.repeat && <Icon n="repeat" s={14} className="text-[var(--on2)] shrink-0" />}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ───────────── Etiquetas ───────────── */
function TagChip({ tag, selected, onTap, onEdit }) {
  const timer = useRef(null), lp = useRef(false);
  const down = () => {
    lp.current = false;
    timer.current = setTimeout(() => { lp.current = true; onEdit(); try { navigator.vibrate && navigator.vibrate(15); } catch { } }, 500);
  };
  const up = () => clearTimeout(timer.current);
  const style = selected ? { background: tag.color, borderColor: tag.color, color: textOn(tag.color) } : {};
  return (
    <div className="flex items-center shrink-0 rounded-full border border-[var(--line)] h-11 bg-[var(--s)] transition" style={style}>
      <button onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()} onClick={() => { if (!lp.current) onTap(); }}
        className="h-full pl-3 pr-4 inline-flex items-center gap-2 text-[15px] font-medium select-none" aria-pressed={selected}>
        {!selected && <Dot c={tag.color} />}{tag.name}
      </button>
      {selected && (
        <button aria-label={'Editar ' + tag.name} onClick={onEdit} className="h-full pr-3 pl-0.5 opacity-90">
          <Icon n="pencil" s={16} />
        </button>
      )}
    </div>
  );
}

function TagEditor({ init, onSave, onDelete, onClose }) {
  const [name, setName] = useState(init.name || '');
  const [color, setColor] = useState(init.color || PALETTE[4]);
  const [sure, setSure] = useState(false);
  const ok = name.trim().length > 0;
  return (
    <Sheet title={init.id ? 'Editar etiqueta' : 'Nueva etiqueta'} onClose={onClose}>
      <div className="flex items-center gap-3 mb-4">
        <span className="h-11 px-4 rounded-full inline-flex items-center text-[15px] font-semibold" style={{ background: color, color: textOn(color) }}>{name.trim() || 'Vista previa'}</span>
      </div>
      <label className="block text-[13px] font-medium text-[var(--on2)] mb-1" htmlFor="tagname">Nombre</label>
      <input id="tagname" autoFocus value={name} maxLength={24} onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && ok) onSave({ ...init, name: name.trim(), color }); }}
        placeholder="p. ej. Gimnasio" className="w-full h-12 px-4 rounded-2xl bg-[var(--s1)] border border-[var(--line)] text-[16px] outline-none focus:border-[var(--p)]" />
      <p className="text-[13px] font-medium text-[var(--on2)] mt-5 mb-2">Color</p>
      <div className="grid grid-cols-6 gap-3">
        {PALETTE.map((c) => (
          <button key={c} aria-label={'Color ' + c} onClick={() => setColor(c)}
            className="aspect-square rounded-full grid place-items-center transition active:scale-90"
            style={{ background: c, boxShadow: color === c ? `0 0 0 3px var(--s), 0 0 0 5px ${c}` : 'none' }}>
            {color === c && <Icon n="check" s={18} className={textOn(c) === '#ffffff' ? 'text-white' : 'text-black'} />}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-7">
        {init.id && (
          <button onClick={() => (sure ? onDelete(init.id) : setSure(true))}
            className={'h-12 px-4 rounded-full inline-flex items-center gap-1.5 text-[15px] font-medium ' + (sure ? 'bg-[#E53935] text-white' : 'text-[#d32f2f]')}>
            <Icon n="trash" s={18} />{sure ? '¿Borrar?' : 'Borrar'}
          </button>
        )}
        <span className="flex-1" />
        <button onClick={onClose} className="h-12 px-5 rounded-full text-[15px] font-medium text-[var(--p)]">Cancelar</button>
        <button disabled={!ok} onClick={() => onSave({ ...init, name: name.trim(), color })}
          className="h-12 px-6 rounded-full bg-[var(--p)] text-[var(--onp)] text-[15px] font-semibold disabled:opacity-40">Guardar</button>
      </div>
    </Sheet>
  );
}

/* ───────────── Creación de nota ───────────── */
const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

function Composer({ tags, setTags, setNotes, dark, initialDate, editing, initial, onSaved, onClose }) {
  const E = editing || {};
  const [text, setText] = useState(editing ? E.text : (initial && initial.text) || '');
  const [date, setDate] = useState(editing ? E.date || '' : initialDate || '');
  const [time, setTime] = useState(editing ? E.time || '' : '');
  const [alertV, setAlertV] = useState(E.alert != null ? String(E.alert) : '15');
  const [prio, setPrio] = useState(E.priority || null);
  const [tagId, setTagId] = useState(E.tagId || null);
  const [from, setFrom] = useState(E.colorFrom || null);
  const [photos, setPhotos] = useState(() => (E.photos || []).map((id) => ({ key: id, id })));
  const [busy, setBusy] = useState(0);
  const [repeat, setRepeat] = useState(E.repeat || '');
  const [checklist, setChecklist] = useState(() => (E.checklist || []).map((i) => ({ ...i })));
  const [listMode, setListMode] = useState(!!(E.checklist && E.checklist.length));
  const [newItem, setNewItem] = useState('');
  const [audios, setAudios] = useState(() => (E.audios || []).map((a) => ({ key: a.id, id: a.id, dur: a.dur })));
  const [rec, setRec] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const mrRef = useRef(null), mrDiscard = useRef(false), itemRef = useRef(null);
  const savingRef = useRef(false);
  const openViewer = useContext(ViewerCtx);
  const savedUrls = usePhotoUrls(photos.map((p) => p.id || null));
  const photoUrls = photos.map((p, i) => p.url || savedUrls[i]);
  const [detected, setDetected] = useState(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [msg, setMsg] = useState('');
  const [editTag, setEditTag] = useState(null);
  const S = useRef({}); S.current = { text, date, time };
  const suppress = useRef(editing ? E.text : null), taRef = useRef(null), recRef = useRef(null);
  const today = ymd(new Date());

  useEffect(() => {
    const id = setTimeout(() => taRef.current && taRef.current.focus(), 80);
    if (initial && initial.files && initial.files.length) addFiles(initial.files);
    return () => { clearTimeout(id); try { recRef.current && recRef.current.abort(); } catch { } mrDiscard.current = true; stopRec(); };
  }, []);

  // ── Lista con casillas
  function addItem() {
    const v = newItem.trim(); if (!v) return;
    setChecklist((c) => [...c, { id: uid(), text: v, done: false }]); setNewItem('');
  }
  function toggleList() {
    if (listMode) {
      // Al desactivar, las casillas vuelven al texto como «- elemento»
      if (checklist.length) {
        const lines = checklist.map((i) => (i.done ? '[x] ' : '- ') + i.text).join('\n');
        suppress.current = null; setText((t) => (t.trim() ? t.trimEnd() + '\n' : '') + lines);
        setChecklist([]);
      }
      setListMode(false);
    } else {
      const r = splitChecklist(S.current.text);
      if (r.items.length) { suppress.current = r.text; setText(r.text); setChecklist((c) => [...c, ...r.items]); }
      setListMode(true);
      setTimeout(() => itemRef.current && itemRef.current.focus(), 50);
    }
  }
  function onTextChange(v) {
    suppress.current = null;
    // Escribir «- algo» y pulsar Intro lo convierte en casilla
    if (v.endsWith('\n')) {
      const r = splitChecklist(v);
      if (r.items.length) {
        setChecklist((c) => [...c, ...r.items]); setListMode(true); v = r.text;
        setTimeout(() => itemRef.current && itemRef.current.focus(), 30);
      }
    }
    setText(v);
  }

  // ── Grabadora de audio
  const MAX_REC = 300;
  async function startRec() {
    if (listening) { try { recRef.current && recRef.current.stop(); } catch { } }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { setMsg('Este navegador no permite grabar audio.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']
        .find((x) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
      const mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
      const chunks = [], t0 = Date.now();
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (mrRef.current) clearInterval(mrRef.current.timer);
        mrRef.current = null;
        const dur = Math.max(1, Math.round((Date.now() - t0) / 1000));
        const blob = new Blob(chunks, { type: mr.mimeType || type || 'audio/webm' });
        if (mrDiscard.current) return;
        setRec(false); setRecSec(0);
        if (blob.size > 0) setAudios((a) => [...a, { key: uid(), blob, url: URL.createObjectURL(blob), dur }]);
      };
      mr.start(1000);
      const timer = setInterval(() => {
        const sec = Math.floor((Date.now() - t0) / 1000);
        setRecSec(sec);
        if (sec >= MAX_REC) stopRec();
      }, 250);
      mrRef.current = { mr, timer }; mrDiscard.current = false;
      setRec(true); setRecSec(0); setMsg(''); buzz(20);
    } catch (e) {
      setRec(false);
      setMsg(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')
        ? 'Permiso de micrófono denegado. Actívalo en los ajustes del navegador.' : 'No se pudo empezar a grabar.');
    }
  }
  function stopRec() {
    try { const m = mrRef.current && mrRef.current.mr; if (m && m.state !== 'inactive') m.stop(); } catch { }
  }

  async function addFiles(list) {
    const files = Array.from(list || []).filter((f) => f && (!f.type || f.type.startsWith('image/')));
    if (!files.length) return;
    setBusy((b) => b + files.length);
    for (const f of files) {
      try {
        const blob = await compressImage(f);
        setPhotos((ps) => [...ps, { key: uid(), blob, url: URL.createObjectURL(blob) }]);
      } catch { setMsg('No se pudo leer una de las imágenes.'); }
      finally { setBusy((b) => b - 1); }
    }
  }
  function removePhoto(key) {
    setPhotos((ps) => ps.filter((p) => p.key !== key));
  }

  function applyParse(src) {
    const r = parseES(src);
    if (!r.found.length) { setText(src); return; }
    const prev = { text: src, date: S.current.date, time: S.current.time };
    let nd = r.date ? ymd(r.date) : S.current.date;
    if (r.time) { setTime(r.time); if (!nd) nd = today; }
    if (nd) setDate(nd);
    setText(r.text);
    setDetected({ found: r.found, prev });
    setMsg('');
  }

  // Detección mientras se escribe (con una pequeña pausa para no cortar «a las 1…0»)
  useEffect(() => {
    if (!text.trim() || text === suppress.current) return;
    const ms = /[\d:.]$/.test(text) ? 1500 : 750;
    const id = setTimeout(() => applyParse(text), ms);
    return () => clearTimeout(id);
  }, [text]);

  function undoDetect() {
    if (!detected) return;
    suppress.current = detected.prev.text;
    setText(detected.prev.text); setDate(detected.prev.date); setTime(detected.prev.time);
    setDetected(null);
    taRef.current && taRef.current.focus();
  }

  function toggleMic() {
    if (listening) { try { recRef.current && recRef.current.stop(); } catch { } return; }
    if (rec) { setMsg('Para la grabación de audio antes de dictar.'); return; }
    if (!SR) { setMsg('Este navegador no admite dictado. Usa el micrófono del teclado del móvil.'); return; }
    try {
      const r = new SR();
      r.lang = 'es-ES'; r.interimResults = true; r.continuous = true;
      r.onresult = (e) => {
        let fin = '', inter = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const s = e.results[i][0].transcript;
          if (e.results[i].isFinal) fin += s; else inter += s;
        }
        setInterim(inter);
        if (fin.trim()) applyParse((S.current.text.trimEnd() + ' ' + fin.trim()).trim());
      };
      r.onerror = (e) => {
        setListening(false);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setMsg('El micrófono está bloqueado aquí. Permite el acceso o usa el dictado del teclado.');
        else if (e.error === 'no-speech') setMsg('No te he oído. Vuelve a intentarlo.');
        else if (e.error !== 'aborted') setMsg('No se pudo dictar (' + e.error + ').');
      };
      r.onend = () => { setListening(false); setInterim(''); };
      r.start(); recRef.current = r; setListening(true); setMsg('');
    } catch (err) { setListening(false); setMsg('No se pudo iniciar el dictado en esta vista.'); }
  }

  async function save() {
    if (savingRef.current) return;
    if (busy > 0) { setMsg('Espera un momento, preparando las fotos…'); return; }
    if (rec) { setMsg('Pulsa «Parar» para terminar la grabación antes de guardar.'); return; }
    let t = S.current.text, d = S.current.date, tm = S.current.time;
    if (t !== suppress.current) {
      const r = parseES(t);
      if (r.found.length) { t = r.text; if (r.date) d = ymd(r.date); if (r.time) { tm = r.time; if (!d) d = today; } }
    }
    const sc = splitChecklist(t);
    t = sc.text;
    const items = [...checklist, ...sc.items, ...(newItem.trim() ? [{ id: uid(), text: newItem.trim(), done: false }] : [])]
      .map((i) => ({ ...i, text: i.text.trim() })).filter((i) => i.text);
    t = t.trim();
    if (!t && items.length) t = 'Lista';
    if (!t && audios.length) t = 'Nota de voz';
    if (!t && photos.length) t = 'Foto';
    if (!t) { setMsg('Escribe o dicta algo antes de guardar.'); taRef.current && taRef.current.focus(); return; }
    savingRef.current = true;
    try { recRef.current && recRef.current.abort(); } catch { }
    const ids = [];
    try {
      for (const p of photos) {
        if (p.id) { ids.push(p.id); continue; }
        const id = 'p-' + uid();
        freshMedia.add(id);
        await putPhoto({ id, blob: p.blob, createdAt: Date.now() });
        photoCache.set(id, p.url);
        ids.push(id);
      }
    } catch {
      savingRef.current = false;
      setMsg('No se pudieron guardar las fotos. Puede que el móvil esté sin espacio.');
      return;
    }
    const aud = [];
    try {
      for (const a of audios) {
        if (a.id) { aud.push({ id: a.id, dur: a.dur }); continue; }
        const id = 'a-' + uid();
        freshMedia.add(id);
        await putAudio({ id, blob: a.blob, dur: a.dur, createdAt: Date.now() });
        audioCache.set(id, a.url);
        aud.push({ id, dur: a.dur });
      }
    } catch {
      savingRef.current = false;
      setMsg('No se pudo guardar el audio. Puede que el móvil esté sin espacio.');
      return;
    }
    const keepOcr = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ids.includes(k)));
    const n = {
      ...E,
      id: editing ? E.id : uid(), text: t, date: d || null, time: d ? (tm || null) : null,
      alert: d && tm ? alertV : null, priority: d ? null : prio,
      tagId: tagId && tags.some((x) => x.id === tagId) ? tagId : null,
      colorFrom: from, photos: ids, audios: aud, checklist: items.length ? items : null,
      repeat: d && repeat ? repeat : null,
      rday: d && repeat ? (editing && E.rday && E.date === d ? E.rday : parseYmd(d).getDate()) : null,
      ocr: keepOcr(E.ocr), createdAt: editing ? E.createdAt : Date.now(),
    };
    setNotes((ns) => (editing && ns.some((x) => x.id === n.id)
      ? ns.map((x) => (x.id === n.id ? { ...n, ocr: keepOcr({ ...(x.ocr || {}), ...n.ocr }) } : x))
      : [...ns, n]));
    onSaved(n, editing);
  }

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
      if (e.key === 'Escape' && !editTag) onClose();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const color = colorOf({ tagId, priority: date ? null : prio, colorFrom: from }, tags);
  const th = cardTheme(color, dark);
  const hasDT = !!date && !!time, noDT = !date && !time;
  const chip = 'h-11 px-4 rounded-full border text-[15px] font-medium inline-flex items-center gap-2 shrink-0 transition active:scale-95';
  const chipOn = 'bg-[var(--p)] text-[var(--onp)] border-[var(--p)]';
  const chipOff = 'bg-[var(--s)] border-[var(--line)] text-[var(--on)]';

  function saveTag(t) {
    if (t.id) setTags((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: t.name, color: t.color } : x)));
    else { const nt = { id: uid(), name: t.name, color: t.color }; setTags((ts) => [...ts, nt]); setTagId(nt.id); setFrom('tag'); }
    setEditTag(null);
  }
  function deleteTag(id) {
    setTags((ts) => ts.filter((x) => x.id !== id));
    setNotes((ns) => ns.map((n) => (n.tagId === id ? { ...n, tagId: null } : n)));
    if (tagId === id) setTagId(null);
    setEditTag(null);
  }

  return (
    <div className="absolute inset-0 z-30 bg-[var(--s)] flex flex-col sheet-up">
      <div className="flex items-center gap-1 px-2 pt-3 pb-1 shrink-0">
        <IconBtn label="Cerrar" onClick={onClose}><Icon n="x" /></IconBtn>
        <h2 className="flex-1 text-[20px] font-semibold">{editing ? 'Editar nota' : 'Nueva nota'}</h2>
        <span className="text-[12px] text-[var(--on2)] pr-3 hidden sm:inline">Ctrl + Enter para guardar</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {/* Tarjeta con vista previa de color */}
        <div className="rounded-[28px] border p-4 transition-colors duration-300" style={{ background: th.bg, color: th.fg, borderColor: th.border }}>
          <textarea ref={taRef} value={text} rows={listMode ? 2 : 4}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder={listMode ? 'Título de la lista (opcional)' : '¿Qué tienes que recordar?'}
            className="w-full bg-transparent resize-none outline-none text-[19px] leading-snug placeholder:opacity-50"
            style={{ color: th.fg }} aria-label="Texto de la nota" />
          {interim && <p className="text-[16px] italic" style={{ color: th.sub }}>{interim}…</p>}
          {detected && (
            <div className="mt-2 flex items-center gap-2 flex-wrap text-[13px]" style={{ color: th.sub }}>
              <Icon n="sparkles" s={15} />
              <span className="flex-1 min-w-0">Detectado: {detected.found.map((f) => '«' + f + '»').join(', ')}</span>
              <button onClick={undoDetect} className="h-8 px-3 rounded-full border font-semibold" style={{ borderColor: th.sub, color: th.fg }}>Deshacer</button>
            </div>
          )}
          {(listMode || checklist.length > 0) && (
            <div className="mt-2 pt-1 border-t" style={{ borderColor: th.border }}>
              {checklist.map((it) => (
                <div key={it.id} className="flex items-center gap-2 min-h-[44px]">
                  <button aria-label={it.done ? 'Desmarcar' : 'Marcar'} aria-pressed={it.done}
                    onClick={() => setChecklist((c) => c.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))}
                    className="w-[22px] h-[22px] rounded-[7px] border-2 grid place-items-center shrink-0"
                    style={it.done ? { background: th.fg, borderColor: th.fg, color: th.bg } : { borderColor: th.sub }}>
                    {it.done && <Icon n="check" s={14} sw={3.4} />}
                  </button>
                  <input value={it.text} aria-label="Elemento de la lista"
                    onChange={(e) => setChecklist((c) => c.map((x) => (x.id === it.id ? { ...x, text: e.target.value } : x)))}
                    className={'flex-1 min-w-0 bg-transparent outline-none text-[17px] ' + (it.done ? 'line-through opacity-60' : '')} style={{ color: th.fg }} />
                  <button aria-label="Quitar elemento" onClick={() => setChecklist((c) => c.filter((x) => x.id !== it.id))} className="w-8 h-8 grid place-items-center rounded-full opacity-60"><Icon n="x" s={16} /></button>
                </div>
              ))}
              <div className="flex items-center gap-2 min-h-[44px]">
                <span className="w-[22px] grid place-items-center opacity-60 shrink-0"><Icon n="plus" s={18} /></span>
                <input ref={itemRef} value={newItem} onChange={(e) => setNewItem(e.target.value)} onBlur={addItem}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); addItem(); } }}
                  placeholder="Añadir elemento" enterKeyHint="next" aria-label="Añadir elemento a la lista"
                  className="flex-1 min-w-0 bg-transparent outline-none text-[17px] placeholder:opacity-50" style={{ color: th.fg }} />
              </div>
            </div>
          )}
          <div className="flex justify-end mt-2">
            <button onClick={toggleList} aria-pressed={listMode}
              className="h-9 px-3 rounded-full border text-[13px] font-semibold inline-flex items-center gap-1.5 active:scale-95 transition"
              style={listMode ? { background: th.fg, color: th.bg, borderColor: th.fg } : { borderColor: th.sub, color: th.fg }}>
              <Icon n="listcheck" s={16} />Lista / Checklist
            </button>
          </div>
        </div>

        {/* Dictado por voz */}
        <div className="flex items-center gap-4 mt-4">
          <button onClick={toggleMic} aria-label={listening ? 'Detener dictado' : 'Dictar por voz'} aria-pressed={listening}
            className={'relative w-[68px] h-[68px] rounded-full grid place-items-center shrink-0 transition active:scale-95 ' + (listening ? 'bg-[#E53935] text-white' : 'bg-[var(--pc)] text-[var(--onpc)]')}>
            {listening && <><span className="ring-pulse" /><span className="ring-pulse" style={{ animationDelay: '.6s' }} /></>}
            <Icon n={listening ? 'stop' : 'mic'} s={30} />
          </button>
          <div className="min-w-0">
            <p className="text-[16px] font-semibold">{listening ? 'Escuchando…' : 'Dictar por voz'}</p>
            <p className="text-[13px] text-[var(--on2)]">{listening ? 'Toca para terminar' : 'Detecta «mañana», «el viernes», «a las 18:30»…'}</p>
            {listening && <div className="flex items-end gap-[3px] h-4 mt-1">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="eq" style={{ animationDelay: i * 0.12 + 's' }} />)}</div>}
          </div>
        </div>
        {/* Grabadora de audio */}
        <div className="mt-3">
          {!rec ? (
            <button onClick={startRec} className="photo-btn w-full"><Icon n="audio" s={22} />Grabar nota de audio</button>
          ) : (
            <div className="flex items-center gap-3 h-14 pl-4 pr-1.5 rounded-[18px] bg-[#E53935]/10 border border-[#E53935]/40" role="status">
              <span className="rec-dot" />
              <span className="flex-1 text-[16px] font-semibold tabular-nums">Grabando · {fmtSec(recSec)}</span>
              <button onClick={stopRec} className="h-11 px-5 rounded-full bg-[#E53935] text-white text-[15px] font-semibold inline-flex items-center gap-2 active:scale-95 transition">
                <Icon n="stop" s={18} />Parar
              </button>
            </div>
          )}
          {audios.length > 0 && (
            <div className="grid gap-2 mt-3">
              {audios.map((a) => <AudioClip key={a.key} id={a.id} url={a.url} dur={a.dur} onRemove={() => setAudios((x) => x.filter((y) => y.key !== a.key))} />)}
            </div>
          )}
        </div>
        {msg && <p className="mt-3 text-[14px] text-[#d32f2f] dark:text-[#ff8a80]" role="status">{msg}</p>}

        {/* Fotos */}
        <section className="mt-6">
          <h3 className="sec-h"><Icon n="image" s={16} />Fotos <span className="font-normal text-[var(--on2)]">(opcional)</span></h3>
          <div className="grid grid-cols-2 gap-2">
            <label className="photo-btn">
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
              <Icon n="camera" s={22} />Hacer foto
            </label>
            <label className="photo-btn">
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
              <Icon n="image" s={22} />Galería / Captura
            </label>
          </div>
          {(photos.length > 0 || busy > 0) && (
            <div className="flex gap-3 overflow-x-auto no-bar -mx-4 px-4 pt-3 pb-1">
              {photos.map((p, i) => (
                <div key={p.key} className="relative shrink-0 pop-in">
                  <button onClick={() => { const ok = photoUrls.filter(Boolean); if (photoUrls[i]) openViewer(ok, ok.indexOf(photoUrls[i])); }}
                    className="block w-[84px] h-[84px] rounded-2xl overflow-hidden bg-[var(--s1)] border border-[var(--line)]" aria-label={`Ver foto ${i + 1}`}>
                    {photoUrls[i] && <img src={photoUrls[i]} alt="" draggable={false} className="w-full h-full object-cover" />}
                  </button>
                  <button onClick={() => removePhoto(p.key)} aria-label={`Quitar foto ${i + 1}`}
                    className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[var(--on)] text-[var(--s)] grid place-items-center shadow-md active:scale-90 transition">
                    <Icon n="x" s={16} sw={2.6} />
                  </button>
                </div>
              ))}
              {busy > 0 && <div className="shrink-0 w-[84px] h-[84px] rounded-2xl bg-[var(--s1)] border border-[var(--line)] grid place-items-center"><span className="spinner" /></div>}
            </div>
          )}
        </section>

        {/* Fecha y hora */}
        <section className="mt-6">
          <h3 className="sec-h"><Icon n="calendar" s={16} />Fecha y hora <span className="font-normal text-[var(--on2)]">(opcional)</span></h3>
          <div className="flex gap-2 overflow-x-auto no-bar pb-1 -mx-4 px-4">
            {[['Hoy', 0], ['Mañana', 1], ['Pasado mañana', 2]].map(([l, d]) => {
              const v = ymd(addDays(new Date(), d));
              return <button key={l} onClick={() => setDate(date === v ? '' : v)} className={chip + ' ' + (date === v ? chipOn : chipOff)}>{l}</button>;
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="field">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Fecha" />
              {date && <button aria-label="Quitar fecha" onClick={() => { setDate(''); setTime(''); }}><Icon n="x" s={16} /></button>}
            </div>
            <div className="field">
              <input type="time" value={time} onChange={(e) => { setTime(e.target.value); if (e.target.value && !date) setDate(today); }} aria-label="Hora" />
              {time && <button aria-label="Quitar hora" onClick={() => setTime('')}><Icon n="x" s={16} /></button>}
            </div>
          </div>
          {date && <p className="mt-2 text-[14px] text-[var(--on2)] first-letter:uppercase">{fmtDay(date, { weekday: 'long', day: 'numeric', month: 'long' })}{time ? ' a las ' + time : ''}</p>}
          {date && (
            <div className="mt-3 pop-in">
              <p className="text-[13px] font-medium text-[var(--on2)] mb-2 flex items-center gap-1.5"><Icon n="repeat" s={15} />Repetir</p>
              <div className="flex gap-2 overflow-x-auto no-bar -mx-4 px-4 pb-1">
                {REPEATS.map(([v, l]) => (
                  <button key={v || 'no'} onClick={() => setRepeat(v)} className={chip + ' ' + (repeat === v ? chipOn : chipOff)}>
                    {repeat === v && v && <Icon n="repeat" s={15} />}{l}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {hasDT && (
          <section className="mt-6 pop-in">
            <h3 className="sec-h"><Icon n="bell" s={16} />Aviso</h3>
            <div className="flex flex-wrap gap-2">
              {ALERTS.map(([v, l]) => <button key={v} onClick={() => setAlertV(v)} className={chip + ' ' + (alertV === v ? chipOn : chipOff)}>{alertV === v && <Icon n="check" s={16} />}{l}</button>)}
            </div>
          </section>
        )}
        {date && !time && <p className="mt-4 text-[14px] text-[var(--on2)] flex items-center gap-2"><Icon n="clock" s={16} />Añade una hora para programar un aviso.</p>}

        {noDT && (
          <section className="mt-6 pop-in">
            <h3 className="sec-h"><Icon n="flag" s={16} />Preferencias / Prioridad</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(PRIO).map(([k, p]) => {
                const on = prio === k;
                return (
                  <button key={k} onClick={() => { setPrio(on ? null : k); setFrom(on ? (tagId ? 'tag' : null) : 'prio'); }}
                    className="h-[72px] rounded-[20px] border-2 flex flex-col items-center justify-center gap-1.5 text-[14px] font-semibold transition active:scale-95"
                    style={on ? { background: p.color, borderColor: p.color, color: textOn(p.color) } : { borderColor: p.color + '66' }}>
                    <span className="w-4 h-4 rounded-full" style={{ background: on ? textOn(p.color) : p.color }} />{p.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Etiquetas */}
        <section className="mt-6">
          <h3 className="sec-h"><Icon n="tag" s={16} />Etiqueta y color <span className="font-normal text-[var(--on2)]">· mantén pulsada para editar</span></h3>
          <div className="flex gap-2 overflow-x-auto no-bar pb-2 -mx-4 px-4">
            {tags.map((t) => (
              <TagChip key={t.id} tag={t} selected={tagId === t.id}
                onTap={() => { const on = tagId === t.id; setTagId(on ? null : t.id); setFrom(on ? (prio ? 'prio' : null) : 'tag'); }}
                onEdit={() => setEditTag(t)} />
            ))}
            <button onClick={() => setEditTag({})} className={chip + ' border-dashed ' + chipOff}>
              <Icon n="plus" s={18} />Crear color/etiqueta
            </button>
          </div>
        </section>
      </div>

      <div className="shrink-0 p-4 pt-2 border-t border-[var(--line)] bg-[var(--s)]">
        <button onClick={save} className="w-full h-14 rounded-full bg-[var(--p)] text-[var(--onp)] text-[17px] font-semibold inline-flex items-center justify-center gap-2 active:scale-[.98] transition shadow-md">
          <Icon n="check" s={22} />{editing ? 'Guardar cambios' : date ? 'Guardar en el calendario' : 'Guardar en pendientes'}
        </button>
      </div>

      {editTag && <TagEditor init={editTag} onSave={saveTag} onDelete={deleteTag} onClose={() => setEditTag(null)} />}
    </div>
  );
}

/* ───────────── Calendario ───────────── */
function CalendarView({ notes, tags, dark, ym, setYm, sel, setSel, filter, setFilter, onBack, onDone, onDelete, onNew, onEdit }) {
  const ops = useContext(OpsCtx);
  const { y, m } = ym;
  const first = new Date(y, m, 1);
  const off = (first.getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const today = ymd(new Date());
  const tagIds = tags.map((t) => t.id);
  const match = (n) => filter === 'all' || (filter === 'none' ? !tagIds.includes(n.tagId) : n.tagId === filter);
  const byDay = useMemo(() => {
    const o = {};
    notes.forEach((n) => { if (n.date) (o[n.date] = o[n.date] || []).push(n); });
    Object.values(o).forEach((a) => a.sort(byTime));
    return o;
  }, [notes]);
  const dayAll = byDay[sel] || [];
  const countFor = (k) => dayAll.filter((n) => (k === 'all' ? true : k === 'none' ? !tagIds.includes(n.tagId) : n.tagId === k)).length;
  const pickDay = (k) => { setSel(k); setFilter('all'); };
  const Count = ({ k }) => { const c = countFor(k); return c ? <span className="text-[12px] font-bold tabular-nums opacity-70">{c}</span> : null; };
  const cells = [];
  for (let i = 0; i < off; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const title = first.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const list = dayAll.filter(match);
  const overdue = notes.filter((n) => n.date && n.date < today);
  const move = (k) => { const d = new Date(y, m + k, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); };
  const goToday = () => { const d = new Date(); setYm({ y: d.getFullYear(), m: d.getMonth() }); pickDay(today); };
  const fchip = (on) => 'h-10 pl-2.5 pr-3.5 rounded-full border inline-flex items-center gap-2 text-[14px] font-medium shrink-0 transition ' + (on ? 'bg-[var(--on)] text-[var(--s)] border-[var(--on)]' : 'border-[var(--line)]');

  return (
    <>
      <TopBar title="Calendario" onBack={onBack} right={<button onClick={goToday} className="h-10 px-4 mr-2 rounded-full border border-[var(--line)] text-[14px] font-semibold">Hoy</button>} />
      <div className="flex-1 overflow-y-auto pb-28">
        {overdue.length > 0 && (
          <div className="mx-4 mb-3 flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--s1)] pl-3.5 pr-1.5 h-12 pop-in">
            <Icon n="clock" s={18} className="text-[#FB8C00] shrink-0" />
            <span className="flex-1 min-w-0 text-[14px] truncate">{overdue.length} {overdue.length === 1 ? 'atrasada' : 'atrasadas'}</span>
            <button onClick={ops.overdueToToday} className="h-9 px-3.5 rounded-full bg-[var(--p)] text-[var(--onp)] text-[13px] font-semibold shrink-0 active:scale-95 transition">Pasar atrasadas a hoy</button>
          </div>
        )}
        <div className="flex gap-2 overflow-x-auto no-bar px-4 pb-3">
          <button onClick={() => setFilter('all')} className={fchip(filter === 'all')}>
            <span className="w-5 h-5 rounded-full" style={{ background: 'conic-gradient(#E53935,#FB8C00,#FDD835,#43A047,#1E88E5,#8E24AA,#E53935)' }} />Todos<Count k="all" />
          </button>
          {tags.map((t) => (
            <button key={t.id} onClick={() => setFilter(filter === t.id ? 'all' : t.id)} className={fchip(filter === t.id)} aria-pressed={filter === t.id}>
              <span className="w-5 h-5 rounded-full" style={{ background: t.color }} />{t.name}<Count k={t.id} />
            </button>
          ))}
          <button onClick={() => setFilter(filter === 'none' ? 'all' : 'none')} className={fchip(filter === 'none')}>
            <span className="w-5 h-5 rounded-full bg-[#9aa0b0]" />Sin etiqueta<Count k="none" />
          </button>
        </div>

        <div className="mx-3 rounded-[28px] bg-[var(--s1)] p-3">
          <div className="flex items-center justify-between px-1 pb-2">
            <IconBtn label="Mes anterior" onClick={() => move(-1)}><Icon n="left" /></IconBtn>
            <span className="text-[18px] font-semibold first-letter:uppercase">{title}</span>
            <IconBtn label="Mes siguiente" onClick={() => move(1)}><Icon n="right" /></IconBtn>
          </div>
          <div className="grid grid-cols-7 text-center text-[12px] font-semibold text-[var(--on2)] pb-1">
            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const k = `${y}-${pad(m + 1)}-${pad(d)}`;
              const items = byDay[k] || [];
              const isSel = k === sel, isToday = k === today;
              return (
                <button key={i} onClick={() => pickDay(k)} aria-label={fmtDay(k, { day: 'numeric', month: 'long' }) + (items.length ? `, ${items.length} tareas` : '')}
                  className="h-[54px] flex flex-col items-center justify-start pt-1.5 gap-1 rounded-2xl transition"
                  style={isSel ? { background: 'var(--p)', color: 'var(--onp)' } : {}}>
                  <span className={'w-8 h-7 grid place-items-center rounded-full text-[15px] tabular-nums ' + (isToday && !isSel ? 'ring-2 ring-[var(--p)] font-bold text-[var(--p)]' : isSel ? 'font-bold' : '')}>{d}</span>
                  <span className="flex gap-[3px] items-center h-[7px]">
                    {items.slice(0, 3).map((n) => <span key={n.id} className="w-[7px] h-[7px] rounded-full" style={{ background: colorOf(n, tags) || '#9aa0b0', boxShadow: isSel ? '0 0 0 1.5px var(--onp)' : 'none' }} />)}
                    {items.length > 3 && <span className="text-[9px] font-bold leading-none">+</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <section className="px-4 mt-5">
          <div className="flex items-baseline justify-between mb-3 px-1">
            <h3 className="text-[18px] font-semibold first-letter:uppercase">{fmtDay(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            <span className="text-[14px] text-[var(--on2)]">{list.length ? `${list.length} ${list.length === 1 ? 'tarea' : 'tareas'}` : ''}</span>
          </div>
          {list.length === 0 ? (
            <Empty icon="calendar" title="Día libre" body={filter !== 'all' ? 'No hay tareas con este filtro.' : 'No hay nada guardado este día.'}
              action={<button onClick={() => onNew(sel)} className="mt-4 h-11 px-5 rounded-full bg-[var(--p)] text-[var(--onp)] text-[15px] font-semibold inline-flex items-center gap-2"><Icon n="plus" s={18} />Añadir nota</button>} />
          ) : (
            <div className="grid gap-3">
              {list.map((n) => (
                <SwipeRow key={n.id} round="rounded-[24px]" onDone={() => onDone(n, 'calendar')} onTomorrow={() => ops.postpone(n)} onDelete={() => onDelete(n)}>
                  <TaskCard n={n} tags={tags} dark={dark} showTime onDone={() => onDone(n, 'calendar')} onDelete={() => onDelete(n)} onEdit={() => onEdit(n)} />
                </SwipeRow>
              ))}
              <p className="text-center text-[12px] text-[var(--on2)] mt-1">Desliza a la derecha para marcar como hecha · a la izquierda para más opciones</p>
            </div>
          )}
        </section>
      </div>
      <Fab onClick={() => onNew(sel)} />
    </>
  );
}

/* ───────────── Pendientes ───────────── */
// Cubo de urgencia: 0 rojo/Urgente · 1 naranja/No olvidar · 2 verde/Sin prisa · 3 otras etiquetas · 4 sin color
function hueOf(hex) {
  const [r, g, b] = hex2rgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return { h: 0, s: 0 };
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s: d / (1 - Math.abs(mx + mn - 1)) };
}
function tagBucket(tag) {
  const nm = norm(tag.name).trim();
  if (nm === 'urgente') return 0;
  if (nm === 'no olvidar') return 1;
  if (nm === 'sin prisa') return 2;
  const { h, s } = hueOf(tag.color);
  if (s > 0.35) {
    if (h < 15 || h >= 345) return 0;
    if (h >= 15 && h < 45) return 1;
    if (h >= 75 && h < 160) return 2;
  }
  return 3;
}
function bucketOf(n, tags) {
  const b = [];
  if (n.priority && PRIO[n.priority]) b.push(PRIO[n.priority].rank);
  const tag = n.tagId && tags.find((t) => t.id === n.tagId);
  if (tag) b.push(tagBucket(tag));
  return b.length ? Math.min(...b) : 4;
}
const BUCKETS = [
  { l: 'Urgente', c: PRIO.urgent.color },
  { l: 'No olvidar', c: PRIO.remember.color },
  { l: 'Sin prisa', c: PRIO.calm.color },
  { l: 'Otras etiquetas', c: null, multi: true },
  { l: 'Sin color', c: null },
];

function PendingRow({ n, tags, open, onToggle, onDone, onDelete, onEdit, focus }) {
  const ops = useContext(OpsCtx);
  const ref = useRef(null);
  useEffect(() => { if (focus && ref.current) ref.current.scrollIntoView({ block: 'center' }); }, []);
  const c = colorOf(n, tags);
  const tag = tags.find((t) => t.id === n.tagId);
  const first = n.text.split('\n')[0];
  const cl = n.checklist || [];
  const bg = open ? 'var(--s1)' : 'var(--s)';
  return (
    <li ref={ref}>
     <SwipeRow onDone={onDone} onTomorrow={() => ops.postpone(n)} onDelete={onDelete} bg={bg}>
      <div className="flex items-center gap-1 h-12 pl-1">
        <button onClick={onToggle} aria-expanded={open} className="flex-1 min-w-0 h-full flex items-center gap-3 pl-2 text-left">
          <span className="w-1 h-6 rounded-full shrink-0" style={{ background: c || 'var(--line)' }} />
          <span className={'flex-1 min-w-0 truncate text-[15px] ' + (open ? 'font-semibold' : '')}>{first}</span>
          {cl.length > 0 && <span className="shrink-0 inline-flex items-center gap-1 text-[12px] text-[var(--on2)] tabular-nums"><Icon n="listcheck" s={15} />{cl.filter((i) => i.done).length}/{cl.length}</span>}
          {n.audios && n.audios.length > 0 && <span className="shrink-0 text-[var(--on2)]"><Icon n="audio" s={15} /></span>}
          {n.photos && n.photos.length > 0 && <span className="shrink-0 inline-flex items-center gap-0.5 text-[12px] text-[var(--on2)] tabular-nums"><Icon n="image" s={15} />{n.photos.length > 1 ? n.photos.length : ''}</span>}
          {tag && <span className="shrink-0 max-w-[30%] truncate text-[12px] font-semibold px-2 h-6 leading-6 rounded-full" style={{ background: tag.color, color: textOn(tag.color) }}>{tag.name}</span>}
        </button>
        <button aria-label="Marcar como hecha" title="Hecha" onClick={onDone} className="w-10 h-10 shrink-0 grid place-items-center rounded-full text-[#2e7d32] dark:text-[#81c784] hover:bg-[var(--s2)] active:scale-90 transition"><Icon n="check" s={19} sw={2.4} /></button>
        <button aria-label="Eliminar" title="Eliminar" onClick={onDelete} className="w-10 h-10 shrink-0 grid place-items-center rounded-full text-[var(--on2)] hover:bg-[var(--s2)] active:scale-90 transition"><Icon n="trash" s={18} /></button>
      </div>
      <div className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <div className="pl-7 pr-4 pb-3 pt-0.5">
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{n.text}</p>
            {open && <ChecklistView n={n} color="var(--p)" sub="var(--on2)" bg="var(--s1)" />}
            {open && <Thumbs ids={n.photos} size={88} className="mt-3" />}
            {open && <AudioList audios={n.audios} />}
            <p className="mt-2 text-[12px] text-[var(--on2)] flex flex-wrap gap-x-3 gap-y-1">
              {n.priority && PRIO[n.priority] && <span className="inline-flex items-center gap-1.5"><Dot c={PRIO[n.priority].color} s={8} />{PRIO[n.priority].label}</span>}
              {tag && <span className="inline-flex items-center gap-1.5"><Dot c={tag.color} s={8} />{tag.name}</span>}
              <span>Creada {fmtStamp(n.createdAt)}</span>
            </p>
            {open && <div className="mt-3"><NoteActions n={n} tags={tags} onEdit={onEdit} /></div>}
          </div>
        </div>
      </div>
     </SwipeRow>
    </li>
  );
}

function PendingView({ notes, tags, onBack, onDone, onDelete, onNew, onEdit, initialOpen }) {
  const [openId, setOpenId] = useState(initialOpen || null);
  const list = notes.filter((n) => !n.date);
  const groups = BUCKETS.map((g, i) => ({ ...g, items: list.filter((n) => bucketOf(n, tags) === i).sort((a, b) => a.createdAt - b.createdAt) }))
    .filter((g) => g.items.length);
  return (
    <>
      <TopBar title="Pendientes" onBack={onBack} right={<span className="pr-4 text-[15px] text-[var(--on2)] tabular-nums">{list.length}</span>} />
      <div className="flex-1 overflow-y-auto px-3 pb-28">
        <p className="text-[13px] text-[var(--on2)] px-2 mb-3">Ordenadas por urgencia · toca una fila para abrirla · desliza a la derecha = hecha, a la izquierda = más opciones</p>
        {list.length === 0 ? (
          <Empty icon="list" title="Todo despejado" body="Las notas sin fecha aparecerán aquí."
            action={<button onClick={() => onNew('')} className="mt-4 h-11 px-5 rounded-full bg-[var(--p)] text-[var(--onp)] text-[15px] font-semibold inline-flex items-center gap-2"><Icon n="plus" s={18} />Nueva nota</button>} />
        ) : groups.map((g) => (
          <section key={g.l} className="mb-3">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[var(--on2)] px-2 h-8">
              {g.multi ? <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: 'conic-gradient(#1E88E5,#8E24AA,#00ACC1,#FDD835,#1E88E5)' }} /> : <Dot c={g.c} s={10} />}
              {g.l}<span className="font-normal">· {g.items.length}</span>
            </h3>
            <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {g.items.map((n) => (
                <PendingRow key={n.id} n={n} tags={tags} open={openId === n.id} focus={initialOpen === n.id}
                  onToggle={() => setOpenId(openId === n.id ? null : n.id)}
                  onDone={() => onDone(n, 'pending')} onDelete={() => onDelete(n)} onEdit={() => onEdit(n)} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Fab onClick={() => onNew('')} />
    </>
  );
}

/* ───────────── Base de datos de tareas hechas ───────────── */
function DoneView({ done, setDone, restore, onBack, ask, tags, onPurged, initialQ }) {
  const [q, setQ] = useState(initialQ || '');
  const nq = norm(q.trim());
  const list = done.filter((d) => {
    if (!nq) return true;
    const tag = tags.find((t) => t.id === d.tagId);
    const h = noteHay(d, tags);
    return norm(h.main + ' ' + h.ocr).includes(nq);
  }).sort((a, b) => b.doneAt - a.doneAt);
  return (
    <>
      <TopBar title="Tareas hechas" onBack={onBack}
        right={done.length > 0 && (
          <button onClick={() => ask({ title: '¿Vaciar el historial?', body: `Se borrarán para siempre ${done.length} ${done.length === 1 ? 'tarea' : 'tareas'}.`, ok: 'Vaciar', onOk: () => { setDone([]); onPurged(); } })}
            className="h-10 px-4 mr-2 rounded-full text-[14px] font-semibold text-[#d32f2f] dark:text-[#ff8a80]">Vaciar</button>
        )} />
      <div className="px-4 pb-3 shrink-0">
        <label className="flex items-center gap-2 h-12 px-4 rounded-full bg-[var(--s1)] border border-[var(--line)] focus-within:border-[var(--p)]">
          <Icon n="search" s={20} className="text-[var(--on2)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en el historial" className="flex-1 bg-transparent outline-none text-[16px]" aria-label="Buscar" />
          {q && <button aria-label="Borrar búsqueda" onClick={() => setQ('')}><Icon n="x" s={18} /></button>}
        </label>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-10">
        {done.length === 0 ? <Empty icon="history" title="Aún no hay tareas hechas" body="Cuando marques una tarea como hecha, quedará registrada aquí." />
          : list.length === 0 ? <Empty icon="search" title="Sin resultados" body={`Nada coincide con «${q}».`} />
            : (
              <div className="rounded-[24px] bg-[var(--s1)] divide-y divide-[var(--line)] overflow-hidden">
                {list.map((d) => (
                  <div key={d.id + '-' + d.doneAt} className="flex gap-3 p-4 pop-in">
                    <span className="w-1.5 self-stretch rounded-full shrink-0" style={{ background: d.color || '#9aa0b0' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[16px] leading-snug break-words">{d.text}</p>
                      <ChecklistView n={d} color="var(--on2)" sub="var(--on2)" bg="var(--s1)" readOnly />
                      <Thumbs ids={d.photos} size={52} className="mt-2" />
                      <AudioList audios={d.audios} className="mt-2" />
                      <p className="text-[13px] text-[var(--on2)] mt-1 flex items-center gap-1.5 flex-wrap">
                        <Icon n="check" s={14} />Hecha {fmtStamp(d.doneAt)}
                      </p>
                      <p className="text-[13px] text-[var(--on2)] mt-0.5">
                        {d.from === 'calendar' && d.date ? `Calendario · ${fmtDay(d.date)}${d.time ? ' ' + d.time : ''}` : `Pendiente${d.priority ? ' · ' + PRIO[d.priority].label : ''}`}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1 -mr-1">
                      <IconBtn label="Restaurar" onClick={() => restore(d)}><Icon n="undo" s={19} /></IconBtn>
                      <IconBtn label="Eliminar definitivamente" onClick={() => ask({ title: '¿Eliminar para siempre?', body: `«${d.text.slice(0, 60)}» se borrará definitivamente.`, ok: 'Eliminar', onOk: () => { setDone((x) => x.filter((y) => !(y.id === d.id && y.doneAt === d.doneAt))); onPurged(); } })}>
                        <Icon n="trash" s={19} />
                      </IconBtn>
                    </div>
                  </div>
                ))}
              </div>
            )}
      </div>
    </>
  );
}

/* ───────────── Buscador global ───────────── */
function SearchView({ notes, done, tags, onBack, onPick }) {
  const [q, setQ] = useState('');
  const nq = norm(q.trim());
  const res = useMemo(() => {
    if (nq.length < 2) return null;
    const hit = (n) => {
      const h = noteHay(n, tags);
      const im = norm(h.main).indexOf(nq);
      if (im >= 0) return { src: h.main, i: im, ocr: false };
      const io = norm(h.ocr).indexOf(nq);
      if (io >= 0) return { src: h.ocr, i: io, ocr: true };
      return null;
    };
    const cal = [], pend = [], hist = [];
    notes.forEach((n) => { const m = hit(n); if (m) (n.date ? cal : pend).push({ n, m }); });
    done.forEach((n) => { const m = hit(n); if (m) hist.push({ n, m }); });
    cal.sort((a, b) => (a.n.date + (a.n.time || '')).localeCompare(b.n.date + (b.n.time || '')));
    hist.sort((a, b) => b.n.doneAt - a.n.doneAt);
    const tg = tags.filter((t) => norm(t.name).includes(nq)).map((t) => ({ t, count: notes.filter((n) => n.tagId === t.id).length }));
    return { cal, pend, hist, tg, total: cal.length + pend.length + hist.length + tg.length };
  }, [nq, notes, done, tags]);

  const Row = ({ n, m, sub, onClick }) => {
    const sn = snippet(m.src, m.i, nq.length);
    return (
      <button onClick={onClick} className="w-full flex gap-3 px-4 py-3 text-left active:bg-[var(--s2)] transition-colors">
        <span className="w-1 self-stretch rounded-full shrink-0" style={{ background: colorOf(n, tags) || n.color || 'var(--line)' }} />
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-1.5 text-[15px] font-medium">
            <span className="truncate">{n.text.split('\n')[0]}</span>
            {n.repeat && <Icon n="repeat" s={13} className="shrink-0 text-[var(--on2)]" />}
          </span>
          <span className="block text-[13px] text-[var(--on2)] mt-0.5 line-clamp-2 break-words">
            {m.ocr && <span className="inline-flex items-center gap-1 font-semibold mr-1 align-[-2px]"><Icon n="image" s={13} />En foto:</span>}
            {sn.pre}<mark className="search-hit">{sn.hit}</mark>{sn.post}
          </span>
          {sub && <span className="block text-[12px] text-[var(--on2)] mt-1">{sub}</span>}
        </span>
      </button>
    );
  };
  const Group = ({ title, icon, count, children }) => (
    <section className="mb-5">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[var(--on2)] px-2 mb-2"><Icon n={icon} s={15} />{title}<span className="font-normal">· {count}</span></h3>
      <div className="rounded-[20px] bg-[var(--s1)] divide-y divide-[var(--line)] overflow-hidden">{children}</div>
    </section>
  );
  const MAX = 40;
  return (
    <>
      <div className="flex items-center gap-1 px-2 pt-3 pb-3 shrink-0">
        <IconBtn label="Volver" onClick={onBack}><Icon n="back" /></IconBtn>
        <label className="flex-1 flex items-center gap-2 h-12 px-4 mr-2 rounded-full bg-[var(--s1)] border border-[var(--line)] focus-within:border-[var(--p)]">
          <Icon n="search" s={20} className="text-[var(--on2)] shrink-0" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en toda la agenda" enterKeyHint="search"
            className="flex-1 min-w-0 bg-transparent outline-none text-[16px]" aria-label="Buscar en toda la agenda" />
          {q && <button aria-label="Borrar búsqueda" onClick={() => setQ('')}><Icon n="x" s={18} /></button>}
        </label>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-10">
        {!res ? (
          <Empty icon="search" title="Busca lo que quieras" body="Calendario, pendientes, etiquetas, historial de hechas y hasta el texto que aparece en tus fotos." />
        ) : res.total === 0 ? (
          <Empty icon="search" title="Sin resultados" body={`Nada coincide con «${q.trim()}».`} />
        ) : (
          <>
            {res.cal.length > 0 && (
              <Group title="Calendario" icon="calendar" count={res.cal.length}>
                {res.cal.slice(0, MAX).map(({ n, m }) => (
                  <Row key={n.id} n={n} m={m} sub={cap(fmtDay(n.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })) + (n.time ? ' · ' + n.time : '')}
                    onClick={() => onPick({ kind: 'cal', n })} />
                ))}
              </Group>
            )}
            {res.pend.length > 0 && (
              <Group title="Pendientes" icon="list" count={res.pend.length}>
                {res.pend.slice(0, MAX).map(({ n, m }) => <Row key={n.id} n={n} m={m} sub={n.priority && PRIO[n.priority] ? PRIO[n.priority].label : ''} onClick={() => onPick({ kind: 'pend', n })} />)}
              </Group>
            )}
            {res.tg.length > 0 && (
              <Group title="Etiquetas" icon="tag" count={res.tg.length}>
                {res.tg.map(({ t, count }) => (
                  <button key={t.id} onClick={() => onPick({ kind: 'tag', t })} className="w-full flex items-center gap-3 px-4 h-12 text-left active:bg-[var(--s2)]">
                    <Dot c={t.color} s={12} /><span className="flex-1 text-[15px] font-medium">{t.name}</span>
                    <span className="text-[13px] text-[var(--on2)]">{count} {count === 1 ? 'nota' : 'notas'}</span>
                  </button>
                ))}
              </Group>
            )}
            {res.hist.length > 0 && (
              <Group title="Historial de hechas" icon="history" count={res.hist.length}>
                {res.hist.slice(0, MAX).map(({ n, m }) => <Row key={n.id + '-' + n.doneAt} n={n} m={m} sub={'Hecha ' + fmtStamp(n.doneAt)} onClick={() => onPick({ kind: 'done', q: q.trim() })} />)}
              </Group>
            )}
          </>
        )}
      </div>
    </>
  );
}

/* ───────────── Ajustes y copia de seguridad ───────────── */
function SettingsView({ onBack, mode, setMode, notes, done, lastBackup, busy, onExport, onShare, onImport }) {
  const fileRef = useRef(null);
  const [media, setMedia] = useState({ p: '…', a: '…' });
  useEffect(() => {
    Promise.all([photoKeys(), audioKeys()]).then(([p, a]) => setMedia({ p: p.length, a: a.length })).catch(() => setMedia({ p: 0, a: 0 }));
  }, []);
  const opt = 'h-11 px-4 rounded-full border text-[15px] font-medium inline-flex items-center justify-center gap-2 transition active:scale-95';
  const btn = 'w-full h-14 px-5 rounded-[18px] text-[16px] font-semibold inline-flex items-center gap-3 transition active:scale-[.98] disabled:opacity-50';
  return (
    <>
      <TopBar title="Ajustes" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pb-10">
        <section>
          <h3 className="sec-h"><Icon n="palette" s={16} />Apariencia</h3>
          <div className="grid grid-cols-3 gap-2">
            {[['system', 'Sistema', 'monitor'], ['light', 'Claro', 'sun'], ['dark', 'Oscuro', 'moon']].map(([v, l, ic]) => (
              <button key={v} onClick={() => setMode(v)} aria-pressed={mode === v}
                className={opt + ' ' + (mode === v ? 'bg-[var(--p)] text-[var(--onp)] border-[var(--p)]' : 'border-[var(--line)]')}>
                <Icon n={ic} s={17} />{l}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <h3 className="sec-h"><Icon n="shield" s={16} />Copia de seguridad</h3>
          <div className="rounded-[24px] bg-[var(--s1)] p-4">
            <p className="text-[14px] text-[var(--on2)] leading-relaxed">Guarda en un solo archivo todas tus notas, etiquetas, colores, historial, fotos y audios. Úsalo para cambiar de móvil o por si acaso.</p>
            <p className="mt-3 text-[13px] text-[var(--on2)] tabular-nums">{plural(notes.length, 'nota', 'notas')} · {plural(done.length, 'hecha', 'hechas')} · {media.p === '…' ? '…' : plural(media.p, 'foto', 'fotos')} · {media.a === '…' ? '…' : plural(media.a, 'audio', 'audios')}</p>
            <p className="mt-1 text-[13px] text-[var(--on2)]">{lastBackup ? 'Última copia: ' + fmtStamp(lastBackup) : 'Aún no has hecho ninguna copia.'}</p>
            <div className="grid gap-2 mt-4">
              <button disabled={!!busy} onClick={onExport} className={btn + ' bg-[var(--p)] text-[var(--onp)]'}><Icon n="download" />Descargar copia</button>
              <button disabled={!!busy} onClick={onShare} className={btn + ' bg-[var(--s)] border border-[var(--line)]'}><Icon n="share" className="text-[var(--p)] shrink-0" /><span className="text-left leading-tight">Compartir copia<span className="block text-[12px] font-normal text-[var(--on2)]">WhatsApp, Drive, correo…</span></span></button>
              <button disabled={!!busy} onClick={() => fileRef.current && fileRef.current.click()} className={btn + ' bg-[var(--s)] border border-[var(--line)]'}><Icon n="upload" className="text-[var(--p)]" />Importar copia</button>
              <input ref={fileRef} type="file" accept=".json,application/json,text/plain" className="hidden"
                onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) onImport(f); }} />
            </div>
            {busy && <p className="mt-3 text-[14px] flex items-center gap-2" role="status"><span className="spinner spinner-sm" />{busy}</p>}
          </div>
          <p className="mt-2 px-1 text-[12px] text-[var(--on2)]">Al importar una copia se reemplaza todo lo que hay ahora en la agenda.</p>
        </section>

        <section className="mt-7">
          <h3 className="sec-h"><Icon n="info" s={16} />Acerca de</h3>
          <p className="px-1 text-[14px] text-[var(--on2)] leading-relaxed">Mi agenda · versión {__APP_VERSION__}<br />Tus datos se guardan solo en este móvil. Se actualiza sola cuando hay una versión nueva.</p>
        </section>
      </div>
    </>
  );
}

const blobToDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
function storageDump() {
  const o = {};
  Object.keys(localStorage).filter((k) => k.startsWith('agenda.')).forEach((k) => { try { o[k.slice(7)] = JSON.parse(localStorage.getItem(k)); } catch { } });
  return o;
}

/* ───────────── App ───────────── */
export default function App() {
  const [mode, setMode] = useStored('theme', 'system');
  const [tags, setTags] = useStored('tags', DEFAULT_TAGS);
  const [notes, setNotes] = useStored('notes', []);
  const [done, setDone] = useStored('done', []);
  const [notified, setNotified] = useStored('notified', []);
  const [view, setView] = useState('home');
  const [composer, setComposer] = useState(null);
  const [sysDark, setSysDark] = useState(() => { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch { return false; } });
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [alarms, setAlarms] = useState([]);
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState(ymd(now));
  const [filter, setFilter] = useState('all');
  const [viewer, setViewer] = useState(null);
  const [update, setUpdate] = useState(false);
  const [updateHidden, setUpdateHidden] = useState(false);
  const [lastBackup, setLastBackup] = useStored('lastBackup', null);
  const [pendOpen, setPendOpen] = useState(null);
  const [doneQ, setDoneQ] = useState('');
  const [busyMsg, setBusyMsg] = useState('');
  const toastT = useRef(null);
  const live = useRef({}); live.current = { notes, done, composer };
  const openViewer = useCallback((urls, index) => { if (urls && urls.length) setViewer({ urls, index: Math.max(0, index) }); }, []);

  // Nueva versión publicada: aviso arriba; si la app pasa a segundo plano sin una nota a medias, se recarga sola
  useEffect(() => onUpdateReady(() => setUpdate(true)), []);
  useEffect(() => {
    if (!update) return;
    const f = () => { if (document.visibilityState === 'hidden' && !live.current.composer) location.reload(); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [update]);

  // Contenido compartido desde otra app (WhatsApp, Chrome, Galería…)
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (!q.has('shared')) return;
    try { history.replaceState(null, '', location.pathname); } catch { }
    takeInbox().then((data) => {
      if (!data) return;
      setView('home');
      setComposer({ date: '', init: { text: joinShared(data.title, data.text, data.url), files: data.files || [] }, k: Date.now() });
    }).catch(() => { });
  }, []);

  // Borra fotos y audios que ya no pertenecen a ninguna nota (ni del historial)
  function gcMedia() {
    const refs = [...live.current.notes, ...live.current.done];
    const keepP = new Set(refs.flatMap((n) => n.photos || []));
    const keepA = new Set(refs.flatMap((n) => (n.audios || []).map((a) => a.id)));
    photoKeys().then((keys) => { const del = keys.filter((k) => !keepP.has(k) && !freshMedia.has(k)); if (del.length) delPhotos(del); }).catch(() => { });
    audioKeys().then((keys) => { const del = keys.filter((k) => !keepA.has(k) && !freshMedia.has(k)); if (del.length) delAudios(del); }).catch(() => { });
  }

  // Lectura del texto de las fotos en segundo plano (para el buscador)
  const ocrState = useRef({ q: [], running: false, tried: new Set() });
  function queueOcr(ids) {
    const o = ocrState.current;
    (ids || []).forEach((id) => { if (id && !o.tried.has(id)) { o.tried.add(id); o.q.push(id); } });
    pumpOcr();
  }
  async function pumpOcr() {
    const o = ocrState.current;
    if (o.running || !o.q.length) return;
    o.running = true;
    let fails = 0;
    try {
      while (o.q.length && fails < 2) {
        const id = o.q.shift();
        try {
          const r = await getPhoto(id);
          if (!r || !r.blob) continue;
          const text = await ocrImage(r.blob);
          fails = 0;
          const put = (list) => (list.some((n) => (n.photos || []).includes(id))
            ? list.map((n) => ((n.photos || []).includes(id) ? { ...n, ocr: { ...(n.ocr || {}), [id]: text } } : n)) : list);
          setNotes(put); setDone(put);
        } catch { fails++; }
      }
    } finally { o.running = false; ocrRelease(); }
  }

  // Pedir al navegador que no borre los datos, limpiar archivos sueltos y leer fotos pendientes
  useEffect(() => {
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch { }
    const t1 = setTimeout(gcMedia, 5000);
    const t2 = setTimeout(() => {
      const ids = [...live.current.notes, ...live.current.done].flatMap((n) => (n.photos || []).filter((id) => !(n.ocr && id in n.ocr)));
      queueOcr(ids);
    }, 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const dark = mode === 'dark' || (mode === 'system' && sysDark);
  useEffect(() => {
    let mq; try { mq = matchMedia('(prefers-color-scheme: dark)'); } catch { return; }
    const f = (e) => setSysDark(e.matches);
    mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', f) : mq.removeListener(f));
  }, []);
  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle('dark', dark);
    r.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark]);

  function showToast(msg, undo, label) {
    clearTimeout(toastT.current);
    setToast({ msg, undo, label, k: Date.now() });
    toastT.current = setTimeout(() => setToast(null), label ? 9000 : 4500);
  }
  // ¿Hay que volver a avisar de esta nota? (solo si su aviso aún no ha pasado)
  const alertStillAhead = (n, date) => {
    if (!date || !n.time || n.alert == null) return false;
    const at = parseYmd(date); const [h, mi] = n.time.split(':').map(Number); at.setHours(h, mi, 0, 0);
    return at.getTime() - Number(n.alert) * 60000 > Date.now();
  };
  function cycleTheme() {
    const next = { system: 'light', light: 'dark', dark: 'system' }[mode];
    setMode(next);
    showToast({ system: 'Tema: según el sistema', light: 'Tema claro', dark: 'Tema oscuro' }[next]);
  }
  function markDone(n, from) {
    const entry = { ...n, from, color: colorOf(n, tags), doneAt: Date.now() };
    // Tarea repetitiva: se crea automáticamente la siguiente
    let next = null;
    if (n.repeat && n.date) {
      const nd = nextDate(n.date, n.repeat, n.rday);
      if (nd) next = { ...n, id: uid(), date: nd, createdAt: Date.now(), checklist: n.checklist ? n.checklist.map((i) => ({ ...i, done: false })) : n.checklist };
    }
    setNotes((ns) => [...ns.filter((x) => x.id !== n.id), ...(next ? [next] : [])]);
    setDone((d) => [entry, ...d]);
    showToast(next ? 'Hecha · siguiente: ' + fmtDay(next.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Enviada a Tareas hechas', () => {
      setDone((d) => d.filter((x) => !(x.id === n.id && x.doneAt === entry.doneAt)));
      setNotes((ns) => [...ns.filter((x) => !next || x.id !== next.id), n]);
    });
  }
  function postpone(n) {
    const today = ymd(new Date()), tomorrow = ymd(addDays(new Date(), 1));
    const nd = n.date && n.date >= today ? ymd(addDays(parseYmd(n.date), 1)) : tomorrow;
    const upd = { ...n, date: nd, time: n.date ? n.time : null, alert: n.date ? n.alert : null };
    setNotes((ns) => ns.map((x) => (x.id === n.id ? upd : x)));
    if (alertStillAhead(upd, nd)) setNotified((x) => x.filter((id) => id !== n.id));
    showToast('Pasada al ' + fmtDay(nd, { weekday: 'long', day: 'numeric' }), () => setNotes((ns) => ns.map((x) => (x.id === n.id ? n : x))));
  }
  function overdueToToday() {
    const today = ymd(new Date());
    const late = notes.filter((n) => n.date && n.date < today);
    if (!late.length) return;
    const ids = new Set(late.map((n) => n.id));
    setNotes((ns) => ns.map((n) => (ids.has(n.id) ? { ...n, date: today } : n)));
    const again = late.filter((n) => alertStillAhead(n, today)).map((n) => n.id);
    if (again.length) setNotified((x) => x.filter((id) => !again.includes(id)));
    const d = new Date(); setYm({ y: d.getFullYear(), m: d.getMonth() }); setSel(today); setFilter('all');
    buzz();
    showToast(`${late.length} ${late.length === 1 ? 'tarea pasada' : 'tareas pasadas'} a hoy`, () => {
      setNotes((ns) => ns.map((n) => (ids.has(n.id) ? late.find((p) => p.id === n.id) : n)));
    });
  }
  function toggleItem(noteId, itemId) {
    setNotes((ns) => ns.map((n) => (n.id === noteId ? { ...n, checklist: (n.checklist || []).map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) } : n)));
    buzz(10);
  }
  const ops = { toggleItem, postpone, overdueToToday };

  // ── Copia de seguridad
  async function buildBackup() {
    const [ph, au] = await Promise.all([allRecords('photos'), allRecords('audios')]);
    const enc = async ({ blob, ...r }) => ({ ...r, type: (blob && blob.type) || '', data: blob ? await blobToDataURL(blob) : null });
    const payload = {
      app: 'mi-agenda', format: 1, version: __APP_VERSION__, exportedAt: new Date().toISOString(),
      data: storageDump(), photos: await Promise.all(ph.map(enc)), audios: await Promise.all(au.map(enc)),
    };
    return { name: `backup-mi-agenda-${ymd(new Date())}.json`, json: JSON.stringify(payload) };
  }
  function downloadText(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function doExport() {
    setBusyMsg('Preparando la copia…');
    try {
      const { name, json } = await buildBackup();
      downloadText(name, json); setLastBackup(Date.now());
      showToast('Copia descargada: ' + name);
    } catch { showToast('No se pudo crear la copia'); }
    finally { setBusyMsg(''); }
  }
  async function shareFile(file) {
    try { await navigator.share({ files: [file], title: 'Copia de Mi agenda' }); setLastBackup(Date.now()); return true; }
    catch (e) {
      if (e && e.name === 'AbortError') return true;
      if (e && e.name === 'NotAllowedError') { showToast('Copia lista para compartir', () => shareFile(file), 'Compartir'); return true; }
      return false;
    }
  }
  async function doShare() {
    setBusyMsg('Preparando la copia…');
    let built;
    try { built = await buildBackup(); } catch { setBusyMsg(''); showToast('No se pudo crear la copia'); return; }
    setBusyMsg('');
    const can = (f) => { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };
    let file = new File([built.json], built.name, { type: 'application/json' });
    if (!can(file)) file = new File([built.json], built.name, { type: 'text/plain' });
    if (can(file) && await shareFile(file)) return;
    downloadText(built.name, built.json); setLastBackup(Date.now());
    showToast('Este navegador no permite compartir archivos: se ha descargado');
  }
  async function doImport(file) {
    let p;
    try { p = JSON.parse(await file.text()); } catch { showToast('El archivo no es una copia válida'); return; }
    if (!p || p.app !== 'mi-agenda' || !p.data || typeof p.data !== 'object') { showToast('Ese archivo no es una copia de Mi agenda'); return; }
    const nN = (p.data.notes || []).length, nD = (p.data.done || []).length;
    const when = p.exportedAt ? new Date(p.exportedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    setDialog({
      title: '¿Restaurar esta copia?',
      body: `Copia${when ? ' del ' + when : ''}: ${plural(nN, 'nota', 'notas')}, ${plural(nD, 'hecha', 'hechas')}, ${plural((p.photos || []).length, 'foto', 'fotos')} y ${plural((p.audios || []).length, 'audio', 'audios')}. Reemplazará todo lo que hay ahora en la agenda.`,
      ok: 'Restaurar', onOk: () => restoreBackup(p),
    });
  }
  async function restoreBackup(p) {
    setBusyMsg('Restaurando la copia…');
    try {
      const dec = async ({ data, type, ...r }) => ({ ...r, blob: data ? await (await fetch(data)).blob() : null });
      const ph = (await Promise.all((p.photos || []).map(dec))).filter((r) => r.id && r.blob);
      const au = (await Promise.all((p.audios || []).map(dec))).filter((r) => r.id && r.blob);
      await replaceAll('photos', ph);
      await replaceAll('audios', au);
      Object.keys(localStorage).filter((k) => k.startsWith('agenda.')).forEach((k) => localStorage.removeItem(k));
      Object.entries(p.data).forEach(([k, v]) => localStorage.setItem('agenda.' + k, JSON.stringify(v)));
      location.reload();
    } catch { setBusyMsg(''); showToast('No se pudo restaurar la copia'); }
  }

  function pickResult(r) {
    if (r.kind === 'cal') {
      const d = parseYmd(r.n.date);
      setYm({ y: d.getFullYear(), m: d.getMonth() }); setSel(r.n.date); setFilter('all'); setView('calendar');
    } else if (r.kind === 'pend') { setPendOpen(r.n.id); setView('pending'); }
    else if (r.kind === 'done') { setDoneQ(r.q); setView('done'); }
    else if (r.kind === 'tag') { setFilter(r.t.id); setView('calendar'); }
  }
  function go(v) { setPendOpen(null); setDoneQ(''); setView(v); }
  function del(n) {
    setNotes((ns) => ns.filter((x) => x.id !== n.id));
    showToast('Nota eliminada', () => setNotes((ns) => [...ns, n]));
  }
  function restore(d) {
    const { from, color, doneAt, ...n } = d;
    setDone((x) => x.filter((y) => y.id !== d.id));
    setNotes((ns) => [...ns, n]);
    showToast(n.date ? 'Restaurada en el calendario' : 'Restaurada en pendientes');
  }
  function onSaved(n, prev) {
    setComposer(null);
    queueOcr((n.photos || []).filter((id) => !(n.ocr && id in n.ocr)));
    if (prev && (prev.date !== n.date || prev.time !== n.time || String(prev.alert) !== String(n.alert))) {
      setNotified((x) => x.filter((id) => id !== n.id));
    }
    if (n.date) {
      const d = parseYmd(n.date);
      setYm({ y: d.getFullYear(), m: d.getMonth() }); setSel(n.date); setFilter('all'); setView('calendar');
      showToast(prev ? 'Cambios guardados' : 'Guardada para el ' + fmtDay(n.date, { weekday: 'long', day: 'numeric' }) + (n.time ? ' a las ' + n.time : ''));
    } else { setView('pending'); showToast(prev ? 'Cambios guardados' : 'Guardada en pendientes'); }
  }

  // Avisos dentro de la app mientras está abierta
  useEffect(() => {
    const check = () => {
      const t = Date.now();
      const due = notes.filter((n) => {
        if (!n.date || !n.time || n.alert == null || notified.includes(n.id)) return false;
        const at = parseYmd(n.date); const [h, mi] = n.time.split(':').map(Number); at.setHours(h, mi, 0, 0);
        const when = at.getTime() - Number(n.alert) * 60000;
        return t >= when && t - when < 6 * 3600e3;
      });
      if (due.length) { setAlarms((a) => [...a, ...due]); setNotified((x) => [...x, ...due.map((n) => n.id)].slice(-300)); }
    };
    check();
    const id = setInterval(check, 20000);
    return () => clearInterval(id);
  }, [notes, notified]);

  const openNew = (date) => setComposer({ date: date || '', k: Date.now() });
  const openEdit = (n) => setComposer({ note: n, k: Date.now() });
  const alarm = alarms[0];

  return (
    <ViewerCtx.Provider value={openViewer}>
    <OpsCtx.Provider value={ops}>
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[var(--outer)] sm:p-4">
      <div className="phone relative w-full sm:max-w-[420px] h-[100dvh] sm:h-[860px] sm:max-h-[calc(100dvh-32px)] sm:rounded-[40px] sm:border sm:border-[var(--line)] sm:shadow-2xl overflow-hidden flex flex-col bg-[var(--s)] text-[var(--on)]">
        {view === 'home' && <Home go={go} notes={notes} tags={tags} mode={mode} cycleTheme={cycleTheme} doneCount={done.length} newNote={() => openNew('')} />}
        {view === 'calendar' && <CalendarView notes={notes} tags={tags} dark={dark} ym={ym} setYm={setYm} sel={sel} setSel={setSel} filter={filter} setFilter={setFilter}
          onBack={() => setView('home')} onDone={markDone} onDelete={del} onNew={openNew} onEdit={openEdit} />}
        {view === 'pending' && <PendingView key={pendOpen || 'p'} notes={notes} tags={tags} dark={dark} onBack={() => go('home')} onDone={markDone} onDelete={del} onNew={openNew} onEdit={openEdit} initialOpen={pendOpen} />}
        {view === 'done' && <DoneView key={doneQ || 'd'} done={done} setDone={setDone} restore={restore} tags={tags} onBack={() => go('home')} ask={setDialog}
          onPurged={() => setTimeout(gcMedia, 1500)} initialQ={doneQ} />}
        {view === 'search' && <SearchView notes={notes} done={done} tags={tags} onBack={() => go('home')} onPick={pickResult} />}
        {view === 'settings' && <SettingsView onBack={() => go('home')} mode={mode} setMode={setMode} notes={notes} done={done} lastBackup={lastBackup}
          busy={busyMsg} onExport={doExport} onShare={doShare} onImport={doImport} />}

        {composer && <Composer key={composer.k} tags={tags} setTags={setTags} setNotes={setNotes} dark={dark} initialDate={composer.date}
          editing={composer.note} initial={composer.init} onSaved={onSaved} onClose={() => setComposer(null)} />}

        {update && !updateHidden && (
          <div className="absolute top-3 inset-x-3 z-[58] rounded-full bg-[var(--p)] text-[var(--onp)] h-12 pl-4 pr-1.5 flex items-center gap-2 shadow-lg pop-in" role="status">
            <Icon n="sparkles" s={18} />
            <span className="flex-1 min-w-0 text-[14px] font-medium truncate">Nueva versión disponible</span>
            <button onClick={() => location.reload()} className="h-9 px-4 rounded-full bg-[var(--onp)] text-[var(--p)] text-[14px] font-semibold inline-flex items-center gap-1.5 active:scale-95 transition">
              <Icon n="refresh" s={16} />Actualizar
            </button>
            <button aria-label="Más tarde" onClick={() => setUpdateHidden(true)} className="w-9 h-9 grid place-items-center rounded-full"><Icon n="x" s={18} /></button>
          </div>
        )}

        {alarm && (
          <div className="absolute top-3 inset-x-3 z-[60] rounded-[24px] bg-[var(--on)] text-[var(--s)] p-4 shadow-2xl pop-in flex gap-3 items-start" role="alert">
            <span className="w-10 h-10 rounded-full bg-[#FB8C00] text-white grid place-items-center shrink-0 bell-ring"><Icon n="bell" s={20} /></span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] opacity-75">Aviso · {fmtDay(alarm.date)} {alarm.time}</p>
              <p className="text-[16px] font-semibold leading-snug break-words">{alarm.text}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => { const n = notes.find((x) => x.id === alarm.id); if (n) markDone(n, 'calendar'); setAlarms((a) => a.slice(1)); }} className="h-10 px-4 rounded-full bg-[var(--s)] text-[var(--on)] text-[14px] font-semibold">Hecha</button>
                <button onClick={() => setAlarms((a) => a.slice(1))} className="h-10 px-4 rounded-full border border-current text-[14px] font-medium opacity-90">Vale</button>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div key={toast.k} className="absolute left-4 right-4 bottom-24 z-[55] rounded-2xl bg-[var(--on)] text-[var(--s)] pl-4 pr-2 h-14 flex items-center gap-2 shadow-xl toast-in" role="status">
            <span className="flex-1 text-[15px] truncate">{toast.msg}</span>
            {toast.undo && <button onClick={() => { toast.undo(); setToast(null); }} className="h-10 px-3 rounded-full text-[15px] font-bold text-[var(--pc)]">{toast.label || 'Deshacer'}</button>}
          </div>
        )}

        {dialog && (
          <div className="absolute inset-0 z-[70] bg-black/45 grid place-items-center p-6 fade-in" onClick={() => setDialog(null)}>
            <div className="w-full max-w-[340px] rounded-[28px] bg-[var(--s)] p-6 pop-in" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-label={dialog.title}>
              <h3 className="text-[20px] font-semibold">{dialog.title}</h3>
              <p className="mt-2 text-[15px] text-[var(--on2)] break-words">{dialog.body}</p>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={() => setDialog(null)} className="h-11 px-5 rounded-full text-[15px] font-medium text-[var(--p)]">Cancelar</button>
                <button onClick={() => { dialog.onOk(); setDialog(null); }} className="h-11 px-5 rounded-full bg-[#E53935] text-white text-[15px] font-semibold">{dialog.ok}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    {viewer && <PhotoViewer urls={viewer.urls} index={viewer.index} onClose={() => setViewer(null)} />}
    </OpsCtx.Provider>
    </ViewerCtx.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
