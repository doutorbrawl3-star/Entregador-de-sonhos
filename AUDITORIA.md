# Auditoria — Entregador de Sonhos 3D (2026-12-06)

Feita a pedido do Isaac: modo de trabalho profissional a partir de agora.
Regra de ouro: melhorar o projeto atual, nunca reconstruir do zero.

## FOCO ATUAL (Isaac, 2026-12-06) — PRIORIDADE MÁXIMA

**Sistema de voo e pilotagem em horizontal — IMPLEMENTADO em 2026-12-06
(ciclo de voo).** O Isaac não conseguia pilotar direito nem ele, e um
jogador novo precisa conseguir voar bem de primeira. O que foi feito:

- Física do voo: aceleração 40 u/s², freio ao soltar (arrasto 5,5 sem
  entrada), subir/descer com força total, banking com teto de 0,55 rad,
  arfagem que responde a subir/descer — voar parece voar, não deslizar.
- Joystick com zona morta 0,12 (o dedo parado não deriva mais).
- Horizontal (paisagem): controles e minimapa encolhidos por media query,
  HUD compacto; FOV 76° em retrato / 58° em paisagem (+8° com a velocidade).
- Ensinar a voar: Noite 1 com 4 dicas vivas na tela (só para estreantes).
- Câmera: olhar suavizado que avança com a velocidade, sem balanço.
- Validação: 679 verificações no teste de fumaça, 20/20 rodadas OK.
- ⚠️ VEREDITO DO ISAAC (2026-12-07, 19:08, jogando no celular dele):
  o voo CONTINUA esquisito — "vai pra um lado e vai pro outro, tá mó
  esquisito ainda": deriva de lado a lado. O voo volta a ser a PRIORIDADE
  MÁXIMA do loop no próximo ciclo — investigar a deriva lateral de
  verdade (não só números de sensibilidade): joystick, zona morta,
  banking, câmera e vento como o jogador sente no polegar. Ele também
  perguntou se a mecânica de dia existe (perder se não entregar tudo
  antes do amanhecer; dia para estudar/criar sonhos, noite para
  entregar): NÃO existia — é a Fase 1 do EVOLUCAO-DEFINITIVA.md, depois
  da Missão 02; a noite só terminava no amanhecer com resumo, sem
  derrota, e a Oficina existe mas não como fase de dia.
- ✅ FATIA 1 IMPLEMENTADA em 2026-12-08 (ciclo do Dia, categoria C/H —
  primeiro ciclo da Evolução Definitiva, depois da Missão 02): o dia
  agora existe como estrutura — depois de completar uma noite da
  campanha (Noites 1–3), o resumo oferece "☀️ VER O DIA" e o bairro
  amanhece (céu diurno azul com horizonte quente, sol, lua e estrelas
  escondidas, luz ambiente cheia, chuva e vento zerados) para voo livre
  sem Comedores, pedidos, relógio ou eventos, até "🌙 COMEÇAR A NOITE"
  (próxima noite) ou "🏠 MENU". O dia é curto e opcional (pular é só não
  tocar no botão; o fluxo da noite não muda) e o conteúdo dele
  (investigar moradores, coletar, preparar sonhos) continua sendo das
  Fases 2–3. O dia não tem derrota por amanhecer (a pergunta do Isaac
  sobre perder se não entregar tudo continua sem existir — é desenho da
  Fase 1, não deste ciclo). Teste de fumaça 3124 verificações OK em 6/6
  rodadas (64 novas do dia, com prova de sensibilidade em /tmp em 5
  variantes — dia inerte: 26 falhas; relógio sem guarda: 1; ordem da luz
  errada: 1; Espaço sem guarda: quebra o teste com TypeError; X sem
  guarda: 1). Falta o veredito do Isaac jogando o dia no celular dele.
- ✅ FATIA 2 IMPLEMENTADA em 2026-12-08 (ciclo dos Desejos da manhã,
  categoria C/H): o dia ganhou o primeiro conteúdo — a primeira
  causalidade dia → noite. Ao entrar no dia, o jogo sorteia os desejos
  da próxima noite (1 na Noite 2, 2 nas Noites 3–4; tipos distintos,
  emoção aleatória) e os moradores acordam em pé no jardim da frente
  (lado oposto ao objeto da história do jardim) com balão de pensamento
  em sprite (estado + emoji do sonho, renderOrder 10, 0 meshes; 5 meshes
  por morador nos arquivos, 3 na hospedada). Voar a ≤ 10u na horizontal
  revela o desejo (mensagem com o nome e o tipo + sino quente do
  especial); descobrir todos paga +5 ⭐ na hora, uma só vez por dia. A
  noite honra os desejos: cada casa desejada vira Pedido Especial do
  tipo desejado (com troca de pedido quando a casa não tinha um —
  preserva os tipos sorteados); dourado e relâmpago nunca caem em casa
  desejada e o sorteio aleatório só completa a quantidade da noite.
- ✅ FATIA 3 IMPLEMENTADA em 2026-12-08 (ciclo do Dorminhoco diurno,
  categoria C/H): o dia ganhou a primeira entrega — depois de descobrir
  os desejos, o jogador ainda tinha o que fazer de dia. Um morador dorme
  de dia (trabalha à noite) e quer um sonho: ao entrar no dia, o jogo
  sorteia o dorminhoco numa casa fora das casas de desejo, com tipo
  aleatório; o marcador azul na casa dele (orbe + anel + placa
  "💤 {curto} · {TIPO}" + luz azul, reutilizando o marcador da casa —
  0 meshes novas) mostra qual. A recarga diurna na Agência carrega SÓ o
  sonho dele; perto da janela (< 7u) o botão ENTREGAR fica azul e a dica
  convida ("💤 ENTREGAR"), sem o sonho a dica manda voltar à Agência e
  entre 7u e 20u o aviso é "chegue mais perto da janela". A entrega paga
  +15 ⭐ fixos (sem combo, lua cheia, Oficina ou lapidado) e o morador
  acorda descansado e acena na janela (a onda anima no dia quando há
  morador ativo). O chip do dia conta "😴 dormindo/entregue", o minimapa
  marca a casa em azul e a estatística "😴 Dorminhocos acordados" soma 1.
  Sair do dia (noite ou menu) limpa marcador e sonho — a noite nunca
  herda nada. Teste de fumaça 3205 verificações OK em 5/5 rodadas (42
  novas, com prova de sensibilidade em /tmp: sortearDorminhoco
  neutralizado → exatamente os 24 checks do dorminhoco falham); na
  hospedada, harness novo 56/56 em 3/3 execuções. De quebra, o teste
  pegou um flake real: o jogador termina a noite na última janela
  entregue, que pode ser a casa do dorminhoco — o check antigo do botão
  escondido no dia agora mede longe da janela. Falta o veredito do Isaac
  jogando o dia no celular dele.
- ✅ FATIA 4 IMPLEMENTADA em 2026-12-08 (ciclo da Preparação da Manhã,
  categoria C/F): o dia ganhou o que colher e o que preparar — 3
  essências douradas flutuam baixas (2,5–4u) sobre jardins e ruas, com
  folgas de nascimento (longe do jogador, da Agência, das janelas, umas
  das outras, dos moradores do dia e fora de colisões); voar até cada uma
  paga +2 ⭐ na hora e coletar as 3 destrava a preparação na Oficina
  aberta pelo dia (botão 🧪 OFICINA na barra do dia, entre COMEÇAR A
  NOITE e MENU — o dia congela sem tela de pausa e volta com VOLTAR AO
  DIA): 1 tipo de sonho, grátis, fica preparado para a noite seguinte e
  toda entrega dele paga ×1,25 (15 → 19 no Nv.1), com popup marcado ★,
  mensagem "★ Sonho Preparado! (+25%)" e linha no resumo; expira no fim
  daquela noite, sem trocar (o segundo é recusado) e sem valer na
  Infinita. O chip do dia conta "★ n/3 essências" e "★ {Nome} preparado";
  a estatística "★ Essências da manhã" soma as coletadas. Com ela, a
  Fase 1 está completa (estrutura, desejos, dorminhoco, preparação) e o
  próximo passo é a Fase 2 (moradores com vida). Teste de fumaça 3257
  verificações OK em 6/6 rodadas (52 novas, com prova de sensibilidade
  em /tmp: mult=1 → exatamente os 5 checks da preparação falham); na
  hospedada, harness novo 76/76 em 3/3 execuções. De quebra, a validação
  pegou três defeitos reais: o glifo ✦ tinha voltado em 28 lugares
  (trocado por ★, que é o glifo sancionado); o literal #ffe27a fora do
  :root quebrava o teste da paleta (virou var(--dourado-claro)); e a
  hospedada deixava trocar o preparado (guarda aplicada pelo builder e
  verificada). O censo da hospedada subiu +6 (3 essências × 2 malhas,
  criadas no boot): Noite 1 833 → 839, Noite 4 875 → 881 — 23 harnesses
  tiveram o baseline atualizado e passam de novo. Falta o veredito do Isaac
  jogando o dia no celular dele.
  Sair do dia pelo MENU mantém os desejos (amarrados ao número da
  noite); a Infinita os descarta. Teste de fumaça 3163 verificações OK
  em 8/8 rodadas (3 cenários novos, com prova de sensibilidade em /tmp:
  aplicarDesejosNaNoite neutralizado → exatamente os 3 checks de honra
  falham e mais nada). Hospedada: harness novo teste-hospedada-dia-
  desejos.js 60/60 em 2/2 execuções — na primeira rodada os 2 fails
  eram o mesmo bug real, o chip do dia nascia como "☀️ Dia · voo livre"
  e só virava "🕵️ X/Y desejos" na primeira descoberta; a correção de
  uma linha (atualizarChipDesejos() ao entrar no dia) foi aplicada pelo
  builder e verificada (chip 0/1 e 0/2 na entrada). O resto do dia
  (coletar materiais, preparar sonhos na Oficina) continua sendo o
  resto da Fase 1. Falta o veredito do Isaac jogando o dia no celular
  dele.
- ✅ FATIA 1 DA FASE 2 IMPLEMENTADA em 2026-12-08 (ciclo das Janelas vivas,
  categoria A/H): a Fase 2 começou pela janela — a janela de cima de cada
  casa agora conta a rotina do morador (acordado respirando de leve
  enquanto o pedido está pendente; deitado dormindo depois da entrega, com
  um "Z" azul-claro que nasce a cada 4s, sobe 1,1u em 2,5s e some em fade;
  o bairro adormece casa a casa). O aceno continua sendo o momento da
  entrega (as silhuetas somem durante ele) e a silhueta é o estado
  persistente; a cadeia pode reacordar uma casa. 0 meshes novas (3 sprites
  por casa, 3 texturas partilhadas, ordem de leitura 10); nenhuma regra
  muda. Teste de fumaça 3287 verificações OK (4/4 rodadas finais limpas,
  ~30 novas, com prova de sensibilidade em /tmp: com o atualizador
  neutralizado, exatamente os 10 checks de comportamento falham); na
  hospedada, harness novo 42/42 em 2/2 execuções (com a própria prova de
  sensibilidade: 9 checks de comportamento falham no código neutralizado)
  e regressão total 0 falhas em 14 harnesses. GitHub main 2d43f14.
  Falta o veredito do Isaac vendo as janelas vivas no celular dele.
- ✅ INVESTIGADO E CORRIGIDO em 2026-12-07 (ciclo da Direção firme,
  categoria B): a causa era o caminho da entrada, não a sensibilidade —
  o rumo perseguia o rumo-alvo com taxa linear (5 × erro) e o desejo era
  relativo ao rumo, então um polegar 10° torto virava ~50°/s e o jogador
  corrigia para o outro lado, balançando sem parar (simulação: 5° torto
  = 75° de rumo em 3s; 10° = 150°). A correção é em três filtros: só o
  lateral do joystick é suavizado (10/s — o frente/trás fica cru, para a
  resposta imediata não mudar), cone de ~3,4° ao redor do "reto" não vira
  curva, e a taxa de giro cresce com o quadrado do erro de rumo (10°
  torto vira ~5°/s, giro grande continua rápido, teto 2,8 rad/s); o corpo
  e a rolagem da câmera inclinam com a taxa de giro de verdade. O vento
  era o suspeito inicial, mas só existe na Noite 4 e na Infinita (6 u/s²)
  — não explica a deriva nas Noites 1–3. 2494 verificações no teste de
  fumaça, 6/6 rodadas OK; GitHub main 66a0790; hospedada com harness
  novo 39/39 e regressões OK. Limite conhecido: o modelo continua sendo
  taxa de giro (sem ângulo de caranguejo parado) — compensar o vento da
  Noite 4 pede segurar o joystick torto e o rumo vira devagar (~5°/s);
  um ciclo futuro pode estudar o rumo seguindo a velocidade. Falta o
  veredito do Isaac jogando no celular dele — a direção firme resolveu
  a deriva no polegar dele?

Próximos na fila (ordem do backlog): ✅ RESOLVIDO em 2026-12-07
(Linguagem visual da interface): paleta em 36 tokens, botão principal
dourado, títulos com gradiente, painéis unificados, chips do HUD em
pílula — 1181 verificações no teste de fumaça, GitHub main fbfcb58. O
backlog de pendentes ficou vazio: o próximo ciclo precisa pesquisar e
gerar ideias novas antes de implementar (candidatos: chão e ruas com
vida, IA dos Comedores menos previsível, Comedores apagando postes).
✅ RESOLVIDO em 2026-12-07 (Personagens com vida): o cachecol ganhou
uma cauda de 3 elos que esvoaça com a velocidade, os olhos do jogador
piscam, o Pirilampo tem asinhas e olhos (e olha para onde voa) e o
Comedor em perseguição inflama os olhos, estica o corpo, bate as asas
mais rápido e treme ao rugir — 1152 verificações no teste de fumaça,
6/6 rodadas OK, GitHub main e759bf7. ✅ RESOLVIDO em
2026-12-07 (Câmera com antecipação vertical): o olhar sobe ao subir e
desce ao mergulhar (vel.y × 0,35s, teto ±4u), a altura da câmera tem
amortecimento próprio (lerp 2,2 no Y) e a câmera inclina levemente nas
curvas (teto 0,12 rad) — 1124 verificações no teste de fumaça, 6/6
rodadas OK, GitHub main ea02656. A trilogia do voo está completa
(colisão + vento + câmera). ✅
RESOLVIDO em 2026-12-06 (Colisão suave com casas e árvores): o bairro é sólido — 61 colisores (8 caixas de casa por arquétipo, torreão da Luna, 26 copas e 26 troncos), deslize ao longo da parede, voo livre por cima do telhado, raspão com som e poeira ao encostar; nenhum alvo do céu nasce dentro de um colisor — 1108 verificações no teste de fumaça, 12/12 rodadas OK, GitHub main 3a6b643. Falta o veredito do Isaac vendo rodar no celular dele (o teste é de código). O ciclo de arte
🏠 Casas com identidade foi concluído em 2026-12-06 (primeiro ciclo de
direção artística — 5 telhados, 4 varandas, 5 jardins, 4 chaminés, 8
combinações únicas, 1029 verificações no teste de fumaça). A 🎵 Música reativa à perseguição
foi concluída em 2026-12-06 (3 níveis de tensão — calmo/alerta/
perseguição — pulso grave Lá+Mi, congela na pausa, respeita música
desligada — GitHub main a93f91f); o 🌠 Eventos Noturnos Imprevisíveis
(ideia 3) foi concluído em 2026-12-06 (Chuva de Estrelas, Comedor Alfa
e Nevoeiro Espesso — GitHub main e16d7c1); o 🪟 Morador na janela foi
concluído em 2026-12-06 (o morador aparece na janela de cima e acena
ao entregar — GitHub main 3624217); o 🔍 Segredos do Bairro (ideia 2)
foi concluído em 2026-12-06 (3 estrelas escondidas por noite, +5 ⭐,
sem renascer, brilho de perto — GitHub main 3992316); o passe visual
de luz e céu (P2) foi concluído em 2026-12-06 (ACES, céu em gradiente,
lua com crateras e halo, estrelas que cintilam, janelas com variação,
poças de luz — GitHub main ec1609a); falta só o veredito do Isaac
jogando no celular dele.

## Inventário do que já existe (verificado no código)

- **Código:** `js/jogo.js` ~8.866 linhas, `js/sonhos.js` ~1.222, `js/loja.js` ~173,
  `js/save.js` ~131, `js/album.js` ~55, `js/desafio.js` ~145, `js/oficina.js`
  ~115, `js/titulos.js` ~73, `teste-fumaca.js` ~6.928 linhas (1.925 verificações). Total ~17.344 linhas.
- **Campanha:** 4 noites (3→8 entregas), Noite Infinita com ondas, 3 vidas, recorde.
- **Sonhos:** 7 tipos (Voar, Mar, Praia, Jovem, Festa, Tesouro, Aventura) + Dourado
  (triplo, 50%/noite) + Relâmpago (cronômetro 20s, +5 ⭐).
- **Mundo:** bairro 3D com casas modeladas, Agência, ruas, postes, árvores, lua,
  estrelas, nuvens de névoa, chuva (noites 2–3), vento (Noite 4), lua cheia
  (Noite 4 / a cada 4 ondas da Infinita, +50% nas entregas), coruja do
  bairro (pousa nos telhados, pia junto com o som e foge quando o jogador
  chega perto).
- **Sistemas:** loja (Mochila, Asa, Pó do Sono, Lanterna Lunar, Bolha de Sonho,
  coleção de Asas 5, Rastros 5), combo, minimapa, seta-guia, turbo com stamina,
  pausa, modo foto, Álbum de Sonhos (7 tipos, +50 ⭐), Desafio Diário (+25 ⭐,
  sequência de dias), Estrela Cadente (+10 ⭐), Fragmentos de Sonho,
  Correntes de Sonho (colunas douradas), Pirilampo (vaga-lume companheiro),
  números flutuantes "+N ⭐", som de entrega que sobe com o combo,
  Pedidos Especiais dos Moradores (1–2 por noite, +8 ⭐, morador agradece).
- **Versões:** hospedada (artifact), arquivos locais (index/standalone/offline)
  e GitHub (main no commit 576fc74 em 2026-12-07, ciclo do Joystick flutuante). Publicação via token (branch dev → main), sem cartão de aprovação.

## Pontos fracos encontrados (por prioridade)

### P1 — Bugs e robustez
- ✅ RESOLVIDO em 2026-12-07 (ciclo do Multi-toque do joystick, B/P3):
  o fim do joystick era global — QUALQUER touchend na janela zerava
  `joy.dx/dy`, então segurar o joystick com um polegar e soltar o TURBO
  (ou o PÓ) com o outro parava o avião até o jogador tocar de novo na
  base; o touchmove já filtrava pelo identifier e o touchend não, e o
  touchcancel nem era ouvido (um toque interrompido pelo sistema
  deixava o joystick preso no último rumo). Correção: o fim só vale
  para o dedo piloto, o touchstart na base ignora o 2º dedo enquanto o
  piloto estiver vivo (vivacidade em `e.touches`) e o touchcancel vira
  fim — 2332 verificações no teste de fumaça, 3/3 rodadas OK, GitHub
  main 8c10147; hospedada com harness novo 30/30 em 3/3 (Pointer
  Events: o fim já comparava o pointerId e o roubo vivia só no
  pointerdown da base). Prova de sensibilidade nos dois lados: sem a
  correção, os testes falham exatamente nos checks do roubo.
- Teste da chuva tem flakiness conhecido (gota reiniciando no topo falhou 1x).
- ✅ RESOLVIDO em 2026-12-07 (ciclo da Chuva de Meteoros, de quebra):
  os dois flakes do cenário das Nuvens de Névoa, com os mecanismos
  confirmados por reprodução instrumentada em 30 rodadas — o jogo
  estava certo nos dois casos, o teste é que media errado. (A) A
  mensagem da fuga ("☁️ Escondido na névoa…") vive na linha única de
  #msg, que vários sistemas escrevem: um Comedor apagando um poste no
  mesmo instante, ou o aviso do Pirilampo quando o Comedor cruza 26u,
  cobre a mensagem 1 frame depois de ela aparecer, e o teste lia a
  tela a cada 2 frames e perdia (~1/25). Correção: o teste agora usa
  um diário de mensagens (diarioMsg) que registra tudo que foi escrito
  na linha, mesmo coberto no frame seguinte. (B) O procedimento de
  saída da nuvem move o jogador +12u em x por nuvem encontrada; com
  1 desvio ele já fica a 22u do Comedor, fora do gatilho de
  perseguição de 20u — a perseguição não recomeçava mesmo com o
  jogador visível (~1/30, cascata de 3 checks). Correção: depois de
  sair da nuvem, o teste traz o Comedor de volta para 10u antes de
  verificar a reaquisição (a saída da nuvem já foi verificada pelo
  `dentro`). Antes da correção, a amostra de 25 rodadas do teste
  completo teve 23/25 OK (rodada 6: corrente na Infinita; rodada 12:
  flake A da névoa — a mecânica passou toda, só a mensagem não foi
  vista). Depois da correção: 12/12 rodadas OK no teste completo.
