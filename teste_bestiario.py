"""Testa a sessão e o salvamento com adaptadores simulados, sem dados reais."""
import shutil
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright

sdk={
'app': "export function initializeApp(c,n){if(n!=='ai-bestiario')throw Error('escopo')}",
'auth': """
export const indexedDBLocalPersistence='db',browserLocalPersistence='local'
let mudou
export function initializeAuth(app,{persistence}){
 if(persistence[0]!=='db')throw Error('persistência')
 return {authStateReady:async()=>{},currentUser:JSON.parse(localStorage.getItem('mock')||'null')}
}
export function onAuthStateChanged(a,cb){mudou=cb;cb(a.currentUser)}
export async function signInWithEmailAndPassword(a,email){
 a.currentUser={email,uid:'teste'};localStorage.setItem('mock',JSON.stringify(a.currentUser));mudou(a.currentUser)
}
export async function signOut(a){localStorage.removeItem('mock');a.currentUser=null;mudou(null)}
""",
'firestore':"""
export function getFirestore(){}
export function doc(){}
export function onSnapshot(ref,cb){cb({data:()=>({})});return ()=>{}}
"""}
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':360,'height':820})
    page.set_default_timeout(7000)
    page.route('**/firebase-*.js',lambda r:r.fulfill(content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'},body=sdk[r.request.url.split('firebase-')[-1][:-3]]))
    page.goto('http://127.0.0.1:%s/'%s.server_port)
    page.wait_for_selector('#abertura',state='detached')
    page.click('#login')
    page.fill('#email','exemplo@example.org')
    page.fill('#senha','teste-local')
    page.click('#acesso button')
    page.wait_for_selector('#login:text("Minha conta")')
    page.reload()
    page.wait_for_selector('#login:text("Minha conta")')
    page.click('#login')
    page.click('#sair')
    page.reload()
    page.wait_for_selector('#abertura',state='detached')
    assert page.inner_text('#login')=='Entrar na conta'
    assert page.evaluate("!localStorage.getItem('ai-mestre-sessao')")
    assert page.locator("nav button").count()==3
    assert page.locator("header #ajustes").bounding_box()["x"]>290
    page.click('[data-aba=config]')
    page.select_option('#desempenho','off')
    page.select_option('#tema','Água')
    page.reload()
    page.wait_for_selector('#abertura')
    assert page.evaluate("document.documentElement.dataset.tema==='Água'")
    page.wait_for_selector('#abertura',state='detached')
    page.click('#fecharTudo')
    page.wait_for_timeout(380)
    assert page.locator('#editor>details[open]').count()==0
    page.click('#abrirTudo')
    page.wait_for_timeout(380)
    assert page.locator('#editor>details:not([open])').count()==0
    page.set_input_files('#ilustrar','icone-512.png')
    page.wait_for_selector('#semArte')
    page.click('[data-aba=monstros]')
    with page.expect_download() as d:page.click('#pdf')
    d.value.save_as('/tmp/exemplo-bestiario.pdf')
    page.evaluate("""()=>{
      window.files=[];window.partilhas=0
      window.Capacitor={isNativePlatform:()=>true,Plugins:{
        Filesystem:{stat:async()=>{throw Error('livre')},writeFile:async f=>{files.push(f);return {uri:'local'}}},
        Share:{share:async()=>partilhas++}}}
    }""")
    page.click('#pdf')
    page.wait_for_selector('#salvo')
    assert page.evaluate("files[0].directory==='DOCUMENTS' && files[0].data.startsWith('JVBER') && !partilhas")
    page.click('#salvo .fechar')
    page.click('#backup')
    page.wait_for_selector('#salvo')
    assert page.evaluate("files[1].path.endsWith('.json') && !partilhas")
    page.click('#compartilhar')
    assert page.evaluate('partilhas===1')
    browser.close()
s.shutdown()
print('Sessão, tema inicial, tópicos, PDF com arte e salvamento local OK')
