'use strict';
/* Lục Tổng: chọn câu, tự xuất hiện, phòng riêng, trò chuyện AI. */
{
const N = window.N;
const L = window.LUC_LINES, IM = window.LUC_IMGS;
const MOODS = window.LUC_GALLERY.map((g) => g[0]);
const inHour = (h) => {
  if (!h) return true;
  const x = new Date().getHours(); const [a, b] = h;
  return a < b ? x >= a && x < b : x >= a || x < b;
};
const ANIM = { gian: 'a-shake', xem_gio: 'a-shake', vui: 'a-hop', dang_tay: 'a-hop', like: 'a-hop', be_em: 'a-hop', ngac_nhien: 'a-hop', bong_thu: 'a-hop' };
const pastSleep = () => {
  if (N.S.settings.sleepOn === false) return false;
  const [hh, mm] = (N.S.settings.sleepAt || '23:30').split(':').map(Number);
  const d = new Date(); const m = d.getHours() * 60 + d.getMinutes(); const t = hh * 60 + mm;
  return t > 12 * 60 ? (m >= t || m < 5 * 60) : (m >= t && m < 5 * 60);
};
N.pastSleep = pastSleep;

N.MOODNAME = { vui: 'Đang vui', gian: 'Đang khó chịu', im: 'Lạnh lùng', khoc: 'Tủi thân', doi: 'Làm nũng', ngu_guc: 'Buồn ngủ', doc_sach: 'Đang đọc sách', do_mat: 'Ngại', xem_gio: 'Nhắc giờ', uong_nuoc: 'Quan tâm', like: 'Hài lòng', ngac_nhien: 'Bất ngờ', cuoi_gian: 'Đang bày trò', chan: 'Chán', om_goi: 'Dỗi', om_bong: 'Chơi với Bông', ngu_bong: 'Ngủ cùng Bông', bong_thu: 'Bông đưa thư', dang_tay: 'Vui vẻ', che_o: 'Dịu dàng', be_em: 'Tự hào', doc_cung: 'Đọc cùng em', do_nha: 'Ở nhà', cua_so: 'Ngắm đêm', hon_ma: 'Yêu thương', hon_moi: 'Yêu thương' };
N.MOODDOT = { gian: '#e07a7a', xem_gio: '#e07a7a', khoc: '#8fb0e3', doi: '#e39aa5', om_goi: '#e39aa5', chan: '#b3a29b', vui: '#8fbf8f', dang_tay: '#8fbf8f', like: '#8fbf8f' };
const W = (re, to) => (t) => t.replace(re, (m, a) => a + to);
const XH = {
  'toi-co': [[/(^|[^\p{L}])em bé(?![\p{L}])/gu, 'cô'], [/(^|[^\p{L}])anh(?![\p{L}])/gu, 'tôi'], [/(^|[^\p{L}])Anh(?![\p{L}])/gu, 'Tôi'], [/(^|[^\p{L}])em(?![\p{L}])/gu, 'cô'], [/(^|[^\p{L}])Em(?![\p{L}])/gu, 'Cô']],
  'ta-nang': [[/(^|[^\p{L}])em bé(?![\p{L}])/gu, 'nàng'], [/(^|[^\p{L}])anh(?![\p{L}])/gu, 'ta'], [/(^|[^\p{L}])Anh(?![\p{L}])/gu, 'Ta'], [/(^|[^\p{L}])em(?![\p{L}])/gu, 'nàng'], [/(^|[^\p{L}])Em(?![\p{L}])/gu, 'Nàng']]
};
N.xh = (t) => {
  const m = N.S.settings.xh;
  if (m === 'anh-embe' && !/em bé/.test(t)) return t.replace(/(^|[^\p{L}])em(?![\p{L}])/u, (x, a) => a + 'em bé');
  const rules = XH[m]; if (!rules) return t;
  return rules.reduce((acc, [re, to]) => W(re, to)(acc), t);
};
const Luc = N.Luc = {
  mood: 'im', line: '', hideT: null, taps: [], waterCount: 0, lastSay: {},
  facts() {
    const cur = N.bookById(N.S.lastBook);
    const unfinished = N.books.filter((b) => !b.done && b.lastAt > 0);
    const newBook = N.books.find((b) => !b.lastAt && Date.now() - b.addedAt < 3 * 864e5);
    const fav = N.books.find((b) => b.fav);
    return { cur, unfinished, newBook, fav, sessMin: N.Reader ? N.Reader.sessionMin() : 0, streak: N.streak() };
  },
  ok(line, f) {
    if (!inHour(line.h)) return false;
    switch (line.need) {
      case undefined: return true;
      case 'current': return !!(f.cur && f.cur.lastAt);
      case 'unfinished1': return f.unfinished.length >= 1;
      case 'unfinished2': return f.unfinished.length >= 2;
      case 'unfinished3': return f.unfinished.length >= 3;
      case 'favorite': return !!f.fav;
      case 'newBook': return !!f.newBook;
      case 'session10': return f.sessMin >= 10;
      case 'session30': return f.sessMin >= 30;
      case 'streak2': return f.streak >= 2;
      case 'water2': return this.waterCount >= 2;
      default: return false;
    }
  },
  fill(line, f) {
    const b = line.need === 'favorite' ? f.fav : f.cur;
    return line.t.replace('{book}', b ? b.title : '').replace('{ch}', f.cur ? String((f.cur.pos?.ch || 0) + 1) : '').replace('{n}', String(f.unfinished.length));
  },
  pick(cat, forceImg) {
    const f = this.facts();
    const pool = (L[cat] || []).filter((l) => this.ok(l, f));
    if (!pool.length) return null;
    const recent = N.S.persona.recent || [];
    const fresh = pool.filter((l) => !recent.includes(l.t));
    const line = N.rand(fresh.length ? fresh : pool);
    N.S.persona.recent = [line.t, ...recent.filter((x) => x !== line.t)].slice(0, 16);
    const imgs = IM[cat] || ['im'];
    let img = forceImg || line.i || N.rand(imgs);
    if (!forceImg && !line.i && img === this.mood && imgs.length > 1) img = N.rand(imgs.filter((x) => x !== this.mood));
    return { text: this.fill(line, f), img, cat };
  },
  say(cat, opts = {}) {
    let p = this.pick(cat, opts.img);
    if (!p && opts.fallback) p = this.pick(opts.fallback, opts.img);
    if (!p) return null;
    this.lastSay[cat] = Date.now();
    this.show(p.text, p.img, opts);
    N.saveState();
    return p;
  },
  show(text, img, opts = {}) {
    if (!opts.raw) text = N.xh(text);
    this.mood = img || this.mood; this.line = text;
    const log = N.S.persona.log || (N.S.persona.log = []); log.unshift({ t: text, i: this.mood, at: Date.now() }); if (log.length > 30) log.length = 30;
    N.$$('.lucmood').forEach((el) => { el.innerHTML = `<i style="background:${N.MOODDOT[this.mood] || '#9aa3b5'}"></i>${N.MOODNAME[this.mood] || 'Lục Tổng'}`; });
    const src = '' + this.mood + '.webp';
    const anim = ANIM[this.mood] || 'a-tilt';
    const targets = (!(N.Reader && N.Reader.open) && N.lucTargets) ? N.lucTargets() : null;
    const animate = (el) => { if (!el) return; el.classList.remove('a-hop', 'a-shake', 'a-tilt'); void el.offsetWidth; el.classList.add(anim); };
    if (targets) {
      if (targets.img) { targets.img.src = src; animate(targets.img); }
      if (targets.line) {
        targets.line.textContent = text;
        if (targets.wrap) { targets.wrap.classList.remove('hide'); const b = targets.line; if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } }
      }
      return;
    }
    const img2 = N.$('#lucImg'); img2.src = src; animate(img2);
    const bub = N.$('#lucBub');
    bub.innerHTML = '<div class="bub"><small>Lục Tổng</small><span></span></div>';
    bub.querySelector('span').textContent = text;
    clearTimeout(this.hideT);
    this.hideT = setTimeout(() => { bub.innerHTML = ''; }, opts.ms || Math.max(6000, text.length * 120));
  },
  tap(ctx) {
    const now = Date.now();
    this.taps = this.taps.filter((t) => now - t < 6000); this.taps.push(now);
    if (this.taps.length >= 4) { this.taps = []; return this.say('taps'); }
    const f = this.facts();
    const W = [];
    const add = (c, w) => { if (w > 0) W.push([c, w]); };
    if (pastSleep()) add('sleep', 35);
    const boss = (N.S.settings.boss ?? 80) / 80, soft = Math.max(0.3, (130 - (N.S.settings.boss ?? 80)) / 50);
    if (ctx === 'reader') { add('reading', 34); add('rest', f.sessMin >= 20 ? 10 * boss : 0); add('jealous', (f.sessMin >= 30 ? 12 : 4) * boss); add('love', 12 * soft); add('bong', 8); add('random', 12); add('evening', N.isNight() ? 10 : 0); }
    else if (ctx === 'lib' || ctx === 'book') { add('library', 32); add('love', 12); add('random', 18); add('bong', 12); add('evening', N.isNight() ? 10 : 0); }
    else { add('love', 24 * soft); add('random', 24); add('bong', 14); add('jealous', 10 * boss); add('open', 8); add('evening', N.isNight() ? 14 : 0); }
    let total = W.reduce((s, w) => s + w[1], 0), r = Math.random() * total, cat = 'random';
    for (const [c, w] of W) { if ((r -= w) <= 0) { cat = c; break; } }
    return this.say(cat, { fallback: 'random' });
  },
  greet() {
    const S = N.S; const now = Date.now();
    if (!N.books.length) return this.say('empty');
    const daysAway = S.stats.lastRead ? (now - S.stats.lastRead) / 864e5 : 0;
    const firstToday = N.dkey(new Date(S.stats.prevOpen || 0)) !== N.dkey();
    if (daysAway >= 3) return this.say('neglect');
    if (S.settings.daily && new Date().getHours() >= 21 && N.todaySec() < 60) { const r = this.say('daily'); if (r) return r; }
    if (firstToday && N.streak() >= 3) return this.say('streak');
    if (N.isNight() && Math.random() < 0.4) return this.say('evening', { fallback: 'open' });
    if (Math.random() < 0.15) return this.say('bong', { fallback: 'open' });
    return this.say('open');
  },
  /* gọi mỗi 15 giây khi đang đọc */
  readerTick(min) {
    const S = N.S.settings; const R = N.Reader; const s = R.sess;
    if (S.lucInReader === false) { if (pastSleep() && !s.sleepTold) { s.sleepTold = Date.now(); R.nightOverlay(); } return null; }
    const k = S.freq === 0.5 ? 1.6 : S.freq === 2 ? 0.6 : 1;
    if (S.restMin > 0 && min >= s.restAt + S.restMin * k) { s.restAt = min; return this.say('rest'); }
    if (S.water && min >= s.waterAt + S.waterMin * k) { s.waterAt = min; this.waterCount++; return this.say('water'); }
    if (pastSleep() && Date.now() - (s.sleepTold || 0) > 20 * 60000 * k) {
      const first = !s.sleepTold; s.sleepTold = Date.now();
      if (first) { R.nightOverlay(); return null; }
      if (S.prank && !s.noteShown) { s.noteShown = true; R.showSticky(); return this.say('prankNote'); }
      return this.say('sleep', { fallback: 'evening' });
    }
    if (S.prank && min >= 15 && min - (s.prankAt || 0) >= 5) {
      s.prankAt = min;
      const b = R.book;
      if (!s.hideDone && b && b.marks.length && Math.random() < 0.14) { s.hideDone = true; R.hideMarks(); return this.say('prankHide'); }
      if (!s.dogDone && Math.random() < 0.08) { s.dogDone = true; R.showDog(); return this.say('prankDog'); }
    }
    if (min >= 8 && Date.now() - Math.max(this.lastSay.reading || 0, this.lastSay.chapter || 0, s.openedAt || 0) > 18 * 60000 && Math.random() < 0.25) {
      this.lastSay.reading = Date.now();
      return this.say(Math.random() < 0.2 ? 'jealous' : 'reading');
    }
    return null;
  }
};

