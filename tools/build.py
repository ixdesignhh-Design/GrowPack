#!/usr/bin/env python3
"""Buduje de/index.html i en/index.html z polskiego index.html.

Po zmianie tekstu w index.html popraw tłumaczenie w tools/i18n.json
(klucz: polski tekst, wartość: [niemiecki, angielski]) i uruchom:
    python3 tools/build.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://ixdesignhh-design.github.io/GrowPack/'
SPLIT = re.compile(r'(<!--.*?-->|<script.*?</script>|<[^>]*>)', re.S)
ATTR = re.compile(r'((?:data-tab|aria-label|alt|placeholder|value|content)=")([^"]+)(")')
SKIP = re.compile(r'[\W\d]*|(https?:|width=|website|summary_large|#).*|UTF-8|pl_PL|GrowPack|PL|DE|EN|Polski|Deutsch|English|B2B')

def translate(html, table, i, missing):
    def tr(text):
        core = text.strip()
        if not core or SKIP.fullmatch(core): return text
        if core not in table: missing.add(core); return text
        return text.replace(core, table[core][i])
    out = []
    for part in SPLIT.split(html):
        if part.startswith('<!--') or part.startswith('<script'): out.append(part)
        elif part.startswith('<'): out.append(ATTR.sub(lambda m: m[1] + tr(m[2]) + m[3], part))
        else: out.append(tr(part))
    return ''.join(out)

def main():
    src = (ROOT / 'index.html').read_text()
    file = ROOT / 'tools/i18n.json'
    table = json.loads(file.read_text()) if file.exists() else {}
    missing = set()
    for i, (lang, locale) in enumerate([('de', 'de_DE'), ('en', 'en_GB')]):
        html = translate(src, table, i, missing)
        html = html.replace('<html lang="pl">', f'<html lang="{lang}">').replace('pl_PL', locale)
        html = re.sub(r'((?:href|src)=")(img/|fonts/|style\.css|script\.js|de/|en/)', r'\1../\2', html)
        html = html.replace('<a href="./" hreflang="pl"', '<a href="../" hreflang="pl"')
        html = html.replace(f'rel="canonical" href="{SITE}"', f'rel="canonical" href="{SITE}{lang}/"')
        html = html.replace(f'property="og:url" content="{SITE}"', f'property="og:url" content="{SITE}{lang}/"')
        html = html.replace('</em> .', '</em>.')
        if lang == 'en':  # zapis liczb i dat
            html = re.sub(r'<b>(\d+),(\d+)</b>', r'<b>\1.\2</b>', html)
            months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
            html = re.sub(r'(\d\d)\.(\d\d)\.(\d{4})', lambda m: f'{int(m[1])} {months[int(m[2]) - 1]} {m[3]}', html)
        if not missing:
            (ROOT / lang).mkdir(exist_ok=True)
            (ROOT / lang / 'index.html').write_text(html)
    if missing:
        print('Brak tłumaczeń:', *sorted(missing, key=src.find), sep='\n'); sys.exit(1)
    print('OK')

main()
