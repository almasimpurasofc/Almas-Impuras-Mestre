import {atualizarBanco} from './modelo.js'
const sdk='https://www.gstatic.com/firebasejs/10.12.2/'
let auth,db,api,fire,parar,inicioConta
export function iniciarConta(sessao,mostrar,erro){
  if(inicioConta)return inicioConta
  inicioConta=Promise.all(['app','auth','firestore'].map(n=>import(sdk+'firebase-'+n+'.js'))).then(([app,a,f])=>{
    const projeto=app.initializeApp({
      apiKey:'AIzaSyCKht6BOd4_2-wPxrM_8B6TKlmegUdwxWY',
      projectId:'almas-impuras-tcg',authDomain:'almas-impuras-tcg.firebaseapp.com',
      appId:'1:292042788776:web:bba4de96045e3e20db579d'
    },'ai-bestiario')
    auth=a.initializeAuth(projeto,{persistence:[a.indexedDBLocalPersistence,a.browserLocalPersistence]})
    db=f.getFirestore(projeto)
    api=a
    fire=f
    a.onAuthStateChanged(auth,user=>{
      parar?.()
      parar=null
      sessao(user?.email)
      if(!user)return
      parar=f.onSnapshot(f.doc(db,'users',user.uid),s=>{
        if(auth.currentUser?.uid!==user.uid)return
        try{
          const B=JSON.parse(s.data()?.ficha||'{}')
          mostrar(Object.values(B.fichas||{}).filter(x=>x?.npc && x.mestre?.v===1 && !B.apagadas?.[x.id]))
        }catch{erro('Não foi possível ler as fichas.')}
      },()=>erro('Sem acesso à conta. Verifique a conexão e as permissões.'))
    })
    return auth.authStateReady()
  }).catch(e=>{inicioConta=null;throw e})
  return inicioConta
}
export async function entrar(email,senha){await api.signInWithEmailAndPassword(auth,email,senha)}
export async function sair(){await api.signOut(auth)}
export async function gravar(id,nova,altera){
  const ref=fire.doc(db,'users',auth.currentUser.uid)
  await fire.runTransaction(db,async tx=>{
    const snap=await tx.get(ref)
    const banco=JSON.parse(snap.data()?.ficha||'{"fichas":{},"apagadas":{},"social":{}}')
    const ficha=atualizarBanco(banco,id,nova,altera)
    tx.set(ref,{ficha,fichaAtualizada:Date.now()},{merge:true})
  })
}
