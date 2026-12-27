// Gjør at nettsiden åpnes uten nett, også fra Hjem-skjermen.
// Filene hentes fra nettet når det finnes, ellers fra lageret på enheten.
// Andre apper på samme nettadresse har egne lagre, så bare dette røres.
const LAGER = 'openharmonograf-1';
const FILER = ['./', 'sketch.js', 'style.css', 'app.js', 'manifest.webmanifest',
  'lib/p5.min.js', 'lib/skrift.css', 'lib/hanken-grotesk.woff2',
  'ikoner/ikon-180.png', 'ikoner/ikon-192.png', 'ikoner/ikon-512.png'];
const VENT = 3000; // ms før lageret brukes når nettet er tregt

self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER)
    .then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const fraNett = fetch(r).then(async svar => {
    if (svar.ok) await (await caches.open(LAGER)).put(r, svar.clone()).catch(() => {});
    return svar;
  });
  e.waitUntil(fraNett.catch(() => {}));
  e.respondWith(svarPaa(r, fraNett));
});

async function svarPaa(r, fraNett) {
  const lager = await caches.open(LAGER);
  const lagret = async () => await lager.match(r, { ignoreSearch: true })
    || (r.mode === 'navigate' ? lager.match('./') : undefined);
  const tid = new Promise(ok => setTimeout(ok, VENT));
  const svar = await Promise.race([fraNett.catch(() => null), tid]);
  return svar || await lagret() || fraNett;
}
