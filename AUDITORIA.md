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
- ⚠️ PENDENTE O VEREDITO DO ISAAC: o voo só está resolvido de verdade
  quando ele testar e conseguir pilotar bem de primeira — pedir o veredito
  dele no próximo contato (ainda não houve teste real no celular dele).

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

- **Código:** `js/jogo.js` ~7.603 linhas, `js/sonhos.js` ~995, `js/loja.js` ~173,
  `js/save.js` ~130, `js/album.js` ~55, `js/desafio.js` ~145, `js/oficina.js`
  ~115, `js/titulos.js` ~73, `teste-fumaca.js` ~5.323 linhas (1.552 verificações). Total ~15.029 linhas.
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
  e GitHub (main no commit 7f59abd em 2026-12-07, ciclo do Sinal da pinça). Publicação via token
  (branch dev → main), sem cartão de aprovação.

## Pontos fracos encontrados (por prioridade)

### P1 — Bugs e robustez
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

### P3 — Jogabilidade e sensação de voo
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
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Comedores apagam postes): os
  Comedores agora interagem com o bairro — apagam a luz dos postes por
  onde passam (1 a cada 8s por Comedor, nunca congelados pelo Pó) e o
  jogador reacende voando perto (+1 ⭐ na 1ª vez por poste por noite/
  corrida); a noite muda durante a partida e a luz apagada conta onde o
  perigo esteve — 1227 verificações no teste de fumaça, GitHub main
  a3f34a9. A patrulha em si continua simples (sem pausas nem fintas).

### P4 — Menus e interface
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
- ✅ RESOLVIDO em 2026-12-06 (ciclo da introdução): o jogador novo não
  fica mais perdido — abertura narrativa no primeiro JOGAR, Noite 1 guiada
  passo a passo (com o passo da Agência, que faltava) e guias de primeira
  vez do turbo e do Comedor na hora em que aparecem. Falta só o veredito
  do Isaac jogando.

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
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-06 (Pedidos Especiais): as noites
  ganharam decisões no meio do jogo (seguir a rota ótima ou desviar para o
  pedido especial) e as casas ganharam identidade (moradores com nome) —
  o elo mais fraco apontado na análise de game design. ✅ PARCIALMENTE
  RESOLVIDO em 2026-12-06 (Segredos do Bairro): explorar além da seta
  agora paga — 3 estrelas escondidas por noite valem +5 ⭐ cada. ✅
  RESOLVIDO em 2026-12-06 (Morador na janela): o morador aparece na
  janela e acena a cada entrega — as casas ganharam rosto. ✅ RESOLVIDO
  em 2026-12-06 (Eventos Noturnos Imprevisíveis): as noites sorteiam
  Chuva de Estrelas, Comedor Alfa ou Nevoeiro Espesso no meio — nenhuma
  noite se repete mais. As três ideias da análise de game design estão
  implementadas; a próxima oportunidade é a música reativa (G).

### P6 — Áudio
- Tudo sintetizado em WebAudio (bom e leve), mas a música é um loop de acordes
  simples; poucos sons ambientes variados.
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

### Desempenho (Android)
- Sem medição real de FPS no aparelho do Isaac (Redmi Note 8 Pro).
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
  colisores por arquétipo). ⚠️ DIVERGÊNCIA NOVA (adaptação legítima, exposta pelo builder no ciclo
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
2. **P1 — Robustez:** unificar o id do tipo Jovem nas duas versões
   ('juventude' na hospedada × 'jovem' nos arquivos — o nome visível já
   está unificado; trocar o id órfão o Álbum salvo, por isso ficou para
   quando as versões forem unificadas). Flake raro a observar: 1 vez em
   ~30 rodadas a corrente da Noite Infinita não somou +2 nos pontos —
   reapareceu no ciclo da Oficina (2026-12-06) sem relação com a mudança;
   reapareceu na amostra de 25 rodadas do ciclo da Chuva de Meteoros
   (2026-12-07, 1 ocorrência — "corrente na Infinita soma +2 nos pontos
   (pontos 0 -> 0)") e NÃO reapareceu em nenhuma das 38 rodadas de
   validação do mesmo ciclo. Verificado que iniciarInfinito →
   novaOndaInfinita → comecarNoite recria correntes frescas, então não
   é `usada` herdada; a hipótese do vento (INFINITO.vento: 6 u/s²)
   foi considerada fraca (deriva ~0,4u em 0,6s com arrasto 5,5).
   Mecanismo continua aberto.
- Flake observado no ciclo da Luz do Sonho (2026-12-07, 1 de 6 rodadas):
  na seção de Eventos/Chuva de Estrelas, uma estrela a mais foi coletada
  sem voar até ela (coletadas=2, esperado 1; a chuva pagou +4 ⭐ em vez
  de +2) — mesma família do flake do segredo perto da estrela
  documentado no ciclo do Morador (um colecionável no caminho é pego
  junto e a conta do teste sobe); o jogo está certo, o teste é que não
  isola a medição dos outros colecionáveis. Não relacionado à Luz do
  Sonho (a luz não coleta nada e não toca em estrelas, eventos,
  fragmentos ou segredos).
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
