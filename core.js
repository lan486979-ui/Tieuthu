'use strict';
/* NOCTURNE — lõi: tiện ích, lưu trữ, trạng thái, nhập sách. */
window.N = window.N || {};
{
const N = window.N;
N.$ = (s, r = document) => r.querySelector(s);
N.$$ = (s, r = document) => [...r.querySelectorAll(s)];
N.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
N.rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
N.dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
N.rand = (a) => a[Math.floor(Math.random() * a.length)];
N.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
N.strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

N.inClaude = !!(window.claude && typeof window.claude.use === 'function');
N.keys = () => N.deepMerge({ ai: { provider: 'anthropic', key: '', model: '' }, xi: { key: '', voice: '', voiceName: '', dvoice: '', model: 'eleven_multilingual_v2', stab: 0.5, voices: [] } }, N.lsGet('noct_keys', {}));
N.setKeys = (k) => N.lsSet('noct_keys', k);
N.dlgRanges = (txt) => {
  const ranges = [];
  if (/^\s*[–—-]\s/.test(txt)) { ranges.push([0, txt.length]); return ranges; }
  const re = /“[^”]*(?:”|$)|«[^»]*(?:»|$)|"[^"]{1,1500}"/g; let m;
  while ((m = re.exec(txt))) { if (m[0].length > 1) ranges.push([m.index, m.index + m[0].length]); }
  return ranges;
};

/* ---------- icons ---------- */
const P = {
  home: 'M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15V15H9v6.5H4.5A1.5 1.5 0 0 1 3 20z',
  lib: 'M4 3.5h4v17H4zM10 3.5h4v17h-4zM15.5 5l3.8-1 3 15.8-3.8 1z',
  note: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  book: 'M12 6.5C10 5 7 4.5 3 4.8v13.5c4-.3 7 .2 9 1.7 2-1.5 5-2 9-1.7V4.8c-4-.3-7 .2-9 1.7zM12 6.5V20',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  fileplus: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9 14h6',
  music: 'M10 18V5l11-2v13M7 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  search: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM16 16l5.5 5.5',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  bookmark: 'M6 3h12v18l-6-4.5L6 21z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M3 14h4.5v6.5H4.5A1.5 1.5 0 0 1 3 19zM16.5 14H21v5a1.5 1.5 0 0 1-1.5 1.5h-3z',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  image: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM21 16l-5-5-9 9',
  chat: 'M4 5h16v11H9l-5 4z', send: 'M5 12h13M13 6l6 6-6 6',
  spark: 'M12 3l2 6.5 6.5 2-6.5 2L12 20l-2-6.5L3.5 11.5l6.5-2z',
  sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h12M20 18h0M15 4v4M9 10v4M18 16v4',
  check: 'M5 12.5l4.5 4.5L19 7',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  stop: 'M7 7h10v10H7z',
  scan: 'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10',
  grid: 'M5.6 4h3.3a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 8.9V5.6A1.6 1.6 0 0 1 5.6 4zM15.1 4h3.3A1.6 1.6 0 0 1 20 5.6v3.3a1.6 1.6 0 0 1-1.6 1.6h-3.3a1.6 1.6 0 0 1-1.6-1.6V5.6A1.6 1.6 0 0 1 15.1 4zM5.6 13.5h3.3a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4v-3.3a1.6 1.6 0 0 1 1.6-1.6zM15.1 13.5h3.3a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1-1.6 1.6h-3.3a1.6 1.6 0 0 1-1.6-1.6v-3.3a1.6 1.6 0 0 1 1.6-1.6z',
  bell: 'M6 16V10.5a6 6 0 0 1 12 0V16l1.8 2H4.2zM10 21h4M12 2.5v2',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  arrow: 'M4 12h15M14 6l6 6-6 6',
  sparkle2: 'M10 2.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2zM19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
  shelf: 'M4.5 3.5h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zM10.5 3.5h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zM15 5.2l3.8-1 3 15.8-3.8 1z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
  cloud: 'M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A3.8 3.8 0 0 1 17.5 18z',
  timer: 'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 10v4l2.5 1.5M9 2h6'
};
const FILL = { flame: 'M12 1c1 5 7 8 7 15a7 7 0 0 1-14 0c0-4 2-6 3-7 0 3 1.5 4 2.5 4C10 9 11 5 12 1z', homef: 'M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15V15H9v6.5H4.5A1.5 1.5 0 0 1 3 20z', star4: 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z', heartf: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z', bmkf: 'M6 3h12v18l-6-4.5L6 21z', play: 'M7 4l13 8-13 8z', pause: 'M7 4h3.5v16H7zM13.5 4H17v16h-3.5z', skip: 'M5 5l10 7-10 7zM17 5h2v14h-2z' };
N.ic = (n, s = 20, extra = '') => FILL[n]
  ? `<svg class="icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${extra}><path d="${FILL[n]}"/></svg>`
  : `<svg class="icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'more' ? 3 : 1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${P[n] || ''}"/></svg>`;

