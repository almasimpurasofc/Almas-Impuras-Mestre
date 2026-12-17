import {pdfBestiario} from './pdf.js'
import {Tokens} from './tokens.js'
import {partesPoder,poderesDe,SK,extras,campos,pericia,aplicarModelo,atributos,defesas,elementos,novo,totais,sinal,grupoMesa,pacote,codigo} from './modelo.js'
import {iniciarConta,entrar,sair,gravar} from './conta.js'
const $=s=>document.querySelector(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const chave='ai-mestre-v1'
let lista=JSON.parse(localStorage.getItem(chave)||'null')||[novo(true)]
for(const x of lista){x.pericias??={};x.token??={};x.poderes=poderesDe(x);delete x.habilidades}
let m=lista.find(x=>x.id===localStorage.getItem('ai-mestre-aberto'))||lista[0], online=false, copias=[], timer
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
function filtrados(){
  const filtro=$('#busca').value.toLowerCase()
  return lista.filter(x=>(x.nome+' '+x.raca).toLowerCase().includes(filtro))
}
function biblioteca(){
  $('#lista').innerHTML=filtrados().map(x=>
    `<div class="entrada"><button class="item ${x===m?'ativo':''}" data-id="${x.id}"><img src="${esc(x.foto||'draco.svg')}" alt=""><div>${esc(x.nome||'Sem nome')}<span>${esc(x.raca)} · ${esc(x.tam)} · ${esc(x.pvm)} PV · CA ${esc(x.ca)}${x.nd?" · ND "+esc(x.nd):""}</span></div></button><button class="verPagina" data-pagina="${x.id}">Consultar página</button></div>`).join('')||'Nenhum monstro encontrado.'
}
const campo=(k,n,t='number',extra='',valor=m[k])=>`<label>${n}<input name="${k}" type="${t}" value="${esc(valor)}" ${extra} ${k==='ini'?'':'required'}></label>`
const seletor=(k,n,l)=>`<label>${n}<select name="${k}">${l.map(s=>`<option ${s===m[k]?'selected':''}>${s}</option>`).join('')}</select></label>`
const grupo=(titulo,html,n=3,classe='')=>`<details open class="grupo"><summary>${titulo}</summary><div class="grid ${classe}" style="--n:${n}">${html}</div></details>`
const tiposAtaque=['Corpo a corpo','À distância','Mágico','Especial']
function linhas(k){
  const ataque=k==='ataques'
  return `<details open class="grupo"><summary>${ataque?'Ataques':'Recursos'}</summary><div class="row"><button type="button" data-add="${k}">＋ Adicionar</button></div>`+
    m[k].map((v,i)=>{
      const c=(p,n,t='number',a='')=>campo(k+'.'+i+'.'+p,n,t,a,v[p])
      return `<div class="linha">${c('n','Nome','text','maxlength="60"')}${ataque?c('a','Bônus total')+c('d','Dano','text'):c('max','Usos','number','min="1"')}<button type="button" aria-label="Remover" data-del="${k}.${i}">✕</button></div>${ataque?`<div class="dupla ataque-info">
        <label>Tipo de ataque<select name="ataques.${i}.tipo">${tiposAtaque.map(t=>`<option ${v.tipo===t?'selected':''}>${t}</option>`).join('')}</select></label>
        <label>Crítico e efeitos<input name="ataques.${i}.efeito" value="${esc(v.efeito||'')}"></label></div>`:''}`
    }).join('')+'</details>'
}
function painelPoderes(){
  return `<details open class="grupo" id="poderes"><summary>Habilidades especiais</summary><div class="row">
    <button type="button" data-add="poderes">＋ Adicionar</button></div>
    ${m.poderes.map((h,i)=>`<details class="poder" open>
      <summary><span>${esc(h.n||'Habilidade '+(i+1))}</span></summary>
      <div class="dupla">${Object.entries(partesPoder).map(([k,n])=>{
        const nome='poderes.'+i+'.'+k
        return '<label class="'+k+'">'+n+(k==='texto'?
          `<textarea rows="6" name="${nome}">${esc(h[k])}</textarea>`:
          `<input name="${nome}" value="${esc(h[k])}" ${k==='tipo'?'list="tiposPoder"':''}>` )+'</label>'
      }).join('')}</div>
      <div class="ordem"><button type="button" data-move="${i}" data-dir="-1" aria-label="Subir habilidade" ${i?'':'disabled'}>↑</button>
      <button type="button" data-move="${i}" data-dir="1" aria-label="Descer habilidade" ${i===m.poderes.length-1?'disabled':''}>↓</button>
      <button type="button" data-copia="${i}">Duplicar</button>
      <button type="button" data-del="poderes.${i}">Remover</button></div></details>`).join('')}
    <datalist id="tiposPoder"><option>Ativa</option><option>Passiva</option><option>Reação</option><option>Mágica</option></datalist>
    ${m.poderes.length?'<button type="button" data-add="poderes">＋ Outra habilidade</button>':'<p>Adicione uma habilidade para detalhar seus efeitos.</p>'}</details>`
}
function apresenta(){
  return `<details open class="grupo apresenta"><summary>Apresentação</summary>
    <label>Descrição do monstro<textarea name="descricao" rows="3" placeholder="O que os personagens veem ao encontrar a criatura?">${esc(m.descricao||'')}</textarea></label>
    <label class="botao">Escolher ilustração da página<input id="ilustrar" type="file" accept="image/*" hidden></label>
    ${m.arte?'<img alt="Ilustração" src="'+esc(m.arte)+'"><button type="button" id="semArte">Remover ilustração</button>':'<p>Sem ilustração, a página usa o retrato da ficha.</p>'}</details>
    <details class="grupo apresenta" id="historiaCriatura"><summary>História e Comportamento</summary>
      <label>Relato da criatura<textarea name="historia" rows="8" placeholder="De onde veio a criatura? Como vive, caça ou reage a intrusos?">${esc(m.historia||'')}</textarea></label>
      <p>Este texto aparece na consulta e no PDF do bestiário.</p>
    </details>`
}
async function ilustrar(e){
  const alvo=m, arquivo=e.target.files[0]
  if(!arquivo)return
  try{
    const im=await createImageBitmap(arquivo)
    const c=document.createElement('canvas'),z=Math.min(1,1200/Math.max(im.width,im.height))
    c.width=Math.max(1,Math.round(im.width*z));c.height=Math.max(1,Math.round(im.height*z))
    c.getContext('2d').drawImage(im,0,0,c.width,c.height)
    im.close()
    if(alvo===m){m.arte=c.toDataURL('image/webp',.84);editar(m)}
  }catch{aviso('Não consegui carregar a ilustração.')}
}
function alteraPoder(d){
  const abertos=Array.from(document.querySelectorAll('.poder'),el=>el.open)
  const i=Number(d.move??d.copia??d.del?.split('.')[1])
  let foco
  if(d.add){
    m.poderes.push(poderesDe({poderes:[{}]})[0])
    foco=m.poderes.length-1
  }else if(d.del){
    if(Object.values(m.poderes[i]).some(Boolean)&&!confirm('Remover esta habilidade especial?'))return
    m.poderes.splice(i,1);abertos.splice(i,1)
  }else if(d.copia!=null){
    m.poderes.splice(i+1,0,{...m.poderes[i]});abertos.splice(i+1,0,true);foco=i+1
  }else{
    const j=i+Number(d.dir)
    for(const a of [m.poderes,abertos])[a[i],a[j]]=[a[j],a[i]]
  }
  $('#poderes').outerHTML=painelPoderes()
  document.querySelectorAll('.poder').forEach((el,j)=>el.open=abertos[j]??true)
  atualizar()
  if(foco!=null)$(`[name="poderes.${foco}.n"]`).focus()
}
function editar(x){
  m=x
  try{localStorage.setItem("ai-mestre-aberto",m.id)}catch{}
  $('#editor').innerHTML=`<section class="retrato"><figure>
    <label class="retratoEscolha"><canvas id="mini" width="512" height="512"></canvas><span>Escolher imagem</span><input type="file" accept="image/*" id="foto" hidden></label>
    <button type="button" class="ouro" id="criarToken">Criar token</button>
    ${m.foto?'<button type="button" id="limpar">Remover foto</button>':''}</figure>
    <div class="grid" style="--n:2">${campo('nome','Nome','text','maxlength="70"')+campo('raca','Tipo','text')+seletor('tam','Tamanho',['Minúsculo','Pequeno','Médio','Grande','Enorme','Colossal'])+seletor('mana','Mana primordial',elementos)+campo('desl','Deslocamento','text')+campo('ini','Iniciativa','number')}</div></section>`+
    detalhes('Identidade')+apresenta()+grupo('Combate',campo('pvm','PV máximos','number','min="1"')+campo('pmm','PM máximos','number','min="0"')+campo('ca','Classe de armadura')+
    ['pv','pm'].map(k=>`<label class="vital">${k.toUpperCase()} atuais<input type="number" min="0" name="${k}Local" value="${esc(m[k+'Local']??'')}" placeholder="${esc(m[k+'m'])}"><progress class="${k}"></progress></label>`).join('')+
    '<p class="vital">Controle local da ficha. Novas cópias entram com os valores máximos.</p>')+
    grupo('Atributos',Object.entries(atributos).map(([k,n])=>campo(k,n+'<b id="t'+k+'"></b>','number','min="0"')).join(''),6,'atributos')+
    grupo('Salvaguardas',Object.entries(defesas).map(([k,[n]])=>campo(k,n+' · base<b id="t'+k+'"></b>')).join(''))+
    detalhes('Defensiva')+linhas('ataques')+detalhes('Ofensiva')+painelPericias()+detalhes('Estatísticas')+detalhes('Ecologia')+linhas('recursos')+
    painelPoderes()+grupo('Notas privadas',`<label>Somente para o mestre<textarea rows="5" name="notas">${esc(m.notas)}</textarea></label>`,1)
  $('#ilustrar').onchange=ilustrar
  if($('#semArte'))$('#semArte').onclick=()=>{m.arte='';editar(m)}
  atualizaAtalhos()
  $('#foto').onchange=e=>escolher(e,false)
  $('#criarToken').onclick=()=>aba('oficina')
  if($('#limpar'))$('#limpar').onclick=()=>{m.foto='';editar(m)}
  atualizar()
  desenhar()
}
function atualizar(){
  salvar()
  biblioteca()
  $('h2').textContent=m.nome||'Sem nome'
  document.querySelectorAll('[data-total]').forEach(el=>el.textContent=sinal(pericia(m,+el.dataset.total)))
  const t=totais(m)
  for(const [k,v] of Object.entries({...t.md,...t.sv}))$('#t'+k).textContent=sinal(v)
  const resumo=[]
  for(const k of ['pv','pm']){
    const max=Math.max(0,+m[k+'m']||0)
    const campo=$('[name='+k+'Local]')
    campo.placeholder=max
    campo.max=max
    const atual=campo.value===''?max:Math.min(max,Math.max(0,+campo.value))
    const barra=$('progress.'+k)
    barra.max=max||1;barra.value=atual
    resumo.push(k.toUpperCase()+' '+atual+'/'+max)
  }
  $('#miniResumo').textContent=[...resumo,'CA '+m.ca,'Inic. '+sinal(t.ini),m.desl].join('  ·  ')
  $('[name=ini]').placeholder=sinal(t.ini)+' (DES)'
}
$('#editor').oninput=e=>{
  const {name,value}=e.target
  if(!name)return
  const [k,i,p]=name.split('.')
  if(k==='pericias'){
    m.pericias[i]??={}
    m.pericias[i][p]=e.target.type==='checkbox'?e.target.checked:value
  }else if(k==='pvLocal'||k==='pmLocal'){
    m[k]=value===''?'':Math.max(0,Math.min(+m[k.slice(0,2)+'m'],+value))
    if(value!=='' && +value!==m[k])e.target.value=m[k]
  }else if(p)m[k][i][p]=value
  else m[k]=value
  if((k==='pvm'||k==='pmm')&&value!==''){
    const atual=k.slice(0,2)+'Local'
    if(+m[atual]>+value)$('[name='+atual+']').value=m[atual]=Math.max(0,+value)
  }
  atualizar()
  if(k==='poderes'&&p==='n')e.target.closest('details').querySelector('summary span').textContent=value||'Habilidade '+(+i+1)
  if(k==='mana' && m.token?.fam==='Elementos')m.token.est=value
  if(['nome','mana','raca','pvm'].includes(k))desenhar()
}
$('#editor').onsubmit=e=>e.preventDefault()
$('#editor').onclick=e=>{
  const {add,del}=e.target.dataset
  if(e.target.closest('#poderes button'))return alteraPoder(e.target.dataset)
  if(add)m[add].push(add==='ataques'?{n:'Ataque',a:0,d:'1d6'}:{n:'Recurso',max:1})
  else if(del){const [k,i]=del.split('.');m[k].splice(i,1)}
  else return
  const abertos=Array.from(document.querySelectorAll('#editor details'),d=>d.open)
  editar(m)
  document.querySelectorAll('#editor details').forEach((d,i)=>d.open=abertos[i])
}
$('#busca').oninput=biblioteca
$('#lista').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.pagina)return consultar(filtrados(),b.dataset.pagina);if(b){editar(lista.find(x=>x.id===b.dataset.id));aba('ficha')}}
function adicionar(x){lista.unshift(x);$('#busca').value='';editar(x);aba('ficha');$('[name=nome]').select()}
$('#novo').onclick=()=>adicionar(novo())
$('#duplicar').onclick=()=>adicionar({...structuredClone(m),id:crypto.randomUUID(),nome:(m.nome+' (cópia)').slice(0,70)})
$('#excluir').onclick=()=>{
  if(!confirm('Excluir o modelo local '+m.nome+'? As cópias da mesa permanecem.'))return
  lista=lista.filter(x=>x!==m)
  if(!lista.length)lista.push(novo())
  editar(lista[0])
}
let versao=0
async function desenhar(){
  const v=++versao
  try{
    const o=await Tokens.carregar(m,Tokens.opcoes(m))
    if(v===versao)Tokens.desenha($('#mini'),512,o)
  }catch(err){console.error(err);aviso('Não consegui exibir o retrato.')}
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
      const pasta='Almas Impuras/'
      let arquivo=path
      // Evita substituir arquivos anteriores, especialmente backups do mesmo dia.
      for(let i=2;;i++){
        try{await Filesystem.stat({directory:'DOCUMENTS',path:pasta+arquivo})}catch{break}
        arquivo=path.replace(/(\.[^.]+)$/, ' ('+i+')$1')
      }
      const {uri}=await Filesystem.writeFile({directory:'DOCUMENTS',path:pasta+arquivo,data:base64,recursive:true})
      $('#salvo p').textContent='Documentos › Almas Impuras › '+arquivo
      $('#compartilhar').onclick=async()=>{
        try{await Share.share({files:[uri],title:arquivo})}catch{aviso('O arquivo continua salvo em Documentos.')}
      }
      $('#salvo').showModal()
    }catch{aviso('Não foi possível salvar em Documentos. Verifique o espaço e as permissões.')}
    return
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=nome;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#pdf').onclick=async e=>{
  const btn=e.currentTarget
  btn.disabled=true;btn.textContent='Gerando PDF…'
  try{await baixar('Almas Impuras - Bestiário.pdf',await pdfBestiario(structuredClone(lista)))}
  catch{aviso('Não foi possível gerar o PDF. Verifique o espaço disponível.')}
  finally{btn.disabled=false;btn.textContent='Baixar bestiário em PDF'}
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
        if(k==='poderes'){base.poderes=poderesDe(x);continue}
        if(k==='token'){base.token=Tokens.opcoes(x);continue}
        if(k==='pericias'){
          SK.forEach((_,i)=>{
            const p=x.pericias?.[i]
            if(p)base.pericias[i]={g:+p.g||0,o:+p.o||0,classe:!!p.classe,mostrar:!!p.mostrar,n:String(p.n||'')}
          })
          continue
        }
        if(campos.includes(k)&&x[k]==null)continue
        if(Array.isArray(base[k])){
          if(!Array.isArray(x[k])||x[k].some(y=>typeof y?.n!=='string'))throw Error()
        }else if(!['string','number'].includes(typeof x[k]))throw Error()
        base[k]=x[k]
      }
      if([base.foto,base.arte].some(src=>src&&!/^data:image\/(webp|png|jpeg);base64,/.test(src)))throw Error()
      return base
    })
    lista.push(...novos);editar(novos[0]);aba('ficha');aviso('Modelos adicionados ao bestiário.')
  }catch{aviso('Backup inválido.')}
  e.target.value=''
}
const mesa=$('#mesa'),conta=$('#conta')
document.querySelectorAll('.fechar').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#login').onclick=()=>conta.showModal()
function sessao(email){
  online=!!email
  copias=[]
  $('#usuario').textContent=email||''
  $('#login').textContent=online?'Minha conta':'Entrar na conta'
  $('#perfil').hidden=!online
  $('#acesso').hidden=online
  try{
    if(online)localStorage.setItem('ai-mestre-sessao','1')
    else localStorage.removeItem('ai-mestre-sessao')
  }catch{aviso('Sem espaço para lembrar a conta.')}
  mostrar()
}
const conectar=()=>iniciarConta(sessao,l=>{copias=l;mostrar()},aviso)
function retomar(){
  if(localStorage.getItem('ai-mestre-sessao'))conectar().catch(()=>aviso('Reconectaremos a conta quando houver internet.'))
}
window.addEventListener('online',retomar)
$('#acesso').onsubmit=async e=>{
  e.preventDefault()
  const b=$('#acesso button')
  b.disabled=true
  try{
    await conectar()
    await entrar($('#email').value,$('#senha').value)
    conta.close()
  }catch{aviso('Falha ao entrar. Confira a conexão e as credenciais da Ficha.')}
  finally{b.disabled=false;$('#senha').value=''}
}
$('#sair').onclick=async()=>{
  try{await sair();conta.close()}catch{aviso('Não foi possível sair da conta.')}
}
$('#enviar').onclick=()=>{
  const invalido=$('#editor :invalid')
  if(invalido){
    for(let d=invalido.closest('details');d;d=d.parentElement.closest('details'))d.open=true
    invalido.reportValidity();return
  }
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
      if(k!=='pvt'){
        const barra=document.createElement('progress')
        barra.className=k;barra.max=+x.f[k+'m']||1;barra.value=+x.f[k]||0
        div.append(barra)
      }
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
$('#png').onclick=()=>exportarToken($('#png'),'png',nome())
$('#animado').onclick=()=>{mesa.close();aba('oficina')}
$('#json').onclick=()=>$('#quantidade').reportValidity() && baixar(nome()+'.json',new Blob([pacote(preparar())],{type:'application/json'}))
$('#copiar').onclick=async()=>{
  if(!$('#quantidade').reportValidity())return
  const txt=codigo(preparar())
  try{await navigator.clipboard.writeText(txt);aviso('Código copiado.')}
  catch{$('#manual').hidden=false;$('#manual').value=txt;$('#manual').select()}
}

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
const tema=$('#tema'), efeitos=$('#efeitos'), raizUI=document.documentElement
const ajuste=k=>localStorage.getItem('ai-mestre-'+k)
const reduz=matchMedia('(prefers-reduced-motion: reduce)')
const preferencias=['tema','efeitos','desempenho','animar','resumoFixo','barras','atalhos','escala','sombra','horizontal','vertical']
for(const n of ['Padrão',...elementos]){
  tema.add(new Option(n,n))
  const b=document.createElement('button')
  b.textContent=n
  b.style.setProperty('--mana',({'Padrão':'#ad2341',Fogo:'#fc7139',Água:'#5bcaff',Terra:'#bf9054',Ar:'#9fe5df',Eletricidade:'#969aff',Luz:'#ffe895',Trevas:'#9856d3',Criação:'#f6a1d6'})[n])
  b.onclick=()=>{tema.value=n;tema.dispatchEvent(new Event('change'))}
  $('#paletas').append(b)
}
function aplicarTema(){
  raizUI.dataset.tema=tema.value
  const modo=$('#desempenho').value
  const leve=modo==='on'||(modo==='auto'&&((navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4))
  raizUI.classList.toggle('leve',leve||reduz.matches)
  raizUI.classList.toggle('semEfeitos',!efeitos.checked)
  raizUI.classList.toggle('semMovimento',!$('#animar').checked||leve||reduz.matches)
  $('#desempenhoInfo').textContent=reduz.matches?'Movimento reduzido pelo sistema.':leve?'Modo leve ativo. Efeitos e transições estão pausados.':'Modo leve desativado. Efeitos e transições seguem suas escolhas.'
  $('#miniResumo').hidden=!$('#resumoFixo').checked
  $('#atalhosFicha').hidden=!$('#atalhos').checked
  raizUI.classList.toggle('semBarras',!$('#barras').checked)
  for(const b of $('#paletas').children)b.setAttribute('aria-pressed',String(b.textContent===tema.value))
  $('meta[name=theme-color]').content=getComputedStyle(raizUI).getPropertyValue('--tB').trim()
  for(const el of [$('#fundoPersonalizado'),$('#amostra')]){
    el.style.setProperty('--escurece',$('#sombra').value/100)
    el.style.setProperty('--zoom',$('#escala').value/100)
    el.style.setProperty('--x',$('#horizontal').value+'%')
    el.style.setProperty('--y',$('#vertical').value+'%')
  }
}
for(const k of preferencias){
  const el=$('#'+k),v=ajuste(k)
  if(el.type==='checkbox')el.checked=v!=='0'
  else if(v!=null){el.value=v;if(el.tagName==='SELECT'&&!el.value)el.selectedIndex=0}
  el[el.type==='range'?'oninput':'onchange']=()=>{
    aplicarTema()
    try{localStorage.setItem('ai-mestre-'+k,el.type==='checkbox'?Number(el.checked):el.value)}
    catch{aviso('Sem espaço para salvar as preferências.')}
  }
}
reduz.addEventListener('change',aplicarTema)
aplicarTema()

// Imagem em IndexedDB para não disputar espaço com os modelos.
async function papelDeParede(arquivo){
  const imagem=arquivo===undefined?undefined:arquivo===null?null:await reduzirPapel(arquivo)
  const blob=await new Promise((ok,falha)=>{
    const abrir=indexedDB.open('ai-bestiario-visual',1)
    abrir.onupgradeneeded=()=>abrir.result.createObjectStore('imagens')
    abrir.onerror=()=>falha(abrir.error)
    abrir.onsuccess=()=>{
      const db=abrir.result
      const tx=db.transaction('imagens',imagem===undefined?'readonly':'readwrite')
      const store=tx.objectStore('imagens')
      const req=imagem===undefined?store.get('papel'):imagem?store.put(imagem,'papel'):store.delete('papel')
      tx.oncomplete=()=>{db.close();ok(imagem===undefined?req.result:imagem)}
      tx.onabort=()=>{db.close();falha(tx.error)}
    }
  })
  if(papelURL)URL.revokeObjectURL(papelURL)
  papelURL=blob?URL.createObjectURL(blob):''
  for(const el of [$('#fundoPersonalizado'),$('#amostra')])el.style.setProperty('--papel',blob?'url('+papelURL+')':'none')
  $('#fundoPersonalizado').hidden=$('#ajustesPapel').hidden=$('#semPapel').hidden=!blob
}
async function reduzirPapel(arquivo){
  const im=await createImageBitmap(arquivo)
  const c=document.createElement('canvas'),z=Math.min(1,1920/Math.max(im.width,im.height))
  c.width=Math.max(1,Math.round(im.width*z));c.height=Math.max(1,Math.round(im.height*z))
  c.getContext('2d').drawImage(im,0,0,c.width,c.height)
  im.close()
  return new Promise((ok,falha)=>c.toBlob(b=>b?ok(b):falha(),'image/webp',.84))
}
let papelURL=''
papelDeParede().catch(()=>{})
$('#papel').onchange=e=>{
  if(e.target.files[0])papelDeParede(e.target.files[0]).catch(()=>aviso('Não foi possível salvar esta imagem.'))
  e.target.value=''
}
$('#semPapel').onclick=()=>papelDeParede(null).catch(()=>aviso('Não foi possível remover a imagem.'))

const movimentos=new WeakMap()
function moverTopico(d,abrir){
  const inicial=d.offsetHeight
  const ant=movimentos.get(d)
  ant?.anim.cancel()
  if(raizUI.classList.contains('semMovimento')||!d.animate){d.open=abrir;movimentos.delete(d);return}
  d.open=abrir
  const destino=d.offsetHeight
  d.open=true
  const anim=d.animate([{height:inicial+'px',opacity:abrir ? .7 : 1},{height:destino+'px',opacity:abrir?1:.75}],{duration:abrir?235:165,easing:'ease-out'})
  concluirMovimento(d,abrir,anim)
}
function concluirMovimento(d,abrir,anim){
  movimentos.set(d,{anim,abrir})
  anim.onfinish=()=>{if(movimentos.get(d)?.anim===anim){d.open=abrir;movimentos.delete(d)}}
}
$('#editor').addEventListener('click',e=>{
  const d=e.target.closest('summary')?.parentElement
  if(!d||e.target.closest('input,button,label,select'))return
  e.preventDefault()
  moverTopico(d,!(movimentos.get(d)?.abrir??d.open))
})
function secoes(){
  return Array.from(document.querySelectorAll('#editor>section,#editor>details'))
}
function atualizaAtalhos(){
  const ir=$('#irPara')
  ir.replaceChildren(new Option('Ir para…',''))
  secoes().forEach((el,i)=>ir.add(new Option(el.querySelector('h3,summary')?.textContent||'Retrato e identidade',i)))
}
$('#irPara').onchange=e=>{
  if(!e.target.value)return
  const el=secoes()[+e.target.value]
  if(el.tagName==='DETAILS')el.open=true
  el.scrollIntoView({behavior:raizUI.classList.contains('semMovimento')?'instant':'smooth'})
  e.target.value=''
}
for(const id of ['abrirTudo','fecharTudo'])$('#'+id).onclick=()=>{
  for(const d of document.querySelectorAll('#editor>details')){
    const abrir=id==='abrirTudo'
    if(abrir)d.querySelectorAll('details').forEach(filho=>filho.open=true)
    if((movimentos.get(d)?.abrir??d.open)!==abrir)moverTopico(d,abrir)
  }
}
function detalhes(titulo){
  return '<details class="grupo"><summary>'+titulo+'</summary><div class="grid">'+
    Object.entries(extras[titulo]).map(([k,n])=>{
      const longo=['descricao','defesas','resist','fraquezas','magias','especiais','talentos','qualidades','tesouro'].includes(k)
      return '<label>'+n+(longo?'<textarea rows="2" name="'+k+'">'+esc(m[k]??'')+'</textarea>':'<input name="'+k+'" value="'+esc(m[k]??'')+'">')+'</label>'
    }).join('')+'</div></details>'
}
const nomePericia=(x,i)=>SK[i][0].replace('|',x.pericias[i]?.n?' ('+x.pericias[i].n+')':'')
function painelPericias(){
  return `<details class="grupo" id="pericias"><summary>Perícias</summary>
    <p><b>Perícias que aparecem na ficha</b> · Marque “Exibir” para incluir uma perícia na consulta.</p><p>Marque as perícias de classe. Com ao menos uma graduação, elas recebem +2. O asterisco indica que é preciso treinamento.</p>
    <div class="pericia"><span>Classe</span><span>Perícia</span><span>Grad.</span><span>Outros</span><span>Total</span><span>Exibir</span></div>`+
    SK.map(([nome,at,treino],i)=>{
      const p=m.pericias[i]||{},n=nome.replace('|','')
      return `<div class="pericia"><input type="checkbox" name="pericias.${i}.classe" aria-label="${n} de classe" ${p.classe?'checked':''}>
      <span>${n}${treino?'*':''} <em>${at.toUpperCase()}</em>${nome.endsWith('|')?`<input name="pericias.${i}.n" value="${esc(p.n||'')}" placeholder="Especialidade">`:''}</span>
      <input type="number" min="0" name="pericias.${i}.g" aria-label="Graduações de ${n}" value="${esc(p.g??'')}">
      <input type="number" name="pericias.${i}.o" aria-label="Outros bônus de ${n}" value="${esc(p.o??'')}"><b data-total="${i}"></b>
      <input type="checkbox" name="pericias.${i}.mostrar" aria-label="Exibir ${n} na ficha" ${p.mostrar?'checked':''}></div>`
    }).join('')+'</details>'
}
$('#ler').onclick=()=>consultar(lista,m.id)
function consultar(paginas,id){
  const dialog=$('#consulta'),i=paginas.findIndex(x=>x.id===id),x=paginas[i]
  if(!x)return
  const t=totais(x)
  const linha=(n,v)=>v==null||v===''?'':`<div><strong>${esc(n)}</strong> ${esc(v)}</div>`
  const sec=(titulo,html)=>html?`<h4>${titulo}</h4>${html}`:''
  const bloco=n=>Object.entries(extras[n]).map(([k,nome])=>linha(nome,x[k])).join('')
  const per=SK.flatMap((_,j)=>x.pericias[j]?.mostrar?[nomePericia(x,j)+' '+sinal(pericia(x,j))]:[])
  const poderes=x.poderes.map(h=>{
    const dados=Object.entries(partesPoder).filter(([k])=>!['n','texto','tipo'].includes(k)&&h[k]).map(([k,n])=>'<b>'+n+'</b> '+esc(h[k]))
    const nome=[h.n,h.tipo&&'('+h.tipo+')'].filter(Boolean).join(' ')
    return nome||dados.length||h.texto?`<div class="especial"><strong>${esc(nome)}</strong>${dados.length?'<div>'+dados.join(' · ')+'</div>':''}${esc(h.texto)}</div>`:''
  }).join('')
  const arte=x.arte||x.foto
  $('#bloco').innerHTML=`<div class="capitulo">Almas Impuras <span>Bestiário ◆ ${i+1}</span></div>
    <div class="papel"><div class="tituloLivro"><small>${esc(x.raca)}${x.subtipo?' · '+esc(x.subtipo):''}</small>
    <h2 id="nomeLivro">${esc(x.nome||'Sem nome')}</h2></div>
    ${x.descricao?'<p class="chamada">'+esc(x.descricao)+'</p>':''}
    <div class="colunas">
      <div class="dadosLivro">
        <div class="faixaLivro"><b>${esc([x.alinhamento,x.tam].filter(Boolean).join(' · '))}</b><b>${x.nd?'ND '+esc(x.nd):''}</b></div>
        ${linha('XP',x.xp)}${linha('Iniciativa',sinal(t.ini))}${linha('Sentidos',x.sentidos)}${linha('Mana primordial',x.mana)}
        <h4>Defensiva</h4>
        <div class="vitais"><b>CA ${esc(x.ca)}</b><b>PV ${esc(x.pvm)}</b><b>PM ${esc(x.pmm)}</b></div>
        <div>${Object.entries(defesas).map(([k,[n]])=>'<strong>'+n+'</strong> '+sinal(t.sv[k])).join(' · ')}</div>
        ${bloco('Defensiva')}
        <h4>Ofensiva</h4>${linha('Deslocamento',x.desl)}
        ${x.ataques.map(a=>linha((a.tipo||tiposAtaque[0])+' · '+a.n,sinal(+a.a)+' ('+a.d+') '+(a.efeito||''))).join('')}${bloco('Ofensiva')}
        <h4>Estatísticas</h4>
        <div>${Object.keys(atributos).map(k=>'<strong>'+k.toUpperCase()+'</strong> '+esc(x[k])).join(' · ')}</div>
        ${linha('BBA',x.bba)}${linha('Talentos',x.talentos)}${linha('Perícias',per.join(', '))}${linha('Modificadores raciais',x.raciais)}${linha('Idiomas',x.idiomas)}${linha('QE',x.qualidades)}
        ${sec('Ecologia',bloco('Ecologia'))}
        ${sec('Recursos',x.recursos.map(r=>linha(r.n,r.max+(+r.max===1?' uso':' usos'))).join(''))}
      </div>
      <div class="relato">
        ${arte?'<img class="arteLivro" src="'+esc(arte)+'" alt="'+esc(x.nome)+'">':''}
        ${sec('Habilidades especiais',poderes)}
        ${sec('História e Comportamento',x.historia?'<p class="historia">'+esc(x.historia)+'</p>':'')}
      </div>
    </div>
    <div class="rodapeLivro">✦ &nbsp; ${i+1} &nbsp; ✦</div></div>`
  $('#paginaLivro').textContent=(i+1)+' de '+paginas.length
  for(const [botao,j] of [['#anterior',i-1],['#proximo',i+1]]){
    $(botao).disabled=!paginas[j]
    $(botao).onclick=()=>consultar(paginas,paginas[j].id)
  }
  $('#editarPagina').onclick=()=>{dialog.close();editar(x);aba('ficha')}
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}

let animacao=0, imagem, aberturaToken=0
function aba(id){
  cancelAnimationFrame(animacao)
  aberturaToken++
  $('#ficha').hidden=id!=='ficha'
  $('aside').hidden=id!=='monstros'
  $('#oficina').hidden=id!=='oficina'
  $('#config').hidden=id!=='config'
  const alvo=id==='monstros'?$('aside'):$('#'+id)
  if(!raizUI.classList.contains('semMovimento'))alvo.animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'})
  for(const b of document.querySelectorAll('[data-aba]')){
    b.classList.toggle('on',b.dataset.aba===id)
    b.setAttribute('aria-pressed',String(b.dataset.aba===id))
  }
  if(id==='oficina')abrirOficina()
  if(id==='ficha')desenhar()
  window.scrollTo(0,0)
}
for(const b of document.querySelectorAll('[data-aba]'))b.onclick=()=>aba(b.dataset.aba)
$('#vincular').onclick=()=>{aba('ficha');$('#enviar').click()}

function fotoDe(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('imagem'))};
  img.onload=()=>{const V=Math.min(280,innerWidth-72),W=img.naturalWidth,H=img.naturalHeight,min=V/Math.min(W,H);let k=min,x=(V-W*k)/2,y=Math.min(0,(V-H*k)*0.22),fim=false;
    const m=$('#recorte')
    m.showModal()
    m.onclose=()=>{URL.revokeObjectURL(u);if(!fim)ok(null)}
    m.innerHTML=`<h2 class="titulo">Recortar a foto</h2><p class="nt c">Arraste para enquadrar. Aproxime com dois dedos, a roda do mouse ou o controle abaixo.</p>
      <div class="corte" id="corte" style="width:${V}px;height:${V}px"><img src="${u}" alt="" draggable="false"><i class="corte-mira"></i></div>
      <label class="corte-zoom">Aproximar<input type="range" id="cortez" min="0" max="100" value="0"></label>
      <div class="g g2"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="corteok">Usar esta parte</button></div>`;
    m.querySelector("[data-fecha]").onclick=()=>m.close()
    const box=m.querySelector('#corte'),im=box.querySelector('img'),zr=m.querySelector('#cortez'),max=min*5;
    const prende=()=>{x=Math.min(0,Math.max(V-W*k,x));y=Math.min(0,Math.max(V-H*k,y))};
    const pinta=()=>{prende();im.style.transform=`translate(${x}px,${y}px) scale(${k})`;zr.value=Math.round((k-min)/(max-min)*100)};
    const zoom=(nk,cx,cy)=>{nk=Math.min(max,Math.max(min,nk));x=cx-(cx-x)*nk/k;y=cy-(cy-y)*nk/k;k=nk;pinta()};
    im.style.width=W+'px';im.style.height=H+'px';pinta();
    const pts=new Map();let ini=null;
    box.addEventListener('pointerdown',e=>{box.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});ini=null});
    box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p0=pts.get(e.pointerId),r=box.getBoundingClientRect();
      if(pts.size===1){x+=e.clientX-p0.x;y+=e.clientY-p0.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});pinta();return}
      pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;
      if(!ini){ini={d,k};return}zoom(ini.k*d/ini.d,cx,cy)});
    const solta=e=>{pts.delete(e.pointerId);ini=null};box.addEventListener('pointerup',solta);box.addEventListener('pointercancel',solta);
    box.addEventListener('wheel',e=>{e.preventDefault();const r=box.getBoundingClientRect();zoom(k*(e.deltaY<0?1.1:1/1.1),e.clientX-r.left,e.clientY-r.top)},{passive:false});
    zr.addEventListener('input',()=>zoom(min+(max-min)*zr.value/100,V/2,V/2));
    m.querySelector('#corteok').onclick=()=>{const c=document.createElement('canvas');c.width=c.height=768;
      c.getContext('2d').drawImage(img,-x/k,-y/k,V/k,V/k,0,0,768,768);let d=c.toDataURL('image/webp',0.82);if(!d.startsWith('data:image/webp'))d=c.toDataURL('image/jpeg',0.85);
      fim=true;m.close();URL.revokeObjectURL(u);ok(d)};
  };img.src=u})}
