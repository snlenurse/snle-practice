/* لعبة «شفت ممرض» — المرحلة 1: لاعب واحد مع الكمبيوتر.
   الحالات ملفات JSON في sc/ وتنضاف في sc/index.json.
   اللعبة ما تقرأ ولا تكتب أي شي من تقدم المذاكرة. */
{
const ROLES = ['pt', 'med', 'ch'];
const SEAT = { pt: ['عند المريض', 'تفحص وتقيس'], med: ['الأدوية والأجهزة', 'تجهز العلاج'], ch: ['القائد', 'يرتب ويتصل'] };
const HELP = [['doc', 'اسأل الدكتور'], ['cut', 'شيل الغلط'], ['stop', 'وقف الوقت']];
const BEAT = 545; // 110 ضغطة بالدقيقة
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const face = (r, g) => `<svg viewBox="0 0 60 60" aria-hidden="true">${ShiftScenes.face(r, g)}</svg>`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let O = null, root = null, el = null, S = null, tick = 0, last = 0, eye = null, mine = 'pt', howSeen = false;
const $ = q => el.querySelector(q);
const other = g => g === 'female' ? 'male' : 'female';

/* ---------- الأصوات ----------
   مؤقتة: صوت الجهاز + نغمات. إذا انضاف snd/index.json (قائمة ملفات) يشتغل mp3 بدالها. */
let sound = true, ac = null, talkQ = [], talking = false, talkEnd = 0;
const spoken = {};
function tone(f, d = .08, v = .05, t = 'sine', at = 0) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at;
    o.type = t; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
  } catch (e) {}
}
const SFX = {
  ok() { tone(660, .12, .08); tone(880, .2, .08, 'sine', .1); },
  no() { tone(150, .3, .08, 'square'); },
  ring() { for (let i = 0; i < 6; i++) tone(i % 2 ? 950 : 1200, .1, .045, 'square', i * .11); },
  note() { tone(740, .1, .06); tone(990, .16, .06, 'sine', .12); },
  pop() { tone(520, .07, .06); },
  zap() { tone(90, .35, .2, 'sawtooth'); tone(1400, .12, .08, 'square'); },
};
const pickVoice = g => {
  const v = speechSynthesis.getVoices().filter(x => /^ar/i.test(x.lang));
  const re = g === 'female' ? /female|laila|layla|mariam|maryam|zariyah|salma|hoda|amina|fatima/i : /\bmale|maj(e)?d|tarik|tareq|hamed|naayf|shakir/i;
  return { v: v.find(x => re.test(x.name)) || v.find(x => /SA/.test(x.lang)) || v[0], exact: v.some(x => re.test(x.name)) };
};
/* صوت واحد في نفس الوقت، ونفس الجملة ما تنعاد خلال 3 ثواني */
function speak(who, gender, text, role) {
  const now = Date.now();
  if (!sound || now - (spoken[who + text] || 0) < 3000) return;
  spoken[who + text] = now;
  if (talkQ.length < 3) talkQ.push({ gender, text, role });
  nextTalk();
}
function nextTalk() {
  if (talking || !talkQ.length) return;
  const t = talkQ.shift(); talking = true;
  const mate = t.role && el && $(`[data-m=${t.role}]`); if (mate) mate.classList.add('talk');
  let ended = false;
  const end = () => { if (ended) return; ended = true; clearTimeout(talkEnd); talking = false; if (mate) mate.classList.remove('talk'); nextTalk(); };
  talkEnd = setTimeout(end, 1500 + t.text.length * 110);
  try {
    const u = new SpeechSynthesisUtterance(t.text), p = pickVoice(t.gender);
    u.lang = 'ar-SA'; if (p.v) u.voice = p.v;
    u.pitch = p.exact ? 1 : t.gender === 'female' ? 1.35 : .75; u.onend = u.onerror = end; speechSynthesis.speak(u);
  } catch (e) {}
}
function hush() { talkQ = []; talking = false; clearTimeout(talkEnd); try { speechSynthesis.cancel(); } catch (e) {} if (el) el.querySelectorAll('.talk').forEach(x => x.classList.remove('talk')); }

