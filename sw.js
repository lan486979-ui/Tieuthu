/* NOCTURNE: cho app mở được cả khi không có mạng. Đổi số phiên bản khi cập nhật code. */
const VERSION = 'nocturne-v7';
const CORE = ["./", "index.html", "lines.js", "core.js", "luc.js", "reader.js", "pages.js", "main.js", "jszip.min.js", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "avatar.webp", "be_em.webp", "bong_thu.webp", "chan.webp", "che_o.webp", "cua_so.webp", "cuoi_gian.webp", "dang_tay.webp", "do_mat.webp", "do_nha.webp", "doc_cung.webp", "doc_sach.webp", "doi.webp", "gian.webp", "hon_ma.webp", "hon_moi.webp", "im.webp", "khoc.webp", "like.webp", "ngac_nhien.webp", "ngu_bong.webp", "ngu_guc.webp", "om_bong.webp", "om_goi.webp", "paper.jpg", "hero.jpg", "uong_nuoc.webp", "vui.webp", "xem_gio.webp"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'nocturne-fonts').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('nocturne-fonts').then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { c.put(req, r.clone()); return r; }))));
  }
});
