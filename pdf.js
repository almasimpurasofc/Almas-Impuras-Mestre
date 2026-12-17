import {SK,extras,pericia,atributos,defesas,totais,sinal,partesPoder} from './modelo.js'

// Fluxo único em duas colunas, com reserva para a arte da criatura.
export async function pdfBestiario(lista){
  const doc=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true})
  const vinho='#631a19',ouro='#b58b4b',tinta='#321a13'
  let y=0,numero=0,criatura
  doc.setProperties({title:'Almas Impuras Bestiário',author:'Almas Impuras'})
  function pagina(){
    if(numero++)doc.addPage()
    doc.setFillColor('#f4e5c6').rect(0,0,596,843,'F')
    doc.setFillColor(vinho).rect(0,0,596,38,'F')
    doc.setDrawColor(ouro).setLineWidth(1).line(0,40,596,40).line(36,796,559,796)
    doc.setFont('times','bold').setFontSize(13).setTextColor('#ffe4ab')
    doc.text('ALMAS IMPURAS',36,24);doc.text('BESTIÁRIO',559,24,{align:'right'})
    doc.setTextColor(vinho).setFontSize(11)
    doc.text(limpar(criatura.nome).slice(0,65).replace(/\s+/g,' '),36,816)
    doc.text(String(numero),559,816,{align:'right'})
    y=topo;coluna=0;limiteDireita=fim
  }
  const limpar=s=>String(s??'').replace(/[‐‑–—]/g,'-').replace(/[^\S\r\n]+/g,' ')
  // y marca o topo da próxima linha. Só avançar quando o espaço acabar.
  const largura=250, topo=56, fim=785
  let coluna=0, limiteDireita=fim
  const inicio=()=>coluna?309:36
  const limite=()=>coluna?limiteDireita:fim
  function cabe(altura){
    if(y+altura<=limite())return
    if(!coluna && topo+altura<=limiteDireita){coluna=1;y=topo}
    else pagina()
  }
  // Cada trecho mantém sua própria fonte inclusive ao quebrar a linha.
  function texto(s,estilo='normal',tam=11,cor=tinta){
    if(!s)return
    const trechos=Array.isArray(s)?s:[[s,estilo]]
    const passo=tam*1.22
    let linha=[],usado=0
    function imprimir(){
      cabe(passo)
      for(const {fonte,palavra,x} of linha){
        doc.setFont('times',fonte).setFontSize(tam).setTextColor(cor)
        doc.text(palavra,inicio()+x,y+tam)
      }
      y+=passo;linha=[];usado=0
    }
    for(const [valor,fonte='normal'] of trechos){
      const partes=limpar(valor).split(/\r?\n/)
      partes.forEach((parte,i)=>{
        if(i)imprimir()
        for(const p of parte.trim().split(/\s+/).filter(Boolean)){
          doc.setFont('times',fonte).setFontSize(tam)
          const pedacos=doc.getTextWidth(p)>largura?doc.splitTextToSize(p,largura-3):[p]
          for(const palavra of pedacos){
            doc.setFont('times',fonte).setFontSize(tam)
            const w=doc.getTextWidth(palavra),espaco=tam*.25
            if(usado && usado+espaco+w>largura)imprimir()
            if(usado)usado+=espaco
            linha.push({fonte,palavra,x:usado})
            usado+=w
          }
        }
      })
    }
    if(linha.length)imprimir()
    y+=2
  }
  function sec(nome){
    cabe(nome==='Habilidades especiais'?59:40)
    y+=5
    doc.setDrawColor(ouro).setLineWidth(.65).line(inicio(),y,inicio()+largura,y)
    texto(nome.toUpperCase(),'bold',12,vinho)
  }
  const campos=(lista,tam=11,cor=tinta)=>{
    const trechos=lista.filter(([,v])=>v!==''&&v!=null).flatMap(([n,v],i)=>[...(i?[['·']]:[]),[n,'bold'],[v]])
    if(trechos.length)texto(trechos,'normal',tam,cor)
  }
  const campo=(n,v)=>campos([[n,v]])
  async function ilustrar(imagem){
    const img=new Image()
    img.src=imagem
    try{await img.decode()}catch{return}
    const z=Math.min(largura/img.width,246/img.height)
    const w=img.width*z,h=img.height*z
    const c=document.createElement('canvas')
    c.width=Math.round(w*3)||1;c.height=Math.round(h*3)||1
    c.getContext('2d').drawImage(img,0,0,c.width,c.height)
    const dados=c.toDataURL('image/png')
    if(limiteDireita===fim && (!coluna||y+105<fim-h)){
      doc.addImage(dados,'PNG',309+(largura-w)/2,fim-h,w,h)
      limiteDireita=fim-h-10
    }else{
      cabe(h+6)
      doc.addImage(dados,'PNG',inicio()+(largura-w)/2,y,w,h)
      y+=h+6
    }
  }
  for(const x of lista){
    criatura=x
    if(!numero)pagina()
    else {y+=14;cabe(105)}
    const t=totais(x)
    texto(x.nome||'Sem nome','bold',22,vinho)
    texto([x.raca,x.subtipo,x.alinhamento,x.tam].filter(Boolean).join(' · '),'bold',11)
    campos([['ND',x.nd],['XP',x.xp]])
    texto(x.descricao,'italic',12)
    campos([['Iniciativa',sinal(t.ini)],['Mana primordial',x.mana]],11,vinho)
    campo('Sentidos',x.sentidos)
    sec('Defensiva')
    campos([['CA',x.ca],['PV',x.pvm],['PM',x.pmm]],13,vinho)
    campos(Object.entries(defesas).map(([k,[n]])=>[n,sinal(t.sv[k])]))
    for(const n of ['Defensiva','Ofensiva','Estatísticas','Ecologia']){
      const itens=Object.entries(extras[n]).filter(([k])=>x[k]!==''&&x[k]!=null)
      if(n==='Ecologia'&&!itens.length)continue
      if(n!=='Defensiva')sec(n)
      if(n==='Ofensiva'){
        campo('Deslocamento',x.desl)
        for(const a of x.ataques)texto([[a.tipo||'Corpo a corpo','bold'],[a.n,'italic'],[[sinal(+a.a),a.d,a.efeito].filter(Boolean).join(' · ')]])
      }
      if(n==='Estatísticas'){
        campos(Object.keys(atributos).map(k=>[k.toUpperCase(),x[k]]),10)
        campo('Perícias',SK.flatMap(([n],i)=>x.pericias[i]?.mostrar?[n.replace('|',x.pericias[i].n?' ('+x.pericias[i].n+')':'')+' '+sinal(pericia(x,i))]:[]).join(', '))
      }
      for(const [k,rotulo] of itens)campo(rotulo.split(' · ')[0],x[k])
    }
    if(x.recursos.length)sec('Recursos')
    for(const r of x.recursos)campo(r.n,r.max+' usos')
    if(x.poderes.length)sec('Habilidades especiais')
    for(const h of x.poderes){
      cabe(34)
      texto(h.n,'bold',13,vinho)
      campos(Object.entries(partesPoder).filter(([k])=>k!=='n'&&k!=='texto').map(([k,n])=>[n,h[k]]))
      texto(h.texto)
    }
    if(x.historia){sec('História e comportamento');texto(x.historia)}
    if(x.arte||x.foto)await ilustrar(x.arte||x.foto)
    await new Promise(ok=>setTimeout(ok,0))
  }
  return doc.output('blob')
}
