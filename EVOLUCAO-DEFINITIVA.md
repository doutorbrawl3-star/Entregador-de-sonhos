# EVOLUÇÃO DEFINITIVA — Super Prompt do Isaac (2026-12-07)

Diretriz do Isaac: transformar o Entregador de Sonhos num jogo 3D muito mais
profundo — dia e noite, cidade viva, criação de sonhos, missões, progressão —
SEM destruir nada que funciona e SEM reconstruir do zero. O loop contínuo
executa este plano ciclo a ciclo, uma melhoria significativa por vez, com
validação e relatório como sempre.

## O que já existe (não refazer)

- Oficina de Sonhos (níveis por tipo + Sonho Lapidado) — falta a CRIAÇÃO por
  combinação de elementos/receitas (seção 4 do super prompt).
- Loja integrada (asas, mochila, Pó do Sono, rastros, etc.) — falta mostrar
  tudo num painel único com moedas/nível/XP/materiais/pedidos/receitas (13).
- Pedidos Especiais, Entregas em Cadeia, moradores com nome/história
  (jardins, janela, gesto de alegria, reação ao roubo) — falta ROTINA
  (horários, trabalho, descanso) e HISTÓRIAS descobertas aos poucos (3, 10).
- Eventos Noturnos Imprevisíveis (5 eventos) — falta eventos DIURNOS e
  eventos raros de cidade (9).
- Desafio Diário e Títulos — falta SISTEMA DE MISSÕES (principais e
  secundárias) e XP/NÍVEL com desbloqueios (7, 12).
- Voo reconstruído + mergulho + afinação de arrasto — o item 8 é refinamento
  contínuo, NÃO reconstrução. Calibragem final depende do veredito do Isaac
  no celular.
- Noites 1–4 + Infinita, céu que clareia ao amanhecer — NÃO existe modo dia.

## Fases (ordem por dependência e impacto)

### Fase 1 — O Dia existe (seção 1, base de tudo)
- Estrutura de tempo: noite → amanhecer → DIA → noite. O dia é uma fase
  jogável entre noites, com seu próprio céu/luz/música, sem quebrar o fluxo
  atual (a noite continua sendo o coração do jogo).
- No dia: voar livre, investigar moradores (estado visível: cansado,
  preocupado, animado), descobrir os pedidos da próxima noite, coletar
  materiais, preparar sonhos na Oficina. O dia termina e a noite começa com
  os pedidos descobertos.
- Regra de segurança: a fase do dia nasce como fase curta e opcional no
  fluxo (pular dia permitido) até estar validada; só depois vira parte
  obrigatória do ciclo.
- [x] FEITO 2026-12-08 — fatia 1: a estrutura do dia (ciclo 2026-12-08,
  categoria C/H): depois de completar as Noites 1–3 da campanha, o resumo
  oferece "☀️ VER O DIA" e o bairro amanhece — céu diurno, sol, lua e
  estrelas escondidas, luz ambiente cheia, sem Comedores, pedidos,
  relógio ou eventos — e o jogador voa livre até "🌙 COMEÇAR A NOITE"
  (começa a próxima noite) ou "🏠 MENU". O dia não toca no save e o
  fluxo da noite não muda. O conteúdo do dia (investigar moradores,
  coletar materiais, preparar sonhos) continua sendo o resto da Fase 1
  e das Fases 2–3 — a próxima fatia é dar alguma coisa para fazer no
  dia, não só voar por ele.
- [x] FEITO 2026-12-08 — fatia 2: 🕵️ Desejos da manhã (ciclo 2026-12-08,
  categoria C/H): o dia ganhou o primeiro conteúdo — os moradores
  acordam no jardim com um balão 💭 (estado + sonho que querem hoje à
  noite); voar perto revela o desejo e descobrir todos paga +5 ⭐. Os
  desejos viram os Pedidos Especiais da noite seguinte (com troca de
  pedido quando a casa não tinha um; dourado e relâmpago nunca caem em
  casa desejada) — a primeira causalidade dia → noite do jogo. Sair do
  dia pelo MENU mantém os desejos; a Infinita os descarta. O chip do
  dia nasceu com um bug na hospedada ("☀️ Dia · voo livre" até a
  primeira descoberta) e já foi corrigido e verificado (60/60).
- [x] FEITO 2026-12-08 — fatia 3: 😴 Dorminhoco diurno (ciclo 2026-12-08,
  categoria C/H): o dia ganhou a primeira entrega — um morador dorme de
  dia (trabalha à noite) e quer um sonho: marcador azul na casa dele
  (orbe + anel + placa "💤 {curto} · {TIPO}"), o jogador carrega só o
  sonho dele na Agência e entrega na janela por +15 ⭐ fixos, e o
  morador acorda descansado e acena. O sorteio exclui as casas de
  desejo; o chip conta "😴 dormindo/entregue"; o minimapa marca a casa
  em azul; sair do dia limpa marcador e sonho — a noite nunca herda
  nada. É a segunda causalidade do dia (a primeira foi desejos →
  especiais) e a primeira entrega fora da noite. O resto da Fase 1 é
  coletar materiais / preparar sonhos na Oficina durante o dia.
