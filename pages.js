'use strict';
/* Trang: điều hướng, trang chủ, thư viện, trang truyện, nhập truyện, tiện ích, cá nhân, giọng đọc, nhạc, bố cục chữ. Theo đúng bản mô phỏng. */
{
const N = window.N;
N.views = N.views || {};
N.pages = N.pages || {};
const TABS = [['home', 'Trang chủ', 'trang-chu'], ['lib', 'Thư viện', 'thu-vien'], ['room', 'Lục Tổng', 'luc-tong'], ['tools', 'Khám phá', 'kham-pha'], ['me', 'Cá nhân', 'ca-nhan']];
const HASH = Object.fromEntries(TABS.map((t) => [t[2], t[0]]));
N.HASH = HASH;
const NAVIC = {
  home: (on) => on ? N.ic('homef', 22) : N.ic('home', 22),
  lib: () => N.ic('shelf', 22), tools: () => N.ic('compass', 22), me: () => N.ic('user', 22)
};
const tabOf = (v) => (v === 'book' ? 'lib' : v === 'notes' ? 'tools' : v);

N.renderNav = () => {
  const nav = N.$('#nav'); nav.classList.remove('hide');
  const cur = tabOf(N.cur);
  const seen = N.S.persona.seenAt || 0; const log = N.S.persona.log || [];
  const dot = cur !== 'room' && log.some((x) => x.at > seen);
  nav.innerHTML = TABS.map(([k, l]) => k === 'room'
    ? `<button class="mid${cur === k ? ' on' : ''}" data-tab="room" aria-label="Lục Tổng"><span class="av"><img src="avatar.webp" alt=""></span>${dot ? '<span class="dot"></span>' : ''}</button>`
    : `<button data-tab="${k}" class="${cur === k ? 'on' : ''}" ${cur === k ? 'aria-current="page"' : ''}>${NAVIC[k](cur === k)}${l}</button>`).join('');
};
N.placeLuc = () => {
  const l = N.$('#luc');
  const show = N.S.settings.companion && (N.Reader.open ? N.S.settings.lucInReader !== false : (N.cur !== 'room' && N.cur !== 'me'));
  l.classList.toggle('hide', !show);
  l.classList.toggle('inreader', N.Reader.open);
  l.classList.toggle('bare', N.Reader.open && N.Reader.bare);
  l.style.setProperty('--lh', (N.Reader.open ? Math.round(N.S.settings.lucSize * 0.92) : N.S.settings.lucSize) + 'px');
  document.documentElement.style.setProperty('--ydb', N.Reader.open ? (N.Reader.bare ? '16px' : 'calc(var(--rbar,128px) + 8px)') : '84px');
};
N.go = async (v, arg) => {
  N.cur = v; N.arg = arg; N.lucTargets = null;
  if (v === 'room') { N.S.persona.seenAt = Date.now(); }
  const tab = TABS.find((t) => t[0] === v);
  if (tab && location.hash !== '#' + tab[2]) { try { history.replaceState(null, '', '#' + tab[2]); } catch {} }
  N.renderNav(); N.placeLuc();
  const root = N.$('#view');
  root.onclick = null; root.oninput = null; root.onchange = null;
  await (N.views[v] || N.views.home)(root, arg);
  if (!arg || !arg.keepScroll) window.scrollTo(0, 0);
  N.hydrate(root);
};
window.addEventListener('hashchange', () => { const v = HASH[location.hash.slice(1)]; if (v && v !== N.cur && !N.Reader.open) N.go(v); });
N.$('#nav').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; N.closePages(); if (N.Reader.open) N.Reader.close(); N.go(b.dataset.tab); });
N.$('#lucBtn').addEventListener('click', () => N.Luc.tap(N.Reader.open ? 'reader' : N.cur));

/* ---------- trang phụ (mở chồng lên) ---------- */
N.openPage = async (name, arg) => {
  const el = document.createElement('div'); el.className = 'page'; el.dataset.p = name;
  el.innerHTML = '<div class="in"></div>';
  N.$('#pages').appendChild(el);
  const close = () => { el.remove(); if (el._onclose) el._onclose(); };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) close(); });
  await N.pages[name](el.querySelector('.in'), arg, close, el);
  N.hydrate(el);
  return close;
};
N.closePages = () => N.$$('#pages .page').forEach((p) => { p.remove(); if (p._onclose) p._onclose(); });
const phead = (t) => `<header class="phead"><button class="iconbtn" data-back aria-label="Quay lại">${N.ic('back')}</button><h1></h1><span style="width:44px"></span></header>`.replace('<h1></h1>', `<h1>${N.esc(t)}</h1>`);
N.ask = (title, ph = '', val = '') => new Promise((res) => {
  N.sheet(`<h2 style="font-size:17px;margin-bottom:12px">${N.esc(title)}</h2><form class="row" id="askF"><input type="text" id="askI" placeholder="${N.esc(ph)}" value="${N.esc(val)}" autocomplete="off"><button class="btn small">Lưu</button></form>`, (sh) => {
    const i = sh.el.querySelector('#askI'); setTimeout(() => i.focus(), 60);
    sh.el.querySelector('#askF').onsubmit = (e) => { e.preventDefault(); const v = i.value.trim(); sh.close(); res(v || null); };
    const obs = new MutationObserver(() => { if (!sh.el.isConnected) { obs.disconnect(); res(null); } }); obs.observe(N.$('#layer'), { childList: true });
  });
});

/* ảnh: nạp URL sau khi vẽ */
N.hydrate = async (root) => {
  for (const img of N.$$('img[data-ref]', root)) {
    const u = await N.Store.url(img.dataset.ref);
    if (u) { img.src = u; img.removeAttribute('data-ref'); }
    else { const ph = img.closest('.cover'); img.remove(); if (ph) ph.querySelector('.ct')?.classList.remove('hide'); }
  }
};
const coverHTML = (b, style = '') => `<span class="cover" style="${style}">${b.cover ? `<img data-ref="${N.esc(b.cover)}" alt="">` : ''}<span class="ct${b.cover ? ' hide' : ''}">${N.esc(b.title)}</span></span>`;
const pctLabel = (b) => (b.done ? '100%' : b.lastAt ? N.bookPct(b) + '%' : (b.bg || b.cover ? 'Chưa đọc' : 'Nền mặc định · chưa đọc'));
const imgOf = (b) => b.bg || (b.useCover !== false ? b.cover : null);
const hrs = (sec) => { const m = Math.round(sec / 60); return m < 60 ? m + '′' : (Math.round(m / 6) / 10).toString().replace('.', ',') + ' giờ'; };
const doImport = async () => {
  const files = await N.pickFile('fileBook');
  if (!files.length) return;
  if (files.length > 1) { const b = await N.importFiles(files); if (b) N.go('book', b.id); return; }
  N.openPage('import', files);
};
N.doImport = doImport;
const DEFQ = '“Có những câu chuyện,<br>khiến ta muốn đọc mãi...<br>dù biết sẽ đau.”';

/* ---------- Trang chủ (Home2) ---------- */
N.views.home = async (root) => {
  const S = N.S; const cur = N.bookById(S.lastBook);
  const books = N.books.slice();
  const heroUrl = S.settings.homeBg ? await N.Store.url(S.settings.homeBg) : null;
  const hls = books.flatMap((b) => b.hls.filter((h) => h.by !== 'luc' && h.text && h.text.length >= 12 && h.text.length <= 110));
  const hq = hls.length ? N.esc('“' + N.rand(hls).text.replace(/^[“"]|[”"]$/g, '') + '”') : DEFQ;
  const pool = books.filter((b) => !b.done); const fl = pool.length ? pool : books;
  const day = Math.floor(Date.now() / 864e5);
  let fi = fl.length ? day % fl.length : 0;
  const hot = books.slice().sort((a, b) => (b.sec || 0) - (a.sec || 0) || (b.lastAt || b.addedAt) - (a.lastAt || a.addedAt)).slice(0, 10);
  root.innerHTML = `
  <section class="hero">
    <img class="bg" src="${heroUrl ? N.esc(heroUrl) : 'hero.jpg'}" alt="${heroUrl ? 'Ảnh của em' : 'Minh hoạ Lục Tổng và em'}">
    <div class="shade"></div>
    <div class="logo"><b>NOCTURNE<sup>✦</sup></b><span>Read more. Dream deeper.</span></div>
    <div class="acts"><button data-a="find" aria-label="Tìm kiếm">${N.ic('search', 24)}</button><button data-a="bell" aria-label="Lời nhắn của Lục Tổng">${N.ic('bell', 24)}${(S.persona.log || []).some((x) => x.at > (S.persona.bellAt || 0)) ? '<span class="dot"></span>' : ''}</button></div>
    <div class="hq">${hq}</div><i></i>
    <button class="cam" data-a="heroimg" aria-label="Đổi ảnh đầu trang">${N.ic('image', 17)}</button>
  </section>
  <label class="gsearch">${N.ic('search', 17)}<input type="search" id="hq" placeholder="Tìm kiếm truyện..." aria-label="Tìm kiếm truyện"><button type="button" data-a="import" aria-label="Nhập file truyện">${N.ic('scan', 18)}</button></label>
  <nav class="qa" aria-label="Lối tắt">
    <button data-a="lib">${N.ic('book', 20)}Thư viện</button>
    <button data-a="recent">${N.ic('clock', 20)}Đọc gần đây</button>
    <button data-a="fav">${N.ic('heart', 20)}Yêu thích</button>
    <button data-a="import">${N.ic('fileplus', 20)}Nhập EPUB</button>
    <button data-a="tools">${N.ic('grid', 20)}Tiện ích</button>
  </nav>
  <div id="featBox"></div>
  ${hot.length ? `<div class="sec" style="margin:18px 16px 8px"><span style="color:#c98a7a">${N.ic('sparkle2', 16)}</span><h2>Truyện đang hot</h2><button class="more" data-a="lib">Xem thêm ${N.ic('next', 9)}</button></div>
  <div class="hotrow">${hot.map((b) => `<button class="hot" data-open="${b.id}">${imgOf(b) ? `<img data-ref="${N.esc(imgOf(b))}" alt="">` : `<span class="ph">${N.esc(b.title)}</span>`}${imgOf(b) ? `<span class="fd"></span><span class="t">${N.esc(b.title)}</span>` : ''}<span class="n"><span style="color:#ea8a3c">${N.ic('flame', 10)}</span>${b.sec ? hrs(b.sec) : 'Mới'}</span></button>`).join('')}</div>` : ''}
  ${cur ? `<section class="card cont">
    <div class="hd"><span style="color:#c98585">${N.ic('bookmark', 16)}</span><h2>Tiếp tục đọc</h2><button class="more muted" data-a="recent" style="font-size:11px;display:flex;align-items:center;gap:3px">Xem tất cả ${N.ic('next', 9)}</button></div>
    <div class="bd">${imgOf(cur) ? `<img data-ref="${N.esc(imgOf(cur))}" alt="">` : '<span class="ph"></span>'}
      <div class="grow"><div class="serif" style="font-size:13px;color:var(--head);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.esc(cur.title)}</div>
      <div class="muted" style="font-size:11px;margin-top:3px">Chương ${(cur.pos?.ch || 0) + 1} · ${N.bookPct(cur)}%</div>
      <div class="bar" style="margin-top:6px;max-width:170px"><i style="width:${N.bookPct(cur)}%"></i></div></div>
      <button class="readbtn" data-a="continue">Đọc tiếp ${N.ic('play', 9)}</button></div>
  </section>` : ''}
  <div style="height:20px"></div>`;
  const drawFeat = () => {
    const box = N.$('#featBox', root);
    if (!fl.length) {
      box.innerHTML = `<section class="feat" style="align-items:center"><img src="doc_sach.webp" alt="" style="height:132px;margin:0 6px 0 10px;align-self:flex-end"><div class="ct" style="padding-top:0"><span class="pill">Bắt đầu thôi ${N.ic('star4', 10, 'style="color:#e2b56b"')}</span><h2>Thư viện còn trống</h2><p>Thêm file EPUB hoặc TXT, anh đọc cùng em.</p><button class="go" data-a="import" style="position:static;margin-top:10px">Nhập truyện ${N.ic('arrow', 11)}</button></div></section>`;
      return;
    }
    const b = fl[fi % fl.length];
    box.innerHTML = `<section class="feat">${imgOf(b) ? `<img class="cv" data-ref="${N.esc(imgOf(b))}" alt="Bìa truyện">` : `<span class="cv cover" style="border-radius:0;box-shadow:none;aspect-ratio:auto"><span class="ct">${N.esc(b.title)}</span></span>`}
      <div class="ct"><span class="pill">Đề cử hôm nay ${N.ic('star4', 10, 'style="color:#e2b56b"')}</span><h2>${N.esc(b.title)}</h2><p>${N.esc(b.quote || b.author || '')}</p>
      <button class="go" data-open-read="${b.id}">Đọc ngay ${N.ic('arrow', 11)}</button>${fl.length > 1 ? `<button class="nx" data-a="fnext" aria-label="Truyện đề cử tiếp theo">${N.ic('next', 10)}</button>` : ''}</div></section>`;
    box.querySelector('.feat').dataset.open = b.id;
    N.hydrate(box);
  };
  drawFeat();
  const inp = N.$('#hq', root);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') N.go('lib', { q: e.target.value }); });
  root.onclick = (e) => {
    const r = e.target.closest('[data-open-read]'); if (r) { N.Reader.openBook(r.dataset.openRead); return; }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) { const o = e.target.closest('[data-open]'); if (o) N.go('book', o.dataset.open); return; }
    if (a === 'continue' && cur) N.Reader.openBook(cur.id);
    else if (a === 'import') doImport();
    else if (a === 'lib' || a === 'tools') N.go(a);
    else if (a === 'recent') N.go('lib', { tab: 'reading' });
    else if (a === 'fav') N.go('lib', { shelf: '♥' });
    else if (a === 'find') inp.focus();
    else if (a === 'fnext') { fi++; drawFeat(); }
    else if (a === 'bell') bellSheet();
    else if (a === 'heroimg') heroMenu();
  };
};
const bellSheet = () => {
  const log = N.S.persona.log || []; N.S.persona.bellAt = Date.now(); N.saveState();
  N.$('.hero .acts .dot')?.remove();
  const t = (at) => { const d = new Date(at); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  N.sheet(`<h2 style="font-size:17px;margin-bottom:12px">Lục Tổng nhắn em</h2>
    <div style="display:flex;flex-direction:column;gap:10px">${log.length ? log.slice(0, 20).map((x) => `<div class="says"><img src="avatar.webp" alt=""><div><span class="muted" style="display:block;font-family:var(--ui);font-size:10.5px">${t(x.at)}</span>${N.esc(x.t)}</div></div>`).join('') : '<p class="muted">Chưa có lời nhắn nào. Chạm vào anh ấy thử xem.</p>'}</div>`);
};
const pickHero = async () => {
  const st = N.S.settings;
  const [f] = await N.pickFile('fileImg'); if (!f) return;
  try {
    const small = await N.shrinkImage(f, 1600);
    const ref = await N.Store.putFile(small, small.type || 'image/jpeg');
    const old = st.homeBg; st.homeBg = ref; N.saveState(); if (old) N.Store.delFile(old);
    await N.go('home'); setTimeout(() => N.Luc.say('love', { img: 'do_mat' }), 400);
  } catch (err) { N.toast(err.message || 'Chưa đổi được ảnh.'); }
};
const heroMenu = () => {
  const has = !!N.S.settings.homeBg;
  N.sheet(`<h2 style="font-size:17px;margin-bottom:6px">Ảnh đầu trang chủ</h2>
    <div class="lst" style="padding:0">
      <button data-h="pick"><span class="ico">${N.ic('image', 18)}</span><span class="grow"><span class="ttl">${has ? 'Đổi ảnh khác' : 'Chọn ảnh của em'}</span><span class="sub">Ảnh ngang nhìn đẹp nhất</span></span></button>
      ${has ? `<button data-h="reset"><span class="ico">${N.ic('x', 18)}</span><span class="grow"><span class="ttl">Dùng lại ảnh gốc</span><span class="sub">Minh hoạ Lục Tổng và em</span></span></button>` : ''}
    </div>`, (sh) => {
    sh.el.addEventListener('click', async (e) => {
      const h = e.target.closest('[data-h]')?.dataset.h; if (!h) return;
      sh.close();
      const st = N.S.settings;
      if (h === 'pick') pickHero();
      else if (h === 'reset') { const old = st.homeBg; st.homeBg = null; N.saveState(); if (old) N.Store.delFile(old); N.go('home'); }
    });
  });
};

/* ---------- Thư viện (ThuVien) ---------- */
N.views.lib = async (root, arg) => {
  const st = N.views.lib.st || (N.views.lib.st = { tab: 'all', q: '', shelf: '', find: false });
  if (arg && arg.q != null) { st.q = arg.q; st.find = !!arg.q; }
  if (arg && arg.tab) { st.tab = arg.tab; st.shelf = ''; }
  if (arg && arg.shelf != null) { st.shelf = arg.shelf; st.tab = 'all'; }
  const shelves = N.S.settings.shelves || [];
  const cur = N.bookById(N.S.lastBook);
  const newest = N.books.reduce((m, b) => (!m || b.addedAt > m.addedAt ? b : m), null);
  const draw = () => {
    const q = st.q.trim().toLowerCase();
    let list = N.books.slice().sort((a, b) => (b.lastAt || b.addedAt) - (a.lastAt || a.addedAt));
    if (st.tab === 'reading') list = list.filter((b) => b.lastAt && !b.done);
    if (st.tab === 'done') list = list.filter((b) => b.done);
    if (st.shelf === '♥') list = list.filter((b) => b.fav);
    else if (st.shelf) list = list.filter((b) => (b.shelf || []).includes(st.shelf));
    if (q) list = list.filter((b) => (b.title + ' ' + (b.author || '')).toLowerCase().includes(q));
    const g = N.$('#libGrid', root);
    g.innerHTML = list.map((b) => {
      const im = imgOf(b); const p = N.bookPct(b);
      return `<button class="book" data-open="${b.id}"><span class="cover">${im ? `<img data-ref="${N.esc(im)}" alt="">` : ''}<span class="ct${im ? ' hide' : ''}">${N.esc(b.title)}</span>${b.done ? '<span class="badge done">Đã xong</span>' : !b.lastAt && newest && b.id === newest.id ? '<span class="badge new">Mới thêm</span>' : ''}</span>
        <span class="t">${N.esc(b.title)}</span>${b.lastAt || b.done ? `<span class="bar" style="display:block;margin-top:5px"><i style="width:${p}%;background:#c98a8b"></i></span>` : ''}<span class="p">${pctLabel(b)}${b.fav ? ' · ♥' : ''}</span></button>`;
    }).join('') + (!q && st.tab === 'all' && !st.shelf ? `<button class="book" data-a="import"><span class="addtile"><span>${N.ic('plus', 20)}</span>Thêm truyện<br>EPUB · TXT</span></button>` : '');
    N.hydrate(g);
    N.$('#libEmpty', root).classList.toggle('hide', list.length > 0 || (!q && st.tab === 'all' && !st.shelf));
    N.$$('[data-tab2]', root).forEach((x) => { x.classList.toggle('on', x.dataset.tab2 === st.tab); x.setAttribute('aria-selected', x.dataset.tab2 === st.tab); });
    N.$$('[data-shelf]', root).forEach((x) => x.classList.toggle('dark', x.dataset.shelf === st.shelf));
  };
  const say = cur ? (N.Luc.pick('library', 'doi') || {}).text : '';
  root.innerHTML = `
  <header class="top big" style="padding-left:20px;padding-right:12px;gap:6px"><h1 class="grow">Thư viện</h1>
    <button class="iconbtn" data-a="find" aria-label="Tìm trong thư viện">${N.ic('search', 22)}</button>
    <button class="btn small pillb" data-a="import" style="height:36px;min-height:36px;border-radius:18px;font-size:12px">${N.ic('plus', 15)}EPUB</button></header>
  <label class="gsearch${st.find ? '' : ' hide'}" id="lfind" style="margin:10px 16px 0">${N.ic('search', 17)}<input type="search" id="lq" placeholder="Tìm theo tên hoặc tác giả…" aria-label="Tìm truyện"></label>
  ${cur ? `<button class="reading" data-read="${cur.id}">${imgOf(cur) ? `<img class="cv" data-ref="${N.esc(imgOf(cur))}" alt="">` : '<span class="cv"></span>'}
    <span class="tx"><span class="muted" style="display:block;font-size:10.5px">Đang đọc dở · Chương ${(cur.pos?.ch || 0) + 1}</span><span class="serif" style="display:block;margin-top:3px;font-size:14px;color:var(--head);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.esc(cur.title)}</span><span class="q">“${N.esc(N.xh(say || 'Cuốn này vẫn đang chờ em đấy.'))}”</span></span>
    <img class="ch" src="doi.webp" alt="Lục Tổng đang làm nũng"></button>` : ''}
  <div class="seg" role="tablist" aria-label="Lọc truyện" style="margin:16px 16px 0;height:38px;border-radius:12px"><button role="tab" data-tab2="all">Tất cả · ${N.books.length}</button><button role="tab" data-tab2="reading">Đang đọc</button><button role="tab" data-tab2="done">Đã xong</button></div>
  <div class="hotrow" style="margin-top:12px;padding:0 16px 2px;gap:6px">
    <button class="chip" data-shelf="">Mọi kệ</button>${N.books.some((b) => b.fav) || st.shelf === '♥' ? '<button class="chip" data-shelf="♥">Yêu thích</button>' : ''}
    ${shelves.map((s) => `<button class="chip" data-shelf="${N.esc(s)}">${N.esc(s)}</button>`).join('')}
    <button class="chip" data-a="newshelf" style="border-style:dashed">+ Kệ mới</button></div>
  <div class="grid" id="libGrid" style="margin-top:14px"></div>
  <p class="muted empty hide" id="libEmpty">Không có truyện nào ở đây.</p>
  <div style="height:20px"></div>`;
  const inp = N.$('#lq', root); inp.value = st.q;
  inp.addEventListener('input', () => { st.q = inp.value; draw(); });
  root.onclick = async (e) => {
    const t = e.target.closest('[data-tab2]'); if (t) { st.tab = t.dataset.tab2; draw(); return; }
    const sh = e.target.closest('[data-shelf]'); if (sh) { st.shelf = sh.dataset.shelf; draw(); return; }
    const rd = e.target.closest('[data-read]'); if (rd) { N.Reader.openBook(rd.dataset.read); return; }
    const o = e.target.closest('[data-open]'); if (o) { N.go('book', o.dataset.open); return; }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'import') doImport();
    if (a === 'find') { st.find = !st.find; N.$('#lfind').classList.toggle('hide', !st.find); if (st.find) inp.focus(); else { st.q = ''; inp.value = ''; draw(); } }
    if (a === 'newshelf') { const n = await N.ask('Tên kệ mới', 'Ví dụ: Cổ trang'); if (n && !shelves.includes(n)) { shelves.push(n.slice(0, 24)); N.S.settings.shelves = shelves; N.saveState(); N.go('lib', { shelf: n, keepScroll: true }); } }
  };
  draw();
  if (N.books.length && Date.now() - (N.Luc.lastSay.library || 0) > 180000 && Math.random() < 0.3) setTimeout(() => N.cur === 'lib' && N.Luc.say('library'), 900);
};