/* ---------- toast / modal / sheet ---------- */
let toastT;
N.toast = (msg, ms = 2600) => {
  const t = N.$('#toast'); t.textContent = msg; t.classList.remove('hide');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), ms);
};
N.modal = ({ title = '', text = '', ok = 'Đồng ý', cancel = 'Thôi', img = '' }) => new Promise((res) => {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" role="dialog" aria-modal="true">
    ${img ? `<img src="${img}.webp" alt="" style="height:120px;display:block;margin:0 auto 6px">` : ''}
    <h2 style="font-size:18px;text-align:center"></h2><p class="muted" style="text-align:center;margin:8px 0 18px"></p>
    <div class="row">${cancel ? `<button class="btn ghost grow" data-v="0">${N.esc(cancel)}</button>` : ''}<button class="btn grow" data-v="1">${N.esc(ok)}</button></div></div>`;
  m.querySelector('h2').textContent = title; m.querySelector('p').textContent = text;
  const done = (v) => { m.remove(); res(v); };
  m.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '1'); else if (e.target === m) done(false); });
  document.body.appendChild(m); m.querySelector('[data-v="1"]').focus();
});
N.sheet = (html, onMount) => {
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  const close = () => { s.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  s.addEventListener('click', (e) => { if (e.target === s) close(); });
  document.addEventListener('keydown', onKey);
  N.$('#layer').appendChild(s);
  const api = { el: s.firstElementChild, close };
  if (onMount) onMount(api);
  return api;
};
N.pickFile = (id) => new Promise((res) => {
  const inp = N.$('#' + id); inp.value = '';
  inp.onchange = () => res([...inp.files]);
  inp.click();
});

/* ---------- IndexedDB (bộ nhớ trên máy) ---------- */
const idb = N.idb = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      let r; try { r = indexedDB.open('nocturne', 1); } catch (e) { rej(e); return; }
      r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => { this.db = r.result; res(r.result); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const d = await this.open();
    return new Promise((res, rej) => {
      const t = d.transaction('files', mode); const st = t.objectStore('files');
      const out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error);
    });
  },
  put(k, v) { return this.tx('readwrite', (s) => s.put(v, k)); },
  get(k) { return this.tx('readonly', (s) => s.get(k)); },
  del(k) { return this.tx('readwrite', (s) => s.delete(k)); }
};
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
N.lsGet = lsGet; N.lsSet = lsSet;

/* ---------- Store: tài khoản Claude (db + assets) hoặc trên máy ---------- */
const Store = N.Store = {
  mode: 'local', db: null, assets: null, uid: null, urls: {}, _w: {},
  async init() {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') return;
    const wait = (ms) => new Promise((r) => setTimeout(() => r(null), ms));
    const get = (n) => Promise.race([c.use(n).catch(() => null), wait(9000)]);
    try {
      const [db, user, assets] = await Promise.all([get('db'), get('user'), get('assets')]);
      if (db && user) {
        const id = await user.id();
        if (id) { this.db = db; this.uid = id; this.mode = 'cloud'; }
      }
      if (assets && this.mode === 'cloud') this.assets = assets;
    } catch (e) { console.warn('store init', e); }
  },
  stateRef() { return this.db.doc('data/users/' + this.uid + '/state'); },
  booksCol() { return this.stateRef().collection('books'); },
  async loadState() {
    if (this.mode === 'cloud') {
      const s = await this.stateRef().get();
      return s.exists ? JSON.parse(JSON.stringify(s.data())) : null;
    }
    return lsGet('noct_state', null);
  },
  async loadBooks() {
    if (this.mode === 'cloud') {
      const q = await this.booksCol().get();
      return q.docs.map((d) => JSON.parse(JSON.stringify(d.data())));
    }
    return Object.values(lsGet('noct_books', {}));
  },
  write(key, val, fn) {
    const w = this._w[key] || (this._w[key] = { busy: false, val: null, t: null, fn });
    w.val = val; w.fn = fn; clearTimeout(w.t);
    w.t = setTimeout(() => this._flush(key), 800);
  },
  async _flush(key) {
    const w = this._w[key]; if (!w || w.val == null) return;
    if (w.busy) { clearTimeout(w.t); w.t = setTimeout(() => this._flush(key), 500); return; }
    const v = w.val; w.val = null; w.busy = true;
    try { await w.fn(v); } catch (e) {
      console.warn('save', key, e);
      if (e && e.code === 'unavailable') { if (w.val == null) w.val = v; setTimeout(() => this._flush(key), 2500 + Math.random() * 1500); }
      else if (e && e.code === 'quota_exceeded') N.toast('Bộ nhớ đã đầy, chưa lưu được thay đổi.');
    }
    w.busy = false;
    if (w.val != null) this._flush(key);
  },
  flushAll() { Object.keys(this._w).forEach((k) => { clearTimeout(this._w[k].t); this._flush(k); }); },
  saveState(state) {
    const v = JSON.parse(JSON.stringify(state));
    this.write('state', v, async (x) => {
      if (this.mode === 'cloud') await this.stateRef().set(x); else lsSet('noct_state', x);
    });
  },
  saveBook(b) {
    const v = JSON.parse(JSON.stringify(b));
    this.write('b:' + b.id, v, async (x) => {
      if (this.mode === 'cloud') await this.booksCol().doc(x.id).set(x);
      else { const all = lsGet('noct_books', {}); all[x.id] = x; if (!lsSet('noct_books', all)) N.toast('Bộ nhớ trình duyệt đầy.'); }
    });
  },
  async deleteBook(b) {
    const w = this._w['b:' + b.id]; if (w) { w.val = null; clearTimeout(w.t); }
    if (this.mode === 'cloud') await this.booksCol().doc(b.id).delete();
    else { const all = lsGet('noct_books', {}); delete all[b.id]; lsSet('noct_books', all); }
    for (const r of [b.content, b.cover, b.bg]) await this.delFile(r);
  },
  async putFile(blob, type) {
    if (this.assets) {
      try { const r = await this.assets.upload(blob, { type }); return 'a:' + r.id; } catch (e) {
        console.warn('upload', e);
        if (e && e.code === 'too_large') throw new Error('File quá lớn (giới hạn 20 MB).');
      }
    }
    const k = 'f' + N.rid(); await idb.put(k, blob); return 'l:' + k;
  },
  async url(ref) {
    if (!ref) return null;
    if (ref.startsWith('a:')) return '/_blob/' + ref.slice(2);
    if (this.urls[ref]) return this.urls[ref];
    try { const b = await idb.get(ref.slice(2)); if (!b) return null; return (this.urls[ref] = URL.createObjectURL(b)); } catch { return null; }
  },
  async text(ref) {
    if (ref.startsWith('a:')) {
      const r = await fetch('/_blob/' + ref.slice(2)); if (!r.ok) throw new Error('fetch ' + r.status); return r.text();
    }
    const b = await idb.get(ref.slice(2)); if (!b) throw new Error('missing-local'); return b.text();
  },
  async delFile(ref) {
    if (!ref) return;
    try { if (ref.startsWith('a:')) { if (this.assets) await this.assets.delete(ref.slice(2)); } else await idb.del(ref.slice(2)); } catch (e) { console.warn('delFile', e); }
  }
};

/* ---------- trạng thái ---------- */
N.defaults = () => ({
  v: 1, rv: 4,
  settings: {
    appTheme: 'auto',
    r: { theme: 'auto', font: 'noto', size: 17, lh: 1.6, align: 'justify', indent: 0, para: 2, margin: 30, paper: true },
    goal: 30, sleepAt: '23:30', restMin: 45, water: true, waterMin: 120, prank: true, companion: true, lucSize: 112, ai: true,
    voice: { engine: 'device', name: '', rate: 1, cv: 'buttery' }, duck: true,
    bg: { color: '', ref: null }, homeBg: null, boss: 80, freq: 1, xh: 'anh-em', daily: true, sleepOn: true,
    shelves: ['Ngược', 'Sủng', 'Đọc lại'], cv2: 'buttery'
  },
  stats: { days: {}, finished: 0, lastRead: 0, lastOpen: 0, goalDay: '' },
  persona: { recent: [], chat: [], log: [] },
  links: [], lastBook: null
});
const deepMerge = (a, b) => {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return b === undefined ? a : b;
  const o = Array.isArray(a) ? [] : { ...a };
  for (const k of Object.keys(b)) o[k] = (a && typeof a[k] === 'object' && a[k] && !Array.isArray(a[k])) ? deepMerge(a[k], b[k]) : b[k];
  return o;
};
N.deepMerge = deepMerge;
N.S = N.defaults();
N.books = [];
N.saveState = () => Store.saveState(N.S);
N.saveBook = (b) => { b.upd = Date.now(); Store.saveBook(b); };
N.bookById = (id) => N.books.find((b) => b.id === id);

N.isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
/* ---------- Font: thư viện font có tiếng Việt + font em tự thêm ---------- */
const GF = (fam, spec) => ({ fam, spec: spec || fam.replace(/ /g, '+') + ':ital,wght@0,400;0,700;1,400' });
N.FONTGROUPS = [
  ['Có chân · như sách in', [
    ['noto', 'Noto Serif', "'Noto Serif',serif", 0.93], ['lit', 'Literata', 'Literata,serif', 0.95], ['ebg', 'EB Garamond', "'EB Garamond',serif", 1.08],
    ['cri', 'Crimson Pro', "'Crimson Pro',serif", 1.08], ['spe', 'Spectral', 'Spectral,serif', 0.95], ['lora', 'Lora', 'Lora,serif', 0.96],
    ['mer', 'Merriweather', 'Merriweather,serif', 0.88, GF('Merriweather')], ['ss4', 'Source Serif', "'Source Serif 4',serif", 1, GF('Source Serif 4')],
    ['bit', 'Bitter', 'Bitter,serif', 0.94, GF('Bitter')], ['nti', 'Noticia Text', "'Noticia Text',serif", 0.95, GF('Noticia Text')]
  ]],
  ['Cổ điển · sang', [
    ['pfd', 'Playfair Display', "'Playfair Display',serif", 0.98, GF('Playfair Display')], ['cmg', 'Cormorant', "'Cormorant Garamond',serif", 1.16, GF('Cormorant Garamond', 'Cormorant+Garamond:ital,wght@0,500;0,700;1,500')],
    ['alg', 'Alegreya', 'Alegreya,serif', 1.05, GF('Alegreya')], ['rsl', 'Roboto Slab', "'Roboto Slab',serif", 0.92, GF('Roboto Slab', 'Roboto+Slab:wght@400;700')]
  ]],
  ['Không chân · hiện đại', [
    ['bvp', 'Be Vietnam Pro', "'Be Vietnam Pro',sans-serif", 0.9], ['nun', 'Nunito', 'Nunito,sans-serif', 0.97, GF('Nunito')],
    ['lex', 'Lexend', 'Lexend,sans-serif', 0.9, GF('Lexend', 'Lexend:wght@400;700')], ['qsd', 'Quicksand', 'Quicksand,sans-serif', 0.98, GF('Quicksand', 'Quicksand:wght@400;700')]
  ]],
  ['Viết tay · dễ thương', [
    ['phd', 'Patrick Hand', "'Patrick Hand',cursive", 1.12, GF('Patrick Hand', 'Patrick+Hand')], ['pgl', 'Pangolin', 'Pangolin,cursive', 1, GF('Pangolin', 'Pangolin')],
    ['mal', 'Mali', 'Mali,cursive', 0.95, GF('Mali', 'Mali:ital,wght@0,400;0,700;1,400')], ['chm', 'Charm', 'Charm,cursive', 1.08, GF('Charm', 'Charm:wght@400;700')],
    ['dsc', 'Dancing Script', "'Dancing Script',cursive", 1.2, GF('Dancing Script', 'Dancing+Script:wght@400;700')]
  ]]
];
N.FONTS = {}; N.FONTGROUPS.forEach(([, list]) => list.forEach(([id, n, css, k, gf]) => { N.FONTS[id] = [css, k, n, gf]; }));
const fontLinks = new Set();
const addCss = (href) => { if (fontLinks.has(href)) return; fontLinks.add(href); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); };
N.loadFont = (id) => { const f = N.FONTS[id]; if (f && f[3]) addCss(`https://fonts.googleapis.com/css2?family=${f[3].spec}&display=swap`); };
N.loadFontPreviews = () => {
  const fams = Object.values(N.FONTS).filter((f) => f[3]); if (!fams.length) return;
  const text = [...new Set(('Aa Đọc cùng anh ' + fams.map((f) => f[2]).join('')).split(''))].join('');
  addCss(`https://fonts.googleapis.com/css2?${fams.map((f) => 'family=' + f[3].fam.replace(/ /g, '+')).join('&')}&text=${encodeURIComponent(text)}&display=swap`);
};
N.userFonts = () => (N.S && N.S.settings.r.myFonts) || [];
N.fontOf = (id) => {
  if (N.FONTS[id]) return N.FONTS[id];
  const u = N.userFonts().find((x) => x.id === id);
  if (u) return [`'NoctU_${u.id}',serif`, u.k || 1, u.name];
  return N.FONTS.noto;
};
const fontLoaded = new Set();
N.loadUserFont = async (u) => {
  if (fontLoaded.has(u.id) || !('FontFace' in window)) return;
  try {
    const url = await N.Store.url(u.ref); if (!url) return;
    const buf = await (await fetch(url)).arrayBuffer();
    const ff = new FontFace('NoctU_' + u.id, buf); await ff.load(); document.fonts.add(ff); fontLoaded.add(u.id);
  } catch (e) { console.warn('font', u.name, e); }
};
N.loadUserFonts = () => Promise.all(N.userFonts().map((u) => N.loadUserFont(u)));
N.addUserFont = async () => {
  const [f] = await N.pickFile('fileFont'); if (!f) return null;
  if (!/\.(ttf|otf|woff2?)$/i.test(f.name)) { N.toast('Chọn file font .ttf, .otf, .woff hoặc .woff2 nhé.'); return null; }
  if (f.size > 15 * 1048576) { N.toast('File font lớn quá (tối đa 15 MB).'); return null; }
  try {
    const buf = await f.arrayBuffer();
    const id = N.rid(); const ff = new FontFace('NoctU_' + id, buf); await ff.load();
    document.fonts.add(ff); fontLoaded.add(id);
    const type = /woff2$/i.test(f.name) ? 'font/woff2' : /woff$/i.test(f.name) ? 'font/woff' : /otf$/i.test(f.name) ? 'font/otf' : 'font/ttf';
    const ref = await N.Store.putFile(new Blob([buf], { type }), type);
    const u = { id, name: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 40), ref, k: 1 };
    const r = N.S.settings.r; r.myFonts = [...(r.myFonts || []), u]; N.saveState();
    return u;
  } catch (e) { console.warn(e); N.toast('File này không đọc được như một font.'); return null; }
};
N.removeUserFont = (id) => {
  const r = N.S.settings.r; const u = (r.myFonts || []).find((x) => x.id === id); if (!u) return;
  r.myFonts = r.myFonts.filter((x) => x.id !== id); if (r.font === id) r.font = 'noto';
  try { N.Store.delFile(u.ref); } catch {}
  N.saveState();
};

N.applyTheme = () => {
  const t = N.S.settings.appTheme;
  document.documentElement.dataset.app = t === 'auto' ? (N.isNight() ? 'dark' : 'light') : t;
};

/* thống kê */
N.todaySec = () => N.S.stats.days[N.dkey()] || 0;
N.streak = () => {
  const d = new Date(); let n = 0;
  if (!N.S.stats.days[N.dkey(d)]) d.setDate(d.getDate() - 1);
  while ((N.S.stats.days[N.dkey(d)] || 0) >= 60) { n++; d.setDate(d.getDate() - 1); }
  return n;
};
N.bookPct = (b) => {
  if (b.done) return 100;
  const ch = b.chapters || []; if (!ch.length || !b.total) return 0;
  const pos = b.pos || { ch: 0, r: 0 };
  let before = 0; for (let i = 0; i < pos.ch && i < ch.length; i++) before += ch[i].n;
  const cur = ch[pos.ch] ? ch[pos.ch].n * (pos.r || 0) : 0;
  return N.clamp(Math.round(((before + cur) / b.total) * 100), 0, 100);
};

/* ---------- đọc file sách ---------- */
const BLOCK = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'LI', 'UL', 'OL', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER', 'MAIN', 'FIGURE', 'FIGCAPTION', 'TABLE', 'TBODY', 'THEAD', 'TR', 'TD', 'TH', 'PRE', 'HR', 'DL', 'DT', 'DD', 'CENTER', 'NAV', 'BODY']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'HEAD', 'TITLE', 'svg', 'SVG', 'IMG', 'IMAGE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'VIDEO', 'AUDIO']);
const tagOf = (n) => (n.localName || n.nodeName || '').toUpperCase();
const inlineHTML = (node) => {
  let s = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) s += N.esc(n.nodeValue.replace(/\s+/g, ' '));
    else if (n.nodeType === 1) {
      const t = tagOf(n); if (SKIP.has(t)) continue;
      if (t === 'BR') s += '<br>';
      else if (t === 'EM' || t === 'I' || t === 'CITE') s += '<em>' + inlineHTML(n) + '</em>';
      else if (t === 'STRONG' || t === 'B') s += '<strong>' + inlineHTML(n) + '</strong>';
      else if (t === 'SUP' || t === 'SUB' || t === 'SMALL') s += `<${t.toLowerCase()}>` + inlineHTML(n) + `</${t.toLowerCase()}>`;
      else s += inlineHTML(n);
    }
  }
  return s;
};
N.inlineHTML = inlineHTML;
const hasBlockChild = (el) => [...el.children].some((c) => BLOCK.has(tagOf(c)));
N.toBlocks = (root) => {
  const out = [];
  const push = (tag, html) => {
    html = html.replace(/^(\s|<br>)+|(\s|<br>)+$/g, '').trim();
    if (tag === 'hr') { out.push(['hr', '']); return; }
    if (!N.strip(html).trim()) return;
    out.push([tag, html]);
  };
  const leafTag = (t) => /^H[1-6]$/.test(t) ? 'h' : t === 'BLOCKQUOTE' ? 'q' : (t === 'LI' || t === 'DT' || t === 'DD') ? 'li' : 'p';
  const walk = (el) => {
    const t = tagOf(el);
    if (SKIP.has(t)) return;
    if (t === 'HR') { push('hr', ''); return; }
    if (!hasBlockChild(el)) { if (t !== 'BODY' || el.textContent.trim()) push(leafTag(t), inlineHTML(el)); return; }
    let buf = document.createElement('div');
    const flush = () => { if (buf.childNodes.length) { push('p', inlineHTML(buf)); buf = document.createElement('div'); } };
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 1 && BLOCK.has(tagOf(n))) { flush(); walk(n); }
      else if (n.nodeType === 1 && SKIP.has(tagOf(n))) continue;
      else buf.appendChild(n.cloneNode(true));
    }
    flush();
  };
  walk(root);
  return out;
};
const normPath = (p) => {
  const parts = []; for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.' && s !== '') parts.push(s); }
  return parts.join('/');
};
const dirOf = (p) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '');
const byTag = (doc, n) => [...doc.getElementsByTagNameNS('*', n)];
N.parseEpub = async (file) => {
  if (!window.JSZip) throw new Error('Thiếu bộ đọc EPUB');
  const zip = await JSZip.loadAsync(file);
  const rd = async (p) => {
    if (!p) return null;
    const f = zip.file(p) || zip.file(decodeURIComponent(p));
    return f ? f.async('string') : null;
  };
  const cont = await rd('META-INF/container.xml');
  if (!cont) throw new Error('File này không phải EPUB hợp lệ.');
  const cdoc = new DOMParser().parseFromString(cont, 'application/xml');
  const opfPath = byTag(cdoc, 'rootfile')[0]?.getAttribute('full-path');
  const opfText = await rd(opfPath); if (!opfText) throw new Error('Không tìm thấy mục lục trong EPUB.');
  const opf = new DOMParser().parseFromString(opfText, 'application/xml');
  const base = dirOf(opfPath);
  const title = (byTag(opf, 'title')[0]?.textContent || '').trim() || file.name.replace(/\.epub$/i, '');
  const author = byTag(opf, 'creator').map((e) => e.textContent.trim()).filter((x) => x && !/^(<?unknown>?|không rõ|n\/a|anonymous)$/i.test(x)).join(', ');
  const desc = N.cleanDesc(byTag(opf, 'description')[0]?.textContent || '');
  const tags = byTag(opf, 'subject').map((e) => e.textContent.trim()).filter((x) => x && x.length < 30).slice(0, 3);
  const manifest = {};
  byTag(opf, 'item').forEach((it) => {
    const href = it.getAttribute('href'); if (!href) return;
    manifest[it.getAttribute('id')] = { href: normPath(base + href.split('#')[0]), type: it.getAttribute('media-type') || '', props: it.getAttribute('properties') || '' };
  });
  const spine = byTag(opf, 'itemref').map((r) => manifest[r.getAttribute('idref')]).filter((x) => x && /x?html|xml/.test(x.type));
  const items = Object.values(manifest);
  let coverItem = items.find((m) => /cover-image/.test(m.props));
  if (!coverItem) { const meta = byTag(opf, 'meta').find((m) => m.getAttribute('name') === 'cover'); if (meta) coverItem = manifest[meta.getAttribute('content')]; }
  if (!coverItem) coverItem = items.find((m) => /^image\//.test(m.type) && /cover/i.test(m.href));
  const toc = {};
  const navItem = items.find((m) => /\bnav\b/.test(m.props));
  if (navItem) {
    const t = await rd(navItem.href);
    if (t) {
      const d = new DOMParser().parseFromString(t, 'text/html'); const nb = dirOf(navItem.href);
      d.querySelectorAll('a[href]').forEach((a) => { const h = normPath(nb + a.getAttribute('href').split('#')[0]); const tx = a.textContent.replace(/\s+/g, ' ').trim(); if (h && tx && !toc[h]) toc[h] = tx; });
    }
  } else {
    const ncx = items.find((m) => /ncx/.test(m.type));
    const t = ncx && await rd(ncx.href);
    if (t) {
      const d = new DOMParser().parseFromString(t, 'application/xml'); const nb = dirOf(ncx.href);
      byTag(d, 'navPoint').forEach((np) => {
        const lab = byTag(np, 'text')[0]?.textContent.replace(/\s+/g, ' ').trim(); const src = byTag(np, 'content')[0]?.getAttribute('src');
        if (lab && src) { const h = normPath(nb + src.split('#')[0]); if (!toc[h]) toc[h] = lab; }
      });
    }
  }
  const chapters = [];
  for (const it of spine) {
    const raw = await rd(it.href); if (!raw) continue;
    let doc = new DOMParser().parseFromString(raw, 'application/xhtml+xml');
    if (doc.getElementsByTagName('parsererror').length) doc = new DOMParser().parseFromString(raw, 'text/html');
    const body = doc.body || byTag(doc, 'body')[0]; if (!body) continue;
    const blocks = N.toBlocks(body);
    const textLen = blocks.reduce((s, b) => s + N.strip(b[1]).length, 0);
    if (textLen < 2) continue;
    let t = toc[it.href] || '';
    if (!t) { const hb = blocks.find((b) => b[0] === 'h'); t = hb ? N.strip(hb[1]).trim() : ''; }
    chapters.push({ t: (t || 'Phần ' + (chapters.length + 1)).slice(0, 140), b: blocks });
  }
  if (!chapters.length) throw new Error('Không đọc được nội dung chữ trong EPUB này.');
  let cover = null;
  if (coverItem && /image\/(jpeg|png|gif|webp)/.test(coverItem.type)) {
    const f = zip.file(coverItem.href) || zip.file(decodeURIComponent(coverItem.href));
    if (f) cover = new Blob([await f.async('arraybuffer')], { type: coverItem.type });
  }
  return { title, author, chapters, cover, desc, tags };
};
N.parseTxt = async (file) => {
  const buf = await file.arrayBuffer();
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { text = new TextDecoder('windows-1258').decode(buf); }
  text = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n').map((l) => l.trim());
  const head = /^(chương|chuong|chapter|hồi|quyển|phần|tiết|ngoại truyện|phiên ngoại|đệ\s+\S+\s+chương)\b[\s\S]{0,80}$/i;
  const chapters = []; let cur = null;
  for (const l of lines) {
    if (!l) continue;
    if (head.test(l) && l.length <= 90) { cur = { t: l, b: [] }; chapters.push(cur); continue; }
    if (!cur) { cur = { t: 'Mở đầu', b: [] }; chapters.push(cur); }
    cur.b.push(['p', N.esc(l)]);
  }
  let out = chapters.filter((c) => c.b.length);
  if (out.length <= 1 && out[0] && out[0].b.length > 80) {
    const all = out[0].b; out = [];
    for (let i = 0; i < all.length; i += 60) out.push({ t: 'Phần ' + (out.length + 1), b: all.slice(i, i + 60) });
  }
  if (!out.length) throw new Error('File TXT trống.');
  return { title: file.name.replace(/\.txt$/i, ''), author: '', chapters: out, cover: null };
};
N.shrinkImage = async (blob, maxH = 720) => {
  try {
    const bmp = await createImageBitmap(blob);
    const sc = Math.min(1, maxH / bmp.height);
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    return out || blob;
  } catch { return blob; }
};
N.cleanDesc = (t) => N.strip(String(t || '').replace(/<\/(p|div|h\d|li)>|<br\s*\/?>/gi, '\n')).replace(/[ \t\u00a0]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim().slice(0, 3000);
/* Giới thiệu: lấy dc:description; nếu file không có thì tìm chương "Văn án / Giới thiệu" ở đầu sách */
N.findIntro = (chapters) => {
  const RE = /văn\s*án|giới\s*thiệu|tóm\s*tắt|nội\s*dung\s*(chính|truyện)?$|lời\s*giới\s*thiệu|introduction|synopsis|blurb/i;
  const head = (x) => RE.test(N.strip(x).replace(/\s+/g, ' ').trim().slice(0, 40));
  for (const c of chapters.slice(0, 6)) {
    let blocks = null;
    if (RE.test(c.t || '')) blocks = c.b;
    else {
      const k = c.b.slice(0, 3).findIndex((b) => N.strip(b[1]).trim().length < 40 && head(b[1]));
      if (k >= 0) blocks = c.b.slice(k + 1);
    }
    if (!blocks) continue;
    const t = blocks.filter((b) => b[0] !== 'hr' && !(b[0] === 'h' && head(b[1]))).map((b) => N.strip(b[1]).replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
    if (t.length > 20) return t.slice(0, 3000);
  }
  return '';
};
N.findQuote = (chapters) => {
  for (const c of chapters.slice(0, 4)) for (const b of c.b) {
    const t = N.strip(b[1]).replace(/\s+/g, ' ').trim();
    const m = t.match(/“([^”]{18,110})”/); if (m) return '“' + m[1] + '”';
  }
  for (const c of chapters.slice(0, 2)) for (const b of c.b) {
    const t = N.strip(b[1]).replace(/\s+/g, ' ').trim();
    if (t.length > 30) { const s1 = t.split(/(?<=[.!?…])\s/)[0]; return s1.length <= 120 ? s1 : s1.slice(0, 110) + '…'; }
  }
  return '';
};
N.parseFile = async (f) => {
  const isEpub = /\.epub$/i.test(f.name) || f.type === 'application/epub+zip';
  const isTxt = /\.txt$/i.test(f.name) || f.type === 'text/plain';
  if (!isEpub && !isTxt) throw new Error('Mới đọc được file EPUB và TXT.');
  const data = isEpub ? await N.parseEpub(f) : await N.parseTxt(f);
  data.fmt = isEpub ? 'epub' : 'txt'; data.file = f.name; data.size = f.size;
  data.quote = N.findQuote(data.chapters);
  if (!data.desc) data.desc = N.findIntro(data.chapters);
  data.n = data.chapters.map((c) => c.b.reduce((s, b) => s + N.strip(b[1]).length, 0) || 1);
  return data;
};
N.saveParsed = async (data, opt = {}) => {
  const json = JSON.stringify({ v: 1, chapters: data.chapters });
  const content = await Store.putFile(new Blob([json], { type: 'application/json' }), 'application/json');
  let cover = null;
  if (data.cover) { const small = await N.shrinkImage(data.cover, 720); cover = await Store.putFile(small, small.type || 'image/jpeg'); }
  const chapters = data.chapters.map((c, i) => ({ t: c.t, n: data.n[i] }));
  const book = {
    id: N.rid(), title: data.title.slice(0, 200), author: (data.author || '').slice(0, 200), content, cover, bg: opt.bg || null, bgColor: opt.bgColor || '',
    useCover: opt.useCover !== false, desc: data.desc || '', introScan: true, tags: data.tags || [], quote: data.quote || '',
    chapters, total: chapters.reduce((s, c) => s + c.n, 0), addedAt: Date.now(), lastAt: 0, pos: { ch: 0, p: 0, r: 0 },
    done: false, fav: false, marks: [], hls: [], fmt: data.fmt, sec: 0, shelf: []
  };
  N.books.push(book); N.saveBook(book);
  return book;
};
N.importFiles = async (files) => {
  if (!files || !files.length) return null;
  const sh = N.sheet(`<div class="row" style="gap:14px;padding:6px 0 10px"><img src="doc_sach.webp" alt="" style="height:90px" class="idle"><div class="grow"><h2 style="font-size:17px">Đang mở sách…</h2><p class="muted" id="impMsg" style="margin:4px 0 0;font-size:13px"></p></div></div>`);
  const msg = (t) => { const e = sh.el.querySelector('#impMsg'); if (e) e.textContent = t; };
  let last = null; const errs = [];
  for (const f of files) {
    try { msg(f.name); const d = await N.parseFile(f); msg('Đang cất vào thư viện…'); last = await N.saveParsed(d); }
    catch (e) { console.warn(e); errs.push(f.name + ': ' + (e.message || 'lỗi không rõ')); }
  }
  sh.close();
  if (errs.length) N.modal({ title: 'Có file chưa mở được', text: errs.join('\n'), ok: 'Đã hiểu', cancel: '', img: 'ngac_nhien' });
  if (last && N.Luc) N.Luc.say('importBook');
  return last;
};
}