- [x] FEITO 2026-12-08 — fatia 4: 🌅 Preparação da Manhã (ciclo 2026-12-08,
  categoria C/F): o dia ganhou o que colher e o que preparar — 3
  essências douradas flutuam baixas sobre jardins e ruas e cada uma paga
  +2 ⭐ na hora; coletar as 3 destrava a preparação na Oficina aberta
  pelo dia (botão 🧪 OFICINA na barra do dia, dia congelado sem tela de
  pausa): 1 tipo de sonho, grátis, fica preparado para a noite seguinte
  e toda entrega dele paga ×1,25 (15 → 19 no Nv.1), com popup marcado,
  mensagem e linha no resumo; expira no fim daquela noite, sem trocar
  (o segundo preparado é recusado com aviso) e sem valer na Infinita.
  O chip do dia conta as essências e o preparado. Com ela, a Fase 1
  está completa: estrutura do dia, desejos, dorminhoco e preparação —
  o dia agora investiga, entrega, colhe e prepara. Próximo: Fase 2.

### Fase 2 — Moradores com vida (seções 2, 3, 10)
- ✅ Fatia 1 feita em 2026-12-08 (🪟 Janelas vivas — a rotina na janela, A/H, GitHub main 2d43f14): a janela de cima de cada casa mostra a silhueta do morador — acordado respirando enquanto o pedido está pendente, deitado dormindo depois da entrega, com um "Z" que nasce a cada 4s. 0 meshes novas; o bairro adormece casa a casa. Falta o veredito do Isaac no celular.
- ✅ Fatia 2 feita em 2026-12-08 (🕰️ Rotinas com horários e sono fora do horário, C/H, GitHub main 350ff33): cada morador ganhou um turno — 5 trabalham de dia e dormem à noite; 3 trabalham à noite e dormem de dia (Luna observa as estrelas, Seu Zé pesca de madrugada, Beto entrega pão antes do sol). À noite o noturno com pedido trabalha na janela (silhueta sentada à mesa, lamparina #ffcf8a); de dia o noturno dorme na janela com o "Z", o morador do dia some da janela (está no jardim) e o dorminhoco acorda após a entrega; dorminhoco sempre noturno, desejos sempre de moradores do dia. 0 meshes e 0 sprites novas.
- ✅ Fatia 3 feita em 2026-12-08 (📖 Histórias dos moradores, C/H, GitHub main b72f9b6): cada morador ganhou 3 capítulos curtos em ordem (quem é / o que sonha / o que mudou desde que os sonhos chegam — 24 textos), revelados pela entrega à noite, pela descoberta do desejo de dia e pela entrega ao dorminhoco, com anúncio curto na mensagem da entrega e o texto completo no cartão 📖 HISTÓRIAS DOS MORADORES do menu (★ NOVO no capítulo recém-revelado, `🔒 n.???` nos trancados); completar os 3 capítulos de um morador paga +10 ⭐ uma só vez (80 ⭐ finitos). 0 meshes novas. Com ela, a Fase 2 está completa: janelas vivas → rotinas → histórias. Próximo: Fase 3.
- Sono fora do horário: raro, variado, com entregas especiais diurnas.

### Fase 3 — Criação de sonhos (seção 4)
- Receitas por combinação de elementos (ex.: praia + estrelas = férias
  encantadas; floresta + animais = aventura na natureza), com animação,
  som e interface bonita na Oficina. Desbloqueio progressivo. A Oficina
  atual (níveis por tipo) é preservada e vira a base da criação.
- ✅ Fatia 1 feita em 2026-12-08 (✨ Criação de Sonhos, F/H, GitHub main a990e91 + sw.js VERSAO 23 em main 1780a56): cada entrega rende 1 elemento do tipo entregue (teto 9); 4 receitas na Oficina (Férias Encantadas ×1,5; Expedição nas Nuvens ×1,75; Baile da Juventude ×1,75 com 1 criado; Caça ao Tesouro ×2 com 3 criados), craft atômico, 1 pronto por vez; o criado é curinga, entra primeiro na mochila, serve em qualquer pedido e paga o multiplicador na cadeia. 0 meshes novas.
- ✅ Fatia 2 feita em 2026-12-08 (✨ Novas receitas de sonhos criados, F/H, GitHub main 9f0dda0 + sw.js VERSAO 24): o livro dobrou para 8 receitas com desbloqueio cruzado — Mergulho nas Estrelas (Mar+Voar, ×1,75, com 5 criados), Acampamento sob as Estrelas (Praia+Aventura, ×2, com 1 história completa), Teatro dos Sonhos (Festa+Tesouro, ×2, com 25 entregas totais da sessão) e Jardim das Borboletas (Jovem+Mar, ×1,5, com 8 criados); 8 pares distintos; tranca no idioma do desbloqueio e ajuda explicando os três jeitos. De quebra, corrigido um P1 desde a fatia 1: a cadeia podia sortear o sonho criado como tipo e quebrar (TypeError em sonho.id). 0 meshes novas. Próximo: Fase 4.
- Entre as fatias, feito em 2026-12-08 (🌑 Noite sem Lua, 6º evento noturno, C/G, GitHub main 0692944 + sw.js VERSAO 25): a lua some por 30s, o céu escurece, as estrelas brilham ×1,5 e os segredos do bairro valem o dobro (+10 ⭐), com estrela extra quando o céu está vazio — o ponto fraco nº 2 do diagnóstico original (as noites se parecem), fora das fases, após dois ciclos F/H seguidos.

### Fase 4 — Missões e progressão (seções 6, 7, 12)
- ✅ Fatia 1 feita em 2026-12-08 (📈 XP + Nível de Entregador, F, GitHub main 921a48d + sw.js VERSAO 26): XP por entrega (10) e por cada ação de bônus (especial +5, cadeia +2, dourado +10, relâmpago +5, dorminhoco +10, segredo +5, meteoro +3, essência +2, desvio +5, história completa +10, desafio diário +25), curva 50×L (Nv.2 com 50 XP, Nv.10 com 2250 acumulados), teto no Nv.10; cartão no menu com barra e o próximo desbloqueio, resumo com o XP da noite e as subidas; 5 desbloqueios reais — Nv.2: 4ª essência da manhã; Nv.3: receita Aurora Boreal (9ª, Voar+Festa, ×1,75); Nv.5: 4º segredo por noite; Nv.7: +1 Pó do Sono por noite; Nv.10: +1 ❤ na Infinita — e o nível nunca paga ⭐. Próximo: fatia 2 (missões).
- ✅ Fatia 2 feita em 2026-12-08 (🎯 Missões, F, GitHub main e8579b8 + sw.js VERSAO 28): 12 missões fixas em ordem (entregas-5, tipo-voar-3, especial-1, segredo-1, combo-3, cadeia-1, dourado-1, rasante-10, investida-2, criado-1, historia-1, noite-limpa-2), com recompensa finita de +300 ⭐ e +290 XP; o progresso de todas anda em segundo plano (a janela de 3 no cartão do menu é foco, não portão), combo e rasante valem o melhor da noite (modo max); cartão 🎯 MISSÕES no menu com as 3 próximas e troféu com as 12 feitas, chip da principal no HUD da noite (some de dia), conclusão na linha da entrega como trecho da mensagem (nunca cobrindo a mensagem da entrega), resumo do fim de noite e da Infinita listando as concluídas, estatística de missões. 0 meshes novas. Próximo: fatia 3 (painel único integrado) ou Fase 5 (que começou — fatia 1: som do dia).
- Missões principais e secundárias com objetivos visuais claros, sem lista
  infinita. Conquistas de longo prazo.
- Painel único integrado (moedas, nível, XP, sonhos, materiais, pedidos,
  receitas, melhorias) — loja/oficina/inventário no mesmo lugar.

### Fase 5 — Imersão e voo (seções 8, 11)
- ✅ Fatia 1 feita em 2026-12-08 (☀️ O dia tem som próprio, G, GitHub main 04ba319 + sw.js VERSAO 29): a música adaptativa por fase começa pelo dia — o dia ganha o tema da manhã (a mesma progressão de 4 acordes, raiz Dó 261,63 Hz, intervalo 3800 ms, volume 0,04, sem brilho) e os pássaros no lugar da coruja (trinados 2,4–3,4 kHz a cada 8–25 s; o 1º chega em ~6 s); de dia os grilos calam e a coruja dorme. 0 meshes novas. Próximo: fatia 2 (ciclo visual dia/noite ou nuvens do dia) ou Fase 4, fatia 3 (painel único integrado).
- Ciclo visual completo dia/noite, música adaptativa por fase e evento,
  iluminação dinâmica, janelas que contam a rotina.
- Refinamento contínuo do voo (nunca reconstrução): aceleração gradual,
  inércia controlada, assistência, câmera — calibrado pelo veredito do
  Isaac no celular.

## Regras do super prompt (seção 14) — já valem
1–13: não destruir nada, não remover controles mobile, não simplificar
sistemas funcionais, sem botão decorativo, sem sistema falso, integração
real, sem bugs de colisão/movimento, sem duplicação, performance no Redmi
Note 8 Pro, sem excesso de partículas, preservar save/progressão, testar
tudo, corrigir erros. Testes obrigatórios da seção 15 valem por fase.

## Riscos honestos
- O dia muda o fluxo central do jogo (noite → noite). É a mudança mais
  arriscada desde a reconstrução 3D: cada passo fica em `dev` até validar.
- O volume é de dezenas de ciclos. O loop continua back-to-back e cada
  ciclo entrega uma peça validada, com relatório em 5 pontos.
- O veredito do Isaac jogando no celular continua sendo o único teste real
  de voo, visual, som e calibragem — nada disso se declara confirmado sem
  ele.
