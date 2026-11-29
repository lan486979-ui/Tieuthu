'use strict';
/* Trình đọc: chương, kiểu chữ, tô sáng, ghi chú, dấu trang, giọng đọc, trò phá. */
{
const N = window.N;
const THEMES = {
  sang: { n: 'Sáng', bg: '#ece3dc', page: '#fbf6f1', ink: '#33261f', muted: '#806a5a', line: 'rgba(120,90,70,.15)', bar: 'rgba(236,227,220,.97)', accent: '#a25f61', dlg: '#93424e' },
  giay: { n: 'Giấy cũ', bg: '#e6dccd', page: '#f8f1e6', ink: '#33261f', muted: '#806a5a', line: 'rgba(120,90,70,.16)', bar: 'rgba(230,220,205,.97)', accent: '#a25f61', paper: true, dlg: '#8f3f4b' },
  diu: { n: 'Xanh dịu', bg: '#d4dfd0', page: '#e7efe4', ink: '#2f3a2e', muted: '#566553', line: 'rgba(60,80,60,.15)', bar: 'rgba(212,223,208,.97)', accent: '#557a57', dlg: '#2b5a68' },
  toi: { n: 'Tối ấm', bg: '#131011', page: '#251f20', ink: '#dccfc8', muted: '#a3918b', line: 'rgba(255,255,255,.07)', bar: 'rgba(19,16,17,.97)', accent: '#dba3a3', dark: true, dlg: '#eab4a7' },
  dem: { n: 'Đêm sâu', bg: '#000000', page: '#151516', ink: '#bdb6b1', muted: '#8d8682', line: 'rgba(255,255,255,.07)', bar: 'rgba(0,0,0,.97)', accent: '#c9a0a0', dark: true, dlg: '#d6a79d' }
};
const FONTS = N.FONTS;
const PAL = {
  light: { ink: [['#2b2522', 'Mực đen'], ['#3d3028', 'Nâu'], ['#2f3b4a', 'Xanh than'], ['#45364f', 'Tím than']],
           dlg: [['#93424e', 'Hồng đất'], ['#2b5a68', 'Xanh biển'], ['#6e4a8c', 'Tím'], ['#94551c', 'Cam đất'], ['#3b6b3f', 'Xanh lá']] },
  dark: { ink: [['#ece6e1', 'Trắng ngà'], ['#d0c6be', 'Xám ấm'], ['#e2d7c0', 'Vàng ngà'], ['#cdd5de', 'Xanh xám']],
          dlg: [['#eab4a7', 'Hồng đào'], ['#9fc6d6', 'Xanh nhạt'], ['#c9b3e6', 'Tím nhạt'], ['#e6c48a', 'Vàng mật'], ['#a9d1a3', 'Xanh lá nhạt']] }
};
const HL = { y: 'Vàng', p: 'Hồng', g: 'Xanh lá', b: 'Xanh dương' };
const HLC = { y: '#efc36f', p: '#e39aa5', g: '#9cc59a', b: '#8fb0e3' };
const clean = (h) => String(h || '').replace(/<(?!\/?(em|strong|br|sup|sub|small)\b)[^>]*>/gi, '').replace(/<(\/?)(em|strong|br|sup|sub|small)\b[^>]*>/gi, '<$1$2>');
const blockTag = { p: 'p', h: 'h3', q: 'blockquote', li: 'p', hr: 'hr' };
const norm = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();

/* Loại giấy: vân phủ lên màu trang (không cần thêm ảnh) */
const noise = (o) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${o.w || 260}' height='${o.h || 260}'><filter id='n'><feTurbulence type='${o.type || 'fractalNoise'}' baseFrequency='${o.f}' numOctaves='${o.oct || 3}' seed='${o.seed || 7}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${o.r} 0 0 0 0 ${o.g} 0 0 0 0 ${o.b} ${o.k} 0 0 0 ${o.o}'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o.op}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
};
const PAPERS = [['none', 'Trơn'], ['min', 'Giấy mịn'], ['nham', 'Giấy nhám'], ['kraft', 'Giấy kraft'], ['co', 'Giấy cũ'], ['mythuat', 'Giấy mỹ thuật'], ['ke', 'Giấy kẻ dòng']];
N.PAPERS = PAPERS;
/* Mực theo loại giấy: lớp hạt phủ lên chữ (screen trên nền sáng, multiply trên nền tối) + loang mực nhẹ. Giữ nhẹ để vẫn dễ đọc. */
N.inkFx = (type, dark) => {
  const sp = dark ? { r: 0, g: 0, b: 0 } : { r: 1, g: 1, b: 1 };
  const blend = dark ? 'multiply' : 'screen';
  const g = (o) => noise({ ...sp, ...o });
  switch (type) {
    case 'min': return { shadow: '0 0 .3px currentColor' };
    case 'nham': return { over: g({ f: 1.1, oct: 2, k: 2.4, o: -1.35, op: 1, seed: 21 }), op: dark ? 0.5 : 0.55, blend, shadow: '0 0 .45px currentColor', fade: 92 };
    case 'kraft': return { over: g({ type: 'turbulence', f: '0.03 0.5', oct: 2, k: 1.8, o: -0.95, op: 1, seed: 13 }), op: 0.4, blend, shadow: '0 0 .7px color-mix(in srgb, currentColor 45%, transparent)', fade: 90 };
    case 'co': return { over: g({ f: 0.035, oct: 3, k: 1.6, o: -0.85, op: 1, seed: 9, w: 420, h: 420 }), op: 0.38, blend, shadow: '0 0 .6px color-mix(in srgb, currentColor 40%, transparent)', fade: 84 };
    case 'mythuat': return { over: g({ f: 0.55, oct: 2, k: 1.9, o: -1.05, op: 1, seed: 4 }), op: 0.4, blend, shadow: '0 0 .5px color-mix(in srgb, currentColor 50%, transparent)', fade: 93 };
    default: return {};
  }
};
N.inkVars = (type, dark, ink, dlg, page) => {
  const f = N.inkFx(type, dark);
  const fade = (c) => (f.fade && c && c !== 'inherit' ? `color-mix(in srgb, ${c} ${f.fade}%, ${page})` : c);
  return { '--rtext': fade(ink), '--rdlg': fade(dlg), '--rover': f.over || 'none', '--roverop': f.op ?? 0, '--roverblend': f.blend || 'normal', '--rshadow': f.shadow || 'none' };
};
N.paperCss = (type, dark) => {
  const c = dark ? { r: 1, g: 1, b: 1 } : { r: 0.32, g: 0.22, b: 0.14 };
  const m = (x) => ({ ...c, ...x });
  switch (type) {
    case 'min': return dark ? { img: noise(m({ f: 0.75, oct: 2, k: 1.4, o: -0.55, op: 0.16 })) } : { img: 'url(paper.jpg)', size: '320px 320px', blend: 'multiply' };
    case 'nham': return { img: noise(m({ f: 0.95, oct: 3, k: 2.6, o: -1.25, op: dark ? 0.35 : 0.55 })) + ', ' + noise(m({ f: 0.45, oct: 2, k: 1.2, o: -0.45, op: dark ? 0.12 : 0.18, seed: 3 })) };
    case 'kraft': return { img: noise(m({ type: 'turbulence', f: '0.012 0.38', oct: 2, k: 1.7, o: -0.6, op: dark ? 0.18 : 0.26, seed: 11 })) + ', ' + noise(m({ f: 0.8, oct: 2, k: 1.6, o: -0.8, op: dark ? 0.16 : 0.28 })), tint: dark ? '' : 'linear-gradient(rgba(176,128,72,.13),rgba(176,128,72,.13))' };
    case 'co': return { img: noise(m({ f: 0.011, oct: 4, k: 1.5, o: -0.62, op: dark ? 0.16 : 0.3, seed: 5, w: 520, h: 520 })) + ', ' + noise(m({ f: 0.7, oct: 2, k: 1.3, o: -0.6, op: dark ? 0.12 : 0.2 })), tint: dark ? '' : 'radial-gradient(ellipse at center, rgba(255,240,200,0) 55%, rgba(150,105,50,.16) 100%), linear-gradient(rgba(214,180,120,.12),rgba(214,180,120,.12))' };
    case 'mythuat': return { img: `repeating-linear-gradient(0deg, rgba(${dark ? '255,255,255,.035' : '90,60,40,.05'}) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(${dark ? '255,255,255,.03' : '90,60,40,.045'}) 0 1px, transparent 1px 3px), ` + noise(m({ f: 0.6, oct: 2, k: 1.2, o: -0.5, op: dark ? 0.1 : 0.16 })) };
    case 'ke': return { img: noise(m({ f: 0.75, oct: 2, k: 1.4, o: -0.55, op: dark ? 0.08 : 0.12 })), lines: dark ? 'rgba(255,255,255,.1)' : 'rgba(110,135,170,.32)' };
    default: return { img: 'none' };
  }
};
const hexL = (h) => { const m = String(h || '').replace('#', ''); if (m.length < 6) return 1; const [r, g, b] = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const mixHex = (h, to, k) => { const m = h.replace('#', ''); const t = to.replace('#', ''); return '#' + [0, 2, 4].map((i) => Math.round(parseInt(m.slice(i, i + 2), 16) * (1 - k) + parseInt(t.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''); };
N.customTheme = (page) => {
  page = /^#[0-9a-f]{6}$/i.test(page || '') ? page : '#f3e9e2';
  const dark = hexL(page) < 0.2;
  return dark
    ? { n: 'Màu tự chọn', bg: mixHex(page, '#000000', 0.35), page, ink: '#e6ddd6', muted: '#a99c96', line: 'rgba(255,255,255,.08)', bar: mixHex(page, '#000000', 0.35), accent: '#dba3a3', dark: true, dlg: '#eab4a7' }
    : { n: 'Màu tự chọn', bg: mixHex(page, '#5a4030', 0.1), page, ink: '#2f2622', muted: '#7d6a5f', line: 'rgba(90,60,40,.15)', bar: mixHex(page, '#5a4030', 0.1), accent: '#a25f61', dlg: '#93424e' };
};
N.READER_FONTS = new Proxy({}, { get: (o, k) => N.fontOf(k)[0] });
N.READER_THEMES = [['auto', 'Theo giờ', 'linear-gradient(135deg,#f8f1e6 50%,#251f20 50%)']].concat(Object.entries(THEMES).map(([k, t]) => [k, t.n, t.page]));
N.PAL = PAL;
N.readerTheme = () => R.theme();
const R = N.Reader = {
  open: false, book: null, data: null, ch: 0, els: [], orig: [], bare: false, marksHidden: false, cache: {},
  sess: { sec: 0, lastAct: 0, restAt: 0, waterAt: 0 },
  sessionMin() { return this.open ? Math.floor(this.sess.sec / 60) : 0; },
  theme() { const s = N.S.settings.r; if (s.theme === 'custom') return N.customTheme(s.custom); return THEMES[s.theme === 'auto' ? (N.isNight() ? 'toi' : 'giay') : s.theme] || THEMES.giay; },
  paperType() { const s = N.S.settings.r; return s.paperType || (s.paper ? 'min' : 'none'); },
  async load(book) {
    if (this.cache[book.id]) return this.cache[book.id];
    const txt = await N.Store.text(book.content);
    const d = JSON.parse(txt);
    this.cache = { [book.id]: d };
    return d;
  },
  async openBook(id, loc) {
    const book = N.bookById(id); if (!book) return;
    let data;
    try { data = await this.load(book); } catch (e) {
      console.warn(e);
      N.modal({ title: 'Chưa mở được truyện', text: e.message === 'missing-local' ? 'Nội dung cuốn này chỉ được lưu trên máy đã nhập nó. Em nhập lại file trên máy này nhé.' : 'Không tải được nội dung truyện. Em thử lại sau nhé.', ok: 'Đã hiểu', cancel: '', img: 'khoc' });
      return;
    }
    if (!book.quote) { book.quote = N.findQuote(data.chapters); }
    this.book = book; this.data = data; this.open = true; this.bare = false; this.marksHidden = false;
    if (book.chapters.length !== data.chapters.length) book.chapters = data.chapters.map((c) => ({ t: c.t, n: c.b.reduce((s, b) => s + N.strip(b[1]).length, 0) || 1 }));
    this.sess = { sec: 0, lastAct: Date.now(), restAt: 0, waterAt: 0, openedAt: Date.now() };
    N.S.lastBook = id; book.lastAt = Date.now(); N.saveBook(book); N.saveState();
    const el = N.$('#reader'); el.classList.remove('hide');
    document.body.style.overflow = 'hidden';
    this.shell();
    this.applyStyle();
    const pos = loc || book.pos || { ch: 0, p: 0 };
    await this.showChapter(pos.ch || 0, loc ? loc.p : pos.p, null, true);
    N.Luc && N.placeLuc();
  },
  close() {
    this.savePos(true);
    N.Voice.stop();
    this.open = false; this.hideSel(); N.$('#luc').classList.remove('along');
    N.$('#reader').classList.add('hide'); N.$('#reader').innerHTML = '';
    document.body.style.overflow = '';
    N.$$('.dogon').forEach((d) => d.remove());
    N.placeLuc();
    N.go(N.cur || 'home', N.arg);
  },
  shell() {
    const b = this.book; const el = N.$('#reader');
    el.innerHTML = `
    <div class="rtop">
      <button class="iconbtn" data-a="close" aria-label="Đóng truyện">${N.ic('back')}</button>
      <div class="rt"><small></small><b id="rchT"></b></div>
      <button class="iconbtn" data-a="mark" aria-label="Dấu trang" id="rMarkBtn">${N.ic('bookmark')}</button>
      <button class="iconbtn" data-a="style" aria-label="Kiểu chữ" style="font-family:var(--serif);font-size:17px">Aa</button>
      <button class="iconbtn" data-a="theme" aria-label="Đổi nền sáng tối" id="rThemeBtn">${N.ic('moon')}</button>
    </div>
    <div id="rbanner"></div>
    <div id="rscroll"><div class="rib hide" id="rrib"></div><article id="rart" lang="vi"></article></div>
    <div class="mpill hide" id="rmpill"><span style="color:var(--raccent)">${N.ic('music', 15)}</span><span id="rmname"></span><button data-a="mtoggle" aria-label="Dừng nhạc" id="rmbtn">${N.ic('pause', 13)}</button></div>
    <div class="along hide" id="ralong"></div>
    <div class="rbot" id="rbot">
      <div class="prog"><span id="rchn"></span><input type="range" id="rrange" min="0" max="1000" value="0" aria-label="Kéo để chuyển chương"><span id="rpct">0%</span></div>
      <div class="vbar hide" id="rvbar">
        <button class="iconbtn" data-a="vtoggle" aria-label="Tạm dừng hoặc tiếp tục" id="rvplay">${N.ic('pause', 22)}</button>
        <div class="grow" style="font-size:12.5px"><b style="font-weight:500">Đang đọc to</b><span class="sub" id="rvinfo"></span></div>
        <select id="rvtimer" aria-label="Hẹn giờ tắt" style="width:auto;min-height:36px;font-size:13px"><option value="0">Không hẹn giờ</option><option value="15">Tắt sau 15′</option><option value="30">Tắt sau 30′</option><option value="60">Tắt sau 60′</option></select>
        <button class="iconbtn" data-a="vstop" aria-label="Dừng đọc">${N.ic('stop', 20)}</button>
      </div>
      <div class="tools" id="rtools">
        <button data-a="toc">${N.ic('list')}Mục lục</button>
        <button data-a="mynotes">${N.ic('note')}Ghi chú</button>
        <button data-a="listen">${N.ic('headphones')}Nghe</button>
        <button data-a="music">${N.ic('music')}Nhạc</button>
        <button data-a="luc" id="rLucBtn"><img src="avatar.webp" alt="">Lục Tổng</button>
      </div>
    </div>`;
    el.querySelector('.rt small').textContent = b.title;
    const sc = N.$('#rscroll');
    let raf = 0;
    sc.addEventListener('scroll', () => { this.sess.lastAct = Date.now(); if (!raf) raf = requestAnimationFrame(() => { raf = 0; this.onScroll(); }); }, { passive: true });
    ['touchstart', 'keydown', 'pointerdown'].forEach((ev) => el.addEventListener(ev, () => { this.sess.lastAct = Date.now(); }, { passive: true }));
    const rr = N.$('#rrange');
    rr.addEventListener('input', () => { const i = this.chAt(Number(rr.value) / 1000); N.$('#rchn').textContent = `Chương ${i + 1}/${b.chapters.length}`; this.paintRange(Number(rr.value) / 10); });
    rr.addEventListener('change', () => this.showChapter(this.chAt(Number(rr.value) / 1000), 0));
    N.$('#rvtimer').addEventListener('change', (e) => N.Voice.setTimer(Number(e.target.value)));
    el.onclick = (e) => this.onClick(e);
    this.alongOpen = false; this.musicPill();
  },
  chAt(f) { const ch = this.book.chapters; let acc = 0; const target = f * this.book.total; for (let i = 0; i < ch.length; i++) { acc += ch[i].n; if (acc >= target) return i; } return ch.length - 1; },
  paintRange(pc) { const rr = N.$('#rrange'); if (rr) rr.style.background = `linear-gradient(90deg, var(--raccent) ${pc}%, var(--rtrack) ${pc}%)`; },
  musicPill() {
    const p = N.$('#rmpill'); if (!p) return;
    const name = N.Music.nowName(); const playing = N.Music.isPlaying();
    p.classList.toggle('hide', !name);
    if (name) { N.$('#rmname').textContent = name; N.$('#rmbtn').innerHTML = N.ic(playing ? 'pause' : 'play', 13); }
  },
  alongPanel() {
    const p = N.$('#ralong'); if (!p) return;
    p.classList.toggle('hide', !this.alongOpen);
    N.$('#rLucBtn')?.classList.toggle('on', this.alongOpen);
    N.$('#luc').classList.toggle('along', this.alongOpen);
    if (!this.alongOpen) return;
    const ai = N.AI.on() || (!N.inClaude && N.AI.s);
    const prank = N.S.settings.prank; const hidden = N.S.settings.lucInReader === false;
    p.innerHTML = `<div class="st"><span><img src="avatar.webp" alt="">${hidden ? 'Lục Tổng đang ẩn' : 'Lục Tổng đang đọc cùng em'}<i style="width:6px;height:6px;border-radius:50%;background:#4f8a57;display:block"></i></span><span class="grow" style="border:0;background:none"></span><em>Chế độ phá: ${prank ? 'bật' : 'tắt'}</em></div>
      <div class="chs">${ai ? '<button data-a="ask">Anh nghĩ sao về đoạn này?</button><button data-a="sum">Tóm tắt giúp em</button><button data-a="along">Ghi chú bên lề giúp em</button>' : '<button data-a="talk">Nói gì đó đi</button><button data-a="cat" data-c="love">Nhớ em không?</button><button data-a="cat" data-c="bong">Bông đâu rồi?</button>'}<button data-a="prank">${prank ? 'Thôi đừng phá nữa' : 'Phá tiếp đi'}</button><button data-a="lucHide">${hidden ? 'Hiện anh ấy lại' : 'Ẩn Lục Tổng khi đọc'}</button></div>`;
  },
  async askAI(kind) {
    if (!N.AI.s) { N.toast(N.inClaude ? 'Mở app trong Claude để anh trả lời.' : 'Dán API key trong Cá nhân để anh trả lời.'); return; }
    const top = this.topIndex(); const paras = [];
    for (let k = top; k < this.els.length && paras.length < 6; k++) { const t = this.els[k].textContent.trim(); if (t.length > 10) paras.push(t.slice(0, 600)); }
    N.Luc.show('Để anh xem…', 'doc_sach', { ms: 30000, raw: true });
    const q = kind === 'sum' ? 'Tóm tắt thật ngắn (2 câu) đoạn này theo giọng của anh, rồi nói với em một câu.' : 'Nói cảm nghĩ của anh về đoạn này (1–2 câu), như đang đọc cùng em.';
    try {
      const out = await N.AI.chat(`Em đang đọc "${this.book.title}", chương ${this.ch + 1}. Đoạn trên màn hình:\n${paras.join('\n')}\n\n${q}`);
      N.Luc.show(out.text || 'Đọc tiếp đi, anh đang xem.', out.mood, { ms: 12000, raw: true });
    } catch (e) { console.warn(e); N.Luc.show(e.code === 'bad_key' ? 'API key chưa đúng. Em kiểm tra lại nhé.' : 'Anh chưa trả lời được lúc này.', 'im', { raw: true }); }
  },
  nightOverlay() {
    if (N.$('.night')) return;
    const MO = {
      gian: ['gian', 'đang giận', '#e07a7a', 'Một giờ rồi em bé. Gập sách lại, đi ngủ. Đừng để anh nhắc lần hai.', ''],
      doi: ['doi', 'đang dỗi', '#d9a0a0', '...Mười phút thôi. Anh đếm đấy.', ''],
      vui: ['vui', 'hài lòng', '#8fbf8f', 'Ngoan. Mai anh giữ chỗ chương ' + (this.ch + 1) + ' cho em.', 'Đã lưu vị trí đọc']
    };
    const d = new Date(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    MO.gian[3] = `${hm} rồi em bé. Gập sách lại, đi ngủ. Đừng để anh nhắc lần hai.`;
    const mins = Math.max(1, this.sessionMin());
    MO.gian[4] = `Em đã đọc liền ${mins >= 60 ? Math.floor(mins / 60) + ' giờ ' + (mins % 60) + ' phút' : mins + ' phút'}`;
    const o = document.createElement('div'); o.className = 'night';
    const draw = (k) => {
      const m = MO[k];
      const until = new Date(Date.now() + 10 * 60000);
      if (k === 'doi') m[4] = `Sách sẽ tự gập lúc ${String(until.getHours()).padStart(2, '0')}:${String(until.getMinutes()).padStart(2, '0')}`;
      o.innerHTML = `<img src="${m[0]}.webp" alt="" class="a-hop"><div class="card2"><div class="who"><i style="background:${m[2]}"></i>Lục Tổng · ${m[1]}</div><p></p><div class="sb"></div>
        <div class="bt">${k === 'vui' ? '<button class="b" data-n="ok" style="grid-column:1/span 2">Chúc anh ngủ ngon</button>' : '<button class="a" data-n="beg">Năn nỉ thêm 10 phút</button><button class="b" data-n="yes">Vâng, em đi ngủ</button>'}</div></div>`;
      o.querySelector('p').textContent = N.xh(m[3]); o.querySelector('.sb').textContent = m[4];
    };
    draw('gian');
    o.onclick = (e) => {
      const n = e.target.closest('[data-n]')?.dataset.n; if (!n) return;
      if (n === 'beg') { draw('doi'); setTimeout(() => { o.remove(); clearTimeout(this._nightT); this._nightT = setTimeout(() => { if (this.open) { this.savePos(true); this.close(); N.Luc.say('evening', { fallback: 'sleep' }); } }, 10 * 60000); }, 2200); }
      if (n === 'yes') { draw('vui'); this.savePos(true); }
      if (n === 'ok') { o.remove(); if (this.open) this.close(); }
    };
    document.body.appendChild(o);
  },
  col(k) { const s = N.S.settings.r; const m = this.theme().dark ? 'dark' : 'light'; return (s.colors && s.colors[m] && s.colors[m][k]) || null; },
  vars() {
    const s = N.S.settings.r; const t = this.theme(); const f = N.fontOf(s.font); N.loadFont(s.font);
    const v = {
      '--rbg': t.bg, '--rpage': t.page, '--rtext': this.col('ink') || t.ink, '--rdlg': s.dlg === false ? 'inherit' : (this.col('dlg') || t.dlg), '--rink': t.ink, '--rmuted': t.muted, '--rline': t.line, '--rbar-bg': t.bar, '--raccent': t.accent, '--rtrack': t.dark ? '#3a3031' : '#e6d8c8',
      '--rfont': f[0], '--rsize': (s.size * f[1]).toFixed(1) + 'px', '--rlh': s.lh, '--ralign': s.align,
      '--rindent': s.indent ? (s.indent * 1.1) + 'em' : '0', '--rpara': ['0', '.6em', '1.15em'][s.para] || '0', '--rmargin': s.margin + 'px',
      '--rwrap': s.even === false ? 'wrap' : 'pretty',
      '--hy': t.dark ? 'rgba(220,170,90,.24)' : 'rgba(238,190,110,.4)', '--hp': t.dark ? 'rgba(217,140,150,.22)' : 'rgba(217,140,150,.26)',
      '--hg': t.dark ? 'rgba(140,190,140,.2)' : 'rgba(150,200,150,.32)', '--hb': t.dark ? 'rgba(130,160,220,.22)' : 'rgba(130,160,220,.28)',
      '--hl': t.dark ? 'rgba(150,140,200,.22)' : 'rgba(150,140,200,.24)', '--hlcard': t.dark ? 'rgba(80,72,110,.35)' : 'rgba(240,236,250,.9)'
    };
    const pc = N.paperCss(this.paperType(), !!t.dark);
    const layers = [pc.img, pc.extra, pc.tint].filter((x) => x && x !== 'none');
    v['--rtex'] = layers.length ? layers.join(', ') : 'none';
    v['--rtexsize'] = [pc.size || 'auto', pc.extra ? 'auto' : null, pc.tint ? 'auto' : null].filter(Boolean).join(', ');
    v['--rtexpos'] = pc.pos || '0 0';
    v['--rtexblend'] = pc.blend || 'normal';
    v['--rrule'] = pc.lines || 'transparent';
    Object.assign(v, N.inkVars(this.paperType(), !!t.dark, v['--rtext'], v['--rdlg'], t.page));
    return { v, ke: !!pc.lines, dark: !!t.dark };
  },
  applyStyle() {
    const el = N.$('#reader'); if (!el) return;
    const t = this.theme(); const { v, ke } = this.vars();
    for (const [k, x] of Object.entries(v)) el.style.setProperty(k, x);
    el.classList.toggle('ke', ke);
    el.classList.toggle('bare', this.bare);
    el.style.colorScheme = t.dark ? 'dark' : 'light';
    const tb = N.$('#rThemeBtn'); if (tb) tb.innerHTML = N.ic(t.dark ? 'sun' : 'moon');
    requestAnimationFrame(() => { const bot = N.$('#rbot'); if (bot) document.documentElement.style.setProperty('--rbar', bot.offsetHeight + 'px'); N.placeLuc(); });
  },
  async showChapter(i, p = 0, r = null, silent = false) {
    const d = this.data; i = N.clamp(i, 0, d.chapters.length - 1);
    const changed = i !== this.ch;
    this.ch = i; this.hideSel();
    const c = d.chapters[i];
    this.orig = c.b.map((b) => clean(b[1]));
    const art = N.$('#rart');
    const parts = [`<div class="pgtitle"></div><header class="chh"><small>CHƯƠNG ${i + 1} / ${d.chapters.length}</small><h2></h2><i></i></header>`];
    c.b.forEach((b, k) => {
      const tg = blockTag[b[0]] || 'p';
      const dup = k === 0 && b[0] === 'h' && norm(c.t).endsWith(norm(N.strip(b[1])));
      parts.push(tg === 'hr' ? `<hr data-i="${k}">` : `<${tg} data-i="${k}"${b[0] === 'li' ? ' class="li"' : ''}${dup ? ' hidden' : ''}>${this.orig[k]}</${tg}>`);
    });
    const last = i === d.chapters.length - 1;
    parts.push(`<div class="chnav">${i > 0 ? '<button class="btn ghost" data-a="prev">Chương trước</button>' : ''}${last ? `<button class="btn" data-a="finish">${this.book.done ? 'Đã đọc xong' : 'Hoàn thành cuốn này'}</button>` : '<button class="btn" data-a="next">Chương tiếp</button>'}</div>`);
    art.innerHTML = parts.join('');
    art.querySelector('.chh h2').textContent = c.t;
    art.querySelector('.pgtitle').textContent = this.book.title;
    this.els = N.$$('[data-i]', art);
    if (changed) try { N.Music.chapterMood(art.textContent.slice(0, 20000)); } catch {}
    this.els.forEach((el) => this.dialogue(el));
    this.renderAllHL();
    N.$('#rchT').textContent = c.t;
    N.$('#rchn').textContent = `Chương ${i + 1}/${d.chapters.length}`;
    const sc = N.$('#rscroll');
    requestAnimationFrame(() => {
      if (p > 0 && this.els[p]) sc.scrollTop = this.els[p].offsetTop - 12;
      else if (r != null) sc.scrollTop = r * (sc.scrollHeight - sc.clientHeight);
      else sc.scrollTop = 0;
      this.onScroll();
    });
    if (changed && !silent && Math.random() < 0.35) setTimeout(() => N.Luc.say('chapter'), 900);
    this.savePos();
  },
  topIndex() {
    const sc = N.$('#rscroll'); const y = sc.scrollTop + 20;
    let lo = 0, hi = this.els.length - 1, ans = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (this.els[m].offsetTop <= y) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  },
  onScroll() {
    const sc = N.$('#rscroll'); if (!sc || !this.book) return;
    const max = sc.scrollHeight - sc.clientHeight;
    const r = max > 0 ? sc.scrollTop / max : 1;
    this.book.pos = { ch: this.ch, p: this.topIndex(), r: Math.round(r * 1000) / 1000 };
    const pc = N.bookPct(this.book); N.$('#rpct').textContent = pc + '%';
    const rr = N.$('#rrange'); if (rr && document.activeElement !== rr) { rr.value = pc * 10; this.paintRange(pc); }
    const top = this.book.pos.p;
    const has = !this.marksHidden && this.book.marks.some((m) => m.ch === this.ch && m.p >= top && m.p <= top + 2);
    N.$('#rrib').classList.toggle('hide', !has);
    N.$('#rMarkBtn').style.color = has ? 'var(--raccent)' : '';
    clearTimeout(this._st); this._st = setTimeout(() => this.savePos(), 1500);
  },
  savePos(force) {
    if (!this.book) return;
    this.book.lastAt = Date.now();
    N.saveBook(this.book);
    if (force) N.Store.flushAll();
  },
  /* ---------- tô sáng ---------- */
  renderAllHL() {
    const art = N.$('#rart');
    N.$$('.lnote', art).forEach((n) => n.remove());
    const by = {};
    for (const h of this.book.hls) if (h.ch === this.ch) (by[h.p] = by[h.p] || []).push(h);
    for (const p of Object.keys(by)) this.renderBlock(Number(p), by[p]);
  },
  renderBlock(k, list) {
    const el = this.els[k]; if (!el || el.tagName === 'HR') return;
    list = list || this.book.hls.filter((h) => h.ch === this.ch && h.p === k);
    el.innerHTML = this.orig[k];
    this.dialogue(el);
    const nx = el.nextElementSibling; if (nx && nx.classList.contains('lnote')) nx.remove();
    for (const h of [...list].sort((a, b) => a.s - b.s)) this.wrap(el, h);
    const luc = list.filter((h) => h.by === 'luc' && h.note);
    if (luc.length) {
      const card = document.createElement('div'); card.className = 'lnote';
      card.innerHTML = `<img src="avatar.webp" alt=""><div><small class="muted" style="font-size:11px">Lục Tổng ghi bên lề</small><q></q></div>`;
      card.querySelector('q').textContent = luc[luc.length - 1].note;
      card.dataset.h = luc[luc.length - 1].id;
      el.after(card);
    }
  },
  wrapRange(el, s0, e0, make, last) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let pos = 0; const segs = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const len = n.nodeValue.length; const a = Math.max(s0, pos), b = Math.min(e0, pos + len);
      if (a < b) segs.push([n, a - pos, b - pos]);
      pos += len; if (pos >= e0) break;
    }
    segs.forEach(([n, a, b], idx) => {
      let t = n; if (a > 0) t = t.splitText(a);
      if (b - a < t.nodeValue.length) t.splitText(b - a);
      const m = make(idx === segs.length - 1); t.parentNode.insertBefore(m, t); m.appendChild(t);
    });
  },
  dialogue(el) {
    if (!el || el.tagName === 'HR') return;
    const ranges = N.dlgRanges(el.textContent);
    for (const [a, b] of ranges) this.wrapRange(el, a, b, () => { const sp = document.createElement('span'); sp.className = 'dlg'; return sp; });
  },
  wrap(el, h) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let pos = 0; const segs = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const len = n.nodeValue.length; const a = Math.max(h.s, pos), b = Math.min(h.e, pos + len);
      if (a < b) segs.push([n, a - pos, b - pos]);
      pos += len; if (pos >= h.e) break;
    }
    segs.forEach(([n, a, b], idx) => {
      let t = n; if (a > 0) t = t.splitText(a);
      if (b - a < t.nodeValue.length) t.splitText(b - a);
      const m = document.createElement('mark');
      m.className = (h.by === 'luc' ? 'l' : h.c) + (idx === segs.length - 1 && h.note && h.by !== 'luc' ? ' n' : '');
      m.dataset.h = h.id; t.parentNode.insertBefore(m, t); m.appendChild(t);
    });
  },
  offsetIn(block, node, off) { const r = document.createRange(); r.setStart(block, 0); r.setEnd(node, off); return r.toString().length; },
  selInfo() {
    const sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const rg = sel.getRangeAt(0); const art = N.$('#rart'); if (!art || !art.contains(rg.commonAncestorContainer)) return null;
    const blockOf = (n) => (n.nodeType === 1 ? n : n.parentElement)?.closest('[data-i]');
    const b = blockOf(rg.startContainer); if (!b || !art.contains(b)) return null;
    const s = this.offsetIn(b, rg.startContainer, rg.startOffset);
    const eb = blockOf(rg.endContainer);
    const e = eb === b ? this.offsetIn(b, rg.endContainer, rg.endOffset) : b.textContent.length;
    if (e - s < 1) return null;
    return { p: Number(b.dataset.i), s, e, text: b.textContent.slice(s, e), rect: rg.getBoundingClientRect() };
  },
  onSel() {
    if (!this.open) return;
    const info = this.selInfo();
    if (!info) { if (!this._menuHold) this.hideSel(); return; }
    this._sel = info;
    let m = N.$('#selmenu');
    if (!m) {
      m = document.createElement('div'); m.id = 'selmenu'; m.className = 'selmenu'; m.setAttribute('role', 'toolbar'); m.setAttribute('aria-label', 'Tô sáng');
      m.innerHTML = Object.keys(HL).map((c) => `<button class="dot" data-c="${c}" aria-label="Tô ${HL[c]}"><i style="background:${HLC[c]}"></i></button>`).join('') +
        `<span class="sep"></span><button class="t" data-s="note">Ghi chú</button><button class="t" data-s="copy">Sao chép</button>${N.AI.on() ? '<button class="t" data-s="ask">Hỏi anh</button>' : ''}`;
      m.addEventListener('pointerdown', () => { this._menuHold = true; });
      m.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.selAction(b.dataset.c, b.dataset.s); this._menuHold = false; });
      document.body.appendChild(m);
    }
    const W = window.innerWidth; const mw = Math.min(m.offsetWidth || 320, W - 16);
    const top = info.rect.top > 120 ? info.rect.top - 56 : info.rect.bottom + 10;
    m.style.top = Math.max(8, top) + 'px';
    m.style.left = N.clamp(info.rect.left + info.rect.width / 2 - mw / 2, 8, W - mw - 8) + 'px';
  },
  hideSel() { const m = N.$('#selmenu'); if (m) m.remove(); this._sel = null; this._menuHold = false; },
  selAction(color, act) {
    const info = this._sel; if (!info) return;
    if (act === 'copy') {
      try { navigator.clipboard.writeText(info.text).then(() => N.toast('Đã sao chép.'), () => N.toast('Không sao chép được.')); } catch { N.toast('Không sao chép được.'); }
      window.getSelection().removeAllRanges(); this.hideSel(); return;
    }
    if (act === 'ask') { window.getSelection().removeAllRanges(); this.hideSel(); this.along(info); return; }
    const h = { id: N.rid(), ch: this.ch, p: info.p, s: info.s, e: info.e, c: color || 'y', note: '', by: 'me', text: info.text.slice(0, 500), at: Date.now() };
    this.book.hls.push(h); N.saveBook(this.book);
    window.getSelection().removeAllRanges(); this.hideSel();
    this.renderBlock(info.p);
    if (act === 'note') this.editHL(h.id);
  },
  editHL(id) {
    const h = this.book.hls.find((x) => x.id === id); if (!h) return;
    const mine = h.by !== 'luc';
    N.sheet(`<h2 style="font-size:17px">${mine ? 'Đoạn em tô' : 'Lục Tổng ghi bên lề'}</h2>
      <blockquote class="quote" style="margin:10px 0;font-size:17px;line-height:1.35;border-left:3px solid ${mine ? HLC[h.c] : '#8f86c4'};padding-left:12px"></blockquote>
      ${mine ? `<div class="row" style="margin:8px 0 12px">${Object.keys(HL).map((c) => `<button data-c="${c}" aria-label="${HL[c]}" style="width:34px;height:34px;border-radius:50%;background:${HLC[c]};${c === h.c ? 'box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)' : ''}"></button>`).join('')}</div>
      <label class="muted" for="hlNote" style="font-size:12.5px">Ghi chú của em</label><textarea id="hlNote" placeholder="Viết gì đó…"></textarea>` : '<p class="serif" id="lucNote" style="font-size:15px"></p>'}
      <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-del>${N.ic('trash', 17)}Xoá</button>${mine ? '<button class="btn grow" data-save>Lưu</button>' : ''}</div>`, (sh) => {
      sh.el.querySelector('blockquote').textContent = h.text;
      if (mine) sh.el.querySelector('#hlNote').value = h.note || ''; else sh.el.querySelector('#lucNote').textContent = h.note;
      sh.el.addEventListener('click', (e) => {
        const c = e.target.closest('[data-c]');
        if (c) { h.c = c.dataset.c; N.$$('[data-c]', sh.el).forEach((x) => { x.style.boxShadow = x === c ? '0 0 0 2px var(--bg),0 0 0 4px var(--accent)' : ''; }); }
        if (e.target.closest('[data-save]')) { h.note = sh.el.querySelector('#hlNote').value.trim().slice(0, 2000); N.saveBook(this.book); this.renderBlock(h.p); sh.close(); }
        if (e.target.closest('[data-del]')) { this.book.hls = this.book.hls.filter((x) => x.id !== h.id); N.saveBook(this.book); this.renderBlock(h.p); sh.close(); }
      });
    });
  },
  /* ---------- dấu trang ---------- */
  toggleMark() {
    if (this.marksHidden) { this.showBanner(); return; }
    const p = this.topIndex(); const b = this.book;
    const ex = b.marks.find((m) => m.ch === this.ch && Math.abs(m.p - p) <= 2);
    if (ex) { b.marks = b.marks.filter((m) => m !== ex); N.toast('Đã bỏ dấu trang.'); }
    else {
      const t = (this.els[p]?.textContent || '').trim().slice(0, 90);
      b.marks.push({ id: N.rid(), ch: this.ch, p, text: t, at: Date.now() }); N.toast('Đã đánh dấu trang.');
    }
    N.saveBook(b); this.onScroll();
  },
  hideMarks() { this.marksHidden = true; this.begStep = 0; this.showBanner(); this.onScroll(); },
  showBanner() {
    const bn = N.$('#rbanner'); if (!bn) return;
    bn.innerHTML = `<div class="banner">${N.ic('bookmark', 16)}<span class="grow"></span><button class="btn small" data-a="beg"></button></div>`;
    bn.querySelector('span').textContent = this.begStep ? 'Anh ấy đang làm giá…' : 'Lục Tổng đã giấu dấu trang của em';
    bn.querySelector('button').textContent = this.begStep ? 'Năn nỉ lần nữa' : 'Đòi lại';
  },
  beg() {
    if (!this.begStep) { this.begStep = 1; N.Luc.say('prankBeg'); this.showBanner(); return; }
    this.marksHidden = false; N.$('#rbanner').innerHTML = ''; N.Luc.say('prankGive'); this.onScroll();
  },
  showSticky() {
    const art = N.$('#rart'); if (!art || N.$('.sticky', art)) return;
    const s = document.createElement('div'); s.className = 'sticky';
    s.innerHTML = 'Đọc xong chương này thì đi ngủ. Không thương lượng.<div class="row" style="justify-content:space-between"><span>— L.</span><button data-a="peel">Gỡ ra</button></div>';
    art.style.position = 'relative'; art.prepend(s);
    N.$('#rscroll').scrollTo({ top: 0, behavior: 'smooth' });
  },
  showDog() {
    if (N.$('.dogon')) return;
    const d = document.createElement('div'); d.className = 'dogon';
    d.innerHTML = '<img src="ngu_bong.webp" alt="Lục Tổng và Bông nằm ngủ trên sách"><button class="btn small" data-a="dogoff" style="margin-top:6px">Bế Bông ra</button>';
    d.onclick = (e) => { if (e.target.closest('[data-a="dogoff"]')) { d.remove(); N.Luc.say('bong', { img: 'om_bong', fallback: 'love' }); } };
    document.body.appendChild(d);
  },
  /* ---------- đọc cùng (AI) ---------- */
  async along(sel) {
    if (!N.AI.on()) {
      if (!N.AI.s) { N.Luc.say('reading'); N.toast(N.inClaude ? 'Đọc cùng bằng AI cần mở app trong Claude.' : 'Dán API key trong Cá nhân để anh đọc cùng em.'); return; }
      N.S.settings.ai = true; N.saveState();
    }
    const top = this.topIndex();
    let paras = [];
    if (sel) paras = [{ k: sel.p, text: this.els[sel.p].textContent }];
    else for (let k = top; k < this.els.length && paras.length < 6; k++) { const t = this.els[k].textContent.trim(); if (t.length > 20) paras.push({ k, text: t.slice(0, 700) }); }
    if (!paras.length) { N.Luc.say('reading'); return; }
    N.Luc.show(sel ? 'Để anh xem đoạn em chọn…' : 'Để anh đọc cùng em một chút…', 'doc_sach', { ms: 30000 });
    try {
      const out = await N.AI.readAlong(paras.map((p) => ({ text: p.text })), this.book.title);
      if (!out || !out.line) throw new Error('empty');
      const pi = N.clamp(Number(out.para) || 0, 0, paras.length - 1); const k = paras[pi].k;
      const full = this.els[k].textContent; const q = String(out.quote || '').trim();
      let s = q ? full.indexOf(q) : -1;
      if (s < 0 && q.length > 12) s = full.indexOf(q.slice(0, 12));
      if (s >= 0 && out.note) {
        const e = Math.min(full.length, s + Math.max(q.length, 12));
        this.book.hls.push({ id: N.rid(), ch: this.ch, p: k, s, e, c: 'y', note: String(out.note).slice(0, 200), by: 'luc', text: full.slice(s, e), at: Date.now() });
        N.saveBook(this.book); this.renderBlock(k);
      }
      const mood = window.LUC_GALLERY.some((g) => g[0] === out.mood) ? out.mood : 'doc_sach';
      N.Luc.show(String(out.line).slice(0, 200), mood, { ms: 10000, raw: true });
    } catch (e) {
      console.warn(e);
      const code = e && e.code;
      N.Luc.show(code === 'rate_limited' ? 'Anh hơi bận. Lát nữa đọc cùng em nhé.' : code === 'not_granted' ? 'Em chưa cho phép anh dùng Claude.' : code === 'bad_key' ? 'API key chưa đúng. Em kiểm tra lại nhé.' : 'Đoạn này để anh đọc lại sau.', 'im');
      if (code === 'not_granted') { N.S.settings.ai = false; N.saveState(); }
    }
  },
  /* ---------- sheets ---------- */
  tocSheet(tab = 'toc') {
    const b = this.book;
    const body = () => {
      if (tab === 'toc') return `<div class="toc">${b.chapters.map((c, i) => `<button data-ch="${i}" class="${i === this.ch ? 'cur' : ''}"><span class="muted" style="width:30px;font-size:12px">${i + 1}</span><span class="grow"></span></button>`).join('')}</div>`;
      if (tab === 'marks') return b.marks.length && !this.marksHidden ? `<div class="toc">${b.marks.slice().sort((x, y) => x.ch - y.ch || x.p - y.p).map((m) => `<button data-go="${m.ch}:${m.p}"><span style="color:var(--accent)">${N.ic('bookmark', 16)}</span><span class="grow"><span class="mt"></span><span class="sub">Chương ${m.ch + 1}</span></span></button>`).join('')}</div>` : `<p class="muted empty">${this.marksHidden ? 'Dấu trang đang bị Lục Tổng giấu.' : 'Chưa có dấu trang nào.'}</p>`;
      const hs = b.hls.slice().sort((x, y) => x.ch - y.ch || x.p - y.p || x.s - y.s);
      return hs.length ? `<div class="toc">${hs.map((h) => `<button data-go="${h.ch}:${h.p}"><span style="width:6px;align-self:stretch;margin:8px 0;border-radius:3px;background:${h.by === 'luc' ? '#8f86c4' : HLC[h.c]}"></span><span class="grow"><span class="ht quote" style="font-size:15px"></span><span class="sub hn"></span></span></button>`).join('')}</div>` : '<p class="muted empty">Chưa tô đoạn nào. Bôi đen chữ trong truyện để tô sáng.</p>';
    };
    N.sheet(`<div class="seg" style="margin-bottom:10px"><button data-t="toc">Mục lục</button><button data-t="marks">Dấu trang</button><button data-t="hls">Tô sáng</button></div><div id="tocBody"></div>`, (sh) => {
      const draw = () => {
        N.$$('[data-t]', sh.el).forEach((x) => x.classList.toggle('on', x.dataset.t === tab));
        const bd = sh.el.querySelector('#tocBody'); bd.innerHTML = body();
        if (tab === 'toc') N.$$('[data-ch]', bd).forEach((x) => { x.querySelector('.grow').textContent = b.chapters[x.dataset.ch].t; });
        if (tab === 'marks') { const ms = b.marks.slice().sort((x, y) => x.ch - y.ch || x.p - y.p); N.$$('.mt', bd).forEach((x, i) => { x.textContent = ms[i].text || 'Dấu trang'; }); }
        if (tab === 'hls') {
          const hs = b.hls.slice().sort((x, y) => x.ch - y.ch || x.p - y.p || x.s - y.s);
          N.$$('.ht', bd).forEach((x, i) => { x.textContent = hs[i].text; });
          N.$$('.hn', bd).forEach((x, i) => { x.textContent = `Chương ${hs[i].ch + 1}` + (hs[i].note ? ' · ' + (hs[i].by === 'luc' ? 'Lục Tổng: ' : '') + hs[i].note : ''); });
        }
        const cur = bd.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
      };
      draw();
      sh.el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; draw(); return; }
        const c = e.target.closest('[data-ch]'); if (c) { sh.close(); this.showChapter(Number(c.dataset.ch), 0); return; }
        const g = e.target.closest('[data-go]'); if (g) { const [ch, p] = g.dataset.go.split(':').map(Number); sh.close(); this.showChapter(ch, p); }
      });
    });
  },
  styleSheet() {
    const s = N.S.settings.r;
    const seg = (key, opts) => `<div class="seg" data-k="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(s[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const row = (label, inner) => `<div style="margin-top:14px"><div class="muted" style="font-size:12.5px;margin-bottom:6px">${label}</div>${inner}</div>`;
    N.sheet(`<div class="row"><h2 class="grow" style="font-size:17px">Kiểu chữ & nền đọc</h2><button class="iconbtn" data-x aria-label="Đóng">${N.ic('x')}</button></div>
      ${row('Nền đọc', `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="chip${s.theme === 'auto' ? ' on' : ''}" data-theme="auto">Theo giờ</button>${Object.entries(THEMES).map(([k, t]) => `<button class="chip${s.theme === k ? ' on' : ''}" data-theme="${k}"><i style="width:14px;height:14px;border-radius:50%;background:${t.page};border:1px solid var(--line)"></i>${t.n}</button>`).join('')}</div>`)}
      <div id="colRows"></div>
      ${row('Font như sách in', `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${Object.entries(FONTS).map(([k, f]) => `<button data-font="${k}" class="chip${s.font === k ? ' on' : ''}" style="justify-content:center;font-family:${f[0].replace(/"/g, "'")};font-size:${(14 * f[1]).toFixed(1)}px;min-height:44px">${f[2]}</button>`).join('')}</div>`)}
      ${row('Cỡ chữ', `<div class="row"><button class="btn ghost small" data-size="-1" aria-label="Nhỏ hơn">A−</button><b id="szv" class="grow" style="text-align:center;font-weight:500">${s.size}</b><button class="btn ghost small" data-size="1" aria-label="Lớn hơn" style="font-size:17px">A+</button></div>`)}
      ${row('Giãn dòng', seg('lh', [[1.45, 'Hẹp'], [1.6, 'Vừa'], [1.85, 'Rộng']]))}
      ${row('Căn lề', seg('align', [['left', 'Trái'], ['justify', 'Đều hai bên']]))}
      ${row('Thụt đầu dòng', seg('indent', [[0, 'Không'], [1, '1 chữ'], [2, '2 chữ']]))}
      ${row('Cách đoạn', seg('para', [[0, 'Liền'], [1, 'Vừa'], [2, 'Thoáng']]))}
      ${row('Lề trang', seg('margin', [[20, 'Hẹp'], [30, 'Vừa'], [40, 'Rộng']]))}
      <button class="lst" data-dlgsw style="margin-top:12px;padding:0"><span class="grow">Tô màu lời thoại<span class="sub">Lời trong “…” có màu riêng, sáng tối khác nhau</span></span><span class="sw${s.dlg !== false ? ' on' : ''}"></span></button>
      <button class="lst" data-paper style="padding:0"><span class="grow">Vân giấy<span class="sub">Nền giấy có thớ nhẹ (khi chọn Giấy cũ)</span></span><span class="sw${s.paper ? ' on' : ''}"></span></button>`, (sh) => {
      const drawCols = () => {
        const t = this.theme(); const m = t.dark ? 'dark' : 'light';
        s.colors = s.colors || {}; const cur = s.colors[m] || {};
        const sw = (k, v, name, bg) => { const on = (cur[k] || '') === v; return `<button data-col="${k}" data-v="${v}" aria-label="${name}" title="${name}" style="width:32px;height:32px;border-radius:50%;flex:none;border:1px solid var(--line);background:${bg};${on ? 'box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)' : ''}"></button>`; };
        const line = (k, label, def) => `<div style="margin-top:10px"><div class="muted" style="font-size:12.5px;margin-bottom:6px">${label}</div><div class="row" style="gap:8px;flex-wrap:wrap">
          ${sw(k, '', 'Mặc định', `linear-gradient(135deg, ${def} 50%, ${t.page} 50%)`)}${PAL[m][k].map(([c, n]) => sw(k, c, n, c)).join('')}
          <label title="Tự chọn màu" style="position:relative;width:32px;height:32px;border-radius:50%;border:1px dashed var(--muted);display:grid;place-items:center;flex:none;overflow:hidden">${N.ic('plus', 16)}<input type="color" data-colin="${k}" value="${cur[k] || def}" aria-label="Tự chọn ${label.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;min-height:0;padding:0;border:0"></label></div></div>`;
        sh.el.querySelector('#colRows').innerHTML = `<div style="margin-top:14px"><div class="row"><b class="grow" style="font-weight:500;font-size:14px">Màu chữ</b><span class="muted" style="font-size:12px">đang chỉnh cho nền ${t.dark ? 'tối' : 'sáng'}</span></div>
          <div style="margin-top:8px;padding:10px 14px;border-radius:12px;background:${t.page};font-family:${(FONTS[s.font] || FONTS.noto)[0].replace(/"/g, "'")};font-size:16px;line-height:1.5;color:${cur.ink || t.ink}">Cô khẽ cười. <span style="color:${s.dlg === false ? 'inherit' : (cur.dlg || t.dlg)}">“Anh đến muộn rồi.”</span></div>
          ${line('ink', 'Lời dẫn', t.ink)}${line('dlg', 'Lời thoại', t.dlg)}</div>`;
      };
      drawCols();
      const setCol = (k, v) => { const m = this.theme().dark ? 'dark' : 'light'; s.colors = s.colors || {}; s.colors[m] = { ...(s.colors[m] || {}), [k]: v || null }; this.applyStyle(); N.saveState(); drawCols(); };
      sh.el.addEventListener('input', (e) => { const ci = e.target.closest('[data-colin]'); if (ci) { const m = this.theme().dark ? 'dark' : 'light'; s.colors = s.colors || {}; s.colors[m] = { ...(s.colors[m] || {}), [ci.dataset.colin]: ci.value }; this.applyStyle(); } });
      sh.el.addEventListener('change', (e) => { const ci = e.target.closest('[data-colin]'); if (ci) setCol(ci.dataset.colin, ci.value); });
      sh.el.addEventListener('click', (e) => {
        if (e.target.closest('[data-x]')) { sh.close(); return; }
        const cb = e.target.closest('[data-col]'); if (cb) { setCol(cb.dataset.col, cb.dataset.v); return; }
        const th = e.target.closest('[data-theme]'); if (th) { s.theme = th.dataset.theme; N.$$('[data-theme]', sh.el).forEach((x) => x.classList.toggle('on', x === th)); }
        const fo = e.target.closest('[data-font]'); if (fo) { s.font = fo.dataset.font; N.$$('[data-font]', sh.el).forEach((x) => x.classList.toggle('on', x === fo)); }
        const sz = e.target.closest('[data-size]'); if (sz) { s.size = N.clamp(s.size + Number(sz.dataset.size), 14, 30); sh.el.querySelector('#szv').textContent = s.size; }
        const sv = e.target.closest('.seg[data-k] button'); if (sv) { const k = sv.parentElement.dataset.k; const v = sv.dataset.v; s[k] = isNaN(Number(v)) ? v : Number(v); N.$$('button', sv.parentElement).forEach((x) => x.classList.toggle('on', x === sv)); }
        const pp = e.target.closest('[data-paper]'); if (pp) { s.paper = !s.paper; pp.querySelector('.sw').classList.toggle('on', s.paper); }
        const dg = e.target.closest('[data-dlgsw]'); if (dg) { s.dlg = s.dlg === false; dg.querySelector('.sw').classList.toggle('on', s.dlg); }
        if (th || dg || fo) setTimeout(drawCols, 0);
        if (th || fo || sz || sv || pp || dg) {
          const p = this.topIndex(); this.applyStyle(); N.saveState();
          requestAnimationFrame(() => { if (this.els[p]) N.$('#rscroll').scrollTop = this.els[p].offsetTop - 12; });
        }
      });
    });
  },
  async finish() {
    const b = this.book;
    if (!b.done) { b.done = true; b.doneAt = Date.now(); N.S.stats.finished = (N.S.stats.finished || 0) + 1; N.saveBook(b); N.saveState(); }
    const p = N.Luc.pick('finish', 'be_em') || { text: 'Làm tốt lắm, em bé.' };
    const c = document.createElement('div'); c.className = 'celebr';
    c.innerHTML = `<div class="box"><img src="be_em.webp" alt="Lục Tổng bế em"><p></p><button class="btn">Cảm ơn anh</button></div>`;
    c.querySelector('p').textContent = p.text;
    c.onclick = (e) => { if (e.target.closest('button') || e.target === c) c.remove(); };
    document.body.appendChild(c);
    this.showChapter(this.ch, 0, 1, true);
  },
  onClick(e) {
    const a = e.target.closest('[data-a]')?.dataset.a;
    const mk = e.target.closest('mark[data-h], .lnote[data-h]');
    if (!a && mk && !this._sel) { this.editHL(mk.dataset.h); return; }
    if (!a) {
      if (e.target.closest('#rart') && !window.getSelection().toString()) { this.bare = !this.bare; this.applyStyle(); }
      return;
    }
    switch (a) {
      case 'close': this.close(); break;
      case 'mark': this.toggleMark(); break;
      case 'music': N.openPage('music'); break;
      case 'mtoggle': N.Music.toggleAny(); setTimeout(() => this.musicPill(), 300); break;
      case 'style': N.openPage('layout'); break;
      case 'luc': this.alongOpen = !this.alongOpen; this.alongPanel(); if (this.alongOpen && !N.AI.s && N.S.settings.lucInReader !== false) N.Luc.tap('reader'); break;
      case 'lucHide': { const st = N.S.settings; st.lucInReader = st.lucInReader === false; N.saveState(); N.placeLuc(); this.alongOpen = false; this.alongPanel(); N.toast(st.lucInReader ? 'Lục Tổng quay lại rồi.' : 'Đã ẩn Lục Tổng. Bấm nút Lục Tổng ở dưới để hiện lại.'); if (st.lucInReader) N.Luc.say('love'); break; }
      case 'ask': this.askAI('ask'); break;
      case 'sum': this.askAI('sum'); break;
      case 'talk': N.Luc.tap('reader'); break;
      case 'cat': N.Luc.say(e.target.closest('[data-c]').dataset.c, { fallback: 'love' }); break;
      case 'prank': N.S.settings.prank = !N.S.settings.prank; N.saveState(); this.alongPanel(); if (!N.S.settings.prank) { N.$('.sticky')?.remove(); N.$$('.dogon').forEach((x) => x.remove()); if (this.marksHidden) { this.marksHidden = false; N.$('#rbanner').innerHTML = ''; this.onScroll(); } N.Luc.show('...Được. Anh ngồi yên. Trả em dấu trang luôn.', 'doi'); } else N.Luc.show('Em nói đấy nhé.', 'cuoi_gian'); break;
      case 'toc': this.tocSheet('toc'); break;
      case 'mynotes': this.tocSheet('hls'); break;
      case 'listen': N.Voice.start(this.topIndex()); break;
      case 'along': this.along(); break;
      case 'theme': { const s = N.S.settings.r; s.theme = this.theme().dark ? 'giay' : 'toi'; this.applyStyle(); N.saveState(); break; }
      case 'prev': this.showChapter(this.ch - 1, 0); break;
      case 'next': this.showChapter(this.ch + 1, 0); break;
      case 'finish': this.finish(); break;
      case 'vtoggle': N.Voice.toggle(); break;
      case 'vstop': N.Voice.stop(); break;
      case 'beg': this.beg(); break;
      case 'peel': e.target.closest('.sticky')?.remove(); N.Luc.say('prankPeel'); break;
    }
  },
  /* thời gian đọc: gọi mỗi 15 giây */
  tick(step) {
    if (!this.open || document.visibilityState !== 'visible') return;
    if (Date.now() - this.sess.lastAct > 180000 && !N.Voice.on) return;
    this.sess.sec += step;
    const st = N.S.stats; const k = N.dkey();
    const before = st.days[k] || 0; st.days[k] = before + step; st.lastRead = Date.now();
    if (this.book) this.book.sec = (this.book.sec || 0) + step;
    const goal = N.S.settings.goal * 60;
    if (goal && before < goal && st.days[k] >= goal && st.goalDay !== k) { st.goalDay = k; N.Luc.say('goal'); }
    else N.Luc.readerTick(this.sessionMin());
    const keys = Object.keys(st.days); if (keys.length > 400) keys.sort().slice(0, keys.length - 400).forEach((x) => delete st.days[x]);
    if ((this.sess.sec % 60) < step) N.saveState();
  }
};
document.addEventListener('selectionchange', () => { clearTimeout(R._selT); R._selT = setTimeout(() => R.onSel(), 280); });

/* ---------- giọng đọc ---------- */
const V = N.Voice = {
  on: false, paused: false, idx: 0, voices: [], tts: null, timer: null,
  init() {
    if ('speechSynthesis' in window) {
      const load = () => { this.voices = speechSynthesis.getVoices(); };
      load(); try { speechSynthesis.addEventListener('voiceschanged', load); } catch { speechSynthesis.onvoiceschanged = load; }
    }
  },
  async initTts() {
    const c = window.claude; if (!c || typeof c.use !== 'function') return;
    try { this.tts = await Promise.race([c.use('tts').catch(() => null), new Promise((r) => setTimeout(() => r(null), 9000))]); } catch { this.tts = null; }
  },
  viVoices() { const v = this.voices.filter((x) => /^vi/i.test(x.lang)); return v.length ? v : this.voices; },
  engine() {
    const s = N.S.settings.voice;
    if (s.engine === 'claude' && this.tts) return 'claude';
    if (s.engine === 'eleven' && !N.inClaude) { const k = N.keys().xi; if (k.key && k.voice) return 'eleven'; }
    return 'device';
  },
  xiCache: new Map(),
  xiFetch(text, voice) {
    const k = N.keys().xi; const id = voice + '|' + text;
    if (this.xiCache.has(id)) return this.xiCache.get(id);
    const p = fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
      method: 'POST', headers: { 'xi-api-key': k.key, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: k.model || 'eleven_multilingual_v2', voice_settings: { stability: k.stab ?? 0.5, similarity_boost: 0.75, style: k.style ?? 0.2 } })
    }).then(async (r) => {
      if (!r.ok) {
        let t = ''; try { t = await r.text(); } catch {}
        const e = new Error('xi ' + r.status + ' ' + t.slice(0, 160));
        e.code = /quota|credit/i.test(t) ? 'quota' : r.status === 401 ? 'bad_key' : r.status === 429 ? 'rate_limited' : 'error';
        throw e;
      }
      return URL.createObjectURL(await r.blob());
    });
    p.catch(() => this.xiCache.delete(id));
    this.xiCache.set(id, p);
    while (this.xiCache.size > 14) { const f = this.xiCache.keys().next().value; const v = this.xiCache.get(f); this.xiCache.delete(f); v.then((u) => URL.revokeObjectURL(u)).catch(() => {}); }
    return p;
  },
  xiSegs(text) {
    const k = N.keys().xi; const t = text.replace(/\s+/g, ' ').trim();
    if (!k.dvoice || k.dvoice === k.voice) return this.chunks(t).map((c) => [c, k.voice]);
    const out = []; let pos = 0;
    for (const [a, b] of N.dlgRanges(t)) { if (a > pos) out.push([t.slice(pos, a), k.voice]); out.push([t.slice(a, b), k.dvoice]); pos = b; }
    if (pos < t.length) out.push([t.slice(pos), k.voice]);
    return out.filter(([x]) => x.trim().length > 0).flatMap(([x, v]) => (x.length > 900 ? this.chunks(x).map((c) => [c, v]) : [[x.trim(), v]]));
  },
  prefetch(text) { if (this.engine() === 'eleven' && text) this.xiSegs(text).slice(0, 3).forEach(([t, v]) => this.xiFetch(t, v).catch(() => {})); },
  playUrl(url) {
    return new Promise((res, rej) => {
      const a = this.audio || (this.audio = new Audio());
      this._res = res;
      a.onended = () => res(); a.onerror = () => rej(new Error('audio'));
      a.src = url; a.playbackRate = N.S.settings.voice.rate || 1;
      a.play().catch(rej);
    });
  },
  chunks(t) {
    const out = []; const parts = t.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…;:])\s+/);
    let cur = '';
    for (const p of parts) { if ((cur + ' ' + p).length > 220 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; }
    if (cur) out.push(cur);
    return out.flatMap((c) => c.length > 260 ? c.match(/.{1,240}(\s|$)/g) : [c]);
  },
  sayDevice(text) {
    return new Promise((res, rej) => {
      if (!('speechSynthesis' in window)) { rej(new Error('no-tts')); return; }
      const s = N.S.settings.voice;
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voices.find((x) => x.name === s.name) || this.viVoices().find((x) => /^vi/i.test(x.lang));
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'vi-VN';
      u.rate = s.rate || 1;
      u.onend = () => res(); u.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? res() : rej(e));
      speechSynthesis.speak(u);
    });
  },
  async say(text) {
    if (this.engine() === 'eleven') { for (const [t, v] of this.xiSegs(text)) { if (!this.on) return; const u = await this.xiFetch(t, v); if (!this.on) return; await this.playUrl(u); } return; }
    if (this.engine() === 'claude') { const s = N.S.settings.voice; await this.tts.speak(text.slice(0, 2000), { voice: s.cv || 'buttery', rate: s.rate || 1 }); return; }
    for (const c of this.chunks(text)) { if (!this.on) return; await this.sayDevice(c); }
  },
  async sayLuc(text) {
    const k = N.keys().xi;
    if (!N.inClaude && k.key && (k.lvoice || k.voice)) { const u = await this.xiFetch(text, k.lvoice || k.voice); const a = new Audio(u); await a.play(); return; }
    if (this.engine() === 'claude') { await this.tts.speak(text, { voice: N.S.settings.voice.cv || 'buttery' }); return; }
    await this.sayDevice(text);
  },
  async start(from) {
    if (this.on) this.stop();
    this.on = true; this.paused = false; this.idx = from || 0;
    N.$('#rtools')?.classList.add('hide'); N.$('#rvbar')?.classList.remove('hide');
    const info = N.$('#rvinfo'); if (info) info.textContent = this.engine() === 'eleven' ? 'ElevenLabs · ' + (N.keys().xi.voiceName || 'giọng của em') : this.engine() === 'claude' ? 'Giọng Claude' : 'Giọng máy · ' + ((this.voices.find((x) => x.name === N.S.settings.voice.name) || this.viVoices()[0] || {}).name || 'mặc định');
    N.Music.duck(true);
    N.Reader.applyStyle();
    this.loop();
  },
  async loop() {
    const R = N.Reader;
    while (this.on) {
      while (this.idx < R.els.length && !R.els[this.idx].textContent.trim()) this.idx++;
      if (this.idx >= R.els.length) {
        if (R.ch < R.data.chapters.length - 1) { await R.showChapter(R.ch + 1, 0, null, true); this.idx = 0; continue; }
        this.stop(); return;
      }
      const el = R.els[this.idx];
      N.$$('.speaking', N.$('#rart')).forEach((x) => x.classList.remove('speaking'));
      el.classList.add('speaking');
      const sc = N.$('#rscroll'); const top = el.offsetTop - sc.scrollTop;
      if (top < 0 || top > sc.clientHeight * 0.7) sc.scrollTo({ top: el.offsetTop - 40, behavior: 'smooth' });
      R.sess.lastAct = Date.now();
      for (let j = this.idx + 1; j < R.els.length && j <= this.idx + 3; j++) { const tx = R.els[j].textContent.trim(); if (tx) { this.prefetch(tx); break; } }
      try { await this.say(el.textContent); } catch (e) {
        console.warn(e); if (!this.on) return;
        const eng = this.engine(); this.stop();
        N.toast(eng === 'eleven' ? (e.code === 'quota' ? 'Tài khoản ElevenLabs hết ký tự rồi.' : e.code === 'bad_key' ? 'API key ElevenLabs chưa đúng.' : 'ElevenLabs chưa đọc được, em kiểm tra mạng nhé.') : eng === 'claude' ? 'Giọng Claude đang bận, em thử giọng máy nhé.' : 'Máy này chưa đọc được tiếng Việt.'); return;
      }
      while (this.on && this.paused) await new Promise((r) => setTimeout(r, 300));
      this.idx++;
    }
  },
  toggle() {
    if (!this.on) return;
    this.paused = !this.paused;
    if (this.engine() === 'eleven' && this.audio) { if (this.paused) this.audio.pause(); else this.audio.play().catch(() => {}); }
    else if (this.engine() === 'claude') { try { this.paused ? this.tts.pause() : this.tts.resume(); } catch {} }
    else { this.paused ? speechSynthesis.pause() : speechSynthesis.resume(); }
    const b = N.$('#rvplay'); if (b) b.innerHTML = N.ic(this.paused ? 'play' : 'pause', 22);
  },
  stop() {
    const was = this.on; this.on = false; this.paused = false;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
    try { if (this.tts) this.tts.stop(); } catch {}
    if (this.audio) { try { this.audio.pause(); } catch {} if (this._res) { this._res(); this._res = null; } }
    clearTimeout(this.timer); this.timer = null;
    N.$$('.speaking').forEach((x) => x.classList.remove('speaking'));
    N.$('#rtools')?.classList.remove('hide'); N.$('#rvbar')?.classList.add('hide');
    const t = N.$('#rvtimer'); if (t) t.value = '0';
    if (was) N.Music.duck(false);
    if (N.Reader.open) N.Reader.applyStyle();
  },
  setTimer(min) {
    clearTimeout(this.timer); this.timer = null;
    if (min > 0) { this.timer = setTimeout(() => { this.stop(); N.Music.pause(); N.Luc.say('evening', { fallback: 'sleep' }) || N.Luc.say('love'); }, min * 60000); N.toast(`Sẽ tắt sau ${min} phút.`); }
  }
};
}
