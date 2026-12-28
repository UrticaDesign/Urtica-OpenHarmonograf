// UrticaOpenHarmonograph – harmonograf med tynn svart strek på hvit bakgrunn.
// Alle mål er i millimeter. Tegningen er én sammenhengende linje.

// Vises under overskriften og i innstillingsfila. Nytt nummer på main gir en
// ny utgivelse på GitHub (.github/workflows/utgivelse.yml).
const VERSJON = 'v1.2.0';

const FORMATS = [
  { id: '140x140', name: '140 × 140', w: 140, h: 140 },
  { id: '200x200', name: '200 × 200', w: 200, h: 200 },
  { id: '200x260', name: '200 × 260', w: 200, h: 260 },
  { id: 'A5', name: 'A5', w: 148, h: 210 },
  { id: 'A4', name: 'A4', w: 210, h: 297 },
  { id: 'A3', name: 'A3', w: 297, h: 420 },
];

// Startdesign: 1:1-forhold med litt finjustering, så sirkelen sakte vrir seg
// til en rombe mens den dempes inn mot midten.
// De nye formene fra v1.2.0. Her er alle av, og da blir tegningen nøyaktig som før.
const FORMS_OFF = { a2: 0, f2: 5, t2: 0, p2: 0, rev2: false, wa: 0, wf: 5, skew: 90, df: 0, sym: 1 };
const DEFAULTS = {
  format: '200x200', landscape: false, showMargin: true, lockEnds: true, reverse: false, stitch: 2.5, stitchOn: false, nodes: 'kantet',
  margin: 15, stroke: 0.3,
  fx: 1, tx: 0, px: 90, ax: 95, dx: 0.012,
  fy: 1, ty: 0.008, py: 0, ay: 95, dy: 0.012,
  spin: 0, rot0: 0, story: '', grow: 20, gap: 1, checkOn: false,
  turns: 120, res: 200, ...FORMS_OFF,
};

// Nodetyper i stien. Alle tre starter og slutter i nøyaktig samme punkt,
// så endene ligger fortsatt på en kryssende linje.
const NODES = [
  { v: 'kantet', name: 'Kantede noder' },   // rette linjestykker (L)
  { v: 'glatt', name: 'Glatte noder' },     // kurve gjennom hvert punkt (C, Catmull-Rom)
  { v: 'myk', name: 'Myke noder' },         // kurve mellom midtpunktene (Q), rundere
];

const SLIDERS = [
  { g: 'Ark', k: 'margin', l: 'Margin', min: 0, max: 60, step: 1, u: 'mm', d: 0, h: 'Tom kant rundt tegningen. Designet holder seg alltid innenfor.' },
  { g: 'Penn', k: 'stroke', l: 'Pennetykkelse', min: 0.1, max: 1.5, step: 0.05, u: 'mm', d: 2, h: 'Hvor tykk streken er i forhåndsvisningen, SVG-en og PNG-en.' },
  { g: 'Penn', k: 'stitch', l: 'Node-avstand', min: 1.5, max: 6, step: 0.1, u: 'mm', d: 1, h: 'Lik avstand mellom nodene langs streken, f.eks. stinglengden i broderi. Slås på med knappen over.' },
  { g: 'Broderi', k: 'gap', l: 'Minste avstand mellom parallelle linjer', min: 0.3, max: 3, step: 0.1, u: 'mm', d: 1, h: 'Kravet som broderisjekken og knappen for broderidesign bruker.' },
  { g: 'Pendel, vannrett (X)', k: 'fx', l: 'Frekvens', min: 1, max: 10, step: 1, d: 0, h: 'Hvor mange ganger pendelen svinger sidelengs per runde.' },
  { g: 'Pendel, vannrett (X)', k: 'tx', l: 'Finjustering', min: -0.05, max: 0.05, step: 0.0005, d: 4, h: 'Små avvik fra frekvensen får figuren til å vri seg sakte.' },
  { g: 'Pendel, vannrett (X)', k: 'px', l: 'Fase', min: 0, max: 360, step: 1, u: '°', d: 0, h: 'Hvor i svingningen den sidelengse bevegelsen starter.' },
  { g: 'Pendel, vannrett (X)', k: 'ax', l: 'Amplitude', min: 10, max: 100, step: 1, u: '%', d: 0, h: 'Hvor bredt pendelen svinger, i prosent av plassen innenfor margen.' },
  { g: 'Pendel, vannrett (X)', k: 'dx', l: 'Demping', min: 0, max: 0.08, step: 0.0005, d: 4, h: 'Hvor fort den sidelengse svingningen dør ut.' },
  { g: 'Pendel, loddrett (Y)', k: 'fy', l: 'Frekvens', min: 1, max: 10, step: 1, d: 0, h: 'Hvor mange ganger pendelen svinger opp og ned per runde.' },
  { g: 'Pendel, loddrett (Y)', k: 'ty', l: 'Finjustering', min: -0.05, max: 0.05, step: 0.0005, d: 4, h: 'Små avvik fra frekvensen får figuren til å vri seg sakte.' },
  { g: 'Pendel, loddrett (Y)', k: 'py', l: 'Fase', min: 0, max: 360, step: 1, u: '°', d: 0, h: 'Hvor i svingningen opp-og-ned-bevegelsen starter.' },
  { g: 'Pendel, loddrett (Y)', k: 'ay', l: 'Amplitude', min: 10, max: 100, step: 1, u: '%', d: 0, h: 'Hvor høyt pendelen svinger, i prosent av plassen innenfor margen.' },
  { g: 'Pendel, loddrett (Y)', k: 'dy', l: 'Demping', min: 0, max: 0.08, step: 0.0005, d: 4, h: 'Hvor fort opp-og-ned-svingningen dør ut.' },
  { g: 'Rotasjon', k: 'spin', l: 'Papiret snurrer', min: -0.25, max: 0.25, step: 0.0005, u: 'omdr. per runde', d: 4, h: 'Arket dreier under pennen mens den tegner. Gir rosetter og virvler.' },
  { g: 'Ekstra pendel', k: 'a2', l: 'Utslag', min: 0, max: 100, step: 1, u: '%', d: 0, h: 'En ny pendel som går i sirkel, lagt oppå den første. Gir løkker, bølger og blomsterformer. 0 = av.' },
  { g: 'Ekstra pendel', k: 'f2', l: 'Frekvens', min: 1, max: 12, step: 1, d: 0, h: 'Hvor mange sirkler den ekstra pendelen går per runde. Høyere gir flere løkker.' },
  { g: 'Ekstra pendel', k: 't2', l: 'Finjustering', min: -0.05, max: 0.05, step: 0.0005, d: 4, h: 'Små avvik fra frekvensen får løkkene til å flytte seg litt for hver runde.' },
  { g: 'Ekstra pendel', k: 'p2', l: 'Fase', min: 0, max: 360, step: 1, u: '°', d: 0, h: 'Hvor i sirkelen den ekstra pendelen starter.' },
  { g: 'Bølgende utslag', k: 'wa', l: 'Dybde', min: 0, max: 90, step: 1, u: '%', d: 0, h: 'Hvor mye tegningen krymper mellom hver bølgetopp. 0 = av.' },
  { g: 'Bølgende utslag', k: 'wf', l: 'Bølger per runde', min: 0.02, max: 12, step: 0.01, d: 2, h: 'Hele tall gir kronblad. Litt over eller under et helt tall får bladene til å vri seg. Godt under 1 gir ringer.' },
  { g: 'Skrå og skiftende', k: 'skew', l: 'Vinkel mellom retningene', min: 30, max: 150, step: 1, u: '°', d: 0, h: 'Skrå svingning: 90° er vanlig. Mindre eller større vinkel gir skjeve former.' },
  { g: 'Skrå og skiftende', k: 'df', l: 'Skiftende frekvens', min: -5, max: 5, step: 0.05, u: 'svingninger', d: 2, h: 'Hvor mange svingninger den loddrette pendelen vinner eller taper underveis. Figuren glir sakte over i nye former, og fortere mot slutten. 0 = av.' },
  { g: 'Gjentakelse', k: 'sym', l: 'Antall rundt sentrum', min: 1, max: 12, step: 1, d: 0, h: 'Tegner designet flere ganger rundt midten, som en mandala, i én sammenhengende strek. Starten og slutten går da alltid inn til midten. 1 = av. Sett ned «Lengde» om det blir tett.' },
  { g: 'Tegning', k: 'turns', l: 'Lengde', min: 3, max: 600, step: 1, u: 'runder', d: 0, h: 'Hvor lenge pendelen tegner. Flere runder gir flere linjer.' },
  { g: 'Tegning', k: 'res', l: 'Oppløsning', min: 20, max: 400, step: 10, u: 'punkt/runde', d: 0, h: 'Hvor mange punkter streken består av per runde. Høyere gir jevnere kurver.' },
  { g: 'Tegning', k: 'grow', l: 'Ender i sentrum', min: 0, max: 50, step: 1, u: '%', d: 0, h: 'Hvor stor del av lengden streken bruker på å vokse ut fra midten og trekke seg inn igjen. 0 = av, starten ligger da ytterst.' },
  { g: 'Tegning', k: 'rot0', l: 'Roter designet', min: 0, max: 360, step: 1, u: '°', d: 0, h: 'Dreier hele designet. Det krympes om nødvendig for å holde margen.' },
];

const STORE = 'harmonograf-innstillinger';
// De tilfeldige designene går litt utenfor sliderne på disse. Innlesingen må
// godta det, ellers blir tegningen en annen når den åpnes igjen.
const LIMITS = { turns: [3, 600], spin: [-0.3, 0.3], ay: [8, 100] };
// Godtar bare kjente nøkler med riktig type, og holder tall innenfor grensene.
function sanitize(v, base) {
  if (!v || typeof v !== 'object') return null;
  const out = { ...base };
  for (const k in DEFAULTS) if (typeof v[k] === typeof DEFAULTS[k] && (typeof v[k] !== 'number' || isFinite(v[k]))) out[k] = v[k];
  if (!('grow' in v)) out.grow = 0; // eldre innstillinger startet ytterst
  if (!('stitchOn' in v) && typeof v.stitch === 'number') { out.stitchOn = v.stitch > 0; if (!(v.stitch > 0)) out.stitch = DEFAULTS.stitch; }
  for (const d of SLIDERS) {
    const [lo, hi] = LIMITS[d.k] || [d.min, d.max];
    out[d.k] = Math.min(hi, Math.max(lo, out[d.k]));
  }
  if (!NODES.some(n => n.v === out.nodes)) out.nodes = DEFAULTS.nodes;
  return FORMATS.some(f => f.id === out.format) ? out : null;
}

