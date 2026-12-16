// O domínio github.io é compartilhado com os demais apps. Limitar o cache ao Mestre.
const prefixo='ai-mestre-estatico-'
const cacheAtual=prefixo+'0.6.0'
const arquivos=['./','index.html','app.js','pdf.js','jspdf.umd.min.js','tokens.js','conta.js','modelo.js','estilo.css','draco.svg',
  'manifest.webmanifest','icone-192.png','icone-512.png','fontes/cinzel-latin-600-normal.woff2',
  'fontes/montserrat-latin.woff2'].map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheAtual).then(c=>c.addAll(arquivos.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith(prefixo)&&k!==cacheAtual)await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!arquivos.includes(req.url))return
  event.respondWith(caches.open(cacheAtual).then(async c=>(await c.match(req))||fetch(req)))
})
