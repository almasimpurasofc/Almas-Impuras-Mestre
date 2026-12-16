import {atualizarBanco} from './modelo.js'
const sdk='https://www.gstatic.com/firebasejs/10.12.2/'
let auth,db,api,fire,parar
export async function entrar(email,senha,mostrar,erro){
  const [app,a,f]=await Promise.all(['app','auth','firestore'].map(n=>import(sdk+'firebase-'+n+'.js')))
  if(!auth){
    const projeto=app.initializeApp({
      apiKey:'AIzaSyCKht6BOd4_2-wPxrM_8B6TKlmegUdwxWY',
      projectId:'almas-impuras-tcg',authDomain:'almas-impuras-tcg.firebaseapp.com',
      appId:'1:292042788776:web:bba4de96045e3e20db579d'
    })
    auth=a.getAuth(projeto)
    db=f.getFirestore(projeto)
    api=a
    fire=f
  }
  await a.setPersistence(auth,a.inMemoryPersistence)
  const {user}=await a.signInWithEmailAndPassword(auth,email,senha)
  const ref=f.doc(db,'users',user.uid)
  parar=f.onSnapshot(ref,s=>{
    try{
      const B=JSON.parse(s.data()?.ficha||'{}')
      mostrar(Object.values(B.fichas||{}).filter(x=>x?.npc && x.mestre?.v===1 && !B.apagadas?.[x.id]))
    }catch{erro('Não foi possível ler as fichas.')}
  },()=>erro('Sem acesso à conta. Saia e entre novamente.'))
  return user.email
}
export async function sair(){parar?.();await api.signOut(auth)}
export async function gravar(id,nova,altera){
  const ref=fire.doc(db,'users',auth.currentUser.uid)
  await fire.runTransaction(db,async tx=>{
    const snap=await tx.get(ref)
    const banco=JSON.parse(snap.data()?.ficha||'{"fichas":{},"apagadas":{},"social":{}}')
    const ficha=atualizarBanco(banco,id,nova,altera)
    tx.set(ref,{ficha,fichaAtualizada:Date.now()},{merge:true})
  })
}
