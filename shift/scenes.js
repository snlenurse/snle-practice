/* رسم المشاهد. كل "set" فيه مشهد لكل دور: pt / med / ch.
   المشهد دالة تاخذ x = { S, sc, f, k, low, hr, spo2, esc } وترجع SVG.
   f = وضع الحالة الحقيقي، k = اللي يعرفه الفريق (بعد المشاركة). */
{
const T = 'font-family="Readex Pro,Tahoma" text-anchor="middle"';
let X = null;
/* مكان ينضغط: id، مكان النقطة، الاسم، والرسم */
const hs = (id, x, y, t, art = '', w = 0) => {
  w = w || t.length * 7.6 + 24;
  return `<g class="hs" data-a="${id}" tabindex="0" role="button" aria-label="${X.esc(t)}">${art}<circle class="ring" cx="${x}" cy="${y}" r="10"/><circle class="dot" cx="${x}" cy="${y}" r="6"/><rect class="tg" x="${x - w / 2}" y="${y + 11}" width="${w}" height="23" rx="11.5"/><text x="${x}" y="${y + 27}">${X.esc(t)}</text></g>`;
};
const svg = (d, body) => `<svg viewBox="0 0 400 540" preserveAspectRatio="xMidYMid slice"><defs>
<radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#031d1c" stop-opacity="0"/><stop offset="1" stop-color="#031d1c" stop-opacity=".55"/></radialGradient>
<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d3dfe0"/></linearGradient>
${d}</defs>${body}<rect width="400" height="540" fill="url(#vg)" pointer-events="none"/></svg>`;

/* ---------- القسم ---------- */
const wardDefs = `
<linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17544f"/><stop offset=".55" stop-color="#2f8f86"/><stop offset="1" stop-color="#256f69"/></linearGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a99a7b"/><stop offset="1" stop-color="#dcc9a4"/></linearGradient>
<linearGradient id="nt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2340"/><stop offset="1" stop-color="#2d5c78"/></linearGradient>
<linearGradient id="ct" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8463"/><stop offset=".35" stop-color="#e2573a"/><stop offset=".6" stop-color="#ff7a59"/><stop offset="1" stop-color="#c9432a"/></linearGradient>
<linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab8f"/><stop offset="1" stop-color="#d9583b"/></linearGradient>
<linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5d5e4"/><stop offset="1" stop-color="#6fafc4"/></linearGradient>
<linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead0"/><stop offset="1" stop-color="#d9c49b"/></linearGradient>
<radialGradient id="lt" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
<radialGradient id="sk" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#5a2a14" stop-opacity=".25"/></radialGradient>`;
const room = () => `<rect width="400" height="332" fill="url(#wl)"/>
<path d="M0 0h400v46H0z" fill="#123f3c"/><path d="M120 22h160l14 24H106z" fill="#fff6dc"/><path d="M106 46h188l70 290H36z" fill="url(#lt)" opacity=".5"/>
<path d="M0 262h400v6H0z" fill="#0f4d49" opacity=".55"/><path d="M0 268h400v60H0z" fill="#1c625c" opacity=".55"/>
<path d="M0 326h400v214H0z" fill="url(#fl)"/><path d="M0 326h400v9H0z" fill="#0f3f3b"/>
<g stroke="#8f7f5e" stroke-width="1.5" opacity=".45"><path d="M0 372h400M0 428h400M0 498h400M160 335L88 540M200 335v205M240 335l72 205M110 335L-40 500M290 335l150 165"/></g>`;

const wardPt = () => {
  const { f, low, hr, spo2, sc } = X, out = f.out, well = f.well, sick = !well;
  const skin = well ? '#dfa67b' : out ? '#cbbda9' : low ? '#d0bba2' : '#dcb795', lip = well ? '#a4543f' : out ? '#8c7f86' : '#a77a6b';
  const eyes = out ? '<path d="M90 312q7 5 13 0M112 312q7 5 13 0" stroke="#1c1310" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : `<g class="eyes"><ellipse cx="97" cy="311" rx="5.4" ry="${low ? 2.6 : 4.4}" fill="#fff"/><ellipse cx="119" cy="311" rx="5.4" ry="${low ? 2.6 : 4.4}" fill="#fff"/><circle cx="98.5" cy="311.5" r="${low ? 2.4 : 3}" fill="#1c1310"/><circle cx="120.5" cy="311.5" r="${low ? 2.4 : 3}" fill="#1c1310"/></g>`;
  const sweat = sick ? '<g fill="#bdeefa" stroke="#7cc6da" stroke-width=".6"><path class="drip" d="M82 296q-5 8 0 9t0-9z"/><path class="drip d2" d="M132 292q-5 8 0 9t0-9z"/><path class="drip d3" d="M136 316q-5 8 0 9t0-9z"/></g>' : '';
  const body = `<path class="chest" d="M112 350q20-34 58-22l42 48H104z" fill="url(#gw)"/><path d="M128 330q10 12 24 6" stroke="#4f93aa" stroke-width="3" fill="none"/>
<g fill="#fff" opacity=".45"><circle cx="142" cy="352" r="2"/><circle cx="160" cy="342" r="2"/><circle cx="172" cy="358" r="2"/><circle cx="126" cy="362" r="2"/></g>
<path d="M146 374q12-28 64-26l146 14q8 4 8 32H146z" fill="url(#bl)"/><path d="M146 380q10-12 64-12l154 8v9q-90-8-150-6-40 0-68 10z" fill="#fff" opacity=".85"/>
<path d="M210 392q30-18 60-8M282 392q30-10 62-2" stroke="#b8462c" stroke-width="2.5" fill="none" opacity=".6"/>
<path d="M168 334q36 6 54 34l-11 11q-26-23-52-27z" fill="${skin}"/><path d="M168 334q36 6 54 34l-11 11q-26-23-52-27z" fill="url(#sk)"/><path d="M190 345l12 9-6 8-12-9z" fill="#fff"/>
<path d="M208 368q14-4 18 6 2 9-10 10-12-2-8-16z" fill="${skin}"/><path d="M215 372l9 3M213 377l9 3" stroke="#8f5f45" stroke-width="1.3"/>
<path d="M96 336h32v24H94z" fill="${skin}"/><path d="M96 342q16 10 32 0v10q-16 8-32 0z" fill="#7a4a30" opacity=".35"/>
<ellipse cx="77" cy="314" rx="5" ry="8" fill="${skin}"/><ellipse cx="107" cy="311" rx="29" ry="33" fill="${skin}"/><ellipse cx="107" cy="311" rx="29" ry="33" fill="url(#sk)"/>
<path d="M77 312q-7-42 32-42 35 0 27 36-3-15-12-18-22 5-37-1-8 6-10 25z" fill="#1f1512"/><path d="M84 281q14-12 34-6" stroke="#4d3a33" stroke-width="2.5" fill="none"/>
<path d="M80 322q4 26 27 28 23-1 28-28-7 9-14 6-13-6-26 0-9 2-15-6z" fill="#1f1512"/>
${out ? `<path d="M100 335q7 4 15 0" stroke="${lip}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<g class="mouth"><path d="M98 ${well ? 333 : 337}q10 ${well ? 8 : -6} 19 0" stroke="${lip}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`}
<path d="M108 314q5 8-2 9" stroke="#8f5f45" stroke-width="2" fill="none"/>${eyes}
<path d="M89 ${well || out ? 302 : 303}l13 ${well || out ? -1 : -5}M127 ${well || out ? 302 : 303}l-13 ${well || out ? -1 : -5}" stroke="#1f1512" stroke-width="3.4" stroke-linecap="round"/>${sweat}`;
  const ecg = 'M73 128h14l4-5 5 5h7l4-17 6 28 5-11h9l5-6 5 6h24';
  return svg(wardDefs, `${room()}
<g><path d="M232 80h126v136H232z" fill="#efe3c8"/><path d="M240 88h110v120H240z" fill="url(#nt)"/><circle cx="322" cy="112" r="10" fill="#ffeebd"/><circle cx="322" cy="112" r="19" fill="#ffeebd" opacity=".16"/><g fill="#fff" opacity=".8"><circle cx="258" cy="104" r="1"/><circle cx="282" cy="118" r="1.2"/><circle cx="300" cy="98" r="1"/></g><path d="M240 208v-36h18v-18h20v26h16v-40h22v30h14v-14h20v52z" fill="#081a2b"/><g fill="#ffd166"><path d="M262 162h4v5h-4zM270 174h4v5h-4zM300 150h4v5h-4zM308 164h4v5h-4zM300 178h4v5h-4zM336 178h4v5h-4z"/></g><path d="M293 88h4v120h-4z" fill="#efe3c8"/><path d="M226 214h138v8H226z" fill="#fff6e6"/></g>
<path d="M340 50h60v8h-60z" fill="#dfe7e2"/><path d="M350 57q16 66 5 140t8 178h40V57z" fill="url(#ct)"/><path d="M372 57q9 90 1 170t6 148M390 57q-6 100 2 318" stroke="#a83722" stroke-width="3" fill="none" opacity=".5"/>
<path d="M14 214h196v34H14z" fill="#e9efe9"/><path d="M14 214h196v7H14z" fill="#fff"/><path d="M14 246h196v5H14z" fill="#0f3f3b" opacity=".4"/><g><circle cx="98" cy="234" r="6" fill="#8fd9ee"/><circle cx="120" cy="234" r="6" fill="#ffd166"/><path d="M146 228h14v12h-14zM168 228h14v12h-14z" fill="#b9c9c2"/><circle cx="196" cy="234" r="5" fill="#ff6a48"/></g>
${hs('o2', 48, 150, 'أكسجين', `<rect x="6" y="160" width="68" height="88" fill="transparent"/><path d="M26 206h28v32H26z" fill="#e8fff4"/><path d="M26 222h28v16H26z" fill="#8fd9ee"/><circle cx="40" cy="198" r="10" fill="#2f9e5e"/><path d="M40 191v7l5 3" stroke="#fff" stroke-width="2" fill="none"/><path d="M40 238q4 34 30 42" stroke="#d6f5e6" stroke-width="3" fill="none"/>`, 64)}
<g transform="translate(14 -4)">${hs('mon', 118, 184, 'المونيتر', `<path d="M112 176h10v42h-10z" fill="#0c2b2a"/><rect x="62" y="92" width="112" height="88" rx="10" fill="#d9e2df"/><rect x="66" y="96" width="104" height="80" rx="7" fill="#0c2b2a"/><rect x="71" y="101" width="94" height="66" rx="3" fill="#03150f"/><path d="M71 112h94M71 123h94M71 134h94M71 145h94M88 101v66M105 101v66M122 101v66M139 101v66" stroke="#0d3a2d" stroke-width=".7"/><path class="ecg" d="${ecg}" stroke="${low || out ? '#ff6a48' : '#4be38a'}" stroke-width="2.4" fill="none"/><g font-family="Readex Pro,Tahoma" direction="ltr"><text x="76" y="162" style="fill:${low || out ? '#ff8b70' : '#4be38a'};font-size:20px;font-weight:700;text-anchor:start;direction:ltr">${hr}</text><text x="160" y="162" style="fill:#8fd9ee;font-size:15px;text-anchor:end;direction:ltr">${spo2}%</text></g>`)}</g>
<path d="M206 78h5v352h-5z" fill="#cfd8d6"/><path d="M194 78h30v5h-30zM188 428h41v6h-41z" fill="#cfd8d6"/><path d="M197 88h24v50q-12 12-24 0z" fill="#e9fbf6" opacity=".95"/><path d="M197 108h24v30q-12 12-24 0z" fill="#8fd9ee"/><path d="M201 94h10v9h-10z" fill="#fff"/><path d="M209 146v12q4 70-6 128 0 40-10 62" stroke="#e9fbf6" stroke-width="2" fill="none"/><rect x="205" y="147" width="8" height="15" rx="3" fill="#e9fbf6"/><circle class="drip" cx="209" cy="150" r="2.4" fill="#5fc3e6"/>
<ellipse cx="204" cy="474" rx="176" ry="12" fill="#4a3f2a" opacity=".4"/>
<path d="M32 252q0-12 12-12h12v204H32z" fill="url(#wd)"/><path d="M354 326h16v116h-16z" fill="url(#wd)"/><path d="M44 392h320v14H44z" fill="#fff"/><path d="M44 404h320v24H44z" fill="#93a9a3"/><path d="M58 426h10v40H58zM344 426h10v40h-10z" fill="#6f827c"/><circle cx="63" cy="468" r="8" fill="#17302e"/><circle cx="349" cy="468" r="8" fill="#17302e"/><circle cx="63" cy="468" r="3" fill="#b9c9c2"/><circle cx="349" cy="468" r="3" fill="#b9c9c2"/>
<path d="M56 374l66-86 46 26 26 60h170v22H56z" fill="url(#bk)"/><path d="M62 318q4-36 46-34 40 2 36 32l-32 40q-46-4-50-38z" fill="#fff"/><path d="M66 322q8 26 40 30" stroke="#c3d2d2" stroke-width="3" fill="none"/>
<g class="${sick && !out ? 'shake' : ''}">${hs('sick', 160, 366, sc.patient.name, body)}</g>
<path d="M238 408h108" stroke="#dfe7e2" stroke-width="6" stroke-linecap="round"/><path d="M250 408v18M334 408v18" stroke="#dfe7e2" stroke-width="5"/>
${hs('glu', 312, 444, 'جهاز السكر', `<path d="M268 432h96v9h-96z" fill="#fff6e6"/><path d="M276 441h80v52h-80z" fill="#c9d8d0"/><path d="M270 493h92v5h-92z" fill="#6f827c"/><g transform="translate(8 82)"><rect x="286" y="300" width="42" height="52" rx="10" fill="#123c5a"/><rect x="291" y="306" width="32" height="24" rx="4" fill="#d3f6e3"/><text x="307" y="324" style="fill:#0c2b2a;font-size:16px;font-weight:700">${f.sugar || '--'}</text><circle cx="307" cy="342" r="4.5" fill="#ff6a48"/></g><path d="M338 420h20v12h-20z" fill="#fff"/><path d="M342 416h12v6h-12z" fill="#ff6a48"/>`, 92)}
${f.drank && !f.well ? '<path d="M276 404h24l-3 28h-18z" fill="#fff" opacity=".7"/><path d="M278 420h20l-1 12h-18z" fill="#ff9f1c"/>' : ''}`);
};

/* أدوات صينية الأدوية: ترسم حول (0,0) */
const TRAY = {
  ins: ['إنسولين', '<rect x="-20" y="-30" width="22" height="44" rx="4" fill="#e9fbf6"/><path d="M-20-12h22v22h-22z" fill="#8fc7d8"/><path d="M-18-38h18v10h-18z" fill="#ff6a48"/><path d="M-17-6h16v10h-16z" fill="#fff"/><path d="M10-34h8v38h-8z" fill="#fff"/><path d="M10-20h8v14h-8z" fill="#ffd166"/><path d="M13 4h2v12h-2z" fill="#7d8f89"/>'],
  jui: ['عصير 15 g', '<path d="M-20-32h38l-5 48h-28z" fill="#fff" opacity=".85"/><path d="M-18-18h34l-4 34h-26z" fill="#ff9f1c"/><path d="M-18-18h34v4h-34z" fill="#ffc46b"/><path d="M4-20l10-28" stroke="#ff6a48" stroke-width="5" stroke-linecap="round"/><circle cx="-16" cy="-30" r="9" fill="#ffb347" stroke="#fff" stroke-width="2"/>'],
  cho: ['شوكولاتة', '<path d="M-32-18h64v32h-64z" fill="#4e2b1b"/><path d="M-32-18h28v32h-28z" fill="#ffd166"/><path d="M8-16v28M20-16v28M-4-2h36" stroke="#321a10" stroke-width="2"/><path d="M-6-18l5 5-5 6 5 6-5 7 5 8h-6v-32z" fill="#fff" opacity=".8"/>'],
  d50: ['D50 وريد', '<path d="M-18-44h36v44q-18 14-36 0z" fill="#e9fbf6"/><path d="M-18-26h36v26q-18 14-36 0z" fill="#bfe6f5"/><path d="M-13-22h26v14h-26z" fill="#fff"/><text x="0" y="-11" style="fill:#0c2b2a;font-size:11px;font-weight:700">D50</text><path d="M-4-52h8v8h-8zM-2 8h4v10h-4z" fill="#7d8f89"/>'],
  snack: ['خبز وجبن', '<ellipse cx="0" cy="12" rx="36" ry="8" fill="#fff"/><path d="M-26-6q0-16 26-16t26 16v12h-52z" fill="#d9964e"/><path d="M-28 2h56l-6 8h-44z" fill="#ffd166"/><path d="M-24 8h48v5h-48z" fill="#b9743a"/><path d="M-12-14l6 3M2-16l6 3M14-11l5 3" stroke="#fff1d0" stroke-width="2"/>'],
};
const wardMed = () => {
  const { sc, k, S, st } = X, items = (st && st.role === 'med' && st.tray) || sc.tray, gap = 316 / items.length;
  const col = ['#ff6a48', '#ffd166', '#7fd1c3', '#fff', '#ff9d7f', '#8fc7d8', '#ffd166'], col2 = ['#8fc7d8', '#fff', '#ff9d7f', '#ffd166', '#7fd1c3', '#ff6a48', '#fff'];
  return svg(wardDefs, `${room()}
<path d="M18 62h364v162H18z" fill="#fff6e6"/><path d="M26 70h348v66H26zM26 146h348v70H26z" fill="#a9cbbf"/><path d="M26 70h348v12H26zM26 146h348v12H26z" fill="#6f9e90" opacity=".5"/>
${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${36 + i * 48} 98h36v38H${36 + i * 48}z" fill="${col[i]}"/><path d="M${42 + i * 48} 108h24v9H${42 + i * 48}z" fill="#0c2b2a" opacity=".6"/><path d="M${66 + i * 48} 98h6v38h-6z" fill="#0c2b2a" opacity=".13"/><path d="M${40 + i * 48} ${178 + i % 2 * 6}h28v${38 - i % 2 * 6}H${40 + i * 48}z" fill="${col2[i]}"/><path d="M${46 + i * 48} ${169 + i % 2 * 6}h16v10H${46 + i * 48}z" fill="#174f4b"/><path d="M${44 + i * 48} 194h20v9H${44 + i * 48}z" fill="#0c2b2a" opacity=".25"/>`).join('')}
<path d="M196 62h8v162h-8z" fill="#fff6e6"/>
<path d="M36 250h104v112H36z" fill="#174f4b"/><path d="M42 256h92v30H42zM42 292h92v30H42zM42 328h92v30H42z" fill="#2b827b"/><path d="M76 268h24v5H76zM76 304h24v5H76zM76 340h24v5H76z" fill="#ffd166"/>
<path d="M156 356v-62q0-12 12-12h36q12 0 12 12v62z" fill="#e9efe9"/><path d="M164 290h44v30h-44z" fill="#03150f"/><path d="M168 310l9-10 8 6 18-12" stroke="#4be38a" stroke-width="3" fill="none"/><path d="M168 328h8v8h-8zM182 328h8v8h-8zM196 328h8v8h-8z" fill="#7d8f89"/>
<path d="M0 356h400v184H0z" fill="url(#wd)"/><path d="M0 352h400v13H0z" fill="#fff6e6"/><path d="M0 365h400v6H0z" fill="#0c2b2a" opacity=".12"/>
${hs('chart', 306, 336, 'ملف المريض', `<g transform="translate(240 232)"><path d="M2 4h132v112H2z" fill="#0c2b2a" opacity=".25"/><path d="M0 0h132v112H0z" fill="#8d5f3c"/><path d="M7 10h118v96H7z" fill="#fff"/><path d="M46-6h40v14H46z" fill="#9fb0aa"/><g ${T} direction="rtl">${sc.chart.map((t, i) => `<text x="66" y="${32 + i * 21}" style="fill:#0c2b2a;font-size:13px;font-weight:${i ? 400 : 700}">${X.esc(t)}</text>`).join('')}<text x="66" y="95" style="fill:#b5330f;font-size:13px;font-weight:700">السكر: ${k.sugar || '؟'}</text></g></g>`, 96)}
<path d="M16 402q0-12 12-12h344q12 0 12 12v100q0 12-12 12H28q-12 0-12-12z" fill="#7f958f"/><path d="M26 404q0-6 6-6h336q6 0 6 6v90q0 6-6 6H32q-6 0-6-6z" fill="#dbe8e2"/><path d="M26 404q0-6 6-6h336q6 0 6 6v8H26z" fill="#b3c5be"/>
${items.map((id, i) => { const cx = 336 - gap * (i + .5); return hs(id, cx, 464, TRAY[id][0], `<rect x="${cx - gap / 2 + 2}" y="392" width="${gap - 4}" height="100" fill="transparent"/><ellipse cx="${cx}" cy="446" rx="30" ry="5" fill="#0c2b2a" opacity=".18"/><g transform="translate(${cx} 432)">${TRAY[id][1]}</g>`, 80); }).join('')}`);
};
const wardCh = () => {
  const { sc, k, st } = X, bell = st && st.event && st.event.sound === 'ring', call = st && st.first;
  const pick = b => b.lines.filter(l => !l.if || k[l.if]).pop(), fill = t => X.esc(t.replace(/\{(\w+)\}/g, (m, q) => k[q] || ''));
  return svg(wardDefs, `${room()}
<path d="M22 66h356v196H22z" fill="#6d4a30"/><path d="M30 74h340v180H30z" fill="#fbfdfb"/><path d="M30 74h340v34H30z" fill="#0f766e"/><text x="200" y="98" ${T} style="font:400 21px Lalezar,Tahoma;fill:#fff">لوحة القسم</text>
${sc.board.map((b, i) => { const cx = 314 - i * 114, l = pick(b), main = i === 0, ring = bell && b.id === 'b4'; return hs(b.id, cx, 206, b.room, `<g class="${ring ? 'ringing' : ''}"><rect x="${cx - 52}" y="118" width="104" height="80" rx="10" fill="${ring ? '#ffd166' : main && !k.well ? '#ffd2c5' : '#d3f0df'}"/><circle cx="${cx}" cy="134" r="6" fill="${ring ? '#ff6a48' : main && !k.well ? '#e2573a' : '#2f9e5e'}"/></g><text x="${cx}" y="162" style="fill:#0c2b2a;font-size:14px;font-weight:700">${ring ? 'الجرس يرن' : fill(l.a)}</text><text x="${cx}" y="183" style="fill:#0c2b2a;font-weight:400">${fill(l.b)}</text>`, 106); }).join('')}
<path d="M0 384h400v156H0z" fill="url(#wd)"/><path d="M0 370h400v18H0z" fill="#fff6e6"/><path d="M0 388h400v6H0z" fill="#0c2b2a" opacity=".15"/><path d="M20 412h360v128H20z" fill="#cdb68a"/><path d="M186 432h28v14h14v28h-14v14h-28v-14h-14v-28h14z" fill="#e2573a"/>
<ellipse cx="92" cy="372" rx="70" ry="5" fill="#0c2b2a" opacity=".2"/><rect x="30" y="284" width="124" height="78" rx="8" fill="#0c2b2a"/><rect x="37" y="291" width="110" height="62" rx="3" fill="#dff7ec"/><path d="M37 291h110v12H37z" fill="#0f766e"/><path d="M46 312h56v5H46zM46 324h86v5H46zM46 336h70v5H46z" fill="#2b827b" opacity=".7"/><path d="M84 362h18v10H84z" fill="#0c2b2a"/>
<path d="M172 330h40v40h-40z" fill="#fff"/><path d="M212 338q14 0 14 11t-14 11" stroke="#fff" stroke-width="6" fill="none"/><path d="M172 330h40v8h-40z" fill="#5a3320"/><path d="M184 322q4-8 0-14M198 322q4-8 0-14" stroke="#fff" stroke-width="2.5" fill="none" opacity=".6"/>
${hs('tel', 302, 392, 'التلفون', `<g class="${call ? 'ringing' : ''}"><ellipse cx="302" cy="374" rx="60" ry="5" fill="#0c2b2a" opacity=".25"/><path d="M250 336q0-14 14-14h76q14 0 14 14v36H250z" fill="#e2573a"/><path d="M246 308q56-18 112 0v18h-25v-9q-31-6-62 0v9h-25z" fill="#ff7a59"/><g fill="#fff6e6"><circle cx="286" cy="336" r="4"/><circle cx="302" cy="336" r="4"/><circle cx="318" cy="336" r="4"/><circle cx="286" cy="348" r="4"/><circle cx="302" cy="348" r="4"/><circle cx="318" cy="348" r="4"/><circle cx="286" cy="360" r="4"/><circle cx="302" cy="360" r="4"/><circle cx="318" cy="360" r="4"/></g></g>`, 74)}`);
};

/* ---------- الشارع ---------- */
const stDefs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29527a"/><stop offset=".55" stop-color="#e58f6a"/><stop offset="1" stop-color="#ffdca6"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#f3b979"/><stop offset="1" stop-color="#4b9a92"/></linearGradient>
<linearGradient id="pv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ad7e"/><stop offset="1" stop-color="#ecd9b0"/></linearGradient>
<linearGradient id="car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8e0ec"/><stop offset="1" stop-color="#5f9fb6"/></linearGradient>
<radialGradient id="sk" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#5a2a14" stop-opacity=".28"/></radialGradient>`;
const street = () => `<rect width="400" height="310" fill="url(#sky)"/><circle cx="92" cy="176" r="60" fill="#fff1c9" opacity=".25"/><circle cx="92" cy="176" r="30" fill="#fff1c9"/>
<path d="M0 232h26v-34h30v20h24v-46h34v40h28v90H0z" fill="#7b5a6b" opacity=".75"/>
<path d="M136 96h264v210H136z" fill="#fbeed4"/><path d="M136 96h26v210h-26z" fill="#d6c09a"/><path d="M126 84h274v18H126z" fill="#e2573a"/><path d="M126 100h274v5H126z" fill="#8f2f1b" opacity=".5"/>
<rect x="194" y="112" width="124" height="36" rx="6" fill="#0f4d49"/><text x="256" y="138" ${T} style="font:400 25px Lalezar,Tahoma;fill:#ffd166">المول</text>
<path d="M176 160h74v146h-74zM260 160h74v146h-74zM344 160h56v146h-56z" fill="url(#gl)"/><path d="M212 160h3v146h-3zM296 160h3v146h-3z" fill="#fff6e6"/><path d="M176 160h38l-38 60zM260 160h38l-38 60z" fill="#fff" opacity=".35"/>
<path d="M52 176q8 60 2 130h13q2-70-5-131z" fill="#74492c"/><g fill="#1a6b58"><path d="M58 180Q20 150 4 190q30-18 54-6zM58 180q42-34 58 6-32-18-58-2zM58 180Q34 128 10 142q34 6 46 42zM58 180q20-54 50-40-34 8-48 44z"/></g>
<path d="M0 302h400v238H0z" fill="url(#pv)"/><path d="M0 300h400v8H0z" fill="#a2885a"/><path d="M0 372h400M0 452h400M90 308L40 540M210 308l-6 232M320 308l46 232" stroke="#a98f62" stroke-width="2.5" opacity=".6"/>`;
const PAD = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-14" y="-9" width="28" height="18" rx="5" fill="#fff" stroke="#b9c9c2"/><path d="M-5 0H5" stroke="#ff6a48" stroke-width="4"/></g>`;
const vic = (x, y, s) => {
  const { f } = X, sk = f.rosc ? '#dba77e' : '#c9b6a1', open = f.cpr || f.aed;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="150" cy="76" rx="180" ry="12" fill="#6b5330" opacity=".45"/>
<path d="M232 34l78 6q10 4 10 16v13h-94z" fill="#e8ecea"/><path d="M232 54q40 8 88 6v9h-94z" fill="#c5cfcb"/><path d="M316 46q14-14 22 0l3 23h-26z" fill="#4a2a1a"/><path d="M315 64h26v5h-26z" fill="#22120a"/>
<g class="vic"><path d="M62 20q46-24 102-9l84 17q10 20 2 43H66q-16-22-4-51z" fill="#fdfefd"/><path d="M66 71q-12-14-10-28 60 16 194 4 4 14 0 24z" fill="#d3dcd8"/><path d="M190 22q-8 24 2 46M214 28q-6 20 0 40" stroke="#c0cbc6" stroke-width="2.5" fill="none"/>
${open ? `<path d="M98 13q36-10 80 1l2 42q-42 8-84 0z" fill="${sk}"/><path d="M98 13q36-10 80 1l2 42q-42 8-84 0z" fill="url(#sk)"/><path d="M138 12v44" stroke="#9a7257" stroke-width="2" opacity=".6"/>` : '<path d="M96 12q8 16 0 34" stroke="#c0cbc6" stroke-width="3" fill="none"/>'}
${f.pads ? PAD(118, 22, -8) + PAD(166, 46, 8) + '<path d="M118 14q-10-30 60-28M166 38q20-32 44-44" stroke="#17302e" stroke-width="2.5" fill="none"/>' : ''}</g>
<path d="M108 58q32 14 54 6l7 11q-36 12-65-2z" fill="#fff"/><ellipse cx="174" cy="70" rx="10" ry="7" fill="${sk}"/>
<path d="M42 24h26v30H42z" fill="${sk}"/><path d="M52 24h12v30H52z" fill="#5a2a14" opacity=".22"/><ellipse cx="27" cy="38" rx="30" ry="26" fill="${sk}"/><ellipse cx="27" cy="38" rx="30" ry="26" fill="url(#sk)"/>
<path d="M-4 44q-5-35 29-35 11 0 16 6-22 0-28 14-2 13-17 15z" fill="#8d9692"/><path d="M41 18q18 9 14 34-4 11-17 13 6-19 3-47z" fill="#8d9692"/><path d="M20 25l4 10M31 23l4 10" stroke="#1c1310" stroke-width="3" stroke-linecap="round"/><path d="M28 14l6 2" stroke="#6b7470" stroke-width="3"/><path d="M42 35l1 9" stroke="${f.rosc ? '#a4543f' : '#75687a'}" stroke-width="4" stroke-linecap="round"/></g>`;
};
const stPt = () => {
  const { f, st, S } = X, press = (st && st.cpr) || f.rosc || (f.cpr && !st) || (f.cpr && st && st.role !== 'pt' && st.role !== 'med');
  return svg(stDefs, `${street()}
<g transform="translate(300 210)"><ellipse cx="30" cy="140" rx="34" ry="6" fill="#6b5330" opacity=".4"/><path d="M8 64q20-16 44 0v76H8z" fill="#ffd166"/><path d="M36 60q12 2 16 6v74H40z" fill="#c78f2b" opacity=".6"/><circle cx="30" cy="36" r="19" fill="#c98d63"/><path d="M9 42Q6 11 30 11t22 28q-10-9-22-9t-21 12z" fill="#1f1512"/><path d="M11 68L-8 44M50 68l19-24" stroke="#ffd166" stroke-width="11" stroke-linecap="round"/><circle cx="-10" cy="41" r="6" fill="#c98d63"/><circle cx="71" cy="41" r="6" fill="#c98d63"/><circle cx="24" cy="36" r="2" fill="#1c1310"/><circle cx="37" cy="36" r="2" fill="#1c1310"/><ellipse cx="30" cy="46" rx="4" ry="5" fill="#6d2a1c"/></g>
${vic(38, 372, 1)}
${press ? '<g class="hnd"><path d="M146 262l38 104M250 256l-46 110" stroke="#0f766e" stroke-width="28" stroke-linecap="round"/><path d="M172 338l12 28M214 338l-11 28" stroke="#e6b48c" stroke-width="19" stroke-linecap="round"/><path d="M174 360h38l5 24q-24 12-47 0z" fill="#e6b48c"/><path d="M182 368v14M193 369v16M204 368v14" stroke="#9a6545" stroke-width="2"/></g>' : ''}
${hs('pulse', 74, 454, 'الرقبة', '<rect x="26" y="380" width="86" height="66" fill="transparent"/>', 62)}${hs('shake', 144, 454, 'الكتف', '<rect x="114" y="372" width="62" height="76" fill="transparent"/>', 62)}${hs('cpr', 220, 454, 'الصدر', '<rect x="182" y="372" width="78" height="76" fill="transparent"/>', 62)}${hs('water', 304, 470, 'موية', '<g transform="translate(-40 0)"><path d="M333 412h22l5 14v36h-32v-36z" fill="#d8f0f8"/><path d="M328 434h32v28h-32z" fill="#8fc7d8"/><path d="M338 400h12v12h-12z" fill="#0f766e"/><path d="M328 440h32v10h-32z" fill="#fff" opacity=".7"/></g>', 56)}`);
};
const stCh = () => {
  const { f, st } = X, d = f.safe;
  return svg(stDefs, `${street()}${vic(196, 312, .5)}
<path d="M0 388h400v152H0z" fill="#48514f"/><path d="M0 380h400v11H0z" fill="#f3e3bd"/><path d="M20 470h54v7H20zM120 470h54v7h-54zM220 470h54v7h-54zM320 470h54v7h-54z" fill="#ffd166"/>
${hs('safe', 112, 462, d ? 'وقفت السيارات' : 'السيارات', `<g class="${d ? '' : 'drive'}"><g transform="translate(${d ? -4 : 14} 346)"><ellipse cx="88" cy="98" rx="94" ry="9" fill="#1f2625" opacity=".7"/><path d="M4 62q0-15 19-17l23-27q7-9 20-9h42q13 0 21 10l22 26q26 2 28 19v26H4z" fill="url(#car)"/><path d="M4 74h175v16H4z" fill="#3f7f97" opacity=".5"/><path d="M52 44l15-19q4-6 11-6h11v25zM95 19h13q8 0 13 7l15 18H95z" fill="#17302e"/><path d="M58 42l12-16h6l-10 16z" fill="#fff" opacity=".4"/><circle cx="44" cy="88" r="16" fill="#17201f"/><circle cx="44" cy="88" r="7" fill="#dfe7e2"/><circle cx="138" cy="88" r="16" fill="#17201f"/><circle cx="138" cy="88" r="7" fill="#dfe7e2"/><path class="${d ? 'haz' : ''}" d="M168 58h11v9h-13z" fill="#ffd166"/><path class="${d ? 'haz' : ''}" d="M4 62h9v9H4z" fill="#ff6a48"/></g></g>${d ? '<path d="M184 444l13-40h9l13 40z" fill="#ff6a48"/><path d="M192 420h19l3 10h-25z" fill="#fff"/><path d="M180 442h43v6h-43z" fill="#c9432a"/>' : ''}`)}
${hs('go', 300, 356, 'المصاب', '<rect x="196" y="304" width="176" height="46" fill="transparent"/>', 70)}
${hs('phone', 282, 498, 'اتصل 997', `<g transform="translate(-36 0)"><g class="${st && st.options.some(o => o.id === 'phone') ? 'ringing' : ''}"><rect x="284" y="400" width="68" height="94" rx="12" fill="#0c1514"/><rect x="290" y="408" width="56" height="70" rx="5" fill="#dff7ec"/><text x="318" y="438" style="fill:#0c2b2a;font-size:20px;font-weight:700">997</text><circle cx="318" cy="460" r="11" fill="${f.called ? '#e2573a' : '#2f9e5e'}"/><path d="M313 460q5-6 10 0" stroke="#fff" stroke-width="3" fill="none"/></g></g>`, 92)}`);
};
const stMed = () => {
  const { f, st } = X;
  if (!f.aed) return svg(stDefs, `${street()}<path d="M0 60h400v480H0z" fill="#fbeed4"/><path d="M0 60h400v18H0z" fill="#e2573a"/><path d="M0 430h400v110H0z" fill="url(#pv)"/><path d="M0 422h400v10H0z" fill="#b99f70"/>
<path d="M236 118h164v306H236z" fill="#0f4d49"/><path d="M246 128h72v296h-72zM326 128h74v296h-74z" fill="url(#gl)"/><path d="M246 128h72l-72 110zM326 128h74l-74 110z" fill="#fff" opacity=".3"/><path d="M306 268h5v46h-5zM332 268h5v46h-5z" fill="#fff6e6"/><rect x="252" y="86" width="132" height="26" rx="5" fill="#0f4d49"/><text x="318" y="105" ${T} style="font:400 19px Lalezar,Tahoma;fill:#ffd166">مدخل المول</text>
<path d="M206 380h20v44h-20z" fill="#b9693f"/><path d="M216 382q-34-30-22-62 18 14 22 40 4-36 24-44 6 36-24 66z" fill="#1a6b58"/>
${hs('cab', 112, 352, 'خزانة AED', `<ellipse cx="112" cy="250" rx="100" ry="120" fill="#fff" opacity=".35"/><rect x="50" y="166" width="124" height="172" rx="10" fill="#0c2b2a" opacity=".2" transform="translate(5 6)"/><rect x="50" y="166" width="124" height="172" rx="10" fill="#fff"/><path d="M50 176q0-10 10-10h104q10 0 10 10v26H50z" fill="#2f9e5e"/><text x="112" y="191" style="fill:#fff;font-size:18px;font-weight:700">AED</text><rect x="60" y="212" width="104" height="116" rx="6" fill="#cfe9ef"/><rect x="74" y="238" width="76" height="72" rx="9" fill="#ff6a48"/><path d="M98 238v-8h28v8" stroke="#c9432a" stroke-width="6" fill="none"/><path d="M112 256c-14-14-30 1-18 16l18 18 18-18c12-15-4-30-18-16z" fill="#fff"/><path d="M114 260l-8 13h6l-3 11 10-14h-6l4-10z" fill="#e2573a"/><path d="M60 212h40l-40 70z" fill="#fff" opacity=".45"/><path d="M160 256h6v26h-6z" fill="#7d8f89"/>`, 96)}`);
  const msg = f.shocked ? 'انعطت الصدمة' : f.pads ? 'ينصح بصدمة' : 'ألصق البادز', pad = !f.pads && st && st.options.some(o => o.id === 'padok');
  const sk = f.rosc ? '#dba77e' : '#d0b296';
  return svg(stDefs, `<rect width="400" height="540" fill="url(#pv)"/><path d="M0 330L400 316M0 440l400-14M0 210l400-14M120 0L90 540M290 0l20 540" stroke="#a98f62" stroke-width="2.5" opacity=".6"/>
<ellipse cx="200" cy="208" rx="190" ry="20" fill="#6b5330" opacity=".4"/><path d="M58 60q142-46 284 0l34 140q-176 40-352 0z" fill="#fdfefd"/><path d="M58 60q-20 60-34 140 40 10 74 13L112 66z" fill="#d3dcd8"/><path d="M342 60q20 60 34 140-40 10-74 13L288 66z" fill="#d3dcd8"/>
<path d="M106 66q94-28 188 0l10 142q-104 20-208 0z" fill="${sk}"/><path d="M106 66q94-28 188 0l10 142q-104 20-208 0z" fill="url(#sk)"/><path d="M168 56q32 20 64 0v-18h-64z" fill="${sk}"/><path d="M124 78q38 14 70 2M276 78q-38 14-70 2" stroke="#99694c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M200 88v110M134 140q32 20 62 0M204 140q32 20 62 0" stroke="#99694c" stroke-width="3" fill="none" opacity=".7"/><circle cx="150" cy="132" r="4" fill="#8f5a40"/><circle cx="250" cy="132" r="4" fill="#8f5a40"/>
${f.pads ? `<g transform="translate(142 104) scale(1.9)">${PAD(0, 0, -6)}</g><g transform="translate(276 176) scale(1.9)">${PAD(0, 0, 12)}</g><path d="M142 120q-10 90 50 140M276 192q0 50-24 70" stroke="#17302e" stroke-width="4" fill="none"/>` : ''}
<ellipse cx="200" cy="482" rx="164" ry="13" fill="#6b5330" opacity=".5"/><path d="M56 268q0-20 20-20h248q20 0 20 20v192q0 20-20 20H76q-20 0-20-20z" fill="#e2573a"/><path d="M56 440v20q0 20 20 20h248q20 0 20-20v-20q0 20-20 20H76q-20 0-20-20z" fill="#a83722"/><path d="M70 276q0-14 14-14h232q14 0 14 14v164q0 14-14 14H84q-14 0-14-14z" fill="#fff6e6"/><path d="M156 248v-14q0-10 10-10h68q10 0 10 10v14h-13v-9h-62v9z" fill="#a83722"/>
<rect x="86" y="274" width="146" height="76" rx="9" fill="#0c1514"/><rect x="91" y="279" width="136" height="66" rx="5" fill="#03150f"/><text x="159" y="303" ${T} style="font-size:16px;font-weight:700;fill:${f.pads && !f.shocked ? '#ffd166' : '#4be38a'}">${msg}</text><path d="M100 326h16l5-8 6 14 8-22 7 24 5-8h${f.pads ? 66 : 20}" stroke="#4be38a" stroke-width="2.6" fill="none"/>
<path d="M282 274c-16-17-36 2-20 19l20 19 20-19c16-17-4-36-20-19z" fill="#e2573a"/><path d="M285 279l-9 14h7l-4 12 12-15h-8l5-11z" fill="#fff"/><text x="282" y="336" ${T} style="font-size:18px;font-weight:700;fill:#0c2b2a">AED</text>
${hs('on', 134, 416, 'شغال', '<circle cx="134" cy="382" r="24" fill="#1f7a45"/><circle cx="134" cy="380" r="22" fill="#2f9e5e"/><path d="M134 367v12M126 372a11 11 0 1 0 16 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>', 64)}
${hs('shock', 268, 416, 'زر الصدمة', `<g class="${f.pads && !f.shocked ? 'ringing' : ''}"><circle cx="268" cy="382" r="24" fill="${f.pads ? '#a83722' : '#a89c80'}"/><circle cx="268" cy="380" r="22" fill="${f.pads ? '#ff6a48' : '#cbbd9f'}"/><path d="M272 365l-15 18h10l-4 13 15-18h-10z" fill="#fff"/></g>`, 90)}
${pad ? hs('padok', 276, 168, 'هنا وهنا', '<g fill="#ffd166" opacity=".55" stroke="#0c2b2a" stroke-dasharray="5 4" stroke-width="2"><rect x="114" y="88" width="56" height="34" rx="9"/><rect x="250" y="146" width="54" height="34" rx="9"/></g>', 74) : ''}
${f.pads && !f.shocked ? hs('clear', 200, 214, 'ابعدوا كلكم!', '', 108) : ''}`);
};

/* ---------- الوجوه: حسب الدور والجنس ---------- */
const COL = { pt: '#ff6a48', med: '#ffd166', ch: '#7fd1c3' }, DK = { pt: '#c9432a', med: '#d19a2a', ch: '#3f9c8d' };
const face = (role, g) => {
  const c = COL[role], d = DK[role], s = g === 'female' ? '#eebd97' : '#d49b70';
  const head = g === 'female'
    ? `<path d="M13 30Q12 9 30 9t17 21l3 20q-20 9-40 0z" fill="#fff6e6"/><path d="M13 30l-3 20q8 4 14 4-8-8-7-24z" fill="#dccfb4"/><ellipse cx="30" cy="28" rx="11.5" ry="13" fill="${s}"/><path d="M18 25q3-11 12-11t12 11q-12-6-24 0z" fill="#fff6e6"/>`
    : `<path d="M25 36h10v9H25z" fill="#b87f56"/><ellipse cx="30" cy="27" rx="12.5" ry="14" fill="${s}"/><path d="M17 27q-2-17 13-17t13 17q-3-8-8-9-7 2-12 0-4 2-6 9z" fill="#1f1512"/><path d="M18.500 31q2 10 11.500 10t11.500-10q-3 4-7 3-4.500-2-9 0-4 1-7-3z" fill="#1f1512"/>`;
  return `<circle cx="30" cy="30" r="30" fill="#0f4d49"/><path d="M6 60q2-19 24-19t24 19z" fill="${c}"/><path d="M24 42l6 8 6-8" stroke="${d}" stroke-width="3" fill="none"/><path d="M40 52h8v3h-8z" fill="#fff"/>${head}<circle cx="25.500" cy="27" r="1.700" fill="#1c1310"/><circle cx="34.500" cy="27" r="1.700" fill="#1c1310"/><path d="M27 ${g === 'female' ? 34 : 35}q3 2.500 6 0" stroke="#9c4a38" stroke-width="1.700" fill="none" stroke-linecap="round"/>`;
};

window.ShiftScenes = {
  draw(x) { X = x; return { ward: { pt: wardPt, med: wardMed, ch: wardCh }, street: { pt: stPt, med: stMed, ch: stCh } }[x.sc.set][x.role](); },
  /* وسط الجزء المهم من المشهد، عشان ما ينقص في الشاشات الصغيرة */
  focus: (set, role, f) => ({ ward: { pt: 300, med: 400, ch: 235 }, street: { pt: 380, med: f.aed ? 270 : 260, ch: 410 } })[set][role],
  face, tray: Object.keys(TRAY),
};
}