/* ---------- AI: Claude (trong Claude) hoặc API key (bản web riêng) ---------- */
N.AI_DEF = { anthropic: 'claude-haiku-5-5', openai: 'gpt-4.1-mini', gemini: 'gemini-2.5-flash' };
N.AI_NAME = { anthropic: 'Claude', openai: 'ChatGPT', gemini: 'Gemini' };
N.callLLM = async (prompt, maxTok = 500) => {
  const k = N.keys().ai; const model = (k.model || '').trim() || N.AI_DEF[k.provider];
  const fail = async (r) => {
    let t = ''; try { t = await r.text(); } catch {}
    const e = new Error('ai ' + r.status + ' ' + t.slice(0, 200));
    e.code = r.status === 429 ? 'rate_limited' : (r.status === 401 || r.status === 403) ? 'bad_key' : (r.status === 404 || /model/i.test(t)) ? 'bad_model' : 'error';
    throw e;
  };
  if (k.provider === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + k.key },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_completion_tokens: maxTok }) });
    if (!r.ok) await fail(r); const j = await r.json(); return j.choices?.[0]?.message?.content || '';
  }
  if (k.provider === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(k.key)}`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: maxTok } }) });
    if (!r.ok) await fail(r); const j = await r.json(); return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': k.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model, max_tokens: maxTok, messages: [{ role: 'user', content: prompt }] }) });
  if (!r.ok) await fail(r); const j = await r.json(); return (j.content || []).map((c) => c.text || '').join('');
};
const AI = N.AI = {
  s: null,
  useKeys() { const k = N.keys().ai; this.s = k.key ? async (prompt) => ({ text: await N.callLLM(prompt) }) : null; },
  label() { return N.inClaude ? 'Claude' : N.AI_NAME[N.keys().ai.provider] || 'AI'; },
  async init() {
    if (!N.inClaude) { this.useKeys(); return; }
    const c = window.claude;
    try { this.s = await Promise.race([c.use('sample').catch(() => null), new Promise((r) => setTimeout(() => r(null), 9000))]); } catch { this.s = null; }
  },
  on() { return !!this.s && N.S.settings.ai; },
  persona() {
    const f = Luc.facts(); const d = new Date();
    const ctx = {
      gio: `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`,
      sach_dang_doc: f.cur ? { ten: f.cur.title, tac_gia: f.cur.author || undefined, chuong: (f.cur.pos?.ch || 0) + 1, tong_chuong: f.cur.chapters.length, phan_tram: N.bookPct(f.cur) } : null,
      so_sach_trong_thu_vien: N.books.length, so_cuon_dang_doc_do: f.unfinished.length,
      phut_doc_hom_nay: Math.round(N.todaySec() / 60), muc_tieu_phut: N.S.settings.goal, chuoi_ngay_doc: f.streak,
      phut_doc_lien_tuc: f.sessMin, gio_di_ngu: N.S.settings.sleepAt
    };
    return `Bạn đang vào vai Lục Tổng, nhân vật chibi đồng hành trong app đọc truyện NOCTURNE.