/* ---------- Trang truyện (Book) ---------- */
const bgCss = (c) => `linear-gradient(160deg, ${c || '#efe6e2'}, color-mix(in srgb, ${c || '#efe6e2'} 72%, #6b4f4d))`;
N.views.book = async (root, id) => {
  const b = N.bookById(id); if (!b) return N.go('lib');
  const im = imgOf(b); const url = im ? await N.Store.url(im) : null;
  const pct = N.bookPct(b); const started = b.lastAt > 0; const cur = b.pos?.ch || 0;
  const hoursTxt = (() => { const h = b.total / 900 / 60; return h < 1 ? '~' + Math.max(1, Math.round(h * 60)) + ' phút' : '~' + Math.round(h) + ' giờ'; })();
  const notes = b.hls.filter((h) => h.note).length; const hl = b.hls.filter((h) => h.by !== 'luc').length;
  const tags = (b.tags && b.tags.length ? b.tags : [b.fmt === 'txt' ? 'Truyện TXT' : 'EPUB']);
  root.innerHTML = `
  <section class="bhero" style="${url ? '' : 'background:' + bgCss(b.bgColor)}">
    ${url ? `<img src="${N.esc(url)}" alt="Ảnh nền truyện">` : `<div style="position:absolute;left:50%;top:96px;transform:translateX(-50%);width:150px">${coverHTML(b, 'box-shadow:0 14px 30px rgba(40,20,20,.3)')}</div>`}
    <div class="shade"></div>
    <button class="hb" data-a="back" aria-label="Quay lại" style="left:8px">${N.ic('back')}</button>
    <button class="hb" data-a="bg" aria-label="Đổi ảnh nền" style="right:56px">${N.ic('image', 18)}</button>
    <button class="hb" data-a="more" aria-label="Thêm" style="right:8px">${N.ic('more')}</button>
    <div class="info"><button class="tagp" data-a="bg"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.3);display:grid;place-items:center">${N.ic('image', 11)}</span>${b.bg ? 'Ảnh nền em tự chọn' : b.cover && b.useCover !== false ? 'Bìa trong file' : 'Nền mặc định'} · Đổi</button>
      <h1>${N.esc(b.title)}</h1><div class="au">${N.esc(b.author || 'Không rõ tác giả')}</div>
      <div class="tags">${tags.map((t) => `<span>${N.esc(t)}</span>`).join('')}</div></div>
  </section>
  <section class="bsheet">
    <div class="bstats"><div><b>${b.chapters.length}</b><span>chương</span></div><div><b>${hoursTxt}</b><span>để đọc hết</span></div><div><b style="color:var(--accent)">${pct}%</b><span>đã đọc</span></div></div>
    <div class="row" style="margin-top:14px;gap:8px">
      <button class="btn grow" data-a="read" style="height:48px;border-radius:16px;box-shadow:0 8px 18px rgba(162,95,97,.28)">${N.ic('book', 18)}${started ? 'Đọc tiếp · Chương ' + (cur + 1) : 'Bắt đầu đọc'}</button>
      <button class="btn ghost" data-a="listen" aria-label="Nghe truyện" style="width:48px;height:48px;padding:0;border-radius:16px">${N.ic('headphones')}</button>
      <button class="btn ghost" data-a="fav" aria-label="Đánh dấu truyện" aria-pressed="${!!b.fav}" style="width:48px;height:48px;padding:0;border-radius:16px;color:${b.fav ? 'var(--accent)' : 'inherit'}">${N.ic(b.fav ? 'bmkf' : 'bookmark')}</button>
    </div>
    <div class="row" style="margin:20px 4px 6px"><h2 class="grow" style="font-size:14px">Giới thiệu</h2><button data-a="edit" class="muted" style="font-size:11.5px;display:flex;align-items:center;gap:4px">${N.ic('note', 13)}Sửa</button></div>
    <div id="bIntro">${b.desc ? `<p id="bDesc" class="serif" style="margin:0 4px;font-size:13px;line-height:20px;color:var(--ink);white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden">${N.esc(b.desc)}</p>${b.desc.length > 260 || b.desc.split('\n').length > 5 ? '<button data-a="desc" style="margin:4px 4px 0;color:var(--accent);font-size:12px;font-family:var(--serif)">Xem thêm</button>' : ''}` : `<p class="muted" style="margin:0 4px;font-size:12.5px">${b.introScan ? 'File này không có phần giới thiệu.' : 'Đang tìm phần giới thiệu trong file…'} <button data-a="edit" style="color:var(--accent);font-size:12.5px">Tự thêm giới thiệu</button></p>`}</div>
    <div style="margin:18px 4px 6px;display:flex;align-items:baseline"><h2 style="flex:1;font-size:14px">Chương</h2>${b.chapters.length > 3 ? `<button data-all class="muted" style="font-size:11px">Xem tất cả ${b.chapters.length}</button>` : ''}</div>
    <div class="toc" id="bToc"></div>
    <div class="hotrow" style="margin-top:14px;padding:0 0 4px;gap:6px">
      <button class="chip" data-a="notes" style="font-family:var(--ui);font-size:11px">${N.ic('bookmark', 13)}${b.marks.length} dấu trang</button>
      <button class="chip" data-a="notes" style="font-family:var(--ui);font-size:11px"><span style="width:10px;height:10px;border-radius:3px;background:#efc36f"></span>${hl} đoạn tô sáng</button>
      <button class="chip" data-a="notes" style="font-family:var(--ui);font-size:11px">${N.ic('note', 13)}${notes} ghi chú</button>
    </div>
    <div style="height:24px"></div>
  </section>`;
  const toc = N.$('#bToc'); let showAll = b.chapters.length <= 3;
  const drawToc = () => {
    const from = showAll ? 0 : Math.max(0, Math.min(cur - 1, b.chapters.length - 3));
    const list = showAll ? b.chapters.map((c, i) => i) : [from, from + 1, from + 2].filter((i) => i < b.chapters.length);
    const chPct = Math.round((b.pos?.r || 0) * 100);
    toc.innerHTML = list.map((i) => `<button data-ch="${i}" class="${i === cur && started ? 'cur' : i < cur ? 'read' : ''}"><span class="no">${i + 1}</span><span class="grow">${N.esc(b.chapters[i].t)}</span>${i === cur && started ? `<span class="curpill">Đang đọc · ${chPct}%</span>` : i < cur ? N.ic('check', 15, 'style="color:var(--muted)"') : ''}</button>`).join('');
  };
  drawToc();
  if (!b.desc && !b.introScan) introOf(b).then((t) => { b.introScan = true; if (t) b.desc = t; N.saveBook(b); if (N.cur === 'book' && N.arg === b.id) N.go('book', b.id, { keepScroll: true }); });
  root.onclick = async (e) => {
    const c = e.target.closest('[data-ch]'); if (c) { N.Reader.openBook(b.id, { ch: Number(c.dataset.ch), p: 0 }); return; }
    if (e.target.closest('[data-all]')) { showAll = !showAll; e.target.closest('[data-all]').textContent = showAll ? 'Thu gọn' : 'Xem tất cả ' + b.chapters.length; drawToc(); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'back') N.go('lib');
    else if (a === 'read') N.Reader.openBook(b.id);
    else if (a === 'listen') { await N.Reader.openBook(b.id); if (N.Reader.open) N.Voice.start(N.Reader.topIndex()); }
    else if (a === 'fav') { b.fav = !b.fav; N.saveBook(b); N.go('book', b.id); if (b.fav) N.Luc.say('library', { fallback: 'love' }); }
    else if (a === 'more') bookMenu(b);
    else if (a === 'bg') bgMenu(b);
    else if (a === 'edit') editBook(b);
    else if (a === 'notes') N.openPage('notes', { book: b.id });
    else if (a === 'desc') { const p = N.$('#bDesc'); p.style.webkitLineClamp = 'unset'; p.style.display = 'block'; e.target.closest('[data-a]').remove(); }
  };
};
const setBookBg = async (b) => {
  const [f] = await N.pickFile('fileImg'); if (!f) return false;
  try { const small = await N.shrinkImage(f, 1600); const ref = await N.Store.putFile(small, small.type || 'image/jpeg'); const old = b.bg; b.bg = ref; N.saveBook(b); if (old) N.Store.delFile(old); return true; }
  catch (err) { N.toast(err.message || 'Chưa đổi được ảnh nền.'); return false; }
};
const SW = [['#efe6e2', 'Ngà'], ['#f2d9d7', 'Hồng phấn'], ['#dcdad8', 'Xám sương'], ['#2d3243', 'Xanh đêm']];
const bgMenu = (b) => {
  N.sheet(`<h2 style="font-size:17px;margin-bottom:10px">Ảnh nền cho truyện</h2>
    <div class="bgopts">
      <button data-m="plain" class="${!b.bg && (b.useCover === false || !b.cover) ? 'on' : ''}"><span style="width:26px;height:26px;border-radius:8px;background:linear-gradient(160deg,#f1e9e5,#d9ccc6)"></span>Màu trơn</button>
      <button data-m="pick" class="${b.bg ? 'on' : ''}">${N.ic('image', 22)}Ảnh từ máy</button>
      <button data-m="cover" class="${!b.bg && b.cover && b.useCover !== false ? 'on' : ''}" ${b.cover ? '' : 'disabled style="opacity:.45"'}>${N.ic('book', 22)}Bìa trong file</button>
    </div>
    <div class="row" style="margin:16px 4px 0"><span class="grow" style="font-size:11.5px">Màu nền trơn</span>${SW.map(([c, n]) => `<button data-c="${c}" aria-label="${n}" class="swatch${(b.bgColor || '#efe6e2') === c ? ' on' : ''}" style="background:${c}"></button>`).join('')}</div>
    <button class="btn ghost" data-m="reset" style="width:100%;margin-top:16px">${N.ic('x', 16)}Khôi phục nền mặc định</button>`, (sh) => {
    sh.el.addEventListener('click', async (e) => {
      const c = e.target.closest('[data-c]');
      if (c) { b.bgColor = c.dataset.c; N.saveBook(b); sh.close(); N.go('book', b.id); return; }
      const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
      sh.close();
      if (m === 'pick') { if (await setBookBg(b)) N.go('book', b.id); return; }
      if (m === 'plain' || m === 'reset' || m === 'cover') {
        const old = b.bg; b.bg = null; if (old) N.Store.delFile(old);
        b.useCover = m === 'cover'; if (m === 'reset') b.bgColor = '';
        N.saveBook(b); N.go('book', b.id);
      }
    });
  });
};
const bookMenu = (b) => {
  const shelves = N.S.settings.shelves || [];
  N.sheet(`<h2 style="font-size:17px;margin-bottom:6px">${N.esc(b.title)}</h2>
    <div class="lst" style="padding:0">
      <div style="display:block;padding:10px 0"><span class="ttl" style="margin-bottom:8px">Xếp vào kệ</span><div class="row" style="flex-wrap:wrap;gap:6px">${shelves.map((s) => `<button class="chip${(b.shelf || []).includes(s) ? ' on' : ''}" data-s="${N.esc(s)}">${N.esc(s)}</button>`).join('')}</div></div>
      <button data-m="edit"><span class="ico">${N.ic('note', 18)}</span><span class="grow"><span class="ttl">Sửa tên, tác giả, giới thiệu</span></span></button>
      <button data-m="bg"><span class="ico">${N.ic('image', 18)}</span><span class="grow"><span class="ttl">Đổi ảnh nền truyện</span><span class="sub">Màu trơn, ảnh từ máy hoặc bìa trong file</span></span></button>
      <button data-m="done"><span class="ico">${N.ic('check', 18)}</span><span class="grow"><span class="ttl">${b.done ? 'Đánh dấu là chưa đọc xong' : 'Đánh dấu đã đọc xong'}</span></span></button>
      <button data-m="del"><span class="ico" style="color:#b4474b">${N.ic('trash', 18)}</span><span class="grow"><span class="ttl" style="color:#b4474b">Xoá truyện khỏi thư viện</span></span></button>
    </div>`, (sh) => {
    sh.el.addEventListener('click', async (e) => {
      const s = e.target.closest('[data-s]');
      if (s) { const k = s.dataset.s; b.shelf = b.shelf || []; if (b.shelf.includes(k)) b.shelf = b.shelf.filter((x) => x !== k); else b.shelf.push(k); s.classList.toggle('on'); N.saveBook(b); return; }
      const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
      sh.close();
      if (m === 'bg') bgMenu(b);
      else if (m === 'edit') editBook(b);
      else if (m === 'done') { b.done = !b.done; if (b.done) { N.S.stats.finished = (N.S.stats.finished || 0) + 1; N.saveState(); } N.saveBook(b); N.go('book', b.id); }
      else if (m === 'del') {
        const p = N.Luc.pick('remove', 'khoc');
        const ok = await N.modal({ title: 'Xoá “' + b.title + '”?', text: (p ? 'Lục Tổng: ' + N.xh(p.text) + '\n' : '') + 'Truyện, dấu trang và ghi chú của cuốn này sẽ mất hẳn.', ok: 'Xoá', cancel: 'Giữ lại', img: 'khoc' });
        if (!ok) return;
        try { await N.Store.deleteBook(b); } catch (err) { console.warn(err); }
        N.books = N.books.filter((x) => x.id !== b.id);
        if (N.S.lastBook === b.id) N.S.lastBook = null;
        N.saveState(); N.go('lib'); N.Luc.show('Được rồi. Anh cất nó đi.', 'khoc');
      }
    });
  });
};

