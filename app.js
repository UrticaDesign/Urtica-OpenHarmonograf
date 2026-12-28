// Bare for nettsiden: gjør den til en app som kan ligge på Hjem-skjermen og
// åpnes uten nett. Følger ikke med i UrticaOpenHarmonograph.html.
(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  const boks = document.getElementById('installer');
  const installert = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (installert) return;

  // iPad oppgir seg som Mac, men har berøringsskjerm.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    boks.hidden = false;
    return;
  }

  // Chrome og Edge har en egen installasjonsdialog.
  const knapp = document.getElementById('installer-knapp');
  let sporsmal = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    sporsmal = e;
    knapp.hidden = false;
  });
  addEventListener('appinstalled', () => { knapp.hidden = true; });
  knapp.onclick = () => {
    knapp.hidden = true;
    if (sporsmal) sporsmal.prompt();
    sporsmal = null;
  };
})();