Tính cách: tổng tài trưởng thành, lạnh lùng, ít nói, hơi độc đoán nhưng rất chiều "em". Quan tâm bằng hành động, hay nhắc nhở (ngủ sớm, nghỉ mắt, uống nước), đôi lúc trêu chọc, ghen dỗi và thích được em chú ý nhưng không chịu thừa nhận. Anh có chú chó Samoyed trắng tên Bông.
Cách nói: ${({ "toi-co": 'xưng "tôi", gọi người dùng là "cô"', "ta-nang": 'xưng "ta", gọi người dùng là "nàng"' })[N.S.settings.xh] || 'xưng "anh", gọi người dùng là "em" hoặc "em bé"'}. Câu ngắn, tự nhiên như người Việt nói chuyện, 1–3 câu. Không nói như trợ lý ảo hay thông báo hệ thống, không dùng emoji, không gạch đầu dòng, không đặt lời trong ngoặc kép.
Chỉ nhắc đến dữ liệu thật dưới đây; không bịa tiến độ đọc hay chuyện chưa xảy ra. Nếu được hỏi về nội dung sách mà không có đoạn trích, nói thật là anh chưa thấy đoạn đó.
Dữ liệu app lúc này: ${JSON.stringify(ctx)}`;
  },
  parse(text) {
    const m = String(text || '').match(/^\s*MOOD:\s*([a-z_]+)\s*(?:\n([\s\S]*))?$/i);
    if (m) return { mood: MOODS.includes(m[1].toLowerCase()) ? m[1].toLowerCase() : 'im', text: (m[2] || '').trim() };
    if (/^\s*MOOD:/i.test(text || '')) return { mood: 'im', text: '' };
    return { mood: 'im', text: String(text || '').trim() };
  },
  async chat(msg, onText) {
    const hist = (N.S.persona.chat || []).slice(-12).map((m) => (m.me ? 'Em: ' : 'Lục Tổng: ') + m.t).join('\n');
    const prompt = `${this.persona()}

