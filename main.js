'use strict';
/* Khởi động NOCTURNE */
{
const N = window.N;
const boot = async () => {
  N.applyTheme();
  N.Voice.init();
  if (!N.inClaude) {
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  await Promise.all([N.Store.init(), N.AI.init(), N.Voice.initTts()]);
  let st = null, books = [];
  try { st = await N.Store.loadState(); books = await N.Store.loadBooks(); }
  catch (e) {
    console.warn('load', e);
    N.Store.mode = 'local'; st = N.lsGet('noct_state', null); books = Object.values(N.lsGet('noct_books', {}));
    setTimeout(() => N.toast('Chưa tải được dữ liệu từ tài khoản, đang dùng bản trên máy.'), 800);
  }
  N.S = N.deepMerge(N.defaults(), st || {});
  if (st && !(st.rv >= 2)) { Object.assign(N.S.settings.r, { font: 'noto', lh: 1.6, align: 'justify', indent: 0, para: 2 }); N.S.rv = 2; }
  if (st && !(st.rv >= 3)) { N.S.settings.r.margin = 30; N.S.rv = 3; }
  if (st && !(st.rv >= 4)) { const r = N.S.settings.r; r.size = r.size >= 22 ? 19 : r.size >= 19 ? 17 : 15; N.S.rv = 4; }
  N.books = (books || []).filter((b) => b && b.id && b.content).map((b) => ({ marks: [], hls: [], pos: { ch: 0, p: 0, r: 0 }, ...b }));
  N.S.stats.prevOpen = N.S.stats.lastOpen || 0;
  N.S.stats.lastOpen = Date.now();
  N.saveState();
  N.applyTheme();
  N.loadFont(N.S.settings.r.font); N.loadUserFonts();
  N.$('#boot').remove();
  const start = N.HASH[location.hash.slice(1)] || 'home';
  N.Luc.mood = N.isNight() ? 'do_nha' : 'im';
  await N.go(start);
  setTimeout(() => N.Luc.greet(), 900);
  setInterval(() => N.Reader.tick(15), 15000);
  setInterval(() => { const before = document.documentElement.dataset.app; N.applyTheme(); if (before !== document.documentElement.dataset.app && N.Reader.open) N.Reader.applyStyle(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (N.Reader.open) N.Reader.savePos(); N.Store.flushAll(); } });
  window.addEventListener('pagehide', () => N.Store.flushAll());
};
boot().catch((e) => {
  console.error(e);
  const b = N.$('#boot'); if (b) b.innerHTML = '<p class="serif">Có lỗi khi mở app. Em tải lại trang thử nhé.</p>';
});
}
