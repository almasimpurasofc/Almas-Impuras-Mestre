# Almas Impuras · Mestre

Versão 0.1.0 do bestiário para Almas Impuras 2e. O Draco de Cinzas é um exemplo editável criado para demonstração. Os valores são livres. O livro parcial analisado ainda não traz o capítulo de monstros.

## Abrir

Com Python 3, rode `npm start` ou `python3 -m http.server 8080 --bind 127.0.0.1` na pasta e acesse http://127.0.0.1:8080. Para gerar o HTML portátil, rode `python3 build.py`. O arquivo Mestre.html reúne os recursos locais. Se o navegador restringir arquivos locais, use o servidor acima. Em hospedagem externa use HTTPS.

## Preparar a sessão

1. Crie ou duplique um monstro. Os atributos calculam os modificadores. Deixe Iniciativa em branco para usar Destreza. Nas salvaguardas informe a base, nos ataques informe o bônus final.
2. Escolha a imagem e ajuste o enquadramento. Em **Enviar ao Owlbear**, baixe o PNG e arraste para a cena. Selecione o token e abra **Ficha do app** na extensão Almas Impuras.
3. Sem conta, copie o código ou baixe o JSON. Na extensão escolha **Importar sem conta**. É uma cópia pontual.
4. Para manter vínculo, entre na mesma conta da Ficha no Mestre e na extensão. Crie uma cópia com nome próprio por token. Na extensão use **Escolher da minha conta**. As cópias também aparecem como NPCs no aplicativo Ficha.
5. Abra novamente **Enviar ao Owlbear** no modelo para acompanhar cada cópia e ajustar PV, PM e PV temporários. O botão de atualização aplica mudanças do modelo à cópia selecionada. A extensão lê a conta periodicamente enquanto aberta. A imagem precisa ser trocada manualmente.

## Dados

O bestiário fica no navegador, por endereço. Baixe um backup antes de mudar de dispositivo, endereço ou navegador. O backup inclui retratos e notas privadas. Restaurar adiciona modelos e mantém os existentes. Excluir um modelo local mantém as cópias na conta. Para remover NPCs da conta use o app Ficha.

O código e o JSON contêm os atributos e a descrição das habilidades, sem foto e sem notas privadas. A extensão consome os modificadores e os totais de rolagem. Ela não exibe automaticamente campos exclusivos do Mestre, como o texto das habilidades. Informações enviadas ao token podem estar acessíveis aos participantes da sala.

O login requer internet e termina ao recarregar. Para validar em uma conta real, faça backup da Ficha e use primeiro uma cópia de teste. Confira MUDANCAS.md e AGENTS.md para o histórico técnico.