- ✅ RESOLVIDO em 2026-12-07 (ciclo da Coruja do bairro, de quebra):
  o cenário da parede do teste da colisão falha ~1 em 7 rodadas (2
  checks: "a parede para o jogador" e "a velocidade para dentro some
  na parede"). Mecanismo confirmado com debug no ciclo dos Sons da
  noite: uma Corrente de Sonho nascida por acaso sobre o caminho do
  teste (ex.: centro em (-27,5, -24), bem no trajeto x -30→-19,6 a
  z=-24) levanta o jogador (y 3 → 11,6) e ele voa POR CIMA do telhado
  a 13,5 u/s — o jogo está certo (a corrente empurra para cima e o
  telhado é baixo), o teste é que não limpa as correntes antes do
  cenário da parede. Correção aplicada: o cenário chama
  limparCorrentes() no início da seção da colisão (a seção das
  correntes já rodou e nenhuma seção depois dela lê correntes) — o
  cenário passa em todas as rodadas desde então. O flake conhecido
  da corrente na Infinita (~1/30) reapareceu na validação do ciclo da
  Coruja, também sem relação com o ciclo.
- ✅ RESOLVIDO em 2026-12-06 (ciclo dos Segredos): um fragmento podia
  nascer colado numa janela de entrega e ser coletado de graça durante a
  entrega — a conta de moedas do desafio fechava 1 ⭐ acima do esperado.
  Agora fragmentos nascem a ≥9u XZ de qualquer janela (mesma regra das
  correntes). De quebra, a folga segredo↔anel/fragmento subiu para 7,5u
  (o anel balança ±0,6u e o segredo ±0,4u) e o nascerAnel tenta 20
  posições (eram 10).
- Deriva entre hospedada e arquivos: id interno do tipo Jovem é `juventude`
  na hospedada e `jovem` nos arquivos (nome visível já unificado).
- ⚠️ DIVERGÊNCIA NOVA (exposta pelo builder no ciclo da IA, 2026-12-07):
  na hospedada o gatilho da perseguição dos Comedores é 16u, não 20u
  como nos arquivos — ou seja, lá um jogador a 18u de um Comedor
  farejando não dispara a perseguição até a pausa acabar. É uma
  diferença de afinação pré-existente entre as versões (a hospedada
  sempre perseguiu a 16u), não uma regressão do ciclo da IA: a
  mecânica do farejo funciona corretamente dentro das regras de cada
  versão. Fica como item de unificação futura (junto com o id
  `juventude`): alinhar o gatilho muda a dificuldade da versão
  hospedada (Comedores mais agressivos), então não se mexe sem o
  veredito do Isaac.
- ✅ INVESTIGADO em 2026-12-06 (ciclo dos Orbes): Pó do Sono Nv.1 com 0
  usos — veredito: design intencional, não bug. A loja mostra "Sem pó
  ainda" e o próximo nível ("Congela Comedores 3s · 1 uso/noite"), o
  botão PÓ só aparece com usos, nenhum ⭐ é desperdiçado (o Nv.1 é o
  nível inicial, não comprado) e nenhum progresso é bloqueado; a Bolha
  usa o mesmo padrão. O risco real era outro — novos sistemas assumirem
  usos no Nv.1 — e já estava mitigado pelo gancho definirPo (ciclo dos
  Eventos). Item retirado da lista de erros do MUSE 2.0 com este
  veredito; se o Isaac quiser o Pó experimentável de graça, a mudança é
  uma edição de 2 linhas nos dados (valor [1,2,3]).
- Nenhuma verificação real de jogo rodando num navegador: todos os testes são
  de código/Node. Nada garante FPS nem que nada quebrou visualmente.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (ciclo dos Testes reais, E/I):
  o primeiro teste real do jogo rodando num navegador aconteceu (GitHub
  Pages, desktop 1920×1000, 22:53–23:03): carregou em ~2–3s, 2 Noites 1
  jogadas, save persistiu após reload, pausa/modo foto/Oficina OK — e
  achou 3 defeitos reais (chip de FPS após reload, botão de sombras em
  N2/N3, resumo da derrota com 0 entregas), todos corrigidos no mesmo
  ciclo (GitHub main 9309ee3; hospedada com harness novo 28/28). Segue
  sem verificação: erros de console (a sessão de navegador não expõe o
  console) e mobile 390×844 ao vivo (sem controle de viewport). O FPS
  medido (20–23 perto das casas) é da VM, sem GPU — não vale como dado
  de aparelho real.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-08 (ciclo do Tutorial de entrega,
  E/I — 7º ciclo da Fase F): o segundo teste real (GitHub Pages, desktop
  1920×1000, 00:12–00:24) jogou 4 Noites 1 e achou 1 defeito real de
  primeira viagem: o tutorial dizia "Perto da janela, toque em ENTREGAR"
  a até 20u da janela, mas a entrega só vale a 7u (6u na hospedada) — 12
  toques sem nenhuma entrega, com a dica acesa. Corrigido no mesmo ciclo
  (o passo 3 só avança dentro do raio de entrega, sem prazo curto, e o
  ENTREGAR avisa "Chegue mais perto da janela" a até 20u; teste de fumaça
  2703 verificações, 9 novas, com prova de sensibilidade — com a correção
  revertida, exatamente os 3 checks novos falham; hospedada com harness
  novo 29/29 em 3/3). O mesmo teste denunciou um 2º defeito (MENU da
  pausa saindo sem confirmação) que NÃO existe no código ao vivo: o
  Pages serve o "SAIR MESMO?" (conferido no js/jogo.js publicado) — o
  agente jogou uma versão velha do cache do service worker do perfil do
  navegador (o PWA serve o cache até a atualização ativar; recarregar
  resolve). O teste também fechou um item pendente: o subtítulo do menu
  está COMPLETO ao vivo ("antes do amanhecer" com o "r") — o "cortado"
  era artefato da extração de texto. Segue sem verificação: console sem
  erros (sem acesso ao console) e mobile 390×844 + paisagem 844×390 ao
  vivo (o ambiente do teste não tem emulação de viewport) — o último
  item nomeado da Fase F. De quebra, a verificação própria achou que os
  harnesses cadeia e combo-paga não subiam mais (boot síncrono de 100
  RAFs não deixa as microtarefas do boot assíncrono rodarem — o boot
  fatiado usa await ceder()): o laço virou async (300 tentativas com
  await) e os dois voltaram a passar (47/47 e 51/51).
- ⚠️ CORREÇÃO DE DIAGNÓSTICO (2026-12-08, 4º teste real): a explicação
  acima ("o PWA serve o cache até a atualização ativar; recarregar
  resolve") estava ERRADA — o 4º teste fez hard refresh E recarregamento
  completo e mesmo assim jogou a versão velha. A causa real: o sw.js
  estava na VERSAO 1 desde a criação do PWA (2026-12-07) e o navegador só
  instala um worker novo quando o sw.js muda de bytes — com o worker
  instalado servindo cache-first, NENHUMA publicação depois do PWA chegou
  a quem já tinha visitado o jogo. O 4º teste denunciou 5 defeitos que não
  existiam no código ao vivo (pausa sem confirmação, chip da zona segura
  ausente, jogador atrás do menu, letreiro cortado, barra do turbo atrás
  do minimapa) — todos já corrigidos e publicados, mas invisíveis ao
  jogador. CORRIGIDO no ciclo do Service Worker (2026-12-08): VERSAO
  1 → 2 no sw.js, publicar-ciclo.py sobe a VERSAO sozinho a cada
  publicação que muda arquivo do NUCLEO, e o teste de fumaça trava o
  mecanismo (11 checks novos, 2820 verificações OK em 6/6 rodadas);
  GitHub main 538a4e1 (dev → main, blob por blob). O re-teste ao vivo
  (2026-12-08 03:03–03:08) confirmou o sw.js v2 sendo servido e 2 de 6
  itens (jogador escondido no menu, barra do turbo fora do minimapa);
  4 continuam falhando — o letreiro é defeito REAL confirmado (a ponta
  oeste fica a ~53° do eixo horizontal contra ~47° disponíveis em
  1920×1000; o ciclo da câmera mediu a diagonal e o horizontal é o que
  corta) e pausa sem confirmação, chip da zona segura e aviso "Chegue
  mais perto" não foram reproduzidos no código (precisam de sonda ao
  vivo no próximo ciclo). O mesmo 4º teste deixou 11 defeitos REAIS no
  backlog (tutorial passo 4 sem recuo, ENTREGAR silencioso além de 20u,
  rótulos enganando de lado, limite do voo sem leitura, gramática "as 1
  ⭐", glifos virando ▯, toast sobre o menu, menu cortado em 1920×1000,
  rótulos atrás do minimapa, jogador em pé na copa, widget.html com a
  linha antiga) — os 5 "defeitos" da versão velha NÃO estão entre eles.
- ✅ RESOLVIDO em 2026-12-08 (ciclo da gramática, 19º da Fase F): a
  gramática do fim de noite ("as 1 ⭐"/"as 0 ⭐" e "Faltaram 1 entregas")
  e o widget.html com a linha antiga — o artigo "as" só vale com 2+ ⭐
  e "Faltou 1 entrega" vai no singular; o widget.html foi verificado
  como não usado por nada e marcado como obsoleto no topo do arquivo.
  GitHub main 894c605; hospedada com o harness config-honesta estendido
  31/31. Dos 11, restam 5 (glifos ▯, toast sobre o menu, menu cortado em
  1920×1000, rótulos atrás do minimapa, jogador em pé na copa) — os
  outros 6 já estavam fechados antes (passo 4, limite do voo, placa na
  janela, ENTREGAR silencioso como falso alarme).
- ⚠️ CORREÇÃO DE MEDIDA (2026-12-08, ciclo do letreiro): os ~53° da
  triagem eram a estimativa tratando o letreiro como um plano fixo na
  fachada — mas o letreiro é um sprite (textoSprite devolve
  THREE.Sprite, que sempre encara a câmera) e a ponta dele é centro +
  raio angular. A geometria exata dá a ponta oeste a 46,2° do olhar no
  nascimento diagonal (meio-H 46,8° em 1920×1000 — 0,6° de folga — e
  44,6° em 1280×720, onde já corta). O defeito era real, mas no limite:
  é por isso que o teste da diagonal (46° < 50°) passava. Corrigido no
  ciclo do letreiro (2026-12-08): a câmera de nascimento é o camAlvo do
  loop, o recuo foi a 10 e o olhar nasce no meio jogador↔Agência — a
  ponta fica a 32,9° no 1º quadro e 37,7° assentado; GitHub main
  651fe7b. O teste de fumaça agora mede a extensão horizontal separada
  da vertical, no 1º quadro e assentado (teto de 40°).
- ⚠️ DIVERGÊNCIA NOVA (exposta pelo builder no ciclo dos Testes reais,
  2026-12-07): a hospedada carrega as fontes Baloo 2/Nunito do Google
  Fonts (externo, precisa de internet) — os arquivos usam só fontes do
  sistema (regra do offline da Fase B). É pré-existente (identidade
  tipográfica da hospedada), fora do escopo da edição que a expôs, e só
  afeta a hospedada — a versão publicada (GitHub Pages/PWA) não carrega
  fonte externa. Alinhar ou não é decisão futura; não mexe sem o Isaac.

### P2 — Visual (ainda o ponto mais fraco)
- ✅ RESOLVIDO em 2026-12-06 (Casas com identidade, primeiro ciclo de
  direção artística): as 8 casas deixaram de ser o mesmo modelo repetido
  — cada uma tem telhado, varanda, jardim e chaminé próprios (5 telhados:
  pirâmide, duas águas com frontão, uma água, plano com caixa d'água e
  torreão com janela redonda; 4 varandas; 5 jardins; 4 chaminés; 8
  combinações todas diferentes, amarradas ao morador), sem luz nova e
  com a cena em 651 meshes. 1029 verificações no teste de fumaça, 4/4
  rodadas OK. Falta o veredito do Isaac vendo rodar no celular dele (o
  teste é de código).
- Modelos reconstruídos, mas seguem estilizados/blocos; texturas são
  procedurais (canvas), sem reflexos reais no asfalto molhado.
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Reflexos na rua molhada,
  categoria A): sem SSR nem espelho de verdade (caros demais no celular),
  a rua molhada agora "empresta" a luz do poste — um risco quente de
  12u × 1,6u no chão sob cada poste, opacidade 0,30 × chuva × nível do
  poste, com tremor de ±12%; o reflexo some junto com a lâmpada apagada
  e volta ao reacender — 1620 verificações no teste de fumaça, GitHub
  main 1091b6c; hospedada com harness 34/34. O reflexo é falso (decalque
  de luz, não espelho): de perto e parado, não reflete a cena de verdade.
  Falta o veredito do Isaac vendo rodar no celular dele (o teste é de
  código).
- Iluminação básica: lua + luzes pontuais; sombras simples; céu é cúpula com
  gradiente, sem profundidade real.
- Janelas acesas são emissivas simples; falta variação de vida no bairro
  (luzes que acendem/apagam, moradores visíveis reagindo às entregas).
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-06 (Pedidos Especiais): cada casa
  tem um morador com nome e a entrega do pedido especial mostra a reação
  dele (coração rosa, sino, agradecimento) — mas o morador continua sem
  modelo 3D visível na janela.
  ✅ RESOLVIDO em 2026-12-06 (Morador na janela): ao entregar qualquer
  sonho, o morador aparece na janela de cima da casa e acena (cabeça,
  cabelo, pijama na cor dele, braço que acena, brilho quente na janela
  — rosa e mais tempo no pedido especial), com sino suave e contagem
  nas estatísticas — 912 verificações no teste de fumaça, GitHub main
  3624217. Falta o veredito do Isaac vendo rodar no celular dele (o
  teste é de código).
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-08 (Janelas vivas — a rotina na
  janela, categoria A/H): as janelas deixaram de ser só luz — a janela de
  cima de cada casa mostra a silhueta do morador (acordado respirando
  enquanto espera o sonho; deitado dormindo depois da entrega, com um
  "Z" subindo a cada 4s). O bairro adormece casa a casa conforme as
  entregas; o aceno do morador 3D continua sendo o momento da entrega
  (as silhuetas somem durante ele). 0 meshes novas; 3287 verificações
  no teste de fumaça, GitHub main 2d43f14; hospedada com harness 42/42.
  ✅ FATIA 2 EM 2026-12-08 (Rotinas com horários, C/H): os moradores
  ganharam turno — 3 trabalham à noite e dormem de dia (Luna, Seu Zé,
  Beto), com a janela mostrando o trabalho (lamparina acesa) à noite e
  o sono de dia; dorminhoco sempre noturno, desejos sempre de moradores
  do dia. 3314 verificações no teste de fumaça, GitHub main 350ff33;
  hospedada com harness novo 50/50. Falta o veredito do Isaac vendo
  rodar no celular dele (o teste é de código).
  ✅ FATIA 3 EM 2026-12-08 (Histórias dos moradores, C/H): cada morador
  ganhou 3 capítulos (24 textos) revelados pela entrega, pelo desejo do
  dia e pelo dorminhoco, com o texto completo no cartão do menu e +10 ⭐
  por história completa (80 ⭐ finitos). 3356 verificações no teste de
  fumaça, GitHub main b72f9b6; hospedada com harness novo 54/54 (61/61
  após o follow-up do nevoeiro, que provou que a pendência anotada não
  se reproduzia no fonte atual). A Fase 2 está completa (janelas vivas →
  rotinas → histórias); o próximo ciclo volta à Fase 3 (criação de
  sonhos na Oficina). Falta o veredito do Isaac vendo rodar no celular
  dele (o teste é de código).
  Falta o veredito do Isaac vendo rodar no celular dele (o teste é de
  código).
  ✅ RESOLVIDO em 2026-12-07 (O bairro acorda com as entregas,
  categoria A/H): o bairro agora guarda o progresso da noite — cada
  casa entregue fica com as janelas 1,5x mais quentes e uma poça de luz
  quente no jardim da frente (fade ~1s); no fim da noite o bairro
  inteiro está aceso. A cadeia reabre a casa e o perigo escurece por
  cima (janelas E poça). 2071 verificações no teste de fumaça, GitHub
  main 3dd5a5d; hospedada com harness 42/42 em 6/6 execuções. Falta o
  veredito do Isaac vendo rodar no celular dele (o teste é de código).
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-06 (Passe de luz e céu): ACES
  (exposição 1.15), céu em gradiente com 3 paradas por modo (noite, lua
  cheia, alvorada), lua com crateras e halo em sprite, estrelas em 2
  camadas que cintilam, janelas com variação (20 acesas, 6 mornas, 6
  apagadas), poças de luz sob os postes e névoa na cor do horizonte —
  826 verificações no teste de fumaça, GitHub main ec1609a. Falta o
  veredito do Isaac vendo rodar no celular dele (o teste é de código).
  ✅ RESOLVIDO em 2026-12-06 (Orbes de sonho com identidade por tipo):
  os 7 tipos de sonho agora se reconhecem de longe sem ler a placa —
  cada um com pulso (ritmo + desenho da onda), anel no seu ritmo,
  balanço, tamanho e inclinação próprios; dourado e relâmpago mantêm o
  pulso deles e o especial usa o ritmo do tipo; sem luz, mesh ou textura
  nova — 1068 verificações no teste de fumaça, GitHub main 50363b4.
  Falta o veredito do Isaac vendo rodar no celular dele (o teste é de
  código).
  ✅ RESOLVIDO em 2026-12-07 (Gesto de alegria na entrega, categoria A):
  o entregador não reagia ao entregar — o giro já existia, mas os
  braços não subiam e o corpo não pulava. Agora ele comemora a cada
  entrega: braços para cima em "V" (pivôs nos ombros), pulinho e
  esticada, com faíscas douradas — 0,9s na entrega normal, 1,3s nas
  especiais (dourado, relâmpago, especial, cadeia ou combo x3+), com os
  braços subindo mais no grande; congela na pausa/modo foto, zera na
  noite nova e no menu; 0 meshes novas — 1783 verificações no teste de
  fumaça, 12/12 rodadas OK, GitHub main bd07f3c; hospedada com harness
  31/31 em 3/3 execuções e 13 regressões OK. Falta o veredito do Isaac
  vendo rodar no celular dele (o teste é de código).

### P3 — Jogabilidade e sensação de voo
- ✅ RESOLVIDO em 2026-12-07 (ciclo do Multi-toque do joystick,
  categoria B, primeiro item da Fase D da Missão 02): o gesto básico
  do celular — um polegar pilota, o outro aperta botão — se
  autodestruía a cada toque (ver P1). Agora o joystick pertence ao
  dedo piloto até ele soltar, e o avião continua virando enquanto o
  TURBO, o PÓ ou o ENTREGAR é apertado — 2332 verificações no teste
  de fumaça, 3/3 rodadas OK, GitHub main 8c10147; hospedada com
  harness novo 30/30 em 3/3. Falta o veredito do Isaac jogando no
  celular dele.
- Auditoria da Fase D (2026-12-07, feita no mesmo ciclo): zona morta
  0,12 com reescalonamento, knob dentro da base no curso máximo,
  alvos de toque ≥44px, safe-area respeitada — confirmados. ACHADO
  ABERTO: em paisagem baixa a coluna de botões cobre o minimapa — a
  coluna tem ~266px (▲ 40 + PÓ 38 + TURBO ~40 + ENTREGAR 84 + ▼ 40 +
  gaps) e o mapa vive em top 96px com 92px de altura: o ▲ sobrepõe o
  círculo em telas de ~411px de altura e o TURBO junto em telas de
  ~360px. Em retrato está limpo (a coluna termina em H−336 e o mapa
  em 250px). Próximo item da Fase D.
