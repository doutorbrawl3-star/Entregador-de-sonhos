# MISSÃO 02 — Redesign profissional, gameplay e aplicativo instalável
Diretriz do Isaac, 2026-12-07. Esta missão passa a ser a prioridade do loop
contínuo — antes da expansão do Super Prompt (EVOLUCAO-DEFINITIVA.md), que
fica como base futura (seção 6: preparar arquitetura, não implementar sistema
incompleto). Regra da missão: polir o que existe, não empilhar novidade.

## Verificação real feita em 2026-12-07 (antes de planejar)
- Repo publicado NÃO tem PWA: `manifest.json`, `sw.js`, `service-worker.js`,
  `icons/icon-192.png`, `icons/icon-512.png` e `favicon.ico` retornam 404
  na API do GitHub. O jogo hoje NÃO é instalável no Android.
- `index.html` (199 linhas) carrega o Three.js do CDN cdnjs — a primeira
  abertura precisa de internet. Existe `vendor/three-r128.min.js` local, mas
  o `index.html` não o usa. O `standalone-offline.html` embute o motor.
- `js/jogo.js` tem 9391 linhas (o grosso do jogo); `style.css` 239 linhas
  já com a paleta "Noite Acolhedora" em `:root` (ciclo da linguagem visual
  da interface) — o redesign constrói sobre ela, não a substitui.
- HUD tem ~15 chips (noite, tempo, moedas, entregas, combo, bolha,
  corrente, rasante, anel, segredo, nuvem, lua, relâmpago, especial,
  evento, vidas, vento) — o "excesso de informações na tela" é real.
- Controles mobile existem (joystick + ▲/▼ + PÓ + TURBO + ENTREGAR) e
  precisam de auditoria de posição/tamanho/sobreposição, não de reconstrução.

## Fases (ordem de execução do loop)

### Fase A — PWA instalável (seções 7 e 8, obrigatória, primeira) — ✅ CONCLUÍDA 2026-12-07 (implementação direta, Missão 03): manifest + SW + ícones no ar, GitHub main 893d92e, Pages verificado (200). Falta só o teste de instalação no Android do Isaac.
- `manifest.json`: nome "Entregador de Sonhos 3D", curto "Sonhos 3D",
  display standalone, orientação, cores de tema, ícones, start_url e scope
  compatíveis com GitHub Pages (`/Entregador-de-sonhos/`).
- `sw.js`: cache dos arquivos do jogo, abertura offline, estratégia de
  atualização com versionamento (nunca servir versão incompatível), fallback
  sem rede. Pré-requisito: `index.html` passa a usar
  `vendor/three-r128.min.js` em vez do CDN, para o offline ser real.
- Identidade: ícone principal (entregador mágico voando sobre a cidade à
  noite, sonho luminoso, lua e estrelas — legível pequeno, sem texto
  miúdo), 192, 512, maskable, favicon, apple-touch-icon, imagem de
  apresentação e logo da tela inicial. Ícones gerados por código (canvas),
  sem dependência externa.
- Verificação: instalar no Android pelo Chrome, abrir sem barra do
  navegador, fechar e reabrir offline, atualizar versão sem conflito.

### Fase B — Redesign visual (seção 2)
- Logotipo, tipografia (só fontes do sistema — nada externo, regra do
  offline), paleta consolidada no `:root`, botões com hierarquia e resposta
  ao toque, menus/telas (inicial, carregamento, loja, inventário, pausa,
  vitória, derrota, estatísticas) numa só linguagem, animações suaves de
  abrir menu/comprar/recompensa/objetivo.
- HUD: agrupar e esconder chips fora de contexto (só mostrar o que vale
  naquela noite/momento) — menos informação, mesma informação útil.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do HUD enxugado, categoria E): duas
  fileiras com prioridade (principal com o vital + foto/pausa sempre ao
  alcance; contextual com os chips do momento, quebrando de linha),
  contadores de progresso só depois da 1ª coleta e fade de entrada dos
  chips — GitHub main 3a29bac; hospedada com harness novo 68/68.
- Logotipo: ✅ CONCLUÍDO 2026-12-07 (ciclo do logotipo, categoria A):
  marca combinada — emblema em SVG inline (céu índigo, lua dourada,
  cidade com janelas âmbar, entregador voando com o sonho luminoso) +
  nome em texto real com o gradiente dourado; flutuação suave e halo
  pulsante, movimento reduzido respeitado, 64px em paisagem baixa —
  GitHub main 42a9c1c; hospedada com harness novo 36/36.