/* ---------- Sửa thông tin truyện ---------- */
N.editInfo = (o, onSave, findAgain) => {
  N.sheet(`<h2 style="font-size:17px;margin-bottom:12px">Sửa thông tin truyện</h2>
    <form id="eiF">
      <label class="lab" for="eiT">Tên truyện</label><input type="text" id="eiT" value="${N.esc(o.title || '')}" autocomplete="off" maxlength="200">
      <label class="lab" for="eiA" style="margin-top:12px">Tác giả</label><input type="text" id="eiA" value="${N.esc(o.author || '')}" placeholder="Không rõ" autocomplete="off" maxlength="200">
      <div class="row" style="margin-top:12px;align-items:flex-end"><label class="lab grow" for="eiD" style="margin:0 0 6px">Giới thiệu</label>${findAgain ? '<button type="button" class="muted" id="eiFind" style="font-size:11.5px;margin-bottom:6px">Tìm lại trong file</button>' : ''}</div>
      <textarea id="eiD" rows="7" placeholder="Dán phần văn án / giới thiệu vào đây" style="font-family:var(--serif);font-size:15px;line-height:1.5">${N.esc(o.desc || '')}</textarea>
      <div class="row" style="margin-top:14px"><button type="button" class="btn ghost grow" data-x>Thôi</button><button class="btn grow">Lưu</button></div>
    </form>`, (sh) => {
    const f = sh.el.querySelector('#eiF');
    sh.el.querySelector('[data-x]').onclick = sh.close;
    const fb = sh.el.querySelector('#eiFind');
    if (fb) fb.onclick = async () => { fb.textContent = 'Đang tìm…'; const t = await findAgain(); if (t) { sh.el.querySelector('#eiD').value = t; fb.textContent = 'Đã tìm thấy'; } else fb.textContent = 'File không có phần giới thiệu'; };
    f.onsubmit = (e) => {
      e.preventDefault();
      const title = sh.el.querySelector('#eiT').value.trim(); if (!title) { N.toast('Tên truyện không được để trống.'); return; }
      onSave({ title: title.slice(0, 200), author: sh.el.querySelector('#eiA').value.trim().slice(0, 200), desc: sh.el.querySelector('#eiD').value.trim().slice(0, 3000) });
      sh.close();
    };
  });
};
const introOf = async (b) => { try { const d = await N.Reader.load(b); return N.findIntro(d.chapters); } catch (e) { console.warn(e); return ''; } };
const editBook = (b) => N.editInfo(b, (v) => { Object.assign(b, v); b.introScan = true; N.saveBook(b); N.go('book', b.id); N.toast('Đã lưu thông tin truyện.'); }, () => introOf(b));