async function escolher(e,apenasToken){
  const arquivo=e.target.files[0]
  if(!arquivo)return
  e.target.value=''
  const alvo=m
  try{
    const foto=await fotoDe(arquivo)
    if(!foto||m!==alvo)return
    if(apenasToken){
      Object.assign(m.token,{retrato:foto,z:1,x:0,y:0})
      salvar()
      abrirOficina()
    }else{
      m.foto=foto
      if(!m.token.retrato)Object.assign(m.token,{z:1,x:0,y:0})
      editar(m)
    }
  }catch{aviso('Não consegui abrir esta imagem.')}
}
const cv=$('#tkcv')
const op=k=>document.querySelector('[data-op="'+k+'"]')
for(const nome of Tokens.selos)op('classe').add(new Option(nome,nome))
function atualizarOficina(){
  const o=m.token
  $('#apelido').textContent=m.nome
  for(const el of document.querySelectorAll('[data-op]')){
    const v=o[el.dataset.op]
    if(el.type==='checkbox')el.checked=v
    else el.value=v
  }
  $('#tkz').value=Math.round(o.z*100)
  $('#formato').hidden=!o.anim
  op('texto').hidden=o.faixaTipo!=='livre'
  op('classe').disabled=!o.selo
  $('#tkok').textContent=!o.anim?'Baixar PNG':o.fmt==='webm'?'Baixar WebM':'Baixar WebP'
  for(const b of document.querySelectorAll('[data-modo]'))b.classList.toggle('on',o.anim===(b.dataset.modo==='anim'))
  $('#familias').innerHTML=Object.keys(Tokens.familias).map(n=>`<button data-fam="${n}" class="${n===o.fam?'on':''}">${n}</button>`).join('')
  $('#estilos').innerHTML=Object.entries(Tokens.familias[o.fam]).map(([n,{m:cores}])=>
    `<button data-est="${n}" class="${n===o.est?'on':''}"><i style="background:radial-gradient(circle at 35% 30%,${cores[0]},${cores[1]} 45%,${cores[3]})"></i>${n}</button>`).join('')
  pintar()
}
async function abrirOficina(){
  const v=++aberturaToken
  imagem=null
  m.token=Tokens.opcoes(m)
  atualizarOficina()
  try{
    const o=await Tokens.carregar(m,m.token)
    if(v!==aberturaToken)return
    imagem=o.img
    pintar()
  }catch(err){console.error(err);aviso('Imagem inválida. Escolha outra foto.')}
}
function pintar(){
  cancelAnimationFrame(animacao)
  if(!imagem||$('#oficina').hidden)return
  const o=Tokens.montar(m,m.token,imagem)
  if(!o.anim)return Tokens.desenha(cv,512,o)
  const quadro=Tokens.preparaAnim(512,o)
  const render=ms=>{
    quadro(cv.getContext('2d'),(ms/1000/Tokens.CICLO)%1)
    animacao=requestAnimationFrame(render)
  }
  animacao=requestAnimationFrame(render)
}
$('#oficina').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {modo,fam,est}=b.dataset
  const o=m.token
  if(modo){
    o.anim=modo==='anim'
    if(o.anim)o.N=512
  }else if(fam){
    o.fam=fam
    o.est=fam==='Elementos'?m.mana:Object.keys(Tokens.familias[fam])[0]
  }else if(est)o.est=est
  else return
  salvar();atualizarOficina()
}
$('#oficina').oninput=e=>{
  const el=e.target,k=el.dataset.op
  if(!k)return
  m.token[k]=el.type==='checkbox'?el.checked:['N','cel'].includes(k)?Number(el.value):el.value
  salvar()
  if(k==='texto'||k==='fundo')pintar()
  else atualizarOficina()
}
$('#tkimg').onchange=e=>escolher(e,true)
$('#tkfoto').onclick=()=>{
  Object.assign(m.token,{retrato:'',x:0,y:0,z:1})
  salvar();abrirOficina()
}
function ajustarZoom(z){
  m.token.z=Math.min(4,Math.max(1,z))
  $('#tkz').value=m.token.z*100
  pintar()
}
$('#tkz').oninput=e=>ajustarZoom(+e.target.value/100)
$('#tkz').onchange=salvar
const dedos=new Map()
let pinca
cv.onpointerdown=e=>{
  cv.setPointerCapture(e.pointerId)
  dedos.set(e.pointerId,e)
  if(dedos.size===2){
    const [a,b]=dedos.values()
    pinca={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1,z:m.token.z}
  }
}
cv.onpointermove=e=>{
  const antes=dedos.get(e.pointerId)
  if(!antes)return
  dedos.set(e.pointerId,e)
  if(dedos.size>=2&&pinca){
    const [a,b]=dedos.values()
    ajustarZoom(pinca.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinca.d)
  }else{
    const escala=cv.getBoundingClientRect().width*Tokens.R1/512
    m.token.x+=(e.clientX-antes.clientX)/escala
    m.token.y+=(e.clientY-antes.clientY)/escala
    pintar()
  }
}
cv.onlostpointercapture=e=>{dedos.delete(e.pointerId);if(dedos.size<2)pinca=null;salvar()}
cv.addEventListener('wheel',e=>{
  e.preventDefault()
  ajustarZoom(m.token.z*(e.deltaY<0?1.08:1/1.08));salvar()
},{passive:false})