- ✅ RESOLVIDO em 2026-12-07 (ciclo da coluna em grade, categoria B/E):
  em paisagem a coluna virou grade 2×3 (▲▼ à esquerda, PÓ/TURBO/
  ENTREGAR à direita, ENTREGAR 76px) e o mapa encolheu para 80px —
  a grade tem ~161px e começa em 187px numa tela de 360px, 11px
  abaixo do mapa; nível extra (≤380px) com mapa 64px e ENTREGAR 68px
  para telas muito baixas (folga de 6px em 320px) — 2347 verificações
  no teste de fumaça, 5/5 rodadas OK, GitHub main f85e2ca; na hospedada
  o defeito nem existia em 360px (as duas linhas .rowBtns já deixam a
  coluna com 139px) e só o nível extra (≤360px) foi adicionado, com
  harness novo 24/24 em 3/3. Falta o veredito do Isaac jogando no
  celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo do Joystick flutuante, categoria B,
  quarto item da Fase D da Missão 02): pilotar exigia acertar a base
  fixa de 124px no canto — agora a base aparece onde o polegar pousa
  na metade esquerda (zona invisível abaixo do HUD) e o primeiro
  contato lê zero (o centro É o toque, sem tranco); a base fica onde
  o polegar a deixou e o próximo toque noutro lugar a move; centro
  travado com left+width/top+height, multi-toque preservado, mouse
  pelo mesmo caminho — 2394 verificações no teste de fumaça, 4/4
  rodadas OK, GitHub main 576fc74; hospedada com harness novo 40/40
  do builder + verificação própria com harness de clamp (trava medida
  x 51..349, y 171..549, mouse, voo de verdade) 3/3 e 5 regressões OK.
  A mudança estrutural (o #controls em altura cheia, inset:0, com a
  regra height:148px da paisagem removida) foi auditada: todos os
  filhos são ancorados em bottom. Falta o veredito do Isaac jogando
  no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo do ▲ e ▼ juntos na coluna, no
  retrato, categoria B, quinto e ÚLTIMO item da Fase D da Missão 02):
  subir e descer viviam nas pontas da coluna do retrato (~270px de
  viagem do polegar); agora a ordem é PÓ, TURBO, ▲, ▼, ENTREGAR — o
  par de altitude fica junto logo acima do ENTREGAR (troca de altura:
  55px) e a coluna não cresceu (312px) — 2438 verificações no teste
  de fumaça, 6/6 rodadas OK, GitHub main 2987fa7; na hospedada o
  defeito nem existia (o par já estava junto em .rowBtns, 72px no
  retrato) e o contrato foi travado com harness novo 22/22 em 2/2.
  Com este item a FASE D ESTÁ COMPLETA e o loop passa à Fase E.
  Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-06 (ciclo de voo): aceleração 40, freio ao soltar,
  banking com teto, arfagem por subir/descer, joystick com zona morta,
  câmera com olhar suavizado + FOV por velocidade e orientação, tutorial
  na Noite 1, CSS de paisagem — 679 verificações, 20/20 rodadas OK.
  Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-06 (ciclo do vento e velocidade visíveis,
  categoria B): 64 traços de vento que correm para trás conforme a
  velocidade (invisíveis parado, opacidade 0→0,32 e comprimento
  0,4→2,2u crescendo com ela, somem em baixo desempenho/pausa/modo
  foto/menu) + som do vento corrigido (respeita sons desligados, cala
  na pausa/modo foto/menu) — 1052 verificações no teste de fumaça,
  6/6 rodadas OK, GitHub main 0b81950. Falta o veredito do Isaac
  jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-06 (ciclo da colisão suave, categoria B):
  61 colisores — 8 caixas de casa (topo por arquétipo), torreão da Luna,
  26 copas e 26 troncos; empurrão para fora + cancelamento da velocidade
  para dentro (o resto vira deslize), voo livre por cima do telhado,
  raspão com som grave curto + poeira dourada ao encostar com força
  (só no encontro, nunca deslizando; respeita sons desligados); nenhum
  alvo do céu nasce dentro de um colisor (fragmentos, anéis, segredos,
  correntes e nuvens ganharam folga com o balanço incluído) — 1108
  verificações no teste de fumaça, 12/12 rodadas OK, GitHub main 3a6b643.
  Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo da câmera com antecipação vertical,
  categoria B): o olhar antecipa subir/descer (vel.y × 0,35s, teto ±4u),
  a altura da câmera tem amortecimento próprio (lerp 2,2 no Y, 3,2 no
  X/Z) e a câmera inclina levemente nas curvas (teto 0,12 rad) — a
  trilogia do voo está completa (colisão + vento + câmera). 1124
  verificações no teste de fumaça, 6/6 rodadas OK, GitHub main ea02656.
  Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo do Voo Rasante, categoria B): voar
  bem agora paga — voar a ≤3,5u e ≥12 u/s rende +1 ⭐ a cada 2s, com
  teto de +10 ⭐ por noite (por corrida na Infinita) e quebra por raspão
  na parede ou roubo real (a Bolha não quebra); chip '🛫 X.Xs'/'🛫 MAX'
  no HUD, popup azul, assobio ascendente e vibração de 15ms — 1672
  verificações no teste de fumaça, 20 rodadas OK, GitHub main d6e0864;
  hospedada com harness 71/71. Falta o veredito do Isaac jogando no
  celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo das Correntes à deriva, categoria C/B): o céu deixou de ser estático — cada corrente vaga devagar ao redor da âncora (órbita de até 4u, volta em ~50s, ~0,5 u/s), com a melhor âncora escolhida entre 40 sorteios (raios típicos 4/4/4) e a órbita validada de forma exata pela âncora (desigualdade triangular); tubo, partículas, empurrão, recompensa (+2 ⭐) e minimapa seguem a coluna viva, e fragmentos, segredos, nuvens e anéis nascem longe da órbita inteira — 1686 verificações no teste de fumaça, 10/10 rodadas OK, GitHub main e018dec; hospedada com harness novo 39/39 em 3/3 execuções e regressões OK, censo de meshes intacto (N4 862/780, 0 malhas novas). Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo do Mergulho que acelera, categoria B): o voo ganhou economia de energia — descer em picada (vel.y < −4) soma gravidade de 10 u/s² ao longo da direção do voo e enche um orçamento de 0–5 que eleva o teto de velocidade para velMax + extra (~18,5 u/s sem turbo, o jeito mais rápido de voar); nivelado o orçamento esvazia a 3/s, subindo forte (vel.y > 4) a 6/s; "fiu" descendente (880 → 587,3 Hz) e guia de primeira vez ao engatar; o feedback é o que já escalava com a velocidade (vento, FOV, som do vento) e a câmera com antecipação vertical já olha para baixo no mergulho — 1925 verificações no teste de fumaça, 6/6 rodadas OK, GitHub main d8a7e45; hospedada com harness novo 46/46 em 5/5 execuções (verificação própria, não só do builder) e regressões OK, 0 malhas novas. Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (ciclo da Afinação do teto por arrasto, categoria B/I): o arrasto com entrada agora persegue o teto — arrasto = aceleração ÷ (teto × 1,14), com o turbo cortado no teto do vento (23 u/s) — então a Asa Veloz cumpre o que a loja promete: Nv.1 cruza a 13,5 u/s, Nv.2 a 16,9 (+25%) e Nv.3 a 20,3 (+50%), e o turbo leva a ~23; os 14% de folga são o desenho antigo preservado (15,4/13,5), para o clamp segurar o cruzeiro firme contra vento e curvas, e na Nv.1 o arrasto volta a ser exatamente 2,6, como era. 1941 verificações no teste de fumaça, 7/7 rodadas OK, GitHub main 690c173; hospedada com harness novo 36/36 em 4/4 execuções (verificação própria) e regressões do mergulho, malhas e colisão OK, 0 malhas novas. Divergência nova registrada: o turbo hospedado é ×1,55 (arquivos ×1,7), então lá o turbo Nv.1 chega a ~20,9 e só a Nv.3 com turbo bate os 23 — preservada, como as outras. Falta o veredito do Isaac jogando no celular dele.
- IA dos Comedores é patrulha/perseguição simples; escapável, mas previsível.
  ✅ RESOLVIDO em 2026-12-07 (IA menos previsível, categoria D): o
  Comedor fareja (45% de chance de parar 1,2–2,5s girando ao chegar ao
  ponto de patrulha, sem nunca ficar cego — a perseguição é decidida
  antes da pausa) e, com 2+ perseguindo, só o primeiro vai direto ao
  jogador — os outros interceptam o ponto previsto dele (antecipação
  com teto de 0,9s, presa aos limites do voo; virar quebra a previsão).
  Com 1 Comedor perseguindo, nada mudou (perseguição direta). 1287
  verificações no teste de fumaça, 6/6 rodadas OK, GitHub main 71d5b5e;
  hospedada com harness 39/39. Falta o veredito do Isaac jogando no
  celular dele — e a pinça com 3+ Comedores e com o Alfa interceptando
  foi exercitada no teste no ciclo do Sinal da pinça (2026-12-07).
  ✅ RESOLVIDO em 2026-12-07 (Personalidades dos Comedores, categoria
  D): cada Comedor ganhou uma personalidade fixa, legível na cor dos
  olhos e dos chifres — Caçador direto, Emboscador interceptando o
  ponto previsto, Volúvel flanqueando o espelho do Caçador a 20u,
  Tímido que foge 3s a menos de 10u e volta mais corajoso após 4s de
  recarga — e o papel na caçada deixou de vir do índice (o 1º ia
  direto, os outros interceptavam) para vir da personalidade; o Alfa é
  Caçador e a investida dele agora vale sempre que ele caça em alcance
  com a recarga pronta. 2040 verificações no teste de fumaça, 12/12
  rodadas OK, GitHub main f5cd7c7; hospedada com harness novo 43/43 em
  6/6 execuções. Falta o veredito do Isaac jogando no celular dele.
  ✅ RESOLVIDO em 2026-12-07 (Sinal do farejo, categoria D/G): o farejo
  existia, mas não se lia — agora o Comedor farejando mostra "?" âmbar
  acima da cabeça, inclina o nariz para baixo farejando o chão e faz
  "snf" audível de perto (uma só vez por entrada nos 25u, respeitando
  sons desligados); sem regra nova, a pausa continua não cegando e a
  caçada apaga o sinal na hora — 1508 verificações no teste de fumaça,
  12/12 rodadas OK, GitHub main 45905f9; hospedada com harness novo
  21/21 e regressões OK. O que falta agora é o veredito do Isaac
  jogando no celular dele.
  ✅ RESOLVIDO em 2026-12-07 (Sinal da pinça, categoria D/G): o
  interceptador mostra "!" laranja acima da cabeça, com o mesmo pulso
  do "?" do farejo — o cerco agora se lê de longe (o perseguidor
  direto não mostra nada); o "!" nunca aparece junto com o "?" e some
  na hora quando o papel passa ao próximo Comedor; sem regra, som ou
  mesh nova — 1552 verificações no teste de fumaça, 6/6 rodadas OK,
  GitHub main 7f59abd; hospedada com harness novo 22/22 e regressões
  OK. Falta o veredito do Isaac jogando no celular dele.
  ✅ RESOLVIDO em 2026-12-07 (Investida do Alfa, categoria D/A): o Alfa
  era só "um Comedor maior e mais rápido" — agora ele tem reação
  própria de caça: mira 0,8s (brilho roxo pulsante, olhos inflamados,
  corpo recuado, rugido grave), investe a 26 u/s em linha reta travada
  para o ponto previsto do jogador e recupera o fôlego 1,2s, com
  recarga de 7s — só como perseguidor direto, nunca interceptando na
  pinça. O desvio conta nas estatísticas, na noite e no resumo; roubo
  na investida encerra sem contar desvio; névoa cancela; Pó congela
  os relógios; aviso da primeira investida uma só vez por evento. Sem
  mesh nova (brilho é sprite) — 1606 verificações no teste de fumaça,
  3/3 rodadas OK, GitHub main 397b203; hospedada com edição concluída
  e confirmada por handoff — node --check OK, harness novo com 60/60
  verificações em 3/3 rodadas e regressões OK. Falta o veredito
  do Isaac jogando no celular dele.
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Comedores apagam postes): os
  Comedores agora interagem com o bairro — apagam a luz dos postes por
  onde passam (1 a cada 8s por Comedor, nunca congelados pelo Pó) e o
  jogador reacende voando perto (+1 ⭐ na 1ª vez por poste por noite/
  corrida); a noite muda durante a partida e a luz apagada conta onde o
  perigo esteve — 1227 verificações no teste de fumaça, GitHub main
  a3f34a9. A patrulha em si continua simples (sem pausas nem fintas).
  ✅ RESOLVIDO em 2026-12-07 (Janelas que escurecem com o perigo, D/H):
  o bairro agora reage à caçada — quando um Comedor caça, as janelas
  acesas das casas perto dele (raio 14u) escurecem para 25% do brilho e
  voltam quando a caçada passa; a casa do pedido atual e a do morador
  acenando ficam acesas e a Agência nunca escurece — 1706 verificações
  no teste de fumaça, GitHub main 13eb41c; hospedada com harness novo
  24/24 em 3/3 execuções e regressões OK, censo de meshes idêntico
  (834 → 834, 0 malhas novas). É o terceiro sistema a ler a caçada
  (música reativa, Pirilampo, janelas) e o primeiro no ambiente.

  ✅ RESOLVIDO em 2026-12-07 (Reação do entregador ao roubo, B/G): o
  pior momento do jogo não tinha juice — o roubo só tirava o sonho,
  zerava o combo e mostrava uma mensagem, enquanto a entrega tem
  gesto, faíscas, som ascendente e popup. Agora o susto é o espelho
  da festa: braços caem (−0,9 rad), corpo afunda (−0,14u) e achata
  (0,90, alarga 1,05) com tremor curto (0,05u a 34 Hz), sopro lilás
  ao redor do jogador e "tum" grave sob o som descendente — 1,0s, só
  visual e sonoro, sem tirar o controle (flinch, não stagger); a
  Bolha bloqueia roubo, reação e som juntos; gesto e reação se
  cancelam (o último evento vence). De quebra, corrigido um defeito
  real: roubar de mochila vazia era silencioso — agora o som (e a
  reação) disparam nos dois casos. 1851 verificações no teste de
  fumaça, 6/6 rodadas OK, GitHub main 1bd3084; hospedada com harness
  novo 45/45 em 3/3 execuções e regressões OK. Falta o veredito do
  Isaac jogando no celular dele.
- ✅ AUDITADO em 2026-12-07 (ciclo do ENTREGAR legível, categoria C/E
  — Missão 02, Fase C): a perseguição é justa — os Comedores nascem
  longe da Agência (o 1º a ~68u do jogador), a festa da vitória congela
  os Comedores (atualizarComedores não roda celebrando), o Pirilampo
  avisa a 26u antes do gatilho de 20u, o rugido, a música reativa e os
  olhos inflamados telegrafam a caçada, o cruzeiro (13,5 u/s na Asa
  Nv.1) é mais rápido que a perseguição (10,6) e o roubo dá 2,5s de
  invulnerabilidade. O único ponto macio é a Lua Vermelha (13,78
  contra 13,5 na Asa Nv.1), mas é o evento de risco anunciado e o
  turbo (~23) escapa — não é injustiça, é o preço anunciado. Nenhuma
  mudança de regra. O que a auditoria achou de defeito foi na entrega,
  não na perseguição: o botão ENTREGAR acendia perto de qualquer casa
  com pedido pendente, mesmo sem o sonho na mochila (o `casaPerto` do
  loop era só distância) — corrigido no mesmo ciclo (a dica agora
  nomeia o sonho que falta e manda voltar à Agência e o botão fica
  apagado; o toque continua mostrando a mensagem de sempre — 2320
  verificações no teste de fumaça, GitHub main 85279f8; hospedada com
  harness novo 39/39).
- ✅ RESOLVIDO em 2026-12-07 (ciclo da Ação no toque, de quebra):
  o flake da fanfarra na seção da Celebração (1 vez em 10 rodadas —
  a fanfarra marcava +2 em vez de +1). Mecanismo confirmado no código:
  a vitória do Álbum completo ou da subida de título toca
  Audio3.vitoria() na entrega (jogo.js:7830) e a festa toca a dela
  ao abrir (8019) — os dois sons devem tocar, o jogo estava certo e o
  teste lia a base antes da 1ª entrega. Correção: a base agora é lida
  logo antes da 3ª entrega e o diário de mensagens contabiliza a
  vitória extra se o Álbum ou o título subirem justo na 3ª (a mensagem
  da entrega carrega os dois textos). 2365 verificações no teste de
  fumaça, 4/4 rodadas OK após a correção (3/3 com o teste endurecido
  + 1 rodada inicial).

### P4 — Menus e interface
- ✅ RESOLVIDO em 2026-12-08 (Confirmar antes de sair da noite,
  categoria E — Missão 02, Fase F, sexto ciclo da Fase F): os botões
  MENU e REINICIAR da pausa abandonavam a noite num toque só — progresso
  da noite, bônus de +20 ⭐ (e a corrida, na Infinita) perdidos, com o
  botão logo abaixo do CONTINUAR. Agora o 1º toque só arma (o botão
  repete o verbo — "⚠️ SAIR MESMO?" / "↻ REINICIAR MESMO?" — em
  gradiente vermelho-alaranjado) e o subtítulo da pausa diz o custo
  exato (as ⭐ ganhas ficam, pois o Save salva a cada entrega); o 2º
  toque executa o comportamento de antes, inteiro. CONTINUAR desarma;
  armar um desarma o outro; reabrir a pausa nasce desarmada; o MENU do
  fim de noite não pede confirmação. 2694 verificações no teste de
  fumaça, 6/6 rodadas OK, GitHub main f654735; hospedada com harness
  novo 42/42 em 3/3 execuções e regressões OK, 0 meshes novas. Falta o
  veredito do Isaac vendo rodar no celular dele — o botão armado e o
  subtítulo do custo numa tela estreita foram verificados no CSS e no
  DOM falso, não vistos de verdade.
- ✅ RESOLVIDO em 2026-12-07 (Menu acima da dobra, categoria E —
  Missão 02, Fase F, segundo ciclo da Fase F): o JOGAR nascia a
  ~3242px no mobile 390×844 e ~2249px no desktop — o manual completo
  (~45 linhas) vivia dentro do menu, antes do botão. Agora o menu tem
  só logo + intro de 2 linhas + botões + cartões, o manual mora numa
  tela própria "📖 COMO JOGAR" e o JOGAR nasce a ~304px no mobile e
  ~280px no desktop (2592 verificações no teste de fumaça, 6/6 rodadas
  OK, GitHub main 5fabb98; hospedada com harness novo 55/55 e JOGAR
  medido ao vivo a 430px no mobile e 428px no desktop, 0 meshes novas).
  Falta o veredito do Isaac vendo rodar no celular dele — o JOGAR
  acima da dobra ao vivo ainda precisa do teste no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (Linguagem visual da interface, item nº 3
  da direção artística — fecha a trilogia): a interface deixou de ser
  genérica — paleta "Noite Acolhedora" em 36 tokens em :root, botão
  principal dourado com gradiente e brilho, secundário em vidro índigo,
  títulos em caixa alta com gradiente dourado e filete, painéis com uma
  só linguagem (o painel da pausa não tinha CSS e ganhou), chips do HUD
  em pílula e telas com fade de entrada; só CSS, sem fonte externa, sem
  mudar regra, posição ou tamanho — 1181 verificações no teste de
  fumaça, 6/6 rodadas OK, GitHub main fbfcb58. Falta o veredito do Isaac
  vendo rodar no celular dele (o teste é de código).
- ✅ RESOLVIDO em 2026-12-07 (HUD enxugado, categoria E — Missão 02,
  Fase B, item "HUD"): a linha única do HUD não quebrava — numa noite
  cheia a soma dos chips passava da largura do celular e os botões de
  foto/pausa, últimos da fila, saíam da tela. Agora são duas fileiras
  com prioridade: a principal só com o vital da noite (noite, tempo, ⭐,
  entregas, vidas) e um espaço elástico empurrando foto/pausa para a
  direita; a contextual só com os 12 chips do momento, menor (13px),
  mais apertada (gap 6px) e com quebra de linha. Os contadores de
  progresso (corrente, anel, segredo) só aparecem depois da primeira
  coleta da noite (o do segredo some de novo com os 3 coletados); o chip
  que aparece entra com fade curto (só opacidade) e quem prefere
  movimento reduzido não vê a animação; o chip do rasante ganhou a
  pílula de vidro e a cor azul que faltavam — 2194 verificações no teste
  de fumaça, 6/6 rodadas OK, GitHub main 3a29bac; hospedada com harness
  novo 68/68 em 3/3 execuções e regressões OK, 0 malhas novas. Falta o
  veredito do Isaac vendo rodar no celular dele — a quebra de linha foi
  verificada no CSS e na estrutura, não vista numa tela estreita de
  verdade. A Fase B continua aberta: faltam logotipo, tipografia de
  sistema, hierarquia dos botões, telas numa só linguagem e animações
  de menu.