/* ---------- Thêm truyện mới (Import) ---------- */
N.pages.import = async (root, files, close) => {
  const queue = [...files]; let d = null; let f = null;
  const opt = { mode: 'plain', color: '#efe6e2', img: null, imgUrl: null };
  const mb = (n) => (n < 102400 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB');
  const next = async () => {
    f = queue.shift(); d = null;
    if (!f) { close(); return; }
    root.innerHTML = phead('Thêm truyện mới') + `<div class="card" style="margin:6px 16px 0;padding:18px 16px"><div class="row"><img src="doc_sach.webp" alt="" class="idle" style="height:80px"><div class="grow"><b class="serif" style="font-weight:500">Đang mở ${N.esc(f.name)}…</b><p class="muted" style="margin:4px 0 0;font-size:12px">Anh đang đọc mục lục giúp em.</p></div></div></div>`;
    try { d = await N.parseFile(f); }
    catch (e) {
      await N.modal({ title: 'Chưa mở được file', text: f.name + ': ' + (e.message || 'lỗi không rõ'), ok: 'Đã hiểu', cancel: '', img: 'ngac_nhien' });
      return next();
    }
    opt.mode = d.cover ? 'cover' : 'plain'; opt.img = null; opt.imgUrl = null;
    if (d.cover) opt.coverUrl = URL.createObjectURL(d.cover);
    draw();
  };
  const draw = () => {
    const hours = (() => { const h = d.n.reduce((s, x) => s + x, 0) / 900 / 60; return h < 1 ? Math.max(1, Math.round(h * 60)) + ' phút đọc' : 'khoảng ' + Math.round(h) + ' giờ đọc'; })();
    const pv = opt.mode === 'img' ? opt.imgUrl : opt.mode === 'cover' ? opt.coverUrl : null;
    root.innerHTML = phead('Thêm truyện mới') + `
    <section class="card" style="margin:6px 16px 0;padding:14px 16px">
      <div class="row" style="gap:12px"><span class="ftype">${d.fmt.toUpperCase()}</span>
        <div class="grow"><div style="font-size:12.5px;font-weight:500;color:var(--head);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.esc(f.name)}</div>
        <div style="margin-top:3px;display:flex;align-items:center;gap:5px;font-size:10.5px;color:#4f7a55">${N.ic('check', 13)}${mb(f.size)} · đã đọc xong file</div></div>
        <button class="iconbtn" data-i="skip" aria-label="Bỏ file này" style="width:36px;height:36px;background:var(--chip)">${N.ic('x', 16)}</button></div>
      <dl class="meta"><dt>Tên truyện</dt><dd>${N.esc(d.title)}</dd><dt>Tác giả</dt><dd>${N.esc(d.author || 'Không rõ')}</dd><dt>Số chương</dt><dd>${d.chapters.length} chương · ${hours}</dd>${d.tags && d.tags.length ? `<dt>Thể loại</dt><dd>${N.esc(d.tags.join(' · '))}</dd>` : ''}</dl>
      <div class="row" style="margin-top:12px;align-items:baseline"><span class="grow" style="font-size:10.5px;color:var(--muted)">Giới thiệu${d.desc ? '' : ' · file không có'}</span><button data-i="edit" style="font-size:11.5px;color:var(--accent);display:flex;align-items:center;gap:4px">${N.ic('note', 13)}Sửa tên, giới thiệu</button></div>
      ${d.desc ? `<p class="serif" style="margin:6px 0 0;font-size:12.5px;line-height:19px;color:var(--ink);white-space:pre-line;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${N.esc(d.desc)}</p>` : ''}
    </section>
    <button class="dashbtn" data-i="more">${N.ic('fileplus', 16)}Chọn thêm file (EPUB, TXT)${queue.length ? ' · còn ' + queue.length + ' file chờ' : ''}</button>
    <h2 style="margin:22px 20px 10px;font-size:14.5px">Ảnh nền cho truyện</h2>
    <div class="impv" style="${pv ? '' : 'background:' + bgCss(opt.color)}">${pv ? `<img src="${N.esc(pv)}" alt="">` : ''}
      <span class="lbl">${opt.mode === 'img' ? 'Ảnh em chọn' : opt.mode === 'cover' ? 'Bìa trong file' : 'Mặc định · màu trơn'}</span>
      ${pv ? '' : `<div class="serif" style="font-size:21px;font-weight:500;color:${opt.color === '#2d3243' ? '#f0e4de' : '#2f2222'};text-align:center;padding:0 20px">${N.esc(d.title)}</div>${d.quote ? `<div class="quote" style="margin-top:4px;font-size:14px;color:${opt.color === '#2d3243' ? '#c9bdb8' : '#6b5856'};text-align:center;padding:0 24px">${N.esc(d.quote.length > 70 ? d.quote.slice(0, 68) + '…”' : d.quote)}</div>` : ''}`}
    </div>
    <div style="position:relative;height:92px;margin:0 16px"><div class="impsay">${N.esc(N.xh('Nền thì em tự chọn. Anh không can thiệp. Chọn xong nhớ đọc cho đàng hoàng.'))}</div><img src="im.webp" alt="" style="position:absolute;right:22px;top:-36px;height:128px"></div>
    <div class="bgopts" role="radiogroup" aria-label="Kiểu ảnh nền" style="margin:8px 16px 0">
      <button role="radio" aria-checked="${opt.mode === 'plain'}" data-i="plain" class="${opt.mode === 'plain' ? 'on' : ''}"><span style="width:26px;height:26px;border-radius:8px;background:linear-gradient(160deg,#f1e9e5,#d9ccc6)"></span>Màu trơn</button>
      <button role="radio" aria-checked="${opt.mode === 'img'}" data-i="img" class="${opt.mode === 'img' ? 'on' : ''}">${N.ic('image', 22)}Ảnh từ máy</button>
      <button role="radio" aria-checked="${opt.mode === 'cover'}" data-i="cover" class="${opt.mode === 'cover' ? 'on' : ''}" ${d.cover ? '' : 'disabled style="opacity:.45"'}>${N.ic('book', 22)}Bìa trong file</button>
    </div>
    <div class="row" style="margin:16px 20px 0;gap:12px"><span class="grow" style="font-size:11.5px">Màu nền trơn</span>${SW.map(([c, n]) => `<button data-c="${c}" aria-label="${n}" aria-pressed="${opt.color === c}" class="swatch${opt.color === c ? ' on' : ''}" style="background:${c}"></button>`).join('')}</div>
    <button class="btn ghost" data-i="reset" style="margin:16px 16px 0;width:calc(100% - 32px);height:42px">${N.ic('x', 15)}Khôi phục nền mặc định</button>
    <button class="btn" data-i="save" style="margin:10px 16px 0;width:calc(100% - 32px);height:50px;border-radius:16px;font-size:14px;box-shadow:0 8px 18px rgba(162,95,97,.3)">Thêm vào thư viện</button>
    <div style="height:30px"></div>`;
  };
  root.onclick = async (e) => {
    const c = e.target.closest('[data-c]'); if (c) { opt.color = c.dataset.c; opt.mode = 'plain'; draw(); return; }
    const i = e.target.closest('[data-i]')?.dataset.i; if (!i || !d) return;
    if (i === 'skip') return next();
    if (i === 'edit') { N.editInfo(d, (v) => { Object.assign(d, v); d.introScan = true; draw(); }, async () => N.findIntro(d.chapters)); return; }
    if (i === 'more') { const more = await N.pickFile('fileBook'); queue.push(...more); draw(); return; }
    if (i === 'plain') { opt.mode = 'plain'; draw(); }
    if (i === 'cover' && d.cover) { opt.mode = 'cover'; draw(); }
    if (i === 'img') { const [im] = await N.pickFile('fileImg'); if (!im) return; opt.img = im; if (opt.imgUrl) URL.revokeObjectURL(opt.imgUrl); opt.imgUrl = URL.createObjectURL(im); opt.mode = 'img'; draw(); }
    if (i === 'reset') { opt.mode = 'plain'; opt.color = '#efe6e2'; draw(); }
    if (i === 'save') {
      const btn = e.target.closest('[data-i]'); btn.disabled = true; btn.textContent = 'Đang cất vào thư viện…';
      try {
        let bg = null;
        if (opt.mode === 'img' && opt.img) { const small = await N.shrinkImage(opt.img, 1600); bg = await N.Store.putFile(small, small.type || 'image/jpeg'); }
        const b = await N.saveParsed(d, { bg, bgColor: opt.color === '#efe6e2' ? '' : opt.color, useCover: opt.mode === 'cover' });
        N.Luc.say('importBook');
        if (queue.length) { N.toast('Đã thêm “' + b.title + '”.'); return next(); }
        close(); N.go('book', b.id);
      } catch (err) { console.warn(err); btn.disabled = false; btn.textContent = 'Thêm vào thư viện'; N.toast(err.message || 'Chưa lưu được truyện.'); }
    }
  };
  await next();
};

/* ---------- Sổ tay ---------- */
N.pages.notes = async (root, arg) => {
  const st = { f: 'all' };
  const draw = () => {
    const items = [];
    for (const b of N.books) {
      if (arg && arg.book && b.id !== arg.book) continue;
      for (const h of b.hls) items.push({ b, kind: h.by === 'luc' ? 'luc' : h.note ? 'note' : 'hl', h, ch: h.ch, p: h.p, at: h.at });
      for (const m of b.marks) items.push({ b, kind: 'mark', m, ch: m.ch, p: m.p, at: m.at });
    }
    items.sort((x, y) => y.at - x.at);
    const F = [['all', 'Tất cả'], ['hl', 'Tô sáng'], ['note', 'Ghi chú'], ['luc', 'Lục Tổng'], ['mark', 'Dấu trang']];
    const list = items.filter((x) => st.f === 'all' || x.kind === st.f || (st.f === 'hl' && x.kind === 'note'));
    const C = { y: '#efc36f', p: '#e39aa5', g: '#9cc59a', b: '#8fb0e3' };
    root.innerHTML = phead(arg && arg.book ? N.bookById(arg.book)?.title || 'Sổ tay' : 'Sổ tay') + `
    <div class="hotrow" style="padding:4px 16px 2px;gap:6px">${F.map(([k, l]) => `<button class="chip${st.f === k ? ' on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
    <div class="pad" style="margin-top:12px;display:flex;flex-direction:column;gap:10px">
    ${list.map((x, i) => `<button class="card" data-i="${i}" style="text-align:left;padding:12px 14px;display:flex;gap:12px">
       <span style="width:5px;border-radius:3px;flex:none;background:${x.kind === 'mark' ? 'var(--accent)' : x.kind === 'luc' ? '#8f86c4' : C[x.h.c] || C.y}"></span>
       <span class="grow"><span class="quote" style="display:block;font-size:16px;line-height:1.35;color:var(--head)">${N.esc(x.kind === 'mark' ? (x.m.text || 'Dấu trang') : x.h.text)}</span><span class="sub">${N.esc(x.kind === 'luc' ? 'Lục Tổng: ' + x.h.note : x.kind === 'note' ? 'Em ghi: ' + x.h.note : x.kind === 'mark' ? 'Dấu trang' : '')}</span><span class="sub">${N.esc(x.b.title)} · Chương ${x.ch + 1}</span></span></button>`).join('')}
    </div>
    ${list.length ? '' : `<div class="empty"><img src="doc_sach.webp" alt="" style="height:120px"><p class="muted">Chưa có gì. Khi đọc, bôi đen một đoạn để tô sáng hoặc ghi chú.</p></div>`}<div style="height:24px"></div>`;
    root.onclick = (e) => {
      const f = e.target.closest('[data-f]'); if (f) { st.f = f.dataset.f; draw(); return; }
      const it = e.target.closest('[data-i]'); if (it) { const x = list[it.dataset.i]; N.closePages(); N.Reader.openBook(x.b.id, { ch: x.ch, p: x.p }); }
    };
  };
  draw();
};

/* ---------- Khám phá = Tiện ích (Tien-Ich) ---------- */
const weekData = () => {
  const now = new Date(); const dow = (now.getDay() + 6) % 7; const out = [];
  for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(now.getDate() - dow + i); out.push({ d, m: Math.round((N.S.stats.days[N.dkey(d)] || 0) / 60), today: i === dow, future: i > dow }); }
  return out;
};
const fmtMin = (m) => (m >= 60 ? Math.floor(m / 60) + ' giờ ' + (m % 60) + ' phút' : m + ' phút');
N.views.tools = async (root) => {
  const S = N.S, st = S.settings;
  const wk = weekData(); const mx = Math.max(1, ...wk.map((x) => x.m)); const wsum = wk.reduce((s, x) => s + x.m, 0);
  const last7 = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); last7.push((S.stats.days[N.dkey(d)] || 0) >= 60); }
  const today = Math.round(N.todaySec() / 60); const goal = st.goal; const gp = Math.min(1, today / goal);
  const hl = N.books.reduce((s, b) => s + b.hls.filter((h) => h.by !== 'luc').length, 0);
  const nt = N.books.reduce((s, b) => s + b.hls.filter((h) => h.note).length, 0);
  const mk = N.books.reduce((s, b) => s + b.marks.length, 0);
  const qs = N.books.flatMap((b) => b.hls.filter((h) => h.by !== 'luc' && h.text && h.text.length <= 90).map((h) => [h.text, b]));
  const qq = qs.length ? N.rand(qs) : null;
  const qbg = qq && imgOf(qq[1]) ? imgOf(qq[1]) : null;
  const heroUrl = st.homeBg ? await N.Store.url(st.homeBg) : null;
  const mname = N.Music.nowName();
  const K = N.keys(); const veng = N.Voice.engine();
  const vtxt = veng === 'eleven' ? 'ElevenLabs · đã kết nối' : veng === 'claude' ? 'Giọng Claude' : 'Giọng có sẵn trên máy';
  const sleepLeft = N.sleepUntil && N.sleepUntil > Date.now() ? Math.ceil((N.sleepUntil - Date.now()) / 60000) : 0;
  const lastBk = S.stats.backupAt ? new Date(S.stats.backupAt) : null;
  const R = 26, CIRC = 2 * Math.PI * R;
  root.innerHTML = `
  <h1 style="margin:calc(18px + var(--safe-t)) 20px 0;font-size:26px">Tiện ích</h1>
  <div class="tbanner"><img src="dang_tay.webp" alt=""><div><div style="font-size:10.5px;color:var(--pillink)">Lục Tổng</div><div class="quote" style="margin-top:4px;font-size:16.5px;line-height:21px;color:var(--head)">“${N.esc(N.xh('Đây là chỗ em quản lý mọi thứ. Đừng bày bừa.'))}”</div></div></div>
  <div class="bento" style="margin-top:12px">
    <button data-a="me" style="height:128px"><span class="k">Chuỗi ngày đọc</span><span class="serif" style="margin-top:6px;font-size:26px;color:var(--head)">${N.streak()} <span style="font-size:13px;color:var(--muted)">ngày</span></span>
      <span style="margin-top:auto;display:flex;justify-content:space-between">${last7.map((on, i) => `<span style="width:15px;height:15px;border-radius:50%;${on ? 'background:#c98a8b' : i === 6 ? 'border:1.5px dashed #c98a8b' : 'background:var(--line)'}"></span>`).join('')}</span></button>
    <button data-a="goal" style="height:128px;flex-direction:row;align-items:center;gap:12px">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="32" r="${R}" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="${R}" fill="none" stroke="#c98a8b" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(CIRC * gp).toFixed(1)} ${CIRC.toFixed(1)}" ${gp ? '' : 'opacity="0"'} transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-family="Noto Serif" font-size="14" fill="var(--head)">${Math.round(gp * 100)}%</text></svg>
      <span><span class="k" style="display:block">Mục tiêu hôm nay</span><span style="display:block;margin-top:4px;font-size:12.5px;color:var(--head)">${today} / ${goal} phút</span><span style="display:block;margin-top:4px;font-size:10px;color:var(--muted)">${today >= goal ? 'Xong rồi, giỏi lắm' : 'Còn ' + (goal - today) + ' phút nữa'}</span></span></button>
    <div class="full" style="padding:14px 16px 12px;min-height:0">
      <span style="display:flex;align-items:baseline"><span class="k grow">Thời gian đọc tuần này</span><span class="serif" style="font-size:16px;color:var(--head)">${fmtMin(wsum)}</span></span>
      <span class="weekbars">${wk.map((x) => `<i class="${x.today ? 'today' : ''}" style="height:${x.m ? Math.max(6, (x.m / mx) * 80) : 4}px" title="${x.m} phút"></i>`).join('')}</span>
      <span class="weeklab">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((l, i) => `<span style="${wk[i].today ? 'color:var(--accent);font-weight:600' : ''}">${l}</span>`).join('')}</span></div>
    <button data-a="music" style="height:112px;background:#2f2627;color:#ece0da;box-shadow:none"><span style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#c9a8a6">${N.ic('music', 13)}Nhạc nền</span><span class="serif" style="margin-top:8px;font-size:13px;line-height:18px">${N.esc(mname || 'Chưa phát bài nào')}</span>
      <span style="margin-top:auto;display:flex;align-items:center;justify-content:space-between;font-size:10px;color:#a3918b">${N.esc(mname ? 'Playlist ' + (st.plCur || 'Đọc đêm') : (S.links.length + N.Music.tracks().length) + ' bài đã lưu')}<span style="width:28px;height:28px;border-radius:50%;background:#d9a0a0;display:grid;place-items:center;color:#2f2627">${N.ic(N.Music.isPlaying() ? 'pause' : 'play', 11)}</span></span></button>
    <button data-a="voice" style="height:112px"><span class="k">Giọng đọc</span><span class="serif" style="margin-top:8px;font-size:13px;line-height:18px;color:var(--head)">Lục Tổng đọc cho em nghe</span><span style="margin-top:auto;font-size:10px;color:var(--muted)">${vtxt}</span></button>
    <button data-a="notes" style="height:120px"><span class="k">Sổ tay</span><span style="margin-top:8px;display:flex;flex-direction:column;gap:5px;font-size:11px;color:var(--head)">
      <span class="row" style="gap:7px"><span style="width:10px;height:10px;border-radius:3px;background:#efc36f"></span>${hl} đoạn tô sáng</span><span class="row" style="gap:7px"><span style="width:10px;height:10px;border-radius:3px;background:#e39aa5"></span>${nt} ghi chú</span><span class="row" style="gap:7px"><span style="width:10px;height:10px;border-radius:3px;background:#c98585"></span>${mk} dấu trang</span></span></button>
    <button data-a="quote" style="position:relative;height:120px;padding:0;overflow:hidden;box-shadow:none">
      ${qbg ? `<img data-ref="${N.esc(qbg)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : `<img src="${heroUrl ? N.esc(heroUrl) : 'hero.jpg'}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`}
      <span style="position:absolute;inset:0;background:linear-gradient(rgba(40,25,25,.15),rgba(40,25,25,.6))"></span>
      <span style="position:absolute;left:12px;right:12px;bottom:12px;color:#fff;text-align:left"><span style="display:block;font-size:10px;opacity:.9">Thẻ trích dẫn</span><span class="quote" style="display:block;margin-top:3px;font-size:13.5px;line-height:17px">${qq ? '“' + N.esc(qq[0].replace(/^[“"]|[”"]$/g, '')) + '”' : '“Anh từng nói, sẽ không để em rời đi.”'}</span></span></button>
    <button data-a="sleep" style="height:104px"><span class="k" style="display:flex;align-items:center;gap:6px">${N.ic('moon', 13)}Hẹn giờ ngủ</span><span class="serif" style="margin-top:auto;font-size:20px;color:var(--head)">${sleepLeft ? sleepLeft + ' <span style="font-size:12px;color:var(--muted)">phút</span>' : '<span style="font-size:14px;color:var(--muted)">Chưa hẹn</span>'}</span></button>
    <button data-a="lib" style="height:104px"><span class="k">Kệ sách của em</span><span style="margin-top:auto;display:flex;flex-wrap:wrap;gap:5px;font-size:10px">${(st.shelves || []).slice(0, 5).map((s) => `<span data-shelf="${N.esc(s)}" style="padding:4px 9px;border-radius:10px;background:var(--chip)">${N.esc(s)}</span>`).join('')}</span></button>
    <div class="full" style="min-height:70px;flex-direction:row;align-items:center;gap:12px;padding:0 12px 0 16px"><span class="ico">${N.ic(N.inClaude ? 'cloud' : 'drop', 18)}</span>
      <span class="grow"><span class="ttl" style="font-size:12.5px">${N.inClaude ? 'Đồng bộ thư viện & ghi chú' : 'Sao lưu thư viện & ghi chú'}</span><span class="sub" style="font-size:10px">${N.inClaude ? (N.Store.mode === 'cloud' ? 'Tự lưu theo tài khoản Claude của em' : 'Đang lưu trên máy này') : lastBk ? 'Lần cuối: ' + lastBk.toLocaleDateString('vi-VN') + ' lúc ' + String(lastBk.getHours()).padStart(2, '0') + ':' + String(lastBk.getMinutes()).padStart(2, '0') : 'Chưa sao lưu lần nào'}</span></span>
      ${N.inClaude ? '' : '<button class="btn small" data-a="backup">Sao lưu</button><button class="btn ghost small" data-a="restore" style="padding:0 10px">Khôi phục</button>'}</div>
  </div>
  <div class="card lst" style="margin:12px 16px 0">
    <button data-a="layout"><span class="ico">Aa</span><span class="grow"><span class="ttl">Bố cục chữ</span><span class="sub">Font, căn lề, lề trang, màu chữ và màu thoại</span></span>${N.ic('next', 15)}</button>
    <button data-a="room"><span class="ico">${N.ic('heart', 18)}</span><span class="grow"><span class="ttl">Phòng của Lục Tổng</span><span class="sub">Đổi hình nền, xem bộ sưu tập biểu cảm, trò chuyện</span></span>${N.ic('next', 15)}</button>
  </div>
  <div style="height:24px"></div>`;
  root.onclick = async (e) => {
    const sh = e.target.closest('[data-shelf]'); if (sh) { N.go('lib', { shelf: sh.dataset.shelf }); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'music') N.openPage('music');
    else if (a === 'voice') N.openPage('voice');
    else if (a === 'notes') N.openPage('notes');
    else if (a === 'layout') N.openPage('layout');
    else if (a === 'lib' || a === 'me' || a === 'room') N.go(a);
    else if (a === 'goal') { const opts = [15, 30, 45, 60, 90]; st.goal = opts[(opts.indexOf(st.goal) + 1) % opts.length]; N.saveState(); N.toast('Mục tiêu mỗi ngày: ' + st.goal + ' phút'); N.go('tools', { keepScroll: true }); }
    else if (a === 'quote') { if (qq) { const h = qq[0]; const b = qq[1]; const x = b.hls.find((y) => y.text === h); N.Reader.openBook(b.id, x ? { ch: x.ch, p: x.p } : undefined); } else N.toast('Tô sáng một câu khi đọc, nó sẽ hiện ở đây.'); }
    else if (a === 'sleep') sleepSheet();
    else if (a === 'backup') { await N.backup(); }
    else if (a === 'restore') N.restore();
  };
};
const sleepSheet = () => {
  N.sheet(`<h2 style="font-size:17px;margin-bottom:6px">Hẹn giờ ngủ</h2><p class="muted" style="font-size:12.5px;margin:0 0 12px">Hết giờ, Lục Tổng sẽ gập sách, tắt nhạc và giọng đọc.</p>
    <div class="seg" id="slp">${[[0, 'Tắt'], [15, '15′'], [30, '30′'], [45, '45′'], [60, '60′']].map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div>`, (sh) => {
    sh.el.querySelector('#slp').onclick = (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return; const m = Number(b.dataset.v);
      N.setSleep(m); sh.close(); if (N.cur === 'tools') N.go('tools', { keepScroll: true });
    };
  });
};
N.setSleep = (m) => {
  clearTimeout(N._sleepT); N.sleepUntil = 0;
  if (!m) { N.toast('Đã tắt hẹn giờ.'); return; }
  N.sleepUntil = Date.now() + m * 60000;
  N._sleepT = setTimeout(() => {
    N.sleepUntil = 0; N.Voice.stop(); N.Music.pause(); N.YT.pause();
    if (N.Reader.open) { N.Reader.savePos(true); N.Reader.close(); }
    N.Luc.say('evening', { fallback: 'sleep' }) || N.Luc.say('love');
  }, m * 60000);
  N.toast(`Sau ${m} phút anh gập sách cho em.`);
};

