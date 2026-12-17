# Histórico de desenvolvimento

## 0.6.2 — História e Comportamento · Codex

- app.js. O relato saiu de Apresentação e ganhou tópico próprio, atalho em Ir para, área maior de edição e título na consulta quando preenchido. README atualizado.
- Mesma propriedade historia, sem migração, alteração no PDF ou no contrato das cópias. Versão em app.js, index.html, sw.js, versao.json e pacotes da raiz e Windows.
- build.py, 9 testes Node com Owlbear, teste_ui.py (390, 1360 e portátil 420 px, atalho, edição, recarga e consulta) e teste_bestiario.py (inclui PDF). Sem aparelho físico. Reverter o commit devolve o campo a Apresentação sem apagar relatos.

## 0.6.1 — Consulta em duas colunas e engrenagem · Codex

- index.html e estilo.css. Ajustes usa o mesmo data-aba=config no canto superior direito do cabeçalho, com nome acessível. A navegação inferior volta a ter Ficha, Tokens e Monstros.
- pdf.js. Fluxo A4 por linhas, esquerda antes da direita, de uma criatura à próxima. Espaço reservado para ilustração quando disponível. Rótulos e títulos em negrito, valores em fonte regular, apresentação e nome do ataque em itálico. As habilidades usam partesPoder para manter os campos separados. Notas continuam privadas.
- Sem migração de modelos, conta, cópias, backups ou extensão. Versão atualizada no app, pacotes, cache e versao.json. Para desfazer, restaurar as fontes da 0.6.0 e republicar com versão superior.
- Verificações com build.py, npm test com OWLBEAR, teste_ui.py, teste_bestiario.py e inspeção de PDF com arte e descrições longas. Firebase e plugins Android simulados no navegador. A fonte Times interna do jsPDF tem repertório latino limitado.

## 0.6.0 — Almas Impuras Bestiário · Codex

- Novo nome visível no site, manifesto, APK, Windows e Release. Ícones PNG e ICO criados a partir do olho da Ficha, com livro e moldura dourada. Permanecem o ID com.almasimpuras.mestre, URL, origem app://mestre, perfil do Windows, chaves de armazenamento, nomes dos artefatos e fluxo de assinatura. A tela nativa usa fundo neutro antes da inicialização web.
- index.html, app.js e estilo.css. Abertura lê o tema antes de carregar o CSS. Ajustes concentra tema, efeitos, modo leve, animações de seções e abas, papel de parede com zoom, posição e escurecimento, atalhos e resumo fixo. Fundo em IndexedDB ai-bestiario-visual. Barras locais em pvLocal e pmLocal no modelo.js e backup v1, sem alterar as cópias da mesa. As barras das cópias mostram os valores da conta.
- conta.js usa persistência Firebase Auth com escopo ai-bestiario. O indicador ai-mestre-sessao só sinaliza que é preciso carregar o SDK. Não guardar senha no app. A sessão antiga não sobrevivia à reinicialização, portanto é preciso entrar uma vez. O login não sincroniza o bestiário local.
- pdf.js e jsPDF 4.2.1 (UMD, licença MIT incluída), build.py e sw.js. PDF local, com arte e todas as criaturas, respeita as perícias marcadas e omite notas privadas. O backup restaurável continua em JSON separado. Capacitor grava em DOCUMENTS/Almas Impuras sem abrir Share até o toque do usuário. Versão atualizada nos pacotes e no cache.
- Testes de modelo com Owlbear, teste_ui.py em 390, 420 e 1360 px e teste_bestiario.py com login, restauração, saída e plugins nativos simulados, preferências, PDF, HTML portátil e navegação. Pendentes conta real, instalação física Android e execução no Windows. Para voltar, preservar backup JSON, sair da conta, recuperar fontes de 0.5.1 e aumentar versão de pacote e cache. A versão anterior não interpreta o controle local de PV e PM.
## 0.5.1 — Realce de toque · Codex

- estilo.css segue a Ficha, com -webkit-tap-highlight-color transparente. Botões, títulos expansíveis e rótulos de ação recebem brilho ao pressionar. A seleção de texto continua disponível para leitura e edição com cores do tema. O teclado mantém contorno visível. Versões de pacotes, cache, abertura e aviso remoto atualizadas. Sem migração de dados nem alteração no vínculo.
- teste_ui.py verifica o realce calculado de controles e ícones, a troca de abas por toque e o foco por teclado no Chromium. Componentes nativos do sistema, como o seletor externo do Android, seguem o tema do aparelho. Para reverter, restaurar o CSS 0.5.0, incrementar pacote e cache.
## 0.5.0 — Páginas do bestiário e habilidades especiais · Codex

