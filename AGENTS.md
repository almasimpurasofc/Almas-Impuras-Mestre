# Continuidade entre assistentes

Trabalhe em português. Leia README.md e MUDANCAS.md antes de editar. Registre em MUDANCAS.md cada entrega com versão, propósito, arquivos, contrato, impacto nos dados, testes executados, limitações e como desfazer. Atualize a versão no package.json. Mantenha este arquivo e CLAUDE.md apontando para um histórico comum.

## Mapa do projeto

- index.html e estilo.css definem a interface. draco.svg é a ilustração padrão. Fontes Cinzel e Montserrat vieram do projeto Ficha.
- app.js controla o editor local, desenho Canvas, backup, exportação, diálogo de conta e cópias. localStorage ai-mestre-v1 contém um array de modelos. Preserve o UUID para reencontrar as cópias na conta.
- modelo.js concentra totais, conversão, serialização e atualização. Não envie notas privadas ou retratos no payload da Ficha.
- conta.js usa módulos Firebase 10.12.2 ao entrar ou restaurar sessão. O projeto é almas-impuras-tcg. A chave web é pública, o controle de acesso depende das regras do Firebase. Não registre credenciais ou dados de usuários. A sessão usa persistência do Firebase Auth na instância ai-bestiario. Não salvar senhas manualmente.
- build.py gera Mestre.html a partir das fontes. Não edite o gerado. O empacotamento concatena módulos e remove imports estáticos de uma linha. Evite nomes de topo duplicados e valide a edição portátil ao mudar imports.

## Compatibilidade

Verifique Almas-Impuras-APP/src/app.js (totSync, mesclar), conta.js e mestre.js. No Almas-Impuras-Owlbear confira src/app-ficha.js (leTexto, paraToken, doToken, fichasConta), app-pagina.js e sinc.js. A ficha compartilhada usa users/{uid}.ficha, string JSON contendo B.fichas[id]. Grave em transação e preserve apagadas, social e demais campos. A Ficha usa atualizado em milissegundos para mesclar. Nunca reutilize um ID para dois tokens que devem ter vida independente.

Execute `OWLBEAR=../Almas-Impuras-Owlbear npm test` com Node 24 e o repositório vizinho. Sem a variável o teste de integração é pulado. Para a interface rode `python3 build.py` e `python3 teste_ui.py` com Playwright e Chromium. Os testes não precisam de usuário real. Para conferir o vínculo real, use conta de teste autorizada e dois tokens, altere PV de um, confira o outro e o modelo, depois altere PM no Mestre e espere a leitura da extensão. Confira que personagens existentes permanecem intactos.

## Publicação pelo Pages

A raiz da main serve o app. A cada atualização mude também cacheAtual em sw.js e mantenha arquivos em sincronia com os recursos locais. O domínio é compartilhado com Ficha e Owlbear. Não limpe caches fora do prefixo ai-mestre-estatico-. Em grupos, preserve o formato fichas por ID aceito por leTexto.

## Distribuição nativa

A partir da 0.3.0, build.py também abastece app/android/www. Execute npm ci e npx cap add android em app/android limpo, depois python preparar.py (Pillow), npx cap sync android e assembleRelease no Gradle com Java 21. O diretório nativo é gerado. No Windows rode npm ci e npm run dist em app/windows. Mantenha as versões dos package.json e do lock de Windows alinhadas. O workflow apk.yml publica na Release mestre-vX.Y.Z. A assinatura requer os quatro secrets ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS e ANDROID_KEY_PASSWORD ou assinatura externa do artefato android. Nunca comitar a chave. Preserve a identidade com.almasimpuras.mestre e o certificado nas atualizações.

Na 0.3.0 a integração não tinha acesso aos secrets do repositório. Para a alternativa externa, use o APK não assinado do job android, confira seu hash de artefato e assine fora do Git com o certificado original do Mestre. Na branch separada apk-assinado, alinhe package.json à versão já publicada e substitua somente distribuicao/Almas-Impuras-Mestre.apk. O workflow assinado.yml verifica assinatura, certificado, pacote e versão antes de anexar o APK à Release existente. Não mescle essa branch na main. Não gere uma nova chave para atualizar instalações existentes. Não inclua a senha nem o arquivo PKCS12 nos commits.

## Ficha e tokens 0.4.0

Atualize versao.json, a versão na abertura de index.html e procurarAtualizacao em app.js junto com os pacotes e sw.js. Um novo módulo usado pela UI precisa entrar em build.py (duas listas) e sw.js. O editor guarda as preferências em modelo.token, sem guardar os quadros. O renderizador em tokens.js é adaptado da Ficha. Preserve os índices SK de modelo.js, que correspondem às chaves das fichas compartilhadas.
