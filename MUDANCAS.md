# Histórico de desenvolvimento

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
