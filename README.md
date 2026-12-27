# Urtica OpenHarmonograf

En harmonograf-generator i nettleseren, laget med [p5.js](https://p5js.org). Den tegner én sammenhengende, tynn svart strek på hvit bakgrunn ut fra én svingende pendel. Designene er beregnet på penneplotter og digitalt broderi.

## Hva den kan

- Slidere for frekvens, fase, amplitude, demping, papirrotasjon og lengde
- Lerret: 140 × 140 mm, 200 × 200 mm, 200 × 260 mm, A5, A4 og A3, med justerbar margin
- Knapp for tilfeldig harmonisk design og for tilfeldig broderidesign
- Valgfri node-avstand (stinglengde), nodetype og sjekk av avstand mellom linjer for broderi
- Nedlasting som SVG i millimeter, PNG (300 dpi), PDF og tekstfil med innstillingene
- «Del design»: en lenke som åpner samme tegning hos mottakeren. Designet, også din egen historie, ligger i selve lenken, og ingenting lagres på nett
- Kontrollrute på 50 × 50 mm på en egen side i PDF-en, så du kan måle at utskriften har riktig størrelse. Den kan slås av

## Slik bruker du den

- **På egen maskin:** Trykk «Code» og «Download ZIP», pakk ut og åpne `index.html` i en nettleser. Du trenger internett, fordi p5.js hentes fra nettet.
- **I p5.js-editoren:** Lag en ny skisse på [editor.p5js.org](https://editor.p5js.org), og erstatt innholdet i `index.html`, `sketch.js` og `style.css` med filene herfra.

Vil du gjenskape et design, limer du inn innholdet i tekstfilen, hele SVG-en eller en delingslenke, i feltet «Innstillinger».

## Filene

| Fil | Innhold |
| --- | --- |
| `index.html` | Selve siden. Laster p5.js 1.11.1, `style.css` og `sketch.js` |
| `sketch.js` | Pendelen, designene, broderisjekken og nedlastingene |
| `style.css` | Utseendet |

## Lisens

- **Kildekode:** GNU General Public License v3.0 – se [LICENSE](LICENSE).
- **Tegninger:** Alle design du lager med verktøyet, er frie til privat og kommersiell bruk.
- **p5.js** hentes fra cdnjs og har sin egen lisens (LGPL-2.1).
