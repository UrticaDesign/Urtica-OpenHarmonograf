# UrticaOpenHarmonograph

En harmonograf-generator i nettleseren, laget med [p5.js](https://p5js.org). Den tegner én sammenhengende, tynn svart strek på hvit bakgrunn ut fra en svingende pendel. Designene er beregnet på penneplotter og digitalt broderi.

**[Åpne appen i nettleseren](https://urticadesign.github.io/UrticaOpenHarmonograph/)** eller **[last ned appen](https://github.com/UrticaDesign/UrticaOpenHarmonograph/releases/latest/download/UrticaOpenHarmonograph.html)** som én fil som virker uten internett.

Kort veiledning står i [wikien](https://github.com/UrticaDesign/UrticaOpenHarmonograph/wiki), og nytt i hver versjon står i [CHANGELOG.md](CHANGELOG.md).

## Hva den kan

- Slidere for frekvens, fase, amplitude, demping, papirrotasjon og lengde
- Ekstra pendel, bølgende utslag, skrå svingning, skiftende frekvens og gjentakelse rundt sentrum. Alle er av fra start
- Lerret: 140 × 140 mm, 200 × 200 mm, 200 × 260 mm, A5, A4 og A3, med justerbar margin
- Knapper for tilfeldige harmoniske design og broderidesign, med og uten de nye formene
- Valgfri node-avstand (stinglengde), nodetype og sjekk av avstand mellom linjer for broderi
- Nedlasting som SVG i millimeter, PNG (300 dpi), PDF og tekstfil med innstillingene
- «Del design»: en lenke som åpner samme tegning hos mottakeren. Designet, også din egen historie, ligger i selve lenken, og ingenting lagres på nett
- Kontrollrute på 50 × 50 mm på siden med innstillinger i PDF-en, så du kan måle at utskriften har riktig størrelse. Den kan slås av

## Slik bruker du den

- **I nettleseren:** Åpne lenken over.
- **På iPhone og iPad:** Åpne lenken i Safari, trykk Del-knappen og velg «Legg til på Hjem-skjermen». Appen får eget ikon og virker uten nett.
- **Uten nett:** Last ned `UrticaOpenHarmonograph.html` med lenken over, og åpne filen i en nettleser.
- **I p5.js-editoren:** Lag en ny skisse på [editor.p5js.org](https://editor.p5js.org), og erstatt innholdet i `index.html`, `sketch.js` og `style.css` med filene herfra. Bytt `lib/p5.min.js` i `index.html` med `https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.1/p5.min.js`.

Vil du gjenskape et design, limer du inn innholdet i tekstfilen, hele SVG-en eller en delingslenke, i feltet «Innstillinger».

## Filene

| Fil | Innhold |
| --- | --- |
| `index.html` | Selve siden. Laster p5.js 1.11.1 fra `lib/`, `style.css`, `sketch.js` og `app.js` |
| `sketch.js` | Pendelen, designene, broderisjekken og nedlastingene |
| `style.css` | Utseendet |
| `bygg.py` | Lager `UrticaOpenHarmonograph.html`, hele appen i én fil. Kjør `python3 bygg.py` |
| `lib/` | p5.js og skriften Hanken Grotesk |
| `app.js`, `sw.js`, `manifest.webmanifest`, `ikoner/` | Gjør at nettsiden kan legges på Hjem-skjermen og virker uten nett |
| `wiki/Home.md` | Forsiden i wikien. Kopieres dit automatisk |

## Ny versjon

Endre `VERSJON` i `sketch.js` og legg til et avsnitt i `CHANGELOG.md`. Når endringen er på `main`, legges utgivelsen ut automatisk.

## Lisens

- **Kildekode:** GNU General Public License v3.0 – se [LICENSE](LICENSE).
- **Tegninger:** Alle design du lager med verktøyet, er frie til privat og kommersiell bruk.
- **p5.js** har lisensen LGPL-2.1, se [lib/p5-LICENSE.txt](lib/p5-LICENSE.txt).
- **Hanken Grotesk** har lisensen SIL OFL 1.1, se [lib/hanken-grotesk-LICENSE.txt](lib/hanken-grotesk-LICENSE.txt).
