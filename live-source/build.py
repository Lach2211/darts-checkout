"""Generate live.html + manifest from the calculator engine/visit modules."""
from pathlib import Path
import re, json, hashlib
root=Path(__file__).resolve().parents[1]
engine=(root/'engine.mjs').read_text()
visit=(root/'visit.mjs').read_text()
engine=re.sub(r'^export\s*\{[^}]+\};\s*$', '', engine, flags=re.M)
engine=re.sub(r'^export\s+', '',engine,flags=re.M)
visit=re.sub(r'^import[^\n]+\n','',visit)
visit=re.sub(r'^export\s+', '',visit,flags=re.M)
bundle='(()=>{\n'+engine+'\n'+visit+'\nreturn {routes,setupRoutes,singlePreview,begin,record,fields};\n})()'
assert 'export ' not in bundle and 'import ' not in bundle
html=(root/'live-source/template.txt').read_text().replace('/*CHECKOUT_ENGINE*/',bundle)
assert '<meta name="dc-live-protocol" content="1">' in html
(root/'live.html').write_bytes(html.encode())
(root/'live-release.json').write_text(json.dumps({'protocol':1,'sha256':hashlib.sha256(html.encode()).hexdigest()},separators=(',',':'))+'\n')
