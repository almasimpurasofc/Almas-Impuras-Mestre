"""Gera uma edição de arquivo único com fontes e imagem locais."""
from pathlib import Path
from base64 import b64encode
import re

def uri(path,mime):
    return 'data:'+mime+';base64,'+b64encode(path.read_bytes()).decode()

css=Path('estilo.css').read_text()
for fonte in Path('fontes').glob('*.woff2'):
    css=css.replace(str(fonte),uri(fonte,'font/woff2'))
js='\n'.join(Path(nome+'.js').read_text() for nome in ['modelo','pdf','conta','tokens','app'])
js=re.sub(r'^import .*$', '', js, flags=re.M)
pagina=Path('index.html').read_text()
pagina=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>',"",pagina)
pagina=pagina.replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
pagina=pagina.replace('<script type="module" src="app.js"></script>','<script type="module">'+js+'</script>')
pagina=pagina.replace('draco.svg',uri(Path('draco.svg'),'image/svg+xml'))
pagina=pagina.replace('src="jspdf.umd.min.js"','src="'+uri(Path('jspdf.umd.min.js'),'text/javascript')+'"')
pagina=pagina.replace('icone-192.png',uri(Path('icone-192.png'),'image/png'))
Path('Mestre.html').write_text(pagina)

# Capacitor e Electron consomem a mesma cópia, sem service worker.
from shutil import copyfile
destino=Path('app/android/www')
destino.mkdir(parents=True,exist_ok=True)
for nome in ['index.html','app.js','pdf.js','jspdf.umd.min.js','tokens.js','modelo.js','conta.js','estilo.css','draco.svg',
             'manifest.webmanifest','icone-192.png','icone-512.png',*Path('fontes').glob('*.woff2')]:
    (destino/nome).parent.mkdir(parents=True,exist_ok=True)
    copyfile(nome,destino/nome)
