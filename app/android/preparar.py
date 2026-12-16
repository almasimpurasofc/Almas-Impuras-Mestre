"""Personaliza o projeto gerado por cap add android."""
from pathlib import Path
import json
from PIL import Image

raiz=Path('android/app')
versao=json.loads(Path('../../package.json').read_text())['version']
a,b,c=map(int,versao.split('.'))
gradle=raiz/'build.gradle'
s=gradle.read_text().replace('versionCode 1',f'versionCode {a*1000000+b*1000+c}').replace('versionName "1.0"',f'versionName "{versao}"')
assert f'versionName "{versao}"' in s
gradle.write_text(s)
res=raiz/'src/main/res'
icone=Image.open('www/icone-512.png').convert('RGBA')
for p in res.glob('mipmap-*/ic_launcher*.png'):
    with Image.open(p) as original:
        n=original.width
    if 'foreground' in p.name:
        img=Image.new('RGBA',(n,n),'#341b22')
        img.paste(icone.resize((n*2//3,n*2//3)),(n//6,n//6))
    else:
        img=icone.resize((n,n))
    img.save(p)
for p in res.glob('drawable*/splash.png'):
    with Image.open(p) as original:
        w,h=original.size
    fundo=Image.new('RGB',(w,h),'#14040a')
    n=min(w,h)//3
    fundo.paste(icone.resize((n,n)),((w-n)//2,(h-n)//2))
    fundo.save(p)
