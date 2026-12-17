"""Rodar com Python, Playwright e Chromium do sistema."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,shutil

server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [390,1360,420]:
        page=browser.new_page(has_touch=True,viewport={'width':width,'height':950})
        page.set_default_timeout(10000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto("http://127.0.0.1:%s/"%server.server_port+("Mestre.html" if width==420 else ""))
        page.wait_for_selector('canvas')
        page.wait_for_selector('#abertura',state='detached')
        page.on('console',lambda msg: print(msg.text[:180]) if msg.type=='error' else None)
        page.screenshot(path=f'/tmp/mestre{width}.png',full_page=True)
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        for seletor in ['#tema','#ler','[data-aba=monstros] svg','#pericias summary','[name=nome]']:
            assert page.locator(seletor).evaluate("e=>getComputedStyle(e).webkitTapHighlightColor")=='rgba(0, 0, 0, 0)'
        page.tap('[data-aba=monstros]')
        assert page.is_visible('#lista')
        page.tap('[data-aba=ficha]')
        page.keyboard.press('Tab')
        assert page.evaluate("document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle==='solid'")
        page.select_option('#irPara',label='História e Comportamento')
        historia='Nasceu no vale.\nÀ noite, protege o ninho.'
        page.fill('#historiaCriatura textarea',historia)
        cores=set()
        page.click('[data-aba=config]')
        page.set_input_files('#papel','icone-192.png')
        page.wait_for_selector('#amostra')
        page.select_option('#desempenho','on')
        assert page.evaluate("document.documentElement.classList.contains('leve')")
        page.select_option('#desempenho','off')
        page.uncheck('#barras')
        page.click('[data-aba=ficha]')
        assert not page.is_visible('progress.pv')
        page.click('[data-aba=config]')
        page.check('#barras')
        page.screenshot(path=f'/tmp/config{width}.png')
        for tema in ['Padrão','Fogo','Água','Terra','Ar','Eletricidade','Luz','Trevas','Criação']:
            page.select_option('#tema',tema)
            cores.add(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--tB')"))
        assert len(cores)==9
        page.reload()
        assert page.input_value('#tema')=='Criação'
        assert page.evaluate("document.documentElement.dataset.tema")=='Criação'
        page.click('[data-aba=config]')
        page.wait_for_selector('#amostra')
        page.click('#semPapel')
        page.wait_for_selector('#amostra',state='hidden')
        page.click('[data-aba=ficha]')
        assert page.input_value('[name=historia]')==historia
        page.fill('[name=pvLocal]','24')
        assert page.locator('progress.pv').evaluate('p=>p.position')==.5
        page.screenshot(path=f'/tmp/inicio{width}.png')
        page.click('[data-aba=monstros]')
        page.click('.verPagina')
        assert page.text_content('#bloco .historia')==historia
        assert page.text_content('#bloco .historia >> xpath=preceding-sibling::h4[1]')=='História e Comportamento'
        assert 'PM 18' in page.inner_text('#bloco')
        assert page.locator('.especial').count()==2
        assert page.evaluate('consulta.scrollWidth<=consulta.clientWidth')
        page.locator('#consulta').screenshot(path=f'/tmp/pag{width}.png')
        page.click('#editarPagina')
        assert not page.locator('[name=toque],[name=surpresa]').count()
        page.click('[data-add=poderes]')
        page.fill('[name="poderes.2.n"]','Véu de cinzas')
        page.fill('[name="poderes.2.texto"]','Uma descrição longa. '*130+'\nÚltima linha.')
        page.click('[data-move="2"][data-dir="-1"]')
        page.click('[data-copia="1"]')
        assert page.locator('.poder').count()==4
        page.once('dialog',lambda d:d.accept())
        page.click('[data-del="poderes.2"]')
        page.click('#ler')
        assert 'Última linha.' in page.inner_text('#bloco')
        page.keyboard.press('Escape')
        page.click('#duplicar')
        page.fill('[name=nome]','Áspide')
        page.fill('[name=for]','9')
        page.fill('[name=notas]','segredo')
        page.click('[data-aba=monstros]')
        with page.expect_download() as d:
            page.click('#pdf')
        assert d.value.path().read_bytes().startswith(b'%PDF-')
        d.value.save_as(f'/tmp/bestiario{width}.pdf')
        with page.expect_download() as d:
            page.click('#backup')
        assert json.loads(d.value.path().read_bytes())['v']==1
        page.locator('.verPagina').first.click()
        page.click('#proximo')
        assert page.inner_text('#nomeLivro').lower()=='draco de cinzas'
        page.click('#anterior')
        assert page.inner_text('#nomeLivro').lower()=='áspide'
        assert 'segredo' not in page.inner_text('#bloco')
        page.click('#editarPagina')
        page.reload()
        assert page.inner_text('#tfor')=='-1'
        page.click('#enviar')
        for k in ['json','png']:
            with page.expect_download() as d:
                page.click('#'+k)
            blob=d.value.path().read_bytes()
            if k=='json':
                assert json.loads(blob)['ficha']['tot']['md']['for']==-1 and b'segredo' not in blob
            else:
                assert blob.startswith(b'\x89PNG') and len(blob)>20000
        page.fill('#quantidade','3')
        with page.expect_download() as d:
            page.click('#json')
        grupo=json.loads(d.value.path().read_bytes())['fichas']
        assert [x['f']['nome'] for x in grupo.values()]==['Áspide 1','Áspide 2','Áspide 3']
        page.click('#publicar')
        assert page.is_visible('#email')
        page.keyboard.press('Escape')
        page.keyboard.press('Escape')
        page.click('[data-aba=monstros]')
        page.click('#novo')
        page.click('[data-add=ataques]')
        page.fill('[name="ataques.0.n"]','Garra')
        page.click('[data-del]')
        if width!=420:
            page.wait_for_function("!!navigator.serviceWorker.controller")
            page.context.set_offline(True)
            page.reload()
            page.wait_for_selector('canvas')
            assert page.inner_text('h2')=='Novo monstro'
            page.click('#enviar')
            assert page.is_visible('#quantidade')
            page.context.set_offline(False)
        if width==390:
            page.context.set_offline(False)
            page.keyboard.press('Escape')
            page.set_input_files('#foto','icone-512.png')
            page.click('#corteok')
            page.click('#pericias summary')
            page.fill('[aria-label="Graduações de Percepção"]','3')
            page.check('[aria-label="Percepção de classe"]')
            page.click('#ler')
            assert 'Percepção' not in page.inner_text('#bloco')
            page.keyboard.press('Escape')
            page.check('[aria-label="Exibir Percepção na ficha"]')
            page.click('#ler')
            assert 'Percepção +5' in page.inner_text('#bloco')
            page.keyboard.press('Escape')
            page.click('[data-aba=oficina]')
            page.click('[data-fam=Criaturas]')
            page.click('[data-modo=anim]')
            for estilo in page.locator('[data-est]').all():
                estilo.click()
            page.click('[data-est=Dragão]')
            page.wait_for_timeout(300)
            page.screenshot(path='/tmp/oficina.png',full_page=True)
            for fmt in ['webm','webp']:
                page.select_option('[data-op=fmt]',fmt)
                with page.expect_download(timeout=60000) as d:
                    page.click('#tkok')
                print(d.value.suggested_filename)
                assert d.value.suggested_filename.endswith(fmt)
                d.value.save_as('/tmp/Draco.'+fmt)
            page.click('[data-aba=monstros]')
            modelo=page.evaluate("JSON.parse(localStorage.getItem('ai-mestre-v1'))[0]")
            for key in ['token','pericias','nd','xp','descricao','ecologia','defesas','tesouro','idiomas','talentos']:
                modelo.pop(key,None)
            modelo['nome']='Modelo legado'
            modelo.pop('poderes',None)
            modelo['habilidades']='Habilidade antiga'
            page.set_input_files('#restaurar',{'name':'anterior.json','mimeType':'application/json','buffer':json.dumps({'v':1,'lista':[modelo]}).encode()})
            page.wait_for_selector('h2:text("Modelo legado")')
            assert page.input_value('[name="poderes.0.texto"]')=='Habilidade antiga'
            page.click('[data-aba=monstros]')
            page.click('#lista button:first-child')
            assert page.is_visible('#editor')
        assert not errors, errors
        page.close()
        print(width,'OK')
    browser.close()
server.shutdown()
