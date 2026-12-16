import {SK,extras,pericia,atributos,defesas,totais,sinal,textoPoder} from './modelo.js'

// Um registro começa sempre em página nova. Textos longos continuam com cabeçalho.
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
    y=68
  }
  const limpar=s=>String(s??'').replace(/[‐‑–—]/g,'-').replace(/[^\S\r\n]+/g,' ')
  function texto(s,estilo='normal',tam=12,cor=tinta,largura=523){
    if(!s)return
    doc.setFont('times',estilo).setFontSize(tam)
    const linhas=doc.splitTextToSize(limpar(s),largura)
    for(const l of linhas){
      if(y+tam>790)pagina()
      doc.setFont('times',estilo).setFontSize(tam).setTextColor(cor).text(l,36,y)
      y+=tam*1.25
    }
    y+=3
  }
  function sec(nome){
    if(y>735)pagina()
    y+=5
    doc.setDrawColor(ouro).line(36,y-13,559,y-13)
    texto(nome.toUpperCase(),'bold',13,vinho)
  }
  const campo=(n,v)=>{if(v!==''&&v!=null)texto(n+'  '+v)}
  for(const x of lista){
    criatura=x
    pagina()
    const t=totais(x)
    const imagem=x.arte||x.foto
    const largura=imagem?343:523
    if(imagem){
      const img=new Image()
      img.src=imagem
      await img.decode()
      const z=Math.min(159/img.width,159/img.height)
      const c=document.createElement('canvas')
      c.width=Math.round(img.width*z*3)||1;c.height=Math.round(img.height*z*3)||1
      c.getContext('2d').drawImage(img,0,0,c.width,c.height)
      doc.addImage(c.toDataURL('image/png'),'PNG',559-img.width*z,55,img.width*z,img.height*z)
    }
    texto(x.nome||'Sem nome','bold',25,vinho,largura)
    texto([x.raca,x.subtipo,x.alinhamento,x.tam,x.nd&&'ND '+x.nd,x.xp&&x.xp+' XP'].filter(Boolean).join(' · '),'bold',12,tinta,largura)
    texto(x.descricao,'italic',13,tinta,largura)
    texto('Iniciativa '+sinal(t.ini)+' · Mana primordial '+x.mana,'bold',12,vinho,largura)
    if(imagem)y=Math.max(y,236)
    campo('Sentidos',x.sentidos)
    sec('Defensiva')
    texto('CA '+x.ca+'     PV '+x.pvm+'     PM '+x.pmm,'bold',15,vinho)
    texto(Object.entries(defesas).map(([k,[n]])=>n+' '+sinal(t.sv[k])).join(' · '))
    for(const n of ['Defensiva','Ofensiva','Estatísticas','Ecologia']){
      const itens=Object.entries(extras[n]).filter(([k])=>x[k]!==''&&x[k]!=null)
      if(n==='Ecologia'&&!itens.length)continue
      if(n!=='Defensiva')sec(n)
      if(n==='Ofensiva'){
        campo('Deslocamento',x.desl)
        for(const a of x.ataques)texto([a.tipo||'Corpo a corpo',a.n,sinal(+a.a),a.d,a.efeito].filter(Boolean).join(' · '))
      }
      if(n==='Estatísticas'){
        texto(Object.keys(atributos).map(k=>k.toUpperCase()+' '+x[k]).join(' · '),'bold')
        campo('Perícias',SK.flatMap(([n],i)=>x.pericias[i]?.mostrar?[n.replace('|',x.pericias[i].n?' ('+x.pericias[i].n+')':'')+' '+sinal(pericia(x,i))]:[]).join(', '))
      }
      for(const [k,rotulo] of itens)campo(rotulo,x[k])
    }
    if(x.recursos.length)sec('Recursos')
    for(const r of x.recursos)campo(r.n,r.max+' usos')
    if(x.poderes.length)sec('Habilidades especiais')
    for(const h of x.poderes){
      if(y>746)pagina()
      texto(h.n,'bold',13,vinho)
      texto(textoPoder({...h,n:''}))
    }
    if(x.historia){sec('História e comportamento');texto(x.historia)}
    await new Promise(ok=>setTimeout(ok,0))
  }
  return doc.output('blob')
}
