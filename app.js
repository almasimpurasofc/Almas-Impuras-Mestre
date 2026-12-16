import {aplicarModelo,atributos,defesas,elementos,novo,totais,sinal,grupoMesa,pacote,codigo} from './modelo.js'
import {entrar,sair,gravar} from './conta.js'
const $=s=>document.querySelector(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const chave='ai-mestre-v1'
let lista=JSON.parse(localStorage.getItem(chave)||'null')||[novo(true)]
let m=lista[0], online=false, copias=[], timer
function aviso(msg){
  const el=$('output')
  ;(document.querySelector('dialog[open]')||document.body).append(el)
  el.textContent=msg
  el.hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>el.hidden=true,5000)
}
function salvar(){
  try{
    localStorage.setItem(chave,JSON.stringify(lista))
    $('#estado').textContent='✓ Salvo neste aparelho'
  }catch{
    $('#estado').textContent='Sem espaço. Alterações não salvas!'
    aviso('Baixe o bestiário antes de fechar.')
  }
}
function biblioteca(){
  const filtro=$('#busca').value.toLowerCase()
  $('nav').innerHTML=lista.filter(x=>(x.nome+' '+x.raca).toLowerCase().includes(filtro)).map(x=>
    `<button class="item ${x===m?'ativo':''}" data-id="${x.id}"><img src="${esc(x.foto||'draco.svg')}" alt=""><div>${esc(x.nome||'Sem nome')}<span>${esc(x.raca)} · ${esc(x.pvm)} PV</span></div></button>`).join('')||'Nenhum monstro encontrado.'
}
const campo=(k,n,t='number',extra='',valor=m[k])=>`<label>${n}<input name="${k}" type="${t}" value="${esc(valor)}" ${extra} ${k==='ini'?'':'required'}></label>`
const seletor=(k,n,l)=>`<label>${n}<select name="${k}">${l.map(s=>`<option ${s===m[k]?'selected':''}>${s}</option>`).join('')}</select></label>`
const grupo=(titulo,html,n=3,classe='')=>`<section><h3>${titulo}</h3><div class="grid ${classe}" style="--n:${n}">${html}</div></section>`
function linhas(k){
  const ataque=k==='ataques'
  return `<section><div class="row"><h3>${ataque?'Ataques':'Recursos'}</h3><button type="button" data-add="${k}">＋ Adicionar</button></div>`+
    m[k].map((v,i)=>{
      const c=(p,n,t='number',a='')=>campo(k+'.'+i+'.'+p,n,t,a,v[p])
      return `<div class="linha">${c('n','Nome','text','maxlength="60"')}${ataque?c('a','Bônus total')+c('d','Dano','text'):c('max','Usos','number','min="1"')}<button type="button" aria-label="Remover" data-del="${k}.${i}">✕</button></div>`
    }).join('')+'</section>'
}
function editar(x){
  m=x
  $('#editor').innerHTML=`<section class="retrato"><figure><canvas width="768" height="768"></canvas>
    <label class="botao">Escolher imagem<input type="file" accept="image/png,image/jpeg,image/webp" id="foto" hidden></label>
    <details><summary>Ajustar token</summary>${['zoom','x','y'].map((k,i)=>campo(k,['Zoom','Horizontal','Vertical'][i],'range',i?'min="-50" max="50"':'min="100" max="300"')).join('')}<button type="button" id="limpar">Remover foto</button></details></figure>
    <div class="grid" style="--n:2">${campo('nome','Nome','text','maxlength="70"')+campo('raca','Tipo','text')+seletor('tam','Tamanho',['Minúsculo','Pequeno','Médio','Grande','Enorme','Colossal'])+seletor('mana','Mana primordial',elementos)+campo('desl','Deslocamento','text')+campo('ini','Iniciativa','number')}</div></section>`+
    grupo('Combate',campo('pvm','PV máximos','number','min="1"')+campo('pmm','PM máximos','number','min="0"')+campo('ca','Classe de armadura'))+
    grupo('Atributos',Object.entries(atributos).map(([k,n])=>campo(k,n+'<b id="t'+k+'"></b>','number','min="0"')).join(''),6,'atributos')+
    grupo('Salvaguardas',Object.entries(defesas).map(([k,[n]])=>campo(k,n+' · base<b id="t'+k+'"></b>')).join(''))+
    linhas('ataques')+linhas('recursos')+
    grupo('Habilidades e notas',['habilidades','notas'].map((k,i)=>`<label>${i?'Notas privadas':'Habilidades especiais'}<textarea rows="5" name="${k}">${esc(m[k])}</textarea></label>`).join(''),2)
  $('#foto').onchange=foto
  $('#limpar').onclick=()=>{m.foto='';editar(m)}
  atualizar()
  desenhar()
}
function atualizar(){
  salvar()
  biblioteca()
  $('h2').textContent=m.nome||'Sem nome'
  const t=totais(m)
  for(const [k,v] of Object.entries({...t.md,...t.sv}))$('#t'+k).textContent=sinal(v)
  $('[name=ini]').placeholder=sinal(t.ini)+' (DES)'
}
$('#editor').oninput=e=>{
  const {name,value}=e.target
  if(!name)return
  const [k,i,p]=name.split('.')
  if(p)m[k][i][p]=value
  else m[k]=value
  atualizar()
  if(['zoom','x','y','mana'].includes(k))desenhar()
}
$('#editor').onsubmit=e=>e.preventDefault()
$('#editor').onclick=e=>{
  const {add,del}=e.target.dataset
  if(add)m[add].push(add==='ataques'?{n:'Ataque',a:0,d:'1d6'}:{n:'Recurso',max:1})
  else if(del){const [k,i]=del.split('.');m[k].splice(i,1)}
  else return
  editar(m)
}
$('#busca').oninput=biblioteca
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)editar(lista.find(x=>x.id===b.dataset.id))}
function adicionar(x){lista.unshift(x);$('#busca').value='';editar(x);$('[name=nome]').select()}
$('#novo').onclick=()=>adicionar(novo())
$('#duplicar').onclick=()=>adicionar({...structuredClone(m),id:crypto.randomUUID(),nome:(m.nome+' (cópia)').slice(0,70)})
$('#excluir').onclick=()=>{
  if(!confirm('Excluir o modelo local '+m.nome+'? As cópias da mesa permanecem.'))return
  lista=lista.filter(x=>x!==m)
  if(!lista.length)lista.push(novo())
  editar(lista[0])
}
async function foto(e){
  const alvo=m
  try{
    const img=await createImageBitmap(e.target.files[0])
    const c=document.createElement('canvas'), escala=Math.min(1,900/Math.max(img.width,img.height))
    c.width=img.width*escala;c.height=img.height*escala
    c.getContext('2d').drawImage(img,0,0,c.width,c.height)
    img.close()
    Object.assign(alvo,{foto:c.toDataURL('image/webp',.83),zoom:100,x:0,y:0})
    editar(m)
  }catch{aviso('Não consegui abrir a imagem.')}
}
let versao=0
async function desenhar(){
  const v=++versao,c=$('canvas'),ctx=c.getContext('2d'),img=new Image()
  img.src=m.foto||'draco.svg'
  try{await img.decode()}catch{aviso('Imagem inválida. Remova a foto.');return false}
  if(v!==versao)return false
  const cor=['#be502a','#3889c6','#ae8355','#8ccaca','#8c64de','#f7d77a','#663784','#e391b9'][elementos.indexOf(m.mana)]||'#888'
  ctx.clearRect(0,0,768,768)
  ctx.save()
  ctx.translate(384,384)
  const g=ctx.createRadialGradient(0,-100,10,0,0,370)
  g.addColorStop(0,cor);g.addColorStop(1,'#180f14')
  ctx.beginPath();ctx.arc(0,0,380,0,Math.PI*2);ctx.clip()
  ctx.fillStyle=g;ctx.fillRect(-384,-384,768,768)
  const z=760/Math.min(img.width,img.height)*m.zoom/100
  ctx.drawImage(img,-img.width*z/2+m.x*7,-img.height*z/2+m.y*7,img.width*z,img.height*z)
  for(const [r,l,color] of [[363,34,'#241c17'],[376,7,'#f9d18d'],[361,13,cor],[346,5,'#d9ae64']]){
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=l;ctx.stroke()
  }
  ctx.fillStyle='#ffe2ac'
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,378);ctx.lineTo(10,360);ctx.lineTo(0,337);ctx.lineTo(-10,360);ctx.fill()
  }
  ctx.restore()
  return true
}
async function baixar(nome,blob){
  if(window.Capacitor?.isNativePlatform()){
    try{
      const {Filesystem,Share}=window.Capacitor.Plugins
      const base64=await new Promise((resolve,reject)=>{
        const r=new FileReader()
        r.onload=()=>resolve(r.result.split(',')[1])
        r.onerror=reject
        r.readAsDataURL(blob)
      })
      const path=nome.replace(/[^\p{L}\p{N} ._-]/gu,'_')
      const {uri}=await Filesystem.writeFile({directory:'CACHE',path,data:base64})
      await Share.share({files:[uri],title:nome})
    }catch{aviso('Compartilhamento cancelado ou indisponível.')}
    return
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=nome;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#backup').onclick=()=>baixar('bestiario.json',new Blob([JSON.stringify({v:1,lista})]))
$('#restaurar').onchange=async e=>{
  try{
    const b=JSON.parse(await e.target.files[0].text())
    if(b.v!==1||!b.lista.length)throw Error()
    const novos=b.lista.map(x=>{
      const base=novo()
      if(/^[0-9a-f-]{36}$/.test(x.id) && !lista.some(y=>y.id===x.id) && b.lista.filter(y=>y.id===x.id).length===1)base.id=x.id
      for(const k of Object.keys(base)){
        if(k==='id')continue
        if(Array.isArray(base[k])){
          if(!Array.isArray(x[k])||x[k].some(y=>typeof y?.n!=='string'))throw Error()
        }else if(!['string','number'].includes(typeof x[k]))throw Error()
        base[k]=x[k]
      }
      if(base.foto&&!/^data:image\/(webp|png);base64,/.test(base.foto))throw Error()
      return base
    })
    lista.push(...novos);editar(novos[0]);aviso('Modelos adicionados ao bestiário.')
  }catch{aviso('Backup inválido.')}
  e.target.value=''
}
const mesa=$('#mesa'),conta=$('#conta')
document.querySelectorAll('.fechar').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#login').onclick=()=>conta.showModal()
$('#acesso').onsubmit=async e=>{
  e.preventDefault()
  const b=$('#acesso button')
  b.disabled=true
  try{
    const email=await entrar($('#email').value,$('#senha').value,l=>{copias=l;mostrar()},aviso)
    online=true
    $('#usuario').textContent=email
    $('#login').textContent='Minha conta'
    $('#perfil').hidden=false
    $('#acesso').hidden=true
    conta.close()
    mostrar()
  }catch{aviso('Falha ao entrar. Confira a conexão e as credenciais da Ficha.')}
  finally{b.disabled=false;$('#senha').value=''}
}
$('#sair').onclick=async()=>{
  await sair()
  online=false;copias=[]
  $('#login').textContent='Entrar na conta'
  $('#perfil').hidden=true;$('#acesso').hidden=false
  conta.close();mostrar()
}
$('#enviar').onclick=()=>{
  if(!$('#editor').reportValidity())return
  if(!m.nome.trim()||[...m.ataques,...m.recursos].some(x=>!x.n.trim()))return aviso('Preencha os nomes.')
  if(new Set(m.recursos.map(x=>x.n.trim().toLowerCase())).size!==m.recursos.length)return aviso('Use nomes distintos para os recursos.')
  $('#manual').hidden=true
  $('#nomeMesa').value=m.nome
  $('#quantidade').value=1
  mostrar()
  mesa.showModal()
}
function mostrar(){
  resumoMesa()
  $('#instancias').replaceChildren()
  for(const x of copias.filter(x=>x.mestre.modelo===m.id)){
    const div=document.createElement('section')
    const titulo=document.createElement('strong')
    titulo.textContent=x.f.nome
    div.append(titulo)
    for(const k of ['pv','pm','pvt']){
      const linha=document.createElement('div')
      linha.className='row'
      linha.append((k==='pvt'?'PV temp.':k.toUpperCase())+' '+(x.f[k]||0)+(k==='pvt'?'':' / '+x.f[k+'m']))
      for(const delta of [-1,1]){
        const b=document.createElement('button')
        b.textContent=sinal(delta)
        b.onclick=async()=>{
          b.disabled=true
          try{await gravar(x.id,null,y=>{
            const limite=k==='pvt'?99999:Number(y.f[k+'m'])
            y.f[k]=String(Math.max(0,Math.min(limite,Number(y.f[k]||0)+delta)))
          })}catch{aviso('Falha ao atualizar a cópia.')}finally{b.disabled=false}
        }
        linha.append(b)
      }
      div.append(linha)
    }
    const p=document.createElement('p')
    p.textContent=[...(x.ss?.cond||[]).map(c=>c.n+' ('+c.r+')'),...(x.ss?.cont||[]).map(c=>c.n+' '+c.v+'/'+c.max)].join(' · ')
    div.append(p)
    const atualizar=document.createElement('button')
    atualizar.textContent='Atualizar a partir do modelo'
    atualizar.onclick=async()=>{
      if(!confirm('Substituir atributos, máximos, ataques e recursos desta cópia? Recursos ausentes no modelo serão removidos.'))return
      atualizar.disabled=true
      const modelo=structuredClone(m)
      try{await gravar(x.id,null,y=>aplicarModelo(y,modelo));aviso('Cópia atualizada.')}
      catch{aviso('Não foi possível atualizar a cópia.')}
      finally{atualizar.disabled=false}
    }
    div.append(atualizar)
    $('#instancias').append(div)
  }
}
const nome=()=>$('#nomeMesa').value.trim()||m.nome
const quantidade=()=>$('#quantidade').valueAsNumber
function resumoMesa(){
  const n=quantidade()
  $('#manual').hidden=true
  $('#resumo').textContent=!$('#quantidade').validity.valid?'Escolha de 1 a 30 cópias.':
    n===1?'Uma ficha independente.':nome()+' 1 até '+nome()+' '+n+' · Duplique o PNG no mapa e use uma ficha por token.'
  $('#publicar').textContent=online?(n===1?'Criar cópia na conta':'Criar grupo na conta'):'Entrar para vincular'
}
$('#quantidade').oninput=resumoMesa
$('#nomeMesa').oninput=resumoMesa
const preparar=()=>grupoMesa(m,nome(),quantidade())
$('#publicar').onclick=async()=>{
  if(!$('#quantidade').reportValidity())return
  if(!online)return conta.showModal()
  const grupo=preparar()
  $('#publicar').disabled=true
  try{await gravar(null,grupo);aviso('Fichas prontas para vincular na extensão.')}
  catch(e){aviso(e.code?'Não foi possível gravar na conta. Use o JSON.':e.message)}
  finally{$('#publicar').disabled=false}
}
$('#png').onclick=async()=>{if(await desenhar())$('canvas').toBlob(blob=>baixar(nome()+'.png',blob))}
$('#json').onclick=()=>$('#quantidade').reportValidity() && baixar(nome()+'.json',new Blob([pacote(preparar())],{type:'application/json'}))
$('#copiar').onclick=async()=>{
  if(!$('#quantidade').reportValidity())return
  const txt=codigo(preparar())
  try{await navigator.clipboard.writeText(txt);aviso('Código copiado.')}
  catch{$('#manual').hidden=false;$('#manual').value=txt;$('#manual').select()}
}
editar(m)

if(!window.Capacitor && !window.almasApp && document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>aviso('Modo offline indisponível.'))
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault()
    $('#instalar').hidden=false
    $('#instalar').onclick=async()=>{
      $('#instalar').hidden=true
      await e.prompt()
    }
  })
}