// Designet huskes for denne fanen (sessionStorage), så det blir stående om
// siden lastes på nytt, f.eks. etter en nedlasting. Åpnes siden på nytt,
// starter den med et tilfeldig harmonisk design, men med format, margin og
// strek fra sist (localStorage).
const PREFS = ['format', 'landscape', 'showMargin', 'lockEnds', 'margin', 'stroke'];
let startRandom = false;
function loadState() {
  try {
    const v = sanitize(JSON.parse(sessionStorage.getItem(STORE)), DEFAULTS);
    if (v) return v;
  } catch (e) {}
  startRandom = true;
  try {
    const v = sanitize(JSON.parse(localStorage.getItem(STORE)), DEFAULTS);
    if (v) { const o = { ...DEFAULTS }; for (const k of PREFS) o[k] = v[k]; return o; }
  } catch (e) {}
  return { ...DEFAULTS };
}

// ---------- Delingslenke ----------
// Hele designet ligger i lenken, etter #, så nettleseren sender det aldri til
// serveren. Verdiene står i fast rekkefølge: nye innstillinger legges til på
// slutten, og ingen flyttes eller fjernes, ellers slutter gamle lenker å virke.
const SHARE_URL = 'https://urticadesign.github.io/UrticaOpenHarmonograph/';
const LINK_KEYS = ['format', 'landscape', 'showMargin', 'lockEnds', 'reverse', 'stitch', 'stitchOn', 'nodes', 'margin', 'stroke',
  'fx', 'tx', 'px', 'ax', 'dx', 'fy', 'ty', 'py', 'ay', 'dy', 'spin', 'rot0', 'story', 'grow', 'gap', 'checkOn', 'turns', 'res',
  'a2', 'f2', 't2', 'p2', 'rev2', 'wa', 'wf', 'skew', 'df', 'sym'];

// På en egen nettside peker lenken dit. I Claude, p5-editoren, en innebygd
// ramme eller en fil på maskinen kan ikke andre åpne adressen, så da brukes SHARE_URL.
function shareBase() {
  let framed = true;
  try { framed = window.top !== window; } catch (e) {}
  const own = !framed && location.protocol === 'https:';
  return own ? location.origin + location.pathname : SHARE_URL;
}

function designLink() {
  const bytes = new TextEncoder().encode(JSON.stringify(LINK_KEYS.map(k => S[k])));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return shareBase() + '#d1=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Leser designet i en lenke. null betyr ingen eller ødelagt lenke.
function parseLink(text) {
  const m = String(text).match(/#d1=([\w-]+)/);
  if (!m) return null;
  try {
    const bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
    const a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!Array.isArray(a)) return null;
    const v = {};
    a.forEach((x, i) => { if (LINK_KEYS[i]) v[LINK_KEYS[i]] = x; });
    if (typeof v.story === 'string') v.story = v.story.replace(/[{}]/g, '');
    return sanitize(v, DEFAULTS);
  } catch (e) { return null; }
}

// Åpner designet i adressen. Har mottakeren allerede et design i denne fanen,
// spørres det først, og «Forrige» henter det tilbake etterpå.
async function openLink(hasOwn) {
  if (!location.hash.startsWith('#d1=')) return;
  const v = parseLink(location.hash);
  // Fjernes fra adressen, så en omlasting ikke overskriver senere endringer.
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  const msg = document.getElementById('topmsg');
  if (!v) { msg.textContent = 'Lenken er ufullstendig eller ødelagt, så designet kunne ikke åpnes. Be om å få den tilsendt på nytt.'; return; }
  if (LINK_KEYS.every(k => v[k] === S[k])) return;
  if (hasOwn && !await askOpen()) { msg.textContent = 'Du beholdt ditt eget design.'; return; }
  applyDesign(v, hasOwn);
  msg.textContent = 'Det delte designet er åpnet.' + (hasOwn ? ' Trykk «Forrige» for å få tilbake ditt eget.' : '');
}

function askOpen() {
  return new Promise(resolve => {
    document.getElementById('asklink')?.remove();
    const ov = document.createElement('div');
    ov.id = 'asklink';
    ov.className = 'fallback';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'asklink-h');
    const box = document.createElement('div');
    box.className = 'fbox';
    const h = document.createElement('h2');
    h.id = 'asklink-h';
    h.textContent = 'Åpne det delte designet?';
    const p = document.createElement('p');
    p.textContent = 'Det erstatter designet du holder på med. Du kan hente ditt eget tilbake med «Forrige».';
    const row = document.createElement('div');
    row.className = 'seg';
    const done = ok => { ov.remove(); resolve(ok); };
    for (const [text, cls, ok] of [['Åpne delt design', 'main', true], ['Behold mitt', '', false]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      if (cls) b.className = cls;
      b.onclick = () => done(ok);
      row.appendChild(b);
    }
    box.append(h, p, row);
    ov.appendChild(box);
    ov.onkeydown = e => { if (e.key === 'Escape') done(false); };
    document.body.appendChild(ov);
    row.firstChild.focus();
  });
}

async function shareDesign(msg) {
  const link = designLink();
  const field = document.createElement('input');
  field.type = 'text';
  field.readOnly = true;
  field.className = 'link';
  field.value = link;
  field.setAttribute('aria-label', 'Lenke til designet');
  field.onfocus = () => field.select();
  let text = 'Lenken er kopiert. Den som åpner den, får akkurat denne tegningen.';
  try { await navigator.clipboard.writeText(link); }
  catch (e) { text = 'Marker lenken under og kopier den.'; }
  msg.replaceChildren(text, field);
}

// Finner innstillingene i innlimt tekst: delingslenke, ren JSON, hele .txt-fila eller SVG-en.
function parseSettings(text) {
  const linked = parseLink(text);
  if (linked) return linked;
  const found = String(text).replace(/&quot;/g, '"').match(/\{[^{}]*\}/g);
  if (!found) return null;
  for (let i = found.length - 1; i >= 0; i--) {
    try {
      const v = JSON.parse(found[i]);
      if (v && typeof v === 'object' && ('fx' in v || 'format' in v)) return sanitize(v, DEFAULTS);
    } catch (e) {}
  }
  return null;
}
function saveState() {
  try { sessionStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {}
  try {
    const o = {};
    for (const k of PREFS) o[k] = S[k];
    localStorage.setItem(STORE, JSON.stringify(o));
  } catch (e) {}
}

let S = loadState();
const past = [];
let applyDesign = null; // settes i buildControls
// Kontrollruten hører til PDF-en, ikke designet, og huskes for seg.
const CHECK_STORE = 'harmonograf-kontrollrute';
let checkSquare = true;
try { checkSquare = localStorage.getItem(CHECK_STORE) !== 'av'; } catch (e) {}
let pts = [];
let endsOk = false;

// ---------- Geometri ----------

function paper() {
  const f = FORMATS.find(f => f.id === S.format);
  const square = f.w === f.h;
  const land = S.landscape && !square;
  return { ...f, w: land ? f.h : f.w, h: land ? f.w : f.h, square };
}

// Punkter per runde. Mange gjentakelser av en lang tegning får færre, så det
// samlede antallet aldri blir høyere enn uten gjentakelse (600 × 400).
function roundPoints() {
  return S.sym > 1 ? Math.min(S.res, 240000 / (S.turns * S.sym)) : S.res;
}

// En pendel med en vannrett og en loddrett svingning, og eventuelt de nye
// formene: ekstra pendel, bølgende utslag, skrå retninger, skiftende frekvens
// og gjentakelse rundt sentrum.
// t måles i runder; demping er per runde.
function harmonograph() {
  const P = paper();
  // Lik skala på begge akser, så designet beholder formen på alle formater
  // og bare blir større eller mindre.
  const R = Math.min(P.w / 2 - S.margin, P.h / 2 - S.margin);
  const rx = R * S.ax / 100;
  const ry = R * S.ay / 100;
  const cx = P.w / 2, cy = P.h / 2;
  const wx = (S.fx + S.tx) * Math.PI * 2;
  const wy = (S.fy + S.ty) * Math.PI * 2;
  const phx = S.px * Math.PI / 180, phy = S.py * Math.PI / 180;
  const a0 = S.rot0 * Math.PI / 180, ws = S.spin * Math.PI * 2;
  const res = roundPoints();
  const n = Math.round(S.turns * res);
  // Gjentakelsene henger sammen i midten, så der må begge ender gå helt inn.
  const grow = S.sym > 1 ? Math.max(S.grow, 12) : S.grow;
  const kg = grow > 0 ? 3 / (grow / 100 * S.turns) : 0;
  const env = t => (1 - Math.exp(-kg * t)) * (1 - Math.exp(-kg * (S.turns - t)));
  // Skaler opp så toppen av inn- og utfasingen fortsatt fyller amplituden.
  let gmax = 1;
  if (kg) {
    gmax = 0;
    const dmin = Math.min(S.dx, S.dy);
    for (let i = 0; i <= 2000; i++) { const t = S.turns * i / 2000; gmax = Math.max(gmax, env(t) * Math.exp(-dmin * t)); }
    gmax = gmax || 1;
  }
  const r2 = R * S.a2 / 100, w2 = (S.f2 + S.t2) * Math.PI * 2, ph2 = S.p2 * Math.PI / 180, d2 = (S.dx + S.dy) / 2;
  const kx = Math.cos(S.skew * Math.PI / 180), ky = Math.sin(S.skew * Math.PI / 180);
  const loc = new Array(n + 1);
  let k = 0;
  const hw = P.w / 2 - S.margin, hh = P.h / 2 - S.margin;
  for (let i = 0; i <= n; i++) {
    const t = i / res;
    // Inn- og utfasing: svingningen vokser ut fra sentrum i starten og
    // trekkes helt inn mot sentrum til slutt, så begge ender havner i midten.
    let g = kg ? env(t) / gmax : 1;
    if (S.wa) g *= 1 - S.wa / 100 * (0.5 - 0.5 * Math.cos(S.wf * Math.PI * 2 * t));
    // Frekvensen endres jevnt, så fasen vokser med kvadratet av tiden.
    const shift = S.df ? S.df * Math.PI * 2 * (t / S.turns) ** 2 : 0;
    let u = g * rx * Math.sin(wx * t + phx) * Math.exp(-S.dx * t);
    let v = g * ry * Math.sin(wy * t + phy + shift) * Math.exp(-S.dy * t);
    if (S.skew !== 90) { u += v * kx; v *= ky; }
    if (S.a2) {
      const e = g * r2 * Math.exp(-d2 * t), b = w2 * t + ph2;
      u += e * Math.cos(b);
      v += e * Math.sin(b) * (S.rev2 ? -1 : 1);
    }
    // Papiret dreier under pennen (vinkel øker med tiden), pluss fast vinkel.
    const a = a0 + ws * t, c = Math.cos(a), s = Math.sin(a);
    const x = u * c - v * s, y = u * s + v * c;
    loc[i] = [x, y];
    k = Math.max(k, Math.abs(x) / hw, Math.abs(y) / hh);
  }
  for (let j = 1; j < S.sym; j++) {
    const a = j / S.sym * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    // Første punkt hoppes over, for det er det samme som det siste i forrige.
    for (let i = 1; i <= n; i++) {
      const x = loc[i][0] * c - loc[i][1] * s, y = loc[i][0] * s + loc[i][1] * c;
      loc.push([x, y]);
      k = Math.max(k, Math.abs(x) / hw, Math.abs(y) / hh);
    }
  }
  // Krymp ved behov så rotert figur alltid holder seg innenfor margen.
  const f = k > 1 ? 1 / k : 1;
  return loc.map(([x, y]) => [cx + x * f, cy - y * f]);
}

// Kutter strekens start og slutt slik at begge ender ligger nøyaktig på
// en annen del av streken som de krysser, i stedet for å henge løst.
function segHit(a, b, c, d) {
  const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-12) return -1;
  const qx = c[0] - a[0], qy = c[1] - a[1];
  const t = (qx * sy - qy * sx) / den, u = (qx * ry - qy * rx) / den;
  return (t > 1e-9 && t < 1 - 1e-9 && u >= 0 && u <= 1) ? t : -1;
}

function trimEnds(p, win = roundPoints()) {
  const n = p.length - 1;
  if (n < 4) return { pts: p, ok: false };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cell = Math.max(pathLength(p) / n * 2, Math.max(x1 - x0, y1 - y0) / 2000, 1e-6);
  const grid = new Map();
  const cellsOf = (i, fn) => {
    const a = p[i], b = p[i + 1];
    const cx0 = Math.floor((Math.min(a[0], b[0]) - x0) / cell), cx1 = Math.floor((Math.max(a[0], b[0]) - x0) / cell);
    const cy0 = Math.floor((Math.min(a[1], b[1]) - y0) / cell), cy1 = Math.floor((Math.max(a[1], b[1]) - y0) / cell);
    for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) fn(cx * 1e6 + cy);
  };
  for (let i = 0; i < n; i++) cellsOf(i, k => { let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i); });
  // beste treff på segment i mot segmenter j som passer filteret
  const best = (i, ok, wantMin) => {
    let bt = -1, bj = -1;
    const seen = new Set();
    cellsOf(i, k => {
      for (const j of grid.get(k) || []) {
        if (seen.has(j) || !ok(j)) continue;
        seen.add(j);
        const t = segHit(p[i], p[i + 1], p[j], p[j + 1]);
        if (t >= 0 && (bt < 0 || (wantMin ? t < bt : t > bt))) { bt = t; bj = j; }
      }
    });
    return bt < 0 ? null : { t: bt, j: bj };
  };
  const lerp = (i, t) => [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t];

  // Endene skal ligge innerst mot sentrum: blant krysningene på første
  // (og siste) runde velges den som ligger nærmest midten. Finnes ingen
  // der, brukes første (og siste) krysning lenger inn i streken.
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const rad = (i, t) => { const q = lerp(i, t); return Math.hypot(q[0] - cx, q[1] - cy); };
  let si = -1, sh = null, sr = Infinity;
  for (let i = 0; i < n; i++) {
    if (si >= 0 && i > win) break;
    const h = best(i, j => j > i + 1, true);
    if (h) { const r = rad(i, h.t); if (r < sr) { si = i; sh = h; sr = r; } }
  }
  if (si < 0) return { pts: p, ok: false };
  let ei = -1, eh = null, er = Infinity;
  for (let k = n - 1; k > sh.j; k--) {
    if (ei >= 0 && k < n - 1 - win) break;
    const h = best(k, j => j > si && j < k - 1, false);
    if (h) { const r = rad(k, h.t); if (r < er) { ei = k; eh = h; er = r; } }
  }
  if (ei < 0) return { pts: p, ok: false };
  return { pts: [lerp(si, sh.t), ...p.slice(si + 1, ei + 1), lerp(ei, eh.t)], ok: true };
}