/* ---------- الملفات والاختيار العشوائي ---------- */
const files = {};
const getJSON = f => files[f] || (files[f] = fetch(O.base + 'sc/' + f + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f); return r.json(); }).catch(e => { delete files[f]; throw e; }));
const memKey = () => 'shift-seen-' + (O.uid || 'me');
const readSeen = () => { try { return JSON.parse(localStorage.getItem(memKey())) || []; } catch (e) { return []; } };
let lastSc = null, memSeen = null;
/* ما تتكرر حالة إلا إذا خلص الموجود */
async function randomCase() {
  const all = await getJSON('index'); let seen = (memSeen || readSeen()).filter(x => all.includes(x));
  if (seen.length >= all.length) seen = [];
  let pool = all.filter(x => !seen.includes(x)); if (pool.length > 1) pool = pool.filter(x => x !== lastSc);
  if (pool.length === 1 && pool[0] === lastSc && all.length > 1) pool = all.filter(x => x !== lastSc);
  const id = O.only || pool[Math.floor(Math.random() * pool.length)];
  const sc = await getJSON(id); lastSc = id; memSeen = [...new Set([...seen, id])];
  try { localStorage.setItem(memKey(), JSON.stringify(memSeen)); } catch (e) {}
  return sc;
}

/* ---------- شاشة البداية ---------- */
function home() {
  stop();
  el.innerHTML = `<div class="sn-home"><button class="bkl" data-x="exit">→ رجوع للموقع</button>
  <div class="sn-card"><svg viewBox="0 0 400 150" aria-hidden="true"><rect width="400" height="150" fill="#0f5552"/><path d="M0 104h400v46H0z" fill="#0b3d3b"/><path d="M58 18h284v86H58z" fill="#2f8f86"/><path d="M150 18h100l40 86H110z" fill="#fff3cf" opacity=".22"/><path d="M96 78h208v14H96z" fill="#fff"/><path d="M104 92h8v26h-8zM288 92h8v26h-8z" fill="#7d8f89"/><path d="M150 80q10-20 50-18l92 8v10z" fill="#ff7a59"/><circle cx="134" cy="66" r="14" fill="#dfa67b"/><path d="M120 64q0-15 15-15t14 14q-14-6-29 1z" fill="#1f1512"/><rect x="236" y="24" width="60" height="34" rx="5" fill="#03150f"/><path d="M242 42h12l4-8 6 16 5-8h20" stroke="#4be38a" stroke-width="2.500" fill="none"/>${ROLES.map((r, i) => `<svg x="${304 - i * 134}" y="78" width="62" height="62" viewBox="0 0 60 60">${ShiftScenes.face(r, i % 2 ? O.gender : other(O.gender))}</svg>`).join('')}</svg>
  <div><h1>شفت ممرض</h1><p>ثلاثة ممرضين ومريض واحد. كل واحد يعرف شي، وتنقذونه سوا.</p></div></div>
  <h2>اختر مكانك</h2>
  <div class="sn-seats">${ROLES.map(r => `<button data-seat="${r}" aria-pressed="${r === mine}">${face(r, O.gender)}<b>${SEAT[r][0]}</b><small>${SEAT[r][1]}</small></button>`).join('')}</div>
  <button class="main" data-x="start">ابدأ الشفت</button><p class="err" role="alert"></p>
  <button class="lk" data-x="how">كيف ألعب؟</button></div>`;
  el.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => { mine = b.dataset.seat; el.querySelectorAll('[data-seat]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('[data-x=exit]').onclick = () => { const f = O.onExit; close(); if (f) f(); };
  $('[data-x=start]').onclick = start; $('[data-x=how]').onclick = () => how(() => {});
}
async function start() {
  tone(1, .01, .0001); try { speechSynthesis.getVoices(); } catch (e) {}
  const me = el, b = $('[data-x=start]'), er = $('.err'); if (b) b.disabled = true;
  try { const sc = await randomCase(); if (el === me && el) play(sc); }
  catch (e) { console.error(e); if (el !== me || !el) return; if (b) b.disabled = false; if (er) er.textContent = 'ما قدرنا نحمّل الحالة. تأكد من الإنترنت وجرب مرة ثانية.'; }
}

/* ---------- الشرح ---------- */
const HOW = [
  ['أنتم ثلاثة، والمريض واحد', 'كل واحد في مكان، ويشوف شي ما يشوفه غيره. الأدوار الناقصة يلعبها الكمبيوتر.', () => ROLES.map((r, i) => `<svg x="${206 - i * 92}" y="24" width="76" height="76" viewBox="0 0 60 60">${ShiftScenes.face(r, i % 2 ? O.gender : other(O.gender))}</svg><text x="${244 - i * 92}" y="126" text-anchor="middle" font-size="14" font-weight="700" fill="#fff6e6">${['المريض', 'الأدوية', 'القائد'][i]}</text>`).join('')],
  ['دورك يطلع لك تحت', 'إذا طلع «دورك الآن»، اقرأ السؤال واختر. الشي اللي يلمع داخل الغرفة ينضغط بعد.', () => `<rect x="30" y="16" width="240" height="118" rx="16" fill="#072b2a"/><rect x="168" y="28" width="88" height="25" rx="12" fill="#ff6a48"/><text x="212" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#2a0a02">دورك الآن</text><text x="150" y="76" text-anchor="middle" font-size="15" font-weight="700" fill="#fff6e6">وش الخطوة الأولى؟</text><rect x="154" y="90" width="102" height="32" rx="10" fill="#fff6e6"/><rect x="44" y="90" width="102" height="32" rx="10" fill="#fff6e6"/><text x="205" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#0c2b2a">أقيس السكر</text><text x="95" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#0c2b2a">أركب أكسجين</text>`],
  ['عرفت شي؟ قله لفريقك', 'إذا اكتشفت معلومة، اضغط الزر الأصفر وصوتك يوصل للكل. وإذا مو دورك، أرسل رسالة جاهزة، زميلك يخلص أسرع.', () => `<svg x="196" y="30" width="80" height="80" viewBox="0 0 60 60">${ShiftScenes.face('pt', O.gender)}</svg><rect x="28" y="40" width="156" height="48" rx="16" fill="#ffd166"/><path d="M182 58l16 6-16 8z" fill="#ffd166"/><text x="106" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#0c2b2a">السكر 52، نازل!</text>`],
  ['لا تخلي حياته تخلص', 'الشريط فوق ينزل مع الوقت، والجواب الصح يرفعه. محتار؟ افتح كتاب الحالة على اليمين، والوقت يوقف.', () => `<rect x="26" y="34" width="190" height="22" rx="11" fill="#072b2a"/><rect x="92" y="34" width="124" height="22" rx="11" fill="#5fd38d"/><text x="121" y="88" text-anchor="middle" font-size="15" font-weight="700" fill="#fff6e6">حياة المريض</text><path d="M242 24h58v96h-58q-12 0-12-12V36q0-12 12-12z" fill="#fff6e6"/><path d="M266 52q-8-5-20-3v30q12-2 20 3 8-5 20-3V49q-12-2-20 3z" fill="#ff6a48"/><text x="266" y="106" text-anchor="middle" font-size="14" font-weight="700" fill="#0c2b2a">كتاب</text>`],
];
function overlay(html) { const d = document.createElement('div'); d.className = 'sn-ov'; d.innerHTML = `<div role="dialog">${html}</div>`; el.append(d); return d; }
function how(done, i = 0) {
  const h = HOW[i], end = i === HOW.length - 1;
  const d = overlay(`<svg viewBox="0 0 300 150" font-family="Readex Pro,Tahoma" direction="rtl" aria-hidden="true"><path d="M0 0h300v150H0z" fill="#2b827b"/>${h[2]()}</svg><h2>${h[0]}</h2><p>${h[1]}</p><div class="sn-dots">${HOW.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><button class="sn-go">${end ? 'فهمت، يلا' : 'التالي'}</button>${end ? '' : '<button class="skip">تخطي الشرح</button>'}`);
  const fin = () => { d.remove(); howSeen = true; try { localStorage.setItem('shift-how', '1'); } catch (e) {} done(); };
  d.querySelector('.sn-go').onclick = () => { if (end) return fin(); d.remove(); how(done, i + 1); };
  const s = d.querySelector('.skip'); if (s) s.onclick = fin;
}

/* ---------- محرك الجولة ----------
   كل الأفعال تمر من choose / share / quick باسم الدور، سواء من لاعب أو كمبيوتر.
   كذا في الأونلاين المضيف يستقبل نفس الأفعال من الأجهزة الثانية. */
function play(sc) {
  stop();
  const f = {}, n = {};
  ROLES.forEach(r => n[r] = r === mine ? { name: 'أنت', g: O.gender, bot: false } : { name: 'كمبيوتر', g: other(O.gender), bot: true });
  S = { sc, step: 0, life: sc.life, f, k: {}, facts: [], who: n, phase: 'hand', clock: 0, q: [], held: 1, freeze: 0, miss: 0, right: 0, used: {}, low: false, cut: [], sentQ: {}, order: sc.steps[0].options, called: true };
  el.innerHTML = `<div class="sn-play"><div class="sn-hud"><div class="r"><span>${esc(sc.bar)}</span><div class="sn-bar"><i></i></div><b class="ln"></b><button data-x="snd"></button><button data-x="quit">خروج</button></div>
  <div class="sn-mates">${ROLES.map(r => `<div data-m="${r}" class="${r === mine ? 'me' : ''}">${face(r, n[r].g)}<span><b>${esc(sc.roles[r].short)}</b>${n[r].name}</span></div>`).join('')}</div></div>
  <div class="sn-room"><div class="scene"></div><div class="sn-bubs" aria-live="polite"></div><div class="sn-tip" aria-live="polite"></div>
  <button class="sn-bk"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 9Q13 4 4 6v26q9-2 16 3 7-5 16-3V6q-9-2-16 3z" fill="#ff6a48"/><path d="M20 9v26M9 13q4 0 7 2M9 20q4 0 7 2M31 13q-4 0-7 2M31 20q-4 0-7 2" stroke="#fff6e6" stroke-width="2.400" fill="none"/></svg>كتاب<br>الحالة</button></div>
  <div class="sn-dock"></div>
  <div class="sn-book" role="dialog" aria-label="كتاب الحالة"><div><button class="sn-go">رجوع للحالة</button><h2>${esc(sc.book.title)}</h2><p>${esc(sc.book.what)}</p><h3>كيف تعرفه؟</h3><div class="sg">${sc.book.signs.map(x => `<span>${esc(x)}</span>`).join('')}</div><h3>وش تسوي؟</h3><ol>${sc.book.todo.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="al"><b>انتبه</b><br>${esc(sc.book.warn)}</div><p>الوقت واقف وأنت تقرأ.</p></div></div></div>`;
  const snd = $('[data-x=snd]'), lab = () => { snd.textContent = sound ? 'الصوت: شغال' : 'الصوت: مقفل'; snd.setAttribute('aria-pressed', sound); };
  lab(); snd.onclick = () => { sound = !sound; if (!sound) hush(); lab(); };
  $('[data-x=quit]').onclick = () => { hush(); home(); };
  const book = $('.sn-book'); $('.sn-bk').onclick = () => { S.held++; book.classList.add('on'); book.querySelector('.sn-go').focus(); };
  const shut = () => { if (!book.classList.contains('on')) return; book.classList.remove('on'); S.held--; };
  book.querySelector('.sn-go').onclick = shut; book.onclick = e => { if (e.target === book) shut(); };
  eye = new ResizeObserver(fit); eye.observe($('.scene'));
  draw();
  const hand = () => {
    const h = sc.handover, d = overlay(`<h2>${esc(h.title)}</h2><p class="big">${esc(h.text)}</p><p><b>مكانك:</b> ${esc(sc.roles[mine].place)}، ${esc(sc.roles[mine].job)}.</p><p><b>المطلوب:</b> ${esc(h.goal)}</p><button class="sn-go">${esc(h.go)}</button>`);
    d.querySelector('button').onclick = () => { d.remove(); S.held--; patient('start'); turn(); };
  };
  try { howSeen = howSeen || !!localStorage.getItem('shift-how'); } catch (e) {}
  howSeen ? hand() : how(hand);
  last = performance.now(); tick = setInterval(loop, 100);
}
function stop() { if (eye) eye.disconnect(); clearInterval(tick); tick = 0; hush(); if (S) S.phase = 'over'; S = null; }

/* الخطوة الحالية، وإذا المريض فقد وعيه ناخذ النسخة البديلة */
function cur() { const s = S.sc.steps[S.step]; return s && S.f.fainted && s.alt ? { ...s, ...s.alt } : s; }
const after = (sec, fn) => S.q.push({ t: S.clock + sec, fn });

function loop() {
  const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
  if (!S || S.held > 0 || document.hidden) return;
  S.clock += dt;
  const me = S, due = S.q.filter(x => x.t <= S.clock); if (due.length) { S.q = S.q.filter(x => x.t > S.clock); for (const x of due) { x.fn(); if (S !== me) return; } }
  if (S.phase === 'over' || S.phase === 'hand') return;
  if (S.phase === 'ask' || (S.phase === 'share' && !S.who[cur().role].bot)) {
    if (S.freeze > 0) { S.freeze -= dt; if (S.freeze <= 0) { S.freeze = 0; tip('رجع الوقت'); } }
    else S.life -= dt * (S.who[cur().role].bot ? .3 : .55);
  }
  const w = $('.sn-wait i'); if (w && S.botT) w.style.transform = `scaleX(${Math.min(1, 1 - (S.botAt - S.clock) / S.botT)})`;
  if (S.clock - (S.beepAt || 0) > 60 / vit().hr * (S.sc.set === 'ward' ? 1 : 1e9)) { S.beepAt = S.clock; if (!talking) tone(S.low ? 1100 : 820, .05, .014); }
  const fa = S.sc.faint;
  if (fa && !S.f.fainted && S.phase === 'ask' && S.step >= fa.from && S.step <= fa.until && S.life < fa.below) {
    S.f.fainted = S.f.out = 1; S.k.out = 1; S.facts = S.facts.filter(x => x !== 'واعي ويبلع'); S.life = Math.max(S.life, fa.below - 1); hush(); SFX.ring(); turn(); tip(fa.text, 'ev'); return;
  }
  life();
}
const vit = () => (S.sc.vitals || [{ hr: 80, spo2: 98 }]).filter(v => !v.if || S.f[v.if]).pop();
function life() {
  if (S.life <= 0) { finish(false); return; }
  const low = S.life < 35, v = Math.round(S.life);
  $('.sn-bar i').style.transform = `scaleX(${S.life / 100})`; $('.ln').textContent = v + '%';
  if (low !== S.low) { S.low = low; $('.sn-play').classList.toggle('low', low); if (low) SFX.ring(); scene(); }
}

function turn() {
  const st = cur(), bot = S.who[st.role].bot;
  Object.assign(S, { phase: 'ask', called: !st.first, cut: [], hint: false, order: shuffle(st.options), q: [], at: S.clock, cp: 0, lt: 0, botT: 0, sentQ: {} });
  draw();
  if (st.event) { tip(st.event.text, 'ev'); SFX[st.event.sound] && SFX[st.event.sound](); }
  if (st.cpr) metro();
  if (!bot) { after(st.cpr ? 25 : 12, () => { if (S.phase === 'ask' && !st.cpr) { S.hint = true; draw(); } }); return; }
  S.botT = st.cpr ? 7 : 4.5; S.botAt = S.clock + S.botT; botGo();
}
function botGo() { const n = S.step, st = cur(); after(S.botAt - S.clock, () => { if (S.phase !== 'ask' || S.step !== n) return; if (S.clock < S.botAt - .05) return; const o = st.options.find(x => x.ok); if (st.first) { S.called = true; speak(st.role, S.who[st.role].g, st.first.text, st.role); } choose(st.role, o.id); }); }
/* نبضة الضغطات */
function metro() {
  const n = S.step, go = () => { if (S.phase !== 'ask' || S.step !== n) return; tone(1050, .05, .05); if (S.who[cur().role].bot) push(); after(BEAT / 1000, go); };
  after(.6, go);
}
function push() { const r = $('.sn-room'); r.classList.add('push'); tone(120, .09, .1); setTimeout(() => r.classList.remove('push'), 130); }

/* اختيار من لاعب أو كمبيوتر */
function choose(role, id) {
  const st = cur(); if (!st || S.phase !== 'ask' || st.role !== role) return;
  const o = st.options.find(x => x.id === id), me = S.who[role]; if (!o || S.cut.includes(id)) return;
  if (!st.cpr) speak(role, me.g, o.say || o.text, role);
  if (!o.ok) {
    if (me.bot) return;
    S.miss++; S.life -= 8; S.cut.push(id); SFX.no(); if (S.life <= 0) return finish(false);
    draw(); tip('لا. ' + o.no, 'bad'); return;
  }
  SFX.ok(); S.life = Math.min(100, S.life + (S.clock - S.at < 8 ? 9 : 7)); if (!me.bot) S.right++;
  Object.assign(S.f, st.set || {}); S.phase = 'share'; S.q = []; S.done = o; draw();
  if (!st.cpr) bubble(role, o.text);
  if (me.bot) after(2.6, () => share(role)); else after(9, () => { if (S.phase === 'share') { S.hint = true; draw(); } });
}
/* مشاركة المعلومة مع الفريق */
function share(role) {
  const st = cur(); if (!st || S.phase !== 'share' || st.role !== role) return;
  const h = st.share; S.phase = 'next'; S.q = []; S.k = { ...S.f };
  S.facts = S.facts.filter(x => x !== h.drop); S.facts.push(h.fact);
  if (h.sound === 'zap') { SFX.zap(); const r = $('.sn-room'); r.classList.add('flash'); setTimeout(() => r.classList.remove('flash'), 550); } else SFX.pop();
  draw(); bubble(role, h.text); speak(role, S.who[role].g, h.say || h.text, role);
  if (st.say) after(1.6, () => patient(st.say));
  after(st.say ? 4.6 : 2.8, () => {
    S.step++;
    if (cur()) return turn();
    S.phase = 'over'; draw(); patient('end'); after(4.2, () => finish(true));
  });
}
/* رسالة جاهزة: تخلي زميلك الكمبيوتر يخلص أسرع */
function quick(role, text) {
  if (S.phase !== 'ask' || S.sentQ[text]) return; S.sentQ[text] = 1;
  bubble(role, text); speak(role, S.who[role].g, text, role); SFX.pop();
  const st = cur(); if (S.who[st.role].bot && S.botAt - S.clock > 1.2) { S.botAt = Math.max(S.clock + 1.2, S.botAt - 1.3); botGo(); }
  dock();
}
function help(k) {
  if (S.used[k] || S.phase !== 'ask') return; S.used[k] = 1; const st = cur(); SFX.note();
  if (k === 'cut') { const w = st.options.filter(o => !o.ok && !S.cut.includes(o.id)); S.cut.push(...shuffle(w).slice(0, Math.max(1, Math.min(2, w.length - 1))).map(o => o.id)); }
  if (k === 'stop') S.freeze = 10;
  draw(); tip(k === 'doc' ? 'الدكتور: ' + st.hint : k === 'cut' ? 'السينيور شال لك خيار غلط' : 'الوقت واقف 10 ثواني');
}
/* ضغط على شي داخل المشهد */
function touch(id) {
  if (S.phase === 'over') return;
  const st = cur(), my = st.role === mine && S.phase === 'ask';
  if (my && st.first && !S.called) { if (id === st.first.id) return dial(); }
  else if (my && !st.cpr && st.options.some(o => o.id === id)) return choose(mine, id);
  if (my && st.cpr && id === 'cpr') return hit();
  if (id === 'sick') return patient(S.f.out ? null : S.f.well ? 'better' : 'tap');
  const t = (S.sc.info[mine] || {})[id]; if (t) { SFX.pop(); tip(t.replace(/\{(\w+)\}/g, (m, k) => vit()[k] ?? '')); }
}
function dial() { S.called = true; speak(mine, S.who[mine].g, cur().first.text, mine); bubble(mine, cur().first.text); tone(440, .3, .05); tone(440, .3, .05, 'sine', .5); draw(); }
function hit() {
  const st = cur(); if (!st || S.phase !== 'ask' || !st.cpr || S.held > 0) return;
  const now = performance.now(), d = now - S.lt; S.lt = now; const free = S.cp === 0 || d > 1500, g = free || (d > 430 && d < 680);
  if (g) { S.cp++; S.life = Math.min(100, S.life + .35); } push();
  $('.cl').textContent = `${S.cp} من ${st.cpr}`; $('.ct').textContent = free ? 'كمل كذا' : g ? 'ممتاز!' : d <= 430 ? 'أبطأ شوي' : 'أسرع شوي';
  if (S.cp >= st.cpr) choose(mine, 'cpr');
}

/* ---------- الرسم ---------- */
function scene() {
  const st = S.phase === 'over' ? null : cur(), v = vit(), box = $('.scene');
  box.innerHTML = ShiftScenes.draw({ S, sc: S.sc, f: S.f, k: S.k, st, role: mine, low: S.low, hr: v.hr, spo2: v.spo2, esc });
  fit();
  const my = st && st.role === mine && S.phase === 'ask';
  box.querySelectorAll('.hs').forEach(e => {
    const a = e.dataset.a, opt = my && (st.first && !S.called ? a === st.first.id : st.options.some(o => o.id === a));
    e.classList.toggle('opt', !!opt); e.classList.toggle('cut', !!(opt && S.cut.includes(a)));
    e.classList.toggle('hint', !!(opt && S.hint && (st.first && !S.called || st.options.find(o => o.id === a).ok)));
    e.onclick = () => touch(a); e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(a); } };
  });
}
/* نقص المشهد حول الجزء المهم إذا المكان ضيق */
function fit() {
  const b = el && $('.scene'), v = b && b.querySelector('svg'); if (!v || !S || !b.clientWidth) return;
  const h = 400 * b.clientHeight / b.clientWidth; if (h >= 540) return v.setAttribute('viewBox', '0 0 400 540');
  v.setAttribute('viewBox', `0 ${Math.max(0, Math.min(540 - h, ShiftScenes.focus(S.sc.set, mine, S.f) - h / 2))} 400 ${h}`);
}
function dock() {
  const d = $('.sn-dock'), over = S.phase === 'over', st = over ? null : cur(), my = st && st.role === mine, w = st && S.sc.roles[st.role].who;
  const facts = `<div class="sn-facts"><em>اللي نعرفه:</em>${S.facts.length ? [...S.facts].reverse().map(x => `<span>${esc(x)}</span>`).join('') : '<em>للحين ولا شي</em>'}</div>`;
  const head = (t, c = '') => `<div class="sn-st"><b class="${c}">${t}</b><span>${st ? `خطوة ${S.step + 1} من ${S.sc.steps.length}` : ''}</span></div>`;
  if (over) { d.innerHTML = facts + head('خلصنا', 'ok') + `<p class="sn-ask">${esc(S.sc.done)}</p>`; return; }
  if (S.phase === 'share' || S.phase === 'next') {
    d.innerHTML = facts + head('صح!', 'ok') + `<p class="sn-ask">${esc(st.why)}</p>` + (my && S.phase === 'share' ? `<div class="sn-opts"><button class="say"><small>قل لفريقك</small>${esc(st.share.text)}</button></div>` : '');
    const b = d.querySelector('.say'); if (b) b.onclick = () => share(mine); return;
  }
  if (!my) {
    d.innerHTML = facts + head('دور ' + esc(w)) + `<p class="sn-ask">زميلك ${esc(st.doing)}…</p><div class="sn-wait"><i style="transform:scaleX(0)"></i></div><div class="sn-q">${S.sc.quick[mine].map(t => `<button ${S.sentQ[t] ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>`;
    d.querySelectorAll('.sn-q button').forEach((b, i) => b.onclick = () => quick(mine, S.sc.quick[mine][i])); return;
  }
  const opts = st.first && !S.called ? [{ ...st.first, ok: true, dial: 1 }] : S.order, short = opts.length > 1 && opts.every(o => o.text.length < 21);
  d.innerHTML = facts + head('دورك الآن', 'me') + `<p class="sn-ask">${esc(st.first && !S.called ? st.firstAsk : st.ask)}</p>` + (st.cpr
    ? `<div class="sn-opts"><div class="sn-cw"><span class="cl">${S.cp} من ${st.cpr}</span><span class="ct">مع النبضة</span></div><button class="cpr">اضغط</button></div>`
    : `<div class="sn-opts ${short ? 'two' : ''}">${opts.map(o => `<button data-o="${o.id}" class="${S.cut.includes(o.id) ? 'cut' : ''} ${S.hint && o.ok ? 'hint' : ''}">${esc(o.text)}</button>`).join('')}</div>`
    + (st.first && !S.called ? '' : `<div class="sn-help">${HELP.map(([k, t]) => `<button data-h="${k}" ${S.used[k] ? 'disabled' : ''}>${t}</button>`).join('')}</div>`));
  d.querySelectorAll('[data-o]').forEach(b => b.onclick = () => st.first && !S.called ? dial() : choose(mine, b.dataset.o));
  d.querySelectorAll('[data-h]').forEach(b => b.onclick = () => help(b.dataset.h));
  const c = d.querySelector('.cpr'); if (c) { c.onpointerdown = e => { e.preventDefault(); hit(); }; c.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); hit(); } }; }
}
function draw() {
  const st = S.phase === 'over' ? null : cur();
  dock(); scene(); el.querySelectorAll('[data-m]').forEach(m => m.classList.toggle('turn', !!st && S.phase !== 'hand' && m.dataset.m === st.role));
  $('.sn-bar i').style.transform = `scaleX(${Math.max(0, S.life) / 100})`; $('.ln').textContent = Math.max(0, Math.round(S.life)) + '%';
}
const fade = (n, ms) => setTimeout(() => n.remove(), ms);
function bubble(role, text) { const b = $('.sn-bubs'); b.innerHTML = ''; const p = document.createElement('p'); p.className = 'sn-bub ' + role; p.style.gridColumn = ROLES.indexOf(role) + 1; p.textContent = text; b.append(p); fade(p, 3600); }
function tip(text, c = '') { const b = $('.sn-tip'); b.innerHTML = ''; const p = document.createElement('p'); p.className = c; p.textContent = text; b.append(p); fade(p, c === 'bad' ? 4200 : 3400); }
/* المريض أو الناس حوله: يتكلم في لحظات محددة أو إذا انضغط عليه */
function patient(k) {
  const t = k && S.sc.says[k], p = S.sc.patient; if (!t) return;
  el.querySelectorAll('.sn-say').forEach(x => x.remove());
  const near = S.sc.set === 'ward' && mine === 'pt', b = document.createElement('p'); b.className = 'sn-say' + (near ? '' : ' far'); b.textContent = near ? t : `${p.name}: ${t}`;
  $('.sn-room').append(b); fade(b, 4200); speak('patient', p.gender, t);
}

/* ---------- النتيجة ---------- */
function finish(win) {
  const s = S, sc = s.sc; clearInterval(tick); tick = 0; s.phase = 'over'; if (win) SFX.ok(); else hush();
  const n = !win ? 0 : s.miss === 0 && s.life > 60 ? 3 : s.life > 40 && s.miss < 4 ? 2 : 1;
  const T = r => r === mine ? (win && !s.miss ? 'يد ثابتة، ولا غلطة' : win ? sc.titles[r] : 'ما يستسلم') : sc.titles[r];
  el.innerHTML = `<div class="sn-end"><h1>${esc(win ? sc.win : sc.lose)}</h1><p>${win ? `خلصت الحالة وحياته ${Math.round(s.life)}%.` : 'الفريق الثاني استلمه. الشفت الجاي أحسن.'}</p>
  <div class="sn-stars" role="img" aria-label="${n} من 3 نجوم">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.100L12 17.900l-6.300 3.500L7 14.300l-5.200-5 7.100-.9z" fill="${i < n ? '#ffd166' : '#145e59'}"/></svg>`).join('')}</div>
  <div class="c"><h2>ألقاب الفريق</h2>${ROLES.map(r => `<div class="t">${face(r, s.who[r].g)}<span><b>${r === mine ? esc(O.name || 'أنت') : 'كمبيوتر'}</b><br>${esc(T(r))}</span></div>`).join('')}</div>
  <div class="c"><h2>طلعتوا بثلاث</h2><ul>${sc.learn.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <button class="sn-go" data-x="start">شفت ثاني</button><p class="err" role="alert"></p><button class="alt" data-x="home">رجوع</button></div>`;
  S = null; $('[data-x=start]').onclick = () => { hush(); start(); }; $('[data-x=home]').onclick = home;
}

/* ---------- الفتح والإغلاق ---------- */
function close() { stop(); if (root) root.remove(); root = el = null; document.documentElement.style.overflow = ''; }
window.Shift = {
  open(o) {
    close(); O = Object.assign({ base: 'shift/', gender: 'female', name: '', uid: '' }, o); memSeen = null;
    root = document.createElement('div'); root.className = 'sn'; root.innerHTML = '<div class="sn-app"></div>'; document.body.append(root); el = root.firstChild;
    document.documentElement.style.overflow = 'hidden'; home();
  },
  close,
};
}