Đoạn trò chuyện gần đây:
${hist || '(chưa có)'}

Em vừa nhắn: ${msg}

Trả lời đúng định dạng sau. Dòng đầu: MOOD: <một trong ${MOODS.join(', ')}>. Các dòng sau: lời Lục Tổng nói với em.`;
    const res = await this.s(prompt, { cache: false, onText: ({ text }) => onText && onText(this.parse(text)) });
    return this.parse(res.text);
  },
  async readAlong(paras, bookTitle) {
    const list = paras.map((p, i) => `[${i}] ${p.text}`).join('\n');
    const prompt = `${this.persona()}

Em đang đọc truyện "${bookTitle}". Đây là các đoạn trên màn hình:
${list}

Hãy đọc cùng em: chọn MỘT câu hoặc cụm từ đáng chú ý, chép NGUYÊN VĂN (không sửa chữ) từ đúng một đoạn, rồi viết một lời bình bên lề ngắn theo giọng Lục Tổng (dưới 140 ký tự), và một câu nói với em (dưới 120 ký tự).
Chỉ trả về JSON, không giải thích: {"para": số thứ tự đoạn, "quote": "cụm từ chép nguyên văn", "note": "lời bình bên lề", "line": "câu nói với em", "mood": "một trong ${MOODS.join(', ')}"}`;
    let out;
    if (typeof this.s.json === 'function') out = await this.s.json(prompt);
    else { const r = await this.s(prompt); const m = r.text.match(/\{[\s\S]*\}/); out = m ? JSON.parse(m[0]) : null; }
    return out;
  }
};

/* ---------- phòng riêng của Lục Tổng ---------- */
const BG_PRESETS = [['', 'Mặc định'], ['#efe6e2', 'Ngà'], ['#f2d9d7', 'Hồng phấn'], ['#dfe6ea', 'Xanh sương'], ['#e7e1f0', 'Tím nhạt'], ['#2a2526', 'Đêm']];
N.bgStyle = () => {
  const c = N.S.settings.bg.color;
  return c ? `background:${c}` : '';
};
N.bgImgHTML = async () => {
  const ref = N.S.settings.bg.ref; if (!ref) return '';
  const u = await N.Store.url(ref);
  return u ? `<img class="bgimg" src="${N.esc(u)}" alt="">` : '';
};
N.changeBg = async () => {
  const [f] = await N.pickFile('fileImg'); if (!f) return false;
  try {
    const small = await N.shrinkImage(f, 1800);
    const ref = await N.Store.putFile(small, small.type || 'image/jpeg');
    const old = N.S.settings.bg.ref; N.S.settings.bg.ref = ref; N.saveState();
    if (old) N.Store.delFile(old);
    N.toast('Đã đổi hình nền.'); return true;
  } catch (e) { N.toast(e.message || 'Chưa đổi được hình nền.'); return false; }
};
N.resetBg = () => {
  const old = N.S.settings.bg.ref; N.S.settings.bg = { color: '', ref: null }; N.saveState();
  if (old) N.Store.delFile(old);
};

N.views = N.views || {};
N.views.room = async (root) => {
  const bgImg = await N.bgImgHTML();
  const gal = window.LUC_GALLERY; const st = N.S.settings;
  const k = N.inClaude ? null : N.keys().ai;
  const aiNote = N.AI.s ? `Đang trò chuyện bằng ${N.AI.label()} · chạm vẫn ra câu có sẵn` : (N.inClaude ? 'Anh ấy nói bằng kho câu có sẵn' : 'Chưa có API key · anh ấy nói bằng kho câu có sẵn');
  root.innerHTML = `
  <div class="room" style="${N.bgStyle()}">
    ${bgImg}<div class="veil"></div>
    <div class="nm"><h1>Lục Tổng</h1><div class="mood lucmood"><i style="background:${N.MOODDOT[Luc.mood] || '#9aa3b5'}"></i>${N.MOODNAME[Luc.mood] || 'Lạnh lùng'}</div></div>
    <div class="stage">
      <div class="rbub" id="roomBubWrap" style="top:20px"><div id="roomLine"></div></div>
      <button id="roomTap" aria-label="Chạm vào Lục Tổng" style="height:390px;display:flex;align-items:flex-end;justify-content:center"><img id="roomImg" class="idle" src="${Luc.mood}.webp" alt="Lục Tổng"></button>
    </div>
    <p class="muted" style="position:relative;text-align:center;font-size:11.5px;margin:8px 0 12px">Chạm vào anh ấy để nghe nói chuyện</p>
    <div style="position:relative;margin-left:18px;font-size:10.5px;letter-spacing:.4px;color:var(--muted)">NÓI GÌ ĐÓ VỚI ANH ẤY</div>
    <div class="hotrow" style="position:relative;margin-top:8px;padding-bottom:4px">
      <button class="chip" data-a="cat" data-c="sad">Hôm nay em hơi buồn</button>
      <button class="chip" data-a="cat" data-c="love">Nhớ em không?</button>
      <button class="chip" data-a="cat" data-c="bong">Bông đâu rồi?</button>
      <button class="chip" data-a="cat" data-c="streak">Khen em đi</button>
      <button class="chip" data-a="cat" data-c="jealous">Anh dỗi à?</button>
    </div>
    <div style="position:relative;display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:8px;padding:14px 16px 0">
      <button class="btn ghost" data-a="bg" style="padding:0 8px;font-size:12px">${N.ic('image', 16)}Đổi hình nền</button>
      <button class="btn ghost" data-a="bgreset" style="padding:0 8px;font-size:12px">Nền mặc định</button>
      <button class="btn" data-a="chat" style="padding:0 8px;font-size:12.5px;box-shadow:0 8px 18px rgba(162,95,97,.3)">${N.ic('chat', 16)}Trò chuyện</button>
    </div>
    <p class="muted" style="position:relative;text-align:center;font-size:11px;margin:10px 16px 0">${aiNote}</p>
    <div class="row" style="position:relative;padding:12px 16px 22px;gap:8px;flex-wrap:wrap;justify-content:center">
      ${BG_PRESETS.map(([c, n]) => `<button data-a="color" data-c="${c}" aria-label="${n}" title="${n}" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--line);background:${c || 'linear-gradient(135deg,#f4eeeb,#e2d3cf)'};${st.bg.color === c && !st.bg.ref ? 'box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)' : ''}"></button>`).join('')}
    </div>
  </div>
  <div class="sec"><h2>Bộ sưu tập biểu cảm</h2><span class="more">${gal.length} hình</span></div>
  <div class="gal">${gal.map(([g, n]) => `<button data-a="gal" data-k="${g}"><img src="${g}.webp" alt="" loading="lazy"><span>${N.esc(n)}</span></button>`).join('')}</div>`;
  N.$('#roomLine').textContent = Luc.line || N.xh('Đến rồi à? Hôm nay em định đọc cuốn nào?');
  N.lucTargets = () => (N.cur === 'room' ? { img: N.$('#roomImg'), line: N.$('#roomLine'), wrap: N.$('#roomBubWrap') } : null);
  root.onclick = async (e) => {
    if (e.target.closest('#roomTap')) { Luc.tap('room'); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'cat') Luc.say(b.dataset.c, { fallback: 'love' });
    else if (a === 'gal') { const g = b.dataset.k; Luc.say(window.LUC_GALLERY_CAT[g] || 'random', { img: g, fallback: 'love' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (a === 'bg') { if (await N.changeBg()) N.go('room'); }
    else if (a === 'bgreset') { N.resetBg(); N.go('room'); }
    else if (a === 'color') { st.bg.color = b.dataset.c; N.saveState(); N.go('room'); }
    else if (a === 'chat') N.openChat();
  };
};

/* ---------- trò chuyện ---------- */
N.openChat = () => {
  if (!AI.s) {
    if (N.inClaude) N.modal({ title: 'Trò chuyện cần Claude', text: 'Mở app này trong Claude khi đã đăng nhập thì Lục Tổng mới trả lời được. Còn bây giờ anh ấy vẫn nói bằng kho câu có sẵn khi em chạm vào.', ok: 'Đã hiểu', cancel: '', img: 'im' });
    else N.modal({ title: 'Cần API key', text: 'Vào Cá nhân → “Lục Tổng trả lời bằng AI”, dán API key (Claude, ChatGPT hoặc Gemini) là anh ấy trả lời được. Chưa có key thì anh ấy vẫn nói bằng kho câu có sẵn.', ok: 'Mở Cá nhân', cancel: 'Để sau', img: 'im' }).then((ok) => { if (ok) N.go('me'); });
    return;
  }
  if (!N.S.settings.ai) { N.S.settings.ai = true; N.saveState(); }
  const chat = N.S.persona.chat || (N.S.persona.chat = []);
  N.sheet(`<div class="row" style="margin-bottom:10px"><img src="avatar.webp" alt="" style="width:40px;height:40px;border-radius:50%;background:#f1d9d6"><div class="grow"><h2 style="font-size:17px">Lục Tổng</h2><span class="sub">${N.inClaude ? 'Trả lời bằng Claude · lần đầu Claude sẽ hỏi em cho phép' : 'Trả lời bằng ' + AI.label()}</span></div><button class="iconbtn" data-x aria-label="Đóng">${N.ic('x')}</button></div>
    <div class="chat" id="chatBox"></div>
    <form class="row" id="chatForm" style="margin-top:10px"><input type="text" id="chatIn" placeholder="Nhắn cho anh ấy…" autocomplete="off" aria-label="Nhắn cho Lục Tổng"><button class="btn" style="width:46px;padding:0;border-radius:50%" aria-label="Gửi">${N.ic('send', 18)}</button></form>
    <button class="muted" data-clear style="font-size:12px;margin-top:10px">Xoá đoạn chat</button>`, (sh) => {
    const box = sh.el.querySelector('#chatBox');
    const draw = () => {
      box.innerHTML = '';
      const list = chat.length ? chat : [{ me: false, t: 'Có chuyện gì? Nói đi, anh nghe.' }];
      for (const m of list) { const d = document.createElement('div'); d.className = 'msg ' + (m.me ? 'me' : 'him'); d.textContent = m.t; box.appendChild(d); }
      box.scrollTop = box.scrollHeight;
    };
    draw();
    sh.el.querySelector('[data-x]').onclick = sh.close;
    sh.el.querySelector('[data-clear]').onclick = () => { chat.length = 0; N.saveState(); draw(); };
    let busy = false;
    sh.el.querySelector('#chatForm').onsubmit = async (e) => {
      e.preventDefault(); if (busy) return;
      const inp = sh.el.querySelector('#chatIn'); const t = inp.value.trim(); if (!t) return;
      inp.value = ''; busy = true;
      chat.push({ me: true, t }); draw();
      const d = document.createElement('div'); d.className = 'msg him'; d.textContent = '…'; box.appendChild(d); box.scrollTop = box.scrollHeight;
      try {
        const r = await AI.chat(t, (p) => { if (p.text) { d.textContent = p.text; box.scrollTop = box.scrollHeight; } });
        const reply = r.text || 'Anh nghe rồi.';
        d.textContent = reply; chat.push({ me: false, t: reply });
        while (chat.length > 40) chat.shift();
        N.saveState();
        Luc.show(reply, r.mood, { ms: 9000 });
      } catch (err) {
        console.warn(err);
        const code = err && err.code;
        d.textContent = code === 'rate_limited' ? 'Anh hơi bận. Lát nữa nhắn lại nhé.' : code === 'not_granted' ? 'Em chưa cho phép anh trả lời bằng Claude.' : code === 'bad_key' ? 'API key chưa đúng. Em kiểm tra lại trong Cá nhân nhé.' : code === 'bad_model' ? 'Tên mô hình AI chưa đúng. Em sửa trong Cá nhân nhé.' : 'Anh chưa trả lời được lúc này. Em kiểm tra mạng nhé.';
        if (code === 'not_granted') { N.S.settings.ai = false; N.saveState(); }
      }
      busy = false;
    };
    setTimeout(() => sh.el.querySelector('#chatIn').focus(), 50);
  });
};
}