function pathLength(p) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return L;
}

// ---------- p5 ----------

function setup() {
  if (startRandom) S = randomDesign();
  const c = createCanvas(10, 10);
  c.parent('stage');
  showVersion();
  buildControls();
  getDownloads();
  noLoop();
  update();
  openLink(!startRandom);
  window.addEventListener('hashchange', () => openLink(true));
}

function showVersion() {
  const v = document.createElement('span');
  v.className = 'version';
  v.textContent = VERSJON;
  document.querySelector('.lead')?.append(' ', v);
}

function windowResized() { fit(); redraw(); }

function fit() {
  const st = document.getElementById('stage');
  const P = paper();
  const pad = 32;
  const s = Math.min((st.clientWidth - pad) / P.w, (st.clientHeight - pad) / P.h);
  resizeCanvas(Math.max(10, Math.floor(P.w * s)), Math.max(10, Math.floor(P.h * s)));
}

function update() {
  saveState();
  noteDesign();
  showStory();
  const f = finalPath();
  pts = f.pts;
  endsOk = f.ok;
  fit();
  redraw();
  const P = paper();
  const m = pathLength(pts) / 1000;
  document.getElementById('info').textContent =
    `${P.w} × ${P.h} mm · ${fmt(pts.length, 0)} punkter · strek ${fmt(m, 1)} m` +
    (S.lockEnds && !endsOk ? ' · fant ingen kryssing å låse endene til' : '');
  showGap();
}

// Hele kjeden fra pendel til ferdig strek, for gjeldende S.
function finalPath() {
  let p = harmonograph(), ok = false;
  if (S.lockEnds) { const r = trimEnds(p); p = r.pts; ok = r.ok; }
  if (S.stitchOn) {
    // Jevn node-avstand: deler streken i et helt antall like lange stykker.
    const L = pathLength(p);
    p = resample(p, L / Math.max(1, Math.round(L / S.stitch)));
  }
  if (S.reverse) p = p.slice().reverse();
  return { pts: p, ok };
}

function draw() {
  const P = paper();
  const s = width / P.w;
  background(255);
  push();
  scale(s);
  if (S.showMargin && S.margin > 0) {
    noFill();
    stroke(0, 0, 0, 40);
    strokeWeight(0.25);
    drawingContext.setLineDash([2, 2]);
    rect(S.margin, S.margin, P.w - 2 * S.margin, P.h - 2 * S.margin);
    drawingContext.setLineDash([]);
  }
  noFill();
  stroke(0);
  strokeWeight(S.stroke);
  strokeJoin(S.nodes === 'kantet' ? MITER : ROUND);
  drawingContext.stroke(new Path2D(pathD(pts, S.nodes)));
  if (dens) {
    // Tetthetskart for broderi: hver del av streken farges etter avstanden
    // til nesten parallelle linjer. Bare på skjermen.
    noFill();
    strokeWeight(Math.max(S.stroke, 0.6));
    strokeCap(ROUND);
    const { q, cls } = dens;
    let i = 0;
    while (i < q.length - 1) {
      const c = cls[i];
      let j = i;
      while (j < q.length - 1 && cls[j] === c) j++;
      stroke(...DENS[c].rgb);
      beginShape();
      for (let k = i; k <= j; k++) vertex(q[k][0], q[k][1]);
      endShape();
      i = j;
    }
  }
  pop();
}

// ---------- Kontroller ----------

function fmt(v, d) {
  return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
}

function buttonGroup(parent, items, isActive, onPick) {
  const row = document.createElement('div');
  row.className = 'seg';
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.name;
    b.onclick = () => { onPick(it); syncButtons(); update(); };
    b._active = () => isActive(it);
    row.appendChild(b);
  }
  parent.appendChild(row);
  return row;
}

function help(parent, text) {
  const p = document.createElement('p');
  p.className = 'help';
  p.textContent = text;
  parent.appendChild(p);
}

const SAVE_HELP = 'SVG: tegningen i mm til plotter og broderi. PNG: bilde i 300 dpi. ' +
  'Del design: kopierer en lenke som åpner samme tegning hos mottakeren. Designet og din egen historie ligger i selve lenken; ingenting lagres på nett. Txt: alle innstillinger og historien.';

let groups = [];
function syncButtons() {
  for (const row of groups) for (const b of row.children) {
    b.setAttribute('aria-pressed', b._active());
    b.disabled = row.dataset.orient && paper().square;
  }
}