- Relógio fundido na barra de tempo: ✅ CONCLUÍDO 2026-12-07 (ciclo
  do relógio, categoria E): o "2:00" saiu da linha principal e mora
  dentro da barra de tempo (18px, texto centrado sobre o preenchimento,
  números tabulares); na hospedada a barra foi criada do zero (não
  existia) e o perigo (≤20s) vive nela — GitHub main 2605887; hospedada
  com harness novo 31/31. De quebra, a auditoria confirmou que a
  tipografia de sistema já está atendida nos arquivos (nenhuma fonte
  externa; --fonte-corpo é system-ui).
- Animações de menu: ✅ CONCLUÍDO 2026-12-07 (ciclo dos menus com vida, categoria E): a tela em si virou fade puro e os filhos entram em cascata (fade + subida de 12px, 0,3s, passo de 40ms, teto no 8º filho) — GitHub main c79936a; hospedada com harness novo 27/27.
- Hierarquia dos botões: ✅ CONCLUÍDO 2026-12-07 (mesmo ciclo): todo botão do jogo tem resposta ao toque — PÓ, TURBO, cfg e foto/pausa ganharam :active (o resto já tinha) e foco visível dourado no teclado; de quebra, o movimento reduzido passou a cobrir telas, filhos, chips e dica (o comentário do chip-entra prometia, mas não existia regra).
- Telas numa só linguagem: ✅ CONCLUÍDO 2026-12-07 (ciclo das telas numa só linguagem, categoria E): a auditoria achou 2 divergências nos arquivos — a pausa era a única tela com cartão interno (.painel) e título h2, e o erro era a única sem botão de ação. Agora a pausa é h1 com filete + subtítulo .sub + 3 botões direto na tela (com cascata) e o erro termina com RECARREGAR (ligado no script inline); a regra .painel morta saiu do CSS — GitHub main 46c761c; hospedada sem edição (as 11 telas já estavam unificadas), com harness novo 17/17 travando o contrato.
- ✅ FASE B COMPLETA em 2026-12-07 (HUD, logotipo, relógio, menus com vida, telas numa só linguagem + tipografia de sistema já atendida). O loop passa à Fase C (jogabilidade).

### Fase C — Jogabilidade (seção 3)
- Voo: refinamento contínuo (resposta, aceleração/desaceleração, curvas,
  subida/descida, câmera, sensação de velocidade) — nunca reconstrução.
- Entregas: identificação das casas, clareza do objetivo, feedback visual
  e sonoro de conquista por entrega.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do ENTREGAR legível, categoria C/E):
  a dica e o botão ENTREGAR acendiam perto de qualquer casa com pedido
  pendente, mesmo sem o sonho na mochila — agora, sem o sonho, a dica
  nomeia o sonho que falta e manda voltar à Agência e o botão fica
  apagado; com o sonho, tudo como era; o toque continua mostrando a
  mensagem de sempre. GitHub main 85279f8; hospedada com harness novo
  39/39. Nenhuma regra mudou.
- Perseguição: personalidades já existem — auditar justiça (sem perseguição
  injusta) e sensação de perigo. Não endurecer artificialmente.
  ✅ AUDITADO 2026-12-07 (no ciclo do ENTREGAR legível): a caçada é
  justa — nascimentos longe da Agência (~68u), festa com Comedores
  congelados, aviso do Pirilampo a 26u antes do gatilho de 20u, rugido
  + música + olhos telegrafando a caçada, cruzeiro 13,5 > perseguição
  10,6, invulnerabilidade de 2,5s após o roubo. Ponto macio: Lua
  Vermelha (13,78 contra 13,5 na Asa Nv.1), mas é o evento de risco
  anunciado e o turbo escapa — sem mudança.

### Fase D — Controles mobile (seção 4)
- Auditoria completa: joystick confortável, botões com tamanho/espaçamento,
  feedback ao pressionar, nada cobrindo nada, adaptação a telas diferentes
  (retrato e paisagem). Comandos de PC preservados.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do Multi-toque do joystick, categoria B —
  o primeiro item da Fase D): a auditoria achou o defeito principal — o
  fim do joystick era global e soltar o TURBO/PÓ com o 2º polegar zerava
  a direção (o touchmove filtrava pelo id, o touchend não; o touchcancel
  nem era ouvido). Agora o fim só vale para o dedo piloto, o 2º dedo não
  rouba o joystick e o touchcancel solta — GitHub main 8c10147; hospedada
  com harness novo 30/30 em 3/3. A auditoria confirmou zona morta, knob,
  alvos ≥44px e safe-area — e mediu o próximo item: em paisagem baixa a
  coluna de botões cobre o minimapa (▲ e, em telas de ~360px, o TURBO);
  retrato limpo.
