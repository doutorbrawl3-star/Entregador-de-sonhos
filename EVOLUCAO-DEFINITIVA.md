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
- Rotinas: cada um dos 8 moradores ganha horário de trabalho/descanso
  (alguns trabalham à noite e dormem de dia).
- Sono fora do horário: raro, variado, com entregas especiais diurnas.
- Histórias: pequenos textos/diálogos descobertos aos poucos por entrega,
  investigação e eventos — nunca interrompendo a jogabilidade.

### Fase 3 — Criação de sonhos (seção 4)
- Receitas por combinação de elementos (ex.: praia + estrelas = férias
  encantadas; floresta + animais = aventura na natureza), com animação,
  som e interface bonita na Oficina. Desbloqueio progressivo. A Oficina
  atual (níveis por tipo) é preservada e vira a base da criação.

### Fase 4 — Missões e progressão (seções 6, 7, 12)
- XP + nível de Entregador (paralelo às ⭐, sem duplicar moeda), com
  desbloqueios: novas casas/moradores/receitas/habilidades.
- Missões principais e secundárias com objetivos visuais claros, sem lista
  infinita. Conquistas de longo prazo.
- Painel único integrado (moedas, nível, XP, sonhos, materiais, pedidos,
  receitas, melhorias) — loja/oficina/inventário no mesmo lugar.

### Fase 5 — Imersão e voo (seções 8, 11)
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