- app.js, estilo.css e index.html. Monstros → Consultar página abre um leitor com navegação pela lista filtrada e edição da criatura exibida. Consultar na ficha usa a lista inteira. Organização baseada na página do Ciclope enviada pelo autor. Referência visual no Almas Impuras 2e Parcial Alta, páginas de Anão e Caçador. Duas colunas no desktop, uma no celular. A ilustração de página aceita a imagem inteira, com até 1200 px no maior eixo, e usa o retrato quando vazia.
- modelo.js. Uma CA, PV, PM, mana primordial, BBA informativo, talentos, idiomas e QE. A consulta omite os campos vazios e inclui apenas perícias com mostrar marcado. Nenhum cálculo ou índice de perícia foi alterado. Campos antigos toque e surpresa não são lidos na consulta nem restaurados do backup. As fichas anteriores começam com Exibir desmarcado. O exemplo Draco foi enriquecido para novas instalações.
- Armazenamento ai-mestre-v1, UUID e backup v1 mantidos. O antigo habilidades em texto vira a descrição do primeiro registro em poderes no carregamento e na restauração. Cada registro aceita nome, tipo, ação, custo, alcance, duração, teste e texto. A exportação da mesa continua usando mestre.habilidades em texto, sem arte, descrição narrativa, história ou notas. Não foi necessário atualizar a Ficha ou a extensão. Recursos continuam independentes.
- Testes de modelo e compatibilidade com Owlbear 0.9.7 em teste.mjs. Interface em teste_ui.py com Chromium em 390, 420 (HTML portátil) e 1360 px, textos extensos, ordenação, edição, backup legado, offline e tokens. Não houve teste em sala real ou instalação física. Atualizados cache, abertura, versão remota e pacotes. Para reverter, restaure as fontes 0.4.0 com uma versão maior e use um backup anterior. O leitor antigo não entende poderes.

## 0.4.0 — Fichas, tokens e abertura · Codex

- index.html, estilo.css e app.js separam Ficha, Tokens e Monstros na barra inferior da Ficha 0.9.6. O último modelo fica em ai-mestre-aberto. A tela de abertura consulta versao.json com limite de tempo e funciona offline.
- modelo.js usa a ordem SK da Ficha (1667c8b), com 36 linhas incluindo especialidades. A ficha compartilhada usa sg, so, sn e pr.sk_ por índice. A consulta local mostra identidade, defesa, ofensiva, estatísticas, ecologia e habilidades. Os campos opcionais inspirados na referência do ciclope não alteram cálculos de Almas Impuras. Notas e ecologia não são enviadas ao Owlbear.
- tokens.js adapta o renderizador e os codificadores da Ficha. 30 molduras, oito para criaturas. Imagem independente, moldura, ajustes e formato em modelo.token. Os campos antigos de zoom e posição iniciais ainda são lidos. build.py inclui tokens.js no HTML portátil e nos pacotes nativos. sw.js renova o cache.
- Testes locais de modelo, integração e interface incluem restauração de estrutura anterior, recorte, perícia Percepção e exportação em WebM e WebP. Instalação em aparelho físico e importação do vídeo em sala real pendentes. Para desfazer, mantenha backup completo e use as fontes da 0.3.0 com versão de pacote e cache novas. A versão anterior não edita os novos campos.

## 0.3.0 — Temas e aplicativos nativos · Codex

- Paletas e efeitos de src/style.css e config.js da Ficha 0.9.6 incorporados em estilo.css e app.js. Preferências locais ai-mestre-tema e ai-mestre-efeitos, sem migração de fichas.
- build.py copia o site para Capacitor e Electron. Projetos em app/, fluxo em .github/workflows/apk.yml. O APK requer assinatura própria. Exportações Android usam Filesystem e Share. Os instaladores usam identificação distinta da Ficha.
- Sete testes de modelo e integração passaram. A instalação física ainda precisa ser validada. Para reverter, preservar backups e retornar os fontes à 0.2.0, atualizando o cache. Manter chave e incrementar versão para atualizar APK.

### Distribuição 0.3.0

- Publicados Setup.exe, Portatil.exe e APK na Release mestre-v0.3.0. Build oficial em 9f67f4a. O APK foi assinado externamente e publicado pela branch apk-assinado após conferir o certificado SHA-256 ddece2e63116ec7c66ab145b0bc668aab414c139e2bdce430e53f56d7569033d. O identificador é com.almasimpuras.mestre. Windows sem certificado de assinatura de código.
- Testes Chromium em 390, 420 e 1360 px confirmaram nove paletas distintas e persistência de tema. Testes de integração também passaram com o código do Owlbear 0.9.6, commit 2511f51. Para verificar disponibilidade da nova interface, confira o deploy no repositório da extensão.

## 0.2.0 — Instalação e grupos de monstros · Codex