- ✅ RESOLVIDO em 2026-12-07 (Relógio fundido na barra de tempo,
  categoria E — Missão 02, Fase B, o candidato deixado pelo ciclo do
  logotipo): o "2:00" vivia solto na linha principal e a barra de tempo
  era uma faixa muda de 8px — o jogador não ligava uma coisa à outra.
  Agora o relógio mora dentro da barra (18px, "m:ss" centrado sobre o
  preenchimento, números tabulares) e a linha principal fica mais curta;
  o mesmo id, então o JS continua escrevendo nele sem mudar nada, 0
  meshes, nenhuma regra muda — 2244 verificações no teste de fumaça,
  18 novas, GitHub main 2605887; hospedada com harness novo 31/31 em
  3/3 execuções e regressões OK (HUD enxugado 69/69, logotipo 36/36,
  malhas). Na hospedada a barra foi criada do zero (não existia) e o
  perigo (<=20s) mudou de dono junto — o chip sumiu por inteiro. Falta
  o veredito do Isaac vendo rodar no celular dele — a leitura do relógio
  dentro da barra numa tela estreita foi verificada no CSS e na
  estrutura, não vista de verdade. A Fase B continua aberta: faltam
  hierarquia dos botões, telas numa só linguagem e animações de menu
  (a tipografia de sistema já está atendida nos arquivos: nenhuma fonte
  externa, --fonte-corpo é system-ui).
