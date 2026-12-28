#!/usr/bin/env python3
"""Lager UrticaOpenHarmonograph.html: hele appen i én fil som virker uten nett.

Bruk: python3 bygg.py [utfil]
p5.js og skriften hentes fra lib/, så ingenting lastes ned underveis.
"""
import base64
import re
import sys
from pathlib import Path

ROT = Path(__file__).resolve().parent


def les(navn):
    return (ROT / navn).read_text(encoding='utf-8')


def bytt(tekst, monster, nytt):
    """Bytter ut nøyaktig ett treff, og stopper hvis index.html er endret."""
    tekst, antall = re.subn(monster, lambda _: nytt, tekst)
    if antall != 1:
        sys.exit(f'Fant {antall} treff i index.html, ventet 1: {monster}')
    return tekst


def skript(kode):
    # Disse tegnfølgene ville avsluttet eller forstyrret <script>-elementet.
    kode = re.sub(r'</(script)', r'<\\/\1', kode, flags=re.I)
    if re.search(r'<!--|<script', kode, re.I):
        sys.exit('Skriptet inneholder <!-- eller <script og kan ikke legges inn')
    return '<script>\n' + kode + '\n</script>'


def bygg():
    skrift = base64.b64encode((ROT / 'lib/hanken-grotesk.woff2').read_bytes()).decode()
    font = ('@font-face{font-family:"Hanken Grotesk";font-weight:100 900;font-display:swap;'
            f'src:url(data:font/woff2;base64,{skrift}) format("woff2")}}')
    lisenser = ('Denne filen inneholder p5.js 1.11.1 (https://p5js.org) og skriften Hanken Grotesk.\n'
                'Lisensene deres følger her.\n\n===== p5.js =====\n' + les('lib/p5-LICENSE.txt')
                + '\n\n===== Hanken Grotesk =====\n' + les('lib/hanken-grotesk-LICENSE.txt'))
    if '</script' in lisenser.lower():
        sys.exit('Lisensteksten kan ikke legges inn')

    html = les('index.html')
    # Hjem-skjermen gjelder bare nettsiden, så ikoner, manifest og app.js tas ut.
    html = bytt(html, r'<link rel="manifest"[^>]*>\n', '')
    html = bytt(html, r'<link rel="icon"[^>]*>\n', '')
    html = bytt(html, r'<link rel="apple-touch-icon"[^>]*>\n', '')
    html = bytt(html, r'<meta name="apple-mobile-web-app-title"[^>]*>\n', '')
    html = bytt(html, r'(?s) *<details id="installer".*?</details>\n', '')
    html = bytt(html, r' *<button[^>]*id="installer-knapp".*?</button>\n', '')
    html = bytt(html, r'<script src="app\.js"></script>\n', '')
    html = bytt(html, r'<link rel="stylesheet" href="lib/skrift\.css">\n', '')
    html = bytt(html, r'<link rel="stylesheet" href="style\.css">',
                '<style>\n' + font + '\n' + les('style.css') + '</style>')
    html = bytt(html, r'<script src="lib/p5\.min\.js"></script>',
                '<script type="text/plain" id="lisenser">\n' + lisenser + '\n</script>\n'
                + skript(les('lib/p5.min.js')))
    html = bytt(html, r'<script src="sketch\.js"></script>', skript(les('sketch.js')))
    return html


if __name__ == '__main__':
    ut = Path(sys.argv[1] if len(sys.argv) > 1 else 'UrticaOpenHarmonograph.html')
    ut.write_text(bygg(), encoding='utf-8')
    print(f'{ut} ({ut.stat().st_size / 1e6:.1f} MB)')
