import test from 'node:test'
import assert from 'node:assert/strict'
import {grupoMesa,aplicarModelo,novo,instancia,codigo,pacote,atualizarBanco} from './modelo.js'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const m=novo(true)
m.notas='segredo'
const x=instancia(m)
test('atributos, salvaguardas e iniciativa',()=>{
  assert.equal(x.tot.md.for,4)
  assert.equal(x.tot.sv.fo,6)
  assert.equal(x.tot.ini,2)
  assert.equal(instancia({...m,ini:0}).tot.ini,0)
  assert.equal(instancia({...m,des:9}).tot.ini,-1)
})
test('cópias independentes sem notas nem retrato',()=>{
  assert.notEqual(x.id,instancia(m).id)
  assert.ok(!pacote(x).includes('segredo'))
  assert.ok(!pacote(x).includes('"foto"'))
})
test('preserva outras fichas, exclusões e campos da conta',()=>{
  const B={social:{a:1},fichas:{heroi:{f:{pv:'7'}}},apagadas:{antigo:1}}
  const id=x.id
  const banco=JSON.parse(atualizarBanco(B,id,structuredClone(x)))
  const y=JSON.parse(atualizarBanco(banco,id,null,y=>y.f.pv='4'))
  assert.equal(y.fichas[id].f.pv,'4')
  assert.equal(y.fichas.heroi.f.pv,'7')
  assert.equal(y.social.a,1)
  assert.throws(()=>atualizarBanco(y,'antigo',x))
  assert.throws(()=>atualizarBanco(y,'heroi',null,()=>{}))
})
test('importação e retorno com o código da extensão',{skip:!process.env.OWLBEAR},async()=>{
  const owl=await import(pathToFileURL(resolve(process.env.OWLBEAR,'src/app-ficha.js')))
  for(const txt of [codigo(x),pacote(x)]){
    const [f]=await owl.leTexto(txt)
    const t=owl.paraToken(f)
    assert.equal(t.app.fid,x.id)
    assert.deepEqual(t.app.tot,x.tot)
    assert.equal(t.ca,16)
    assert.equal(t.inib,2)
    assert.equal(t.rec[0].n,'Sopro de cinzas')
    t.rec[0].v=1
    const y=owl.doToken(f,{...t,pv:12,pm:3,pvt:5,cond:[{id:'caido',r:2}]})
    assert.equal(y.ss.cond[0].n,'Caído')
    assert.equal(y.ss.cont[0].v,1)
    assert.deepEqual([y.f.pv,y.f.pm,y.f.pvt],['12','3','5'])
    assert.equal(y.mestre.modelo,m.id)
  }
})
test('alterar atributos preserva o combate da cópia',()=>{
  const y=instancia(m,'Draco 2')
  y.f.pv='7'
  y.ss.cont[0].v=0
  y.ss.cond.push({n:'Caído',r:2})
  aplicarModelo(y,{...m,for:20})
  assert.equal(y.tot.md.for,5)
  assert.equal(y.f.pv,'7')
  assert.equal(y.ss.cont[0].v,0)
  assert.equal(y.ss.cond[0].r,2)
  assert.equal(y.f.nome,'Draco 2')
})
test('grupo numerado com fichas independentes',()=>{
  const grupo=grupoMesa(m,'Lobo',3)
  assert.deepEqual(grupo.map(x=>x.f.nome),['Lobo 1','Lobo 2','Lobo 3'])
  const b=JSON.parse(atualizarBanco({},null,grupo))
  assert.equal(Object.keys(b.fichas).length,3)
  assert.throws(()=>atualizarBanco(b,null,grupoMesa(m,'Lobo',2)))
  assert.throws(()=>grupoMesa(m,'Lobo',0))
  grupo[0].ss.cont[0].v=0
  assert.equal(grupo[1].ss.cont[0].v,3)
  assert.equal(JSON.parse(pacote(grupoMesa(m,'Solo',1))).t,'ficha-almas-impuras')
})
test('Owlbear lê o grupo por arquivo e código',{skip:!process.env.OWLBEAR},async()=>{
  const owl=await import(pathToFileURL(resolve(process.env.OWLBEAR,'src/app-ficha.js')))
  const g=grupoMesa(m,'Áspide',4)
  for(const txt of [pacote(g),codigo(g)]){
    const l=await owl.leTexto(txt)
    assert.deepEqual(l.map(f=>owl.paraToken(f).app.fid),g.map(f=>f.id))
  }
})
test('Perícias usam os índices da Ficha e não expõem a ecologia',async()=>{
  const {SK,pericia}=await import('./modelo.js')
  const m=novo(),i=SK.findIndex(([n])=>n==='Percepção')
  m.sab=14
  m.pericias[i]={g:0,classe:true,o:1}
  assert.equal(pericia(m,i),3)
  m.pericias[i].g=3
  m.tesouro='tesouro reservado'
  assert.equal(pericia(m,i),8)
  const x=instancia(m)
  assert.equal(x.f['sg'+i],'3')
  assert.equal(x.pr['sk_'+i],true)
  assert(!pacote(x).includes(m.tesouro))
})
test('habilidades longas e ficha anterior preservam o contrato de texto',()=>{
  const monstro=novo()
  monstro.poderes=[{n:'Aura',custo:'3 PM',texto:'Primeira linha.\nSegunda linha.'},{n:'Véu',texto:'Névoa. '.repeat(700)}]
  monstro.arte='ilustração privada'
  const ficha=instancia(monstro)
  assert.match(ficha.mestre.habilidades,/Aura.*3 PM.*Segunda linha.*Véu/s)
  assert.ok(ficha.mestre.habilidades.endsWith(monstro.poderes[1].texto))
  assert.ok(!JSON.stringify(ficha).includes(monstro.arte))
  delete monstro.poderes
  monstro.habilidades='Magia legada'
  assert.equal(instancia(monstro).mestre.habilidades,monstro.habilidades)
})