function buildControls() {
  const root = document.getElementById('controls');
  root.innerHTML = '';
  groups = [];

  const secs = {};
  const sec = (title) => {
    if (secs[title]) return secs[title];
    const s = document.createElement('section');
    const h = document.createElement('h2');
    h.textContent = title;
    s.appendChild(h);
    root.appendChild(s);
    return secs[title] = s;
  };

  const des = sec('Design');
  const drow = document.createElement('div');
  drow.className = 'seg';
  const mk = (text, cls, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (cls) b.className = cls;
    b.onclick = fn;
    drow.appendChild(b);
    return b;
  };
  const apply = applyDesign = (next, keep = true) => {
    if (keep) past.push({ ...S });
    if (past.length > 50) past.shift();
    S = next;
    refresh();
  };
  mk('Tilfeldig harmonisk design', 'main', () => apply(randomDesign()));
  mk('Tilfeldig med nye former', '', () => apply(randomDesign(NEW_FAMILIES)));
  const back = mk('Forrige', '', () => { if (past.length) { S = past.pop(); refresh(); } });
  des.appendChild(drow);
  help(des, 'Tilfeldig: lager et nytt, harmonisk design. Nye former: bruker også ekstra pendel, bølger, skrå svingning, skiftende frekvens eller gjentakelse. Forrige: går tilbake til designet før.');

  const bro = sec('Broderi');
  const brow = document.createElement('div');
  brow.className = 'seg';
  const addBro = (text, cls, forms) => {
    const bb = document.createElement('button');
    bb.type = 'button';
    if (cls) bb.className = cls;
    bb.textContent = text;
    bb.onclick = () => {
      bb.disabled = true;
      const st = document.getElementById('gapstatus');
      st.textContent = 'Leter etter et design med nok avstand mellom linjene …';
      setTimeout(() => {
        const d = embroideryDesign(forms);
        bb.disabled = false;
        if (d) apply(d);
        else st.textContent = 'Fant ikke et design som holder avstanden. Prøv igjen, eller senk minste avstand.';
      }, 30);
    };
    brow.appendChild(bb);
  };
  addBro('Tilfeldig broderidesign', 'main', false);
  addBro('Broderi med nye former', '', true);
  bro.appendChild(brow);
  help(bro, 'Lager et tilfeldig design der linjer som går nesten parallelt alltid har minst valgt avstand mellom seg. Krysninger er greit.');
  groups.push(buttonGroup(bro, [{ name: 'Broderisjekk av', v: false }, { name: 'Broderisjekk på', v: true }],
    it => S.checkOn === it.v, it => S.checkOn = it.v));
  help(bro, 'På: farger streken etter tettheten: grønn er god avstand, gul er nær grensen, oransje og rød er for tett. Bare på skjermen.');
  help(bro, 'Sjekken er bare veiledende. Den kan ikke avgjøre om designet egner seg som broderifil; det avhenger også av stoff, tråd, stingtype og maskin. Prøvesy alltid først.');
  const st = document.createElement('p');
  st.id = 'gapstatus';
  st.className = 'gapstatus';
  st.setAttribute('aria-live', 'polite');
  bro.appendChild(st);
  const refresh = () => {
    for (const i of root.querySelectorAll('input[type=range], #own-story')) i._sync();
    back.disabled = !past.length;
    syncButtons();
    update();
  };
  back.disabled = true;

  const inn = sec('Innstillinger');
  const ta = document.createElement('textarea');
  ta.id = 'settings-in';
  ta.rows = 4;
  ta.spellcheck = false;
  ta.placeholder = 'Lim inn en delingslenke, maskinlesbare innstillinger, hele .txt-fila eller SVG-en';
  ta.setAttribute('aria-label', 'Maskinlesbare innstillinger');
  inn.appendChild(ta);
  const irow = document.createElement('div');
  irow.className = 'seg';
  const imsg = document.createElement('p');
  imsg.className = 'note';
  imsg.setAttribute('aria-live', 'polite');
  const ib = (text, cls, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (cls) b.className = cls;
    b.onclick = fn;
    irow.appendChild(b);
  };
  ib('Bruk innstillingene', 'main', () => {
    const v = parseSettings(ta.value);
    if (!v) { imsg.textContent = 'Fant ingen gyldige innstillinger i teksten.'; return; }
    apply(v);
    imsg.textContent = 'Innstillingene er brukt.';
  });
  ib('Kopier nåværende', '', async () => {
    const json = JSON.stringify(S);
    ta.value = json;
    try {
      await navigator.clipboard.writeText(json);
      imsg.textContent = 'Kopiert til utklippstavlen.';
    } catch (e) {
      ta.select();
      imsg.textContent = 'Innstillingene står i feltet og er markert. Trykk Ctrl+C (Cmd+C på Mac) for å kopiere.';
    }
  });
  inn.append(irow);
  help(inn, 'Bruk: henter et design fra en lenke eller tekst du har limt inn. Kopier: kopierer innstillingene for designet du ser på.');
  inn.append(imsg);

  const ark = sec('Ark');
  groups.push(buttonGroup(ark, FORMATS, f => S.format === f.id, f => S.format = f.id));
  help(ark, 'Papirformatet tegningen lages for. Mål i millimeter.');
  const o = buttonGroup(ark, [{ name: 'Stående', v: false }, { name: 'Liggende', v: true }],
    it => S.landscape === it.v || (paper().square && !it.v), it => S.landscape = it.v);
  o.dataset.orient = '1';
  groups.push(o);
  help(ark, 'Snur arket. Gjelder ikke kvadratiske formater.');
  groups.push(buttonGroup(ark, [{ name: 'Vis margin på skjerm' }],
    () => S.showMargin, () => S.showMargin = !S.showMargin));
  help(ark, 'Viser margen som en stiplet linje. Den kommer ikke med i filene.');

  const pennToggles = (current) => {
        groups.push(buttonGroup(current, NODES.map(n => ({ name: n.name, v: n.v })),
          it => S.nodes === it.v, it => S.nodes = it.v));
        help(current, 'Kantede: rette linjestykker. Glatte: kurve gjennom punktene. Myke: rundere kurve mellom punktene.');
        groups.push(buttonGroup(current, [{ name: 'Tegn utenfra og inn', v: false }, { name: 'Tegn innenfra og ut', v: true }],
          it => S.reverse === it.v, it => S.reverse = it.v));
        help(current, 'Hvor plotteren eller broderimaskinen begynner å tegne.');
        groups.push(buttonGroup(current, [{ name: 'Jevn node-avstand av', v: false }, { name: 'Jevn node-avstand på', v: true }],
          it => S.stitchOn === it.v, it => S.stitchOn = it.v));
        help(current, 'På: nodene legges med valgt node-avstand (1,5–6 mm). Av: nodene følger oppløsningen, best for plotter.');
  };
  for (const def of SLIDERS) {
    const current = sec(def.g);
    if (def.k === 'stitch') pennToggles(current);
    const wrap = document.createElement('div');
    wrap.className = 'sl';
    const top = document.createElement('span');
    top.className = 'top';
    const name = document.createElement('label');
    name.textContent = def.l;
    name.htmlFor = 'sl-' + def.k;
    // Tallfelt man kan skrive i; godtar både komma og punktum.
    const box = document.createElement('span');
    box.className = 'num';
    const val = document.createElement('input');
    val.type = 'text';
    val.inputMode = 'decimal';
    val.id = 'nf-' + def.k;
    val.setAttribute('aria-label', def.l + (def.u ? ' (' + def.u + ')' : ''));
    box.appendChild(val);
    if (def.u) { const u = document.createElement('span'); u.textContent = def.u; box.appendChild(u); }
    top.append(name, box);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.id = 'sl-' + def.k;
    Object.assign(inp, { min: def.min, max: def.max, step: def.step });
    inp.value = S[def.k];
    const show = () => { if (document.activeElement !== val) val.value = fmt(S[def.k], def.d).replace(/\s/g, ''); };
    const commit = () => {
      const v = parseFloat(val.value.replace(/\s/g, '').replace(/\u2212/g, '-').replace(',', '.'));
      if (isFinite(v)) {
        const snapped = Math.round(v / def.step) * def.step;
        S[def.k] = Math.round(Math.min(def.max, Math.max(def.min, snapped)) * 1e6) / 1e6;
        inp.value = S[def.k];
        update();
      }
      val.value = fmt(S[def.k], def.d).replace(/\s/g, '');
    };
    val.onchange = commit;
    val.onkeydown = e => { if (e.key === 'Enter') { commit(); val.blur(); } };
    inp.oninput = () => { S[def.k] = parseFloat(inp.value); show(); update(); };
    inp._sync = () => { inp.value = S[def.k]; show(); };
    show();
    wrap.append(top, inp);
    if (def.h) { const hp = document.createElement('span'); hp.className = 'help'; hp.textContent = def.h; wrap.appendChild(hp); }
    // Minste avstand står rett under broderisjekk-knappen, over resultatet.
    if (def.g === 'Broderi') document.getElementById('gapstatus').before(wrap);
    else current.appendChild(wrap);
    if (def.k === 'p2') {
      groups.push(buttonGroup(current, [{ name: 'Samme vei', v: false }, { name: 'Motsatt vei', v: true }],
        it => S.rev2 === it.v, it => S.rev2 = it.v));
      help(current, 'Hvilken vei den ekstra pendelen går rundt.');
    }
    if (def.k === 'grow') {
      groups.push(buttonGroup(current, [{ name: 'Lås endene til en kryssende linje' }],
        () => S.lockEnds, () => S.lockEnds = !S.lockEnds));
      help(current, 'Kutter start og slutt så begge ender ligger på en linje de krysser, så nær midten som mulig.');
    }
  }
  const top = document.createElement('section');
  top.className = 'toprow';
  const trow = document.createElement('div');
  trow.className = 'seg';
  const tmsg = document.createElement('p');
  tmsg.id = 'topmsg';
  tmsg.className = 'note';
  tmsg.setAttribute('aria-live', 'polite');
  saveButtons(trow, () => tmsg);
  top.append(trow);
  help(top, SAVE_HELP);
  top.append(tmsg);
  root.prepend(top);

  const act = sec('Lagre');
  const row = document.createElement('div');
  row.className = 'seg';
  saveButtons(row, () => document.getElementById('savemsg'));
  act.appendChild(row);
  help(act, SAVE_HELP);
  groups.push(buttonGroup(act, [{ name: 'Kontrollrute i PDF av', v: false }, { name: 'Kontrollrute i PDF på', v: true }],
    it => checkSquare === it.v, it => {
      checkSquare = it.v;
      try { localStorage.setItem(CHECK_STORE, it.v ? 'på' : 'av'); } catch (e) {}
    }));
  help(act, 'På: siden med innstillinger i PDF-en får en rute på 50 × 50 mm. Skriv ut i 100 %, og mål den med linjal for å sjekke at utskriften har riktig størrelse. Ruten kommer aldri med i selve tegningen, SVG-en eller PNG-en.');
  const msg = document.createElement('p');
  msg.id = 'savemsg';
  msg.className = 'note';
  msg.setAttribute('aria-live', 'polite');
  act.appendChild(msg);
  const story = document.createElement('div');
  story.id = 'story';
  story.className = 'story';
  act.appendChild(story);
  const own = document.createElement('textarea');
  own.id = 'own-story';
  own.rows = 3;
  own.placeholder = 'Din egen historie om designet (følger med i innstillingene og .txt-fila)';
  own.setAttribute('aria-label', 'Din egen historie');
  own.value = S.story;
  own.oninput = () => { S.story = own.value.replace(/[{}]/g, ''); saveState(); showStory(); };
  own._sync = () => { own.value = S.story; };
  act.appendChild(own);

  // Rekkefølge etter arbeidsflyt.
  for (const t of ['Design', 'Tegning', 'Ark', 'Pendel, vannrett (X)', 'Pendel, loddrett (Y)', 'Rotasjon', 'Ekstra pendel', 'Bølgende utslag', 'Skrå og skiftende', 'Gjentakelse', 'Penn', 'Broderi', 'Innstillinger', 'Lagre'])
    if (secs[t]) root.appendChild(secs[t]);
  root.prepend(top);

  syncButtons();
}

// ---------- SVG og innstillinger ----------

// Filnavn: tidspunktet designet sist ble endret (med sekunder) og en kort
// kode regnet ut fra alle innstillingene. SVG, txt og PNG av samme design
// får samme navn; to ulike design får aldri samme kode.
let designKey = '', designTime = new Date();
function noteDesign() {
  const k = JSON.stringify(S);
  if (k !== designKey) { designKey = k; designTime = new Date(); }
}
function designCode() {
  let h = 0x811c9dc5;
  for (let i = 0; i < designKey.length; i++) { h ^= designKey.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).padStart(7, '0');
}
function fileBase() {
  const d = designTime, z = n => String(n).padStart(2, '0');
  const t = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
  return `UrticaOpenHarmonograph-${paper().id}-${t}-${designCode()}`;
}

