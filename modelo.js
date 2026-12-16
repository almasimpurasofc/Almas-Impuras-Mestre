export const atributos = {for:'Força',des:'Destreza',con:'Constituição',int:'Inteligência',sab:'Sabedoria',car:'Carisma'}
export const defesas = {fo:['Fortitude','con'],re:['Reflexo','des'],vo:['Vontade','sab']}
export const elementos = ['Fogo','Água','Terra','Ar','Eletricidade','Luz','Trevas','Criação']
export const mod = n => Math.floor((Number(n)-10)/2)
export const sinal = n => n>=0 ? '+'+n : String(n)
export function novo(exemplo=false){
  return {id:crypto.randomUUID(),nome:exemplo?'Draco de Cinzas':'Novo monstro',raca:exemplo?'Dragão':'Criatura',tam:exemplo?'Grande':'Médio',
    mana:'Fogo',pvm:exemplo?48:10,pmm:exemplo?18:0,ca:exemplo?16:10,desl:'9 m',ini:'',
    for:exemplo?18:10,des:exemplo?14:10,con:exemplo?16:10,int:10,sab:exemplo?12:10,car:10,
    fo:exemplo?3:0,re:exemplo?2:0,vo:exemplo?1:0,
    ataques:exemplo?[{n:'Mordida',a:7,d:'2d6 + 4'}]:[],
    recursos:exemplo?[{n:'Sopro de cinzas',max:3}]:[],
    habilidades:exemplo?'Sopro de cinzas • Cone de 4,5 m. Reflexo CD 14 reduz o dano de fogo de 3d6 à metade.':'',
    notas:'',foto:'',zoom:100,x:0,y:0}
}
export function totais(m){
  const md=Object.fromEntries(Object.keys(atributos).map(k=>[k,mod(m[k])]))
  const sv=Object.fromEntries(Object.entries(defesas).map(([k,[,a]])=>[k,md[a]+Number(m[k])]))
  return {md,sv,ini:m.ini===''?md.des:Number(m.ini),conc:0,arm:m.ataques.map(({n,a,d})=>({n:n.trim(),a:Number(a),d}))}
}
// Cada invocação recebe uma identidade nova. A arte e as notas ficam no aparelho.
export function instancia(m,nome=m.nome){
  const tot=totais(m)
  const f={nome:nome.trim(),mana:m.mana,raca:m.raca,desl:m.desl,ini:String(tot.ini),pv:String(m.pvm),pm:String(m.pmm),pvt:'0'}
  for(const k of ['pvm','pmm','ca',...Object.keys(atributos)]) f[k]=String(m[k])
  for(const k of Object.keys(defesas)) f[k+'_b']=String(m[k])
  return {id:crypto.randomUUID(),criada:Date.now(),atualizado:Date.now(),npc:true,mestre:{v:1,modelo:m.id,tamanho:m.tam,habilidades:m.habilidades},
    f,tot,cls:[],pr:{},known:[],sp:{},l:{arm:tot.arm.map(({n,a,d})=>({n,b:String(a),d}))},
    ss:{cond:[],cont:m.recursos.map(({n,max})=>({n:n.trim(),max:Number(max),v:Number(max)}))}}
}
export function grupoMesa(m,nome,quantidade){
  if(!Number.isInteger(quantidade)||quantidade<1||quantidade>30)throw Error('Escolha de 1 a 30 cópias.')
  return Array.from({length:quantidade},(_,i)=>instancia(m,quantidade===1?nome:nome+' '+(i+1)))
}
export function pacote(x){
  if(Array.isArray(x)){
    if(x.length===1)return pacote(x[0])
    return JSON.stringify({fichas:Object.fromEntries(x.map(f=>[f.id,f]))})
  }
  return JSON.stringify({t:'ficha-almas-impuras',v:1,ficha:x})
}
export function codigo(x){
  const bytes=new TextEncoder().encode(pacote(x))
  return 'AIF0.'+btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function atualizarBanco(B,id,nova,altera){
  for(const item of Array.isArray(nova)?nova:[nova]){
    if(item && Object.values(B.fichas||{}).some(y=>y?.mestre && y.f.nome===item.f.nome && !B.apagadas?.[y.id]))
      throw Error('Já existe uma cópia chamada '+item.f.nome+'. Escolha outro nome.')
    salvarCopia(B,item?.id||id,item,altera)
  }
  const json=JSON.stringify(B)
  if(new TextEncoder().encode(json).length>1000000) throw Error('Banco de fichas cheio. Use o arquivo JSON.')
  return json
}
function salvarCopia(B,id,nova,altera){
  B.fichas??={}
  const x=B.fichas[id]
  if(B.apagadas?.[id] || (nova ? x : !x?.npc || x.mestre?.v!==1)) throw Error('Cópia indisponível. Confira sua conta.')
  const ficha=nova||x
  if(!nova) altera(ficha)
  ficha.atualizado=Math.max(Date.now(),ficha.atualizado+1)
  B.fichas[id]=ficha

}

// A atualização do modelo é explícita e não cura a criatura em combate.
export function aplicarModelo(x,m){
  if(x.mestre.modelo!==m.id)throw Error('Modelo incorreto.')
  const nova=instancia(m,x.f.nome)
  const {pv,pm,pvt}=x.f
  Object.assign(x.f,nova.f,{pv:String(Math.min(+pv,+m.pvm)),pm:String(Math.min(+pm,+m.pmm)),pvt})
  x.tot=nova.tot
  x.mestre=nova.mestre
  x.l.arm=nova.l.arm
  x.ss.cont=nova.ss.cont.map(c=>{
    const atual=x.ss.cont.find(r=>r.n===c.n)
    return atual?{...c,v:Math.min(c.max,atual.v)}:c
  })
}
