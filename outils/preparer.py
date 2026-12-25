"""Prépare une version avant de la mettre en ligne : python3 outils/preparer.py 9.8
Pour une correction de la même version : python3 outils/preparer.py 9.8 9.8b
Écrit le même numéro partout (version.js, version.json, index.html) et la liste des modules versionnés,
pour qu'un joueur ne charge jamais un mélange d'anciens et de nouveaux fichiers. Rien d'autre n'est modifié."""
import json, pathlib, re, sys
D = pathlib.Path(__file__).resolve().parent.parent / 'canopee'
v = sys.argv[1]; b = sys.argv[2] if len(sys.argv) > 2 else v
assert json.loads((D / 'version.json').read_text())['b'] != b, f'le numéro {b} a déjà servi : ajoute une lettre, par exemple {v}b'
def ecrire(f, motif, neuf, n=1):
    s = (D / f).read_text(encoding='utf8'); t, k = re.subn(motif, lambda m: neuf, s, flags=re.S); assert k == n, (f, motif, k); (D / f).write_text(t, encoding='utf8')
ecrire('version.js', r"VERSION = '[^']*', BUILD = '[^']*'", f"VERSION = '{v}', BUILD = '{b}'")
(D / 'version.json').write_text(json.dumps({'v': v, 'b': b}) + '\n')
ecrire('index.html', r"const B='[^']*';", f"const B='{b}';")
ecrire('index.html', r"public averti\. Version [\d.]+\.", f"public averti. Version {v}.")
# cartes, images et sons : un fichier changé depuis sa première mise en ligne reçoit une nouvelle adresse, pour ne jamais mélanger une carte neuve et une image gardée en mémoire. Les autres ne sont pas retéléchargés
import hashlib
O = D.parent / 'outils' / 'origine.json'; or_ = json.loads(O.read_text()); emp = {}
for p in sorted(q for d in ('mod', 'voix', 'son') for q in (D / d).rglob('*') if q.is_file()):
    n, h = p.relative_to(D).as_posix(), hashlib.sha1(p.read_bytes()).hexdigest()[:8]
    if or_.setdefault(n, h) != h: emp[n] = h
# lib/, ecoute/, icones/ et fond.jpg n'ont pas de numéro dans leur adresse, et sw.js les garde pour toujours : si l'un change, il faut changer son nom
fixes = [q for d in ('lib', 'ecoute', 'icones') for q in (D / d).rglob('*') if q.is_file()] + [D / 'fond.jpg']; change = [q.relative_to(D).as_posix() for q in sorted(fixes) if or_.setdefault(q.relative_to(D).as_posix(), hashlib.sha1(q.read_bytes()).hexdigest()[:8]) != hashlib.sha1(q.read_bytes()).hexdigest()[:8]]
assert not change, f'fichiers sans numéro modifiés : donne-leur un autre nom : {change[:5]}'
O.write_text(json.dumps(or_, indent=0, sort_keys=True) + '\n')
(D / 'empreintes.js').write_text('// écrit par outils/preparer.py : les fichiers changés depuis leur première mise en ligne\nexport const EMP = ' + json.dumps(emp, separators=(',', ':')) + ";\n/** à ajouter à l'adresse d'un fichier de mod/, voix/ ou son/ */\nexport const h = f => EMP[f] ? '?h=' + EMP[f] : '';\n", encoding='utf8')
mods = sorted(p.name for p in D.glob('*.js') if p.name != 'sw.js')
carte = '<script type="importmap">' + json.dumps({'imports': {f'./{m}': f'./{m}?b={b}' for m in mods}}, separators=(',', ':')) + '</script>'
s = (D / 'index.html').read_text(encoding='utf8'); s = re.sub(r'<script type="importmap">.*?</script>\n?', '', s, flags=re.S); assert s.count('<script type="module">') == 1
(D / 'index.html').write_text(s.replace('<script type="module">', carte + '\n<script type="module">'), encoding='utf8')
print('version', v, 'numéro', b, len(mods), 'modules,', len(emp), 'fichiers à recharger')