function settingsText() {
  const P = paper();
  const lines = [
    'UrticaOpenHarmonograph – innstillinger',
    `Versjon: ${VERSJON}`,
    `Lagret: ${new Date().toLocaleString('nb-NO')}`,
    `Filnavn: ${fileBase()}`,
    '',
    ...(storyText() ? ['Historie:', storyText(), ''] : []),
    ...(S.story ? ['Din historie:', S.story, ''] : []),
    `Format: ${P.name} (${P.w} × ${P.h} mm)${P.square ? '' : S.landscape ? ', liggende' : ', stående'}`,
    `Noder: ${NODES.find(n => n.v === S.nodes).name}`,
    `Retning: ${S.reverse ? 'innenfra og ut' : 'utenfra og inn'}`,
    `Jevn node-avstand: ${S.stitchOn ? 'på' : 'av'}`,
    `Broderisjekk: ${S.checkOn ? 'på' : 'av'}`,
    `Ender låst til kryssende linje: ${S.lockEnds ? (endsOk ? 'ja' : 'ja, men ingen kryssing funnet') : 'nei'}`,
  ];
  let g = '';
  // Former som er av, tas ikke med, så lista ikke blir lengre enn nødvendig.
  const off = { 'Ekstra pendel': !S.a2, 'Bølgende utslag': !S.wa, 'Skrå og skiftende': S.skew === 90 && !S.df, Gjentakelse: S.sym === 1 };
  for (const d of SLIDERS) {
    if (off[d.g]) continue;
    if (d.g !== g) { g = d.g; if (g !== 'Ark') lines.push('', g); }
    lines.push(`${d.l}: ${fmt(S[d.k], d.d)}${d.u ? ' ' + d.u : ''}`);
    if (d.k === 'p2') lines.push(`Retning: ${S.rev2 ? 'motsatt vei' : 'samme vei'}`);
  }
  lines.push('', `Strek: ${fmt(pathLength(pts) / 1000, 2)} m, ${fmt(pts.length, 0)} punkter`,
  );
  lines.push('', 'Maskinlesbare innstillinger:', JSON.stringify(S));
  return lines.join('\n');
}