let gerando=false
async function exportarToken(botao,formato,nome){
  if(gerando)return
  gerando=true
  botao.disabled=true
  const texto=botao.textContent
  try{
    const o=await Tokens.carregar(m,Tokens.opcoes(m))
    const blob=await Tokens.gerar(o,formato,v=>botao.textContent='Gerando… '+Math.round(100*v)+'%',aviso)
    await baixar('Token - '+nome+'.'+blob.type.split('/')[1],blob)
  }catch(err){console.error(err);aviso('Falha ao exportar. Tente 512 px ou WebP.')}
  finally{gerando=false;botao.disabled=false;botao.textContent=texto}
}
$('#tkok').onclick=()=>exportarToken($('#tkok'),m.token.anim?m.token.fmt:'png',m.nome)
editar(m)
retomar()

async function procurarAtualizacao(){
  const atual='0.6.2'
  const inicio=Date.now(),controle=new AbortController()
  const limite=setTimeout(()=>controle.abort(),3800)
  let nova=''
  try{
    const online=window.almasApp||window.Capacitor?.isNativePlatform()||!$('link[rel=manifest]')
    const base=online?'https://almasimpurasofc.github.io/Almas-Impuras-Mestre/':'./'
    const resposta=await fetch(base+'versao.json',{cache:'no-store',signal:controle.signal})
    if(resposta.ok){
      const {numero}=await resposta.json()
      if(/^\d+\.\d+\.\d+$/.test(numero)&&numero.localeCompare(atual,'en',{numeric:true})>0)nova=numero
    }
  }catch{/* A ficha continua disponível offline. */}
  finally{
    clearTimeout(limite)
    await new Promise(ok=>setTimeout(ok,Math.max(0,1350-Date.now()+inicio)))
    $('#abertura').remove()
  }
  if(!nova)return
  const instalado=window.almasApp||window.Capacitor?.isNativePlatform()||!$('link[rel=manifest]')
  $('#versaoNova').textContent='Bestiário '+nova+(instalado?' disponível para download.':' disponível. Feche as abas do Bestiário e abra o aplicativo novamente para carregar a atualização.')
  $('#atualizarApp').href=$('#downloads').href
  $('#atualizarApp').hidden=!instalado
  $('#novaVersao').showModal()
}
procurarAtualizacao()