- ✅ CONCLUÍDO 2026-12-07 (ciclo da Coluna em grade na paisagem,
  categoria B/E — o segundo item da Fase D): em paisagem baixa a coluna
  vira grade 2×3 (▲▼ à esquerda, PÓ/TURBO/ENTREGAR à direita, ENTREGAR
  76px embaixo à direita) e o mapa encolhe para 80px — GitHub main
  f85e2ca; hospedada só com o nível extra (max-height:360px), sem
  reestruturar. ✅ CONCLUÍDO 2026-12-07 (ciclo do ENTREGAR e PÓ no
  toque, categoria B — o terceiro item): os dois botões de ação agora
  respondem no `pointerdown`, não no `click` da soltura, com guarda de
  500ms — GitHub main 7dd3f98; hospedada com harness novo 31/31.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do Joystick flutuante, categoria B —
  o quarto item): a base aparece onde o polegar pousa na metade esquerda
  e o primeiro contato lê zero — GitHub main 576fc74; hospedada com
  harness novo 40/40 + verificação própria de clamp.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do ▲ e ▼ juntos na coluna, no retrato,
  categoria B — o quinto e ÚLTIMO item da Fase D): a ordem da coluna no
  retrato passou de ▲, PÓ, TURBO, ENTREGAR, ▼ para PÓ, TURBO, ▲, ▼,
  ENTREGAR — a viagem do polegar entre ▲ e ▼ cai de ~266px para 55px;
  só a ordem no DOM mudou — GitHub main 2987fa7; hospedada sem edição
  (o par já estava junto em .rowBtns, 72px no retrato) com harness novo
  22/22 travando o contrato.
- ✅ FASE D COMPLETA em 2026-12-07 (multi-toque, grade na paisagem,
  pointerdown, joystick flutuante, ▲▼ juntos). O loop passa à Fase E
  (progressão — auditoria, nenhuma moeda nova).

### Fase E — Progressão (seção 5)
- Auditoria de preços, recompensas, ritmo e repetitividade com os sistemas
  que existem (estrelas, fragmentos, anéis, correntes, loja, combos,
  estatísticas). NENHUMA moeda ou colecionável novo. Se algo atrapalhar,
  propor a melhoria antes de remover.
- ✅ 1º ciclo 2026-12-07 (🔥 Combo paga ⭐): o combo não pagava nada nos
  arquivos; unificado à fórmula da hospedada (+2 por nível, teto +6, na
  base) — GitHub main a867d91, correção do dourado 62d0b33.
- ✅ 2º ciclo 2026-12-07 (🔥 Combo mostra o valor real): popup e resumo
  mostravam o bônus bruto; agora mostram o valor real multiplicado
  (Nv.3 em lua cheia +3, lapidado Nv.3 +6) — GitHub main 11a3d4d;
  hospedada com o mesmo desenho; auditoria confirmou fórmulas, preços
  e inventário de áudio idênticos nas duas versões.
- ✅ 3º ciclo 2026-12-07 (🔧 Lapidar mais barato): lapidar custava 20 ⭐ e
  quase sempre perdia ⭐; agora custa 10 ⭐ e nunca perde (2ª metade Nv.1
  empata) — GitHub main 94bb3f5; hospedada com harness novo 21/21.
- ✅ 4º ciclo 2026-12-07 (🎯 Desafio Diário por dificuldade): 25 ⭐ fixos
  qualquer que fosse a dificuldade, e o sorteio podia sortear 'po-2' sem
  usos de Pó; agora o jogador escolhe Fácil 15 / Normal 25 / Difícil 40 ⭐
  no cartão do menu, com pools por data + nível e filtro de Pó — GitHub
  main 853541d; hospedada com harness novo 48/48.
- ✅ 5º ciclo 2026-12-07 (🛒 "Próxima compra" na loja): a loja mostrava
  preços e saldo, mas não o próximo objetivo; agora o banner nomeia a
  compra mais barata que falta e o card dela ganha borda dourada e a tag
  "⭐ PRÓXIMA" (com tudo comprado, "🎉 Tudo comprado") — GitHub main
  ac34ae5; hospedada com harness novo 55/55.
- ✅ FASE E COMPLETA em 2026-12-07 (combo paga, combo valor real, lapidar,
  desafio por dificuldade, próxima compra). O loop passa à Fase F
  (abertura, desempenho e testes reais).

### Fase F — Abertura, desempenho e testes reais (seções 9, 10, 11)
- Abertura: logo + animação curta + carregamento REAL (amarrado ao
  carregamento dos recursos, não animação falsa).
- Desempenho: FPS, memória, geometria, sombras, partículas, bateria;
  opções de qualidade gráfica se necessário.
- Testes reais (seção 11): menu, novo jogo, continuar, controles, câmera,
  voo, entregas, loja, inventário, save, configurações, modo foto, pausa,
  troca de telas, instalação PWA, ícones, atualização, recarregar após
  reiniciar, console sem erros. Nada declarado como testado sem ter sido.