function svgText(txt) {
  const P = paper();
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r = v => (Math.round(v * 1000) / 1000).toString();
  const d = pathD(pts, S.nodes, r);
  const join = S.nodes === 'kantet' ? 'miter' : 'round';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${P.w}mm" height="${P.h}mm" viewBox="0 0 ${P.w} ${P.h}">
<desc>${esc(txt)}</desc>
<path id="harmonograf" d="${d}" fill="none" stroke="#000000" stroke-width="${S.stroke}" stroke-linecap="round" stroke-linejoin="${join}"/>
</svg>
`;
}

// I Claude brukes plattformens nedlasting; i p5-editoren eller en vanlig nettleser en vanlig lenke.
let downloadsReady = null;
function getDownloads() {
  if (!downloadsReady && window.claude && window.claude.use)
    downloadsReady = window.claude.use('downloads').catch(() => null);
  return downloadsReady;
}

async function saveFile(name, data, mime) {
  const ready = getDownloads();
  if (ready) {
    // Når siden er delt med andre, f.eks. åpnet fra en lenke på iPhone, gir
    // Claude ingen nedlasting. Da vises filen i stedet, så den kan kopieres
    // eller lagres som bilde.
    const dl = await Promise.race([ready, new Promise(r => setTimeout(() => r(null), 4000))]);
    if (!dl) { await showFallback(name, data, mime); return 'fallback'; }
    try {
      await dl.save({ filename: name, data });
    } catch (e) {
      const code = e && e.code;
      if (code === 'declined' || code === 'rate_limited') throw e;
      await showFallback(name, data, mime);
      return 'fallback';
    }
    return 'saved';
  }
  // Fra Hjem-skjermen på iPhone og iPad er vanlige nedlastinger upålitelige.
  // Der åpnes delingsmenyen, som har «Arkiver i Filer» og «Arkiver bilde».
  const files = [new File([data], name, { type: mime })];
  const canShare = !!navigator.canShare && navigator.canShare({ files });
  if (navigator.standalone && canShare) {
    try {
      await navigator.share({ files });
      return 'saved';
    } catch (e) {
      if (e.name === 'AbortError') throw { code: 'declined' };
      if (e.name === 'NotAllowedError') throw { code: 'rate_limited' };
    }
  }
  const a = document.createElement('a');
  // Med sin egen filtype blir PDF og tekst åpnet i stedet for lagret i noen
  // nettlesere, særlig Safari på iPhone og iPad. Navnet gir riktig filtype.
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Safari på iPhone og iPad spør først og henter filen etterpå. Fjernes
  // adressen før det, blir det ingen fil, så den beholdes til neste lagring.
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = a.href;
  return canShare && matchMedia('(pointer: coarse)').matches ? files : undefined;
}
let lastUrl = null;

// Melding etter lagring. På mobil og nettbrett følger det med en knapp til
// delingsmenyen, i tilfelle nettleseren ikke lagrer filen selv.
function savedMessage(msg, name, r) {
  if (!Array.isArray(r)) { msg.textContent = `Lagret ${name}`; return; }
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'share';
  b.textContent = 'Lagre med delingsmenyen';
  b.onclick = () => navigator.share({ files: r }).catch(() => {});
  msg.replaceChildren(`Laster ned ${name}. Kommer det ingen fil?`, b);
}

async function download(btn, msg, kind = 'svg') {
  const base = fileBase();
  const txt = settingsText();
  btn.disabled = true;
  msg.textContent = '';
  try {
    const r = kind === 'txt' ? await saveFile(base + '.txt', txt, 'text/plain')
      : kind === 'pdf' ? await saveFile(base + '.pdf', pdfBlob(txt), 'application/pdf')
      : await saveFile(base + '.svg', svgText(txt), 'image/svg+xml');
    if (r === 'fallback') msg.textContent = 'Nedlasting er ikke tilgjengelig her, så filen vises i et eget vindu.';
    else savedMessage(msg, `${base}.${kind}`, r);
  } catch (e) {
    msg.textContent = e && e.code === 'declined' ? 'Nedlastingen ble avbrutt.'
      : e && e.code === 'rate_limited' ? 'Vent litt og prøv igjen.'
      : 'Nedlasting er ikke tilgjengelig her. Åpne siden i claude.ai eller p5-editoren.';
  } finally {
    btn.disabled = false;
  }
}

// PNG i 300 dpi: hvit bakgrunn, svart strek, samme mål som SVG-en.
function pngBlob() {
  const P = paper();
  const k = 300 / 25.4;
  const c = document.createElement('canvas');
  c.width = Math.round(P.w * k);
  c.height = Math.round(P.h * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(k, k);
  g.strokeStyle = '#000';
  g.lineWidth = S.stroke;
  g.lineCap = 'round';
  g.lineJoin = S.nodes === 'kantet' ? 'miter' : 'round';
  g.stroke(new Path2D(pathD(pts, S.nodes)));
  return new Promise(res => c.toBlob(res, 'image/png'));
}

async function downloadPng(btn, msg = document.getElementById('savemsg')) {
  const name = fileBase() + '.png';
  btn.disabled = true;
  msg.textContent = '';
  try {
    const r = await saveFile(name, await pngBlob(), 'image/png');
    if (r === 'fallback') msg.textContent = 'Nedlasting er ikke tilgjengelig her, så bildet vises i et eget vindu.';
    else savedMessage(msg, name, r);
  } catch (e) {
    msg.textContent = e && e.code === 'declined' ? 'Nedlastingen ble avbrutt.'
      : e && e.code === 'rate_limited' ? 'Vent litt og prøv igjen.'
      : 'Nedlasting er ikke tilgjengelig her. Åpne siden i claude.ai eller p5-editoren.';
  } finally {
    btn.disabled = false;
  }
}

// ---------- PDF ----------
// Side 1: designet som vektor i riktig mm-format. Deretter (A4): innstillingene,
// med historie og kilder, og kontrollruten øverst til høyre om den er på.
// Skrevet direkte som PDF uten eksterne biblioteker, så den virker overalt
// der siden virker.
function pdfOps(d) {
  const tok = d.match(/[MLCQ]|-?[\d.]+(?:e-?\d+)?/g) || [];
  const f = v => (Math.round(v * 1000) / 1000).toString();
  const out = [];
  let cmd = '', i = 0, cx = 0, cy = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M' || cmd === 'L') {
      cx = num(); cy = num();
      out.push(`${f(cx)} ${f(cy)} ${cmd === 'M' ? 'm' : 'l'}`);
      if (cmd === 'M') cmd = 'L';
    } else if (cmd === 'C') {
      const a = [num(), num(), num(), num(), num(), num()];
      out.push(a.map(f).join(' ') + ' c');
      cx = a[4]; cy = a[5];
    } else if (cmd === 'Q') {
      const qx = num(), qy = num(), x = num(), y = num();
      out.push([cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy), x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x, y].map(f).join(' ') + ' c');
      cx = x; cy = y;
    } else i++;
  }
  return out.join('\n');
}

// Tekst til WinAnsi (æøå og de vanligste tegnene), med PDF-escaping.
function pdfStr(t) {
  const map = { '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '…': 0x85, '•': 0x95, '€': 0x80, '−': 0x2d, '·': 0xb7, ' ': 0x20, ' ': 0x20 };
  let s = '';
  for (const ch of t) {
    let c = map[ch] ?? ch.codePointAt(0);
    if (c > 255) c = 0x3f;
    const k = String.fromCharCode(c);
    s += k === '(' || k === ')' || k === '\\' ? '\\' + k : k;
  }
  return '(' + s + ')';
}

// De første `rows` linjene får bredden `narrow`, så det blir plass til noe ved siden av.
function wrapLines(text, wide, rows = 0, narrow = wide) {
  const out = [];
  let n;
  for (const raw of text.split('\n')) {
    let line = raw;
    if (!line) { out.push(''); continue; }
    while (line.length > (n = out.length < rows ? narrow : wide)) {
      let cut = line.lastIndexOf(' ', n);
      if (cut < n * 0.5) cut = n;
      out.push(line.slice(0, cut));
      line = line.slice(cut).replace(/^ /, '');
    }
    out.push(line);
  }
  return out;
}

// Kontrollrute på 50 × 50 mm med øvre høyre hjørne i (right, top), i punkter.
// Gir tegnekoden og hvor langt ned teksten under ruten går.
function checkBox(right, top, fs, lh) {
  const k = 72 / 25.4, a = 50, left = right - a * k;
  let s = `q\n${k.toFixed(6)} 0 0 ${k.toFixed(6)} ${left.toFixed(3)} ${(top - a * k).toFixed(3)} cm\n0 0 0 RG 0.2 w 0 J 0 j\n0 0 ${a} ${a} re S\n`;
  // Hakk for hver centimeter langs innsiden.
  for (let i = 10; i < a; i += 10) s += `${i} 0 m ${i} 2 l S\n0 ${i} m 2 ${i} l S\n`;
  s += 'Q\n';
  const lines = wrapLines('Kontrollrute 50 × 50 mm\nSkriv ut alle sidene i 100\u00a0% eller «faktisk størrelse». Mål sidene med linjal. De skal være 50\u00a0mm.',
    Math.floor(a * k / (fs * 0.6)));
  const y = top - a * k - fs - 4;
  s += `BT\n/F1 ${fs} Tf\n${lh} TL\n${left.toFixed(2)} ${(y + lh).toFixed(2)} Td\n` + lines.map(l => pdfStr(l) + " '\n").join('') + 'ET\n';
  return { ops: s, bottom: y - lines.length * lh };
}

function pdfBlob(txt) {
  const P = paper();
  const k = 72 / 25.4;
  const W = +(P.w * k).toFixed(3), H = +(P.h * k).toFixed(3);
  const join = S.nodes === 'kantet' ? 0 : 1;
  const draw = `q\n${k.toFixed(6)} 0 0 ${(-k).toFixed(6)} 0 ${H} cm\n0 0 0 RG ${S.stroke} w 1 J ${join} j\n` +
    pdfOps(pathD(pts, S.nodes)) + '\nS\nQ\n';
  // Tekstsider i A4 med Courier 9 pt (fast bredde gir sikker linjebryting).
  const AW = 595.28, AH = 841.89, fs = 9, lh = 11.5, mx = 50, top = AH - 56;
  const chars = w => Math.floor(w / (fs * 0.6));
  const box = checkSquare ? checkBox(AW - mx, top, fs, lh) : null;
  const lines = box
    ? wrapLines(txt, chars(AW - 2 * mx), Math.ceil((top - box.bottom) / lh), chars(AW - 2 * mx - 50 * k - 10))
    : wrapLines(txt, chars(AW - 2 * mx));
  const per = Math.floor((top - 50) / lh);
  const textPages = [];
  for (let i = 0; i < lines.length; i += per) {
    let s = `BT\n/F1 ${fs} Tf\n${lh} TL\n${mx} ${top} Td\n`;
    for (const l of lines.slice(i, i + per)) s += pdfStr(l) + " '\n";
    textPages.push(s + 'ET\n');
  }
  const objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const catalog = add(''), pages = add(''), font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
  const kids = [];
  const page = (content, w, h) => {
    const c = add(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
    kids.push(add(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${c} 0 R >>`));
  };
  page(draw, W, H);
  textPages.forEach((t, i) => page(i === 0 && box ? box.ops + t : t, AW, AH));
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pages} 0 R >>`;
  objs[pages - 1] = `<< /Type /Pages /Kids [${kids.map(n => n + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  const info = add(`<< /Title ${pdfStr(fileBase())} /Creator (UrticaOpenHarmonograph) >>`);
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return new Blob([bytes], { type: 'application/pdf' });
}

// ---------- Tilfeldig, men harmonisk ----------
// Fire familier gir tydelig ulike typer figurer:
//  klassisk  – Lissajous-forhold som vrir seg sakte og dempes innover
//  rosett    – en flat ellipse på et ark som snurrer, gir blomster/rosetter
//  spiral    – nesten sirkel på et sakte snurrende ark, gir virvler
//  knute     – høyere forhold og ulik demping, gir vevde, kantede mønstre
// Lengden og dempingen velges så streken ender på 5–35 % av full størrelse.
const FAMILIES = ['klassisk', 'klassisk', 'rosett', 'rosett', 'spiral', 'knute'];
const RATIOS = {
  klassisk: [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [1, 3], [3, 1], [3, 5], [5, 3], [4, 5], [5, 4], [2, 5], [5, 2], [1, 4]],
  knute: [[3, 5], [5, 3], [4, 7], [5, 6], [6, 5], [5, 7], [7, 5], [3, 7], [2, 7], [5, 8], [7, 8], [4, 9]],
};

function randomCandidate(fam = FAMILIES[Math.floor(Math.random() * FAMILIES.length)]) {
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sign = () => pick([1, -1]);
  const snap = (v, step) => Math.round(Math.round(v / step) * step * 1e4) / 1e4;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let fx = 1, fy = 1, tx = 0, ty = 0, px = 90, py = 0, ax = 95, ay = 95, spin = 0, turns, end = r(0.05, 0.35);

  if (fam === 'klassisk' || fam === 'knute') {
    [fx, fy] = pick(RATIOS[fam]);
    turns = r(20, 60) / Math.sqrt(Math.max(fx, fy));
    // Høye forhold vrir seg mindre, ellers ligger nabolinjene hulter til bulter.
    const twist = fam === 'knute' ? r(0.15, 0.6) : r(0.2, 1.2);
    const dt = snap(twist * Math.min(1, 2 / Math.max(fx, fy)) / turns, 0.0005) * sign();
    if (Math.random() < 0.5) tx = dt; else ty = dt;
    px = Math.round(r(0, 360)); py = Math.round(r(0, 360));
    ax = Math.round(r(75, 100)); ay = Math.random() < 0.5 ? ax : Math.round(r(60, 100));
    if (Math.random() < 0.3) spin = snap(r(0.002, 0.012), 0.0005) * sign();
  } else if (fam === 'rosett') {
    // Smal ellipse som roterer: antall «blader» styres av hvor fort arket snurrer.
    fx = fy = pick([1, 1, 2, 3]);
    px = 90; py = 0;
    ax = 100; ay = Math.round(r(8, 55));
    spin = snap(r(0.02, 0.25), 0.0005) * sign();
    turns = r(20, 70);
    if (Math.random() < 0.4) ty = snap(r(0.001, 0.01), 0.0005) * sign();
    end = r(0.15, 0.4);
    if (Math.random() < 0.25) { fy = fx + 1; ay = Math.round(r(30, 70)); spin = snap(r(0.002, 0.02), 0.0005) * sign(); }
  } else {
    // spiral: nesten sirkel som er litt skjev, på et sakte snurrende ark
    px = 90; py = Math.round(r(-25, 25));
    ax = 100; ay = Math.round(r(70, 100));
    spin = snap(r(0.003, 0.03), 0.0005) * sign();
    ty = snap(r(0.001, 0.012), 0.0005) * sign();
    turns = r(30, 90);
  }
  turns = clamp(snap(turns, 5), 10, 400);
  tx = clamp(tx, -0.05, 0.05); ty = clamp(ty, -0.05, 0.05);
  const d = clamp(snap(Math.log(1 / end) / turns, 0.0005), 0.0005, 0.08);
  const d2 = Math.random() < (fam === 'knute' ? 0.2 : 0.6) ? d : clamp(snap(d * r(0.6, 1.5), 0.0005), 0.0005, 0.08);
  return {
    ...S, ...FORMS_OFF,
    fx, fy, tx, ty, px: (px + 360) % 360, py: (py + 360) % 360, ax, ay, dx: d, dy: d2,
    spin, rot0: Math.random() < 0.5 ? 0 : Math.round(r(0, 180)),
    story: '', grow: Math.round(r(12, 30)),
    turns, res: Math.max(fx, fy) >= 4 || Math.abs(spin) > 0.1 ? 300 : 200,
    family: fam,
  };
}

// Tilfeldige design med de nye formene. Hver type bygger på én av dem:
//  blomst  – ekstra pendel oppå en sirkel eller ellipse
//  mandala – et kort design gjentatt rundt sentrum
//  bølge   – utslag som bølger, enten som kronblad eller som ringer
//  skrå    – Lissajous-forhold med skrå retninger
//  skift   – frekvens som endrer seg underveis
const NEW_FAMILIES = ['blomst', 'mandala', 'bølge', 'skrå', 'skift'];
function newCandidate(fam) {
  const r = (a, b) => a + Math.random() * (b - a);
  const int = (a, b) => Math.floor(r(a, b + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sign = () => pick([1, -1]);
  const snap = (v, step) => Math.round(Math.round(v / step) * step * 1e4) / 1e4;
  const c = { ...S, ...FORMS_OFF, fx: 1, fy: 1, tx: 0, ty: 0, px: 90, py: 0, ax: 100, ay: 100, spin: 0,
    rot0: int(0, 180), story: '', grow: int(12, 30), res: 300, family: fam };
  let end = r(0.1, 0.4);
  if (fam === 'blomst') {
    c.f2 = int(2, 8); c.a2 = int(25, 75); c.p2 = int(0, 360); c.rev2 = Math.random() < 0.6;
    c.ay = Math.random() < 0.6 ? 100 : int(50, 90);
    c.turns = int(8, 30);
    if (Math.random() < 0.7) c.t2 = snap(r(0.003, 0.03), 0.0005) * sign();
    else c.spin = snap(r(0.002, 0.02), 0.0005) * sign();
  } else if (fam === 'mandala') {
    c.sym = pick([3, 4, 5, 6, 8]);
    [c.fx, c.fy] = pick([[1, 1], [1, 1], [1, 2], [2, 1], [2, 3], [3, 2]]);
    c.px = int(0, 360); c.py = int(0, 360); c.ay = int(30, 100);
    c.turns = int(3, 9); c.grow = int(25, 50);
    c.spin = snap(r(0.005, 0.06), 0.0005) * sign();
    if (Math.random() < 0.35) { c.a2 = int(20, 50); c.f2 = int(2, 5); c.rev2 = Math.random() < 0.5; }
    end = r(0.3, 0.7);
  } else if (fam === 'bølge') {
    c.wa = int(30, 75); c.turns = int(12, 35);
    if (Math.random() < 0.6) c.wf = int(3, 9) + (Math.random() < 0.6 ? snap(r(0.01, 0.06), 0.01) * sign() : 0);
    else { c.wf = snap(r(0.05, 0.25), 0.01); c.ay = int(60, 95); }
    c.spin = snap(r(0.002, 0.03), 0.0005) * sign();
  } else {
    [c.fx, c.fy] = pick(fam === 'skrå' ? [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [3, 4]] : [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2]]);
    c.px = int(0, 360); c.py = int(0, 360); c.ay = int(75, 100);
    c.turns = int(12, 40);
    if (fam === 'skrå') { c.skew = 90 + int(20, 50) * sign(); c.ty = snap(r(0.2, 1) / c.turns, 0.0005) * sign(); }
    else { c.df = snap(r(0.3, 2), 0.05) * sign(); if (Math.random() < 0.3) c.skew = 90 + int(15, 40) * sign(); }
  }
  c.ty = Math.min(0.05, Math.max(-0.05, c.ty));
  c.wf = Math.round(c.wf * 100) / 100;
  c.dx = c.dy = Math.min(0.08, Math.max(0.0005, snap(Math.log(1 / end) / c.turns, 0.0005)));
  return c;
}

// Hvor tett streken ligger: arket deles i ruter, og målet er strekmengden i de
// tetteste rutene (øvre kvartil). Uavhengig av format og margin.
// Luftige design ligger på 3–6, svarte og grøtete på 8 og oppover.
// Med en høyere andel (part) fanges også små, svarte flekker opp.
function inkDensity(p, part = 0.75) {
  const P = paper();
  const c = Math.max(1, Math.min(P.w, P.h) / 2 - S.margin) / 15;
  const cells = new Map();
  for (let i = 1; i < p.length; i++) {
    const k = Math.floor(p[i][0] / c) * 1000 + Math.floor(p[i][1] / c);
    cells.set(k, (cells.get(k) || 0) + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / c);
  }
  const v = [...cells.values()].sort((a, b) => a - b);
  return v.length ? v[Math.floor(part * (v.length - 1))] : 0;
}

// Velger figurtype først og prøver så flere forslag av den typen, så alle
// typene kommer like ofte som før. Et forslag godtas når det er luftig og låsing av
// endene ikke kutter bort mye av tegningen (lange, rene spiraler uten kryssinger).
// Finnes ingen slike, brukes det beste.
function randomDesign(families = FAMILIES) {
  const keep = S;
  const fam = families[Math.floor(Math.random() * families.length)];
  const airy = 4.5 + Math.random() * 1.5;
  let best = null, bestScore = -1;
  for (let i = 0; i < 40; i++) {
    const c = families === NEW_FAMILIES ? newCandidate(fam) : randomCandidate(fam);
    S = c;
    const raw = harmonograph();
    let light = Math.min(1, airy / inkDensity(raw));
    // De nye formene kan samle mange linjer på ett sted selv om resten er luftig.
    if (families === NEW_FAMILIES) light = Math.min(light, 1.6 * airy / inkDensity(raw, 0.96));
    if (light <= bestScore) continue; // kan ikke bli bedre, slipper å lete etter kryssinger
    const r = trimEnds(raw);
    const kept = r.ok ? pathLength(r.pts) / pathLength(raw) : 0;
    const score = light * Math.min(1, kept / 0.85);
    if (score > bestScore) { best = c; bestScore = score; }
    if (score >= 1) break;
  }
  S = keep;
  delete best.family;
  return best;
}

// ---------- Historier ----------
// Alle tekster er faktasjekket mot kildene som står bak hver av dem
// (sjekket 14.12.2026). Rene regnestykker (f.eks. at 3:5 og 5:6 blir en
// oktav sammen) trenger ingen kilde. Ikke legg til tekst uten kilde.
const SRC = {
  lis: 'Wikipedia: Jules Antoine Lissajous; historyofinformation.com: «Jules Antoine Lissajous Describes Lissajous Figures»',
  pyt: 'Wikipedia: Pythagorean tuning',
  just: 'Wikipedia: Just intonation',
  h7: 'Wikipedia: Harmonic seventh',
  st: 'Wikipedia: Septimal tritone',
  sw: 'Wikipedia: Septimal whole tone',
  gui: 'Wikipedia: Guilloché',
  hv: 'H. C. Newton (red.): Harmonic Vibrations and Vibration Figures (Newton & Co., London)',
};
const INTERVALS = {
  '1:1': { t: 'Unison (1:1). Begge svingningene har samme frekvens. Med litt finjustering glir de sakte ut av takt, og figuren vrir seg. Det er det samme som skjer når to nesten like toner gir svevning.' },
  '1:2': { t: 'Oktav (1:2). Den ene svingningen har dobbelt så mange svingninger som den andre, som en tone og den samme tonen en oktav over.', k: ['hv'] },
  '2:3': { t: 'Ren kvint (2:3). Pytagoreisk stemning bygges opp av rene kvinter i dette forholdet. Systemet har fått navn etter Pythagoras, men det er eldre og stammer trolig fra Mesopotamia.', k: ['pyt', 'hv'] },
  '3:4': { t: 'Ren kvart (3:4). Kvarten og kvinten utfyller hverandre: sammen blir de en oktav.', k: ['hv'] },
  '4:5': { t: 'Ren stor ters (4:5). Sammen med en ren kvint (2:3) bygger den en ren durakkord.', k: ['just'] },
  '5:6': { t: 'Ren liten ters (5:6). Snur du den, blir den en stor sekst (3:5), fordi de to sammen blir en oktav.' },
  '3:5': { t: 'Ren stor sekst (3:5). Snur du den, blir den en liten ters (5:6), fordi de to sammen blir en oktav.' },
  '5:8': { t: 'Ren liten sekst (5:8). Snur du den, blir den en stor ters (4:5), fordi de to sammen blir en oktav.' },
  '1:3': { t: 'Duodesim (1:3). En oktav pluss en kvint. Det er avstanden fra grunntonen til den tredje tonen i overtonerekken.' },
  '1:4': { t: 'To oktaver (1:4). Det er avstanden fra grunntonen til den fjerde tonen i overtonerekken.' },
  '2:5': { t: 'Stor desim (2:5). En ren stor ters (4:5) over oktaven.' },
  '4:9': { t: 'Stor none (4:9). To rene kvinter (2:3) stablet oppå hverandre.' },
  '4:7': { t: 'Harmonisk septim (4:7). Den kommer fra overtonerekken og er omtrent 32 cent lavere enn den lille septimen i likesvevende temperatur, slik et piano vanligvis er stemt. Barbershop-kvartetter stemmer gjerne septimakkorder med dette intervallet.', k: ['h7'] },
  '5:7': { t: 'Septimal tritonus (5:7), også kalt Huygens’ tritonus.', k: ['st'] },
  '7:8': { t: 'Septimal heltone (7:8), litt større enn en vanlig heltone.', k: ['sw'] },
};

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

function storyText(withSources = true) {
  const g = gcd(S.fx, S.fy);
  const a = Math.min(S.fx, S.fy) / g, b = Math.max(S.fx, S.fy) / g;
  const parts = [], keys = [];
  const it = INTERVALS[a + ':' + b];
  if (it) { parts.push(it.t); keys.push(...(it.k || [])); }
  const forms = [];
  if (S.a2) forms.push('En ekstra pendel går i sirkel oppå den første og lager løkker og bølger i streken.');
  if (S.wa) forms.push('Utslaget bølger, så tegningen vokser og krymper underveis.');
  if (S.skew !== 90) forms.push(`De to svingningene går i ${S.skew}° vinkel i stedet for rett vinkel, og det gjør figuren skjev.`);
  if (S.df) forms.push('Den loddrette frekvensen endrer seg litt underveis, så figuren glir over i nye former.');
  if (S.sym > 1) forms.push(`Den samme streken er tegnet ${S.sym} ganger rundt sentrum og henger sammen i midten.`);
  if (forms.length) {
    // Tekstene under gjelder den rene figuren, så her beskrives bare formene.
    parts.push(...forms);
  } else if (Math.abs(S.spin) >= 0.02 && Math.min(S.ax, S.ay) <= 60) {
    parts.push('Rosett: når arket snurrer under en flat ellipse, oppstår blader. Mønsteret ligner guilloché, de fine linjemønstrene som lages med en rosettmaskin («rose engine») og brukes på sedler og ur.');
    keys.push('gui');
  } else if (S.spin !== 0) {
    parts.push('Arket dreier sakte under pennen, så figuren virvler mens den dempes inn mot midten.');
  } else if (parts.length) {
    parts.push('Figuren er en dempet Lissajous-figur. Den er oppkalt etter Jules Antoine Lissajous, som i 1857 publiserte en studie der en lysstråle ble reflektert i speil festet på to stemmegafler.');
    keys.push('lis');
  }
  const text = parts.join(' ');
  if (!withSources || !keys.length) return text;
  return text + '\nKilder: ' + [...new Set(keys)].map(k => SRC[k]).join('; ') + '.';
}

function showStory() {
  const el = document.getElementById('story');
  if (!el) return;
  const t = storyText();
  el.textContent = t;
  el.hidden = !t;
}

// Fordeler punktene med lik avstand langs streken (node-avstand, nyttig som stinglengde
// i broderi). Første og siste punkt beholdes, så endene ligger der de lå.
function resample(p, step) {
  if (p.length < 2) return p;
  const out = [p[0]];
  let need = step;
  for (let i = 1; i < p.length; i++) {
    let [ax, ay] = p[i - 1];
    const [bx, by] = p[i];
    let seg = Math.hypot(bx - ax, by - ay);
    while (seg >= need) {
      const f = need / seg;
      ax += (bx - ax) * f; ay += (by - ay) * f;
      out.push([ax, ay]);
      seg -= need;
      need = step;
    }
    need -= seg;
  }
  const last = p[p.length - 1], prev = out[out.length - 1];
  if (Math.hypot(last[0] - prev[0], last[1] - prev[1]) > step * 0.3) out.push(last);
  else out[out.length - 1] = last;
  return out;
}

// Lager SVG-stien for valgt nodetype. r runder av tall (for filstørrelse).
function pathD(p, mode, r = v => v.toFixed(3)) {
  const n = p.length;
  if (n < 2) return '';
  const P = ([x, y]) => r(x) + ' ' + r(y);
  let d = 'M' + P(p[0]);
  if (mode === 'glatt' && n > 2) {
    for (let i = 0; i < n - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(n - 1, i + 2)];
      const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
      const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      d += ' C' + P(c1) + ' ' + P(c2) + ' ' + P(c);
    }
  } else if (mode === 'myk' && n > 2) {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d += ' L' + P(mid(p[0], p[1]));
    for (let i = 1; i < n - 1; i++) d += ' Q' + P(p[i]) + ' ' + P(mid(p[i], p[i + 1]));
    d += ' L' + P(p[n - 1]);
  } else {
    d += ' L' + p.slice(1).map(P).join(' ');
  }
  return d;
}

// Fire separate nedlastinger: SVG, innstillinger (.txt), PNG og PDF. Pluss delingslenke.
function saveButtons(row, msgOf) {
  const items = [
    ['Last ned SVG', 'main', b => download(b, msgOf(), 'svg')],
    ['Last ned PNG (300 dpi)', '', b => downloadPng(b, msgOf())],
    ['Last ned PDF (design + innstillinger)', '', b => download(b, msgOf(), 'pdf')],
    ['Del design (kopier lenke)', '', () => shareDesign(msgOf())],
    ['Last ned innstillinger (.txt)', '', b => download(b, msgOf(), 'txt')],
  ];
  for (const [text, cls, fn] of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (cls) b.className = cls;
    b.onclick = () => fn(b);
    row.appendChild(b);
  }
}

// ---------- Broderisjekk ----------
// Finner steder der to deler av streken går nesten parallelt (under ca. 10°)
// og ligger nærmere hverandre enn S.gap mm. Krysninger med større vinkel er
// greit. Måles i mm på arket, på punkter med 0,4 mm avstand langs streken.
function gapCheck(p, gap = S.gap) {
  const q = resample(p, 0.4);
  const n = q.length;
  if (n < 3) return { bad: 0, min: Infinity };
  const tx = new Float32Array(n), ty = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l; ty[i] = dy / l;
  }
  const cell = gap, grid = new Map();
  const key = (x, y) => Math.floor(x / cell) * 100000 + Math.floor(y / cell);
  for (let i = 0; i < n; i++) { const k = key(q[i][0], q[i][1]); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i); }
  const skip = Math.ceil(6 / 0.4); // ignorer naboer innen 6 mm langs streken
  const cosMax = Math.cos(10 * Math.PI / 180);
  let min = Infinity;
  const flag = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const cx = Math.floor(q[i][0] / cell), cy = Math.floor(q[i][1] / cell);
    let hit = false;
    for (let ox = -1; ox <= 1 && !hit; ox++) for (let oy = -1; oy <= 1 && !hit; oy++) {
      for (const j of grid.get((cx + ox) * 100000 + cy + oy) || []) {
        if (j <= i + skip) continue;
        const d = Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]);
        if (d >= gap) continue;
        if (Math.abs(tx[i] * tx[j] + ty[i] * ty[j]) < cosMax) continue;
        min = Math.min(min, d);
        hit = true;
        break;
      }
    }
    if (hit) flag[i] = 1;
  }
  // Korte stykker (under 8 mm) er en krysning i liten vinkel, ikke to linjer
  // som går side om side. Bare lengre stykker teller som for tett.
  const minRun = Math.ceil(8 / 0.4);
  let bad = 0;
  const marks = [];
  for (let i = 0; i < n;) {
    if (!flag[i]) { i++; continue; }
    let j = i;
    while (j < n && flag[j]) j++;
    if (j - i >= minRun) {
      bad += j - i;
      for (let k = i; k < j && marks.length < 600; k += 2) marks.push(q[k]);
    }
    i = j;
  }
  return { bad, min, marks, mm: bad * 0.4 };
}

