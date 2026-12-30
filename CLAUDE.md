# Alladin Flash Cards (app offline de flashcards)

PWA de flashcards publicada no GitHub Pages: https://alladinanderson.github.io/Anestesiologia/ (branch `main` = publicado; o deploy leva 1 a 2 minutos).
O dono é o Alladin (residente R3 de Anestesiologia). Ele escreve em português; responda em português, em linguagem simples.

## Arquivos
- `index.html`: o app inteiro (HTML, CSS e JS num só arquivo; inclui a biblioteca qrcode-generator, MIT, embutida).
- `sw.js`: service worker (rede primeiro, cópia guardada quando offline).
- `decks/`: baralhos prontos (`index.json` + um `.json` por baralho, com imagens em base64). Pastas: Anestesiologia › AnestReview Cards (ME2/ME3) e SBA Cards (ME2/ME3).
- Dados do usuário ficam no IndexedDB do aparelho (`flashcards`, stores `kv` e `media`).

## Regras ao mudar o app
- A cada publicação, subir juntos `APP_VERSION` (index.html) e `CACHE` (sw.js). Ele confere a versão em Ajustes.
- Nunca alterar letras gregas nem colocar texto em caixa alta (troca β por B e causa erro de estudo).
- Editor: marca-texto amarelo, verde, azul e vermelho claro (versão 21, botões `data-cmd="mark" data-c`).
- Tabelas no editor (versão 22): `padTables` garante uma linha vazia antes e depois de cada tabela (o cursor consegue sair); com o cursor numa célula aparece a barra "Tabela:" (Sair, Mover ⬆⬇, ± Linha, ± Coluna, Apagar). Tab vai para a próxima célula; seta para baixo na última linha sai. Linhas vazias das pontas são tiradas ao salvar.
- Cards repetidos (versão 27): Ajustes gerais › "Procurar e remover repetidos" (todos os baralhos) e Ajustes do baralho › "Remover cards repetidos" (`findDups`/`removeDups`): mesma pergunta+resposta+explicação sem formatação/acentos; fica a cópia com mais estudo. Cards do catálogo removidos vão para `deck.removedKeys` (não voltam ao atualizar; viajam na sincronização).
- Juntar baralhos (versão 26): Ajustes do baralho › "Juntar com outro baralho" (`mergeDecks`) move notas e cards com o progresso para o destino e apaga o de origem; as notas movidas perdem `key`/`src` e viram cards próprios (viajam inteiras na sincronização).
- Importar (versão 25): "Importar" dentro de um baralho também aceita arquivo de baralho .json (`packFromText`) e cria o baralho, igual a Baralhos prontos › "Tenho um arquivo de baralho".
- Estudo: "↶ Voltar ao card anterior" (versão 23, `undoAnswer`, também Ctrl+Z) desfaz a última resposta da sessão (até 50): devolve o card, a fila, a contagem de novos e o caderno de erros; o card devolvido ganha `mod` novo para a sincronização.
- Card: pergunta 22px em negrito; resposta 19px normal. Desde a versão 24, tudo dentro da resposta e da explicação (títulos, listas, tabelas, texto colado) fica em 19px e na mesma fonte; só a pergunta é maior. No topo do card: incidência do ponto (pílula); estrela de favorito no canto superior direito (versão 17).
- Atualizar baralho pronto não pode sobrescrever card editado por ele (`note.edited`). Desde a versão 19, cada card do catálogo guarda `note.src` (hash do texto que veio do catálogo, `txtHash`); se o texto atual for diferente, `installPack` marca `edited` e preserva (pega também edições antigas, de antes da versão 10, que não tinham a marca). Os baralhos do catálogo não mudaram desde a versão 6.
- Testar antes de publicar (ex.: playwright-core + Chrome headless, servindo a pasta com `python3 -m http.server`; `?test` expõe `window.__fc`).

- Arquivo de baralho com `removed` (versão 28): lista de `key` tiradas pelo autor; ao importar de novo, `installPack` apaga esses cards (menos os editados) e guarda em `removedKeys`.

## Incidência (versão 14)
- Tabela `INC` no index.html: % da prova e nº de questões por ponto (dados do Alladin, 21/12/2026). Baralhos e pastas "Ponto N" mostram a incidência e são ordenados do mais cobrado ao menos cobrado.

## Funções trazidas do app do Marcos (versão 15)
- Caderno de erros: "Errei" marca `errIn/errN/errLast` no card (sincroniza nos índices 8-10 do array do card). Estudar o caderno não muda a programação.
- Tela "Incidência de temas": aba ME3 (tabela `INC` + subtemas `INC_SUBS` dos pontos 37-54, prints do Alladin) e aba ME2 (`INC_ME2`, com subtemas, do repo marcosdelmonego-cmd/flashcardsMR2provasba2026).
- Ordem por pasta: "Por incidência" (padrão) ou "Por ponto" (`db.settings.folderSort`). "Adicionar todos desta pasta" em Baralhos prontos.

## Subtema de cada card (versão 18)
- `INC_RULES` no index.html: palavras-chave (texto sem acento, minúsculo) por subtema dos pontos 37-54, na mesma ordem de `INC_SUBS`. `subOfNote(n,p)` escolhe o subtema com mais termos diferentes; guarda o resultado por card até o texto mudar.
- Bolinha na cor da incidência do subtema (`INC_LV`) no card (linha abaixo da pílula do ponto), na lista do baralho (com ordem "Subtemas mais cobrados primeiro") e no caderno de erros. Cobertura em 21/12/2026: 83% dos cards ME3 (sem bolinha = não reconhecido).

## Sincronização (desde a versão 8)
- Gist privado na conta GitHub dele, arquivo `flashcards-sync.json` (+ `media-img-*.jpg` para imagens dos cards próprios).
- Chave: token **classic** com escopo `gist` (fine-grained `github_pat_` não funciona com Gist), guardada em localStorage `fc-sync`.
- Mescla em 3 vias contra a base em IDB `kv/syncBase`. Conflito: maior `mod` (timestamp); empate em progresso = mais revisões; empate em texto/baralho = fica o da nuvem.
- Baralhos prontos viajam só como referência (`sourceId`) e são reinstalados do catálogo; viajam só cards próprios ou editados e o progresso dos cards já estudados.
- Botão "🔄 Salvar e sincronizar" na tela inicial (versão 20, `syncAll`): grava, reinstala só os baralhos prontos com versão nova no catálogo (ou com cards sem `src`, para proteger edições antigas) e chama `syncNow`.
- Ajustes tem: Conectar, QR code para o celular, Sincronizar agora, Desligar, Recuperar textos editados (histórico de revisões do Gist).

## Pendente em 2026-12-21
- Conectar o celular falhou com "chave recusada"; a versão 13 mostra a causa exata (tipo de chave, permissão gist, chave incompleta).