- ✅ 1º ciclo 2026-12-07 (🌙 Tela de carregamento real): boot fatiado em 10 passos com barra real — GitHub main 097e454; hospedada com harness novo 35/35.
- ✅ 2º ciclo 2026-12-07 (📖 Menu acima da dobra): o JOGAR nascia a ~3242px no mobile e ~2249px no desktop — o manual agora mora na tela própria COMO JOGAR e o JOGAR nasce a ~304px no mobile e ~280px no desktop (arquivos) e a 430px/428px ao vivo na hospedada — GitHub main 5fabb98; hospedada com harness novo 55/55. A Fase F continua (desempenho e testes reais).
- ✅ 3º ciclo 2026-12-07 (📊 Medidor de FPS com qualidade automática): o jogo agora mede o FPS em janelas de 1s e ajusta sozinho em 4 níveis (pixelRatio 2/1,5/1,25/1; sombras até N1) — 2 janelas < 26 FPS para descer, 8 > 50 para subir, aquecimento de 3s, nível só da sessão; Configurações ganhou "Qualidade automática" e "Mostrar FPS" (chip "NN FPS · Qn" no HUD) e o botão "Sombras 3D" mostra o estado efetivo — GitHub main fba2c1e; hospedada com harness novo 45/45 e censo Noite 4 = 870 meshes. Falta o veredito do Isaac com o chip ligado no celular dele. A Fase F continua (testes reais).
- ✅ 4º ciclo 2026-12-07 (🎛️ Configurações e HUD dizem a verdade): o primeiro teste real do jogo rodando num navegador (Pages, desktop 1920×1000) achou 3 defeitos de honestidade — chip de FPS que não voltava após reload, botão de sombras que parecia morto em N2/N3 e resumo da derrota mentindo com 0 entregas — corrigidos nas duas versões: chip sincronizado a cada janela, rótulo de 3 estados (LIGADAS/PAUSADAS/DESLIGADAS) e "da noite" com 0 entregas — GitHub main 9309ee3; hospedada com harness novo 28/28. O FPS ao vivo na VM (20–23) não vale como dado de aparelho real; console e mobile 390×844 seguem sem verificação. A Fase F continua (testes reais).
- ✅ 5º ciclo 2026-12-07 (🧳 Guia da mochila vazia): o jogador de primeira viagem voava até as casas sem carregar sonhos — agora a guia dourada pulsante, a seta e o anel no minimapa apontam a Agência com a mochila vazia — GitHub main d56e195; hospedada com harness novo 47/47.
- ✅ 6º ciclo 2026-12-08 (🔔 Confirmar antes de sair da noite): MENU e REINICIAR na pausa abandonavam a noite num toque só — agora o 1º toque arma o botão e o subtítulo diz o custo exato — GitHub main f654735; hospedada com harness novo 42/42.
- ✅ 7º ciclo 2026-12-08 (🪟 Tutorial de entrega): o tutorial prometia a entrega a 20u quando ela só vale a 7u — agora o passo 3 só avança no raio de entrega e o ENTREGAR avisa "Chegue mais perto" a até 20u — GitHub main c3fdd94; hospedada com harness novo 29/29.
- ✅ 8º ciclo 2026-12-08 (🎥 Câmera respeita a Agência): o letreiro "AGÊNCIA DOS SONHOS" nascia cortado nas bordas — agora a câmera sobe 6u e recua 6u perto da Agência — GitHub main f3fd8ef; hospedada com harness novo 23/23.
- ✅ 9º ciclo 2026-12-08 (📏 Barra do turbo fora do minimapa): a ponta direita da barra do turbo (com o ⚡) sumia atrás do minimapa quando um chip do contexto aparecia — agora a barra reserva a faixa do mapa (margin-right 152/124/100/84px por breakpoint) e termina 8px antes do círculo — GitHub main a1ab866; hospedada sem edição (a barrinha já vive na coluna de botões) com harness novo 21/21. A Fase F continua (testes reais: console e mobile 390×844 seguem sem verificação).

## Entrega final (seção 12)
Arquivos atualizados + manifest + SW + ícones + logo + capa + código
revisado + instruções de publicação no GitHub Pages + instruções de
instalação no Android. O que não puder ser concluído é explicado com
franqueza — nada inventado, nenhum botão sem função, nenhum recurso
removido sem justificativa.

## Relação com o Super Prompt
- O dia (EVOLUCAO-DEFINITIVA Fase 1) NÃO é implementado aqui: só se
  prepara a arquitetura (seção 6) para ele não nascer torto.
- Depois da Missão 02, o loop volta ao plano de evolução — com um produto
  profissional por baixo.
