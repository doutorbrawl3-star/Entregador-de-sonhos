# Inventário — Entregador de Sonhos 3D

Atualizado pelo Diretor de Desenvolvimento. Verificado no código; comportamento
em navegador real ainda não verificado jogando (testes são de código/Node).

## Arquitetura do código (arquivos)
- `index.html` (~389 linhas): telas, HUD, controles, minimapa — com o
  logotipo da tela inicial (emblema SVG inline + nome em texto real).
- `style.css` (~473 linhas): linguagem visual "Noite Acolhedora" —
  paleta em 36 tokens em :root, botões com hierarquia ouro/vidro,
  títulos com gradiente dourado, painéis unificados, chips do HUD em
  pílula, telas com fade de entrada; só CSS, sem regra nova.
- `js/sonhos.js` (~1.894 linhas): dados — 7 tipos de sonho, noites, loja, asas,
  rastros, relâmpago, dourado, lua cheia, estrela cadente, fragmentos,
  correntes, anéis, nuvens, vagalume, minimapa, infinito, oficina, visual,
  segredos, eventos (6 tipos — chuva, alfa, nevoeiro, meteoros, luaVermelha,
  semLua; VISUAL.ceu.semLua #080b22/#101a38/#2c2340), casas com identidade (CASAS), vento e velocidade (VENTO),
  orbes com identidade por tipo (ORBES + ondaOrbe), colisão suave (COLISAO),
  personagens com vida (PERSONAGENS: cachecol, piscar, vagalume, comedor),
  postes apagados (POSTES), chão e ruas com vida (RUAS: vaga-lumes do bairro),
  IA menos previsível (IA_COMEDORES: farejo e pinça, sinal do farejo
  com "?" âmbar, nariz para baixo e "snf" de perto, sinal da pinça com
  "!" laranja do interceptador), histórias sem texto
  nos jardins (HISTORIAS_JARDIM: um objeto por morador), títulos de
  entregador (TITULOS: 7 títulos por entregas totais), sons da noite
  (SONS_NOITE: grilos e pio da coruja), coruja do bairro (CORUJA:
  poleiro, voo de fuga, graça, gesto do pio), luz do sonho (LUZ_SONHO:
  halo e poça de luz na cor do sonho, mais fortes perto da casa certa),
  farejo de segredos do Pirilampo (VAGALUME.farejo: raio 30, halo e luz
  mais fortes perto do segredo, sino uma vez por segredo por noite,
  mensagem de texto uma só vez por sessão, após 5s de noite),
  janelas que escurecem com o perigo (JANELAS_PERIGO: raio 14, fator
  0,25, fade 3 — as janelas acesas/mornas de cada casa têm materiais
  próprios e escurecem perto de um Comedor caçando), personalidades
  dos Comedores (PERSONALIDADES: Caçador direto, Emboscador no ponto
  previsto, Volúvel flanqueando a 20u, Tímido com medo a 10u/3s/
  recarga 4s — olhos e chifres na cor da personalidade, Alfa Caçador),
  música por noite (MUSICA_NOITES: 6 temas — Noite 1 220 Hz/4000 ms,
  Noite 2 196 Hz/4600 ms, Noite 3 246,94 Hz/3600 ms, Noite 4 220 Hz/
  3400 ms com sino agudo, Infinita 174,61 Hz/3200 ms, dia 261,63 Hz/
  3800 ms "Manhã no Bairro"; o pulso da tensão transpõe pela mesma
  razão raiz/220).
- `js/jogo.js` (~12.437 linhas): cena 3D, voo, entregas, IA, efeitos, áudio.
- `js/nivel.js`: XP + Nível de Entregador (ganhar/estado/desbloqueios — XP por entrega e por cada ação de bônus, curva 50×L, teto Nv.10, 5 desbloqueios reais).
- `js/missoes.js` (~165 linhas): 🎯 Missões (lista/porId/garantir/progresso/concluida/ativas/principal/registrar/estado/forcar/zerar — 12 missões fixas em ordem, progresso em segundo plano, modo max para combo e rasante, recompensa finita +300 ⭐ e +290 XP).
- `js/loja.js` (~227 linhas): compras e equipamentos.
- `js/save.js` (~201 linhas): save com migração de versões antigas.
- `js/album.js` (~55 linhas): Álbum de Sonhos.
- `js/historias.js` (~97 linhas): Histórias dos Moradores (garantir/estado/
  revelar/capsDe — 3 capítulos por morador, +10 ⭐ ao completar).
- `js/criacao.js` (~160 linhas): Criação de Sonhos (garantir/receita/
  ehCriado/desbloqueada/falta/podeCriar/criar/coletarElemento/consumirPronto/
  estado/requisito — 8 receitas, desbloqueio por tipo: 'criados',
  'entregas' (total da sessão, o contador dos Títulos) ou 'historias'
  (completas); elementos por entrega com teto 9, 1 pronto por vez).
- `js/desafio.js` (~260 linhas): Desafio Diário (sorteio por data).
- `js/oficina.js` (~115 linhas): Oficina de Sonhos (níveis e lapidação).
- `js/titulos.js` (~73 linhas): Títulos de Entregador (garantir/indicePara/
  estado/verificar — sobe de título e paga o bônus uma só vez).
- `teste-fumaca.js` (~13.637 linhas): 3617 verificações de lógica em Node.

## Sistemas e mecânicas
- Céu e luz: tone mapping ACES (exposição 1.15), céu em gradiente com domo
  (3 paradas por modo: noite, lua cheia, alvorada), lua com crateras e halo
  em sprite que atravessa o céu durante a noite (nasce no leste, alto no
  meio, põe-se no oeste — arco x ±135, y 18→96, z -110; progresso =
  1 − tempoRestante/cfg.tempo; congela na pausa/modo foto/festa; recomeça
  a cada noite e a cada onda da Infinita; no menu fica na posição de
  criação), estrelas em 2 camadas que cintilam, janelas com variação de
  luz (20 acesas, 6 mornas, 6 apagadas), poças de luz sob os postes,
  reflexos na rua molhada (na chuva, um risco quente sob cada poste,
  na medida da chuva, que some junto com a lâmpada apagada),
  névoa na cor do horizonte, luz hemisfério base 0.65.
- Campanha: 4 noites (3, 5, 6 e 8 entregas), timer por noite, estrelas por tempo.
- ☀️ O Dia (Evolução Definitiva, Fase 1 — fatia 1, 2026-12-08): depois de
  completar uma noite da campanha (Noites 1–3), o resumo oferece
  "☀️ VER O DIA" e o bairro amanhece — céu diurno (VISUAL.ceu.dia: topo
  #4f9fe0, meio #8ec8f0, horizonte #ffd9a0), sol como sprite aditivo
  (0 meshes novas), lua e estrelas escondidas, luz ambiente cheia
  (0,65 + 0,45 = 1,1) e a luz direcional da lua recolorida de sol
  (#fff2cc, 1,1, alta). As 9 nuvens decorativas ficam brancas e quase
  opacas ao sol (DIA.nuvens.dia 0xffffff/0,9) e voltam ao azul-pálido
  translúcido à noite (0xdfe8ff/0,55, num material único partilhado); um
  bando de 4 pássaros-sprite cruza o céu só de dia (formação liderada,
  ±100u, altura 30–42u, 6–9 u/s, asas batendo a cada 0,28s, fade nas
  bordas; 0 meshes novas). O kCeuAtual desce de ~1 (alvorada da festa) para
  0 em 6s (DIA.nascerSeg) e o céu de dia aparece por baixo da
  alvorada — e o sol NASCE junto: começa baixo no horizonte leste
  (135, 12, -60), laranja (0xff8a3c) e 1,35x maior, e sobe até o lugar
  dele (80, 130, -60) no mesmo ritmo do céu (Fase 5, fatia 3,
  2026-12-08). A saída do dia também tem céu: "🌙 COMEÇAR A NOITE"
  põe o sol — ele desce para o horizonte oeste (-135, 12, -60) em
  3,5s (DIA.porSolSeg), o céu passando pela paleta do entardecer
  (VISUAL.ceu.entardecer: topo #2a1b4a, meio #6b2d4e, horizonte
  #e86a3c) antes da noite; as nuvens ficam laranja no pôr-do-sol
  (DIA.nuvemEntardecer 0xffb38a/0,85) e as estrelas voltam na 2ª metade
  — o jogador voa durante os dois, e a pausa/modo foto congelam os
  dois. O jogador voa livre (voo e câmera iguais aos da noite) sem
  Comedores, pedidos, relógio, eventos ou recompensas — o loop pula os
  sistemas da noite com guardas !emDia (cronômetro, recarga/entregas,
  Comedores, postes, janelas de perigo, música reativa, ambiente,
  trovão, estrela cadente, fragmentos, correntes, rasante, anéis,
  segredos, névoas, zona segura, luz do sonho, relâmpago, evento,
  tutorial, guia da mochila, seta-guia) e mantém voo, câmera, limite do
  voo, rastros, reflexos, jardins e os sistemas escondidos (Pirilampo,
  coruja, vaga-lumes, morador — todos no-op quando escondidos). Saídas:
  "🌙 COMEÇAR A NOITE" (encerrarDia → pôr-do-sol de 3,5s → novaNoite(save.noite)) e "🏠 MENU" (voltarMenu
  com encerrarDiaVisual, sem pôr-do-sol); a pausa no dia esconde o REINICIAR e fala do
  dia; o modo foto esconde a barra do dia; Espaço e X são não-op no dia
  (sem eles, o Espaço quebraria em tentarEntregar com o pedido nulo e o
  X gastaria o Pó). HUD do dia: "☀️ Dia", chip "☀️ Dia · voo livre",
  sem barra de tempo, sem ENTREGAR, sem chips da noite. O dia não toca
  no save (save.noite já avançou no fimDaNoite) e não aparece na derrota
  nem depois da Noite 4. Conteúdo do dia (investigar, coletar, preparar)
  é das Fases 2–3 e não existe ainda.
- 🕵️ Desejos da manhã (Evolução Definitiva, Fase 1 — fatia 2, 2026-12-08):
  o dia agora tem conteúdo — a primeira causalidade dia → noite. Ao
  entrar no dia, sortearDesejos(noite) sorteia os desejos da próxima
  noite (quantidade = ESPECIAIS.porNoite[noite-1]: 1 na Noite 2, 2 nas
  Noites 3–4; só casas que terão pedido na próxima noite, tipos
  distintos, emoção aleatória animado/cansado/preocupado) e os moradores
  acordam em pé no jardim da frente (lado oposto ao objeto da história
  do jardim) com balão de pensamento em sprite (estado + emoji do sonho,
  renderOrder de leitura 10, 0 meshes; 5 meshes por morador: corpo,
  cabeça, cabelo, 2 braços — nos arquivos; 3 meshes na hospedada, sem
  braços). Voar a ≤ 10u na horizontal revela o desejo (mensagem com o
  nome e o tipo, sino quente do especial, chip contando "🕵️ X/Y"); todos
  descobertos pagam +5 ⭐ na hora (uma vez por dia). A noite honra os
  desejos: aplicarDesejosNaNoite marca cada casa desejada como Pedido
  Especial do tipo desejado (com troca de pedido quando a casa não tinha
  um — preserva os tipos sorteados); dourado e relâmpago nunca caem em
  casa desejada e o sorteio aleatório só completa a quantidade da noite.
  Sair do dia pelo MENU mantém os desejos (amarrados ao número da
  noite); a Infinita os descarta. Na hospedada o sorteio é entre as 8
  casas (a troca garante o pedido na casa desejada) e o morador tem 3
  meshes. Bug conhecido e corrigido (2026-12-08): na hospedada o chip do dia
  nascia como "☀️ Dia · voo livre" e só virava "🕵️ X/Y desejos" na
  primeira descoberta — a correção (atualizarChipDesejos() ao entrar no
  dia) foi aplicada pelo builder e verificada pelo harness novo (60/60
  em 2/2 execuções, chip 0/1 e 0/2 na entrada).
- 😴 Dorminhoco diurno (Evolução Definitiva, Fase 1 — fatia 3, 2026-12-08):
  a primeira entrega do dia. Ao entrar no dia, sortearDorminhoco sorteia
  um morador que dorme de dia numa casa fora das casas de desejo, com
  tipo aleatório (DREAMS); o marcador reutiliza o orbe/feixe/anel da
  casa em azul 0x7ab8ff (h.dream = o tipo, para a animação seguir o
  ritmo dele; h.active=false, h.dorminhoco=true, h.orbEsc=1) e a placa
  diz "💤 {curto} · {TIPO}" (drawLabel, cor '#7ab8ff'). A recarga
  diurna na Agência (6.5u, como a da noite) carrega SÓ o sonho dele;
  tentarEntregarDorminhoco (via tryDeliver quando emDia) entrega a <
  7u do ponto da janela (h.pos.x, 3.4, h.pos.z) por +15 ⭐ fixos — sem
  combo, lua cheia, Oficina ou lapidado, sem tocar em G.delivered,
  pedidos, Desafio Diário, Álbum ou Títulos — e o morador acorda e
  acena (mostrarMorador + iniciarGesto(1) + burst azul + sfx('spec') +
  vibração 30ms + floatScore '+15 ⭐ 😴' classe 'dorminhoco'). Sem o
  sonho, o aviso da noite ("Você não tem o sonho"); entre 7u e 20u, o
  aviso "chegue mais perto da janela". O bloco diurno do loop gerencia
  recarga, G.nearHouse, promptBar e btnDeliver (azul com a classe
  'dorminhoco' quando tem o sonho, 'falta' quando não tem); o
  atualizarMorador roda no dia quando há morador ativo; o chip do dia
  conta "😴 dormindo/entregue"; o minimapa marca a casa em azul (ponto
  4.4 + anel 7) e minimapaUltimo.dorminhoco; esconderDorminhocoDia (no
  encerrarDiaVisual) limpa marcador, h.dream/h.dorminhoco e o sonho não
  entregue da mochila. Estatística dorminhocos (freshStats + migração +
  card stDorminhocos + estadoMoradores). Ganchos: estadoDia().dorminhoco
  {casa, tipo, tipoNome, morador, entregue, marcador, placa, janela} +
  dicaEntregar (promptBar) e voarAteDorminhoco() (2u à frente da janela).
  Nos arquivos, o marcador é um grupo novo (orbe + anel + placa sprite +
  luz, 2 meshes) com balanço no atualizarDia; na hospedada, reutiliza o
  marcador da casa (0 meshes novas) e o refreshHUD do dia redesenha as
  bolinhas da mochila quando o conteúdo muda.
- 🌅 Preparação da Manhã (Evolução Definitiva, Fase 1 — fatia 4, 2026-12-08):
  o que colher e o que preparar no dia. Ao entrar no dia,
  nascerEssenciasDia sorteia 3 essências douradas (DIA.essencias:
  quantidade 3, recompensa 2, raioColeta 3, altura [2.5, 4] — na
  hospedada 2,8–3,7u, com balanço ±0,3u; pontos: jardins + ruas, ≥14u
  entre elas) com folgas (longe do jogador >8u, da Agência >10u XZ, das
  janelas >9u XZ, umas das outras >6u, fora de colisões com folga 2,0,
  longe dos moradores do dia >8u XZ); cada essência é um grupo (núcleo
  octaedro + halo, 2 meshes) que flutua baixo com balanço e ímã (mesmo
  raio da noite). Coletar paga +2 ⭐ na hora (explosão dourada, popup
  "+2 ⭐ ★" classe 'essencia', sino ascendente, vibrate 15ms) e soma a
  estatística essencias; sem respawn no mesmo dia; sair do dia esconde
  as essências (encerrarDiaVisual) e o preparado sobrevive no save
  (preparadoDia {tipo, noite}, validado no mesclar). Com 3/3, a Oficina
  aberta pelo dia (botão 🧪 OFICINA #btn-dia-oficina na #dia-barra, entre
  COMEÇAR A NOITE e MENU; mostrarOficina com origem 'dia' congela com a
  flag pausado=true sem tela de pausa; a tecla P não despausa com a
  Oficina aberta; voltarDia() despausa e restaura o HUD) mostra a seção
  #oficina-preparacao com 1 botão PREPARAR grátis por tipo (7); preparar
  grava save.preparadoDia e o segundo é recusado. Na noite seguinte, o
  tipo preparado paga ×1,25 (DIA.preparacao.mult) depois do nível da
  Oficina e do lapidado — com o mesmo fator na conta sem combo, para o
  combo real não carregar o bônus — e soma preparadoBonusNoite (linha no
  resumo, popup com ★ e classe 'preparado', mensagem "★ Sonho Preparado!
  (+25%)"); expira no fimDaNoite; não vale na Infinita. O chip do dia
  conta "★ n/3 essências" e "★ {Nome} preparado". Ganchos: estadoDia()
  .essencias {total/coletadas/ativas/pos} + .preparado + .preparadoBonusNoite
  + .oficinaDia + .pausado, voarAteEssenciaDia(), prepararSonhoDia,
  definirPreparadoDia(tipo, noite), voltarDia; estadoResumo().preparadoBonus.
  Na hospedada, as essências nascem por pontos (jardins + ruas) e o
  preparado só troca com a guarda (aviso "Você já preparou um sonho para
  esta noite!"); o botão do tipo preparado fica desabilitado. Com ela, a
  Fase 1 está completa.
- Orçamento de meshes (2026-12-07): geometria estática fundida com
  fundirGeometrias — árvores 52→2 malhas, postes 16→1 (lâmpadas e poças
  separadas, com material próprio), faixas da rua 35→1, calçadas 6→1,
  nuvens decorativas ~37→9; censo padronizado no teste de fumaça
  (gancho estadoMeshes: total e visíveis no início das Noites 1–4 —
  Noite 4: 805/750, tudo abaixo do teto de 900; na hospedada 876/780).
  Os reflexos somam 16 malhas nos arquivos (12 na hospedada).
  As casas (470 malhas + 8 poças do bairro que acorda = 478; na
  hospedada 508 + 8 = 516) ficaram fora da fusão.
- Noite Infinita: ondas de 8 entregas, 3 vidas, dificuldade crescente, recorde.
- Sonhos: 7 tipos + Dourado (50%/noite, triplo) + Relâmpago (20s, +5 ⭐).
- Marcadores: cada tipo de sonho tem um orbe com identidade própria —
  pulso (ritmo + desenho da onda), anel no seu ritmo, balanço vertical,
  tamanho e inclinação (ORBES em sonhos.js, ondaOrbe pura); o dourado e
  o relâmpago mantêm o pulso próprio deles; o especial é rosa com o
  ritmo do tipo; a Oficina deixa o orbe maior e mais brilhante por
  nível e o lapidado maior ainda.
- Coleta: estrelas douradas no voo (+2), Estrela Cadente (+10 ⭐),
  Fragmentos de Sonho, Correntes de Sonho (colunas douradas, +2 ⭐ e turbo —
  cada uma vaga devagar ao redor da âncora, órbita de até 4u, volta em ~50s;
  o nascimento escolhe a melhor âncora entre 40 sorteios e os alvos do céu
  nascem longe da órbita inteira, não só da posição atual),
  Anéis de Sonho (cadeia até +6 ⭐), Segredos do Bairro (3 estrelas
  escondidas por noite, +5 ⭐ cada, sem renascer, 1 por onda na Infinita).
- Loja: Mochila (3→5→8), Asa (velocidade), Pó do Sono (congela Comedores),
  Lanterna Lunar (revela Comedores), Bolha de Sonho (bloqueia roubo),
  Asas colecionáveis (5), Rastros colecionáveis (5).
- Oficina de Sonhos: níveis por tipo de sonho (Nv.1→3, 40/90 ⭐, entregas
  pagam ×1,25/×1,5) + Sonho Lapidado (2+ entregas do tipo na última noite,
  20 ⭐, próxima entrega vale o dobro, 1 por vez).
- Progressão: moedas ⭐, combo (🔥 xN, +2 ⭐ por nível até +6, na base antes dos multiplicadores; popup e resumo mostram o valor real multiplicado — ex.: lapidado Nv.3 em 2ª entrega paga +6, não +2), Álbum (7 tipos, +50 ⭐), estatísticas,
  Desafio Diário (+25 ⭐, sequência de dias), Títulos de Entregador (7 títulos
  por entregas totais, +785 ⭐ no total da carreira, cartão no menu com barra),
  conquistas via estatísticas.
- Moradores: cada casa tem um morador com nome (Dona Lúcia, Seu Tonho,
  Vovó Nina, Beto, Dona Cida, Seu Zé, Luna, Theo); 1–2 casas por noite
  fazem um Pedido Especial (+8 ⭐, placa rosa, coração e agradecimento);
  ao entregar qualquer sonho, o morador aparece na janela de cima e
  acena (pijama e cabelo na cor dele, brilho quente na janela — rosa e
  mais tempo no pedido especial), com sino suave e contagem de acenos
  nas estatísticas.
- Janelas vivas (rotina na janela, Fase 2 fatia 1, 2026-12-08): a janela
  de cima de cada casa mostra a silhueta do morador — acordado e
  respirando de leve (±0,03u) enquanto o pedido está pendente, deitado
  dormindo depois da entrega, com um "Z" azul-claro (#cfe6ff) que nasce
  a cada 4s, sobe 1,1u em 2,5s e some em fade; o bairro adormece casa a
  casa. 3 sprites por casa (acordado 0,95×1,5u, dormindo 1,35×0,62u, Z
  0,5u) com 3 texturas de canvas partilhadas, ordem de leitura 10, sem
  escrever profundidade — 0 meshes novas. O estado é derivado do
  pedido/entrega da casa (sem estado novo); durante o aceno do morador
  3D as silhuetas somem; congela na pausa/modo foto e some no menu, no
  fim de noite/corrida, na noite nova e no dia. A cadeia pode reacordar
  uma casa. Config JANELA_ROTINA em js/sonhos.js; ganchos
  estadoRotinaJanelas()/passoRotinaJanelas() no __jogoTeste.
- Rotinas com horários (Fase 2 fatia 2, 2026-12-08): cada morador tem um
  turno em MORADORES (5 de dia, 3 de noite — Luna observa as estrelas,
  Seu Zé pesca de madrugada, Beto entrega pão antes do sol). À noite o
  noturno com pedido trabalha na janela — 4ª textura de canvas
  partilhada (criarTexturaSilhuetaTrabalhando: silhueta sentada à mesa,
  lamparina #ffcf8a), mesmo sprite do acordado, 0 meshes e 0 sprites
  novas; de dia o noturno dorme na janela com o "Z" (mesmo ritmo da
  noite), o morador do dia some da janela e o dorminhoco acorda após a
  entrega; dorminhoco sempre noturno, desejos sempre de moradores do
  dia (sorteios filtrados por turno). Mensagem da manhã com o trabalho;
  parágrafo 🕰️ na ajuda. Gancho estadoRotinaJanelas() com o campo
  trabalhando por casa; estado 'trabalhando' em atualizarRotinaJanelas.
- Histórias dos moradores (Fase 2 fatia 3, 2026-12-08): cada morador tem
  `historia: [c1, c2, c3]` em MORADORES (24 textos em pt-BR — quem é / o
  que sonha / o que mudou desde que os sonhos chegam; o mistério fica
  intacto, ninguém sabe quem é o entregador). Revelação em 3 momentos que
  já existem: entregar à noite, descobrir o desejo de dia, entregar ao
  dorminhoco — cada um revela o capítulo seguinte, com anúncio curto na
  mensagem da entrega e o texto completo no cartão 📖 HISTÓRIAS DOS
  MORADORES do menu (★ NOVO no recém-revelado, `🔒 n.???` nos trancados,
  cabeçalho `X/24 capítulos — Y/8 histórias completas`). Completar os 3
  capítulos paga +10 ⭐ uma só vez (80 ⭐ finitos). Módulo js/historias.js
  (garantir/estado/revelar/capsDe); save.historias = {caps, recompensa,
  ultima} com migração; ganchos em tentarEntregar, atualizarDia e
  tentarEntregarDorminhoco; 2 linhas nas estatísticas e 1 na ajuda. 0
  meshes novas.
- ✨ Criação de Sonhos (Fase 3, fatia 1, 2026-12-08): cada entrega rende 1
  elemento do tipo entregue (teto 9 por tipo; no teto não soma) e a Oficina
  ganhou a seção "✨ Criar sonho" — 4 receitas de 2 elementos (Férias
  Encantadas Praia+Mar ×1,5; Expedição nas Nuvens Voar+Aventura ×1,75;
  Baile da Juventude Festa+Jovem ×1,75, desbloqueia com 1 criado; Caça ao
  Tesouro Tesouro+Aventura ×2, com 3 criados). Craft atômico (sem
  elementos, trancada ou com um pronto, não consome nada) e só 1 pronto
  por vez. O criado é curinga: entra PRIMEIRO na mochila ao recarregar na
  Agência (bolinha lilás ✨ com o nome da receita), serve em qualquer
  pedido (o botão vira ✨ ENTREGAR), paga o multiplicador na mesma cadeia
  dos outros bônus, some ao ser entregue; o tipo entregue continua
  contando para álbum, Oficina, histórias e desafio; não vale para o
  dorminhoco diurno. Popup lilás "+N ⭐ ✨", mensagem com receita, mult e
  elemento colhido; arpejo de criação (523,3/659,3/1046,5 Hz, triangle,
  respeita sons desligados); estatística vitalícia "✨ Sonhos criados" e
  linha na ajuda. Módulo js/criacao.js; save.criacao = {elementos, pronto,
  criados} com migração + estatisticas.criados. 0 meshes novas.
- ✨ Novas receitas de sonhos criados (Fase 3, fatia 2, 2026-12-08): o
  livro dobrou para 8 receitas com desbloqueio cruzado — Mergulho nas
  Estrelas (Mar+Voar, ×1,75, com 5 criados), Acampamento sob as Estrelas
  (Praia+Aventura, ×2, com 1 história completa), Teatro dos Sonhos
  (Festa+Tesouro, ×2, com 25 entregas totais da sessão) e Jardim das
  Borboletas (Jovem+Mar, ×1,5, com 8 criados); 8 pares distintos entre
  os 21 possíveis; tranca na Oficina no idioma do desbloqueio (CRIE /
  FAÇA / COMPLETE) e ajuda explicando os três jeitos. De quebra,
  corrigido um P1 desde a fatia 1: a cadeia podia sortear o sonho criado
  como tipo e quebrar (TypeError em sonho.id) — filtro em tentarCadeia.
  0 meshes novas. O Nevoeiro Espesso reconstrói a mensagem com o anúncio
  junto (verificado na hospedada: o bloco já incluía `+textoHistoria`).
- Entregas em cadeia: ao entregar um pedido especial (com a noite em
  andamento), a casa vizinha mais próxima sem pedido pendente também
  quer um sonho — o tipo que o jogador ainda carrega na mochila (ou um
  tipo novo, se a mochila estiver vazia) — valendo +4 ⭐ fixos além do
  ganho normal; marcador verde-menta #8affd1 (orbe 0,75 com o pulso do
  tipo, placa "🔗 CURTO · TIPO", anel no minimapa), sino de duas notas
  (1046,5→1318,5 Hz), botão "ENTREGAR 🔗 CADEIA", popup verde-menta;
  bônus opcional — não conta nos pedidos da noite, nunca encadeia a
  cadeia, expira ao amanhecer e nunca rouba o tipo dourado nem o
  relâmpago; estatísticas vitalícias (com migração), contadores da
  noite e linha no resumo do fim de noite e da Infinita.
- Voo: física com aceleração/freio, banking, arfagem, turbo com stamina,
  joystick flutuante (a base aparece onde o polegar pousa na metade
  esquerda; o 1º contato lê zero — o centro É o toque; a base fica
  onde o polegar a deixou) + botões, WASD/setas + Espaço no PC,
  câmera com FOV dinâmico
  e antecipação vertical (o olhar sobe ao subir e desce ao mergulhar,
  até ±4u; altura da câmera com amortecimento próprio; rolagem leve nas
  curvas, teto 0,12 rad).
  Vento e velocidade visíveis: 64 traços de vento azul-claros que correm
  para trás conforme a velocidade (invisíveis abaixo de 5 u/s, opacidade
  e comprimento crescendo com ela, somem em baixo desempenho/pausa/modo
  foto/menu); o som do vento cresce com a velocidade, respeita sons
  desligados e cala na pausa/modo foto/menu.
- Voo Rasante: voar a ≤3,5u de altura e ≥12 u/s paga +1 ⭐ a cada 2s
  (histerese: sai só acima de 4,0u ou abaixo de 10,5 u/s, zerando o
  relógio sem pagar), com teto de +10 ⭐ por noite — por corrida no
  Modo Infinito, sem zerar entre ondas e somando nos pontos; um raspão
  de verdade na parede ou um roubo de verdade quebra o rasante (a Bolha
  bloqueando o roubo não quebra); chip '🛫 X.Xs'/'🛫 MAX' no HUD, popup
  '+1 ⭐ 🛫' azul, assobio ascendente, explosão azul e vibração de 15ms;
  contagem de rasantes nas estatísticas (com migração) e nos resumos de
  fim de noite ('· 🛫 N rasante(s) (+X ⭐)') e da Infinita ('· 🛫 N').
- Mergulho que acelera: descer em picada (vel.y < −4) soma gravidade de
  10 u/s² ao longo da direção do voo e enche um orçamento de 0–5 que
  eleva o teto de velocidade para velMax + extra (~18,5 u/s sem turbo,
  o jeito mais rápido de voar); nivelado o orçamento esvazia a 3/s,
  subindo forte (vel.y > 4) a 6/s; "fiu" descendente (880 → 587,3 Hz)
  e guia de primeira vez ao engatar (uma só vez por save); o feedback
  é o vento, o FOV e o som do vento que já escalavam com a velocidade;
  congela na pausa/modo foto, zera na noite nova; sem botão novo, sem
  ⭐, sem chip e sem estatística — pura física e game feel.
- Afinação do teto por arrasto (2026-12-07): o arrasto com entrada é
  derivado do teto — arrasto = aceleração ÷ (teto × 1,14), com o turbo
  cortado no teto do vento (23 u/s) — então a Asa Veloz cumpre o que a
  loja promete: Nv.1 cruza a 13,5 u/s, Nv.2 a 16,9 (+25%) e Nv.3 a 20,3
  (+50%), e o turbo leva a ~23; os 14% de folga são o desenho antigo
  preservado (15,4/13,5), para o clamp segurar o cruzeiro firme contra
  vento e curvas; na Nv.1 o arrasto volta a ser exatamente 2,6, como
  era. O arrasto sem entrada (5,5) não mudou: soltar continua freando
  igual. Na hospedada o turbo é ×1,55 (arquivos ×1,7): lá o turbo Nv.1
  chega a ~20,9 e só a Nv.3 com turbo bate os 23.
- Colisão suave com casas e árvores: o bairro é sólido — 61 colisores
  (8 caixas de casa com topo por arquétipo, torreão da Luna, 26 copas e
  26 troncos); empurrão para fora + cancelamento da velocidade para
  dentro (o resto vira deslize ao longo da parede, sem travar o jogador);
  voo livre por cima do telhado; raspão com som grave curto + poeira
  dourada ao encostar com força (só no encontro, nunca deslizando;
  respeita sons desligados) e contagem de raspões nas estatísticas;
  nenhum alvo do céu nasce dentro de um colisor.
- Chão e ruas com vida: grama e asfalto com textura procedural em canvas
  (sem arquivo externo); a rua transversal tem faixas e calçadas como a
  principal e a faixa de pedestres marca o cruzamento; 36 vaga-lumes do
  bairro dançam baixo sobre jardins e ruas (verde-dourado claro, piscando
  cada um no seu ritmo — só visual, sem coleta); a chuva molha as duas
  ruas juntas (rugosidade 0,25, volta a 1 sem chuva) e acende os
  reflexos: a luz quente de cada poste se espalha no asfalto molhado.
- Histórias sem texto nos jardins: cada jardim tem um objeto do morador
  no jardim da frente (casinha de passarinho da Dona Lúcia, banco do Seu
  Tonho, cadeira de balanço da Vovó Nina, bicicleta do Beto, regador da
  Dona Cida, vara de pescar e balde do Seu Zé, telescópio da Luna, pipa
  rosa do Theo voando a ~3,4u com corda esticada até a estaca); 3
  animados (pipa, cadeira, telescópio); só visual, sem coleta, sem
  colisor, congela na pausa/modo foto; 33 malhas no total.
- Inimigos: Comedores de Pesadelo — patrulha com farejo (45% de chance de
  parar 1,2–2,5s girando ao chegar ao ponto, sem ficar cego), e o farejo
  se lê de longe: "?" âmbar acima da cabeça, nariz para baixo farejando
  o chão e "snf" audível de perto (uma só vez por entrada nos 25u) — sem
  regra nova, a pausa continua não cegando e a caçada apaga o sinal na
  hora; e a pinça se lê também: o interceptador mostra "!" laranja
  acima da cabeça (o perseguidor direto não mostra nada), com o mesmo
  pulso do "?" — o "!" nunca aparece junto com o "?" e some na hora
  quando o papel passa ao próximo Comedor; sem regra, som ou mesh nova.
  Perseguição em pinça (com 2+ perseguindo, só o primeiro vai direto e os outros
  interceptam o ponto previsto do jogador; sozinho, perseguição direta),
  roubo de sonho, escapáveis com empurrão; Pirilampo avisa quando um chega
  perto. Em perseguição os olhos inflam (1,35x, brilho 3,2), o corpo estica (X 1,15),
  as asas batem a 11/s (6/s em patrulha) e há um tremor de 0,4s ao rugir.
  Os Comedores apagam os postes por onde passam (1 a cada 8s por Comedor,
  nunca congelados pelo Pó): a lâmpada escurece e a poça de luz some; voar
  perto reacende e paga +1 ⭐ na primeira vez de cada poste por noite
  (por corrida na Infinita) — com contagem nas estatísticas e no resumo.
  🪟 Janelas que escurecem com o perigo (2026-12-07): quando um Comedor
  caça, as janelas acesas e mornas das casas a até 14u XZ dele escurecem
  para 25% do brilho (fade ~0,5s) e voltam quando a caçada passa; a casa
  do pedido atual e a do morador acenando ficam acesas, e a Agência nunca
  escurece. Cada casa tem os próprios materiais de janela (acesa 1,1 e
  morna 0,45 por casa; a apagada continua partilhada); congela na pausa/
  modo foto, some no menu e no fim de noite/corrida, volta na noite nova
  e na Infinita; 0 meshes, 0 luzes, 0 sons, nenhuma regra nova.
  🏠 O bairro acorda com as entregas (2026-12-07): cada casa entregue
  fica acordada — as janelas ficam 1,5x mais quentes (acesa 1,1→1,65,
  morna 0,45→0,68) e uma poça de luz quente (raio 3,4u, opacidade 0,14)
  acende no jardim da frente, com fade de ~1s; no fim da noite o bairro
  inteiro está aceso. A cadeia reabre a casa (o brilho apaga até a
  entrega da cadeia) e a casa com pedido pendente nunca está acordada;
  o perigo escurece por cima (janelas E poça, a 25%) sem apagar o
  acordar. Congela na pausa/modo foto, zera no menu, no fim de
  noite/corrida e na noite nova; 8 meshes novas (1 poça por casa),
  0 luzes, 0 sons, nenhuma regra nova.
  ⚠️ Divergência entre as versões: na hospedada o gatilho da perseguição
  é 16u, nos arquivos é 20u (afinação pré-existente, ver AUDITORIA.md).
- Personagens com vida: o cachecol do jogador é uma cauda de 3 elos que
  esvoaça com a velocidade; os olhos dele piscam a cada 2,5–5,5s; o
  Pirilampo tem 2 asinhas (30/s) e 2 olhos, olha para onde voa e respira.
  🎉 Gesto de alegria na entrega (2026-12-07): a cada entrega o Jovem
  comemora — os braços (em pivôs nos ombros) sobem em "V", o corpo dá
  um pulinho e estica, com faíscas douradas; 0,9s na entrega normal,
  1,3s nas especiais (dourado, relâmpago, especial, cadeia ou combo
  x3+), com os braços subindo mais no grande; a lanterninha e a luz
  moram no pivô do braço direito; congela na pausa/modo foto, zera na
  noite nova e no menu; 0 meshes novas, sem regra nova.
- Coruja do bairro (2026-12-07): uma coruja pousa num telhado por noite
  (poleiro por arquétipo, medido na geometria de criarCasas); ela é o
  corpo do pio dos Sons da noite — inclina a cabeça e abre o bico junto
  com o "hu-hu" (0,9s), vira a cabeça a cada 3–7s, pisca, e foge em arco
  para outro telhado (1,6s, asas batendo 9x/s) quando o jogador chega a
  menos de 8u, com 2,5s de graça ao pousar; cada fuga conta "🦉 Corujas
  assustadas" nas estatísticas. 10 meshes, sem luz nova, sem colisor,
  sem regra nova; congela na pausa/modo foto, some no menu e no fim de
  noite/corrida, volta na noite nova e na Infinita.
- Luz do sonho (2026-12-07): o sonho carregado na mochila brilha — um
  halo (sprite com textura radial branca, tingido pela cor do sonho) ao
  redor do jogador e uma poça de luz no chão abaixo dele; a força segue
  a proximidade da casa-alvo (a mesma da seta-guia; sem casa, a Agência)
  — proximidade = 1 − dist/60, opacidade do halo 0,10→0,55, tamanho
  2,2→4,5u, poça 2,0→4,0u e op 0,05→0,22, respiração ±6% — e a cor é a
  do marcador da casa-alvo (dourado, relâmpago, especial rosa ou o tipo
  do sonho). Sem PointLight nova, 1 mesh a mais (a poça; o halo é
  sprite); congela na pausa/modo foto, some no menu e no fim de
  noite/corrida, volta na noite nova e na Infinita; sem sonho na
  mochila não há luz. Só presença e "quente/frio" sem texto — nenhuma
  regra mudou.
- Clima e mundo: chuva (noites 2–3), vento (Noite 4), lua cheia (Noite 4 e
  a cada 4 ondas), nuvens de névoa, névoa, estrelas cadentes no céu.
- Eventos Noturnos Imprevisíveis: a partir da Noite 2 (onda 2 na
  Infinita), cada noite sorteia um evento no meio (quando faltam 55% do
  tempo): Chuva de Estrelas (25s, estrelas caem a 6 u/s, +2 ⭐ cada),
  Comedor Alfa (35s, 1,35x maior, coroa dourada, 20% mais rápido,
  +6 ⭐ por escapar sem roubo) — e, desde 2026-12-07, com a Investida:
  mira 0,8s (brilho roxo pulsante, olhos inflamados, corpo recuado,
  rugido grave), investe a 26 u/s em linha reta travada para o ponto
  previsto do jogador, recupera o fôlego 1,2s, recarga de 7s; só como
  perseguidor direto, nunca interceptando na pinça; desvio conta nas
  estatísticas ("Investidas desviadas"), na noite e no resumo;
  Nevoeiro Espesso (30s, névoa 10/45,
  seta dourada pulsante, +3 ⭐ por entrega) ou Chuva de Meteoros
  (25s, 40 rastros laranja no céu, fragmentos caem nas ruas, no
  máximo 5 no chão, +3 ⭐ cada para coletar voando baixo) ou Lua
  Vermelha (30s, desde 2026-12-07: o céu fica vermelho — topo
  #140a24, meio #3a1626, horizonte #7a2a30, com o zênite índigo —, a
  lua #ff6a4a com halo #ff5a3c e luz #ff9a80; os Comedores voam 30%
  mais rápido e cada entrega vale +50%; é a exceção anunciada da
  regra de ouro dos eventos — o anúncio diz o risco E a recompensa, e
  o jogador pode se esconder na névoa até os 30s passarem; gongo
  grave 98→73,4 Hz, chip "🌕 Lua Vermelha Ns", contadores no resumo).
  Chip no HUD
  com contagem, anúncio com som, estatística "🌠 Eventos noturnos" e
  linha no resumo do fim de noite e da Infinita. Congelam na
  pausa/modo foto.

## Personagens e mundo
- Entregador: modelo com corpo, rosto, cachecol, asas com penas, mochila.
  Os braços vivem em pivôs nos ombros (o gesto de alegria os levanta);
  a lanterninha e a luz do jogador moram no pivô do braço direito.
- Pirilampo: vaga-lume companheiro verde-dourado, orbita e avisa perigo.
  🔥 Farejo de segredos (2026-12-07): com um segredo não coletado a até
  30u, o Pirilampo fica animado na medida da proximidade (1 − dist/30)
  — halo pulsa mais rápido e forte, luz 0,55→1,0, asinhas até 1,6x mais
  rápidas, corpo pulsando mais forte — sem apontar direção e sem voar
  até o segredo (é "quente/frio" sem texto, como a luz do sonho). Na
  entrada no raio toca um sino suave ascendente (1174,7→1568 Hz) uma só
  vez por segredo por noite; a mensagem de texto aparece uma só vez por
  sessão e só após 5s de noite. O alerta de Comedor passa por cima do
  farejo; coletar o segredo apaga o farejo. 0 meshes novas, sem luz
  nova, sem regra nova; congela na pausa/modo foto, some no menu e no
  fim de noite/corrida, some com o Pirilampo desligado, e o sino
  respeita "sons desligados". Na hospedada o halo calmo tem base 0,65
  (0,18 nos arquivos), então o pulso do farejo entra misturado pela
  própria proximidade — em cima do segredo vale a fórmula integral.
  🧚 Comemora junto (2026-12-07): a cada entrega ele dá uma volta
  rápida ao redor do jogador (1 volta na festa normal, 1,5 na grande),
  com a órbita aberta +1,2u (raio 3,4u), um looping que sobe 0,5u no
  meio da volta, asinhas 1,6x mais rápidas, halo mais forte que o calmo
  e luz em 1,0, e um chilro alegre (1318,5→1760 Hz) — mesma duração e
  mesmo nível do gesto (0,9s/1,3s), para os dois comemorarem em
  sincronia. O perigo passa por cima da alegria: Comedor a menos de 26u
  impede a festa de começar, cancela a festa no meio e o roubo também
  a cancela. A órbita só abre de verdade com a taxa de interpolação 20
  (o alvo gira a ~7 rad/s — com taxa 6/10 o raio ficava em 2,2u/2,8u);
  na hospedada o halo da festa é 0,9–1,0 (0,35–0,5 nos arquivos, onde
  o calmo é 0,10–0,26 — copiar o número para a hospedada, onde o calmo
  é 0,65±0,2, deixava a festa mais escura que o calmo). Congela na
  pausa/modo foto, zera na noite nova/menu/fim de noite/corrida, some
  com o Pirilampo desligado, e o chilro respeita "sons desligados".
  0 meshes novas, sem luz nova, sem regra nova.
- Comedores: corpo escuro, olhos vermelhos brilhantes, barriga e rabo.
- Bairro: 8 casas com identidade própria (5 telhados, 4 varandas, 5 jardins,
  4 chaminés — 8 combinações únicas, amarradas ao morador: torreão com
  janela redonda na casa da Luna, caixa d'água na do Beto, cerca branca na
  da Dona Cida), Agência, ruas, postes com cone de luz, árvores, jardins,
  prédios distantes.

## Telas e menus
- Menu principal (Jogar, Continuar, Configurações, Loja, Estatísticas, Álbum,
  Desafio do Dia), Configurações (música, sons, sombras, minimapa, Pirilampo),
  Loja da Agência, Estatísticas, Álbum, Pausa (continuar/reiniciar/menu),
  Fim de noite, Fim de jogo, Modo foto (esconde a interface).
- 🏠 Painel da Agência (2026-12-08, Evolução Definitiva Fase 4 fatia 3,
  categoria E): o cartão no topo do menu que resume tudo num olhar só —
  ⭐ e 🌟 Nv. + barra de XP (some no Nv. 10), próxima noite com nº de
  pedidos, os 7 elementos colhidos, receitas (contagem ou "dá para criar
  agora"), sonho criado pronto e sonho preparado — com os atalhos 🛒 LOJA
  (primeiro acesso à Loja pelo menu; o botão vira VOLTAR AO MENU e o
  fechar devolve ao menu; o fim de noite restaura COMEÇAR A NOITE) e
  🧪 OFICINA. Só leitura: nenhuma regra, preço ou recompensa muda. Na
  hospedada o cartão é painelCard/refreshPainelCard() com a tabela NIGHTS
  1-indexada (null no índice 0) e lojaFrom ('fim'/'menu').
- Menus com vida (2026-12-07, Missão 02 Fase B): a tela em si só some/
  aparece (fade) e os filhos entram em cascata (fade + subida de 12px,
  0,3s, passo de 40ms, teto no 8º filho); todo botão tem resposta ao
  toque (:active) e foco visível dourado no teclado; movimento reduzido
  desliga telas, cascata, chips e dica de uma vez.
- Tela de carregamento real (2026-12-07, Missão 02 Fase F): #tela-carregamento
  (orbe dourado pulsante, h1, barra + rótulo + %, HTML puro no início do
  body) com o boot fatiado em 10 passos (5% save, 12% motor, 25% estrelas,
  45% ruas, 55% postes/árvores, 65% Agência, 78% casas, 90% chuva/vento,
  93% Pirilampo, 100% Pronto!) cedendo o quadro por requestAnimationFrame
  entre as fases; a tela inicial nasce escondida e aparece no fim do boot;
  se o boot falhar (ou sem THREE), a carga some e a tela de erro aparece.
  Gancho __jogoTeste.estadoCarregamento() { pronto, pct, rotulo, passos,
  menuAoFim }. 0 meshes. Na hospedada a #boot ganhou #bootBar/#bootFill/
  #bootPct e startGame() é async (mesmos passos e rótulos).
- HUD (2026-12-07, Missão 02 Fase B — enxugado): duas fileiras com
  prioridade — a principal só com o vital (noite, tempo, moedas,
  entregas, vidas na Infinita) e os botões 📷/⏸ sempre ao alcance
  (espaço elástico empurrando para a direita); a contextual só com os
  chips do momento (combo, bolha, corrente, rasante, anel, segredo,
  nuvem, lua, relâmpago, especial, evento, vento), menor e com quebra
  de linha; os contadores de corrente/anel/segredo só aparecem depois
  da 1ª coleta da noite (o do segredo some com os 3 coletados); o chip
  que aparece entra com fade curto (só opacidade). Minimapa, seta-guia,
  botões ENTREGAR/PÓ/TURBO.

## Áudio (tudo sintetizado em WebAudio)
- Música ambiente (acordes), vento de voo, entrega (sobe de tom com o combo),
  roubo, compra, vitória, derrota, zap do relâmpago, chuva, som da lua cheia.
- Música reativa: camada de tensão com 3 níveis (calmo/alerta/perseguição)
  — pulso grave Lá+Mi ("tum-tum", 1,1s no alerta, 0,55s na perseguição),
  mesma tonalidade e andamento dos acordes; zera com o Pó do Sono,
  congela na pausa/modo foto, some no fim da noite/menu, respeita
  "música desligada".
- Sons da noite (2026-12-07): cama de grilos contínua e baixa por baixo
  da música (seno 4200 Hz pulsando 18x/s via LFO, volume 0.012) e pio
  distante de coruja ("hu-hu" 380→340 Hz, lado sorteado, a cada 18–45s,
  ×1.5 na chuva); com chuva os grilos caem para 0.006. Congela na
  pausa/modo foto, cala no menu e no fim de noite, respeita "sons
  desligados". A contagem dos pios roda em JS puro (testável sem
  AudioContext); o som real nunca foi ouvido.
- Sons do dia (2026-12-08, Fase 5 fatia 1): o dia tem tema próprio
  ("Manhã no Bairro", raiz Dó 261,63 Hz, 3800 ms, 0,04, sem brilho) e
  os pássaros no lugar da coruja (2–4 trinados agudos 2400–3400 Hz
  subindo de tom, lado sorteado, a cada 8–25s; o 1º chega em ~6 s); de
  dia os grilos calam e a coruja dorme (o relógio dela fica parado). A
  chamada da ambiência roda fora do `if (!emDia)` do loop e o ramo de
  dia vive dentro de ambiente(); congela na pausa/modo foto e respeita
  "sons desligados" como o pio. A contagem dos trinados roda em JS puro.
- Trovão distante nas noites de chuva (2026-12-07): nas noites de chuva
  (2, 3, 4 e Infinita), a cada 25–60s um relâmpago distante ilumina o
  horizonte (dois pulsos lentos em 0,9s, mais no horizonte ×0,45 que no
  meio ×0,25 e no topo ×0,12, luz ambiente +0,18, névoa clareando junto)
  e 1–3s depois um trovão grave rola (ruído branco com passa-baixa em
  120 Hz, cauda de 2,5s, volume 0,22); primeiro em 12–30s. Sem ⭐, sem
  HUD, sem texto, sem regra nova; 0 meshes e 0 luzes novas. Congela na
  pausa/modo foto, zera no menu e no fim de noite, respeita "sons
  desligados" (o clarão continua visual, o estrondo nem é contado). O
  clarão é suave de propósito (fotossensibilidade: nunca tela branca,
  nunca estrobo). O som real nunca foi ouvido, nem o clarão visto rodando.
- Música por noite (2026-12-07): cada noite tem seu tema — a mesma
  progressão de 4 acordes (Lá menor, em 220 Hz) transposta para a raiz da
  noite, com andamento e volume próprios: Noite 1 "Primeira Noite" (220 Hz,
  4000 ms, 0,045 — o tema de hoje, intacto), Noite 2 "Noite de Chuva"
  (196 Hz, 4600 ms, 0,038), Noite 3 "Noite de Vento" (246,94 Hz, 3600 ms,
  0,045), Noite 4 "Noite de Lua Cheia" (220 Hz, 3400 ms, 0,05, com sino
  agudo de 659,2 Hz por cima de cada acorde) e Infinita "Noite Infinita"
  (174,61 Hz, 3200 ms, 0,05). O pulso grave da tensão transpõe junto pela
  mesma razão raiz/220 (na Noite 1 continua 55/82,41 Hz); a noite recomeça
  do 1º acorde do tema novo e o timer recomeça no andamento dela (o acorde
  atual termina primeiro, sem corte); a abertura da noite apresenta o tema
  ("🎵 {nome} — a música desta noite!") e o menu volta ao tema de casa.
  Sem regra, preço, entrega ou dificuldade mudada; 0 meshes, 0 luzes,
  nenhum arquivo de som; com "música desligada" não há acorde nem pulso.
  A contagem dos acordes roda em JS puro (testável sem AudioContext); o
  som real nunca foi ouvido. ⚠️ Na hospedada NÃO havia loop de acordes —
  a música era só um drone contínuo de 3 notas; o startMusic agora roda
  o loop de acordes. O inventário de áudio da hospedada nunca foi
  auditado por dentro (vale checar se a música reativa, o trovão e os
  sons da noite existem lá como nos arquivos).

## O que NÃO existe ainda (verificado)
- Medição real de FPS no aparelho do Isaac.

- 🎵 Música por noite (2026-12-07): MUSICA_NOITES (5 temas) + definirMusicaNoite/estadoMusicaNoite — cada noite transpõe a mesma progressão de 4 acordes para sua raiz, com andamento/volume próprios e sino agudo só na lua cheia; o pulso da tensão transpõe junto; menu restaura o tema da Noite 1; música desligada zera acordes e contagem. 0 meshes, 0 luzes, sem arquivos de som.