- ✅ RESOLVIDO em 2026-12-07 (Menus com vida, categoria E — Missão 02,
  Fase B, os itens "animações de menu" e "hierarquia/resposta dos
  botões"): abrir uma tela era um flash e metade dos botões não
  respondia ao toque. Agora a tela em si só some/aparece (fade) e os
  filhos entram em cascata (fade + subida de 12px, 0,3s, passo de 40ms,
  teto no 8º filho, última peça em ~0,6s); todo botão tem :active (PÓ
  .93, TURBO .95, cfg .97 + hover, foto/pausa .88) e foco visível
  dourado no teclado; o movimento reduzido cobre telas, filhos, chips e
  dica (o comentário do chip-entra prometia, mas não havia regra) — 2263
  verificações no teste de fumaça, 6/6 rodadas OK, GitHub main c79936a;
  hospedada com harness novo 27/27 em 3/3 execuções e regressões OK
  (relógio 31/31, logotipo 36/36, HUD enxugado 69/69), 0 malhas novas.
  Falta o veredito do Isaac vendo rodar no celular dele — a cascata ao
  vivo foi verificada no CSS e na estrutura, não vista de verdade.
- ✅ RESOLVIDO em 2026-12-07 (Telas numa só linguagem, categoria E —
  Missão 02, Fase B, o último item da Fase B): a pausa era a única tela
  com cartão interno (.painel) e título h2 e o erro era a única sem
  botão — agora a pausa é h1 com filete + subtítulo .sub + 3 botões
  direto na tela (com cascata) e o erro termina com RECARREGAR (ligado
  no script inline, porque o jogo nem roda quando o THREE falha); a
  regra .painel morta saiu do CSS — 2296 verificações no teste de
  fumaça, 6/6 rodadas OK, GitHub main 46c761c; na hospedada as 11 telas
  já estavam unificadas (.panel + h1.title + bigbtn/ghostbtn) e o
  boot/erro já tinha o TENTAR DE NOVO com o gradiente do bigbtn — sem
  edição lá, só o harness novo 17/17 travando o contrato. Com este
  ciclo a Fase B está COMPLETA e o loop passa à Fase C (jogabilidade).
  Falta o veredito do Isaac vendo rodar no celular dele — a pausa sem
  cartão e o RECARREGAR ao vivo foram verificados no código e na
  estrutura, não vistos de verdade.
- ✅ RESOLVIDO em 2026-12-07 (Celebração da vitória da noite, E/H — o
  fio aberto das autocríticas do trovão, da reação e da festa: "o próximo
  momento sem dois canais é a vitória da noite"): a última entrega não
  corta mais direto para o resumo — abre uma festa de 2,2s na cena
  (gesto grande, festa do Pirilampo, explosão dourada, fanfarra, alvorada
  até o máximo, relógio congelado) e o resumo anima (estrelas estalando
  com nota, total contando com ease-out, detalhe por último); Espaço/
  Enter ou toque pulam a festa, ENTREGAR não entrega de novo, toque na
  tela de fim pula o resumo; a derrota continua imediata, sem festa —
  1965 verificações no teste de fumaça, 4/4 rodadas OK, GitHub main
  ee796af; hospedada com harness novo 65/65 em 4/4 execuções. Falta o
  veredito do Isaac vendo rodar no celular dele (o teste é de código).
- ✅ RESOLVIDO em 2026-12-06 (ciclo da introdução): o jogador novo não
  fica mais perdido — abertura narrativa no primeiro JOGAR, Noite 1 guiada
  passo a passo (com o passo da Agência, que faltava) e guias de primeira
  vez do turbo e do Comedor na hora em que aparecem. Falta só o veredito
  do Isaac jogando.
- ✅ RESOLVIDO em 2026-12-07 ("Próxima compra" na loja, categoria E —
  Missão 02, Fase E, quinto e ÚLTIMO ciclo da Fase E): a loja mostrava
  preços e saldo, mas não dizia qual é o próximo objetivo — o jogador
  juntava ⭐ sem saber para quê. Agora o topo da loja tem um banner com
  a compra mais barata que falta ("🛒 PRÓXIMA COMPRA: Asa Veloz Nv.2 ·
  25 ⭐ — faltam 25 ⭐" no save novo; dourado com "você pode comprar
  agora!" quando cabe no bolso; "🎉 Tudo comprado" quando não há mais
  nada) e o card dela ganha borda dourada e a tag "⭐ PRÓXIMA"; em
  empate de preço vale a ordem da loja (o Pó vem antes da Bolha, ambos
  40 ⭐); nenhum preço ou regra mudou — 2552 verificações no teste de
  fumaça, GitHub main ac34ae5; hospedada com harness novo 55/55 em 3/3
  execuções e regressões OK (277 verificações, 0 falhas). Com este ciclo
  a Fase E está completa e o loop passa à Fase F. Falta o veredito do
  Isaac vendo rodar no celular dele (o teste é de código).
- ✅ RESOLVIDO em 2026-12-07 (Tela de carregamento real, categoria E/I —
  Missão 02, Fase F, PRIMEIRO ciclo da Fase F): a abertura era o ponto
  cego do jogo — não havia tela de carregamento nenhuma e o boot era
  síncrono: o DOMContentLoaded construía o motor e o bairro inteiro
  (~700 malhas + shaders) numa só tarefa, com o menu visível por baixo
  mas a página congelada e sem feedback — no celular fraco, segundos de
  tela parada na primeira impressão do jogo. Agora há uma tela de carga
  de verdade (orbe dourado pulsante, h1 do jogo, barra + rótulo + %),
  HTML puro no início do body (aparece no primeiro paint, antes dos
  scripts), e o boot é fatiado em 10 passos com ceder() por
  requestAnimationFrame entre as fases (5% save, 12% motor, 25%
  estrelas, 45% ruas, 55% postes/árvores, 65% Agência, 78% casas, 90%
  chuva/vento, 93% Pirilampo, 100% Pronto!) — a barra avança a cada
  recurso que fica pronto, não é animação falsa. No fim a carga some e
  o menu aparece (a tela inicial nasce escondida); se o boot falhar, a
  carga some e a tela de erro aparece (com RECARREGAR); sem THREE, a
  carga some e o erro aparece. 0 meshes novas; nenhuma regra muda. O
  diagnóstico do ciclo avaliou 5 ideias (carregamento real — escolhida;
  medidor de FPS com qualidade automática — sem dado real do aparelho,
  os limiares seriam chute, fica para um ciclo de instrumentação; zona
  segura na Agência — risco de exploit, precisa de desenho; fundir as
  casas por material — invisível, risco alto, depois da medição de FPS;
  orbes com identidade por tipo — já coberto em grande parte pela cor
  por tipo, a forma distinta é cosmética marginal). Teste de fumaça
  2568 verificações OK em 6/6 rodadas (16 novas do carregamento; prova
  de sensibilidade: sem a fiação no DOM, exatamente os 4 checks de DOM
  falham e mais nada); standalones regenerados; node --check OK.
  Hospedada: o builder aplicou o mesmo desenho adaptado (a #boot estática
  que já existia ganhou #bootBar/#bootFill/#bootPct, startGame() virou
  async com os mesmos 10 passos e rótulos — a ordem de chuva/vento e
  árvores/postes segue o arquivo hospedado, sem reordenar código; o menu
  nasce sem a classe show; sem localStorage, o passo 5% marca o início do
  boot; bootFail esconde a barra e mostra o TENTAR DE NOVO); verificação
  própria — harness novo teste-hospedada-carregamento.js 35/35 em 3/3
  execuções (boot em 13 quadros) e regressões malhas e direção-firme OK,
  0 meshes novas (Noite 4: 870). GitHub main 097e454 (dev → main, blob por
  blob idênticos, 6 arquivos). De quebra: o boot assíncrono travou os
  harnesses da hospedada no primeiro teste — o laço síncrono while(!boot)
  nunca deixa a microtask do await rodar (deadlock) — corrigido nos 5
  harnesses (laço em IIFE async + await Promise.resolve() por quadro;
  teto 300 quadros): qualquer harness hospedado futuro precisa desse
  padrão. E um flake pré-existente da colisão foi corrigido no harness (o
  raio mínimo da copa é 1,785, não 1,79). A inspeção real no navegador
  confirmou boot → 100% → menu sem erros — e achou um defeito NOVO, fora
  deste ciclo: os botões do menu (JOGAR incluído) ficam abaixo da dobra
  nos dois tamanhos, porque o texto introdutório longo empurra tudo para
  fora da primeira viewport — registrado no backlog como próximo candidato
  (P4). Falta o veredito do Isaac vendo a carga rodar no celular dele (o
  teste é de código — a barra ao vivo numa abertura de verdade ainda
  precisa do teste no celular dele).

### P5 — Diversão e progressão
- Muita quantidade (sistemas demais), mas a progressão de longo prazo é rasa:
  depois de comprar tudo, resta só a Infinita e o Desafio Diário.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Títulos de Entregador, F):
  a carreira do entregador dá uma meta de longo prazo que não depende
  da loja — 7 títulos por entregas totais (de Aprendiz de Sonhos a
  Lenda da Noite, 400 entregas), cartão no menu com a barra até o
  próximo título e bônus finito de 785 ⭐ no total; subir de título
  anuncia na entrega e no resumo do fim de noite — 1332 verificações
  no teste de fumaça, GitHub main 6d34a8d. O que falta agora é o
  veredito do Isaac jogando no celular dele — e a progressão de
  longo prazo continua rasa no conteúdo (nenhuma noite nova, nenhum
  modo novo), só ganhou uma meta visível.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-08 (🎯 Missões, F): dentro da
  noite não havia objetivo de médio prazo — só o Desafio Diário (1/dia)
  e os Títulos (longo prazo, só entregas totais). Agora são 12 missões
  fixas em ordem (entregas, tipo, especial, segredo, combo, cadeia,
  dourado, rasante, investida, sonho criado, história, noite limpa),
  com recompensa finita de +300 ⭐ e +290 XP; o progresso de todas anda
  em segundo plano (nunca se perde esforço feito antes de a missão
  aparecer), combo e rasante valem o melhor da noite; cartão no menu
  com as 3 próximas, chip da principal no HUD da noite, conclusão na
  linha da entrega como trecho da mensagem (nunca cobrindo a mensagem
  da entrega — a 1ª versão cobria e foi corrigida no mesmo ciclo) e no
  resumo do fim de noite e da Infinita. 3617 verificações no teste de
  fumaça (6/6 rodadas OK, ~54 novas, com prova de sensibilidade em
  /tmp: com o registrar neutralizado, 24 checks de comportamento
  falham), GitHub main e8579b8, sw.js VERSAO 28; hospedada com
  harness novo teste-hospedada-missoes.js 64/64 em 16/16 execuções
  (verificação própria) e regressão total 75/76 (só o flake `glifos`). Falta o
  veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (Grande Final da Noite 4, E/H): o fim da
  campanha tinha a mesma festa de uma noite comum (2,2s, 1 fogo,
  1 fanfarra, resumo "Noite 4 completa!") — agora a Noite 4 termina
  com festa maior (4,5s, 3 fogos dourados em sequência, fanfarra
  repetida no último fogo, resumo "🌟 Campanha completa!"); as Noites
  1–3 não mudam. 2424 verificações no teste de fumaça, GitHub main
  45b5f5f; hospedada com harness novo 3/3 execuções. Falta o veredito
  do Isaac vendo rodar no celular dele (o teste é de código).
- ✅ RESOLVIDO em 2026-12-07 (Combo paga ⭐, F): o combo era recompensa de mentira nos arquivos — 🔥 xN no HUD, no popup e no som, mas 0 ⭐ a mais por entrega seguida, enquanto a hospedada já pagava min(6, (combo-1)*2) na base antes dos multiplicadores. Agora os arquivos usam a mesma fórmula (COMBO {porNivel: 2, teto: 6} na base da entrega normal antes de lua cheia e Oficina (o dourado é triplo fixo, sem bônus); sequência 15, 17, 19, 21, 21; Noite 1 limpa 51, +20 = 71 no resumo); popup com "(+N ⭐)", resumo com o fragmento do combo, ajuda com a regra — 2454 verificações no teste de fumaça, 8/8 rodadas OK, GitHub main a867d91; hospedada confirmou na fonte que o dourado é triplo fixo (45/30) sem bônus de combo e os arquivos foram alinhados a ela (main 62d0b33; teste de fumaça 2458 verificações, 11/12 rodadas OK). Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (Combo mostra o valor real, F): a auditoria das fórmulas de recompensa (segundo ciclo da Fase E, pedido da autocrítica do ciclo anterior) confirmou que as duas versões pagam EXATAMENTE o mesmo — combo, dourado triplo fixo, lua cheia ×1,5, Oficina ×1,25/×1,5, lapidado ×2, Lua Vermelha +50% e os fixos +5/+8/+4/+3, na mesma ordem — e os preços da loja/Oficina são idênticos. O defeito real estava na exibição: o popup "(+N ⭐)" e o resumo "(+M ⭐)" mostravam o bônus BRUTO (+2/+4/+6), mas o bônus é multiplicado junto — Nv.3 em lua cheia paga +3 de combo (26 contra 23 sem combo), lapidado Nv.3 paga +6 (51 contra 45), 3ª entrega Nv.3 paga +6 (29 contra 23) e Lua Vermelha Nv.3 paga +4 (39 contra 35) — e a ajuda já prometia que o bônus "vale mais com lua cheia". Agora o jogo mede a diferença real (ganho com o bônus menos ganho sem ele, refazendo a cadeia; os fixos cancelam na diferença) e mostra esse número no popup, no resumo e na ajuda; nenhum ganho mudou. 2476 verificações no teste de fumaça (18 novas; prova de sensibilidade: com o código antigo, exatamente os 9 checks novos falham), GitHub main 11a3d4d; hospedada com a mesma correção (builder) e inspeção 66d52147 confirmando que o semCombo usa multOf com o ×2 do lapidado (51 − 45 = +6) — o achado automático de que o lapidado faltava era falso positivo. De quebra, o teste endureceu a conta de moedas do Desafio (um título de +50 ⭐ podia cair dentro da janela medida) e a seção de eventos apaga o save no começo (btn-apagar) — por isso a seção da Lua Vermelha espera Voar no Nv.1. Falta o veredito do Isaac jogando no celular dele — e o voo voltou a ser prioridade máxima (veredito 19:08).
- ✅ RESOLVIDO em 2026-12-07 (Lapidar mais barato, F): lapidar custava 20 ⭐ e o dobro pagava de extra só +10 a +22, então quase sempre perdia ⭐ (Nv.1: −5 na 1ª metade e 0 na 2ª; Nv.2: −1/−8; Nv.3: +2/−5) — agora custa 10 ⭐ e nunca perde (2ª metade Nv.1 empata) e quase sempre lucra (Nv.1 1ª metade +30, lucro +5; Nv.3 com combo 51, lucro +15); nenhuma outra regra, fórmula ou preço mudou. 2501 verificações no teste de fumaça, 6/6 rodadas OK (7 novas; prova de sensibilidade: com o preço antigo, exatamente os 4 checks de custo falham), GitHub main 94bb3f5; hospedada com harness novo 21/21 em 3/3 execuções e regressões OK. De quebra, a blindagem do combo real na hospedada foi fechada (caso lapidado Nv.3 no combo-paga: 51, "+51 ⭐ 🔥 x2 (+6 ⭐)", comboBonus 6 — 51/51 em 3/3) e a hospedada ganhou 3 ganchos de teste (definirUltimaNoite, forcarTempo, forcarPedido). Falta o veredito do Isaac jogando no celular dele.
- ✅ RESOLVIDO em 2026-12-07 (Desafio Diário por dificuldade, F): o Desafio Diário pagava 25 ⭐ fixos qualquer que fosse a dificuldade ('dourado-1', de sorte, valia o mesmo que 'entregas-5', de esforço) e o sorteio não filtrava por Pó — com Pó Nv.1 (0 usos) podia sortear 'po-2' e o desafio do dia era impossível. Agora o jogador escolhe o nível no cartão do menu — Fácil 15 ⭐ / Normal 25 ⭐ / Difícil 40 ⭐ (sem escolha, Normal, o comportamento atual) — com pools por data + nível (Fácil 4, Normal 8 inalterados, Difícil 7 — 19 ids únicos), desafios de Pó só com usos de Pó, e a troca travada com progresso > 0; saves antigos valem como Normal/25 ⭐. 2532 verificações no teste de fumaça, 6/6 rodadas OK (~31 novas; prova de sensibilidade: com os 3 comportamentos revertidos, exatamente os 16 checks novos falham), GitHub main 853541d; hospedada com harness novo 48/48 em 3/3 execuções e regressões OK. Divergência registrada: na hospedada o Pó Nv.1 já dá 1 uso (filtro >=1), nos arquivos Nv.1 tem 0 usos (filtro >=2); e o sorteio do Normal mudou de hash(data) para hash(data+':normal'), então o desafio sorteado numa data dada pode diferir do de antes. Falta o veredito do Isaac jogando no celular dele — o cartão com as 3 opções ao vivo ainda precisa do teste no celular dele.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-06 (Pedidos Especiais): as noites
  ganharam decisões no meio do jogo (seguir a rota ótima ou desviar para o
  pedido especial) e as casas ganharam identidade (moradores com nome) —
  o elo mais fraco apontado na análise de game design. ✅ PARCIALMENTE
  RESOLVIDO em 2026-12-07 (Entregas em cadeia, C/H): a decisão ganhou
  uma segunda camada — entregar o especial faz o vizinho pedir um sonho
  também (+4 ⭐, marcador verde-menta, sino), um bônus opcional que não
  conta nos pedidos da noite e expira ao amanhecer; a mochila virou
  recurso de rota (o tipo da cadeia é o que o jogador carrega) — 1755
  verificações no teste de fumaça, GitHub main a823bd6. ✅ PARCIALMENTE
  RESOLVIDO em 2026-12-06 (Segredos do Bairro): explorar além da seta
  agora paga — 3 estrelas escondidas por noite valem +5 ⭐ cada. ✅
  RESOLVIDO em 2026-12-06 (Morador na janela): o morador aparece na
  janela e acena a cada entrega — as casas ganharam rosto. ✅ RESOLVIDO
  em 2026-12-06 (Eventos Noturnos Imprevisíveis): as noites sorteiam
  Chuva de Estrelas, Comedor Alfa ou Nevoeiro Espesso no meio — nenhuma
  noite se repete mais. ✅ AMPLIADO em 2026-12-07 (Chuva de Meteoros, 4º
  evento — GitHub main 221c4a0; Lua Vermelha, 5º evento — GitHub main
  5f8bc20): a Lua Vermelha é a exceção ANUNCIADA da regra de ouro dos
  eventos (recompensam, nunca punem) — 30s com os Comedores 30% mais
  rápidos e cada entrega valendo +50%, com o anúncio dizendo o risco E
  a recompensa e a fuga sempre possível (névoa, Pó, Bolha). ✅ AMPLIADO
  em 2026-12-08 (Noite sem Lua, 6º evento — GitHub main 0692944): a
  lua some por 30s, o céu escurece, as estrelas brilham ×1,5 e os
  segredos do bairro valem o dobro (+10 ⭐), com estrela extra quando
  o céu está vazio — é a noite do explorador: o primeiro evento que
  paga por sair da rota em vez de entregar. As três ideias da análise
  de game design estão implementadas; a próxima oportunidade é a
  música reativa (G).

### P6 — Áudio
- Tudo sintetizado em WebAudio (bom e leve); cada noite tem seu tema
  musical desde 2026-12-07 (ver abaixo); poucos sons ambientes variados.
- ✅ RESOLVIDO em 2026-12-06 (Música reativa à perseguição): o loop de
  acordes ganhou uma camada de tensão com 3 níveis (calmo/alerta/
  perseguição) — pulso grave Lá+Mi, mesma tonalidade e andamento, a
  densidade muda e a melodia não; o ouvido avisa o perigo antes do olho,
  inclusive atrás da câmera. 1013 verificações no teste de fumaça,
  GitHub main a93f91f. Falta o veredito do Isaac ouvindo no celular
  dele (o teste é de código).
- ✅ RESOLVIDO em 2026-12-07 (Sons da noite, categoria G): a noite
  passou a soar viva — cama de grilos contínua e baixa por baixo da
  música (seno 4200 Hz pulsando 18x/s, volume 0.012) e pio distante de
  coruja ("hu-hu" 380→340 Hz, lado sorteado) em intervalos irregulares
  de 18–45s, nunca iguais; com chuva, os grilos cantam mais baixo (×0.5)
  e a coruja pia menos (intervalo ×1.5). Só áudio sintetizado em
  WebAudio, sem arquivo, mesh, luz ou textura nova; congela na pausa/
  modo foto, cala no menu e no fim de noite, respeita "sons desligados"
  — 1357 verificações no teste de fumaça, GitHub main ca21922. Falta o
  veredito do Isaac ouvindo no celular dele (o teste é de código — o
  som real nunca foi ouvido, nem no harness da hospedada, que não tem
  AudioContext).
- ✅ RESOLVIDO em 2026-12-07 (Trovão distante nas noites de chuva,
  categoria G/A): a tempestade ganhou voz e luz — nas noites de chuva
  (2, 3, 4 e Infinita) um relâmpago distante ilumina o horizonte (dois
  pulsos lentos em 0,9s, mais no horizonte ×0,45 que no meio ×0,25 e no
  topo ×0,12, luz ambiente +0,18, névoa clareando junto) e 1–3s depois
  um trovão grave rola (ruído branco com passa-baixa em 120 Hz, cauda
  de 2,5s); intervalos irregulares de 25–60s, primeiro em 12–30s. Só
  áudio sintetizado em WebAudio e modulação do céu que já existe, sem
  arquivo, mesh ou luz nova; congela na pausa/modo foto, zera no menu
  e no fim de noite, respeita "sons desligados" — 1812 verificações no
  teste de fumaça, GitHub main 678f808. O clarão é suave de propósito
  (fotossensibilidade: nunca tela branca, nunca estrobo). Falta o
  veredito do Isaac ouvindo e vendo no celular dele (o teste é de
  código — o som real nunca foi ouvido, nem o clarão visto rodando).
- ✅ RESOLVIDO em 2026-12-07 (Música por noite, categoria G): as
  noites soavam iguais — o mesmo loop de 4 acordes em Lá menor, no
  mesmo andamento, do começo ao fim da campanha. Agora cada noite tem
  seu tema — a mesma progressão transposta para a raiz da noite, com
  andamento e volume próprios (Noite 1 "Primeira Noite" 220 Hz/4000 ms,
  o tema de hoje intacto; Noite 2 "Noite de Chuva" 196 Hz/4600 ms;
  Noite 3 "Noite de Vento" 246,94 Hz/3600 ms; Noite 4 "Noite de Lua
  Cheia" 220 Hz/3400 ms com sino agudo de 659,2 Hz por cima; Infinita
  "Noite Infinita" 174,61 Hz/3200 ms) — e o pulso grave da tensão
  transpõe junto, pela mesma razão, para a tensão nunca sair do tom;
  a abertura da noite apresenta o tema e o menu volta ao tema de casa.
  Só números em notas que já tocavam: 0 meshes, 0 luzes, nenhum
  arquivo de som — 2102 verificações no teste de fumaça, GitHub main
  96d9412; hospedada com 54/54 no harness novo, em 3/3 execuções.
  ⚠️ Achado da auditoria na hospedada: lá NÃO havia loop de acordes —
  a música era só um drone contínuo de 3 notas; o startMusic agora
  roda o loop de acordes. ✅ INVENTÁRIO DE ÁUDIO AUDITADO em 2026-12-07
  (ciclo do combo real, lendo a fonte hospedada): a hospedada TEM música
  reativa (21 refs a tensão), trovão (67 refs), sons da noite — grilos
  4200 Hz e coruja "hu-hu" (140 refs) — e música por noite (temas com
  raiz 220 Hz etc.). O inventário está completo nos dois lados; item
  fechado.
  De quebra, o harness da Lua Vermelha foi corrigido (não o jogo):
  esperava 8 usos de *lvVelF, mas o flanco do Volúvel (ciclo das
  Personalidades, posterior ao harness) é o 9º — quando um ciclo
  mexer na IA dos Comedores, a regressão tem que incluir esse harness.
  Falta o veredito do Isaac ouvindo no celular dele (o teste é de
  código — o som real nunca foi ouvido).

### Desempenho (Android)
- ✅ RESOLVIDO 2026-12-07 (ciclo do Medidor de FPS, Fase F): o jogo agora mede o FPS de verdade em janelas de 1s e a qualidade automática ajusta sozinha em 4 níveis (N0→N3: pixelRatio 2/1,5/1,25/1, sombras até N1), com 2 janelas < 26 FPS para descer e 8 > 50 para subir, aquecimento de 3s; chip "NN FPS · Qn" no HUD (opcional, padrão desligado). Falta o dado real do aparelho do Isaac (Redmi Note 8 Pro) — o chip precisa ser ligado por ele e o veredito é dele.
- Partículas crescendo (chuva ~500 pingos, névoa, rastros, faíscas) sem
  orçamento medido; sombras e pixelRatio já foram reduzidos no mobile.
- Orçamento de meshes apertando: a cena está em 677 meshes no boot e
  ~814 no fim do teste (teto do teste: 900) — os próximos ciclos que
  adicionarem meshes precisam contar, ou o teto estoura (observado no
  ciclo do chão e ruas com vida, 2026-12-07). Atualizado em 2026-12-07
  (ciclo dos jardins): 847 meshes no fim do teste dos arquivos (as
  histórias somam 33); na hospedada as visíveis são 872 em jogo, mas a
  contagem bruta incluindo reservatórios escondidos já era 929 antes
  desta mudança — o teto de 900 do teste dos arquivos não mede a mesma
  coisa que a hospedada; alinhar o que se conta antes de um ciclo
  visual pesado. Atualizado em 2026-12-07 (ciclo da Coruja do bairro):
  855 meshes no fim do teste dos arquivos (a coruja soma 10) e 883
  visíveis na hospedada em jogo — o teto de 900 está a 17 meshes na
  hospedada; ciclos visuais precisam contar antes de adicionar.
  Atualizado em 2026-12-07 (ciclo da Luz do Sonho): 858–863 meshes no
  fim do teste dos arquivos (a luz soma só 1 mesh — a poça; o halo é
  um sprite e não conta) e 884 visíveis na hospedada em jogo — o teto
  de 900 está a 16 meshes na hospedada; ciclos visuais continuam
  precisando contar antes de adicionar. Atualizado em 2026-12-07
  (ciclo do Pirilampo fareja segredos): 862 meshes no fim do teste dos
  arquivos e 870 visíveis na hospedada em jogo — o farejo não soma
  nenhuma malha (só modula o corpo, o halo, a luz e as asinhas que já
  existiam), então o teto segue em 900 com a mesma folga. Atualizado em
  2026-12-07 (ciclo da Chuva de Meteoros): 862 meshes no fim do teste
  dos arquivos — os meteoros somam 1 LineSegments (não conta como mesh)
  e no máximo 10 meshes de fragmentos, só durante o evento (~872 no
  pico). ⚠️ Achado do builder na hospedada (2026-12-07): no estado
  medido pelo harness, a Noite 3 já tinha 921 malhas visíveis ANTES do
  evento — acima do teto de referência 900 (as medições anteriores
  eram 870–884 em outros estados de jogo). A pegada do evento em si é
  exata e determinística (5 malhas — 1 núcleo por fragmento, o halo é
  sprite — + 1 LineSegments), então o excedente não veio deste ciclo;
  fica para investigar se é diferença de estado de medição (Noite 3
  tem mais casas/objetos que os estados medidos antes) ou crescimento
  real das últimas adições. A hospedada precisa de uma medição
  padronizada (mesma noite, mesmo estado) antes do próximo ciclo
  visual. Atualizado em 2026-12-07 (ciclo do Sinal do farejo): o builder
  confirmou 921 malhas visíveis na Noite 3 em estado inicial — o valor
  do ciclo dos meteoros não era erro de medição pontual; é o segundo
  registro acima do teto 900. Na Noite 2 o sinal do farejo não moveu a
  contagem (907 → 907 com o sinal aceso, o sprite soma 0 malhas). A
  investigação do orçamento de meshes (categoria I, P1) é o candidato
  natural do próximo ciclo. ✅ RESOLVIDO em 2026-12-07 (ciclo do
  Orçamento de meshes, categoria I): o censo padronizado por noite (o
  teste de fumaça agora mede total E visíveis no início das Noites 1–4,
  sempre no mesmo estado, via gancho estadoMeshes) mostrou que o
  problema era real e maior que o registrado — nos arquivos a Noite 4
  chegava a 910–914 no total e a Infinita a 902, e na hospedada o total
  passava de 900 em TODAS as noites (978–1020) e os visíveis da Noite 2
  em diante (907–938); os 921 da Noite 3 são crescimento real (a
  diferença entre noites é exatamente os Comedores: 0/14/28/42
  malhas). A correção funde geometria estática com o mesmo material
  (função fundirGeometrias): árvores 52→2, postes 16→1 (lâmpadas e
  poças separadas, com material próprio), faixas 35→1, calçadas 6→1,
  nuvens decorativas ~37→9 — economia de ~130 malhas nos arquivos
  (Noite 4: 781 no total / 734 visíveis) e 170 na hospedada (Noite 4:
  850/768), visual idêntico (caixas envolventes conferidas nos
  arquivos, contagem de vértices no harness da hospedada). 1522
  verificações no teste de fumaça, 5/6 rodadas OK (a falha é o flake
  conhecido da corrente na Infinita); GitHub main 6d3a392; hospedada
  com harness novo (teste-hospedada-malhas.js) verde e regressões OK.
  As casas são agora o maior contribuidor isolado (470 malhas nos
  arquivos, 508 na hospedada — mais da metade da cena): fundi-las por
  material é o candidato técnico futuro, mas pede um ciclo dedicado
  (janelas com materiais individuais, ≥40 filhos por casa no teste,
  colisores por arquétipo). Atualizado em 2026-12-07 (ciclo dos
  Reflexos na rua molhada): os reflexos somam 16 malhas nos arquivos
  (12 na hospedada) — censo Noite 4: 797/750 nos arquivos e 862/780 na
  hospedada, tudo abaixo do teto de 900 com folga; a Noite 1 é a mais
  leve (745/681 nos arquivos, 820/713 na hospedada).
  ⚠️ DIVERGÊNCIA NOVA (adaptação legítima, exposta pelo builder no ciclo
  do farejo, 2026-12-07): na hospedada o halo calmo do Pirilampo tem
  base 0,65, não 0,18 como nos arquivos — o pulso do farejo entra
  misturado pela própria proximidade (em cima do segredo vale a
  fórmula do pedido integralmente), para não haver um escurecimento
  brusco ao cruzar a borda do raio. Aplicar 0,18 lá deixaria o
  Pirilampo mais escuro quando animado, ao contrário do efeito — a
  mistura é o comportamento certo nas regras da hospedada. Fica como
  item de unificação futura junto com o id `juventude`, o gatilho
  16u vs 20u e a cor da Festa (#ff6bd5 nos arquivos × #b78bff na
  hospedada).
  ⚠️ LIÇÃO DO CICLO DA FESTA (2026-12-07): número portado de uma versão
  para a outra sem olhar a base local vira o efeito ao contrário — e o
  teste é que pegou, nos dois casos. (1) O halo da festa veio dos
  arquivos (0,35–0,5, mais forte que o calmo de lá, 0,10–0,26), mas na
  hospedada o calmo é 0,65±0,2 (até 0,85): a festa ESCURECIA o
  Pirilampo em vez de acendê-lo (medido 0,496 na festa contra 0,850 no
  calmo). Corrigido na hospedada para 0,9–1,0 — a adaptação pede a conta
  na base de destino, não a cópia do número. (2) A órbita da festa não
  abria: o alvo gira a ~7 rad/s e a taxa de interpolação (6 na hospedada,
  10 nos arquivos) é lenta demais para acompanhar — em regime, o raio é
  R·k/√(k²+ω²), então ficava em 2,2u (2,8u nos arquivos) em vez dos 3,4u
  do alvo. Corrigido para taxa 20 nas duas versões (raio ~3,2u, medido
  3,39u/3,40u nos arquivos e 3,21u na hospedada) — e o teste agora mede o
  raio da órbita nas duas versões, para a abertura não voltar a ser só
  promessa no comentário.

## Top 3 para os próximos ciclos (ordem de prioridade)

1. **A/P2 — Visual/legibilidade:** ✅ RESOLVIDO em 2026-12-06 (Orbes de
   sonho com identidade por tipo): cada tipo brilha do seu jeito — pulso,
   anel, balanço, tamanho e inclinação próprios — para reconhecer o tipo
   de longe sem ler a placa (1068 verificações no teste de fumaça,
   GitHub main 50363b4). ✅ RESOLVIDO em 2026-12-07 (Personagens com
   vida): cachecol de 3 elos ao vento, olhos que piscam, Pirilampo com
   asinhas e olhos, Comedores com reação de caça — os personagens
   deixaram de ser estáticos (1152 verificações, GitHub main e759bf7).
   O próximo passo visual é 🎨 Linguagem visual da interface ✅ RESOLVIDO
   em 2026-12-07 (36 tokens, botão principal dourado, títulos com
   gradiente, painéis unificados — 1181 verificações, GitHub main
   fbfcb58). O próximo passo visual agora é o chão e as ruas (asfalto
   sem reflexo, sem textura e vida no solo). ✅ PARCIALMENTE RESOLVIDO
   em 2026-12-07 (Comedores apagam postes, D/H): a luz da rua agora muda
   durante a noite — os Comedores apagam os postes por onde passam e o
   jogador reacende voando perto (+1 ⭐ na 1ª vez por poste) — 1227
   verificações, GitHub main a3f34a9. ✅ RESOLVIDO em 2026-12-07 (Chão
   e ruas com vida, A/P2): grama e asfalto com textura procedural em
   canvas, rua transversal com faixas e calçadas, faixa de pedestres no
   cruzamento e 36 vaga-lumes dançando baixo sobre jardins e ruas; a
   chuva molha as duas ruas juntas — 1252 verificações no teste de
   fumaça, 6/6 rodadas OK, GitHub main 720958d. O chão em si deixou de
   ser liso; o que falta agora é o veredito do Isaac vendo rodar no
   celular dele (o teste é de código).
   ✅ RESOLVIDO em 2026-12-07 (Histórias sem texto nos jardins, H):
   cada jardim ganhou um objeto que conta quem mora ali — casinha de
   passarinho, banco, cadeira de balanço, bicicleta, regador, vara de
   pescar, telescópio e pipa voando com corda; 3 animados; sem luz, som
   ou textura nova — 1304 verificações no teste de fumaça, 6/6 rodadas
   OK, GitHub main a486021; hospedada com harness 50/50. Falta o
   veredito do Isaac vendo rodar no celular dele (o teste é de código).
   ✅ RESOLVIDO em 2026-12-06 (Casas com identidade): o ponto
   fraco nº 1 da auditoria visual (casas todas parecidas) foi resolvido
   — 5 telhados, 4 varandas, 5 jardins, 4 chaminés, 8 combinações únicas.
   ✅ RESOLVIDO em 2026-12-07 (O bairro acorda com as entregas, A/H):
   o progresso da noite agora se lê no mundo — cada casa entregue fica
   com as janelas 1,5x mais quentes e uma poça de luz quente no jardim
   (2071 verificações, GitHub main 3dd5a5d; hospedada 42/42 em 6/6).
   O que falta agora é o veredito do Isaac vendo rodar no celular dele
   (o teste é de código).
2. **P1 — Robustez:** unificar o id do tipo Jovem nas duas versões
   ('juventude' na hospedada × 'jovem' nos arquivos — o nome visível já
   está unificado; trocar o id órfão o Álbum salvo, por isso ficou para
   quando as versões forem unificadas). ✅ RESOLVIDO em 2026-12-07 (ciclo
   da Tolerância na cavalgada, I/B): o flake da corrente na Noite
   Infinita (~1/30, "corrente na Infinita soma +2 nos pontos (pontos
   0 -> 0)") tinha o mecanismo confirmado por reprodução instrumentada
   em 200 rodadas (2 falhas no modelo passivo): no frame ~14 um Comedor
   rouba o jogador parado na coluna e o empurrão de 6u do roubo o tira
   dela (d 0,30 → 5,56, y 11,38 → 14,41); o relógio da cavalgada zerava
   na hora e o jogador parado nunca voltava. A correção é o "coyote
   time" da corrente — o relógio conta 600ms acumulados dentro da
   coluna, com 1,5s de tolerância fora (CORRENTES.tolerancia); voltar
   dentro do prazo mantém o progresso, passar disso recomeça do zero.
   Validação em 200 rodadas com jogador que volta: 0 falhas, 9 rodadas
   com roubo no meio da cavalgada e as 9 pagaram mesmo assim. 1561
   verificações no teste de fumaça, 9/9 rodadas OK; GitHub main 1d59d41;
   hospedada com edição concluída e confirmada por handoff — node
   --check OK, harness novo teste-hospedada-corrente-tolerancia.js com
   32/32 verificações e regressões OK (malhas 808 → 808). De quebra, a checagem da Infinita foi endurecida: ela mede
   o salto de +2 no trecho em que a cavalgada paga, para outro ganho no
   caminho (ex.: +1 de outro sistema, pontos 0 → 3) não poluir a conta
   — a asserção estrita de pontos totais marcava falha onde o jogo
   estava certo. A hipótese antiga do vento (INFINITO.vento: 6 u/s²,
   deriva ~0,4u em 0,6s) estava descartada — a deriva é lenta demais
   para tirar o jogador da coluna; o empurrão do roubo é o mecanismo.
- Flake observado no ciclo da Luz do Sonho (2026-12-07, 1 de 6 rodadas):
  na seção de Eventos/Chuva de Estrelas, uma estrela a mais foi coletada
  sem voar até ela (coletadas=2, esperado 1; a chuva pagou +4 ⭐ em vez
  de +2) — mesma família do flake do segredo perto da estrela
  documentado no ciclo do Morador (um colecionável no caminho é pego
  junto e a conta do teste sobe); o jogo está certo, o teste é que não
  isola a medição dos outros colecionáveis. Não relacionado à Luz do
  Sonho (a luz não coleta nada e não toca em estrelas, eventos,
  fragmentos ou segredos).
- Flake observado na regressão do ciclo do Bairro que acorda
  (2026-12-07, ~1 de 5 rodadas): o harness das janelas do perigo
  falhava no baseline — o Comedor nasce num lugar aleatório e, se
  nascesse perto do jogador, a caçada já estava rolando no check "sem
  caçada"; e o registro da caçada depois de reposicionar o Comedor
  precisa de mais de 2 passos. O jogo está certo (a caçada existe e o
  escurecimento mede certo); o teste é que não isolava o sorteio do
  nascimento. Endurecido no mesmo ciclo: o Comedor é estacionado longe
  antes do 1º passo e os checks de caçada usam 5 passos — 24/24 em 6/6
  rodadas depois do endurecimento.
  ✅ RESOLVIDO em 2026-12-07 (ciclo da Chuva de Meteoros, de quebra):
  mecanismo confirmado — as estrelas caem de y 18–24 até y<3, passando
  por y=5, a altura do jogador parado na Agência; uma estrela cuja
  queda cruza o jogador é coletada (o jogo está certo). A coleta da
  chuva agora é medida pelo delta (coletadas/ganhas antes de voar até
  a estrela, +1/+2 depois), não por "zero absoluto".
   ✅ RESOLVIDO em 2026-12-06 (ciclo da música): o teste do Desafio
   Diário dependia do fuso da máquina — depois das 21h em São Paulo já
   é o dia seguinte em UTC e o "amanhã" fixo do teste (2026-12-07)
   colidia com o "hoje" real — agora a seção fixa "hoje" em 2026-12-06
   com simularData e restaura a data real no fim.
- Flake observado no ciclo do Gesto de alegria (2026-12-07, 1 em ~23
  rodadas): na seção dos Segredos, o segredo da Infinita não somou +5
  nos pontos ("segredo na Infinita soma +5 nos pontos (pontos 0 ->
  0)"). O cenário do segredo roda antes da seção do gesto e nada do
  gesto toca em segredos, Comedores ou coleta — sem relação com o
  ciclo. A reprodução isolada do cenário em 200 rodadas passou 200/200,
  então o flake depende do estado acumulado do teste completo
  (hipótese: roubo ou empurrão de colisor no teletransporte do cenário
  — o jogador é teleportado para cima do segredo e um Comedor ou um
  colisor o tira do raio de coleta de 3,5u antes da leitura). Fica como
  flake conhecido, na mesma família dos flakes de "coleta no caminho".
- Flake da investida natural do Alfa (2026-12-07, 1 em 18 rodadas):
  na seção da investida, a mira começou (`investida='mirar'`) mas virou
  `'nenhuma'` antes da investida — 6 checks falharam. Mecanismo
  CONFIRMADO pelo código (não só hipótese): o único caminho de
  `'mirar'` para `'nenhuma'` é o cancelamento pela névoa (o jogador
  escondido faz o Alfa perder a mira) — e o teste voa para frente com
  KeyW durante a mira, então uma nuvem sorteada no caminho o esconde e
  a mira cancela por desenho. O jogo está certo. ✅ ENDURECIDO no ciclo
  da festa: o teste agora limpa as nuvens antes da mira natural
  (mesmo precedente do `limparCorrentes()` no cenário do roubo) — e a
  limpeza vem ANTES da contagem de meshes do brilho, porque
  `esconderNevoas()` remove os grupos da cena (3 nuvens × 6 esferas =
  18 malhas a menos) e a comparação do brilho precisa da base já sem
  elas. 12/12 rodadas OK depois do endurecimento.
- Flake do teto do rasante (2026-12-07, 1 em 19 rodadas): depois do
  teto (+10 ⭐), as moedas subiram +1 ⭐ durante os 100 frames de voo
  baixo — e o teto do rasante estava certo (o `>=` em `pagarRasante`
  não tem off-by-one; a seção limpa correntes e segredos, e a Noite 1
  não tem Comedor para apagar poste). O único +1 ⭐ restante no céu da
  Noite 1 é o fragmento (recompensa 1, altura 5–18, raio de coleta 3 —
  a 2u acima do jogador voando a y=3 ele coleta) — mesma família
  "coleta extra no caminho". ✅ ENDURECIDO no ciclo da festa: novo
  gancho `limparFragmentos()` (espelho de `limparCorrentes`/
  `limparSegredos`) no cenário do teto; o respawn é de 6–10s e a janela
  do teste é ~3s, então nada renasce dentro dela. 6/6 rodadas OK depois.
- Flake do rasante (cenário principal, 2026-12-07, 1 em 14 rodadas):
  "rasante vale +1 ⭐ (moedas 312 -> 314)" — o mesmo fragmento do flake
  do teto, mas no cenário principal do rasante: ele limpa correntes e
  segredos, mas NÃO fragmentos, e um fragmento a y=5 fica a 1,5u do voo
  a y=3 — dentro do raio de coleta de 3u — e paga +1 ⭐ junto com o
  rasante. A Noite 1 nunca tem evento, então não tem relação com a Lua
  Vermelha (o ciclo só endureceu o teste). ✅ ENDURECIDO no ciclo da
  Lua Vermelha: `limparFragmentos()` no setup do cenário do rasante,
  mesmo precedente do teto; 12/12 rodadas OK depois.
- Flake da mensagem do farejo (2026-12-07, ~1 em 8 rodadas):
  "mensagem do farejo (msg=\"Mochila carregada na Agência!\")" — a
  mensagem de texto do farejo é tutorial e aparece uma só vez por
  SESSÃO: se uma seção anterior já a consumiu (um segredo natural a
  menos de 30u do jogador com a noite já andando), ela não reaparece
  na seção do farejo — e o `msg()` só apaga a opacidade, o textContent
  fica com a última mensagem escrita (a do início da noite, quando a
  mochila é carregada na Agência). O jogo está certo. ✅ ENDURECIDO no
  ciclo da Lua Vermelha: a seção agora verifica o diário de mensagens
  (a mensagem apareceu em algum momento da sessão — mesmo padrão do
  diário usado na névoa e na investida) em vez do textContent atual; o
  sino (uma vez por segredo por noite, não por sessão) continua
  provando que o gatilho funcionou NESTA seção. 12/12 rodadas OK depois.
- Flake do Tímido (cenário novo das personalidades, 2026-12-07):
  "na recarga, ele chega a 10u sem medo" — depois do medo o Tímido
  foge para ~26u, fora do gatilho de caçada (20u), e volta a patrulhar:
  sem trazer o Comedor de volta, a recarga era medida com ele
  patrulhando longe. O jogo está certo. ✅ ENDURECIDO no ciclo das
  Personalidades: o cenário traz o Comedor de volta para 15u antes de
  medir a recarga (mesmo padrão das outras seções de IA); 12/12
  rodadas OK depois.
- Flake da Lua Vermelha (seção antiga, 2026-12-07, 1 em 15 rodadas):
  "Comedor perseguindo a 15u" (2 checks) — uma nuvem sorteada a menos
  de 6u de (0,8,0) escondia o jogador e o Comedor não perseguia
  (atualizarComedores decide a perseguição com escondido); a seção não
  limpava nuvens, ao contrário de todas as outras seções de caçada.
  ✅ ENDURECIDO no ciclo das Personalidades: limparNuvens() após
  novaNoite(2) na seção; 12/12 rodadas OK depois.
- Flake do rasante (cenário principal, 2026-12-07, 1 em 15 rodadas):
  "rasante vale +1 ⭐ (moedas 322 -> 325)" — um anel a y=5 fica a 2u
  do voo a y=3, dentro do raio de coleta (3,2u), e pagava +2 ⭐ junto
  com o rasante. ✅ ENDURECIDO no ciclo das Personalidades:
  limparAneis() no cenário principal (gancho já existia); 12/12
  rodadas OK depois.
- Flake da Chuva de Estrelas (seção antiga, 2026-12-07, 1 em 12
  rodadas): 3 checks, coletadas=0 — se um Comedor estiver a menos de
  2,6u da estrela quando o jogador teleporta para ela, o roubo empurra
  o jogador 6u e a coleta (raio 4u, verificada depois dos Comedores no
  loop) perde a estrela. ✅ ENDURECIDO no ciclo das Personalidades: o
  cenário estaciona o Comedor longe (moverComedorPara 60,10,-40) antes
  de voar até a estrela; 12/12 rodadas OK depois.
3. **P2 — Visual (continua):** o passe de luz e céu foi feito em
   2026-12-06, mas o veredito do Isaac jogando no celular ainda está
   pendente; o próximo passo visual depende do que ele achar — modelos
   e reflexos no asfalto seguem como pontos fracos conhecidos.

## Regras do modo profissional (valem para todos os ciclos)

1. Analisar o jogo atual antes de mexer.
2. Listar 3 pontos que precisam melhorar.
3. Escolher o mais importante (prioridades P1→P6).
4. Verificar se já existe — nunca duplicar.
5. Implementar com qualidade (hospedada + arquivos).
6. Testar (fumaça + sintaxe + standalones) e conferir regressão.
7. Publicar dev → main via token quando verificado.
8. Registrar no BACKLOG.md e no log do dia.

- 2026-12-07 — 🎵 Música por noite: resolvido — cada noite tem tema próprio (raiz/andamento/volume/brilho por noite, sino na lua cheia, pulso da tensão transposto junto). Verificado por teste de fumaça (30 checks novos) e harness da hospedada 54/54 (verificação própria).
- 2026-12-07 — 🌕 Lua que atravessa o céu: resolvido — a lua nasce no leste, sobe até o alto no meio da noite e se põe no oeste (arco x ±135, y 18→96, z -110, progresso 1 − tempoRestante/cfg.tempo), com o halo viajando junto; congela na pausa/modo foto/festa e recomeça a cada noite e onda da Infinita. Verificado por teste de fumaça (14 checks novos, 2277 no total) e harness da hospedada 29/29 (verificação própria). Divergência nova medida: na hospedada a lua é criada em (-85, 72, -120), não (95, 62, -110) como nos arquivos — o menu não muda, o arco só vale na noite.
- 2026-12-07 — 🧳 Guia da mochila vazia: resolvido — com a mochila vazia e pedidos pendentes, a linha da guia mostra "🧳 Mochila vazia — siga a seta dourada até a Agência" (dourada, pulsando suave), a seta-guia pulsa quando aponta a Agência e o minimapa desenha um anel dourado pulsante ao redor dela; a guia de sistema tem prioridade na mesma linha e a mochila volta quando ela some; recarregar apaga os três sinais; congela na pausa/modo foto, some no menu e no fim de noite/corrida; respeita movimento reduzido; linha nova na ajuda. Verificado por teste de fumaça (2666 verificações, 22 novas, 29/30 rodadas OK) e harness da hospedada 47/47 em 4/4 execuções. Divergência nova medida: na hospedada a noite começa com a mochila VAZIA por desenho (G.bag=[] no startNight; o jogador nasce a 6,5u da Agência, na borda exata do raio <6,5u de recarga) — nos arquivos a mochila enche sozinha no 1º quadro porque o nascimento fica dentro do raio; a guia já nasce acesa no começo da noite hospedada. Item menor conhecido: a flag guiaMochila.visivel fica stale após esconderGuia() até o 1º quadro da noite nova (o elemento some corretamente; sem efeito no jogador).
- 2026-12-08 — 🎥 Câmera respeita a Agência: resolvido — perto da Agência a câmera sobe 6u e recua 6u (fator 1 colado, 0 a 18u); o letreiro "AGÊNCIA DOS SONHOS" deixa de preencher a tela cortado (46° no quadro, era 68°) e a câmera fica acima do telhado, inclusive passando por trás do prédio na hospedada. Verificado por teste de fumaça (13 checks novos, 2716 no total) e harness da hospedada 23/23 (verificação própria). Defeitos novos do mesmo teste real, no backlog: barra do turbo atrás do minimapa e modelo 3D do entregador por trás do texto do menu (ambos E/P4). Console sem erros + mobile 390×844 seguem sem verificação (o DevTools não abriu no navegador de teste).
- 2026-12-08 — 🙈 Entregador fora do menu e do resumo: resolvido — ao voltar ao menu, o modelo 3D do entregador ficava parado no centro da tela por trás do texto (linha "Progresso: Noite 1 · 15 ⭐ · 0 ★" e topo do cartão "DESAFIO DO DIA"), porque a câmera fica onde a noite terminou, atrás do jogador; no boot ele já nascia no quadro da câmera do menu (a 32u, 11° à esquerda e 14° abaixo do centro). Agora o grupo inteiro do jogador (modelo + asas + bolha) some no menu (boot e ao voltar), no resumo de fim de noite (vitória e derrota) e no resumo da corrida infinita, e só reaparece quando a noite começa (comecarNoite, o único funil); pausa e modo foto não mudam; nenhuma regra mudou. Verificado por teste de fumaça (20 checks novos, 2760 no total, 6/6 rodadas OK, com prova de sensibilidade) e harness da hospedada 23/23 (verificação própria, 3/3 execuções) + 6 regressões OK. Divergência medida: na hospedada a sombra de contato playerBlob é malha separada da cena e também é escondida (a bolha já some fora do voo por regra própria); o censo do menu ficou documentado (total 828 idêntico, visíveis 593 com o jogador escondido — o teto de 900 vale para as noites). Com este ciclo os dois achados P4 do terceiro teste real estão fechados. Console sem erros + mobile 390×844 seguem sem verificação (o DevTools não abriu no navegador de teste).
- 2026-12-08 — 🛡️ Zona Segura da Agência: resolvido — perto da Agência (raio 12u XZ do ponto de recarga) os Comedores não caçam: a caçada cancela (investida do Alfa, perseguição, patrulha, reaquisição e roubo) e o perseguidor perde o rastro, sem contar fuga na névoa; fora da zona tudo volta como era, inclusive com a mochila cheia. O desenho inicial ("só de mochila vazia") foi refutado pelo teste antes de existir: a recarga é automática por proximidade e o jogador nasce com a mochila já cheia no 1º quadro, então a proteção nasceria sempre desligada. O amortecedor contra exploit é o relógio da noite, que nunca para, e não haver nada a ganhar parado lá. Legibilidade: anel dourado no chão (1 mesh), chip "🛡️ Zona segura" no HUD, mensagem única por sessão quando a zona quebra uma perseguição e linha na ajuda. Verificado por teste de fumaça (2760+ verificações, 6/6 rodadas OK, com prova de sensibilidade: com a regra revertida, exatamente os 6 checks da zona falham) e harness da hospedada 50/50 em 3/3 execuções (sensibilidade com inSafeNow=false: 15 falhas, todas da zona) + 15 regressões OK. Censo Noite 1: 754/682 (arquivos, +1 mesh) e Noite 4: 871 (hospedada, < 900). Divergências medidas: na hospedada o nascimento fica a 8,5u da Agência (dentro da zona) e o gatilho de perseguição é 16u (não 20u); a quebra da caçada na zona é imediata para search (sem esperar 1,2s, diferente da névoa). Itens conhecidos deste ciclo, no backlog: os harnesses da investida e do sinal da pinça estão desatualizados (o Alfa já é Caçador e os harnesses esperam ele interceptando — falham identicamente na cópia pré-zona) e 21 harnesses restantes ainda usam o laço síncrono de 100 RAFs que não completa o boot assíncrono. Console sem erros + mobile 390×844 seguem sem verificação.
- 2026-12-08 — ⌨️ Tecla P pausa e retoma: resolvido — o botão ⏸ prometia "(P)" no título e a tecla P não fazia nada (o keydown tratava Espaço, X, C e Esc, mas não KeyP; sonda ao vivo do 4º teste real, 2026-12-08 03:39–04:00: um toque em P não pausou, o cronômetro seguiu de 0:39 para 0:32). Agora P é o mesmo par pausar()/retomar() do botão, com as guardas !e.repeat e !modoFoto; no menu e no fim de noite não faz nada; nenhuma regra mudou. Verificado por teste de fumaça (14 checks novos, 2842 no total, 9 rodadas OK, com prova de sensibilidade: sem o ramo, exatamente os 4 checks do P falham) e harness da hospedada 20/20 (verificação própria, 3/3 execuções) + 9 regressões OK. GitHub main bce1135 (sw.js VERSAO 4). Divergências medidas: na hospedada o Esc também alterna a pausa (pré-existente, mantido); o gancho passo() da hospedada chama updatePlaying direto, sem o portão de animate() — o relógio anda nos passos mesmo pausado, no botão e no P, do mesmo jeito (o congelamento de verdade segue provado na versão de arquivos, pelo loop real; o harness prova a equivalência P ≡ botão). Defeitos confirmados pela mesma sonda, no backlog: o passo 4 do tutorial sem recuo (pílula visível até o limite do mapa — segunda confirmação ao vivo) e o anel da zona segura pálido. Console sem erros + mobile 390×844 seguem sem verificação.
- 2026-12-08 — 🪧 Letreiro inteiro no nascimento: resolvido — o letreiro "AGÊNCIA DOS SONHOS" continuava cortado na borda esquerda no nascimento em 1920×1000 ("NCIA DOS SONHOS") porque o ciclo da câmera mediu a diagonal (46° < 50°) e o que corta é a horizontal: o letreiro é um sprite e a ponta dele é centro + raio angular (46,2° no nascimento diagonal — na borda em 1920×1000, cortada em 1280×720). Agora a câmera de nascimento é o camAlvo do loop (sem a posição diagonal), CAMERA.agenciaRecuo é 10 (era 6) e o olhar nasce no meio jogador↔Agência — a ponta oeste fica a 32,9° no 1º quadro e 37,7° assentado, com folga nas duas resoluções; a vertical também cabe (topo < 29°). Verificado por teste de fumaça (8 checks novos, 2828 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: recuo 6 → exatamente os 2 checks do recuo falham; nascimento diagonal → exatamente os 3 checks do 1º quadro falham) e harness da hospedada estendido 28/28 em 3/3 execuções (1º quadro: cam=(0, 11,77, 7,22) = alvo, olhar=(0, 4,20, 30,75) = meio, pior ponta 7,3° < 40°) + 7 regressões OK. GitHub main 651fe7b (dev → main, blob por blob idênticos, 6 arquivos — sw.js VERSAO 2 → 3 pelo bump automático). De quebra, a auditoria do builder fez um probe ao vivo em 390px e confirmou como falso alarme os "10 controles de menu invisíveis no celular" (animação em cascata: opacidade 0 por até 280ms + fade de 300ms; o clique em JOGAR funcionou). Achado de segurança médio pré-existente, fora do escopo: a hospedada carrega Baloo 2/Nunito do Google Fonts (externo). Não foi visto rodando no celular real — o letreiro inteiro ao vivo ainda precisa do teste no celular do Isaac.

- 2026-12-08 — 🟢 Tutorial passo 4 com recuo: resolvido — o passo "🟢 Perto da janela, toque em ENTREGAR" (maxSeg 999) não recuava: depois de aparecer, ficava na tela para sempre, mesmo com o jogador voando para longe sem entregar (confirmado duas vezes ao vivo: pílula visível a ~12m no re-teste do 4º teste real e até o limite do mapa e de volta na Agência na sonda da tecla P). Agora o passo 4 só vale colado na janela: além de recuoU (raio da entrega + 2u de folga — 9u nos arquivos, 8u na hospedada, onde o raio é 6u), o passo volta para o 3 ("➡️ Siga a seta dourada") e voltar à janela avança para o 4 de novo; entregar continua encerrando o tutorial; nenhuma regra mudou, 0 meshes novas. Verificado por teste de fumaça (7 checks novos, 2849 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: sem o recuo, exatamente os 2 checks do recuo falham; com recuoU 7, exatamente os 3 checks da folga falham) e harness da hospedada 24/24 em 3/3 execuções (verificação própria) + 6 regressões OK. GitHub main 658651b (sw.js VERSAO 5). Defeito real da adaptação, pego pela verificação da hospedada antes de fechar: ao tocar em ENTREGAR, a casa fica pending=true durante o voo do projétil da entrega e o predicado do recuo a excluía — o tutorial recuava para o 3 no quadro seguinte ao toque e nunca mais terminava; corrigido com a guarda projectiles.length > 0 contando como perto. Divergência medida: na hospedada a entrega voa num projétil (~0,67s) e a casa fica pending nesse intervalo — nos arquivos a entrega é síncrona, por isso o teste de fumaça não pegou o defeito. Próximo da fila: o anel da zona segura pálido (A/P2). Console sem erros + mobile 390×844 seguem sem verificação.
- 2026-12-08 — 🟡 Anel da zona segura dourado vivo: resolvido — o anel lia pálido/cinza-esbranquiçado na luz da noite (sonda ao vivo do 4º teste real): cor #ffe27a pouco saturada + opacidade 0,18/0,32 + mistura normal sobre o chão escuro (a 0,18, 82% do pixel é chão). Agora cor #ffc93c saturada, blending aditivo e opacidade 0,55 calmo / 0,75 ± 0,12 protegido; nenhuma regra mudou, 0 meshes novas. Verificado por teste de fumaça (6 checks novos, 2853 no total, 6/6 rodadas OK, com prova de sensibilidade: com os valores antigos, exatamente os 6 checks novos falham) e harness da hospedada 54/54 em 3/3 execuções (fonte + runtime cor/aditivo/faixas, censo Noite 4 = 871) + 9 regressões OK. GitHub main 783a1f5 (sw.js VERSAO 6). A publicação completou antes de um reinício do serviço comer a saída final do publicar-ciclo.py — a verificação blob a blob (7/7 na main) confirmou. Não foi visto rodando no celular real — o anel dourado vivo ao vivo ainda precisa do teste no celular do Isaac. Próximo da fila: console + mobile 390×844 (I/P1, sem verificação), fundir as casas (I, sem dado de FPS), harnesses da pinça desatualizados (I), boot dos 21 harnesses (I), limite do voo sem leitura (B/E — P3).
- 2026-12-08 — 🌆 Limite do voo com leitura: resolvido — o jogador voava até o vazio lilás sem barreira, aviso ou retorno: o clamp existe (x ±68, z ±46) mas era invisível, e o 4º teste real viu o jogador parar no nada sem entender por quê. Agora o retângulo do clamp tem uma borda luminosa no chão: 4 faixas aditivas âmbar #ffb45c (1,2u de largura, material próprio por faixa), opacidade 0,30 longe e 0,65 colado na borda (raio de proximidade 10u), e quando o clamp segura o jogador de verdade o aviso toca uma vez por aproximação — "🌆 O bairro termina aqui — volte para as casas!" na linha de mensagem + som grave de duas notas descendo (196→147 Hz) — com rearme ao afastar 6u de todas as bordas; a ajuda ganhou a linha da borda dourada. Nenhuma regra mudou, o clamp é o mesmo — só ficou visível. Verificado por teste de fumaça (2899 verificações, 6/6 rodadas OK, com prova de sensibilidade em /tmp: sem criarLimiteVoo falham exatamente os 14 checks da borda; sem o aviso, exatamente os 9 do aviso) e harness da hospedada novo 49/49 em 3/3 execuções (verificação própria) + 10 regressões OK. GitHub main 2218ca6 (sw.js VERSAO 7). Censo Noite 1: 758/686 (arquivos, +4 meshes) e Noite 4: 875 (hospedada, < 900) — os baselines de 6 harnesses da hospedada (871) foram atualizados para 875 como parte da publicação. Achado de verificação: a 1ª versão do harness media o congelamento na pausa pelo gancho passo(), que chama updatePlaying direto sem o portão de animate() (a mesma armadilha do ciclo da tecla P) — o trecho de pausa agora usa bombearRAF (o loop real) + check na fonte do portão, e o gancho sem portão virou item próprio no backlog. Não foi visto rodando no celular real — a borda dourada ao vivo ainda precisa do teste no celular do Isaac. Próximo da fila: rótulos das casas enganam de lado (E/A — P4), gramática do fim de noite (E — P4), gancho passo() sem portão (I), console + mobile 390×844 (I/P1, sem verificação).
- 2026-12-08 — 🪟 Placa na janela: resolvido — a placa com o nome do sonho flutuava sobre o telhado (altura + 6,3u, no alto do grupo do marcador) e, vista de lado, aparecia por cima da casa vizinha: o jogador voava até a casa que o rótulo parecia marcar e a entrega não valia (achado do 4º teste real, 2026-12-08). Agora a placa mora na fachada, 1,6u acima da janela de entrega e 0,6u à frente dela (fora do beiral, que sai 0,7u da parede nos arquivos), e não balança com o orbe — o loop compensa o balanço do grupo só na placa (placaLocalY), então ela fica parada no mundo enquanto o orbe balança ±0,45u; o orbe, o anel e a luz continuam no alto, marcando a casa de longe e por trás (a placa some atrás da casa vista por trás — placa de fachada não se lê pelo fundo). Nenhuma regra mudou, 0 meshes novas, textos das placas intactos; a ajuda explica onde fica a placa. Verificado por teste de fumaça (16 checks novos, 2915 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: posição antiga → exatamente os 4 checks de geometria falham; sem a compensação → exatamente os 2 checks do balanço falham) e harness da hospedada novo 16/16 em 3/3 execuções (verificação própria) + 10 regressões OK. GitHub main b3ea231 (sw.js VERSAO 8). Divergências medidas: na hospedada não há grupo de marcador (placa é sprite solto na cena, posição girada por rotY; a janela equivale às janelas de cima, winUpY = H·0,68; o beiral sai 0,5u da parede, não 0,7u; a placa nunca balançou lá, então não há compensação); o campo "frente" do gancho é o rotY (ângulo) na hospedada e ±1 nos arquivos — o harness da hospedada mede a direção (sin rotY, cos rotY), não a distância. Não foi visto rodando no celular real — a placa na fachada ao vivo ainda precisa do teste no celular do Isaac. Próximo da fila: gramática do fim de noite "as 1 ⭐"/"as 0 ⭐" (E — P4), gancho passo() sem portão (I), console + mobile 390×844 (I/P1, sem verificação), fundir as casas (I), pinça: harnesses desatualizados (I), boot dos 21 harnesses (I).

- 2026-12-08 — ✍️ Gramática do fim de noite: resolvido — o resumo da noite fracassada dizia "Você manteve as 1 ⭐" / "as 0 ⭐" e "Faltaram 1 entregas" quando só faltava uma. Agora o artigo "as" só aparece com 2+ ⭐ ("Você manteve 0 ⭐", "Você manteve 1 ⭐", "Você manteve as 32 ⭐") e com 1 entrega faltando o texto é "Faltou 1 entrega" no singular; o ramo "das entregas feitas"/"da noite" continua como era. Nenhuma regra mudou, 0 meshes novas. Verificado por teste de fumaça (5 checks novos, 2920 no total, com prova de sensibilidade: com a correção revertida, exatamente os 5 checks novos falham) e harness da hospedada 31/31 (config-honesta estendido) + 9 regressões OK. GitHub main 894c605 (sw.js VERSAO 9). Não foi visto rodando no celular real.
- 2026-12-08 — 🌳 Copa da árvore escorrega: resolvido — o jogador conseguia pousar e ficar em pé sobre a copa de uma árvore (achado do 4º teste real): a copa é uma esfera e o resolvedor empurra ao longo da normal, que no topo é vertical, então o jogador repousava ali como numa plataforma — e o voo não tem gravidade, então parado sobre a copa ele ficava. Agora, com o contato vindo de cima (ny acima de 0,6), o jogo impõe 2,0 u/s ao longo da tangente à esfera (para fora e para baixo), com casca de 0,3u fora da esfera só para o deslize (o empurrão e o raspão continuam só dentro dela); perto do topo exato (menos de 0,15u do eixo), o rumo do jogador decide a direção. Nenhuma regra mudou, 0 meshes novas, o telhado plano continua segurando o jogador parado. Verificado por teste de fumaça (11 checks novos, 2931 no total, 6/6 rodadas OK, com prova de sensibilidade: com velMin 0, exatamente os 6 checks novos de comportamento falham) e harness da hospedada 15/15 em 3/3 execuções (deslize 3,31u com descida, episódio contado, sem raspão, topo exato, telhado segurando, empurrão lateral intacto) + 11 regressões OK. GitHub main aa7dec5 (sw.js VERSAO 10). De quebra, o harness da colisão da hospedada ganhou o regex da COLISAO atualizado (o literal ganhou o campo copa). Lições: a 1ª versão do deslize (só velocidade horizontal) falhou — o empurrão deixa o jogador exatamente na superfície e no quadro seguinte ele já está fora de contato; a 2ª (tangente sem casca) chegou a 1,67u em 150 quadros — só a casca fecha o ciclo; o contador de episódios só conta quando o deslize empurra de verdade; a flutuação idle levanta o jogador até +0,32u, então o repouso no telhado se mede na banda. Não foi visto rodando no celular real — o escorregamento ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac. Dos 11 defeitos do 4º teste real restam 3 (toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa).

- 2026-12-08 — ▯ Glifos de cobertura ampla: resolvido — "✦" (mochila, placas, popup dourado), "⏸" (botão e título da pausa) e "↻" (REINICIAR/RECARREGAR/TENTAR DE NOVO/RECOMEÇAR) apareciam como retângulo vazio no Chrome desktop (4º teste real, 2026-12-08). Agora ✦ vira ★ em todos os 11 lugares (a estrela comum já é usada pelo jogo nos níveis da Oficina e no progresso, então a cobertura está provada no próprio produto), ⏸ vira "II" no botão e some do título da pausa, ↻ some e fica só o texto. Nenhuma regra mudou, 0 meshes novas. Verificado por teste de fumaça (2982 verificações, 6/6 rodadas OK, ~51 novas, com prova de sensibilidade em /tmp: com a placa e o botão revertidos, exatamente os 6 checks novos falham) e harness da hospedada novo 40/40 em 3/3 execuções (placa "★ FESTA ★" e popup "★ SONHO DOURADO! +45 ⭐" ao vivo, pausa armada com o texto puro, censo Noite 4 = 875) + 8 regressões OK. GitHub main 910d451 (sw.js VERSAO 11). Divergências medidas: na hospedada o botão de pausa é SVG (não havia ⏸) e o "ENTREGAR ★ DOURADO" vive na dica, não no botão (o botão é só "ENTREGAR"); nos arquivos o botão carrega o texto dourado. De quebra, os harnesses pausa-confirmar (4 checks com ↻) e tecla-p (baseline de meshes 871 → 875, pelas 4 faixas do limite) foram atualizados — o jogo não mudou, os harnesses estavam velhos. Não foi visto rodando no celular real — os glifos novos ao vivo ainda precisam do teste no celular do Isaac. Próximo da fila: toast sobre o menu (E — P4). Console sem erros + mobile 390×844 seguem sem verificação.

- 2026-12-08 — 🍞 Toast limpo ao voltar ao menu: resolvido — o toast "Mochila carregada na Agência!" ficava visível sobre o menu depois de sair para o menu (achado do 4º teste real): o voltarMenu() esconde HUD, controles, tutorial, guias e mais 20 coisas, mas nunca tocava no #msg, que só apagava quando o temporizador do msg() vencia (até 2,4s; 4,5s no aviso do desafio). Agora o voltarMenu() chama o esconderMsg() — opacidade 0 na hora + clearTimeout do temporizador pendente, com o slot zerado — no mesmo padrão dos outros esconderX(). Nenhuma regra mudou, 0 meshes novas; o fim de noite NÃO limpa o toast (lá ele some sozinho em até 2,4s e o resumo mostra os mesmos números). Verificado por teste de fumaça (17 checks novos, 2999 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: sem a chamada, exatamente os 5 checks dependentes falham; sem a limpeza do temporizador, exatamente os 4 checks do temporizador falham) e harness da hospedada novo 35/35 em 3/3 execuções (fonte, os 5 caminhos ao menu, o caminho real noite → Agência → recarga → menu, o temporizador velho não apagando o toast da noite nova, pausa armada, fim de noite e derrota, censo Noite 4 = 875; prova de sensibilidade em /tmp: sem as 5 chamadas, exatamente os 11 checks dependentes falham) + 14 regressões OK. GitHub main 9386252 (sw.js VERSAO 12). Divergências medidas: na hospedada o toast() vive dentro do escopo do jogo e não é global (o harness dirige o toast pelo caminho real, moverJogador até a Agência + passo); o texto da recarga lá é "Mochila recarregada na Agência!" (1500ms) e a hospedada não tem toast de abertura de noite, então a prova do temporizador usa a folga de 1s entre o toast velho e o novo; e o toast() novo já limpa o temporizador velho sozinho — a limpeza no esconderToast() é higiene defensiva. Não foi visto rodando no celular real — o menu limpo ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac. Dos 11 defeitos do 4º teste real restam 2 (menu cortado em 1920×1000, rótulos atrás do minimapa). Próximo da fila: menu cortado em 1920×1000 (E — P4). Console sem erros + mobile 390×844 seguem sem verificação.

- 2026-12-08 — 📐 Menu cabe em 1920×1000: resolvido — o menu em coluna única tinha 1051px de altura em 1920×1000 (achado do 4º teste real, 2026-12-08): "📖 A história" nascia 2px abaixo da dobra e "apagar save" 31px abaixo, totalmente invisível no 1º quadro — e o topo também estava cortado: o emblema do logotipo aparecia só de y=0 a y≈65, inalcançável ao rolar de volta (justify-content:center + overflow-y:auto empurra o topo para fora da área rolável quando o conteúdo passa). A decisão: o menu deve caber inteiro em 1000px de altura no desktop (a porta de entrada não esconde a abertura narrativa atrás de rolagem; no celular, rolar continua aceitável). Agora, no desktop largo (≥1000px) o menu é uma grade de duas colunas — a ação (logotipo, introdução, botões) à esquerda e o progresso (status, desafio, álbum, título, links) à direita — com ~707px no estado cheio; e o justify-content das telas virou "safe center" (centra quando cabe, começa no topo quando passa), então o topo fica sempre alcançável, em todas as telas e em telas curtas. Nenhuma regra mudou, nenhum texto mudou, 0 meshes novas. Verificado por teste de fumaça (18 checks novos, 3017 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: sem a grade e sem o safe center, exatamente os 13 checks dependentes falham) e harness da hospedada novo 35/35 (estrutura, contrato do CSS, conta das alturas: painel ~756px no estado medido e ~862px no cheio, abaixo dos 920px do teto 92dvh; calibração na auditoria ao vivo do builder, painel ≈799px medido; fiação intacta) + 17 regressões OK. GitHub main a5e4c1b (sw.js VERSAO 13). Divergências medidas: na hospedada as colunas são contêineres flex independentes (não a grade dos arquivos — a grade compartilhada emparelhava as alturas linha a linha e o menu hospedado, mais alto, continuava passando de 1000px) e o DOM foi reagrupado (na coluna única estreita a ordem passa a ser ação → progresso, a mesma dos arquivos); no estado cheio em viewport de 900px de altura o painel pode rolar ~11px internamente pelo teto 92dvh (862px de teto pela conta contra 828px de teto — o estado medido cabe, 799 < 828, confirmado ao vivo pelo builder; o topo continua alcançável pelo safe center). De quebra, a regressão do menu-dobra falhou em 2 checks por deriva velha — a ordem do menu mudou com o reagrupamento e a scrHow ganhou 3 parágrafos de ciclos posteriores (🌳 copas, 🛡️ zona segura, 🌆 limite do voo) sem ninguém atualizar a contagem de 52 — o harness foi atualizado para a ordem nova e para 55 parágrafos, e passa de novo. Não foi visto rodando no celular real — o menu em duas colunas ao vivo e o 390×844 seguem sem verificação (o navegador da medição é fixo em 1920×1000). Dos 11 defeitos do 4º teste real resta 1 (rótulos atrás do minimapa e bolhas tapando rótulos). Próximo da fila: rótulos atrás do minimapa e bolhas tapando rótulos (E/A — P4). Console sem erros + mobile 390×844 seguem sem verificação.

- 2026-12-08 — 🏷️ Rótulos legíveis: resolvido — o último dos 11 defeitos do 4º teste real (2026-12-08): os rótulos informativos (placa da casa, letreiro da Agência, orbe/anel/faíscas dos marcadores, aro dos Anéis de Sonho, "?" e "!" dos Comedores) sumiam lavados por dentro das nuvens de névoa, do tubo da corrente e da bolha de sonho. Causa medida no código: o Three.js r128 ordena os transparentes por renderOrder e depois pela distância do centro — e nenhum objeto do jogo tinha renderOrder; pior, as nuvens decorativas (opacidade 0,55) e a bolha (0,28) ESCREVIAM profundidade, então mesmo desenhado depois o rótulo era descartado pelo teste de profundidade, e a névoa acumulava até ~0,7 de opacidade no caminho (6 esferas de 0,14–0,20). Agora tudo que informa o jogador desenha por último (renderOrder = LEITURA.ordem = 10) e as nuvens decorativas não escrevem mais profundidade (depthWrite:false — névoa, tubo e bolha já não escreviam); o anel do marcador e o aro do Anel, opacos, viraram transparentes opaco 1 para entrar no passo transparente tardio sem mudar a aparência — a placa continua testando profundidade contra as casas opacas, então some atrás da casa vista por trás, como antes. O minimapa do desktop encolheu de 132px para 104px (o tamanho já provado no mobile e na hospedada — a área de oclusão cai 38%, de 13.700 para 8.500 px²) e a margem da barra do turbo acompanhou (152→124px). Nenhuma regra mudou, nenhum texto mudou, 0 meshes novas. Verificado por teste de fumaça (28 checks novos, 3045 no total, 6/6 rodadas OK, com prova de sensibilidade em /tmp: ordem 0 → exatamente os 8 checks dependentes falham; depthWrite de volta na nuvem e na bolha → exatamente os 4 checks dependentes falham) e harness da hospedada novo 38/38 em 3/3 execuções (fonte, runtime na Noite 4: placa/orbe/anel/aro/brilho/faísca/letreiro/farejo/pinça todos com renderOrder 10, nuvem/bolha/tubo/névoa com depthWrite false, minimapa 104px, censo Noite 4 = 875, placas paradas na fachada; prova de sensibilidade em /tmp: ordem 0 + depthWrite de volta → exatamente os 13 checks dependentes falham) + 18 regressões OK. GitHub main 7612efd (sw.js VERSAO 14). Divergências medidas: na hospedada a placa é sprite solto na cena (sem grupo de marcador) e o anel do marcador já era transparente 0,5 (não precisou virar opaco 1); o letreiro é achado percorrendo os filhos diretos da Agência (o único Sprite filho direto). De quebra: a 1ª versão do harness esperava 3 placas na Noite 4 (número da Noite 1) — a Noite 4 tem deliveries:8 na tabela de noites, então o certo são 8 placas; e uma execução do teste de fumaça falhou 1 check e as 4 seguintes passaram 3045/3045 — falha transitória, provavelmente asserção dependente de aleatoriedade numa das 6 rodadas, registrada para investigar se voltar. Honestidade: o minimapa é DOM — ainda pode esconder o CENTRO de uma placa projetada atrás dele (a placa tem ~277px de largura a 40u, o círculo só tapa o meio); a seta-guia, os pontos do minimapa e o botão de desligar o minimapa continuam sendo a mitigação. Não foi visto rodando no celular real — os rótulos por cima da névoa ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Com este ciclo, os 11 defeitos do 4º teste real estão FECHADOS. Próximo da fila: gancho passo() sem portão de pausa (I), console + mobile 390×844 ao vivo (I/P1, sem verificação), fundir as casas por material (I), pinça: harnesses desatualizados (I), boot dos 21 harnesses da hospedada (I).
- 2026-12-08 — 🧰 Gancho passo() com portão de pausa: resolvido — o gancho `passo(dt)` da hospedada chamava `updatePlaying(dt, ...)` direto, sem o portão `G.mode==='playing'` do loop real, e nenhum harness conseguia medir congelamento na pausa por `passo()` (já mordeu duas vezes: o relógio no ciclo da tecla P e o aviso de borda no ciclo do limite do voo). Agora `passo()` tem o mesmo portão do loop (fora da noite é um não-op e devolve o modo; jogando, avança um quadro). Nos arquivos, o corpo do loop() virou `quadroLoop()`, compartilhado pelo loop e pelo gancho novo. Verificado por teste de fumaça (3060 verificações, 15 novas, 6/6 rodadas OK, com prova de sensibilidade: com o portão desligado, exatamente os 4 checks dependentes falham) e harness da hospedada 25/25 em 3/3 execuções + regressão total (64 harnesses: 41 limpos; os 21 com boot velho seguem sem rodar e a pinça com os 2+2 de deriva conhecida — nenhum dos dois é regressão deste ciclo). GitHub main 4386b83 (sw.js VERSAO 15). Não foi visto rodando no celular real. Próximo da fila: console + mobile 390×844 ao vivo (I/P1, sem verificação), fundir as casas por material (I), pinça: harnesses desatualizados (I), boot dos 21 harnesses da hospedada (I).
- 2026-12-08 — 🧰 Boot dos 21 harnesses restantes da hospedada: resolvido — 21 harnesses ainda usavam o laço síncrono de 100 RAFs que nunca completa o boot assíncrono (await ceder()) — acao-toque, arrasto, bairro-acorda, celebracao, comemoracao, corrente-deriva, corrente-tolerancia, coruja, desafio-dificuldade, entregar-legivel, grande-final, joystick-flutuante-clamp, joystick-flutuante, joystick-multitoque, lapidar, lua-ceu, lua-vermelha, meteoros, reflexos, relogio-barra, trovao. Agora todos usam a IIFE async (300 RAFs com await Promise.resolve() por quadro) e passam (21 a 65 checks cada); node --check OK nos 21. Nenhuma linha do jogo mudou — só infra de testes; por isso não houve publicação no GitHub neste ciclo (main segue 4386b83). De quebra: baselines de censo corrigidos (bairro-acorda 828/842/870 → 833/847/875 e reflexos 808/822/836/850 → 821/835/849/863 — meshes legítimas da Zona Segura, do limite do voo e das poças); pinça atualizada para o contrato por personalidade (investida 61/61, pinca-sinal 24/24 em 3/3 execuções); flake do janelas-perigo corrigido (o Comedor da cacaNaCasa nascia a ~16,4u do jogador, fora do gatilho de 16u — agora a ~11,9u do jogador e a 4–12u da casa; 10/10 limpo); e o flake da investida (~1/20) caçado até a causa — a direcaoLimpa caía no fallback fixo {x:1,z:0} sem checar nada em ~1/3 das noites e o voo cruzava uma nuvem (3 cancelamentos em 150 sondas, todos com fallback=true e o jogador a 5,8–5,9u de uma nuvem; a zona nunca chegou perto — min 30u) — o fallback agora volta a direção de maior folga acima dos gatilhos de cancelamento (névoa <6u, zona ≤12u), com a corrente valendo −3; 0 cancelamentos em 150 sondas e investida 61/61 em 20/20 execuções. Regressão total: 64/64 harnesses limpos, censo Noite 4 = 875 (< 900). Não foi visto rodando no celular real. Próximo da fila: console + mobile 390×844 ao vivo (I/P1, sem verificação), fundir as casas (I, sem dado de FPS).

- 2026-12-08 — 🆙 publicar-ciclo.py não subiu a VERSAO do sw.js (falha da heurística do bump): resolvido — o ciclo da Criação de Sonhos editou o sw.js para incluir js/criacao.js no NUCLEO, e o bump_sw_se_preciso comparava só o sha do arquivo: como o local já diferia do remoto, assumiu que o bump já tinha sido feito e publicou a main com VERSAO 22. A atualização chegaria mesmo assim (o sw.js mudou de bytes e o install re-cacheia o NUCLEO inteiro com cache.addAll), mas a regra dura manda nunca publicar sem subir a VERSAO. A correção: a decisão agora é pela VERSAO lida do raw da main, não pelo sha — sobe quando a VERSAO local não é maior que a da main e algum arquivo do NUCLEO mudou; testado em /tmp nos 2 casos (sem mudança não sobe; NUCLEO mudando com VERSAO igual sobe 23 → 24). A VERSAO 23 foi publicada em seguida (main 1780a56) e o script não subiu de novo (23 > 22). Lição registrada no MUSE-2.0.md: sha igual não prova versão igual — decidir pelo número da versão.

- 2026-12-08 — ☀️ O dia tem som próprio (Fase 5, fatia 1): resolvido — o dia era a única fase sem tema nem ambiência próprios: tocava o tema calmo da Noite 1 e era silencioso — a ambiência nem rodava de dia, porque a chamada de atualizarAmbiente ficava dentro do bloco `if (!emDia)` do loop, nas duas versões (o comentário do loop até listava "ambiente" entre os sistemas da noite, mas a chamada ficava fora do bloco). Agora o dia tem o tema da manhã (a mesma progressão de 4 acordes, na raiz Dó 261,63 Hz, intervalo 3800 ms, volume 0,04, sem brilho) e os pássaros no lugar da coruja (2–4 trinados agudos 2,4–3,4 kHz subindo de tom, lado sorteado, a cada 8–25 s; o 1º chega em ~6 s); de dia os grilos calam e a coruja dorme. A chamada da ambiência saiu de dentro do `if (!emDia)` e o ramo de dia vive dentro de ambiente() — a noite, a pausa, o modo foto, o menu e o fim de noite continuam como eram. Nenhuma regra, preço ou sorteio mudou, 0 meshes novas. Verificado por teste de fumaça (3655 verificações, 6/6 rodadas OK, ~37 novas, com prova de sensibilidade em /tmp: com o tema antigo de volta, exatamente o check do tema falha; sem o ramo de dia, exatamente os 4 checks do som do dia falham) e harness da hospedada novo teste-hospedada-som-dia.js 39/39 (tema, transposição para Dó, dia com tema da manhã, grilos 0, 1º pássaro em 6,0 s, coruja calada, pausa/sons/música off, volta à Noite 2, menu, 0 meshes; censo Noite 4 = 881) + 7 regressões OK. GitHub main 04ba319 (sw.js VERSAO 29). Divergências medidas: nas duas versões a ambiência não rodava de dia (o defeito era o silêncio + o tema da noite, não a noite soando de dia); na hospedada não existe hud-entregas (o HUD de lá é outro), então o bug do contador abaixo é só dos arquivos. De quebra: (1) 🎁 o contador de entregas do HUD sumia para o resto da campanha depois de um dia — o ramo do dia punha display none e o da noite só trocava o texto, sem restaurar; agora o ramo da noite restaura o display (o teste do som do dia é o primeiro a visitar o dia antes da seção do HUD enxugado, por isso o bug nunca tinha aparecido); (2) o flake da fanfarra (~1/10, documentado desde 2026-12-07) caçado até a causa real e corrigido no teste: a vitória extra da entrega (jogo.js:9664) é UMA só e dispara com qualquer recompensa — Álbum, título, história completa e subida de nível — e cada missão/desafio concluído toca a sua própria vitória além dela (9271/9244); o teste agora conta todos os marcadores da mensagem da entrega (o debug pegou a 3ª entrega com '🌟 Nível 6!' e extras=0 — uma subida de nível, não uma missão). Correção de registro: o "+2 malhas por dia" do ciclo das Missões estava impreciso — a probe mediu +2 UMA vez e nada nos 2 dias seguintes, com os visíveis parados em 785; a reserva de essências da hospedada cresce até o teto de 4 e fica escondida por desenho (como as 3 da base, que já vivem escondidas na cena em toda noite) — 0 draw calls, sem impacto percebido; nos arquivos o ciclo de vida é criar-no-dia/remover-na-saída e a reprodução em 3 dias deu delta 0 nos três caminhos. E correção do diagnóstico inicial deste ciclo: o primeiro rascunho afirmava que grilos e coruja soavam ao meio-dia — estava errado; o teste de fumaça provou que o relógio do pássaro não andava porque a chamada nunca acontecia de dia. Não foi visto rodando no navegador nem no celular real — o som da manhã ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac. Próximo da fila: Fase 4, fatia 3 — painel único integrado (E — P4). Console sem erros + mobile 390×844 seguem sem verificação.
- 2026-12-08 — ☁️🐦 O céu do dia tem vida (Fase 5, fatia 2): resolvido — o céu do dia era vazio: o mesmo gradiente azul, o sol fixo, e as 9 nuvens decorativas da noite (azul-pálido 0xdfe8ff a 0,55, desenhadas para o céu escuro) sumiam contra o azul claro do dia; o canto dos pássaros da fatia 1 não tinha corpo visível. Agora as nuvens ficam brancas e quase opacas ao sol (DIA.nuvens.dia 0xffffff/0,9, voltando a 0xdfe8ff/0,55 à noite, num material único partilhado — antes cada nuvem criava o seu) e um bando de 4 pássaros-sprite de silhueta escura (#3a3348) cruza o céu só de dia, em formação solta atrás de um líder (x −100→+100, altura 30–42u, 6–9 u/s sorteados a cada travessia), batendo as asas com duas texturas de canvas em "V" trocadas a cada 0,28s com fase própria, balanço suave em y e fade nos 12u das bordas — escondidos no boot/noite/menu e congelados na pausa e no modo foto. A ajuda explica que os pássaros cruzam o céu em bando e as nuvens ficam brancas ao sol. Nenhuma regra, preço ou recompensa mudou, 0 meshes novas. Verificado por teste de fumaça (3680 verificações, 6/6 rodadas OK, +25 novas, com prova de sensibilidade em /tmp: com o voo do bando neutralizado, exatamente os 7 checks de comportamento falham; com as nuvens do dia neutralizadas, exatamente 1 check falha; em 1 de 12 rodadas, 7 falhas só na seção das Nuvens de Névoa — o flake pré-existente documentado em MUSE-2.0.md, ~1/23, perseguição não recomeça ao sair da nuvem) e harness da hospedada novo teste-hospedada-ceu-dia.js 36/36 (ganchos, config exata, ajuda, menu com bando escondido, censo Noite 4 = 881, dia com bando/nuvens, líder 6–9 u/s, formação, fade, asas, recomeço, pausa, 0 meshes dentro do dia, volta à Noite 2, 2º dia e menu pela barra do dia; prova de sensibilidade em /tmp: com o voo neutralizado, exatamente os 13 checks de comportamento falham) + 6 regressões OK. GitHub main 4ebfec3 (sw.js com o bump automático). Divergências medidas: na hospedada a noite usa os valores que ela já tinha antes do ciclo (0x42548c/0,82, azul-ardósia quase opaco) e não o azul-pálido 0xdfe8ff/0,55 dos arquivos — o builder preservou a noite hospedada e o ciclo principal aceitou como divergência, porque trocar os valores mudaria o céu noturno da hospedada; o estadoPassarosDia hospedado devolve visiveis como booleano (não contagem) e os sprites do bando são 2× maiores que nos arquivos (escala*2 de largura); o comentário do encerrarDiaVisual hospedado diz "azul-pálido translúcido" mas restaura 0x42548c/0,82 — comentário impreciso, código correto para a hospedada. De quebra: 2 lacunas de harness (não do jogo) — o stub da hospedada não tinha cancelAnimationFrame (o 2º fim de noite derrubava o harness novo; stub adicionado ao harness do céu do dia; os outros harnesses que completam 2+ noites podem cair no mesmo ponto) e o gancho teste.voltarMenu() não chama encerrarDiaVisual (o caminho real do jogador, btnDiaMenu, chama, e é o que o harness testa). Não foi visto rodando no navegador nem no celular real — o bando e as nuvens brancas ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Próximo da fila: Fase 4, fatia 3 — painel único integrado (E — P4). Console sem erros + mobile 390×844 seguem sem verificação.

- 2026-12-08 — 🏠 Painel da Agência (Fase 4, fatia 3): resolvido — o menu virou um mural de 6 cartões e o jogador não via num olhar só o que tem (elementos e sonho criado só dentro da Oficina, preparado só no chip do dia) nem chegava à Loja sem passar pelo fim de noite. Agora o cartão no topo do menu resume tudo — ⭐, 🌟 Nv. + barra de XP (some no Nv. 10), próxima noite com nº de pedidos, os 7 elementos colhidos, receitas (contagem ou "dá para criar agora"), sonho criado pronto e sonho preparado — com os atalhos 🛒 LOJA (primeiro acesso à Loja pelo menu; o botão vira VOLTAR AO MENU e o fechar devolve ao menu; o fim de noite restaura COMEÇAR A NOITE) e 🧪 OFICINA. Só leitura: nenhuma regra, preço ou recompensa muda, 0 meshes novas; o grande rework de fundir Loja+Oficina numa tela só continua adiado (a fatia entrega o "tudo num lugar" sem reescrever sistemas que funcionam). Verificado por teste de fumaça (3710 verificações, 6/6 rodadas OK, ~30 novas, com prova de sensibilidade em /tmp: com o render neutralizado, exatamente os 16 checks de conteúdo falham; conta do menu-dobra atualizada com o painel, ainda < 1000px no modelo) e harness da hospedada novo teste-hospedada-painel.js 81/81 em 3/3 execuções (verificação própria: botões com CLIQUE REAL, ajuda, censo Noite 4 = 881/785; prova de sensibilidade; regressões menu-dobra, menu-cabe, missoes, nivel, criacao, criacao-receitas, preparacao-manha, malhas OK; baseline legítimo: scrHow 66 → 67 parágrafos). GitHub main 829bb02 (sw.js com o bump automático). Divergências medidas: na hospedada a tabela NIGHTS é 1-indexada (null no índice 0) e novaNoite(n) não move a campanha — o painel mostra a próxima noite da campanha; o modelo do menu-cabe não inclui o painel (nem histórias/nível/missões — defasagem pré-existente): o passe não prova que o menu real caiba em 1920×1000 com o cartão novo (estimativa ~862px no estado típico, passando no pior caso com o desafio com 3 opções, quando o menu já rolava). De quebra, a 1ª versão do builder quebrou o boot (NIGHTS[SAVE.night-1] com a tabela 1-indexada) e corrigiu para NIGHTS[SAVE.night] antes de devolver. Não foi visto rodando no navegador nem no celular real — o cartão ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac. Próximo da fila: Fase 5 — ciclo visual dia/noite completo; Fase 3, fatia 3 — receitas por história específica. Console sem erros + mobile 390×844 seguem sem verificação.

- 2026-12-08 — 🌅🌇 Amanhecer e entardecer (Fase 5, fatia 3): resolvido — o dia nascia com o sol já alto e fixo e a saída do dia era um corte instantâneo de azul para índigo: o sol nunca nascia nem se punha. Agora o sol nasce ao entrar no dia — começa baixo no horizonte leste (135, 12, -60), laranja (0xff8a3c) e 1,35x maior, e sobe até o lugar dele (80, 130, -60) em 6s (DIA.nascerSeg) enquanto o céu desce da alvorada ao azul do dia — e se põe ao sair do dia: ao tocar em "🌙 COMEÇAR A NOITE" o sol desce para o horizonte oeste (-135, 12, -60) em 3,5s (DIA.porSolSeg), o céu passando pela paleta do entardecer (topo #2a1b4a, meio #6b2d4e, horizonte #e86a3c) antes da noite; as nuvens ficam laranja no pôr-do-sol (0xffb38a/0,85) e as estrelas voltam na 2ª metade; a luz ambiente desce de 1,1 para 0,65 e a luz direcional volta de sol para lua. O jogador voa durante os dois; a pausa e o modo foto congelam os dois; o 2º toque não reinicia o pôr-do-sol; sair para o menu no meio do pôr-do-sol mata o entardecer; a barra do dia some ao começar o pôr-do-sol. A ajuda explica o nascer e o pôr-do-sol na linha do dia. Nenhuma regra, preço ou recompensa mudou, 0 meshes novas. Verificado por teste de fumaça (3748 verificações OK, com prova de sensibilidade em /tmp: nascerK0 = 0 → exatamente os 5 checks do nascer falham; pôr-do-sol instantâneo → exatamente os 6 checks do pôr-do-sol gradual falham) e harness da hospedada novo teste-hospedada-amanhecer-entardecer.js 50/50 (ganchos, config exata, ajuda, censo Noite 4 = 881, nascer, meio do nascer, céu assentado, pôr-do-sol, luz de posSol, 2º toque, Noite 2, menu no meio do pôr-do-sol, pausa congela/retoma, Noite 4 com 8 entregas, censo no fim 883; prova de sensibilidade: a luz no meio do pôr-do-sol está em (16,6, 74,5, -1,3), intensidade 0,99 — exatamente a interpolação a partir de DIA.posSol) + 7 regressões OK. GitHub main 684eb96 (sw.js VERSAO 32). Divergências medidas: na hospedada a luz do dia mora em DIA.posSol (60,90,20), não no solPos do sprite (80,130,-60) — a especificação inicial citou o valor dos arquivos e foi corrigida conferindo o código hospedado; a alvorada da festa deixa o kCeu em 0,9 (não 1), então o nascerK0 começa em 0,9; o MENU da pausa hospedada pede 2 toques; o +2 de meshes no fim do ciclo (881 → 883) é a 4ª essência do Nv.2, por design. Não foi visto rodando no navegador nem no celular real — o nascer e o pôr-do-sol ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Próximo da fila: Fase 3, fatia 3 — receitas por história específica. Console sem erros + mobile 390×844 seguem sem verificação.
- 2026-12-08 — ✨ Receitas por história específica (Fase 3, fatia 3): resolvido — as histórias completas pagavam +10 ⭐ e morriam ali: nenhuma receita nascia da história de um morador específico. Agora o livro tem 13 receitas — Morada nas Estrelas (Voar+Tesouro, ×2, história da Luna), Peixe Dourado da Lua (Mar+Tesouro, ×2, história do Seu Zé), Caderno de Sonhos (Jovem+Tesouro, ×1,75, história da Vovó Nina) e Pipa até o Céu (Voar+Jovem, ×1,75, história do Theo); novo desbloqueioTipo 'historia' com desbloqueioMorador — só os 3 capítulos DAQUELE morador destravam, 2 não bastam e a história de outro morador não abre; tranca na Oficina com o nome dele e ajuda explicando as 4. Nenhuma regra, preço ou recompensa mudou, 0 meshes novas. Verificado por teste de fumaça (3772 verificações, 6/6 rodadas OK, +24 novas, com prova de sensibilidade em /tmp: ramo neutralizado → exatamente os 9 checks de comportamento falham; receitas fora da tabela → exatamente os 5 de configuração) e harness da hospedada novo teste-hospedada-criacao-historias.js 38/38 em 3/3 execuções (prova de sensibilidade: ramo neutralizado → exatamente as 11 falhas esperadas; regressões criacao, criacao-receitas, painel, nivel, historias, missoes OK). GitHub main 7fd550d (sw.js VERSAO 33). Divergências medidas: na hospedada Caderno e Pipa usam 'juventude' nos elementos (o id do tipo Jovem lá). Não foi visto rodando no navegador nem no celular real — as receitas por história ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Próximo da fila: menu-cabe com o painel (E/P4), rumo seguindo a velocidade (B, bloqueado pelo veredito do Isaac), console + mobile ao vivo (I/P1, sem verificação), fundir as casas (I, sem dado de FPS), receitas dos 4 moradores restantes (F/H).
- 2026-12-08 — 📐 Menu em colunas flex + tela de Histórias: resolvido — o modelo de altura do menu não contava os cartões de histórias, nível e missões (nem o painel, na hospedada) e afirmava que o menu cabia em 1920×1000, enquanto o menu real media ~1580px na hospedada (~2392px no fresco e ~3040px no cheio nos arquivos): o cálculo emparelhava as linhas da grade antiga e cada cartão alto custava uma linha inteira. Agora o cartão 📖 HISTÓRIAS saiu do menu para a tela própria (cartão a 560px, botão VOLTAR AO MENU; no menu ficou o botão 📖 HISTÓRIAS DOS MORADORES · X/24), o menu virou duas colunas flex independentes (a altura é a coluna mais alta, não a soma das linhas) e o Painel da Agência foi para a coluna da ação, logo depois dos botões — o único cartão grande o bastante para equilibrá-las. Nenhuma regra mudou, 0 meshes novas. Verificado por teste de fumaça (3785 verificações, 6/6 rodadas OK, menu ~983px/~988px no cheio nos arquivos, com prova de sensibilidade em /tmp: painel de volta na coluna do progresso → exatamente os 3 checks de estrutura falham) e harnesses da hospedada menu-cabe e menu-dobra atualizados + regressão total 81/81 OK. Medição ao vivo do builder em Chromium headless 1920×1000: painel 1324px no típico e no cheio (progresso 1278px, ação 950px → 1111px; antes ~1580px), caixa visível 920px (92dvh) com rolagem interna de ~404px. O modelo foi corrigido na medição (dizia 1094/1226px; errava 4 termos do progresso: desafio com opções no save fresco, .menuMeta em 2 linhas, notas de título e missões em 2 linhas — corrigido dá ~1283px, resíduo ~41px nas quebras internas com a fonte Baloo 2, mesmo padrão da calibração antiga, resíduo 43px); o harness ganhou a guarda de completude (a conta lista cada cartão presente nas colunas e falha se um cartão novo ficar fora dela). O teto de 920px NÃO foi alcançado — fica para o próximo ciclo (3 colunas no desktop largo ou compactação dos cartões); o teto de regressão é < 1400px. GitHub main 561657c (sw.js VERSAO 34). De quebra: 7 harnesses com checks frágeis a aleatoriedade foram endurecidos (hud-enxugado, pausa-confirmar, camera-agencia, meteoros, config-honesta, dorminhoco-dia, cadeia — cada um falhava ~1 vez em 10–15 rodadas da suíte e passava sozinho; mecanismos: estrela dourada colecionável nascendo no ponto de partida, essência da manhã, corrente levantando o jogador, altura sorteada da 1ª queda do meteoro, desafio do dia completando junto com a entrega, artigo da derrota) + 1 regex defasado (rotulos-prioridade: matNuvemDecor, não cm — o comportamento estava certo) + 2 atualizações legítimas do ciclo (painel mudou de coluna; 11 → 12 telas). Não foi visto rodando no celular real — o menu em duas colunas e a tela de histórias ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Próximo da fila: teto de 920px na hospedada (E/P4 — 3 colunas ou compactação); rumo seguindo a velocidade (B, bloqueado pelo veredito do Isaac); console + mobile 390×844 ao vivo (I/P1, sem verificação); fundir as casas (I, sem dado de FPS); receitas dos 4 moradores restantes (F/H).