/* ---------- Cá nhân = Người đồng hành (Da-Than) + cài đặt ---------- */
const MOODS = [['vui', 'Cười', 'Em đọc xong chương'], ['gian', 'Tức giận', 'Em thức quá khuya'], ['im', 'Lạnh lùng', 'Em lướt mà không đọc'], ['khoc', 'Khóc', 'Em xoá truyện'], ['doi', 'Làm nũng', 'Mấy ngày không mở sách']];
const swRow = (k, on, icon, title, sub) => `<button data-sw="${k}" role="switch" aria-checked="${!!on}"><span class="ico">${N.ic(icon, 17)}</span><span class="grow"><span class="ttl">${title}</span>${sub ? `<span class="sub">${sub}</span>` : ''}</span><span class="sw${on ? ' on' : ''}"></span></button>`;
const segH = (k, val, opts) => `<div class="seg" data-seg="${k}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(val) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
N.views.me = async (root) => {
  const S = N.S, st = S.settings;
  const K = N.keys();
  const quotes = ['“Anh không thích nhắc lại. Nhưng với em thì... có thể ngoại lệ.”', '“Em đọc bao lâu cũng được. Miễn là anh được ngồi cạnh.”', '“Đừng nhìn anh như thế. Đọc tiếp đi.”'];
  const sample = ['Em định đọc đến sáng mai đấy à?', 'Em thậm chí còn không nhìn anh lấy một lần.', 'Hoàn thành rồi? Làm tốt lắm. Vậy cuốn tiếp theo là gì?'];
  const engOpts = [['device', 'Giọng máy']].concat(N.Voice.tts ? [['claude', 'Giọng Claude']] : []).concat(N.inClaude ? [] : [['eleven', 'ElevenLabs']]);
  root.innerHTML = `
  <div class="prof">
  <header class="phead" style="padding-top:var(--safe-t)"><span style="width:44px"></span><h1>Người đồng hành</h1><span style="width:44px"></span></header>
  <section style="position:relative;height:268px;margin:0 16px">
    <div style="position:absolute;left:6px;top:40px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,255,255,0) 70%)"></div>
    <button data-a="tap" aria-label="Chạm vào Lục Tổng" style="position:absolute;left:4px;top:4px"><img id="meImg" src="im.webp" alt="Lục Tổng, chibi mặc vest đen" style="display:block;height:262px;width:auto;max-width:156px;object-fit:contain;object-position:bottom;transform-origin:50% 100%"></button>
    <div style="position:absolute;left:160px;top:18px;right:0">
      <div class="quote" style="font-size:13px;color:#8a6a68">tổng tài của riêng em</div>
      <h2 style="margin-top:2px;font-size:28px;letter-spacing:.3px">Lục Tổng</h2>
      <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;font-size:10px;color:var(--pillink)"><span class="ptag">Tổng tài</span><span class="ptag">Ít nói</span><span class="ptag">Để ý từng chút</span></div>
      <div class="quote" id="meLine" style="position:relative;margin-top:16px;padding:12px 14px;border-radius:4px 16px 16px 16px;background:var(--card2);box-shadow:0 6px 18px rgba(120,80,80,.1);font-size:15px;line-height:20px;color:var(--ink)">${N.esc(N.xh(N.rand(quotes)))}</div>
      <button data-a="hear" style="margin-top:10px;display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 12px 0 4px;border-radius:15px;background:rgba(255,255,255,.7);font-size:10.5px;color:#3b2b2b"><span style="width:22px;height:22px;border-radius:50%;background:#a25f61;display:grid;place-items:center;color:#fff">${N.ic('play', 9)}</span>Nghe giọng anh ấy${N.Voice.engine() === 'eleven' ? ' · ElevenLabs' : ''}</button>
    </div>
  </section>
  <section class="card" style="margin:8px 16px 0;padding:14px 16px 16px">
    <h3 style="font-size:13.5px">Tính cách</h3>
    <div style="margin-top:12px;display:flex;justify-content:space-between;font-size:11px"><span>Độ bá đạo</span><span style="color:var(--accent);font-weight:600" id="bossV">${st.boss}%</span></div>
    <div class="slider" style="margin-top:10px"><i id="bossI" style="width:${st.boss}%"></i><b id="bossB" style="left:${st.boss}%"></b><input type="range" min="0" max="100" step="5" value="${st.boss}" id="bossR" aria-label="Độ bá đạo"></div>
    <div style="margin-top:8px;display:flex;justify-content:space-between;font-size:9.5px;color:var(--muted)"><span>Dịu dàng</span><span>Lạnh lùng</span><span>Bá đạo</span></div>
    <div style="margin-top:14px;font-size:11px">Tần suất nhắc nhở</div>
    <div style="margin-top:8px">${segH('freq', st.freq, [[0.5, 'Ít thôi'], [1, 'Vừa phải'], [2, 'Lúc nào cũng nhắc']])}</div>
    <div style="margin-top:14px;font-size:11px">Cách xưng hô</div>
    <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">${[['anh-em', 'Anh – em'], ['anh-embe', 'Anh – em bé'], ['ta-nang', 'Ta – nàng'], ['toi-co', 'Tôi – cô']].map(([v, l]) => `<button class="chip${st.xh === v ? ' on' : ''}" data-xh="${v}" aria-pressed="${st.xh === v}">${l}</button>`).join('')}</div>
  </section>
  <section style="margin:18px 16px 0"><h3 style="margin:0 0 10px 4px;font-size:13.5px">Biểu cảm của Lục Tổng</h3>
    <div class="moodgrid">${MOODS.map(([k, n, s]) => `<div data-mood="${k}" role="button" tabindex="0"><img src="${k}.webp" alt=""><b>${n}</b><span>${s}</span></div>`).join('')}</div></section>
  <section class="card lst" style="margin:18px 16px 0;padding:6px 16px">
    <h3 style="margin:8px 0 4px;font-size:13.5px;min-height:0;border:0">Anh ấy sẽ nhắc em</h3>
    ${swRow('sleepOn', st.sleepOn !== false, 'moon', 'Đi ngủ', `Sau <input type="time" id="sleepAt" value="${N.esc(st.sleepAt)}" aria-label="Giờ đi ngủ" class="tinline">, cứ 20 phút nhắc một lần`)}
    ${swRow('rest', st.restMin > 0, 'eye', 'Nghỉ mắt', `Đọc liền ${st.restMin || 45} phút thì bắt em nhìn xa 20 giây`)}
    ${swRow('water', st.water, 'drop', 'Uống nước', 'Mỗi 2 tiếng khi đang đọc')}
    ${swRow('daily', st.daily, 'book', 'Đọc mỗi ngày', '21:00 nếu hôm đó em chưa mở sách')}
  </section>
  <section style="margin:18px 16px 0"><h3 style="margin:0 0 10px 4px;font-size:13.5px">Mấy câu anh ấy hay nói</h3>
    <div style="display:flex;flex-direction:column;gap:8px">${sample.map((t) => `<div class="says"><img src="avatar.webp" alt=""><div>${N.esc(N.xh(t))}</div></div>`).join('')}</div></section>
  </div>

  <div class="sec" style="margin-top:28px"><h2>Cài đặt</h2></div>
  <div class="card" style="margin:0 16px;padding:14px 16px">
    <span class="lab">Giao diện</span>${segH('appTheme', st.appTheme, [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo giờ']])}
    <p class="muted" style="font-size:11px;margin:6px 2px 0">Theo giờ: tự tối từ 19:00 đến 6:00. Màu tối là nâu than ấm, đỡ chói mắt.</p>
    <span class="lab" style="margin-top:14px">Mục tiêu đọc mỗi ngày</span>${segH('goal', st.goal, [[15, '15′'], [30, '30′'], [45, '45′'], [60, '60′'], [90, '90′']])}
    <span class="lab" style="margin-top:14px">Cỡ Lục Tổng ở góc màn hình</span>${segH('lucSize', st.lucSize, [[90, 'Nhỏ'], [112, 'Vừa'], [140, 'Lớn']])}
  </div>
  <div class="card lst" style="margin:10px 16px 0">
    ${swRow('companion', st.companion, 'user', 'Hiện Lục Tổng ở góc', 'Ngồi canh khi em đọc và lướt thư viện')}
    ${swRow('lucInReader', st.lucInReader !== false, 'book', 'Hiện Lục Tổng khi đọc truyện', 'Tắt nếu anh ấy làm em mất tập trung')}
    ${swRow('prank', st.prank, 'spark', 'Chế độ phá', 'Dán giấy nhớ khi khuya, giấu dấu trang, cho Bông nằm lên sách')}
    ${N.AI.s ? swRow('ai', st.ai, 'chat', 'Trả lời bằng AI', 'Trò chuyện thật và đọc cùng em') : ''}
    <button data-a="voice"><span class="ico">${N.ic('headphones', 17)}</span><span class="grow"><span class="ttl">Giọng đọc</span><span class="sub">${N.Voice.engine() === 'eleven' ? 'ElevenLabs · ' + N.esc(K.xi.voiceName || '') : engOpts.find((x) => x[0] === N.Voice.engine())?.[1] || 'Giọng máy'}</span></span>${N.ic('next', 15)}</button>
    <button data-a="music"><span class="ico">${N.ic('music', 17)}</span><span class="grow"><span class="ttl">Nhạc nền khi đọc</span><span class="sub">${N.Music.tracks().length} bài trên máy · ${S.links.length} link YouTube</span></span>${N.ic('next', 15)}</button>
    <button data-a="layout"><span class="ico" style="font-family:var(--serif);font-size:14px">Aa</span><span class="grow"><span class="ttl">Bố cục chữ</span><span class="sub">Font, lề trang, màu chữ và màu thoại</span></span>${N.ic('next', 15)}</button>
  </div>
  ${N.inClaude ? (N.AI.s ? '' : '<p class="muted pad" style="font-size:12px;margin-top:8px">Muốn Lục Tổng trò chuyện thật thì mở app trong Claude khi đã đăng nhập.</p>') : `<div class="sec"><h2>Lục Tổng trả lời bằng AI</h2></div>
  <div class="card" style="margin:0 16px;padding:14px 16px">
    ${segH('prov', K.ai.provider, [['anthropic', 'Claude'], ['openai', 'ChatGPT'], ['gemini', 'Gemini']])}
    <label class="lab" for="aiKey" style="margin-top:12px">API key ${N.AI_NAME[K.ai.provider]}</label>
    <div class="keybox"><input type="password" id="aiKey" autocomplete="off" placeholder="Dán API key vào đây" value="${N.esc(K.ai.key)}"><button class="iconbtn" data-eye="aiKey" aria-label="Hiện key" style="width:36px;height:36px">${N.ic('eye', 18)}</button></div>
    <label class="lab" for="aiModel" style="margin-top:10px">Mô hình (để trống là dùng mặc định)</label>
    <input type="text" id="aiModel" autocomplete="off" placeholder="${N.AI_DEF[K.ai.provider]}" value="${N.esc(K.ai.model)}">
    <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn small" data-a="aisave">Lưu key</button><button class="btn ghost small" data-a="aitest">Thử nói chuyện</button>${K.ai.key ? '<button class="btn ghost small" data-a="aidel">Xoá key</button>' : ''}</div>
    <p class="muted" id="aiInfo" style="font-size:11.5px;margin:10px 0 0">${K.ai.key ? 'Đã có key. ' : ''}Key chỉ lưu trên máy này và chỉ gửi tới ${N.AI_NAME[K.ai.provider]}. Mỗi lần anh ấy trả lời sẽ tính phí vào tài khoản đó.</p>
  </div>`}
  <div class="sec"><h2>Lưu trữ</h2></div>
  <div class="card" style="margin:0 16px;padding:14px 16px;font-size:13px">
    ${!N.inClaude ? `<b style="font-weight:500">Truyện và ghi chú lưu ngay trên máy này.</b><p class="muted" style="margin:4px 0 10px;font-size:12px">Thỉnh thoảng em sao lưu ra file. Đổi máy hay cài lại thì mở file đó bằng “Khôi phục”.</p><div class="row"><button class="btn small" data-a="backup">Sao lưu ra file</button><button class="btn ghost small" data-a="restore">Khôi phục</button></div>` : N.Store.mode === 'cloud' ? `<b style="font-weight:500">Đồng bộ theo tài khoản Claude của em.</b><p class="muted" style="margin:4px 0 0;font-size:12px">${N.Store.assets ? 'Truyện, dấu trang, ghi chú và cài đặt mở được trên mọi máy em đăng nhập.' : 'Cài đặt và tiến độ được đồng bộ; nội dung truyện lưu trên máy này.'}</p>` : `<b style="font-weight:500">Đang lưu trên trình duyệt của máy này.</b><p class="muted" style="margin:4px 0 0;font-size:12px">Mở app trong Claude khi đã đăng nhập để lưu theo tài khoản.</p>`}
  </div>
  <p class="muted" style="text-align:center;font-size:11.5px;margin:22px 0 10px">NOCTURNE · ${N.books.length} cuốn · ${S.stats.finished || 0} cuốn đã đọc xong</p>`;
  N.lucTargets = () => (N.cur === 'me' ? { img: N.$('#meImg'), line: N.$('#meLine'), wrap: N.$('#meLine') } : null);
  const br = N.$('#bossR');
  br.addEventListener('input', () => { st.boss = Number(br.value); N.$('#bossV').textContent = st.boss + '%'; N.$('#bossI').style.width = st.boss + '%'; N.$('#bossB').style.left = st.boss + '%'; });
  br.addEventListener('change', () => { N.saveState(); N.Luc.say(st.boss >= 70 ? 'jealous' : 'love', { fallback: 'random' }); });
  root.onchange = (e) => { if (e.target.id === 'sleepAt') { st.sleepAt = e.target.value || '23:30'; N.saveState(); } };
  root.onclick = (e) => {
    if (e.target.closest('#sleepAt')) { e.stopPropagation(); return; }
    const eye = e.target.closest('[data-eye]'); if (eye) { const i = N.$('#' + eye.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; return; }
    const md = e.target.closest('[data-mood]'); if (md) { const k = md.dataset.mood; N.Luc.say({ vui: 'finish', gian: 'sleep', im: 'reading', khoc: 'remove', doi: 'neglect' }[k], { img: k, fallback: 'love' }); return; }
    const xh = e.target.closest('[data-xh]'); if (xh) { st.xh = xh.dataset.xh; N.saveState(); N.go('me', { keepScroll: true }); setTimeout(() => N.Luc.say('love'), 200); return; }
    const s = e.target.closest('[data-sw]');
    if (s) {
      const k = s.dataset.sw;
      if (k === 'rest') st.restMin = st.restMin > 0 ? 0 : 45;
      else if (k === 'sleepOn') st.sleepOn = st.sleepOn === false;
      else if (k === 'lucInReader') st.lucInReader = st.lucInReader === false;
      else st[k] = !st[k];
      const on = k === 'rest' ? st.restMin > 0 : k === 'sleepOn' ? st.sleepOn !== false : k === 'lucInReader' ? st.lucInReader !== false : !!st[k];
      s.querySelector('.sw').classList.toggle('on', on); s.setAttribute('aria-checked', on);
      N.saveState(); if (k === 'companion') N.placeLuc(); return;
    }
    const sv = e.target.closest('.seg[data-seg] button');
    if (sv) {
      const k = sv.parentElement.dataset.seg; let v = sv.dataset.v; v = isNaN(Number(v)) ? v : Number(v);
      if (k === 'prov') { const kk = N.keys(); kk.ai.provider = v; kk.ai.model = ''; N.setKeys(kk); N.AI.useKeys(); N.go('me', { keepScroll: true }); return; }
      st[k] = v;
      N.$$('button', sv.parentElement).forEach((x) => x.classList.toggle('on', x === sv));
      if (k === 'appTheme') { N.applyTheme(); N.go('me', { keepScroll: true }); }
      if (k === 'lucSize') N.placeLuc();
      N.saveState(); return;
    }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'tap') N.Luc.tap('room');
    if (a === 'hear') { N.Voice.sayLuc(N.$('#meLine').textContent.replace(/[“”]/g, '')).catch(() => N.toast('Máy này chưa đọc được tiếng Việt.')); }
    if (a === 'voice' || a === 'music' || a === 'layout') N.openPage(a);
    if (a === 'aisave' || a === 'aidel') {
      const kk = N.keys();
      if (a === 'aidel') { kk.ai.key = ''; } else { kk.ai.key = N.$('#aiKey').value.trim(); kk.ai.model = N.$('#aiModel').value.trim(); }
      N.setKeys(kk); N.AI.useKeys(); if (N.AI.s && !st.ai) { st.ai = true; N.saveState(); }
      N.toast(a === 'aidel' ? 'Đã xoá key.' : kk.ai.key ? 'Đã lưu key. Lục Tổng trả lời được rồi.' : 'Chưa có key.');
      N.go('me', { keepScroll: true }); return;
    }
    if (a === 'aitest') {
      const kk = N.keys(); const key = N.$('#aiKey').value.trim(); if (!key) { N.toast('Dán API key trước đã.'); return; }
      kk.ai.key = key; kk.ai.model = N.$('#aiModel').value.trim(); N.setKeys(kk); N.AI.useKeys();
      const info = N.$('#aiInfo'); info.textContent = 'Đang gọi thử…';
      N.callLLM(N.AI.persona() + '\n\nEm vừa mở app. Chào em một câu ngắn theo đúng tính cách.', 200)
        .then((t) => { info.textContent = 'Kết nối được rồi.'; N.Luc.show(t.trim().slice(0, 200) || 'Anh đây.', 'vui', { ms: 9000, raw: true }); })
        .catch((err) => { info.textContent = err.code === 'bad_key' ? 'API key chưa đúng.' : err.code === 'bad_model' ? 'Tên mô hình chưa đúng, em để trống thử xem.' : err.code === 'rate_limited' ? 'Dịch vụ đang giới hạn, lát thử lại nhé.' : 'Chưa gọi được: ' + (err.message || '').slice(0, 120); });
      return;
    }
    if (a === 'backup') N.backup();
    if (a === 'restore') N.restore();
  };
};

/* ---------- Giọng đọc (Giong-Doc) ---------- */
const VDESC = (v) => [v.gender === 'male' ? 'Nam' : v.gender === 'female' ? 'Nữ' : '', v.desc].filter(Boolean).join(' · ') || 'Giọng trong tài khoản';
N.pages.voice = async (root, arg, close, pageEl) => {
  const st = N.S.settings; let prevAudio = null;
  pageEl._onclose = () => { try { prevAudio && prevAudio.pause(); } catch {} clearInterval(pageEl._t); };
  const draw = () => {
    const K = N.keys(); const xi = K.xi; const eng = st.voice.engine;
    const isXi = eng === 'eleven' && !N.inClaude;
    const vname = (id) => (xi.voices || []).find((v) => v.id === id)?.name || (id ? 'Giọng em thêm' : 'Chưa chọn');
    const devVoices = N.Voice.viVoices();
    const opts = N.inClaude ? [['device', 'Giọng có sẵn trên máy']].concat(N.Voice.tts ? [['claude', 'Giọng Claude']] : []) : [['device', 'Giọng có sẵn trên máy'], ['eleven', 'ElevenLabs']];
    const rate = st.voice.rate || 1;
    root.innerHTML = phead('Giọng đọc') + `
    <div class="seg" data-seg="engine" style="margin:6px 16px 0;height:40px;border-radius:12px">${opts.map(([v, l]) => `<button data-v="${v}" class="${eng === v || (v === 'device' && !opts.some((o) => o[0] === eng)) ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${isXi ? `
    <section class="card" style="margin:14px 16px 0;padding:16px">
      <div class="row"><span style="width:34px;height:34px;border-radius:10px;background:#2f2627;display:grid;place-items:center;color:#fff;flex:none">${N.ic('mic', 18)}</span>
        <div class="grow"><div class="serif" style="font-size:13.5px;font-weight:500;color:var(--head)">Kết nối ElevenLabs</div><div style="margin-top:2px;font-size:10.5px;color:var(--muted)">Giọng tự nhiên hơn giọng có sẵn trên máy</div></div>
        ${xi.key && (xi.voices || []).length ? '<span class="okpill"><i></i>Đã kết nối</span>' : '<span class="okpill off"><i></i>Chưa kết nối</span>'}</div>
      <label for="xiKey" class="lab" style="margin-top:14px">API key</label>
      <div class="keybox"><input id="xiKey" type="password" autocomplete="off" placeholder="sk_..." value="${N.esc(xi.key)}"><button class="iconbtn" data-eye aria-label="Hiện key" style="width:36px;height:36px">${N.ic('eye', 18)}</button><button class="btn small" data-a="xisave" style="min-height:34px">Lưu</button></div>
      <div id="xiQuota">${xi.quota ? `<div style="margin-top:12px;display:flex;justify-content:space-between;font-size:10.5px"><span>Ký tự còn lại tháng này</span><b style="font-weight:600">${(xi.quota[1] - xi.quota[0]).toLocaleString('vi-VN')} / ${xi.quota[1].toLocaleString('vi-VN')}</b></div><div class="bar" style="margin-top:6px;height:4px"><i style="width:${Math.round((1 - xi.quota[0] / xi.quota[1]) * 1000) / 10}%;background:#c98a8b"></i></div>` : ''}</div>
      <p class="muted" id="xiInfo" style="margin:10px 0 0;font-size:10.5px;display:flex;justify-content:space-between;gap:8px"><span>Key chỉ lưu trên máy của em</span><a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener">Lấy API key ở đâu?</a></p>
    </section>
    <h2 style="margin:20px 20px 8px;font-size:14px">Giọng trong tài khoản của em</h2>
    <div class="card" role="radiogroup" aria-label="Chọn giọng" style="margin:0 16px;overflow:hidden">
      ${(xi.voices || []).map((v) => `<div class="vrow${v.id === xi.voice ? ' on' : ''}"><button class="vplay" data-prev="${N.esc(v.id)}" aria-label="Nghe thử ${N.esc(v.name)}">${N.ic('play', 13)}</button><button class="grow" data-pick="${N.esc(v.id)}" style="text-align:left"><span class="ttl" style="font-size:12.5px;font-weight:500">${N.esc(v.name)}</span><span class="sub" style="font-size:10px">${N.esc(VDESC(v))}</span></button><span role="radio" aria-checked="${v.id === xi.voice}" class="radio${v.id === xi.voice ? ' on' : ''}" data-pick="${N.esc(v.id)}"></span></div>`).join('') || '<p class="muted" style="padding:14px;margin:0;font-size:12px">Lưu API key để tải danh sách giọng.</p>'}
      <form class="row" id="vidF" style="padding:0 14px;height:50px;gap:10px"><span class="muted">${N.ic('plus', 16)}</span><input id="vid" placeholder="Dán Voice ID để thêm giọng khác" aria-label="Voice ID" style="border:0;background:transparent;min-height:40px;padding:0;font-size:13px"></form>
    </div>
    <h2 style="margin:20px 20px 4px;font-size:14px">Phân vai khi đọc</h2>
    <div class="muted" style="margin:0 20px 8px;font-size:10.5px">Mỗi kiểu câu một giọng, nghe như truyện audio</div>
    <div class="card lst" style="margin:0 16px;padding:2px 14px">
      <button data-role="voice" style="min-height:44px"><span class="grow" style="font-size:12.5px">Dẫn truyện</span><span class="muted" style="font-size:12px">${N.esc(vname(xi.voice))}</span>${N.ic('next', 14)}</button>
      <button data-role="dvoice" style="min-height:44px"><span class="grow" style="font-size:12.5px">Lời thoại nhân vật</span><span class="muted" style="font-size:12px">${xi.dvoice ? N.esc(vname(xi.dvoice)) : 'Như dẫn truyện'}</span>${N.ic('next', 14)}</button>
      <button data-role="lvoice" style="min-height:44px"><span class="grow" style="font-size:12.5px">Lục Tổng nhắc nhở</span><span class="muted" style="font-size:12px">${xi.lvoice ? N.esc(vname(xi.lvoice)) : 'Không đọc to'}</span>${N.ic('next', 14)}</button>
    </div>` : `
    <section class="card" style="margin:14px 16px 0;padding:14px 16px">
      ${eng === 'claude' && N.Voice.tts ? `<span class="lab">Chất giọng</span>${segH('cv', st.voice.cv, [['buttery', 'Ấm'], ['rounded', 'Tròn'], ['airy', 'Nhẹ'], ['glassy', 'Trong']])}` : `<label class="lab" for="vSel">Giọng trên máy</label>
      <select id="vSel">${devVoices.length ? devVoices.map((v) => `<option value="${N.esc(v.name)}" ${v.name === st.voice.name ? 'selected' : ''}>${N.esc(v.name)} (${N.esc(v.lang)})</option>`).join('') : '<option value="">Giọng mặc định của máy</option>'}</select>
      <p class="muted" style="font-size:11px;margin:8px 0 0">${N.inClaude ? 'ElevenLabs cần bản web riêng (GitHub), vì trang trong Claude không gọi ra máy chủ ngoài được.' : 'Muốn giọng tự nhiên hơn thì chọn ElevenLabs ở trên và dán API key.'}</p>`}
    </section>`}
    <section class="card" style="margin:14px 16px 0;padding:14px 16px 16px;font-size:11.5px">
      <div style="display:flex;justify-content:space-between"><span>Tốc độ</span><b style="color:var(--accent)" id="rateV">${rate.toFixed(1).replace('.', ',')}×</b></div>
      <div class="slider" style="margin:10px 0 16px"><i style="width:${((rate - 0.6) / 1.4) * 100}%"></i><b style="left:${((rate - 0.6) / 1.4) * 100}%"></b><input type="range" min="0.6" max="2" step="0.1" value="${rate}" data-sl="rate" aria-label="Tốc độ"></div>
      ${isXi ? `<div style="display:flex;justify-content:space-between"><span>Độ ổn định giọng</span><b style="color:var(--accent)">${Math.round((xi.stab ?? 0.5) * 100)}%</b></div>
      <div class="slider" style="margin:10px 0 16px"><i style="width:${(xi.stab ?? 0.5) * 100}%"></i><b style="left:${(xi.stab ?? 0.5) * 100}%"></b><input type="range" min="0" max="1" step="0.05" value="${xi.stab ?? 0.5}" data-sl="stab" aria-label="Độ ổn định giọng"></div>
      <div style="display:flex;justify-content:space-between"><span>Cảm xúc</span><b style="color:var(--accent)">${Math.round((xi.style ?? 0.2) * 100)}%</b></div>
      <div class="slider" style="margin:10px 0 4px"><i style="width:${(xi.style ?? 0.2) * 100}%"></i><b style="left:${(xi.style ?? 0.2) * 100}%"></b><input type="range" min="0" max="1" step="0.05" value="${xi.style ?? 0.2}" data-sl="style" aria-label="Cảm xúc"></div>
      <span class="lab" style="margin-top:12px">Mô hình</span>${segH('xmodel', xi.model || 'eleven_multilingual_v2', [['eleven_multilingual_v2', 'Hay nhất'], ['eleven_flash_v2_5', 'Nhanh, rẻ hơn']])}` : ''}
    </section>
    <button class="btn ghost" data-a="test" style="margin:14px 16px 0;width:calc(100% - 32px)">${N.ic('headphones', 16)}Nghe thử một đoạn</button>
    <div style="height:110px"></div>
    <div class="vmini${N.Voice.on ? '' : ' hide'}" id="vmini">
      <img src="doc_cung.webp" alt="" style="width:46px;height:46px;border-radius:12px;object-fit:cover;background:#4a3a3b">
      <div class="grow"><div class="serif" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.Reader.open ? 'Chương ' + (N.Reader.ch + 1) + ' · ' + N.esc(N.Reader.data.chapters[N.Reader.ch].t) : 'Đang đọc'}</div>
        <div class="wave">${[5, 10, 14, 8, 12, 6, 11, 14, 7, 10, 13, 6, 9, 12, 5, 10, 7].map((h, i) => `<i style="height:${h}px;background:${i < 9 ? '#d9a0a0' : '#5b4a4b'}"></i>`).join('')}<span>Lục Tổng đang đọc</span></div></div>
      <button data-a="vtimer" class="vtm">Hẹn giờ</button>
      <button data-a="vtoggle" aria-label="Tạm dừng" class="vpp">${N.ic(N.Voice.paused ? 'play' : 'pause', 18)}</button>
    </div>`;
  };
  draw();
  root.onchange = (e) => { if (e.target.id === 'vSel') { st.voice.name = e.target.value; N.saveState(); } };
  root.oninput = (e) => {
    const sl = e.target.dataset.sl; if (!sl) return;
    const v = Number(e.target.value); const wrap = e.target.parentElement; const pct = sl === 'rate' ? ((v - 0.6) / 1.4) * 100 : v * 100;
    wrap.querySelector('i').style.width = pct + '%'; wrap.querySelector('b').style.left = pct + '%';
    const lab = wrap.previousElementSibling.querySelector('b'); if (lab) lab.textContent = sl === 'rate' ? v.toFixed(1).replace('.', ',') + '×' : Math.round(v * 100) + '%';
    if (sl === 'rate') { st.voice.rate = v; N.saveState(); } else { const k = N.keys(); k.xi[sl] = v; N.setKeys(k); N.Voice.xiCache.clear(); }
  };
  root.onsubmit = (e) => {
    if (e.target.id !== 'vidF') return; e.preventDefault();
    const id = N.$('#vid', root).value.trim(); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) { N.toast('Voice ID chưa đúng.'); return; }
    const k = N.keys(); k.xi.voices = k.xi.voices || []; if (!k.xi.voices.some((v) => v.id === id)) k.xi.voices.push({ id, name: 'Giọng em thêm', desc: id.slice(0, 8) + '…' });
    k.xi.voice = id; k.xi.voiceName = 'Giọng em thêm'; N.setKeys(k); N.Voice.xiCache.clear(); draw();
  };
  root.onclick = async (e) => {
    const eye = e.target.closest('[data-eye]'); if (eye) { const i = N.$('#xiKey', root); i.type = i.type === 'password' ? 'text' : 'password'; return; }
    const sv = e.target.closest('.seg[data-seg] button');
    if (sv) {
      const k = sv.parentElement.dataset.seg; const v = sv.dataset.v;
      if (k === 'engine') { st.voice.engine = v; N.saveState(); draw(); if (v === 'eleven' && N.keys().xi.key) N.xiLoad(N.keys().xi.key, true).then(draw); return; }
      if (k === 'cv') { st.voice.cv = v; N.saveState(); draw(); return; }
      if (k === 'xmodel') { const kk = N.keys(); kk.xi.model = v; N.setKeys(kk); N.Voice.xiCache.clear(); draw(); return; }
    }
    const pv = e.target.closest('[data-prev]');
    if (pv) {
      const v = (N.keys().xi.voices || []).find((x) => x.id === pv.dataset.prev);
      try { prevAudio && prevAudio.pause(); } catch {}
      if (v && v.prev) { prevAudio = new Audio(v.prev); prevAudio.play().catch(() => N.toast('Chưa phát được bản nghe thử.')); }
      else { const k = N.keys(); const was = N.Voice.on; N.Voice.on = true; N.Voice.xiFetch('Em bé, khuya rồi. Gập sách lại, đi ngủ với anh.', pv.dataset.prev).then((u) => { prevAudio = new Audio(u); return prevAudio.play(); }).catch((err) => N.toast(err.code === 'bad_key' ? 'API key chưa đúng.' : 'Chưa nghe thử được.')).finally(() => { N.Voice.on = was; }); void k; }
      return;
    }
    const pk = e.target.closest('[data-pick]');
    if (pk) { const k = N.keys(); k.xi.voice = pk.dataset.pick; k.xi.voiceName = (k.xi.voices || []).find((x) => x.id === k.xi.voice)?.name || ''; N.setKeys(k); N.Voice.xiCache.clear(); draw(); return; }
    const role = e.target.closest('[data-role]');
    if (role) {
      const r = role.dataset.role; const k = N.keys();
      const first = r === 'dvoice' ? 'Như dẫn truyện' : r === 'lvoice' ? 'Không đọc to' : '';
      N.sheet(`<h2 style="font-size:17px;margin-bottom:8px">${r === 'voice' ? 'Dẫn truyện' : r === 'dvoice' ? 'Lời thoại nhân vật' : 'Lục Tổng nhắc nhở'}</h2><div class="lst" style="padding:0">${first ? `<button data-v=""><span class="grow">${first}</span>${!k.xi[r] ? N.ic('check', 16) : ''}</button>` : ''}${(k.xi.voices || []).map((v) => `<button data-v="${N.esc(v.id)}"><span class="grow"><span class="ttl">${N.esc(v.name)}</span><span class="sub">${N.esc(VDESC(v))}</span></span>${k.xi[r] === v.id ? N.ic('check', 16) : ''}</button>`).join('')}</div>`, (sh) => {
        sh.el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v]'); if (!b) return; const kk = N.keys(); kk.xi[r] = b.dataset.v; if (r === 'voice') kk.xi.voiceName = (kk.xi.voices || []).find((x) => x.id === b.dataset.v)?.name || ''; N.setKeys(kk); N.Voice.xiCache.clear(); sh.close(); draw(); });
      });
      return;
    }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'xisave') { const key = N.$('#xiKey', root).value.trim(); const kk = N.keys(); kk.xi.key = key; N.setKeys(kk); N.Voice.xiCache.clear(); if (key) { await N.xiLoad(key); draw(); } else { N.toast('Đã xoá key ElevenLabs.'); draw(); } }
    if (a === 'test') { const was = N.Voice.on; N.Voice.on = true; N.Voice.say(N.xh('Mưa bắt đầu rơi đúng lúc cô bước ra khỏi nhà thờ. “Lên xe đi.” Anh đứng dưới hiên, chiếc ô đen nghiêng hẳn về phía cô.')).catch((err) => N.toast(err.code === 'bad_key' ? 'API key chưa đúng.' : err.code === 'quota' ? 'Tài khoản hết ký tự rồi.' : 'Chưa đọc được.')).finally(() => { N.Voice.on = was; }); }
    if (a === 'vtoggle') { N.Voice.toggle(); draw(); }
    if (a === 'vtimer') { const opts = [0, 15, 30, 60]; const i = (opts.indexOf(pageEl._tm || 0) + 1) % opts.length; pageEl._tm = opts[i]; N.Voice.setTimer(opts[i]); e.target.textContent = opts[i] ? 'Tắt sau ' + opts[i] + '′' : 'Hẹn giờ'; }
  };
  if (!N.inClaude && st.voice.engine === 'eleven' && N.keys().xi.key) N.xiLoad(N.keys().xi.key, true).then(() => { if (pageEl.isConnected) draw(); });
};

