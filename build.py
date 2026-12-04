"""Baut aus src/ die eigenständige index.html (alles in einer Datei, auch die 3D-Bibliothek).
Aufruf:  python build.py"""
import pathlib, re, json
R = pathlib.Path(__file__).parent
S = R / 'src'
rd = lambda p: p.read_text(encoding='utf-8')
html = rd(S / 'index.html')
js = '\n'.join(rd(p) for p in sorted((S / 'js').glob('*.js')))
# Beispielwohnungen (beispiele/*.grundriss.json) als Vorlagen einbetten
ex = [json.loads(rd(p)) for p in sorted((R / 'beispiele').glob('*.grundriss.json'))]
js = js.replace('/*@@BEISPIELE@@*/[]', json.dumps(ex, ensure_ascii=False, separators=(',', ':')), 1)
three = rd(S / 'lib' / 'three.module.min.js')
orbit = rd(S / 'lib' / 'OrbitControls.js')
for name, code in (('three', three), ('orbit', orbit), ('app', js)):
    if re.search(r'</script|<!--', code, re.I):
        raise SystemExit(f'{name}: enthält </script oder <!-- – kann nicht eingebettet werden')
for key, val in (('CSS', rd(S / 'css' / 'app.css')), ('JS', js), ('THREE', three), ('ORBIT', orbit)):
    html = html.replace(f'/*@@{key}@@*/', val, 1)
(R / 'index.html').write_text(html, encoding='utf-8', newline='\n')
print(f'index.html erstellt ({len(ex)} Beispiele, {len(html.encode("utf-8")) // 1024} KB)')