// Fargeklasser for tetthet. Nesten parallell = under ca. 10° vinkel.
const DENS = [
  { name: 'God avstand', rgb: [30, 140, 80] },
  { name: 'Nær grensen (under dobbel avstand)', rgb: [215, 170, 0] },
  { name: 'For tett: én linje', rgb: [235, 110, 20] },
  { name: 'For tett: to eller flere linjer', rgb: [210, 30, 30] },
];

// Teller for hvert punkt hvor mange andre deler av streken som går nesten
// parallelt innenfor minste avstand, og om noen ligger innenfor dobbel avstand.
function densityMap(p, gap = S.gap) {
  const step = 0.4;
  const q = resample(p, step);
  const n = q.length;
  const cls = new Uint8Array(n);
  if (n < 3) return { q, cls, share: [1, 0, 0, 0] };
  const tx = new Float32Array(n), ty = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l; ty[i] = dy / l;
  }
  const R = gap * 2, grid = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.floor(q[i][0] / R) * 100000 + Math.floor(q[i][1] / R);
    let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i);
  }
  const skip = Math.ceil(6 / step);
  const cosMax = Math.cos(10 * Math.PI / 180);
  const count = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const cx = Math.floor(q[i][0] / R), cy = Math.floor(q[i][1] / R);
    const close = [];
    let near = false;
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      for (const j of grid.get((cx + ox) * 100000 + cy + oy) || []) {
        if (Math.abs(j - i) <= skip) continue;
        const d = Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]);
        if (d >= R) continue;
        if (Math.abs(tx[i] * tx[j] + ty[i] * ty[j]) < cosMax) continue;
        if (d < gap) close.push(j); else near = true;
      }
    }
    // Antall separate linjer: grupper indekser som ligger langt fra hverandre langs streken.
    let lines = 0;
    if (close.length) {
      close.sort((a, b) => a - b);
      lines = 1;
      for (let k = 1; k < close.length; k++) if (close[k] - close[k - 1] > skip) lines++;
    }
    const c = lines >= 2 ? 3 : lines === 1 ? 2 : near ? 1 : 0;
    cls[i] = c;
    count[c]++;
  }
  return { q, cls, share: count.map(c => c / n) };
}

