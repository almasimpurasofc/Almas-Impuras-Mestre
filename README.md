# Almas Impuras Bestiário

Versão 0.6.2 do bestiário para Almas Impuras 2e. O Draco de Cinzas é um exemplo editável criado para demonstração. Os valores são livres. O livro parcial analisado ainda não traz o capítulo de monstros.


Em **Ficha**, abra **História e Comportamento** logo após Apresentação, ou escolha a seção em **Ir para…**. O relato aparece na consulta e no PDF.
## Usar na mesa

- **Ficha** abre o último monstro selecionado. Em **Perícias**, informe graduações e outros ajustes. Marcar uma perícia de classe dá +2 somente com treinamento. Marque **Exibir** para escolher as perícias da consulta. Em **Estatísticas**, preencha BBA, talentos, idiomas e QE. Há apenas uma CA. O BBA é informativo e não é somado ao bônus final de ataque.
- **Tokens** permite usar a foto da ficha ou outro recorte. Arraste e use pinça, roda ou controle de zoom. Escolha moldura, faixa, selo e brilho. Exporte PNG ou uma animação em WebM transparente para o Owlbear. Se o aparelho não codificar VP8, o editor tenta WebP animado. Para reduzir o consumo de memória, prefira 512 px. A barra de PV desenhada é estática. Deixe desmarcada para usar a barra dinâmica da extensão.
- **Monstros** reúne busca, criação, seleção e backup. Exporte um backup antes de atualizar ou mudar de aparelho. Imagens e configuração dos tokens ficam no backup local. O espaço disponível depende do navegador.
- **Consultar página** abre a criatura no bestiário. As setas percorrem os resultados da busca. Em **Apresentação**, inclua descrição, história e uma ilustração independente do token.
- **Habilidades especiais** permite adicionar, duplicar, ordenar e remover habilidades com descrições longas. Os campos são livres. Use **Recursos** para criar contadores na mesa.
- A abertura consulta versao.json sem exigir conexão. Uma versão nova é avisada ao abrir. No site, feche todas as abas e reabra para ativar a atualização. Aplicativos instalados oferecem o link de download.

## Abrir no celular

[Acesse o Bestiário](https://almasimpurasofc.github.io/Almas-Impuras-Mestre/). No Android use Instalar quando disponível ou o menu do navegador. No iPhone use Compartilhar → Adicionar à Tela de Início no Safari. Após a primeira carga completa, o editor e as exportações locais podem funcionar sem internet. Conta e sincronização exigem conexão. Faça backup antes de trocar de navegador ou instalar no iPhone, pois o armazenamento pode ser separado.

Em **Enviar ao Owlbear**, escolha de 1 a 30 cópias. Para três criaturas chamadas Lobo, o grupo traz Lobo 1, Lobo 2 e Lobo 3. O PNG é compartilhado. Duplique o token na cena e vincule uma ficha diferente em cada um. Sem login, importe o mesmo pacote para cada token e escolha a ficha.

## Abrir localmente

Com Python 3, rode `npm start` ou `python3 -m http.server 8080 --bind 127.0.0.1` na pasta e acesse http://127.0.0.1:8080. Para gerar o HTML portátil, rode `python3 build.py`. O arquivo Mestre.html reúne os recursos locais. Se o navegador restringir arquivos locais, use o servidor acima. Em hospedagem externa use HTTPS.

## Preparar a sessão

1. Crie ou duplique um monstro. Os atributos calculam os modificadores. Deixe Iniciativa em branco para usar Destreza. Nas salvaguardas informe a base, nos ataques informe o bônus final.
2. Escolha a imagem e ajuste o enquadramento. Em **Enviar ao Owlbear**, baixe o PNG e arraste para a cena. Selecione o token e abra **Ficha do app → Monstros** na extensão Almas Impuras.
3. Sem conta, copie o código ou baixe o JSON. Na extensão escolha **Importar sem conta**. É uma cópia pontual.
4. Para manter vínculo, entre na mesma conta da Ficha no Bestiário e na extensão. Crie uma cópia com nome próprio por token. Na extensão use **Escolher da minha conta**. As cópias também aparecem como NPCs no aplicativo Ficha.
5. Abra novamente **Enviar ao Owlbear** no modelo para acompanhar cada cópia e ajustar PV, PM e PV temporários. O botão de atualização aplica mudanças do modelo à cópia selecionada. A extensão lê a conta periodicamente enquanto aberta. A imagem precisa ser trocada manualmente.

## Dados

O bestiário fica no navegador, por endereço. Baixe um backup antes de mudar de dispositivo, endereço ou navegador. O backup inclui retratos e notas privadas. Restaurar adiciona modelos e mantém os existentes. Excluir um modelo local mantém as cópias na conta. Para remover NPCs da conta use o app Ficha.

O código e o JSON contêm os atributos e a descrição das habilidades, sem foto e sem notas privadas. A extensão consome os modificadores e os totais de rolagem. Ela não exibe automaticamente campos exclusivos do Bestiário, como o texto das habilidades. Informações enviadas ao token podem estar acessíveis aos participantes da sala.

O login requer internet. A sessão é restaurada neste aparelho após reiniciar ou atualizar. Em aparelhos compartilhados, use Minha conta → Sair da conta. Para validar em uma conta real, faça backup da Ficha e use primeiro uma cópia de teste. Confira MUDANCAS.md e AGENTS.md para o histórico técnico.

## Aplicativos e personalização

[Downloads das versões](https://github.com/almasimpurasofc/Almas-Impuras-Mestre/releases). No Windows escolha Setup para instalar ou Portatil para executar diretamente. No Android use apenas Almas-Impuras-Mestre.apk assinado. Os dados locais não migram automaticamente entre site e aplicativos. Faça backup e restaure no destino.

O seletor Tema de mana altera a aparência neste aparelho. Efeitos controla as partículas. A mana primordial da criatura é configurada separadamente.

Na engrenagem de **Ajustes** no canto superior direito, escolha o tema de mana, imagem de fundo, posição, zoom, escurecimento, efeitos e modo leve. As barras de PV e PM e o resumo servem para consulta local. Os valores atuais ficam no modelo. Novas cópias na mesa começam com os máximos. Ajuste cada cópia em Enviar ao Owlbear.

Em **Monstros**, escolha **Baixar bestiário em PDF** para ler e imprimir todas as criaturas. O texto preenche a coluna esquerda e depois a direita antes de mudar de página. Para restaurar mais tarde, use **Backup JSON**, que inclui notas privadas. No Android, procure os arquivos em Documentos → Almas Impuras. Compartilhar é opcional. Os nomes dos instaladores, o repositório e os identificadores internos mantêm Mestre por compatibilidade. Na primeira abertura após a versão 0.5.1, entre uma vez para iniciar a sessão persistente.