/* ---------- ElevenLabs: tải danh sách giọng ---------- */
N.xiLoad = async (key, quiet) => {
  const info = N.$('#xiInfo'); if (info && !quiet) info.textContent = 'Đang kết nối ElevenLabs…';
  try {
    const h = { 'xi-api-key': key };
    const [rv, rs] = await Promise.all([fetch('https://api.elevenlabs.io/v1/voices', { headers: h }), fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: h }).catch(() => null)]);
    if (!rv.ok) throw new Error(rv.status === 401 ? 'API key chưa đúng.' : 'Lỗi ' + rv.status);
    const vj = await rv.json();
    const k = N.keys();
    const custom = (k.xi.voices || []).filter((v) => v.name === 'Giọng em thêm');
    const voices = (vj.voices || []).map((v) => ({ id: v.voice_id, name: v.name, gender: v.labels && v.labels.gender, desc: [v.labels && v.labels.description, v.labels && v.labels.accent, v.labels && v.labels.use_case].filter(Boolean).join(', '), prev: v.preview_url || '' }));
    custom.forEach((c) => { if (!voices.some((v) => v.id === c.id)) voices.push(c); });
    k.xi.voices = voices;
    if (!k.xi.voice && voices[0]) { k.xi.voice = voices[0].id; k.xi.voiceName = voices[0].name; }
    if (rs && rs.ok) { const sj = await rs.json(); if (sj.character_limit) k.xi.quota = [sj.character_count, sj.character_limit]; }
    N.setKeys(k);
    if (!quiet) { N.S.settings.voice.engine = 'eleven'; N.saveState(); N.toast(`Đã kết nối · ${voices.length} giọng`); }
    return true;
  } catch (e) { const i2 = N.$('#xiInfo'); if (i2) i2.textContent = 'Chưa kết nối được: ' + (e.message || 'em kiểm tra mạng nhé'); if (!quiet) N.toast('Chưa kết nối được ElevenLabs.'); return false; }
};