let dens = null;
function showGap() {
  const el = document.getElementById('gapstatus');
  if (!el) return;
  if (!S.checkOn) {
    if (dens) { dens = null; redraw(); }
    el.textContent = '';
    return;
  }
  const r = gapCheck(pts);
  dens = densityMap(pts);
  el.classList.toggle('ok', !r.bad);
  el.textContent = '';
  const head = document.createElement('p');
  head.textContent = r.bad
    ? `Broderisjekk: ca. ${fmt(r.mm / 10, 1)} cm av streken går side om side med en annen linje nærmere enn ${fmt(S.gap, 1)} mm.`
    : `Broderisjekk: OK. Ingen lengre stykker går side om side nærmere enn ${fmt(S.gap, 1)} mm.`;
  el.appendChild(head);
  const ul = document.createElement('ul');
  ul.className = 'legend';
  DENS.forEach((c, i) => {
    const li = document.createElement('li');
    const sw = document.createElement('span');
    sw.className = 'sw';
    sw.style.background = `rgb(${c.rgb.join(',')})`;
    li.append(sw, `${c.name}: ${fmt(dens.share[i] * 100, 0)} %`);
    ul.appendChild(li);
  });
  el.appendChild(ul);
  redraw();
}

// Tilfeldig design som består broderisjekken. Broderidesign trenger få,
// godt adskilte løkker: en ellipse som snurrer raskt (rosett med 3–12
// blader) eller en Lissajous-figur med få runder som snurrer.
function embroideryCandidate() {
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sign = () => pick([1, -1]);
  const snap = (v, step) => Math.round(Math.round(v / step) * step * 1e4) / 1e4;
  const c = { ...S, ...FORMS_OFF, stitchOn: true, tx: 0, ty: 0, px: 90, py: 0, ax: 100, rot0: Math.round(r(0, 180)), story: '', res: 200,
    grow: 0 }; // ingen inn-/utfasing: den gir kroker når arket snurrer fort
  if (Math.random() < 0.7) {
    c.fx = c.fy = pick([1, 1, 1, 2, 3]);
    c.ay = Math.round(r(20, 50));
    c.spin = snap(r(0.15, 0.3), 0.0005) * sign();
    c.dx = c.dy = snap(r(0.01, 0.03), 0.0005);
    c.turns = Math.max(4, Math.round(r(0.9, 1.1) / Math.abs(c.spin)));
  } else {
    [c.fx, c.fy] = pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1]]);
    c.px = Math.round(r(0, 360)); c.py = Math.round(r(0, 360));
    c.ay = Math.round(r(50, 100));
    c.spin = snap(r(0.1, 0.25), 0.0005) * sign();
    c.dx = c.dy = snap(r(0.01, 0.04), 0.0005);
    c.turns = Math.max(3, Math.round(r(0.9, 1.1) / Math.abs(c.spin)));
  }
  return c;
}

// Broderidesign med de nye formene: få runder, og arket snurrer fort nok til
// at linjene holder avstand. Skiftende frekvens er ikke med, den gir ujevne figurer.
function newEmbroideryCandidate(fam) {
  const r = (a, b) => a + Math.random() * (b - a);
  const int = (a, b) => Math.floor(r(a, b + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const spin = lo => Math.round(r(lo, 0.3) * 2000) / 2000 * pick([1, -1]);
  const damp = (lo, hi) => Math.round(r(lo, hi) * 2000) / 2000;
  const c = { ...S, ...FORMS_OFF, stitchOn: true, fx: 1, fy: 1, tx: 0, ty: 0, px: 90, py: 0, ax: 100,
    rot0: int(0, 180), story: '', res: 200, grow: 0, turns: int(3, 8) };
  if (fam === 'blomst') {
    c.ay = 100; c.a2 = int(25, 70); c.f2 = int(2, 6); c.rev2 = Math.random() < 0.7;
    c.turns = int(3, 6); c.spin = spin(0.02); c.dx = damp(0.02, 0.08);
  } else if (fam === 'mandala') {
    c.sym = int(3, 8); c.ay = int(20, 70); c.grow = int(30, 50);
    c.turns = int(3, 4); c.spin = spin(0.02); c.dx = damp(0, 0.08);
  } else if (fam === 'bølge') {
    c.ay = int(30, 100); c.wa = int(15, 60); c.wf = int(2, 6); c.spin = spin(0.02); c.dx = damp(0.02, 0.08);
  } else {
    [c.fx, c.fy] = pick([[1, 1], [1, 2], [2, 1], [2, 3]]);
    c.px = int(0, 360); c.py = int(0, 360); c.ay = int(50, 100);
    c.skew = 90 + int(15, 45) * pick([1, -1]); c.spin = spin(0.08); c.dx = damp(0.01, 0.05);
  }
  c.dy = c.dx;
  return c;
}

function embroideryDesign(forms = false) {
  const keep = S;
  const fams = ['blomst', 'mandala', 'bølge', 'skrå'];
  const fam = fams[Math.floor(Math.random() * fams.length)];
  const t0 = Date.now();
  try {
    for (let i = 0; i < 80 && Date.now() - t0 < 5000; i++) {
      // Passer ingen av den valgte typen, prøves de andre også.
      const c = forms ? newEmbroideryCandidate(i < 50 ? fam : fams[i % fams.length]) : embroideryCandidate();
      S = c;
      const f = finalPath();
      if (S.lockEnds && !f.ok) continue;
      if (!gapCheck(f.pts).bad) return c;
    }
    return null;
  } finally {
    S = keep;
  }
}

// Reserve når nedlasting ikke er mulig (f.eks. delt side åpnet på iPhone):
// tekstfiler vises med Kopier-knapp, PNG vises som bilde man kan lagre.
function showFallback(name, data, mime) {
  return new Promise(resolve => {
    document.getElementById('fallback')?.remove();
    const ov = document.createElement('div');
    ov.id = 'fallback';
    ov.className = 'fallback';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    const box = document.createElement('div');
    box.className = 'fbox';
    const h = document.createElement('h2');
    h.textContent = name;
    const p = document.createElement('p');
    const row = document.createElement('div');
    row.className = 'seg';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Lukk';
    close.onclick = () => { ov.remove(); resolve(); };
    box.append(h, p);
    if (mime === 'image/png') {
      p.textContent = 'Nedlasting er ikke tilgjengelig i denne visningen. iPhone/iPad: trykk og hold på bildet og velg «Legg til i Bilder» eller «Del». Datamaskin: høyreklikk og velg «Lagre bilde som».';
      const img = document.createElement('img');
      img.alt = name;
      const fr = new FileReader();
      fr.onload = () => { img.src = fr.result; };
      fr.readAsDataURL(data);
      box.appendChild(img);
    } else if (mime === 'application/pdf') {
      p.textContent = 'PDF kan ikke lastes ned i denne visningen. Åpne tegningen på nettsiden, og trykk «Last ned PDF» der.';
      const go = document.createElement('a');
      go.className = 'golink';
      go.href = designLink();
      go.target = '_blank';
      go.rel = 'noopener';
      go.textContent = 'Åpne tegningen på nettsiden';
      row.appendChild(go);
    } else {
      p.textContent = 'Nedlasting er ikke tilgjengelig i denne visningen. Kopier innholdet og lim det inn i en tom tekstfil med navnet over' + (mime.includes('svg') ? ' (slutter på .svg).' : '.');
      const ta = document.createElement('textarea');
      ta.readOnly = true;
      ta.rows = 8;
      ta.value = data;
      box.appendChild(ta);
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'main';
      copy.textContent = 'Kopier';
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(data); copy.textContent = 'Kopiert'; }
        catch (e) { ta.focus(); ta.select(); copy.textContent = 'Merket, kopier med Cmd/Ctrl+C'; }
      };
      row.appendChild(copy);
    }
    row.appendChild(close);
    box.appendChild(row);
    ov.appendChild(box);
    ov.onclick = e => { if (e.target === ov) close.click(); };
    document.body.appendChild(ov);
    close.focus();
  });
}