const fxt = document.createElement('div'); fxt.id = 'fxt'; fxt.setAttribute('aria-hidden', 'true');
fxt.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 61 + 7) % 100}%;--y:${(i * 37 + 11) % 92}%;--s:${(4 + (i % 4) * 1.7).toFixed(1)}px;--t:${(7 + (i * 1.7) % 6).toFixed(1)}s;--d:${(-(i * 1.13) % 9).toFixed(2)}s;--dx:${((i % 7) - 3) * 18}px"></i>`).join('');
const fxb = document.createElement('div'); fxb.id = 'fxb'; fxb.setAttribute('aria-hidden', 'true'); fxb.innerHTML = '<b></b><b></b>';
document.body.prepend(fxb,fxt)
const tema=$('#tema'), efeitos=$('#efeitos')
for(const n of ['Padrão',...elementos])tema.add(new Option(n,n))
const salvo=localStorage.getItem('ai-mestre-tema')
tema.value=elementos.includes(salvo)?salvo:'Padrão'
efeitos.checked=localStorage.getItem('ai-mestre-efeitos')!=='0'
function aplicarTema(){
  const raiz=document.documentElement
  raiz.dataset.tema=tema.value
  raiz.classList.toggle('leve',!efeitos.checked)
  $('meta[name=theme-color]').content=getComputedStyle(raiz).getPropertyValue('--tB').trim()
}
tema.onchange=efeitos.onchange=()=>{
  aplicarTema()
  try{
    localStorage.setItem('ai-mestre-tema',tema.value)
    localStorage.setItem('ai-mestre-efeitos',efeitos.checked?'1':'0')
  }catch{aviso('Sem espaço para salvar o tema.')}
}
aplicarTema()