- index.html, manifest.webmanifest, ícones, app.js e sw.js permitem instalar pelo navegador e abrir o editor offline após carregar o site. O cache cobre somente os arquivos estáticos do Mestre. build.py mantém o HTML portátil independente.
- modelo.js e app.js numeram de 2 a 30 NPCs por envio. Uma criatura conserva o formato anterior. Grupos usam fichas indexadas por UUID dentro do JSON ou AIF0. A conta grava o grupo em uma transação e rejeita nomes de cópia repetidos. Mantidos o armazenamento ai-mestre-v1 e os modelos existentes. A imagem segue avulsa.
- Sete testes Node passaram com Owlbear 0.9.5 (a820d1e). Chromium com Playwright passou em 390, 1360 e 420 px com exportação em grupo. Reabertura offline conferida nas duas larguras do site local. Sem conta real, instalação em dispositivo físico ou sala real.
- Para reverter, faça backup e restaure as fontes anteriores, desregistre o service worker do Mestre e remova só o cache ai-mestre-estatico-0.2.0. Não limpe dados do domínio compartilhado.

## 0.1.0 — Bestiário e vínculo ao Owlbear · Codex

Primeira entrega na branch `main` de [Almas-Impuras-Mestre](https://github.com/almasimpurasofc/Almas-Impuras-Mestre). Referências consultadas no GitHub de almasimpurasofc — Almas-Impuras-APP 1667c8b, Almas-Impuras-Owlbear d115781 e Almas-Impuras-Livro a680931 (parcial). Nenhum desses repositórios foi alterado. O proprietário criou o repositório público no GitHub. O commit local inicial é `598c3f5`. Antes do envio, os cinco testes de modelo e integração passaram novamente com o Owlbear 0.9.3 (`30d9eda`).

### O que foi implementado

- index.html, estilo.css, fontes e draco.svg estabelecem o visual e o exemplo Draco de Cinzas. Não existe fórmula oficial de balanceamento de monstros nesta versão. Os valores de exemplo são ilustrativos.
- app.js persiste modelos automaticamente no navegador, com busca, duplicação, exclusão confirmada, restauração aditiva e backup. Um ID já existente é substituído por um novo na cópia restaurada. O arquivo de backup inclui notas. Quando o armazenamento enche, o editor avisa e permite baixar o estado em memória.
- Retratos locais usam Canvas, redução para até 900 px, ajuste de zoom e posição, moldura por elemento e PNG transparente de 768 px. O PNG é arrastado manualmente para a cena.
- modelo.js calcula modificadores, salvaguardas e iniciativa. Cada envio cria um NPC independente com UUID, f, tot, l.arm, ss.cond e ss.cont, mais mestre.v=1, mestre.modelo, tamanho e habilidades. AIF0 usa UTF-8 em base64url sem compressão. O JSON tem t igual a ficha-almas-impuras. Os bônus de ataques são totais informados pelo Mestre.
- conta.js usa a mesma conta Firebase da Ficha e escuta o documento do usuário. Cada gravação lê a versão mais recente via transação e modifica a cópia escolhida. A edição local do modelo não altera encontros existentes até o Mestre aplicar a atualização. Ao aplicar, mantém o nome, as condições, PV temporários e os valores atuais de vida e mana limitados aos máximos novos. Recursos mantêm o valor pelo nome exato. Os removidos deixam a cópia.
- O painel mostra as cópias do modelo selecionado. Permite ajustar PV, PM e PV temporários e ler condições e contadores retornados. A extensão recebe o atributo calculado em tot.md, salvaguardas em tot.sv e ataques em tot.arm. O campo mestre não é interpretado pela extensão atual.
- build.py gera Mestre.html. README.md orienta o uso. AGENTS.md e CLAUDE.md orientam continuidade entre IAs.

### Verificação e limites

Cinco testes em teste.mjs passaram com a extensão real importada do clone local. Conferidos AIF0 e JSON, conversão em token, retorno de estados, isolamento de NPCs e atualização sem cura. teste_ui.py passou por HTTP local no Chromium em 390 e 1360 px e no HTML empacotado em 420 px. Conferidos edição, persistência, duplicação, downloads, acesso ao formulário de login e alteração das linhas de ataque. A política local bloqueou file://. Não foram usados credenciais, Firebase real ou sala real.

Ainda é preciso testar concorrência com a Ficha aberta, autorização Firebase e sincronização na sala. O documento da conta tem limite de tamanho e o editor rejeita bancos serializados acima de 1 MB decimal. Retratos ficam fora desse documento. A sessão do Mestre não persiste ao recarregar. Para desfazer, exporte o bestiário local e remova somente os NPCs de teste pelo app Ficha. Não apague o documento do usuário nem substitua o banco por uma cópia antiga.