/* ---------- Bố cục chữ (Bo-Cuc) ---------- */
const pvTex = (pc, tile) => { const L = [tile && pc.lines ? `repeating-linear-gradient(to bottom, transparent 0 9px, ${pc.lines} 9px 10px)` : null, pc.img, pc.extra, pc.tint].filter((x) => x && x !== 'none'); if (!L.length) return ''; return `background-image:${L.join(', ')};background-size:${[pc.size || 'auto', pc.extra ? 'auto' : null, pc.tint ? 'auto' : null].filter(Boolean).join(', ')};background-position:${pc.pos || '0 0'};background-blend-mode:${pc.blend || 'normal'}`.replace(/"/g, "'"); };
const inkStyle = (type, T, ink, dl) => Object.entries(N.inkVars(type, !!T.dark, ink, dl, T.page)).map(([k, v]) => `${k}:${v}`).join(';').replace(/"/g, "'");
const PFONTS = [['lit', 'Literata', 'Literata,serif'], ['ebg', 'EB Garamond', "'EB Garamond',serif"], ['cri', 'Crimson Pro', "'Crimson Pro',serif"], ['spe', 'Spectral', 'Spectral,serif'], ['lora', 'Lora', 'Lora,serif'], ['noto', 'Noto Serif', "'Noto Serif',serif"]];
N.pages.layout = async (root, arg, close, pageEl) => {
  const r = N.S.settings.r;
  pageEl._onclose = () => { if (N.Reader.open) N.Reader.applyStyle(); };
  N.loadFontPreviews(); N.loadUserFonts().then(() => { if (pageEl.isConnected) draw(); });
  const GROUPS = [
    ['align', 'Căn lề', [['left', 'Trái'], ['justify', 'Đều hai bên']]],
    ['indent', 'Thụt đầu dòng', [[0, 'Không'], [1, '1 chữ'], [2, '2 chữ']]],
    ['para', 'Cách đoạn', [[0, 'Liền'], [1, 'Vừa'], [2, 'Thoáng']]],
    ['margin', 'Lề trang', [[18, 'Hẹp'], [30, 'Vừa'], [42, 'Rộng']]],
    ['lh', 'Giãn dòng', [[1.45, 'Gọn'], [1.6, 'Vừa'], [1.85, 'Thoáng']]]
  ];
  const draw = () => {
    const T = N.readerTheme(); const mode = T.dark ? 'dark' : 'light'; const cc = (r.colors && r.colors[mode]) || {};
    const ink = cc.ink || T.ink, dl = r.dlg === false ? ink : cc.dlg || T.dlg;
    const rv = N.Reader.vars();
    root.innerHTML = phead('Bố cục chữ') + `
    <div class="rpvwrap"><article class="rpage${rv.ke ? ' ke' : ''}" style="${Object.entries(rv.v).map(([k, x]) => `${k}:${x}`).join(';').replace(/"/g, "'")}">
      <div class="pgtitle">Xem trước · giống hệt trang đọc</div>
      <header class="chh"><small>CHƯƠNG 12</small><h2>Mưa cuối hạ</h2><i></i></header>
      <p>Mưa bắt đầu rơi đúng lúc cô bước ra khỏi nhà thờ. Gấu váy cưới ướt sũng, nặng trĩu như chính chữ ký cô vừa đặt xuống sáng nay.</p>
      <p><span class="dlg">“Lên xe đi.”</span> Anh đứng dưới hiên, chiếc ô đen nghiêng hẳn về phía cô, còn vai áo vest của anh thì đã thấm nước từ lúc nào chẳng hay.</p>
      <p>Cô không nhúc nhích. Ba năm trước, cũng dưới một cơn mưa như thế, anh từng nói sẽ không bao giờ để cô phải đứng một mình. Giờ anh đứng ngay đây, cách cô hai bước chân.</p>
    </article></div>
    <section class="card" style="margin:16px 16px 0;padding:4px 16px 14px">
      <div class="segrow"><span>Cỡ chữ</span><div class="fsz"><button data-sz="-1" aria-label="Giảm cỡ chữ" ${r.size <= 12 ? 'disabled' : ''}><small>A</small>−</button><b>${r.size}</b><button data-sz="1" aria-label="Tăng cỡ chữ" ${r.size >= 32 ? 'disabled' : ''}>A+</button></div></div>
      ${GROUPS.map(([k, l, o]) => `<div class="segrow"><span>${l}</span>${segH(k, r[k], o)}</div>`).join('')}</section>
    <section class="card lst" style="margin:12px 16px 0;padding:2px 16px">
      <button data-t="even" role="switch" aria-checked="${r.even !== false}" style="min-height:58px"><span class="grow"><span class="ttl" style="font-size:12.5px">Giữ khoảng cách chữ đều</span><span class="sub" style="font-size:10px">Ngắt dòng thông minh, không để chữ giãn lỗ chỗ khi căn đều</span></span><span class="sw${r.even !== false ? ' on' : ''}"></span></button>
      <button data-t="luc" role="switch" aria-checked="${N.S.settings.lucInReader !== false}" style="min-height:58px"><span class="grow"><span class="ttl" style="font-size:12.5px">Hiện Lục Tổng khi đọc</span><span class="sub" style="font-size:10px">Tắt đi thì anh ấy không hiện, không nhắc trong lúc em đọc (trừ nhắc đi ngủ)</span></span><span class="sw${N.S.settings.lucInReader !== false ? ' on' : ''}"></span></button>
    </section>
    <h2 style="margin:18px 20px 0;font-size:14px">Font chữ</h2>
    ${N.FONTGROUPS.map(([g, list]) => `<div class="fghead">${g.toUpperCase()}</div><div class="fgrid">${list.map(([id, n, css]) => `<button data-f="${id}" class="${r.font === id ? 'on' : ''}" aria-pressed="${r.font === id}"><b style="font-family:${css.replace(/"/g, "'")}">Aa</b><span style="font-family:${css.replace(/"/g, "'")}">${n}</span></button>`).join('')}</div>`).join('')}
    <div class="fghead">FONT CỦA EM</div>
    <div class="fgrid">${N.userFonts().map((u) => `<button data-f="${u.id}" class="${r.font === u.id ? 'on' : ''}" aria-pressed="${r.font === u.id}"><b style="font-family:'NoctU_${u.id}',serif">Aa</b><span style="font-family:'NoctU_${u.id}',serif">${N.esc(u.name)}</span><span class="fx" data-fdel="${u.id}" role="button" aria-label="Xoá font ${N.esc(u.name)}">${N.ic('x', 12)}</span></button>`).join('')}<button class="add" data-a="addfont">${N.ic('plus', 22)}<span style="font-family:var(--ui);font-size:11px;color:var(--muted)">Thêm font từ máy</span></button></div>
    <p class="muted pad" style="font-size:11px;margin:8px 4px 0">Nhận file .ttf, .otf, .woff, .woff2. Nhớ chọn font có dấu tiếng Việt để chữ không bị lỗi.</p>
    <h2 style="margin:18px 20px 8px;font-size:14px">Nền trang</h2>
    <div class="row pad" style="gap:8px;flex-wrap:wrap">${N.READER_THEMES.map(([k, n, bg]) => `<button data-th="${k}" class="chip${r.theme === k ? ' on' : ''}"><span style="width:14px;height:14px;border-radius:50%;background:${bg};border:1px solid var(--line)"></span>${n}</button>`).join('')}
      <label class="chip${r.theme === 'custom' ? ' on' : ''}" style="position:relative;cursor:pointer"><span style="width:14px;height:14px;border-radius:50%;background:${r.custom || 'conic-gradient(#e9a0a0,#e9d6a0,#a0e9b4,#a0c8e9,#c4a0e9,#e9a0a0)'};border:1px solid var(--line)"></span>Màu tự chọn<input type="color" id="pgColor" value="${N.esc(r.custom || '#f3e9e2')}" aria-label="Chọn màu nền trang" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;min-height:0;padding:0;border:0"></label></div>
    ${r.theme === 'custom' ? `<div class="row pad" style="gap:8px;flex-wrap:wrap;margin-top:10px">${['#fbf3ea', '#f6e3e3', '#efe6d2', '#e3ecdf', '#e2e8f0', '#ece3f1', '#2a2426', '#1f2633', '#22302a'].map((c) => `<button class="swatch${r.custom === c ? ' on' : ''}" data-cu="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div>` : ''}
    <h2 style="margin:18px 20px 8px;font-size:14px">Loại giấy <span class="newtag">mới</span></h2>
    <div class="papergrid">${N.PAPERS.map(([k, n]) => `<button data-pp="${k}" class="${N.Reader.paperType() === k ? 'on' : ''}" aria-pressed="${N.Reader.paperType() === k}"><span class="sw2 inkfx" style="${inkStyle(k, T, ink, dl)};color:var(--rtext);background-color:${T.page};${pvTex(N.paperCss(k, !!T.dark), true)}">Aa</span>${n}</button>`).join('')}</div>
    <h2 style="margin:18px 20px 8px;font-size:14px">Màu chữ</h2>
    <div class="card" style="margin:0 16px;padding:12px 16px">
      <span class="lab">Lời dẫn truyện (${T.dark ? 'nền tối' : 'nền sáng'})</span><div class="row" style="gap:8px;flex-wrap:wrap" data-col="ink"><button class="chip${!cc.ink ? ' on' : ''}" data-c="">Mặc định</button>${N.PAL[mode].ink.map(([c, n]) => `<button class="swatch${cc.ink === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="${n}" title="${n}"></button>`).join('')}</div>
      <span class="lab" style="margin-top:12px">Lời thoại trong “…”</span><div class="row" style="gap:8px;flex-wrap:wrap" data-col="dlg"><button class="chip${!cc.dlg && r.dlg !== false ? ' on' : ''}" data-c="">Mặc định</button>${N.PAL[mode].dlg.map(([c, n]) => `<button class="swatch${cc.dlg === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="${n}" title="${n}"></button>`).join('')}<button class="chip${r.dlg === false ? ' on' : ''}" data-c="off">Cùng màu chữ</button></div>
      <p class="muted" style="font-size:11px;margin:10px 0 0">Nền sáng và nền tối nhớ màu riêng. Đổi nền trang để chỉnh màu cho nền kia.</p>
    </div>
    <div style="height:30px"></div>`;
  };
  draw();
  root.oninput = (e) => { if (e.target.id !== 'pgColor') return; r.theme = 'custom'; r.custom = e.target.value; if (N.Reader.open) N.Reader.applyStyle(); const pv = root.querySelector('.rpage'); if (pv) pv.style.setProperty('--rpage', e.target.value); };
  root.onchange = (e) => { if (e.target.id !== 'pgColor') return; N.saveState(); draw(); };
  root.onclick = (e) => {
    const sv = e.target.closest('.seg[data-seg] button');
    if (sv) { const k = sv.parentElement.dataset.seg; let v = sv.dataset.v; v = isNaN(Number(v)) ? v : Number(v); r[k] = v; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const t = e.target.closest('[data-t]');
    if (t) { const k = t.dataset.t; if (k === 'luc') { N.S.settings.lucInReader = N.S.settings.lucInReader === false; N.placeLuc(); } else r[k] = k === 'even' ? r.even === false : !r[k]; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const pp = e.target.closest('[data-pp]'); if (pp) { r.paperType = pp.dataset.pp; r.paper = pp.dataset.pp !== 'none'; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const cu = e.target.closest('[data-cu]'); if (cu) { r.theme = 'custom'; r.custom = cu.dataset.cu; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const sz = e.target.closest('[data-sz]'); if (sz) { r.size = N.clamp(Math.round(r.size + Number(sz.dataset.sz)), 12, 32); N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const fd = e.target.closest('[data-fdel]');
    if (fd) { e.stopPropagation(); const u = N.userFonts().find((x) => x.id === fd.dataset.fdel); N.modal({ title: 'Xoá font “' + (u ? u.name : '') + '”?', text: 'Font sẽ bị xoá khỏi máy. Truyện vẫn còn nguyên.', ok: 'Xoá', cancel: 'Giữ lại' }).then((ok) => { if (!ok) return; N.removeUserFont(fd.dataset.fdel); draw(); if (N.Reader.open) N.Reader.applyStyle(); }); return; }
    if (e.target.closest('[data-a="addfont"]')) { N.addUserFont().then((u) => { if (!u) return; r.font = u.id; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); N.toast('Đã thêm font “' + u.name + '”.'); }); return; }
    const f = e.target.closest('[data-f]'); if (f) { r.font = f.dataset.f; N.loadFont(r.font); N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const th = e.target.closest('[data-th]'); if (th) { r.theme = th.dataset.th; N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle(); return; }
    const c = e.target.closest('[data-c]');
    if (c) {
      const k = c.closest('[data-col]').dataset.col; const mode = N.readerTheme().dark ? 'dark' : 'light';
      r.colors = r.colors || {}; r.colors[mode] = { ...(r.colors[mode] || {}) };
      if (c.dataset.c === 'off') r.dlg = false; else { if (k === 'dlg') r.dlg = true; r.colors[mode][k] = c.dataset.c || null; }
      N.saveState(); draw(); if (N.Reader.open) N.Reader.applyStyle();
    }
  };
};

/* ---------- sao lưu / khôi phục (bản web riêng) ---------- */
N.backup = async () => {
  N.toast('Đang đóng gói…', 8000);
  try {
    N.Store.flushAll();
    const zip = new JSZip();
    N.S.stats.backupAt = Date.now(); N.saveState();
    zip.file('state.json', JSON.stringify(N.S)); zip.file('books.json', JSON.stringify(N.books));
    const refs = new Set();
    N.books.forEach((b) => [b.content, b.cover, b.bg].forEach((r) => r && refs.add(r)));
    [N.S.settings.homeBg, N.S.settings.bg.ref].forEach((r) => r && refs.add(r));
    for (const r of refs) {
      if (r.startsWith('l:')) { const b = await N.idb.get(r.slice(2)); if (b) zip.file('files/' + r.slice(2), b); }
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nocturne-sao-luu-${N.dkey()}.zip`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    N.toast('Đã tạo file sao lưu. Em cất nó vào Tệp hoặc Drive nhé.', 4000);
    if (N.cur === 'tools') N.go('tools', { keepScroll: true });
  } catch (e) { console.warn(e); N.toast('Chưa sao lưu được.'); }
};
N.restore = async () => {
  const [f] = await N.pickFile('fileZip'); if (!f) return;
  const ok = await N.modal({ title: 'Khôi phục từ file?', text: 'Thư viện, ghi chú và cài đặt hiện tại trên máy này sẽ được thay bằng dữ liệu trong file.', ok: 'Khôi phục', cancel: 'Thôi', img: 'ngac_nhien' });
  if (!ok) return;
  try {
    const zip = await JSZip.loadAsync(f);
    const st = JSON.parse(await zip.file('state.json').async('string'));
    const books = JSON.parse(await zip.file('books.json').async('string'));
    for (const name of Object.keys(zip.files)) {
      if (!name.startsWith('files/') || zip.files[name].dir) continue;
      await N.idb.put(name.slice(6), await zip.files[name].async('blob'));
    }
    const map = {}; books.forEach((b) => { if (b && b.id) map[b.id] = b; });
    N.lsSet('noct_state', st); N.lsSet('noct_books', map);
    location.reload();
  } catch (e) { console.warn(e); N.modal({ title: 'File chưa đúng', text: 'Đây không phải file sao lưu của NOCTURNE.', ok: 'Đã hiểu', cancel: '', img: 'khoc' }); }
};

/* ---------- YouTube trong app (bản web riêng) ---------- */
N.YT = {
  player: null, ready: null, cur: null, playing: false,
  parse(u) {
    try {
      const x = new URL(u); let v = x.searchParams.get('v'); const list = x.searchParams.get('list');
      if (!v) { const m = x.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/) || (/youtu\.be$/.test(x.hostname) && x.pathname.match(/^\/([\w-]{6,})/)); if (m) v = m[1]; }
      return { v, list };
    } catch { return {}; }
  },
  load() {
    if (this.ready) return this.ready;
    this.ready = new Promise((res) => { window.onYouTubeIframeAPIReady = () => res(); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); });
    return this.ready;
  },
  dock() {
    let d = N.$('#ytdock');
    if (!d) {
      d = document.createElement('div'); d.id = 'ytdock'; d.className = 'ytdock';
      d.innerHTML = `<div class="ytframe"><div id="ytp"></div></div><div class="row" style="gap:2px;margin-top:4px">
        <button class="iconbtn" data-y="prev" aria-label="Bài trước" style="transform:scaleX(-1)">${N.ic('skip', 18)}</button>
        <button class="iconbtn" data-y="toggle" aria-label="Phát hoặc dừng">${N.ic('pause', 18)}</button>
        <button class="iconbtn" data-y="next" aria-label="Bài tiếp">${N.ic('skip', 18)}</button><span class="grow"></span>
        <button class="iconbtn" data-y="close" aria-label="Tắt nhạc YouTube">${N.ic('x', 18)}</button></div>`;
      d.onclick = (e) => { const y = e.target.closest('[data-y]')?.dataset.y; if (!y) return;
        if (y === 'close') return this.close();
        if (y === 'toggle') this.toggle(); if (y === 'next') this.next(); if (y === 'prev') this.prev(); };
      document.body.appendChild(d);
    }
    return d;
  },
  async play(link) {
    const { v, list } = this.parse(link.url);
    if (!v && !list) { N.toast('Link YouTube chưa đúng.'); return; }
    if (N.Music.audio) N.Music.pause();
    this.cur = link; this.dock();
    try { await Promise.race([this.load(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000))]); }
    catch { N.toast('Chưa tải được YouTube, em kiểm tra mạng nhé.'); return; }
    const vol = N.Voice.on && N.S.settings.duck ? 25 : 80;
    if (this.player && this.player.loadVideoById) {
      if (list) this.player.loadPlaylist({ list, listType: 'playlist', index: 0 }); else this.player.loadVideoById(v);
      N.Music.refresh(); return;
    }
    const vars = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 };
    if (list) { vars.listType = 'playlist'; vars.list = list; }
    this.player = new YT.Player('ytp', { width: '100%', height: '100%', videoId: v || undefined, playerVars: vars,
      events: {
        onReady: (e) => { e.target.setVolume(vol); e.target.playVideo(); },
        onStateChange: (e) => {
          this.playing = e.data === 1;
          const b = N.$('#ytdock [data-y="toggle"]'); if (b) b.innerHTML = N.ic(this.playing ? 'pause' : 'play', 18);
          if (e.data === 1) { try { const t = this.player.getVideoData().title; if (t && this.cur && (!this.cur.title || /^youtu/.test(this.cur.title))) { this.cur.title = t; N.saveState(); } } catch {} }
          if (e.data === 0 && !list) N.Music.nextLink();
          N.Music.refresh();
        }
      } });
  },
  toggle() { const p = this.player; if (!p || !p.getPlayerState) return; if (p.getPlayerState() === 1) p.pauseVideo(); else p.playVideo(); },
  pause() { try { this.player && this.player.pauseVideo && this.player.pauseVideo(); } catch {} },
  next() { const p = this.player; if (!p) return; const pl = p.getPlaylist && p.getPlaylist(); if (pl && pl.length) p.nextVideo(); else N.Music.nextLink(); },
  prev() { const p = this.player; if (!p) return; const pl = p.getPlaylist && p.getPlaylist(); if (pl && pl.length) p.previousVideo(); else N.Music.nextLink(-1); },
  duck(on) { if (this.player && this.player.setVolume) this.player.setVolume(on ? 25 : 80); },
  close() { try { if (this.player) this.player.destroy(); } catch {} this.player = null; this.cur = null; this.playing = false; const d = N.$('#ytdock'); if (d) d.remove(); N.Music.refresh(); }
};

