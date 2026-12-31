"""Check generated static pages and local references; no network requests."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import sys
root=Path(__file__).resolve().parents[1]/'dist'
expected={'index','proyectos','homelab','sglab','ltecobike','sigto','steam','sobre-mi','conocimientos','estudios','intereses','formulario'}
errors=[]
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.refs=[]; self.h1=0; self.meta=set()
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if d.get('id'):
            if d['id'] in self.ids: errors.append(f'{file}: duplicate id {d["id"]}')
            self.ids.add(d['id'])
        if tag=='h1': self.h1+=1
        if tag=='title': self.meta.add('title')
        if tag=='meta' and d.get('name')=='description' and d.get('content'): self.meta.add('description')
        if tag=='link' and d.get('rel')=='canonical': self.meta.add('canonical')
        if tag=='img' and 'alt' not in d: errors.append(f'{file}: missing alt')
        for k in ('href','src','poster'):
            if d.get(k):self.refs.append(d[k])
files=list(root.glob('*.html'))
for name in sorted(expected-{f.stem for f in files}): errors.append(f'Missing {name}.html')
parsed={}
for file in files:
    p=Page();p.feed(file.read_text(encoding='utf-8'));parsed[file.resolve()]=p
    if p.h1!=1 or not {'title','description','canonical'}<=p.meta or not {'main-content','siteNav'}<=p.ids: errors.append(f'{file}: document structure invalid')
for file,p in parsed.items():
    for ref in p.refs:
        u=urlsplit(ref)
        if u.scheme or u.netloc:continue
        path=unquote(u.path)
        dest=(root/path.lstrip('/') if path.startswith('/') else file.parent/path if path else file).resolve()
        if dest.is_dir():dest=dest/'index.html'
        if not dest.is_file():errors.append(f'{file.name}: missing local reference {ref}')
        elif dest.suffix=='.js' and dest.stat().st_size>100_000:errors.append(f'{file.name}: heavy script on first load {ref}')
        elif u.fragment and dest in parsed and unquote(u.fragment) not in parsed[dest].ids:errors.append(f'{file.name}: missing anchor {ref}')
if errors: print('\n'.join(errors));sys.exit(1)
print(f'OK: {len(files)} HTML pages, metadata, ids, local assets and anchors.')
