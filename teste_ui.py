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
        page=browser.new_page(viewport={'width':width,'height':950})
        page.set_default_timeout(10000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto("http://127.0.0.1:%s/"%server.server_port+("Mestre.html" if width==420 else ""))
        page.wait_for_selector('canvas')
        page.wait_for_timeout(250)
        page.screenshot(path=f'/tmp/mestre{width}.png',full_page=True)
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        cores=set()
        for tema in ['Padrão','Fogo','Água','Terra','Ar','Eletricidade','Luz','Trevas','Criação']:
            page.select_option('#tema',tema)
            cores.add(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--tB')"))
        assert len(cores)==9
        page.reload()
        assert page.input_value('#tema')=='Criação'
        page.click('#duplicar')
        page.fill('[name=nome]','Áspide')
        page.fill('[name=for]','9')
        page.fill('[name=notas]','segredo')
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
        assert not errors, errors
        page.close()
        print(width,'OK')
    browser.close()
server.shutdown()