/* ---------- Nhạc nền (Playlist) ---------- */
const M = N.Music = {
  idx: -1, audio: null,
  tracks() { return N.lsGet('noct_music', []); },
  setTracks(t) { N.lsSet('noct_music', t); },
  el() { if (!this.audio) { this.audio = N.$('#audio'); this.audio.addEventListener('ended', () => this.next()); } return this.audio; },
  async play(i) {
    const t = this.tracks(); if (!t.length) return;
    N.YT.close();
    this.idx = (i + t.length) % t.length;
    const b = await N.idb.get(t[this.idx].key).catch(() => null);
    if (!b) { N.toast('Không tìm thấy file nhạc này trên máy.'); return; }
    const a = this.el(); if (a.src) URL.revokeObjectURL(a.src);
    a.src = URL.createObjectURL(b); a.volume = N.Voice.on && N.S.settings.duck ? 0.25 : 0.8;
    try { await a.play(); } catch { N.toast('Bấm phát lần nữa để bật nhạc.'); }
    this.refresh();
  },
  toggle() { const a = this.el(); if (!a.src) return this.play(0); if (a.paused) a.play().catch(() => {}); else a.pause(); this.refresh(); },
  toggleAny() { if (N.YT.player) N.YT.toggle(); else this.toggle(); },
  pause() { if (this.audio) this.audio.pause(); this.refresh(); },
  next() { this.play(this.idx + 1); },
  nextLink(dir = 1) {
    const L = this.links(); if (!L.length) return;
    const i = L.indexOf(N.YT.cur); N.YT.play(L[(i + dir + L.length) % L.length]);
  },
  links() { const pl = N.S.settings.plCur || 'Đọc đêm'; return (N.S.links || []).filter((l) => (l.pl || 'Đọc đêm') === pl); },
  nowName() { if (N.YT.cur) return N.YT.cur.title || 'YouTube'; const t = this.tracks(); return this.audio && this.audio.src && t[this.idx] ? t[this.idx].name : ''; },
  isPlaying() { return N.YT.cur ? N.YT.playing : !!(this.audio && !this.audio.paused && this.audio.src); },
  duck(on) { if (!N.S.settings.duck) return; if (this.audio) this.audio.volume = on ? 0.25 : 0.8; N.YT.duck(on); },
  refresh() { const p = N.$('#pages .page[data-p="music"]'); if (p && p._draw) p._draw(); if (N.Reader.open) N.Reader.musicPill(); },
  chapterMood(text) {
    if (!N.S.settings.moodMusic || !N.YT.cur) return;
    const sad = (text.match(/khóc|nước mắt|đau|chia tay|lạnh lẽo|tuyệt vọng|mất đi|ra đi/gi) || []).length;
    const sweet = (text.match(/cười|hôn|ôm|ngọt|dịu dàng|ấm áp|hạnh phúc/gi) || []).length;
    const want = sad > sweet + 3 ? 'Ngược tâm' : sweet > sad + 3 ? 'Ngọt ngào' : null;
    if (!want || want === N.S.settings.plCur) return;
    const L = (N.S.links || []).filter((l) => l.pl === want); if (!L.length) return;
    N.S.settings.plCur = want; N.saveState(); N.YT.play(L[0]); N.toast('Đổi nhạc sang “' + want + '” cho hợp chương này.');
  },
  sheet() { N.openPage('music'); }
};
const ytThumb = (u) => { const { v } = N.YT.parse(u); return v ? `https://i.ytimg.com/vi/${v}/mqdefault.jpg` : ''; };
const GRADS = ['#6e4a4f,#2b2224', '#3f4766,#1f2230', '#7a5a3c,#2e2419', '#8a4b32,#2a1b16', '#4f6a5a,#1d2620'];
const tfmt = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
N.pages.music = async (root, arg, close, pageEl) => {
  pageEl.classList.add('dk');
  const st = N.S.settings; if (!st.pls) st.pls = ['Đọc đêm', 'Ngược tâm', 'Cổ trang', 'Ngọt ngào']; if (!st.plCur) st.plCur = st.pls[0];
  if (st.moodMusic == null) st.moodMusic = false;
  const draw = () => {
    const L = M.links(); const T = M.tracks(); const yt = N.YT.cur; const playing = M.isPlaying();
    const name = M.nowName();
    root.innerHTML = phead('Nhạc nền khi đọc') + `
    <form class="row" id="yForm" style="margin:6px 16px 0;gap:8px"><label class="ytin">${N.ic('link', 17)}<input id="yIn" placeholder="Dán link YouTube (bài hoặc playlist)" aria-label="Link YouTube" autocomplete="off"></label><button class="btn" style="height:46px;border-radius:14px;padding:0 16px">Thêm</button></form>
    <section class="np">
      <div style="font-size:10px;letter-spacing:.5px;color:#c9a8a6">${name ? 'ĐANG PHÁT · ' + N.esc((yt ? st.plCur : 'NHẠC TRÊN MÁY').toUpperCase()) : 'CHƯA PHÁT BÀI NÀO'}</div>
      <h2 style="margin-top:8px;width:58%;font-size:18px;line-height:25px;color:#f5ebe6;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${N.esc(name || 'Chọn một bài bên dưới')}</h2>
      <div style="margin-top:4px;font-size:10.5px;color:#a3918b" id="npSrc">${yt ? 'youtube.com' : name ? 'trên máy' : N.inClaude ? 'Nhạc từ máy em' : 'YouTube hoặc nhạc từ máy'}</div>
      <img src="${playing ? 'om_bong' : 'im'}.webp" alt="" class="npch">
      <div class="npsay">${N.esc(N.xh(playing ? 'Bài này anh chọn.' : 'Bật nhạc lên đi, anh đọc cùng.'))}</div>
      <div style="margin-top:22px;display:flex;justify-content:space-between;font-size:9.5px;color:#a3918b"><span id="npT0">0:00</span><span id="npT1">--:--</span></div>
      <div class="slider" style="margin-top:6px;background:rgba(255,255,255,.12)"><i id="npI" style="width:0;background:#dba3a3"></i><b id="npB" style="left:0;width:14px;height:14px;top:-5px;margin-left:-7px;background:#f5ebe6"></b><input type="range" id="npR" min="0" max="1000" value="0" aria-label="Tua"></div>
      <div style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;color:#d4c4bd">
        <button class="iconbtn" data-m="shuffle" aria-label="Trộn bài" style="width:40px;height:40px">${N.ic('spark', 18)}</button>
        <button class="iconbtn" data-m="prev" aria-label="Bài trước" style="transform:scaleX(-1)">${N.ic('skip', 22)}</button>
        <button data-m="toggle" aria-label="${playing ? 'Tạm dừng' : 'Phát'}" style="width:58px;height:58px;border-radius:50%;background:#f5ebe6;display:grid;place-items:center;color:#2a2122;box-shadow:0 8px 20px rgba(0,0,0,.35)">${N.ic(playing ? 'pause' : 'play', 22)}</button>
        <button class="iconbtn" data-m="next" aria-label="Bài sau">${N.ic('skip', 22)}</button>
        <button class="iconbtn" data-m="stop" aria-label="Tắt nhạc" style="width:40px;height:40px">${N.ic('stop', 18)}</button>
      </div>
    </section>
    <div class="hotrow" style="margin-top:20px;padding:0 16px 2px;gap:6px">${st.pls.map((p) => `<button class="plc${st.plCur === p ? ' on' : ''}" data-pl="${N.esc(p)}" aria-pressed="${st.plCur === p}">${N.esc(p)}</button>`).join('')}<button class="plc add" data-m="newpl" aria-label="Tạo playlist mới">${N.ic('plus', 14)}</button></div>
    <ol class="tlist">${L.length ? L.map((l, i) => { const on = yt === l; return `<li><button class="trk" data-yl="${i}"><span class="th" style="background:linear-gradient(135deg,${GRADS[i % GRADS.length]})">${ytThumb(l.url) && !N.inClaude ? `<img src="${N.esc(ytThumb(l.url))}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span style="position:absolute;color:#fff">${N.ic(on && playing ? 'pause' : 'play', 14)}</span></span><span class="grow"><span style="display:block;font-size:12.5px;color:${on ? '#dba3a3' : 'inherit'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.esc(l.title || l.url)}</span><span style="display:block;margin-top:3px;font-size:10px;color:#a3918b">${on ? 'đang phát' : l.url.includes('list=') ? 'playlist YouTube' : 'YouTube'}</span></span></button><button class="iconbtn" data-yrm="${i}" aria-label="Xoá link" style="color:#a3918b">${N.ic('x', 15)}</button></li>`; }).join('') : `<li class="muted" style="padding:16px 4px;font-size:12px;color:#a3918b">Playlist “${N.esc(st.plCur)}” chưa có bài. Dán link YouTube ở trên để thêm.</li>`}</ol>
    ${N.inClaude ? '<p style="margin:8px 20px 0;font-size:11px;color:#a3918b">Trang trong Claude không phát YouTube được. Bản web riêng (GitHub) phát được ngay trong app.</p>' : ''}
    <div class="row" style="margin:20px 20px 8px"><h2 class="grow" style="font-size:14px;color:#f0e4de">Nhạc trên máy</h2><button class="btn small" data-m="add" style="background:#3d3334;color:#efe3dd">${N.ic('plus', 15)}Thêm file</button></div>
    <ol class="tlist">${T.length ? T.map((x, i) => `<li><button class="trk" data-play="${i}"><span class="th" style="background:linear-gradient(135deg,${GRADS[(i + 2) % GRADS.length]})">${N.ic(!yt && i === M.idx && playing ? 'pause' : 'music', 15)}</span><span class="grow" style="font-size:12.5px;color:${!yt && i === M.idx ? '#dba3a3' : 'inherit'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N.esc(x.name)}</span></button><button class="iconbtn" data-rm="${i}" aria-label="Xoá bài" style="color:#a3918b">${N.ic('x', 15)}</button></li>`).join('') : '<li style="padding:16px 4px;font-size:12px;color:#a3918b">Thêm file mp3, m4a… từ máy em, nghe được cả khi không có mạng.</li>'}</ol>
    <div class="lst" style="margin:14px 16px 0;padding:2px 16px;border-radius:18px;background:#221c1d">
      <button data-sw="duck" role="switch" aria-checked="${!!st.duck}"><span class="grow"><span class="ttl" style="color:#ece0da">Nhỏ nhạc khi Lục Tổng đọc truyện</span><span class="sub" style="color:#a3918b">Giọng đọc rõ, nhạc vẫn còn phía sau</span></span><span class="sw${st.duck ? ' on' : ''}"></span></button>
      <button data-sw="moodMusic" role="switch" aria-checked="${!!st.moodMusic}"><span class="grow"><span class="ttl" style="color:#ece0da">Đổi nhạc theo không khí chương</span><span class="sub" style="color:#a3918b">Chương buồn chuyển sang “Ngược tâm”, chương ngọt sang “Ngọt ngào”</span></span><span class="sw${st.moodMusic ? ' on' : ''}"></span></button>
    </div>
    <div style="height:40px"></div>`;
  };
  pageEl._draw = draw;
  draw();
  pageEl._t = setInterval(() => {
    const p = N.YT.player; let c = 0, d = 0;
    if (N.YT.cur && p && p.getCurrentTime) { try { c = p.getCurrentTime(); d = p.getDuration(); } catch {} }
    else if (M.audio && M.audio.src) { c = M.audio.currentTime; d = M.audio.duration || 0; }
    const t0 = N.$('#npT0', root), t1 = N.$('#npT1', root); if (!t0) return;
    t0.textContent = tfmt(c); t1.textContent = d ? tfmt(d) : '--:--';
    const pct = d ? (c / d) * 100 : 0; N.$('#npI', root).style.width = pct + '%'; N.$('#npB', root).style.left = pct + '%';
    const r = N.$('#npR', root); if (document.activeElement !== r) r.value = d ? Math.round((c / d) * 1000) : 0;
  }, 1000);
  pageEl._onclose = () => clearInterval(pageEl._t);
  root.onchange = (e) => {
    if (e.target.id !== 'npR') return; const f = Number(e.target.value) / 1000;
    const p = N.YT.player; if (N.YT.cur && p && p.getDuration) p.seekTo(p.getDuration() * f, true); else if (M.audio && M.audio.duration) M.audio.currentTime = M.audio.duration * f;
  };
  root.onsubmit = (e) => {
    if (e.target.id !== 'yForm') return; e.preventDefault();
    const v = N.$('#yIn', root).value.trim();
    if (!/^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(v)) { N.toast('Link cần bắt đầu bằng https://youtube.com hoặc https://youtu.be'); return; }
    const link = { url: v, title: '', pl: st.plCur }; N.S.links.push(link); N.saveState(); draw();
    fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(v)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.title) { link.title = j.title; N.saveState(); if (pageEl.isConnected) draw(); } }).catch(() => {});
    if (!N.inClaude && !N.YT.cur && !M.isPlaying()) N.YT.play(link);
  };
  root.onclick = async (e) => {
    const sw = e.target.closest('[data-sw]'); if (sw) { st[sw.dataset.sw] = !st[sw.dataset.sw]; N.saveState(); draw(); return; }
    const pl = e.target.closest('[data-pl]'); if (pl) { st.plCur = pl.dataset.pl; N.saveState(); draw(); return; }
    const yl = e.target.closest('[data-yl]');
    if (yl) { const l = M.links()[Number(yl.dataset.yl)]; if (N.inClaude) { window.open(l.url, '_blank', 'noopener'); return; } if (N.YT.cur === l) N.YT.toggle(); else N.YT.play(l); return; }
    const yr = e.target.closest('[data-yrm]'); if (yr) { const l = M.links()[Number(yr.dataset.yrm)]; N.S.links = N.S.links.filter((x) => x !== l); if (N.YT.cur === l) N.YT.close(); N.saveState(); draw(); return; }
    const p = e.target.closest('[data-play]'); if (p) { const i = Number(p.dataset.play); if (!N.YT.cur && i === M.idx && M.audio && M.audio.src) M.toggle(); else M.play(i); return; }
    const r = e.target.closest('[data-rm]'); if (r) { const t = M.tracks(); const [x] = t.splice(Number(r.dataset.rm), 1); if (x) N.idb.del(x.key).catch(() => {}); M.setTracks(t); draw(); return; }
    const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
    if (m === 'toggle') { if (N.YT.cur) N.YT.toggle(); else if (M.audio && M.audio.src) M.toggle(); else if (M.links().length && !N.inClaude) N.YT.play(M.links()[0]); else if (M.tracks().length) M.play(0); else N.toast('Thêm một bài trước đã.'); setTimeout(draw, 400); }
    if (m === 'next') { if (N.YT.cur) N.YT.next(); else M.next(); }
    if (m === 'prev') { if (N.YT.cur) N.YT.prev(); else M.play(M.idx - 1); }
    if (m === 'stop') { N.YT.close(); M.pause(); draw(); }
    if (m === 'shuffle') { const L = M.links(); if (L.length && !N.inClaude) N.YT.play(N.rand(L)); else if (M.tracks().length) M.play(Math.floor(Math.random() * M.tracks().length)); }
    if (m === 'newpl') { const n = await N.ask('Tên playlist mới', 'Ví dụ: Mưa rơi'); if (n && !st.pls.includes(n)) { st.pls.push(n.slice(0, 20)); st.plCur = n.slice(0, 20); N.saveState(); draw(); } }
    if (m === 'add') {
      const files = await N.pickFile('fileMusic'); if (!files.length) return;
      const t = M.tracks();
      for (const f of files) { const key = 'm' + N.rid(); try { await N.idb.put(key, f); t.push({ name: f.name.replace(/\.[^.]+$/, ''), key }); } catch { N.toast('Bộ nhớ máy không đủ chỗ.'); } }
      M.setTracks(t); draw();
    }
  };
};
}
