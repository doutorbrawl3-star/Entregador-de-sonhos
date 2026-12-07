# Análise de Game Design — Entregador de Sonhos 3D

Especialista em Game Design (Isaac, 2026-12-06). Atualizada a cada análise
de oportunidades. Regra: experiências, não apenas funcionalidades.

## O ciclo principal (como está hoje)
1. Preparação na Agência — carregar sonhos (automático) + loja/oficina.
2. Decolagem e exploração do bairro — voar até as casas.
3. Localização das casas — seta-guia + minimapa mostram o alvo.
4. Entregas — botão ENTREGAR na casa certa, com o sonho certo.
5. Encontros com inimigos — Comedores patrulham, perseguem e roubam sonhos.
6. Recompensas — ⭐, combo, colecionáveis, estrelas, correntes, anéis.
7. Retorno à Agência — automático ao fim das entregas.
8. Melhorias e progressão — loja, oficina, asas, rastros, álbum.

## Diagnóstico do ciclo
- O que já é bom: o laço ganhar → gastar → melhorar funciona; há muitos
  colecionáveis; o voo foi refeito; o tutorial agora explica o jogo.
- Elo mais fraco: **o bairro é cenário, não lugar.** As casas são
  intercambiáveis, os moradores são invisíveis e não há decisões no meio
  da noite — toda noite é "voe, entregue, repita".
- Segundo ponto fraco: **as noites se parecem.** Depois da Noite 4, os
  modificadores (chuva, vento, lua) variam pouco e não mudam as decisões.

## Três ideias de melhoria (análise 2026-12-06)

### Ideia 1 — Pedidos Especiais dos Moradores (ESCOLHIDA)
Algumas casas pedem um tipo específico de sonho numa noite ("A Dona Lúcia
quer Sonho de Mar"). Entregar o pedido certo paga bônus e mostra uma
reação do morador (luz acende, coração, obrigado). O jogador decide:
seguir a rota ótima ou desviar para o pedido especial.
- Diversão: alta. Originalidade: alta (dentro do universo).
- Universo: perfeita — moradores ganham nome e história.
- Jogabilidade: cria decisões reais a cada noite.
- Implementação: média (pedido por noite + reação da janela).
- Desempenho: desprezível. Risco: baixo (não muda o laço base).

### Ideia 2 — Segredos do Bairro
3 pontos escondidos por noite (atrás de árvores, no alto, perto da
Agência) que recompensam explorar: "Estrelas Escondidas" valendo ⭐.
- Diversão: média-alta. Originalidade: média.
- Universo: boa — o bairro ganha mistério.
- Jogabilidade: recompensa voar bem e explorar, não só seguir a seta.
- Implementação: baixa (reaproveita a coleta de estrelas).
- Desempenho: desprezível. Risco: baixo.

### Ideia 3 — Eventos Noturnos Imprevisíveis
A partir da Noite 2, cada noite sorteia um evento no meio: Chuva de
Estrelas (estrelas caem do céu), Comedor Alfa (um Comedor maior e mais
rápido), Nevoeiro Espesso (visão curta, bússola brilha mais).
- Diversão: alta. Originalidade: média.
- Universo: boa — a noite é viva e imprevisível.
- Jogabilidade: nenhuma noite se repete; exige adaptação.
- Implementação: média-alta (três eventos com regras próprias).
- Desempenho: médio (efeitos). Risco: médio (pode frustrar se injusto).

## Decisão
A Ideia 1 foi escolhida: maior benefício em diversão + experiência +
universo, custo médio e risco baixo — e ataca o elo mais fraco (moradores
invisíveis, sem decisões). As ideias 2 e 3 ficam no backlog como próximas
oportunidades de variedade e exploração.

## Implementação da Ideia 1 (2026-12-06)
💗 Pedidos Especiais dos Moradores implementados: 8 moradores com nome
fixo por casa, 1 especial nas Noites 1–2, 2 nas Noites 3–4, 1 por onda
na Infinita, +8 ⭐ por entrega certa, placa rosa, chip no HUD, anel rosa
no minimapa, sino de agradecimento e linha nas estatísticas. Teste de
fumaça com 794 verificações OK em 15/15 rodadas; GitHub main 31d576f.
As ideias 2 (🔍 Segredos do Bairro) e 3 (🌠 Eventos Noturnos
Imprevisíveis) continuam no backlog como próximas oportunidades.

## Diagnóstico do ciclo — 2026-12-06 (passe de luz e céu, categoria A)

- O que mudou desde a última análise: os Pedidos Especiais deram
  identidade às casas e decisão de rota às noites — o elo mais fraco
  (bairro como cenário) melhorou. O ponto fraco seguinte era o visual:
  céu de cor sólida, lua de esfera chapada, estrelas paradas, todas as
  janelas iguais e ruas sem calor — a noite parecia um fundo, não um lugar.
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🌌 Passe de luz e céu (ESCOLHIDA)** — ACES, céu em gradiente,
     lua com crateras e halo, estrelas que cintilam, janelas com variação
     e poças de luz sob os postes. Diversão: média-alta (a atmosfera muda
     a sensação de voar). Experiência: alta (é a primeira coisa que se vê).
     Universo: perfeita. Novidade: média (polimento, não sistema novo).
     Custo: médio. Desempenho: desprezível (sem bloom/composer, sem luz
     nova). Risco: baixo-médio (iluminação global — mitigado com valores
     conservadores e regressão completa no teste).
  2. **🔍 Segredos do Bairro (ideia 2, no backlog)** — 3 pontos escondidos
     por noite que recompensam explorar. Diversão: média-alta.
     Experiência: alta (motivo para voar além da seta). Universo: boa.
     Novidade: média. Custo: baixo. Desempenho: desprezível. Risco: baixo.
     É a próxima oportunidade de variedade/exploração.
  3. **🔧 Investigar o flake da corrente na Infinita (P1/I)** — 1 vez em
     ~30 rodadas a corrente não soma +2 nos pontos; mecanismo ainda não
     encontrado. Diversão: nula (é robustez). Experiência: baixa (raro e
     invisível). Custo: incerto. Risco de mexer: médio (o código das
     correntes é estável e o defeito não se reproduz sob demanda).
     Fica como observação, não como ciclo: só vale um ciclo próprio se
     o mecanismo for encontrado.
- Decisão: a Ideia 1 — maior impacto perceptível, P2 (a segunda
  prioridade do Isaac), categoria A (sem ciclo desde as Nuvens de Névoa),
  e ataca o ponto fraco atual (a noite como fundo chapado). A Ideia 2
  segue como próxima oportunidade; a Ideia 3 segue em observação.

## Diagnóstico do ciclo — 2026-12-06 (🔍 Segredos do Bairro, categoria C)

- O que mudou desde a última análise: o passe de luz e céu deixou a
  noite bonita de se ver, e os Pedidos Especiais deram identidade às
  casas — mas o jogador ainda voa sempre atrás da seta-guia: não há
  motivo para desviar a rota, olhar para trás de uma casa ou subir até
  o alto do céu. O bairro continua sem mistério para quem explora.
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🔍 Segredos do Bairro (ESCOLHIDA)** — 3 estrelas escondidas por
     noite (atrás de casas, no alto, nas bordas), +5 ⭐ cada, sem
     renascer, sem marca no minimapa e sem seta — a única pista é o
     brilho que acende quando o jogador chega perto. Diversão: alta
     (explorar vira jogo, não passeio). Experiência: alta (motivo para
     voar além da seta). Universo: ótima (o bairro ganha mistério).
     Novidade: média (reaproveita a coleta, muda o comportamento).
     Custo: baixo. Desempenho: desprezível (3 estrelas + faíscas).
     Risco: baixo (não toca o laço base; o céu ganha regras de
     distância para os alvos não se sobreporem).
  2. **🌠 Eventos Noturnos Imprevisíveis (ideia 3, no backlog)** — a
     partir da Noite 2, cada noite sorteia um evento no meio (Chuva de
     Estrelas, Comedor Alfa, Nevoeiro Espesso). Diversão: alta.
     Experiência: alta (nenhuma noite se repete). Universo: boa.
     Novidade: alta. Custo: médio-alto (três eventos com regras
     próprias). Desempenho: médio. Risco: médio (um evento injusto
     frustra — precisa de teste próprio). É a próxima oportunidade
     depois dos Segredos.
  3. **🪟 Morador na janela ao entregar (ideia nova, no backlog)** —
     ao entregar um sonho, o morador da casa aparece na janela
     acenando e agradecendo (modelo simples + luz da janela que
     acende). Diversão: média (não muda o que se faz, muda como se
     sente). Experiência: alta (o agradecimento vira um momento).
     Universo: perfeita (moradores finalmente visíveis). Novidade:
     média. Custo: médio (um modelo por morador, ou um modelo genérico
     com variação de cor). Desempenho: baixo. Risco: baixo-médio.
     Fica no backlog: ataca o mesmo ponto fraco (moradores
     invisíveis) que os Pedidos Especiais já começaram a resolver.
- Decisão: a Ideia 1 — maior benefício em diversão + experiência por
  custo baixo e risco baixo, P5 (variedade/exploração, topo do backlog
  e da auditoria), categoria C (rotação após o ciclo A do céu), e ataca
  o ponto fraco atual (não há motivo para explorar). A Ideia 2 segue
  como próxima oportunidade; a Ideia 3 entra no backlog.

## Diagnóstico do ciclo — 2026-12-06 (🪟 Morador na janela, categoria A)

- O que mudou desde a última análise: os Segredos deram motivo para
  explorar além da seta, e os Pedidos Especiais deram nome e decisão às
  casas — mas o morador continua invisível: a entrega termina num
  popup e numa mensagem, sem ninguém na janela. A auditoria (P2) lista
  exatamente isto como ponto fraco restante: "o morador continua sem
  modelo 3D visível na janela". Cada entrega deveria ser um momento —
  ver quem recebeu o sonho.
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🪟 Morador na janela ao entregar (ESCOLHIDA)** — ao entregar,
     o morador aparece na janela de cima da casa, acena e agradece
     (a janela acende; no pedido especial o brilho é rosa e ele fica
     mais tempo). Diversão: média (não muda o que se faz, muda como
     se sente — a entrega vira um momento). Experiência: alta (o
     jogador vê quem recebeu o sonho, em toda entrega). Universo:
     perfeita (moradores finalmente visíveis). Novidade: média
     (polimento do que existe, não sistema novo). Custo: médio-baixo
     (1 modelo pequeno por casa, reaproveita janela e fluxo de
     entrega). Desempenho: desprezível (8 grupos pequenos, 1 visível
     por vez, sem luz nova). Risco: baixo (não toca o laço base; só
     aparece e some).
  2. **🌠 Eventos Noturnos Imprevisíveis (ideia 3, no backlog)** — a
     partir da Noite 2, cada noite sorteia um evento no meio (Chuva
     de Estrelas, Comedor Alfa, Nevoeiro Espesso). Diversão: alta.
     Experiência: alta (nenhuma noite se repete). Universo: boa.
     Novidade: alta. Custo: médio-alto (três eventos com regras
     próprias). Desempenho: médio (efeitos). Risco: médio (um evento
     injusto frustra — precisa de teste próprio de justiça). É a
     próxima oportunidade depois do Morador: o swing maior, que merece
     um ciclo só para ele.
  3. **🔧 Investigar o flake da perseguição nas Nuvens de Névoa
     (P1/I)** — ~1 em 23 rodadas a perseguição não recomeça ao sair
     da nuvem; mecanismo ainda não encontrado. Diversão: nula (é
     robustez). Experiência: baixa (raro e invisível). Custo:
     incerto. Risco de mexer: médio. Segue em observação: só vale um
     ciclo próprio se o mecanismo for encontrado.
- Decisão: a Ideia 1 — maior impacto perceptível por custo e risco
  baixos, P2 (a segunda prioridade do Isaac, acima do P5 dos Eventos),
  categoria A (rotação após o ciclo C dos Segredos), e fecha o fio
  aberto pelos Pedidos Especiais (moradores com nome, agora com rosto
  e aceno). A Ideia 2 segue como próxima oportunidade; a Ideia 3 segue
  em observação.

## Diagnóstico do ciclo — 2026-12-06 (🌠 Eventos Noturnos Imprevisíveis, categoria C)

- O que mudou desde a última análise: o Morador na janela fechou o fio
  dos moradores (nome → pedido especial → rosto que acena), e os
  Segredos deram motivo para explorar — mas as noites ainda se
  parecem: depois da Noite 4, os modificadores (chuva, vento, lua)
  variam pouco e não mudam as decisões do jogador. É o segundo ponto
  fraco do diagnóstico original, ainda aberto: "as noites se parecem".
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🌠 Eventos Noturnos Imprevisíveis (ESCOLHIDA)** — a partir da
     Noite 2, cada noite sorteia um evento no meio: Chuva de Estrelas
     (estrelas caem do céu, +2 ⭐ cada), Comedor Alfa (um Comedor maior
     e mais rápido por 35s; escapar sem roubo paga +6 ⭐) ou Nevoeiro
     Espesso (a névoa fecha, a seta-guia brilha mais e as entregas
     pagam +3 ⭐). Diversão: alta (cada noite vira uma história
     diferente). Experiência: alta (nenhuma noite se repete; o jogador
     adapta o plano no meio da noite). Universo: boa (a noite é viva
     e imprevisível, como a lua cheia já é). Novidade: alta. Custo:
     médio-alto (três eventos com regras próprias, mas todos
     reaproveitam sistemas prontos: estrela, Comedor e névoa).
     Desempenho: baixo (no máximo 2 estrelinhas caindo, 1 Comedor a
     mais, nenhuma luz nova). Risco: médio (um evento injusto frustra
     — mitigado por regra de ouro: os eventos recompensam, nunca
     punem; o Alfa rouba pelas regras normais e o nevoeiro paga bônus
     por entregar no escuro).
  2. **🔧 Investigar o flake da perseguição nas Nuvens de Névoa
     (P1/I)** — ~1 em 23 rodadas a perseguição não recomeça ao sair
     da nuvem; mecanismo ainda não encontrado. Diversão: nula (é
     robustez). Experiência: baixa (raro e invisível). Custo:
     incerto. Risco de mexer: médio. Segue em observação: só vale um
     ciclo próprio se o mecanismo for encontrado.
  3. **🎵 Música reativa à perseguição (G/P6)** — o loop de acordes
     ganha uma camada de tensão enquanto um Comedor persegue, e volta
     ao calmo quando o perigo passa. Diversão: média. Experiência:
     média (imersão; o ouvido avisa o perigo antes do olho).
     Universo: boa. Novidade: média-baixa. Custo: baixo (só áudio
     sintetizado, sem mexer no laço). Desempenho: desprezível. Risco:
     baixo. Vale um ciclo futuro, mas não ataca o ponto fraco atual
     (noites iguais) — os Eventos atacam.
- Decisão: a Ideia 1 — maior benefício em diversão + experiência +
  novidade, P5 (variedade, topo do backlog e da auditoria), categoria
  C (rotação após o ciclo A do Morador), e fecha o segundo ponto
  fraco do diagnóstico original. A Ideia 2 segue em observação; a
  Ideia 3 entra no backlog como próxima oportunidade de áudio/imersão.

## Diagnóstico do ciclo — 2026-12-06 (🎵 Música reativa à perseguição, categoria G)

- O que mudou desde a última análise: as três ideias originais de game
  design estão implementadas (Pedidos Especiais, Segredos, Eventos) e o
  bairro já é um lugar vivo — mas o ouvido do jogador ainda não sabe o
  que o olho não vê: um Comedor pode estar atrás do jogador, fora da
  câmera, e a única coisa que avisa é o Pirilampo (visual) e o rugido
  (quando a perseguição já começou). A música é um loop calmo que não
  muda nunca — a perseguição, o momento de maior tensão do jogo, soa
  igual a um voo tranquilo.
- Pesquisa: música adaptativa em jogos (gamedeveloper.com, "Building a
  gameplay driven soundtrack": em Ocarina of Time o volume de uma trilha
  extra sobe conforme o inimigo se aproxima — a música vira consciência
  espacial e avisa do perigo atrás do jogador; mowjera.com, "Stealth
  Game Music: Build Tension with Adaptive Audio": três estados —
  despercebido, suspeito e alerta — troca nas fronteiras musicais, mesma
  tonalidade e andamento, a mudança vem da densidade e não de uma música
  nova, e o silêncio também é ferramenta).
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🎵 Música reativa à perseguição (ESCOLHIDA)** — o loop de
     acordes ganha uma camada de tensão: calmo (só os acordes), alerta
     (um Comedor perto, sem perseguir — pulso grave e lento) e
     perseguição (pulso rápido e mais forte, como um coração). Mesma
     tonalidade e andamento dos acordes (notas Lá e Mi, raízes dos
     acordes), a densidade muda e a melodia não. Diversão: média-alta
     (a perseguição ganha tensão audível). Experiência: alta (o ouvido
     avisa o perigo antes do olho, inclusive atrás da câmera).
     Universo: perfeita (som suave e grave, nada de susto — o jogo é
     de sonhos). Novidade: média (polimento do áudio que existe).
     Custo: baixo (uma camada de pulso no Audio3, sem arquivo novo).
     Desempenho: desprezível (2 osciladores curtos por pulso, sem loop
     novo). Risco: baixo (não toca o laço base; congela na pausa e no
     modo foto; respeita "música desligada"; o Pó do Sono acalma a
     batida porque os Comedores param).
  2. **🔧 Investigar o flake da corrente na Infinita (P1/I)** — 1 vez
     em ~30 rodadas a corrente não soma +2 nos pontos; mecanismo ainda
     não encontrado. Diversão: nula (é robustez). Experiência: baixa
     (raro e invisível). Custo: incerto. Risco de mexer: médio. Segue
     em observação: só vale um ciclo próprio se o mecanismo for
     encontrado.
  3. **✨ Orbes de sonho com identidade por tipo (A/P2)** — os orbes
     dos marcadores são esferas simples; o brilho deveria contar a
     diferença entre os 7 tipos de sonho (cor, forma do brilho, ritmo
     do pulso). Diversão: média. Experiência: média-alta (legibilidade
     dos tipos de longe, sem ler a placa). Universo: ótima (brilho =
     magia, e cada sonho brilha do seu jeito). Novidade: média. Custo:
     médio (7 variações de orbe). Desempenho: baixo. Risco: baixo-médio
     (mexe nos marcadores, que todo o resto usa). Fica no backlog:
     é o próximo passo visual depois das casas com identidade, que é
     o ciclo de arte seguinte.
- Decisão: a Ideia 1 — maior benefício em experiência por custo e risco
  baixos, P6/G (topo do backlog e da auditoria), categoria G (rotação
  após o ciclo C dos Eventos; áudio não tinha ciclo próprio desde os
  números flutuantes), e fecha o fio aberto pelo Pirilampo (o aviso
  visual agora tem um equivalente sonoro contínuo). A Ideia 2 segue em
  observação; a Ideia 3 entra no backlog.

## Diagnóstico do ciclo — 2026-12-06 (🏠 Casas com identidade, categoria A)

- O que mudou desde a última análise: a música reativa fechou o fio do
  ouvido (o perigo agora se ouve antes de se ver), e o Morador na janela
  deu rosto às casas — mas as casas em si continuam iguais: o mesmo
  modelo (telhado piramidal, chaminé, varanda, jardim) repetido 8 vezes,
  só com a cor da parede e um pouco o tamanho mudando. A auditoria (P2)
  lista exatamente isto como o ponto fraco visual nº 1: "caixas com
  telhado prismático — todas parecidas". O jogador navega pela seta e
  pelo minimapa, não pelo bairro: nenhuma casa serve de referência
  visual ("a casa da Luna é a do torreão", "a do Beto é a da caixa
  d'água"). É o primeiro ciclo de direção artística, e a DIRECAO-ARTISTICA.md
  escolhe este item como o de maior impacto visual.
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **🏠 Casas com identidade (ESCOLHIDA)** — cada casa ganha um
     arquétipo próprio: 5 tipos de telhado (pirâmide, duas águas,
     uma água, plano com caixa d'água, torreão com janela redonda),
     4 varandas (padrão, corrida, sacada, toldo), 5 jardins (flores,
     pedras, arbustos, lanternas, cerca branca) e 4 chaminés
     (esquerda, direita, dupla, nenhuma) — 8 combinações todas
     diferentes, amarradas ao morador. Diversão: média (não muda o
     que se faz, muda como se sente — o bairro vira lugar). Experiência:
     alta (cada casa reconhecível de longe; navegação por referência
     visual, não só pela seta). Universo: perfeita (casas de moradores,
     cada uma com a cara do dono). Novidade: média (polimento do que
     existe). Custo: médio (refatoração do criarCasas + ~90 meshes).
     Desempenho: baixo (geometria simples, materiais partilhados, sem
     luz nova, sem textura nova). Risco: baixo-médio (mexe no criarCasas,
     que tudo usa — mitigado com regressão completa no teste: janelas
     20/6/6, moradores, marcadores, minimapa).
  2. **✨ Orbes de sonho com identidade por tipo (A/P2)** — os orbes
     dos marcadores são esferas simples; o brilho deveria contar a
     diferença entre os 7 tipos de sonho (cor, forma do brilho, ritmo
     do pulso). Diversão: média. Experiência: média-alta (legibilidade
     dos tipos de longe, sem ler a placa). Universo: ótima (brilho =
     magia, e cada sonho brilha do seu jeito). Novidade: média. Custo:
     médio (7 variações de orbe). Desempenho: baixo. Risco: baixo-médio
     (mexe nos marcadores, que todo o resto usa). Fica no backlog: é
     o próximo passo visual depois das casas.
  3. **🧚 Personagens com vida (A/P2)** — personagem, Pirilampo e
     Comedores com silhueta, material e animação próprios (cachecol ao
     vento, asas com penas, olhos e reações). Diversão: média.
     Experiência: alta (o voo e os encontros ganham vida). Universo:
     perfeita. Novidade: média. Custo: alto (animação por frame de
     vários modelos). Desempenho: médio (animação contínua). Risco:
     médio (animação errada piora o que hoje está parado mas certo).
     Fica no backlog: o swing maior de personagens, que merece um ciclo
     só para ele.
- Decisão: a Ideia 1 — maior impacto perceptível por custo e risco
  baixos, P2 (a segunda prioridade do Isaac), categoria A (primeiro
  ciclo de direção artística; rotação após o ciclo G da música), e ataca
  o ponto fraco nº 1 da auditoria visual (casas todas parecidas). A Ideia 2
  segue como próxima oportunidade visual; a Ideia 3 entra no backlog.

## Diagnóstico do ciclo — 2026-12-06 (💨 Vento e velocidade visíveis, categoria B)

- O que mudou desde a última análise: as casas ganharam identidade e o
  bairro virou lugar — mas o voo em si continuava sem sensação: voar a
  13 u/s parecia igual a voar a 3 u/s, e só o FOV mudava. O Isaac tinha
  colocado o voo e a pilotagem como PRIORIDADE MÁXIMA, e a física
  (FISICA-GAMEFEEL.md) listava exatamente isto como o problema nº 2:
  "falta de sensação de velocidade e vento". O som do vento já existia
  e já seguia a velocidade — mas ninguém tinha percebido que ele
  ignorava "sons desligados" e ficava soprando na pausa, no modo foto
  e no menu. Pelas 5 personas (MUSE 2.0): o novato não sente quando
  está rápido (e velocidade é o primeiro prazer do voo); o casual de
  5 minutos sente o voo "morto" antes de qualquer sistema aparecer.
- Três ideias avaliadas (7 critérios) neste ciclo:
  1. **💨 Vento e velocidade visíveis (ESCOLHIDA)** — 64 traços de
     vento azul-claros que correm para trás conforme a velocidade
     (pool reciclado, mesmo padrão da chuva), invisíveis parado,
     opacidade e comprimento crescendo com a velocidade, sumindo em
     baixo desempenho; e o som do vento corrigido (respeita sons
     desligados, cala na pausa/modo foto/menu). Diversão: alta (o voo
     é o coração do jogo e agora tem sensação — a velocidade vira algo
     que se vê). Experiência: alta (o jogador sente quando está
     rápido sem ler nada). Universo: perfeita (vento e ar fazem parte
     da noite, sem inventar nada fora do universo). Novidade: média
     (polimento do voo que existe, não sistema novo). Custo: baixo
     (um LineSegments + reaproveitar o som que já existia).
     Desempenho: desprezível (64 traços reciclados, sem alocação por
     frame, some em baixo desempenho). Risco: baixo (não toca o laço
     base; congela na pausa e no modo foto; não muda regras).
  2. **✨ Orbes de sonho com identidade por tipo (A/P2)** — os orbes
     dos marcadores são esferas simples; o brilho deveria contar a
     diferença entre os 7 tipos de sonho (cor, forma do brilho, ritmo
     do pulso). Diversão: média. Experiência: média-alta (legibilidade
     dos tipos de longe, sem ler a placa). Universo: ótima (brilho =
     magia, e cada sonho brilha do seu jeito). Novidade: média. Custo:
     médio (7 variações de orbe). Desempenho: baixo. Risco: baixo-médio
     (mexe nos marcadores, que todo o resto usa). Fica no backlog: é
     o próximo passo visual — e está também na lista de ideias futuras
     do MUSE 2.0 (prioridade média).
  3. **🎨 Linguagem visual da interface (A/P4)** — tipografia, botões,
     painéis e ícones consistentes em todos os menus, bonitos e fáceis
     no celular. Diversão: média-baixa (não muda o jogar, muda o
     olhar). Experiência: alta (menus bonitos e consistentes, sem
     susto de tela em tela). Universo: boa. Novidade: média. Custo:
     alto (todos os menus e painéis). Desempenho: desprezível. Risco:
     médio (mexe em todas as telas de uma vez). Fica no backlog: o
     swing maior de interface, que merece um ciclo só para ele.
- Decisão: a Ideia 1 — maior impacto perceptível na experiência do
  jogador por custo e risco baixos, P3 (o voo é a prioridade máxima do
  Isaac), categoria B (rotação após o ciclo A das casas; física/game
  feel não tinha ciclo próprio desde o voo refeito), e fecha o problema
  nº 2 da física. De quebra, o ciclo expôs e corrigiu dois defeitos
  reais do som do vento (sons desligados ignorados; vento soprando na
  pausa/modo foto/menu). A Ideia 2 segue como próxima oportunidade
  visual; a Ideia 3 entra no backlog. Próximo na fila da física:
  🧱 Colisão suave com casas e árvores.

## Diagnóstico do ciclo — 2026-12-06 (✨ Orbes de sonho com identidade por tipo, categoria A)

- O que mudou desde a última análise: o voo agora tem sensação (o
  vento corre conforme a velocidade), mas os marcadores — o elemento
  mais olhado do céu depois do jogador — continuavam idênticos: 7
  esferas que só mudavam de cor, pulsando todas no mesmo ritmo (freq 3,
  amp 0,1). À noite, na névoa e de longe, Praia #ffd34a e Tesouro
  #ffb02e, Voar #4fd1ff e Mar #2e9bff ficam parecidos — e a placa com o
  nome só se lê de perto. Pelas 5 personas (MUSE 2.0): o novato perde
  tempo procurando a casa certa e lê placa por placa; o experiente não
  tem como planejar a rota de relance; o explorador não ganha nada por
  olhar o bairro. A auditoria (AUDITORIA.md) listava os orbes como o
  item nº 1 dos próximos ciclos, e o backlog trazia a ideia desde a
  análise de 2026-12-06 ("próximo passo visual depois das casas").
  Três pontos em categorias diferentes neste ciclo: (1) P2/A —
  legibilidade dos pedidos de longe (orbes sem identidade); (2) P3/B —
  o jogador atravessa casas e árvores (sem colisão — fica para o
  próximo ciclo, é o item nº 1 da física); (3) P1/I — Pó do Sono Nv.1
  com 0 usos, investigado neste ciclo: veredito de design intencional,
  não bug — a loja diz "Sem pó ainda" e mostra o próximo nível, nenhum
  ⭐ é desperdiçado e nenhum progresso é bloqueado; mesmo padrão da
  Bolha; registrado na AUDITORIA.md e no MUSE-2.0.md para não
  re-investigar.
- Cinco ideias avaliadas (7 critérios) neste ciclo:
  1. **✨ Orbes de sonho com identidade por tipo (ESCOLHIDA)** — cada
     tipo ganha pulso (ritmo + desenho da onda), anel no seu ritmo,
     balanço, tamanho e inclinação próprios; o dourado e o relâmpago
     mantêm o pulso deles e o especial continua rosa com o ritmo do
     tipo. Diversão: média (não é sistema novo, é leitura mais rápida
     do que já existe). Experiência: média-alta (o tipo se reconhece
     de longe, sem ler a placa — o coração do ciclo é achar a casa
     certa). Universo: ótima (brilho = magia, e cada sonho brilha do
     seu jeito). Novidade: média. Custo: médio-baixo (uma tabela +
     uma função pura + o pulso no loop). Desempenho: desprezível (sem
     luz, mesh ou textura nova). Risco: baixo-médio (mexe nos
     marcadores, que tudo usa — mas só no visual, e dourado/
     relâmpago/especial/Oficina ficam intactos).
  2. **🧱 Colisão suave com casas e árvores (B/P3)** — esferas de
     colisão, empurrão suave + desaceleração ao encostar, som leve de
     raspão. Diversão: média-alta. Experiência: alta (atravessar uma
     casa quebra o mundo). Universo: alta. Novidade: baixa-média.
     Custo: médio. Desempenho: baixo. Risco: médio-alto (as janelas
     de entrega ficam NAS paredes — calibrar mal bloqueia a entrega,
     e o teste usa teleporte para a janela). Fica no backlog: é o
     próximo ciclo, com calibragem cuidadosa — e a rotação pesa, pois
     o ciclo anterior já foi B.
  3. **🧚 Personagens com vida (A/P2)** — cachecol ao vento, asas com
     penas, olhos e reações no jogador, no Pirilampo e nos Comedores.
     Diversão: média. Experiência: alta. Universo: ótima. Novidade:
     média. Custo: médio-alto. Desempenho: baixo. Risco: médio. Fica
     no backlog: o morador na janela já deu vida às casas neste dia;
     o personagem pede um ciclo só para ele.
  4. **🔥 Pirilampo fareja segredos (H/C)** — o vaga-lume dispara na
     direção do segredo mais próximo quando o jogador chega perto.
     Diversão: média. Experiência: média. Universo: ótima (dois
     sistemas conversando). Novidade: alta. Custo: médio-baixo.
     Desempenho: desprezível. Risco: médio (mexe na regra dos
     segredos, que é "sem ajuda"). Fica no backlog: ideia futura do
     MUSE 2.0 — vale testar, mas enfraquece o mistério dos segredos.
  5. **🩹 Pó do Sono e Bolha Nv.1 com 1 uso/carga (I/P1)** — acabar
     com os níveis mortos. Diversão: baixa-média. Experiência: média
     (o jogador experimenta o mecânico antes de comprar). Universo:
     média. Novidade: baixa. Custo: baixo. Desempenho: zero. Risco:
     baixo-médio (muda o balanço: 1 freeze + 1 bloqueio grátis por
     noite). Não implementada: a investigação concluiu que o Nv.1
     morto é design intencional e rotulado com honestidade ("Sem pó
     ainda"), sem dano ao jogador — o custo de mexer no balanço não
     compensa o benefício; se o Isaac um dia quiser o Pó experimentável
     de graça, a mudança é uma edição de 2 linhas nos dados.
- Decisão: a Ideia 1 — maior benefício perceptível por custo e risco,
  P2 (o visual é a segunda prioridade do Isaac), categoria A (rotação
  após o ciclo B do vento), polimento do que já existe em vez de
  sistema novo, e fecha o item nº 1 da auditoria. A Ideia 2 é o próximo
  ciclo; a Ideia 5 foi resolvida por veredito documentado, não por
  código — e a autocrítica do ciclo registra isso como acerto de
  processo (não mexer no balanço por causa de um "erro" que, investigado,
  era design).

## Ciclo 2026-12-07 — 🎥 Câmera com antecipação vertical (B/P3)
- Diagnóstico: o voo estava completo em física (aceleração/freio,
  banking, arfagem, colisão, vento), mas a câmera era o elo fraco da
  sensação — subir e descer brusco não tinha antecipação nem
  amortecimento, e as curvas fechadas em velocidade perdiam leitura.
  Cinco ideias avaliadas: (1) câmera com antecipação vertical
  (ESCOLHIDA — item nº 1 do backlog, problema nº 3 da física, fecha a
  trilogia do voo); (2) 🧚 Personagens com vida (A/P2 — próxima na
  fila, pede um ciclo só para ela); (3) 🎨 Linguagem visual da
  interface (A/P4 — importante, mas menos perceptível durante o voo);
  (4) investigar o flake da corrente na Noite Infinita (P1 — 1 em ~30
  rodadas, sem mecanismo reproduzível; observar, não caçar às cegas);
  (5) Pirilampo farejando segredos (H/C — enfraqueceria o mistério dos
  segredos, que é "sem ajuda"). A câmera venceu por impacto direto no
  foco máximo do Isaac (voar bem de primeira), custo médio, risco
  baixo-médio e por ser polimento do que existe, não sistema novo.
- O que mudou para o jogador: subir agora mostra o céu para onde ele
  vai, mergulhar mostra o chão e as casas abaixo, a tela não balança
  com a flutuação idle e a curva "pesa" na tela com a rolagem leve.
  Nada mudou nas regras — só na leitura do voo.

## Ciclo 2026-12-07 — 🎨 Linguagem visual da interface (A/P2)
- Diagnóstico: as 3 áreas da direção artística estavam quase prontas
  (casas com identidade, personagens com vida), mas a interface era o
  elo fraco que sobrava — menus funcionais e genéricos, fonte do
  sistema sem tratamento, cores espalhadas como literais pelo CSS, sem
  linguagem própria; foi a primeira reclamação do Isaac (botões
  feios). Seis ideias avaliadas: (1) linguagem visual da interface
  (ESCOLHIDA — topo do backlog, item nº 3 da direção artística, fecha
  a trilogia; impacto visível em todas as telas desde o primeiro
  segundo, custo baixo — só CSS — e risco quase zero, nenhuma regra
  muda); (2) Comedor Alfa com reação própria de caça (D/A — reutiliza
  o padrão da reação de caça, mas o Alfa aparece raramente, 1 evento
  em 3 a partir da Noite 2 — pouca visibilidade por ciclo); (3)
  Pirilampo farejando segredos (H/C — enfraqueceria o mistério dos
  segredos, que é "sem ajuda" — já descartada antes); (4) reação de
  alegria na entrega (A — precisa de pivôs nos braços e a câmera vê o
  jogador por trás — já descartada antes); (5) investigar o flake da
  corrente na Noite Infinita (I/P1 — 1 em ~30, sem mecanismo
  reproduzível; observar, não caçar às cegas); (6) Comedores apagam
  postes (D/H — ideia futura do MUSE 2.0, sistêmica e atmosférica, mas
  mecânica nova com risco médio; a interface tinha prioridade
  documentada maior).
- O que mudou para o jogador: o menu abre com título dourado em caixa
  alta e filete, o JOGAR é um botão dourado com brilho quente (antes
  era verde), os botões secundários são vidro índigo, os cartões da
  loja, do desafio, do álbum e das estatísticas falam a mesma língua
  visual, a pausa tem um painel de verdade (antes não tinha estilo
  nenhum) e os avisos do HUD (combo, bolha, evento) ficam legíveis
  numa pílula escura por cima do céu claro. Nada mudou nas regras —
  só na aparência.
- Rotação: dois ciclos seguidos em A (personagens, depois interface) —
  quebra aparente da rotação, justificada: a interface é outra
  superfície (CSS/DOM, não 3D) e era o item documentado como próximo;
  nenhuma mecânica foi melhorada duas vezes seguidas. Com este ciclo o
  backlog de pendentes ficou vazio — o próximo ciclo precisa pesquisar
  e gerar ideias novas antes de implementar, e não fechar vazio.

## Ciclo 2026-12-07 — 💡 Comedores apagam postes (D/H)
- Diagnóstico: o backlog de pendentes ficou vazio no ciclo anterior
  (interface) e a fila pedia pesquisa antes de implementar. Três pontos
  em categorias diferentes: (1) D/P3 — os Comedores patrulham em linha
  reta e não tocam no bairro: a noite não muda por onde eles passam, e
  a IA é a mesma desde o início (patrulha/perseguição/roubo); (2) A/P2
  — chão e ruas sem vida: o asfalto é liso, sem marcação nem textura
  (próximo passo visual da auditoria); (3) H/P5 — os jardins não contam
  nada sobre quem mora ali (a ideia "histórias sem texto" do MUSE 2.0).
- Pesquisa: luz e sombra como mecânica (newscans.com, "Light And Shadow
  As Game Mechanics": a luz vira recurso interativo — o jogador aprende
  como o ambiente reage à visibilidade; a escuridão cria tensão sem
  combate, porque tira informação; a luz pode acabar e virar
  gerenciamento de recurso); A Plague Tale: Requiem (marcoleo.com: a
  dualidade luz/escuridão molda a navegação e os inimigos reagem à luz);
  Darkshaper: Caesar (report.wand.com: NPCs reagem a uma luz apagada —
  "react to an extinguished light" — e manipular a iluminação do
  ambiente é parte do jogo). A lição comum: a luz apagada é um sinal
  legível do que o inimigo fez, e reacender é uma decisão pequena com
  recompensa clara — nunca uma punição.
- Seis ideias avaliadas (7 critérios):
  1. **💡 Comedores apagam postes (ESCOLHIDA)** — o Comedor apaga a
     luz do poste por onde passa (a poça de luz some, a lâmpada
     escurece); voar perto reacende e paga +1 ⭐ na primeira vez de
     cada poste por noite/corrida. Diversão: média-alta (a noite
     escurece onde os Comedores passaram e o jogador decide desviar
     para reacender). Experiência: alta (o bairro muda durante a
     noite; a luz apagada conta onde o perigo esteve). Universo:
     perfeita (inimigo × ambiente, luz quente = magia — ideia nº 1 do
     MUSE 2.0, prioridade Alta). Novidade: alta (nenhum sistema do
     jogo apaga luzes). Custo: baixo (fade de emissiva e opacidade
     que já existem; sem luz, mesh ou textura nova). Desempenho:
     desprezível (16 postes, só lerp). Risco: baixo-médio (não toca
     o laço base; o Pó congela os Comedores e eles não apagam; as
     janelas continuam acesas, então a identidade "Noite Acolhedora"
     não se perde; a recarga de 8s por Comedor espalha a escuridão
     aos poucos, em vez de apagar o bairro todo de uma vez).
  2. **🛣️ Chão e ruas com vida (A/P2)** — marcação no asfalto,
     textura e reflexo molhado nas ruas. Diversão: baixa (não muda
     o que se faz). Experiência: média (o chão é o que mais se vê
     voando baixo). Universo: boa. Novidade: baixa (polimento).
     Custo: médio (textura procedural + geometria). Desempenho:
     baixo-médio. Risco: baixo. Fica no backlog: é o próximo passo
     visual da auditoria, mas a luz apagada tem mais jogo por menos
     custo.
  3. **🧭 IA dos Comedores menos previsível (D)** — patrulha com
     pausas, fintas e perseguição em pinça. Diversão: média.
     Experiência: média (menos previsível, mas também menos legível).
     Universo: boa. Novidade: média. Custo: médio-alto. Desempenho:
     desprezível. Risco: médio (mexe no equilíbrio da perseguição e
     do roubo — a dificuldade justa é o coração do jogo). Fica no
     backlog: a IA ganha interação com o ambiente primeiro (ideia 1),
     que é mais legível que uma patrulha mais esperta.
  4. **🔦 Sonho carregado ilumina o caminho (B/H)** — o sonho na
     mochila brilha e aponta a casa certa. Diversão: baixa-média.
     Experiência: média (menos procura pela casa). Universo: ótima.
     Novidade: média. Custo: baixo. Desempenho: desprezível. Risco:
     baixo. Fica no backlog: a seta-guia e o minimapa já resolvem
     achar a casa — o brilho seria um terceiro sinal para o mesmo
     problema.
  5. **🌱 Histórias sem texto (H)** — objetos nos jardins contam a
     história do morador (bicicleta, regador, pipa). Diversão: baixa
     (não muda o jogar). Experiência: média-alta (o bairro ganha
     história sem texto). Universo: perfeita. Novidade: média. Custo:
     médio (1 objeto por jardim + teste). Desempenho: baixo. Risco:
     baixo. Fica no backlog: narrativa de cenário, que merece um
     ciclo só para ela depois que o chão e as ruas ganharem vida.
  6. **🌠 Noite de Chuva de Meteoros (C/G)** — evento raro com céu
     cheio de meteoros. Diversão: média. Experiência: média.
     Universo: boa. Novidade: média-baixa (outro evento, como os 3
     que já existem). Custo: médio. Desempenho: baixo. Risco: baixo.
     Fica no backlog: os eventos noturnos já dão variedade; um
     quarto evento repete a fórmula.
- Decisão: a Ideia 1 — maior benefício em experiência + novidade por
  custo e risco baixos, D (rotação após os ciclos B, A e A; a IA não
  tinha ciclo próprio desde o Pirilampo), ideia de prioridade Alta do
  MUSE 2.0, e ataca o ponto fraco atual (inimigos que não tocam no
  mundo). Regra de ouro respeitada: os postes apagados recompensam,
  nunca punem — a escuridão é só nas poças da rua, as janelas e os
  marcadores continuam acesos, e reacender paga +1 ⭐ (uma vez por
  poste por noite/corrida, para não virar fazenda de ⭐).

## Implementação do ciclo 2026-12-07 — 💡 Comedores apagam postes (D/H)
- FEITO 2026-12-07: 16 postes nos arquivos (12 na hospedada), cada um com
  material próprio de lâmpada e de poça — sem isso, apagar um apagaria
  todos. O Comedor apaga a até 4u da lâmpada (1 a cada 8s, nunca congelado
  pelo Pó); o jogador reacende a até 6u (+1 ⭐ na 1ª vez por poste por
  noite/corrida). Fade de ~0,5s, explosão roxa ao apagar e dourada ao
  reacender, sons próprios, aviso uma só vez por noite, contagem nas
  estatísticas e nos resumos, linha no menu. Teste de fumaça com 1227
  verificações OK em 6/6 rodadas (46 novas dos postes); GitHub main
  a3f34a9; hospedada com harness 38/38. O que mudou para o jogador: a
  rua escurece onde os Comedores passaram e reacender vira um desvio que
  paga — a noite deixa de ser um cenário fixo e passa a mudar durante a
  partida. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou progressão.
- Próximas oportunidades (do diagnóstico do ciclo): chão e ruas com vida
  (A/P2), IA dos Comedores menos previsível (D), sonho carregado ilumina
  o caminho (B/H), histórias sem texto nos jardins (H), Noite de Chuva
  de Meteoros (C/G).

## Análise de oportunidades — ciclo 2026-12-07 (🛣️ Chão e ruas com vida, A/P2)
- Diagnóstico: o backlog estava vazio; o ponto fraco mais visível era o
  chão — o jogador voa olhando para baixo a noite toda e o solo era um
  plano liso (grama #1d3320 e asfalto #232733 sem textura, rua
  transversal sem faixas nem calçadas). Três pontos em categorias
  diferentes, por prioridade do Isaac: (1) P2/A — o chão liso (o que o
  jogador mais vê); (2) P3/B — o sonho carregado não ilumina nada (a
  seta e o minimapa já resolvem a navegação); (3) P1/I — os flakes
  conhecidos (névoa ~1/23, corrente da Infinita 1 em ~30 — sem
  mecanismo, só observar).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🛣️ Chão e ruas com vida (A/P2) — ESCOLHIDA: maior impacto
     perceptível (o chão ocupa a tela o voo inteiro), custo e risco
     baixos, sem tocar em regra nenhuma; próximo passo visual da
     auditoria.
  2. 🔦 Sonho carregado ilumina o caminho (B/H) — descartada neste
     ciclo: a seta e o minimapa já resolvem; um brilho de proximidade
     seria sutil demais para um ciclo inteiro.
  3. 🧭 IA dos Comedores menos previsível (D) — fica no backlog: repete
     a categoria D do ciclo anterior e mexe no equilíbrio da perseguição
     (risco alto).
  4. 🌱 Histórias sem texto nos jardins (H) — fica no backlog: objetos
     pequenos vistos do alto teriam pouca percepção; os jardins acabaram
     de ganhar identidade.
  5. 🌠 Chuva de Meteoros (C/G) — fica no backlog: repete a fórmula dos
     Eventos Noturnos Imprevisíveis.
  6. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de nicho,
     pouco percebido pela maioria dos jogadores.
- Decisão: a Ideia 1 — o chão é o que o jogador mais vê voando, e a
  textura + os vaga-lumes fazem o bairro parecer habitado sem roubar a
  atenção dos marcadores (brilho = magia, e o bairro inteiro brilha um
  pouco à noite). Pesquisa: luz como guia (Journey, Fable II, Shadow of
  the Tomb Raider, Monster Hunter, Dead Space).

## Implementação do ciclo 2026-12-07 — 🛣️ Chão e ruas com vida (A/P2)
- FEITO 2026-12-07: grama com textura procedural (manchas + 500
  pintinhas, repeat 6x4) e asfalto com textura (grão, remendos,
  rachaduras; principal 10x1, transversal 1x8), rua transversal com 12
  faixas e calçadas em 4 trechos, faixa de pedestres com 6 listras no
  cruzamento, 36 vaga-lumes do bairro (um só THREE.Points, dançando e
  piscando baixo, y 0,6–2,6, nunca dentro de casas ou da Agência) e
  chuva molhando as duas ruas juntas. Só visual: nenhuma regra mudou.
  Teste de fumaça com 1252 verificações OK em 6/6 rodadas (29 novas
  das ruas); GitHub main 720958d; hospedada em 2 rodadas (harness 39/39
  + 48/48 — a 2ª resolveu com evidência que a faixa e as calçadas já
  existiam na geometria hospedada; só as faixas passaram a pular o
  centro do cruzamento). O que mudou para o jogador: o chão deixou de
  ser um plano liso e o bairro ganhou vida no nível do solo — a vista
  de cima do voo agora tem textura, marcação e luz se mexendo.
- Próximas oportunidades (do diagnóstico do ciclo): IA dos Comedores
  menos previsível (D), histórias sem texto nos jardins (H), sonho
  carregado ilumina o caminho (B/H), Noite de Chuva de Meteoros (C/G).
  Atenção nova: o orçamento de meshes está apertando (677 no boot,
  ~814 no fim do teste, teto 900).

## Análise de oportunidades — ciclo 2026-12-07 (🧭 IA dos Comedores menos previsível, D/P3)
- Diagnóstico: o backlog estava vazio; o ponto fraco aberto há mais tempo
  era a IA — a auditoria (P3) listava desde o início "patrulha/
  perseguição simples; escapável, mas previsível", e três ciclos seguidos
  tinham adiado o item (mexer no equilíbrio da perseguição é o risco).
  O jogador aprende o padrão em uma noite: o Comedor anda em linha reta
  até um ponto sorteado, vira, anda de novo; quando persegue, vai sempre
  direto à posição atual do jogador — fugir é sempre a mesma manobra.
  Três pontos em categorias diferentes, por prioridade do Isaac: (1) P3/D
  — a IA previsível (o inimigo não surpreende); (2) P5/H — os jardins
  não contam nada sobre quem mora ali (narrativa de cenário, já adiada
  duas vezes porque objetos pequenos vistos do alto têm pouca percepção);
  (3) P6/G — Modo Noturno Silencioso (toggle de nicho, pouco percebido).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🧭 IA menos previsível: farejo + pinça (D) — ESCOLHIDA: a
     perseguição é o coração do desafio e agora tem leitura e surpresa
     (o Comedor para e olha ao redor; dois Comedores se dividem, um
     atrás e um à frente), sem mudar velocidade, gatilho ou roubo —
     custo baixo, risco baixo-médio, sem mesh nova.
  2. 🌱 Histórias sem texto nos jardins (H) — fica no backlog: narrativa
     de cenário, que merece um ciclo só para ela depois que o chão e as
     ruas ganharem vida — e eles acabaram de ganhar.
  3. 🔦 Sonho carregado ilumina o caminho (B/H) — fica no backlog: a
     seta e o minimapa já resolvem achar a casa; só vale se for mais
     que direção (brilho de proximidade).
  4. 🌠 Chuva de Meteoros (C/G) — fica no backlog: repete a fórmula dos
     Eventos Noturnos Imprevisíveis.
  5. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de nicho.
- Pesquisa: steering behaviors (perseguição pura vs. interceptação com
  previsão do alvo — mirar onde o alvo VAI estar, com teto de
  antecipação para não virar armadilha perfeita), FSM com pausa de
  patrulha (o guarda para, olha ao redor e só então escolhe o próximo
  ponto) e personalidades de perseguidor estilo Pac-Man (um persegue
  direto, outro corta o caminho à frente). A lição comum: o inimigo
  fica menos previsível quando tem estados legíveis (parado farejando,
  cortando o caminho) em vez de só andar mais rápido — a dificuldade
  justa vem da leitura, não da velocidade.
- Decisão: a Ideia 1 — ataca o ponto fraco mais antigo da auditoria
  (P3), categoria D (rotação após o ciclo A do chão; a IA não tinha
  ciclo próprio desde o Pirilampo), e a pinça só aparece quando há 2+
  Comedores perseguindo — ou seja, a dificuldade nova chega junto com
  a progressão (Noite 3 em diante), não no colo do novato.

## Implementação do ciclo 2026-12-07 — 🧭 IA dos Comedores menos previsível (D/P3)
- FEITO 2026-12-07: farejo (45% de chance ao chegar ao ponto, pausa de
  1,2–2,5s pairando e girando a 0,9 rad/s; a perseguição é decidida
  antes da pausa, então farejar nunca cega; a caçada cancela o farejo)
  e pinça (só o Comedor de menor índice entre os que perseguem vai
  direto ao jogador; os outros miram o ponto previsto — posição +
  velocidade do jogador × antecipação com teto de 0,9s, presa aos
  limites do voo; virar quebra a previsão). Com 1 Comedor perseguindo,
  nada mudou. Teste de fumaça com 1287 verificações OK em 6/6 rodadas
  (35 novas da IA); GitHub main 71d5b5e; hospedada com harness 39/39
  em 3 execuções. O que mudou para o jogador: os Comedores deixaram
  de ser previsíveis — eles param, olham ao redor e, quando vêm em
  dois, um corta o seu caminho em vez de só correr atrás. Nada mudou
  nas regras de entrega, sonho, Pó, Bolha ou progressão.
- Divergência nova: na hospedada o gatilho da perseguição é 16u, nos
  arquivos é 20u — lá, o farejo "não cega" só vale até 16u. Afinação
  pré-existente entre as versões, registrada na AUDITORIA.md como item
  de unificação futura (alinhar o gatilho muda a dificuldade da
  hospedada). A pinça com 3+ Comedores e com o Alfa interceptando ficou
  só no código — vale exercitar num ciclo futuro.
- Próximas oportunidades (do diagnóstico do ciclo): histórias sem texto
  nos jardins (H), sonho carregado ilumina o caminho (B/H), Chuva de
  Meteoros (C/G), Modo Noturno Silencioso (G). Atenção: o orçamento de
  meshes segue apertado (818 no fim do teste, teto 900) — a IA não criou
  mesh nenhuma, mas os próximos ciclos visuais precisam continuar
  contando.

## Análise de oportunidades — ciclo 2026-12-07 (🌱 Histórias sem texto nos jardins, H)
- Diagnóstico: o backlog estava vazio; a IA deixou de ser previsível e
  o chão ganhou vida, mas os jardins continuam mudos: o jogador voa
  sobre 8 jardins com identidade (flores, pedras, arbustos, lanternas,
  cerca) e nenhum deles conta nada sobre quem mora ali fora do nome na
  placa do pedido especial. É o fio aberto do diagnóstico original
  ("pequenas histórias contadas pelo cenário") e da ideia Média do
  MUSE 2.0, adiada duas vezes com a nota de que merecia um ciclo só
  para ela depois que o chão e as ruas ganhassem vida — e eles acabaram
  de ganhar. Três pontos em categorias diferentes, por prioridade do
  Isaac: (1) H/P5 — os jardins não contam nada sobre quem mora ali;
  (2) C/P5 — as noites se parecem (um 4º evento ajudaria, mas repete a
  fórmula dos Eventos); (3) G/P6 — Modo Noturno Silencioso (toggle de
  nicho, pouco percebido).
- Pesquisa: environmental storytelling (learn.sharebox.app,
  "Storytelling in Games 2.2": o jogador como detetive — o designer
  coloca os efeitos e o jogador deduz a causa; as camadas "uma vida"
  — quem mora aqui e como — e "presente" — o que está acontecendo
  agora; a técnica do tableau e da justaposição); orelon.ai ("one
  incongruous prop beats a wall of debris. Random clutter reads as
  texture. A single deliberate object reads as intent."); Gone Home
  (uma casa conta um ano de vida por objetos e arrumação) e What
  Remains of Edith Finch (cada cômodo é um diorama da vida de um
  morador). A lição comum: UM objeto deliberado por lugar, não um
  monte de enfeite — e algo se mexendo (a camada "presente") é o que
  o olho pega de longe.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🌱 Histórias sem texto nos jardins (H) — ESCOLHIDA: um objeto
     por jardim, amarrado ao morador, no jardim da frente (por onde
     passa toda aproximação de entrega), e três animados (pipa voando,
     cadeira balançando, telescópio varrendo o céu). Diversão: média
     (não muda o que se faz, muda como se sente — o bairro vira
     lugar). Experiência: alta (cada jardim conta quem mora ali sem
     uma palavra; a pipa se vê do outro lado do bairro). Universo:
     perfeita (objetos de gente comum numa noite mágica). Novidade:
     média (polimento do que existe, não sistema novo). Custo: baixo
     (33 malhas, primitivas simples). Desempenho: desprezível (sem
     luz, som ou textura nova). Risco: baixo (filhos do grupo da
     casa, sem tocar em regra nenhuma).
  2. 🌠 Chuva de Meteoros (C/G) — um 4º evento noturno (meteoros
     caem do céu e deixam fragmentos). Diversão: média-alta.
     Experiência: média (só aparece quando sorteado, 1 noite em 4).
     Universo: boa. Novidade: média-baixa (outro evento, como os 3
     que já existem). Custo: médio. Desempenho: baixo. Risco: baixo.
     Fica no backlog: os eventos já dão variedade; um quarto repete
     a fórmula.
  3. 🔦 Sonho carregado ilumina o caminho (B/H) — o sonho na
     mochila brilha mais perto da casa certa. Diversão: baixa-média.
     Experiência: média (menos procura pela casa). Universo: ótima.
     Novidade: média. Custo: baixo. Desempenho: desprezível. Risco:
     baixo. Fica no backlog: a seta-guia e o minimapa já resolvem
     achar a casa — o brilho seria um terceiro sinal para o mesmo
     problema.
  4. 🌙 Modo Noturno Silencioso (G) — noite sem música, só sons da
     noite (grilos, vento). Diversão: baixa. Experiência: média
     (imersão para quem gosta). Universo: boa. Novidade: baixa.
     Custo: baixo. Desempenho: zero. Risco: baixo. Fica no backlog:
     toggle de nicho, pouco percebido pela maioria.
  5. 🧚 Pirilampo fareja segredos (D/C) — o vaga-lume aponta o
     segredo mais próximo quando o jogador paira. Diversão: média.
     Experiência: média. Universo: ótima (dois sistemas
     conversando). Novidade: alta. Custo: médio-baixo. Desempenho:
     desprezível. Risco: médio (mexe na regra dos segredos, que é
     "sem ajuda"). Fica no backlog: enfraqueceria o mistério dos
     segredos, que é o coração deles.
- Decisão: a Ideia 1 — maior benefício em experiência + universo por
  custo e risco baixos, H (rotação após o ciclo D da IA; nenhuma
  categoria de design/criatividade tinha ciclo próprio há tempos), e
  fecha o fio aberto do diagnóstico original (o bairro como lugar com
  histórias, não cenário). A objeção antiga — "objetos pequenos vistos
  do alto têm pouca percepção" — foi respondida no desenho: um objeto
  por jardim (não enfeite espalhado), no jardim da frente (toda
  entrega passa por ali) e três deles animados (o movimento é o que o
  olho pega de longe; a pipa voa no céu, não no chão).

## Implementação do ciclo 2026-12-07 — 🌱 Histórias sem texto nos jardins (H)
- FEITO 2026-12-07: casinha de passarinho da Dona Lúcia, banco do Seu
  Tonho, cadeira de balanço da Vovó Nina (balança de leve, rotação.x
  senoidal), bicicleta do Beto, regador da Dona Cida, vara de pescar e
  balde do Seu Zé, telescópio da Luna (varre o céu devagar, rotação.y
  senoidal) e a pipa rosa do Theo voando a ~3,4u com corda esticada
  até a estaca a cada frame. Posições locais por casa, fora das
  varandas, caminhos, flores, arbustos, lanternas e cercas; sem luz,
  som, textura ou colisor novo; animações congelam na pausa e no modo
  foto; linha 🌱 na ajuda do menu. Teste de fumaça com 1304
  verificações OK em 6/6 rodadas (17 novas dos jardins); GitHub main
  a486021; hospedada com harness 50/50. O que mudou para o jogador: os
  jardins deixaram de ser só o tipo de chão da casa — cada um agora
  conta quem mora ali, e a pipa, a cadeira e o telescópio se mexem, então
  o bairro parece habitado mesmo sem ninguém na rua. Nada mudou nas
  regras de entrega, sonho, Pó, Bolha ou progressão.
- Próximas oportunidades (do diagnóstico do ciclo): Chuva de Meteoros
  (C/G), sonho carregado ilumina o caminho (B/H), Modo Noturno
  Silencioso (G). Atenção: o orçamento de meshes segue apertando (847
  no fim do teste dos arquivos, teto 900; na hospedada as visíveis são
  872 em jogo e a contagem bruta incluindo reservatórios escondidos já
  era 929 antes desta mudança) — os próximos ciclos visuais precisam
  continuar contando, e vale alinhar o que se conta nas duas versões.

## Análise de oportunidades — ciclo 2026-12-07 (🏅 Títulos de Entregador, F/P5)
- Diagnóstico: o backlog estava vazio; o ponto fraco aberto há mais
  tempo na auditoria era a progressão de longo prazo (P5): depois de
  comprar tudo na loja e na Oficina, resta só a Infinita e o Desafio
  Diário — nenhuma meta visível de carreira, nenhum motivo para
  continuar entregando depois que a loja esgota. O jogador experiente
  não tem para onde crescer e o casual de 5 minutos não vê o próximo
  passo. Três pontos em categorias diferentes, por prioridade do Isaac:
  (1) F/P5 — a progressão de longo prazo rasa (sem meta depois da
  loja); (2) G/P6 — poucos sons ambientes variados (a noite soa igual
  toda noite: loop de acordes + vento + chuva, sem grilos, coruja ou
  brisa nas árvores); (3) P1/I — os flakes conhecidos (névoa ~1/23,
  corrente da Infinita 1 em ~30 — sem mecanismo, só observar).
- Pesquisa: progressão de longo prazo (gtstu.com, "Game Progression
  System": combinar recompensas rápidas (30–90s) com metas de
  multi-dias, e mostrar a barra de progresso e o próximo marco direto
  no painel principal — é a visão do progresso que faz o jogador
  voltar; o que separa uma boa progressão de um grind é cada camada dar
  um motivo claro para a próxima ação; productgrowth.in: barras de
  progresso, insígnias de nível e marcos de XP no painel principal dão
  uma sensação contínua de conquista; funmogrifier.com: insígnias dão
  ao jogador um símbolo tangível das conquistas e um motivo de orgulho
  — desde que sejam significativas e relevantes ao jogo); ambiência
  noturna (sonusgearflow.com: camadas de ambiência — cama de base +
  eventos semi-aleatórios — com variação para o ouvido não detectar
  repetição; frekans.studio: numa noite de verão os grilos lideram, a
  coruja e a brisa ficam ao fundo; atomikfalconstudios.com: à noite o
  volume geral cai e os sons sutis — grilos, coruja distante, folhas —
  ganham destaque).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🏅 Títulos de Entregador (F/P5) — ESCOLHIDA: 7 títulos por
     entregas totais (Aprendiz → Lenda da Noite), cartão no menu com
     barra até o próximo e bônus finito em ⭐ a cada subida. Diversão:
     média-alta (meta de longo prazo que não depende da loja).
     Experiência: alta (o progresso é visível em toda sessão, no menu
     e no resumo da noite). Universo: perfeita (a carreira do
     entregador). Novidade: média (títulos existem em outros jogos,
     mas são novos aqui). Custo: baixo-médio (só lógica + interface,
     sem mesh). Desempenho: zero. Risco: baixo (não toca o laço base;
     o bônus é finito e pago uma só vez).
  2. 🌙 Sons da noite (G/P6) — paisagem sonora noturna sintetizada:
     grilos como cama de base, coruja distante de tempos em tempos e
     brisa nas árvores, baixos sob a música. Diversão: baixa-média.
     Experiência: média-alta (a noite passa a soar viva — a ambiência
     se sente mais do que se percebe). Universo: perfeita. Novidade:
     média. Custo: médio (síntese em WebAudio + agendamento aleatório
     + testes). Desempenho: desprezível. Risco: baixo-médio (alto ou
     repetitivo demais irrita — mitigado com volume baixo e variação).
     Fica no backlog: é a próxima oportunidade de áudio/imersão.
  3. 🌠 Chuva de Meteoros (C/G) — fica no backlog: repete a fórmula
     dos Eventos Noturnos Imprevisíveis (um 4º evento).
  4. 🔦 Sonho carregado ilumina o caminho (B/H) — fica no backlog: a
     seta e o minimapa já resolvem achar a casa; só vale com brilho
     de proximidade.
  5. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria dos jogadores.
- Decisão: a Ideia 1 — ataca o ponto fraco documentado mais antigo que
  ainda estava aberto (P5), categoria F (rotação após os ciclos A, D,
  A, D, H; a progressão nunca tinha tido um ciclo próprio), custo e
  risco baixos, e o progresso visível no menu é o padrão nº 1 da
  pesquisa de retenção. A Ideia 2 entra no backlog como próxima
  oportunidade de áudio.

## Implementação do ciclo 2026-12-07 — 🏅 Títulos de Entregador (F/P5)
- FEITO 2026-12-07: TITULOS em js/sonhos.js (7 títulos, marcos
  0/10/25/50/100/200/400, bônus 0/10/25/50/100/200/400 ⭐) e js/titulos.js
  novo (Titulos.garantir/indicePara/estado/verificar — verificar paga a
  soma dos bônus de todos os títulos novos, uma só vez cada); save com
  titulo:0 e migração; gancho na entrega (a subida anuncia na mensagem,
  com som de vitória, e no resumo do fim de noite e da Infinita);
  cartão no menu com título atual, X/Y entregas e barra até o próximo
  (no máximo, a frase do maior título sem barra); linha nas
  estatísticas e linha na ajuda do menu. Nenhuma regra mudou — só a
  carreira do jogador ganhou uma meta visível. Teste de fumaça com 1332
  verificações OK em 11/12 rodadas (28 novas dos títulos); GitHub main
  6d34a8d; hospedada com harness 117/117. O que mudou para o jogador:
  cada entrega agora conta para um título — o menu mostra onde ele está
  na carreira e quanto falta para o próximo, e subir de título paga ⭐
  na hora.
- Próximas oportunidades (do diagnóstico do ciclo): Sons da noite (G),
  Chuva de Meteoros (C/G), sonho carregado ilumina o caminho (B/H),
  Modo Noturno Silencioso (G). Atenção: a mensagem de subida de título
  pode ser coberta pela conclusão do Desafio Diário na mesma entrega —
  o anúncio durável fica no resumo do fim de noite; o orçamento de
  meshes segue apertado (717 no fim deste teste, teto 900) e os títulos
  não criam mesh nenhuma.

## Análise de oportunidades — ciclo 2026-12-07 (🌙 Sons da noite, G/P6)
- Diagnóstico: o backlog estava vazio de novo — o ciclo pesquisou antes
  de implementar. Três pontos em categorias diferentes, por prioridade
  do Isaac: (1) G/P6 — poucos sons ambientes variados (a noite soa igual
  toda noite: loop de acordes + vento + chuva, sem grilos, coruja ou
  brisa — o P6 era o único ponto fraco da auditoria sem ciclo próprio
  desde a música reativa); (2) P1/I — os flakes conhecidos do teste
  (névoa ~1/23, corrente da Infinita 1 em ~30 — sem mecanismo, só
  observar); (3) C — as noites ainda se repetem na forma (os eventos
  sorteiam 1 de 3, mas o céu é sempre o mesmo).
- Pesquisa: ambiência (spritepilot.com: uma ambiência é uma cama +
  sons isolados em intervalos aleatórios — o ouvido aprende um loop
  repetido, mas não um chamado que nunca cai no mesmo lugar; layer duas
  camadas e espalhe um som isolado a cada 4–15s; itch.io "Procedural
  Wildlife": grilos em trens de pulso, coruja em formante grave, tudo
  sintetizado, sem gravação — FM chirps para pássaros, pulse trains
  para grilos, formantes para corujas; zaghaghi.github.io "A forest
  never recorded": cada chamado sorteia tom, notas, distância e lado, e
  no máximo 3 criaturas chamam ao mesmo tempo — um chamado igual 3
  vezes vira efeito sonoro, não bicho; sonusgearflow.com e
  frekans.studio, da pesquisa do ciclo dos Títulos: cama de base +
  eventos semi-aleatórios com variação).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🌙 Sons da noite (G/P6) — ESCOLHIDA: cama de grilos contínua e
     baixa por baixo da música + pio distante de coruja em intervalos
     irregulares (18–45s, mais raro na chuva), tudo sintetizado.
     Diversão: baixa-média (não é mecânica, é atmosfera). Experiência:
     média-alta (a noite passa a soar viva — a ambiência se sente mais
     do que se percebe; é o sentido que faltava ao bairro). Universo:
     perfeita (grilos e coruja são a noite do bairro). Novidade: média
     (ambiência existe em outros jogos, mas é nova aqui). Custo: médio
     (síntese em WebAudio + agendamento aleatório + testes). Desempenho:
     desprezível (2 osciladores + 1 LFO, sem mesh). Risco: baixo-médio
     (alto ou repetitivo demais irrita — mitigado com volume baixo,
     intervalos irregulares e a chuva abafando os grilos).
  2. 🌠 Chuva de Meteoros (C/G) — fica no backlog: repete a fórmula
     dos Eventos Noturnos Imprevisíveis (um 4º evento no mesmo sorteio).
  3. 🔦 Sonho carregado ilumina o caminho (B/H) — fica no backlog: a
     seta e o minimapa já resolvem achar a casa; só vale com brilho de
     proximidade, não só direção.
  4. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria — mas agora faz mais sentido,
     com os sons da noite prontos (seria a noite só com grilos, vento
     e coruja, sem música).
  5. 🦉 Coruja do bairro (C) — fica no backlog: uma coruja pousada num
     telhado que pia e voa quando o jogador se aproxima; reaproveita o
     pio deste ciclo e dá corpo ao som (custo: mesh + animação, risco de
     virar só enfeite).
- Decisão: a Ideia 1 — ataca o último ponto fraco da auditoria sem
  ciclo próprio (P6), categoria G (rotação após o ciclo F dos Títulos;
  o áudio não tinha ciclo desde a música reativa), custo e risco
  baixos, zero meshes num orçamento apertado (847/900 no fim do teste
  anterior), e a noite ganha o sentido que faltava. As Ideias 2–5
  entram no backlog de ideias futuras.

## Implementação do ciclo 2026-12-07 — 🌙 Sons da noite (G/P6)
- FEITO 2026-12-07: SONS_NOITE em js/sonhos.js (grilos 4200 Hz, pulso
  18 Hz, volume 0.012, ×0.5 na chuva; coruja 380 Hz, volume 0.05,
  18–45s, ×1.5 na chuva) e Audio3 com ambiente(dt, chovendo) /
  zerarAmbiente() / corujaAgora(chovendo) / estadoAmbiente() em
  js/jogo.js (a cama nasce no garantir() — oscilador + LFO que acompanha
  o alvo; o pio é "hu-hu" com pan sorteado; a contagem e o relógio rodam
  em JS puro, como a tensão); atualizarAmbiente() no bloco jogando &&
  !pausado do loop; zerarAmbiente() na pausa, no modo foto, no menu, no
  fim de noite e no fim da Infinita; ganchos estadoAmbiente /
  corujaAgora / definirSons; linha 🌙 na ajuda do menu. Nenhuma regra
  mudou — só a noite passou a soar. Teste de fumaça com 1357
  verificações OK (23 novas dos sons da noite); GitHub main ca21922;
  hospedada com harness 48/48 (a hospedada usa funções livres em vez do
  objeto Audio3 — a API foi espelhada nessas funções; o som real não foi
  ouvido em nenhuma das versões — o Node não tem AudioContext). O que
  mudou para o jogador: voar à noite agora tem som de noite — grilos
  baixinhos por baixo da música e, de tempos em tempos, uma coruja pia
  de longe; na chuva, tudo fica mais baixo e mais raro.
- Próximas oportunidades (do diagnóstico do ciclo): Chuva de Meteoros
  (C/G), sonho carregado ilumina o caminho (B/H), Modo Noturno
  Silencioso (G — agora viável, com os sons da noite prontos), Coruja
  do bairro (C — dá corpo ao pio deste ciclo). Atenção: o flake do
  teste da colisão teve o mecanismo diagnosticado nesta validação (uma
  corrente nascida sobre o caminho do teste levanta o jogador por cima
  do telhado — o jogo está certo, o teste precisa limpar as correntes
  antes do cenário da parede; candidato P1 para um ciclo futuro).

## Análise de oportunidades — ciclo 2026-12-07 (🦉 Coruja do bairro, C)
- Diagnóstico: o backlog estava vazio de novo — o ciclo pesquisou antes
  de implementar. Três pontos em categorias diferentes, por prioridade
  do Isaac: (1) C — o pio da coruja não tem corpo (desde o ciclo dos
  Sons da noite o "hu-hu" vem de lugar nenhum — o som pede uma fonte
  visível no mundo); (2) P1/I — o flake do cenário da parede do teste
  da colisão, com mecanismo diagnosticado no ciclo anterior (corrente
  sobre o caminho levanta o jogador por cima do telhado — o jogo está
  certo, o teste precisa limpar as correntes; candidato P1, mas não é
  defeito do jogo nem o jogador percebe); (3) C — as noites ainda se
  repetem na forma (os eventos sorteiam 1 de 3, mas o céu é sempre o
  mesmo).
- Pesquisa: vida ambiente (itch.io "Small lives beyond the fire" —
  Ghosthold: os bichos notam quem se aproxima e fogem, mantendo a
  direção, e o bosque se acalma quando se sentem seguros; geekchamp.com
  sobre Red Dead Redemption 2: o animal reage e volta à rotina — o
  encontro é uma interrupção na vida dele, não um show para o jogador;
  um animal abordado com cuidado pode investigar, afastar-se e parar, ou
  fugir; joyplayx.com: "birds that scatter when you run past" — são os
  pequenos detalhes que vendem a ilusão de um mundo vivo).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🦉 Coruja do bairro (C) — ESCOLHIDA: uma coruja pousada num
     telhado que pia junto com o som (a cabeça inclina e o bico abre no
     mesmo instante do "hu-hu"), vira a cabeça, pisca e voa para outro
     telhado quando o jogador chega perto. Diversão: média (um pequeno
     deleite de descoberta, sem regra nova). Experiência: alta (o som
     ganha corpo — coerência áudio↔mundo, a conexão multidisciplinar
     que faltava ao ciclo anterior). Universo: perfeita (a coruja É a
     noite do bairro). Novidade: média-alta (primeiro animal ambiente
     além do Pirilampo). Custo: médio (modelo + poleiros por arquétipo
     + voo em arco + testes). Desempenho: baixo (~10 meshes, sem luz).
     Risco: baixo-médio (o poleiro precisa sentar no telhado certo de
     cada arquétipo — mitigado medindo a geometria real de criarCasas).
  2. 🌠 Chuva de Meteoros (C/G) — fica no backlog: repete a fórmula
     dos eventos (um 4º evento no mesmo sorteio, parecido com a Chuva
     de Estrelas).
  3. 🔦 Sonho carregado ilumina o caminho (B/H) — fica no backlog: a
     seta e o minimapa já resolvem achar a casa; só vale com brilho de
     proximidade, não só direção.
  4. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria; repete a categoria G do ciclo
     anterior.
  5. 🛠️ Flake do cenário da parede (I/P1) — NÃO vira o ciclo principal:
     não é defeito do jogo e o jogador não percebe nada; entra como
     correção "de quebra" neste ciclo (o gancho limparCorrentes já
     existe — só o cenário do teste muda).
- Decisão: a Ideia 1 — dá corpo ao pio do ciclo anterior (a conexão
  áudio↔mundo mais direta que faltava), categoria C (rotação após o
  ciclo G dos Sons da noite), custo e risco controlados, 10 meshes num
  orçamento apertado (855/900 no fim deste teste). A Ideia 5 entra
  junto como correção de teste; as Ideias 2–4 entram no backlog.

## Implementação do ciclo 2026-12-07 — 🦉 Coruja do bairro (C)
- FEITO 2026-12-07: CORUJA em js/sonhos.js (raioFuga 8, vooDuracao
  1,6s, vooAltura 3,5, graca 2,5s, giroCabeca 0,6, giro 3–7s,
  pioDuracao 0,9s, batida 9/s, olhos âmbar 0xffb347, distPoleiro 12)
  e criarCoruja/poleiroCasa/escolherPoleiro/mostrarCoruja/
  esconderCoruja/atualizarCoruja em js/jogo.js (10 meshes: corpo,
  cabeça com olhos/bico/orelhinhas, 2 asas dobradas, rabo; poleiro por
  arquétipo medido na geometria de criarCasas — cumeeira +2,85 nas
  duas-águas, meio da laje +1,35 na inclinada, laje +0,65 no plano,
  face do cone +2,95 com +1,5u em x na pirâmide e na torre, fora do
  pináculo; o gesto do pio dispara quando o contador de pios do
  Audio3 cresce — com sons off não há gesto; a fuga conta
  "🦉 Corujas assustadas" nas estatísticas com migração; ganchos
  estadoCoruja/pousarCoruja; linha 🦉 na ajuda e nas estatísticas do
  menu). Congela na pausa/modo foto, some no menu e no fim de noite/
  corrida, volta na noite nova e na Infinita (mesmo comecarNoite).
  Nenhuma regra mudou — só o bairro ganhou um morador que vive. De
  quebra, o flake P1 do cenário da parede foi corrigido no teste
  (limparCorrentes no início da seção da colisão — o cenário agora
  passa em todas as rodadas; a seção das correntes já rodou e nenhuma
  seção depois dela lê correntes). Teste de fumaça com 1394
  verificações OK (37 novas da coruja) em 5/6 rodadas — a 6ª falhou
  no flake conhecido da corrente na Infinita (~1/30), sem relação com
  o ciclo; o flake da névoa (~1/23) também reapareceu numa rodada
  anterior, também sem relação. GitHub main fbbf501; hospedada com
  harness 51/51 (poleiros derivados da geometria girada dela, alturas
  7,83 · 6,82 · 7,10 · 5,01 · 8,38 · 7,20 · 7,82 · 6,47; malhas
  visíveis em jogo 883 < 900). O que mudou para o jogador: a coruja
  que você ouve agora existe — dá para ver ela pousada no telhado,
  virando a cabeça para olhar você, e assustá-la voando perto (ela
  foge para outro telhado e volta à rotina).
- Próximas oportunidades (do diagnóstico do ciclo): 🌠 Chuva de
  Meteoros (C/G — repete a fórmula dos eventos), 🔦 sonho carregado
  ilumina o caminho (B/H — só vale com brilho de proximidade),
  🌙 Modo Noturno Silencioso (G — toggle de nicho, agora com os sons
  da noite prontos). Atenção: a pinça com 3+ Comedores e com o Alfa
  interceptando ficou só no código (o harness testou com 2) — vale
  exercitar num ciclo futuro; o orçamento de meshes está em 855/900
  no fim do teste dos arquivos (883 visíveis na hospedada) — os
  próximos ciclos visuais precisam contar antes de adicionar.

## Análise de oportunidades — ciclo 2026-12-07 (🔦 Luz do Sonho, B/H)
- Diagnóstico: o backlog estava vazio; a coruja tinha dado corpo ao
  pio e os jardins contam histórias, mas o coração do jogo — o sonho
  que o jogador carrega — continua invisível: a mochila é um número
  no HUD e nada no mundo mostra que você está levando um sonho. O
  jogador voa atrás da seta e do minimapa, dois sinais de interface,
  e o sonho em si não tem presença nenhuma no voo. É o fio aberto da
  ideia Alta do MUSE 2.0 ("sonho que ilumina o caminho"), adiada em
  quatro ciclos com a nota "só vale com brilho de proximidade" — e a
  pesquisa de luz como guia (GameDev Academy, John Romero, vgleaks)
  diz que a luz funciona quando é sutil e constante, não quando grita:
  o brilho mínimo nunca some e o máximo só chega colado na casa.
  Três pontos em categorias diferentes, por prioridade do Isaac:
  (1) B/H — o sonho carregado não se sente (a carga é invisível no
  voo); (2) C/P5 — as noites se parecem (um 4º evento ajudaria, mas
  repete a fórmula dos Eventos); (3) G/P6 — Modo Noturno Silencioso
  (toggle de nicho, pouco percebido).
- Pesquisa: luz como guia e navegação (gamedevacademy.org "How To
  Guide Players Through Games": a luz atrai o olhar sem quebrar a
  imersão — a guia sutil faz o jogador sentir que descobriu sozinho;
  John Romero: "use lighting to guide the player"; vgleaks.com "How
  Open-World Games Guide Players Without Obvious Instructions": uma
  luz quente ao longe parece segura e importante — "a luz é uma mão
  suave no ombro, não uma voz dando ordens"; theseus.fi "Enhancing
  Player Experience Through Lighting Design": a luz dirige a atenção
  e comunica o que importa sem palavras). A lição comum: a luz guia
  quando é um sinal do mundo, não um marcador de interface — e o
  "quente/frio" por proximidade é o jeito mais antigo de dizer "você
  está no caminho certo" sem falar nada.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🔦 Sonho carregado ilumina o caminho (B/H) — ESCOLHIDA: a
     mochila ganha corpo (halo na cor do sonho + poça de luz no chão)
     e a proximidade vira feedback contínuo — longe é um sussurro,
     perto acende. Diversão: média-alta (o voo ganha uma leitura
     nova sem ler nada). Experiência: alta (o jogador sente o sonho
     que carrega e sente quando está chegando — é "quente/frio" sem
     texto). Universo: perfeita (brilho = magia; a luz quente contra
     a noite é a identidade). Novidade: média-alta (nenhum sistema
     faz a mochila brilhar; conecta sonho → luz → navegação).
     Custo: baixo-médio (um sprite + um círculo no chão, reaproveita
     o padrão das poças dos postes). Desempenho: desprezível (sem
     luz nova, 1 mesh). Risco: baixo (não toca regras; congela na
     pausa e no modo foto; some no menu).
  2. 🌠 Chuva de Meteoros (C/G) — fica no backlog: 4º evento
     noturno, repete a fórmula dos 3 que já existem (Baixa no
     MUSE 2.0).
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria dos jogadores (Baixa no
     MUSE 2.0).
  4. 🐾 Pirilampo fareja segredos (D/C) — descartada de novo: o
     mistério dos segredos é "sem ajuda" por desenho; apontar o
     segredo enfraquece o que os Segredos do Bairro construíram.
  5. 👹 Comedor Alfa com reação própria de caça (D/A) — fica no
     backlog: reutiliza o padrão da reação de caça, mas o Alfa
     aparece raramente (1 evento em 3, a partir da Noite 2) — pouca
     visibilidade por ciclo.
- Decisão: a Ideia 1 — maior benefício em experiência + universo por
  custo e risco baixos, B/H (rotação após o ciclo C da coruja; o voo
  não tinha ciclo próprio desde a câmera), ideia de prioridade Alta
  do MUSE 2.0, e ataca o ponto fraco atual (o sonho carregado é
  invisível — o coração do jogo não se sente no voo). A regra de
  ouro foi respeitada: a luz nunca pune nem obriga — é só um brilho
  que cresce quando você está no caminho certo, e a seta e o minimapa
  continuam lá para quem prefere.

## Implementação do ciclo 2026-12-07 — 🔦 Luz do Sonho (B/H)
- FEITO 2026-12-07: LUZ_SONHO em js/sonhos.js (distMax 60, halo op
  0,10→0,55 e 2,2→4,5u, poça 2,0→4,0u e op 0,05→0,22, respiração
  0,06 a 2,2 rad/s, halo +0,2u) e criarTexturaBrilho (gradiente
  radial branco — com o halo dourado da lua, um sonho azul viraria
  verde-musgo) + criarLuzSonho/esconderLuzSonho/alvoLuzSonho/
  corLuzSonho/atualizarLuzSonho em js/jogo.js (o alvo é o mesmo da
  seta-guia; sem casa, a Agência com a cor do 1º sonho da mochila;
  a cor só é aplicada quando muda; ganchos estadoLuzSonho/
  esvaziarMochila; linha 🔦 na ajuda). Congela na pausa/modo foto,
  some no menu e no fim de noite/corrida, volta na noite nova e na
  Infinita. Nenhuma regra mudou — só o voo ganhou presença e
  feedback de proximidade. Teste de fumaça com 1419 verificações OK
  (25 novas da luz) em 5/6 rodadas — a 3ª falhou no flake
  pré-existente da Chuva de Estrelas, sem relação com o ciclo;
  GitHub main b9890b9; hospedada com harness 62/62 em 3 execuções
  (o ramo da Agência foi testado por mecânica real de jogo; a cor
  do tipo Festa lá é #b78bff, não #ff6bd5 — a luz usa a cor do
  marcador de cada versão). O que mudou para o jogador: carregar um
  sonho agora se vê — o entregador brilha na cor do sonho e a luz
  no chão acende quando a casa certa está perto, sem precisar ler
  nada.
- Próximas oportunidades (do diagnóstico do ciclo): Chuva de
  Meteoros (C/G — repete a fórmula dos eventos), Modo Noturno
  Silencioso (G — toggle de nicho, agora com os sons da noite
  prontos), Comedor Alfa com reação própria de caça (D/A — pouca
  visibilidade). Atenção: a paleta dos tipos de sonho diverge entre
  as versões (Festa #ff6bd5 nos arquivos × #b78bff na hospedada) —
  vale um item de unificação futura junto com o id 'juventude' e o
  gatilho 16u vs 20u; e o orçamento de meshes está em 858–863/900
  nos arquivos (884 visíveis na hospedada).

## Ciclo 2026-12-07 — 🔥 Pirilampo fareja segredos (D/C)
- Diagnóstico: os Segredos do Bairro recompensam a exploração, mas
  quase ninguém os encontra sem querer: são 3 estrelas escondidas por
  noite, sem marca no minimapa e sem seta, e o único sinal é o brilho
  que acende a 15u. O explorador não tem nenhuma maneira de aprender
  a procurar — e o Pirilampo, o companheiro que voa com o jogador a
  noite toda, só tinha um trabalho (avisar de Comedor). Dois sistemas
  que podiam conversar não conversavam. Cinco ideias avaliadas:
  1. 🔥 Pirilampo fareja segredos (D/C) — ESCOLHIDA, na forma de
     sentido de proximidade (não de apontador): com um segredo a até
     30u, o Pirilampo fica animado na medida de 1 − dist/30 (halo mais
     forte e rápido, luz 0,55→1,0, asinhas até 1,6x), com sino suave
     uma vez por segredo por noite e mensagem de texto uma só vez por
     sessão, após 5s de noite. Diversão: média-alta (a exploração
     ganha um "quente/frio" legível). Experiência: alta (o explorador
     aprende a procurar sem texto). Universo: ótima (o companheiro
     sente o bairro; dois sistemas conversando). Novidade: alta
     (nenhum sistema usa o Pirilampo como sentido). Custo: baixo
     (modulação do que existe). Desempenho: zero (0 meshes). Risco:
     baixo-médio (a mensagem divide a linha de msg com os outros
     sistemas — resolvido com borda de subida + uma vez por sessão +
     portão de 5s).
  2. 🌠 Chuva de Meteoros (C/G) — fica no backlog: 4º evento noturno,
     repete a fórmula dos 3 que já existem (Baixa no MUSE 2.0).
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria dos jogadores (Baixa no
     MUSE 2.0).
  4. 👹 Comedor Alfa com reação própria de caça (D/A) — fica no
     backlog: reutiliza o padrão da reação de caça, mas o Alfa aparece
     raramente (1 evento em 3, a partir da Noite 2) — pouca
     visibilidade por ciclo.
  5. 🐾 Sinal do farejo dos Comedores (D/G) — fica no backlog: o farejo
     do Comedor em patrulha ganharia um som baixo e um sinal visual
     próprio (hoje só o giro mostra), mas é polimento pequeno demais
     para um ciclo — vale como "de quebra" de um ciclo de IA.
- Decisão: a Ideia 1 — maior benefício em experiência + universo por
  custo e risco baixos, D/C (rotação após o ciclo B/H da Luz do
  Sonho), ideia de prioridade Média do MUSE 2.0 que tinha sido
  descartada duas vezes na forma de apontador. A forma escolhida
  resolve a objeção que matou a ideia antes: o Pirilampo não aponta
  direção e não voa até o segredo, então o mistério continua — o que
  muda é que o jogador agora tem um motivo para desviar da rota e
  procurar. A regra de ouro foi respeitada: nada é imposto (o farejo
  só existe quando o jogador já está explorando perto) e a mensagem
  de texto é tutorial, uma só vez por sessão.

## Implementação do ciclo 2026-12-07 — 🔥 Pirilampo fareja segredos (D/C)
- FEITO 2026-12-07: VAGALUME.farejo em js/sonhos.js (raio 30, haloMax
  0,5, luzMax 1,0, batidaMult 1,6, msgApos 5) e Audio3.farejo/
  farejosSom + farejo em atualizarVagalume (borda de subida, sino uma
  vez por segredo por noite, mensagem uma só vez por sessão após 5s,
  alerta por cima do farejo) + ganchos estadoVagalume (farejo,
  farejoDist, farejoProx, luzInt, haloOp, farejoAvisos, tempoNoite) e
  resets em mostrar/esconderVagalume e esconderSegredos em js/jogo.js
  (linha 🔥 na ajuda do index.html). Nenhuma regra mudou, nenhuma
  malha/luz/textura nova — só o voo ganhou um sentido de proximidade.
  Teste de fumaça com 1448 verificações OK (29 novas do farejo) em
  6/6 rodadas; GitHub main 0a8aa29; hospedada com harness 43/43 em 5
  execuções (adaptação: na hospedada o halo calmo tem base 0,65, não
  0,18 — o pulso do farejo entra misturado pela própria proximidade,
  e em cima do segredo vale a fórmula integral). O que mudou para o
  jogador: o Pirilampo agora reage quando há um segredo por perto —
  brilho mais forte, asas mais rápidas e um sininho — e o jogador
  aprende a procurar sem ler nada.
- Próximas oportunidades (do diagnóstico do ciclo): Chuva de Meteoros
  (C/G — repete a fórmula dos eventos), Modo Noturno Silencioso (G —
  toggle de nicho), Comedor Alfa com reação própria de caça (D/A —
  pouca visibilidade), sinal do farejo dos Comedores (D/G — polimento
  pequeno, vale como "de quebra"). Atenção: a linha única de msg é um
  recurso disputado — qualquer aviso novo precisa da regra deste ciclo
  (borda de subida + uma vez por sessão + portão de tempo), e o
  relógio falso do teste avança em ritmo variável — esperas de tempo
  no teste usam o tempo medido (gancho tempoNoite), nunca um número
  fixo de frames.

## Ciclo 2026-12-07 — 🌠 Chuva de Meteoros (C/G)
- Diagnóstico: as noites têm 3 eventos que mudam o céu e o risco, mas
  nenhum muda a ALTURA do voo: a Chuva de Estrelas se coleta no alto
  (y 20–24), o Alfa e o Nevoeiro acontecem em qualquer altura. O
  jogador passa a noite inteira voando alto atrás de estrelas e sonhos
  — o chão, com as ruas, os postes e os jardins, é só cenário por onde
  se passa. Cinco ideias avaliadas:
  1. 🌠 Chuva de Meteoros (C/G) — ESCOLHIDA: 4º evento noturno, 25s,
     40 rastros laranja no céu e fragmentos que CAEM e ficam no chão
     das ruas (no máximo 5, uma queda a cada 4s), +3 ⭐ cada para
     coletar voando baixo. Diversão: alta (a noite pede para descer —
     um gesto novo no meio da noite, com risco: voar baixo é voar
     perto dos Comedores). Experiência: alta (o jogador VÊ o céu
     riscar e os fragmentos pousarem; o minimapa laranja dá o
     caminho). Universo: ótima (meteoros caem e viram recurso, como
     em 99 Nights in the Forest; a raridade lembra Heartopia).
     Novidade: média-alta (repete a fórmula dos eventos, mas muda o
     eixo da noite: altura, não cor). Custo: médio (pool de rastros,
     fragmentos com teto, minimapa, resumo). Desempenho: baixo (1
     LineSegments + no máximo 10 meshes, só durante o evento).
     Risco: baixo-médio (a coleta no chão cruza com entregas e
     Comedores — o teto de 5 e o raio de 3,5u limitam o caos).
  2. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria dos jogadores (Baixa no
     MUSE 2.0).
  3. 👹 Comedor Alfa com reação própria de caça (D/A) — fica no
     backlog: reutiliza o padrão da reação de caça, mas o Alfa aparece
     raramente (1 evento em 4, a partir da Noite 2) — pouca
     visibilidade por ciclo.
  4. 🐾 Sinal do farejo dos Comedores (D/G) — fica no backlog: o farejo
     do Comedor em patrulha ganharia um som baixo e um sinal visual
     próprio (hoje só o giro mostra), mas é polimento pequeno demais
     para um ciclo — vale como "de quebra" de um ciclo de IA.
  5. P1 — investigar o flake da corrente na Infinita (I) — fica aberto:
     o mecanismo não foi encontrado neste ciclo (não é `usada`
     herdada — as correntes são recriadas a cada onda; a hipótese do
     vento é fraca). A correção dos flakes da névoa entrou como
     "de quebra" com os mecanismos confirmados por reprodução.
- Decisão: a Ideia 1 — maior experiência + universo por custo e risco
  médios, C/G (rotação após o ciclo D/C do Pirilampo), ideia Baixa do
  MUSE 2.0 agora sem concorrente melhor no backlog. O que decide não é
  a novidade em si (a fórmula dos eventos já existe), e sim o que ela
  faz com o voo: pela primeira vez um evento pede para o jogador
  DESCER — e descer é arriscado (Comedores patrulham baixo, as casas
  estão ali). A noite ganha um segundo eixo: alto/baixo, não só
  perto/longe.

## Implementação do ciclo 2026-12-07 — 🌠 Chuva de Meteoros (C/G)
- FEITO 2026-12-07: EVENTOS.tipos com 'meteoros' e EVENTOS.meteoros
  em js/sonhos.js (duracao 25, intervalo 4, recompensa 3, raioColeta
  3.5, maxFragmentos 5, cor '#ff9a3c', streaks 40) e
  criarMeteorosStreaks/nascerTracoMeteoro/atualizarMeteorosStreaks/
  criarMeteoro/nascerMeteoro/esconderMeteoros/coletarMeteoro/
  atualizarMeteoros + Audio3.meteoroQueda/meteoro + ganchos
  estadoEventos (meteoros*) e voarAteMeteoro/forcarMeteoro + ramo
  meteoros em textoEvento/textoEventoInf + meteoros no minimapa + ramo
  meteoros no texto do chip do HUD em atualizarHUD e atualizarEvento
  em js/jogo.js (linha da ajuda no index.html, .popup-pontos.meteoro
  no style.css). Nenhuma regra mudou — o evento recompensa, nunca
  pune. Teste de fumaça com 1478 verificações OK (~25 novas dos
  meteoros) em 12/12 rodadas; GitHub main 221c4a0; hospedada com
  harness 46/46 em 3 execuções (teste-hospedada-meteoros.js; regressões
  da coruja, da colisão 46 PASS, do farejo 42 PASS e da chuva/nevoeiro
  OK; na hospedada o halo do fragmento é sprite — o evento soma só 5
  malhas — e o chip é montado num único lugar, refreshEventoChip). O que
  mudou para o jogador: de vez em quando o céu risca de laranja e os
  fragmentos caem nas ruas — descer para pegar +3 ⭐ cada vira uma
  decisão no meio da noite.
- Próximas oportunidades (do diagnóstico do ciclo): Modo Noturno
  Silencioso (G — toggle de nicho), Comedor Alfa com reação própria de
  caça (D/A — pouca visibilidade), sinal do farejo dos Comedores (D/G
  — polimento pequeno, vale como "de quebra"), investigar o flake da
  corrente na Infinita (I — mecanismo aberto). Atenção: o texto do chip
  do evento é montado em DOIS lugares (atualizarEvento e atualizarHUD)
  — um tipo novo de evento precisa entrar nos dois; e o gancho
  estadoMinimapa enumera os campos explicitamente — um campo novo no
  minimapa precisa entrar lá também.

## Ciclo 2026-12-07 — 🔍 Orçamento de meshes: geometria estática fundida (I/P1)
- Diagnóstico: o jogo cresceu sem ninguém medir o custo — a Noite 4
  chegava a 910–914 malhas no total nos arquivos (e a Infinita a 902)
  e a hospedada passava de 900 em TODAS as noites (978–1020 no total,
  907–938 visíveis). O teste só media o total em estados leves, então
  o teto foi furado em silêncio. A causa é o crescimento com a noite:
  os sistemas da noite somam ~190 malhas entre a Noite 1 e a Noite 4
  (na hospedada, a diferença entre noites é exatamente os Comedores:
  0/14/28/42 malhas). Cinco ideias avaliadas:
  1. 🔍 Fundir geometria estática (I) — ESCOLHIDA: árvores, postes,
     faixas, calçadas e nuvens decorativas fundidas por material.
     Diversão: nula direta — mas FPS é jogabilidade no Redmi Note 8
     Pro: cada malha é 1 draw call, e 130–170 draw calls a menos é a
     diferença entre voar liso e engasgar na Noite 4. Experiência:
     alta e invisível (o jogador não vê a fusão — vê o jogo não
     travando). Universo: neutra (nada muda no mundo). Novidade:
     nenhuma (é engenharia, não conteúdo). Custo: baixo (uma função
     de fusão + 5 pontos de aplicação). Desempenho: alto (o objetivo
     do ciclo). Risco: baixo (só peças estáticas com o mesmo material;
     lâmpadas e poças, que apagam uma a uma, ficam separadas).
  2. 🏠 Fundir as casas por material (I) — fica para um ciclo
     dedicado: maior economia restante (470 malhas nos arquivos, 508
     na hospedada), mas risco alto (janelas com materiais individuais,
     ≥40 filhos por casa no teste, colisores por arquétipo).
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, pouco percebido pela maioria dos jogadores (Baixa no
     MUSE 2.0).
  4. 👹 Comedor Alfa com reação própria de caça (D/A) — fica no
     backlog: reutiliza o padrão da reação de caça, mas o Alfa aparece
     raramente — pouca visibilidade por ciclo.
  5. P1 — investigar o flake da corrente na Infinita (I) — fica
     aberto: reapareceu 1 vez em 6 rodadas de validação deste ciclo
     (a mesma taxa documentada de ~1/30); o mecanismo continua sem
     ser encontrado e não se caça às cegas.
- Decisão: a Ideia 1 — P1 real (o teto furado é o único problema
  grave aberto na auditoria) com custo baixo e risco baixo, I na
  rotação após o ciclo D/G do farejo. O que decide não é a novidade
  (não há nenhuma), e sim que o jogo estava ficando mais pesado a
  cada noite sem ninguém perceber — e que agora o teste mede o censo
  em todas as noites, no mesmo estado, para o teto nunca mais ser
  furado em silêncio.

## Implementação do ciclo 2026-12-07 — 🔍 Orçamento de meshes (I/P1)
- FEITO 2026-12-07: fundirGeometrias em js/jogo.js (concatena
  position/normal/uv + índice com offset, Uint16/Uint32 conforme o
  total de vértices) e fusões em criarCena (faixas 35→1, calçadas
  6→1, nuvens decorativas ~37→9, uma por grupo) e em
  criarPostesEArvores (troncos 26→1, copas 26→1, postes 16→1, com
  remoção da malha antiga em caso de recriação) + gancho estadoMeshes
  (total, visíveis, por-sistema, fundidos) e seção de censo no
  teste-fumaca.js (Noites 1–4 no mesmo estado). Nenhuma regra mudou.
  Teste de fumaça com 1522 verificações OK em 5/6 rodadas (a 6ª
  falhou só no flake conhecido da corrente na Infinita); GitHub main
  6d3a392; hospedada com harness novo (teste-hospedada-malhas.js)
  verde — censo antes/depois por noite, economia exata de 170 malhas,
  regressões (colisão 46, coruja 50, farejo 42, farejo-sinal 20,
  meteoros 46) OK. O que mudou para o jogador: nada no visual e nada
  nas regras — o jogo só ficou mais leve (Noite 4: 781/734 nos
  arquivos, 850/768 na hospedada, total/visíveis) e o teto de 900
  voltou a ter folga.
- Próximas oportunidades (do diagnóstico do ciclo): 🌙 Modo Noturno
  Silencioso (G — toggle de nicho), 👹 Comedor Alfa com reação própria
  de caça (D/A — pouca visibilidade), 🏠 fundir as casas por material
  (I — maior economia restante, ciclo dedicado, risco alto),
  investigar o flake da corrente na Infinita (I — mecanismo aberto).
  Atenção: o boot mostra a intro do jogador novo antes da noite —
  medir "Noite 1" logo após o JOGAR mede a intro, não a noite (592
  vs 729); o censo certo chama novaNoite. E o harness de colisão da
  hospedada lê a cópia exportada antiga — traço pré-existente dele.

## Análise de oportunidades — ciclo 2026-12-07 (🐾 Sinal da pinça dos Comedores, D/G)
- Diagnóstico: o backlog estava vazio; o ponto fraco era um estado da IA
  que existia mas não se lia — a pinça (desde as 02:10) divide os
  Comedores que perseguem em dois papéis (um vai direto, os outros
  cortam o caminho), mas nada distingue um do outro na tela: o jogador
  só percebe o cerco quando o segundo Comedor aparece na frente dele.
  É o mesmo problema que o sinal do farejo resolveu um ciclo antes
  ("se não se lê na tela, é como se não existisse") — e o próprio ciclo
  do farejo deixou registrado que a pinça continuava sem sinal próprio.
  Três pontos em categorias diferentes, por prioridade do Isaac:
  (1) D/P3 — a pinça não se lê (o cerco chega sem aviso); (2) A/P2 —
  reflexos na rua molhada (só nas noites de chuva, custo médio para um
  ganho só visual); (3) I/P1 — o flake da corrente na Infinita (~1/30,
  sem mecanismo reproduzível — observar, não caçar às cegas).
- Pesquisa: telegraphing de IA (datafield.dev cap. 27 — "role
  assignment" engager vs flanker, "show the player what the AI sees",
  "telegraphing turns AI into conversation"; gamecrew.ai — attack-token
  director, inimigos que flanqueiam de forma legível em vez de se
  empilharem; calculator-toolbox.com — "prefer visible intent to hidden
  optimality", "a guard who shouts 'Flanking left!' and then does it
  is more fun than one who silently picks the mathematically best
  cover"). A lição comum: o inimigo que avisa o papel dele antes de
  agir é justo e divertido; o que age em silêncio parece trapaça.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 🐾 Sinal da pinça (D/G) — ESCOLHIDA: "!" laranja acima do
     interceptador, mesmo pulso do "?" do farejo; sem regra, som ou
     mesh nova. Diversão: média-alta (o cerco vira decisão: virar
     quebra a previsão). Experiência: alta (o jogador lê o perigo
     antes de sentir). Universo: perfeita (mesma língua do "?").
     Novidade: média (reaproveita o padrão do sinal). Custo: baixo.
     Desempenho: desprezível (sprite). Risco: baixo (só mostra o
     papel que a pinça já decide).
  2. 👹 Comedor Alfa com reação própria de caça (D/A) — fica no
     backlog: o Alfa aparece raramente (1 evento em 3 a partir da
     Noite 2, 35s) — pouca visibilidade por ciclo.
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de
     nicho, quase redundante com música desligada.
  4. 💧 Reflexos na rua molhada (A) — fica no backlog: só nas noites
     de chuva e o ganho é só visual; a chuva já baixa a rugosidade
     do asfalto.
  5. 🔧 Investigar o flake da corrente na Infinita (I/P1) — fica em
     observação: ~1 em 30 rodadas, mecanismo não reproduzível; só
     vale um ciclo próprio se o mecanismo for encontrado.
- Decisão: a Ideia 1 — maior benefício em experiência por custo e risco
  baixos, D (rotação após o ciclo I do orçamento de meshes), fecha o
  fio aberto pelo ciclo do farejo e aplica a regra de honestidade da IA
  a mais um estado interno que afeta o jogador. De quebra, o ciclo
  exercitou no teste a pinça com 3+ Comedores e com o Alfa
  interceptando, que estava só no código desde o ciclo da IA.

## Implementação do ciclo 2026-12-07 — 🐾 Sinal da pinça dos Comedores (D/G)
- FEITO 2026-12-07: "!" laranja (#ff9a3d) em sprite acima da cabeça do
  interceptador (altura 3,2, escala 1,3, pulso 1 + sin×0,12, opacidade
  0,75 + sin×0,15 — o mesmo pulso do "?"); o perseguidor direto não
  mostra nada. O "!" nunca aparece junto com o "?" (a caçada cancela
  o farejo) e some na hora quando o papel passa ao próximo Comedor
  (o 1º desiste → o 2º vira o direto e o "!" apaga). Sem som novo: o
  rugido já avisa quando a perseguição começa. Congelado pelo Pó, o
  sinal fica como estava (como o "?" e os olhos da caçada). Linha ⚠️
  na ajuda do menu. Teste de fumaça com 1552 verificações OK em 6/6
  rodadas (30 novas do sinal); GitHub main 7f59abd; hospedada com
  harness novo 22/22 (malhas 751 → 751 com o "!" aceso) e regressões
  OK. O que mudou para o jogador: o cerco agora se lê de longe — dá
  para ver qual Comedor está cortando o caminho e virar para quebrar
  a previsão dele. Nada mudou nas regras de entrega, sonho, Pó, Bolha
  ou progressão.
- Próximas oportunidades (do diagnóstico do ciclo): Modo Noturno
  Silencioso (G), Alfa com reação própria de caça (D/A), fundir as
  casas por material (I), investigar o flake da corrente na Infinita
  (I/P1 — mecanismo aberto). O veredito do Isaac jogando no celular
  dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (👹 Investida do Alfa, D/A)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o Comedor Alfa
  sem reação própria de caça — ele é só "um Comedor maior e mais rápido"
  (escala 1,35, vel ×1,2, coroa, +6 ⭐ por escapar sem roubo) e a única
  decisão que ele impõe é "fuja dele", igual à de qualquer Comedor. É o
  fio aberto pelo ciclo do sinal da pinça ("o próximo estado sem sinal
  é a reação de caça do Alfa"): o evento mais raro do jogo (1 em 3 a
  partir da Noite 2, 35s) merecia um momento próprio, com leitura e
  contra-jogo. Três pontos em categorias diferentes, por prioridade do
  Isaac: (1) D/P3 — o Alfa não tem ataque próprio (a perseguição dele
  é só mais rápida); (2) A/P2 — reflexos na rua molhada (só nas noites
  de chuva, custo médio para um ganho só visual); (3) I/P1 — o flake
  da corrente na Infinita (mecanismo agora fechado no ciclo anterior
  pela tolerância — observar se reaparece).
- Pesquisa: Boss Fight Atlas — "Charge: the boss aims, locks its
  direction, and charges forward. It cannot turn after the lock";
  supagamesai — "Fair boss damage is announced... The boss pauses,
  flashes or plays a warning sound". A lição comum: o ataque forte do
  chefe é justo quando anuncia (mira visível + som) e trava a direção
  — o jogador desvia para o lado, não correndo em linha reta.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 👹 Investida do Alfa (D/A) — ESCOLHIDA: mira 0,8s (brilho roxo
     pulsante, olhos inflamados, corpo recuado, rugido grave) →
     investe a 26 u/s em linha reta travada para o ponto previsto →
     recupera 1,2s, recarga de 7s; desvio conta nas estatísticas. Diversão:
     alta (o Alfa vira um duelo de leitura e esquiva). Experiência:
     alta (o ataque se lê de longe e tem contra-jogo claro: desviar
     para o lado). Universo: perfeita (o Alfa é o pesadelo maior — o
     ataque dele também é maior). Novidade: alta (primeiro ataque com
     telegraph e ponto travado do jogo). Custo: médio (máquina de
     estados só no Alfa). Desempenho: desprezível (sprite, sem mesh
     nova). Risco: baixo-médio (só o Alfa; roubo, névoa, Pó e pinça
     preservados).
  2. 🛫 Voo Rasante (B) — fica no backlog: voar baixo e rápido perto
     do chão pagaria bônus — farmável na rua aberta e o risco é fraco
     porque a colisão só desliza.
  3. 💧 Reflexos na rua molhada (A) — fica no backlog: só nas noites
     de chuva 2–3 e o ganho é só visual.
  4. 🌬️ Correntes à deriva (C/B) — fica no backlog: as correntes
     mudariam de lugar durante a noite — risco médio, ganho médio.
  5. 🌙 Modo Noturno Silencioso (G) — fica no backlog: quase
     redundante com o toggle "música desligada" que já existe.
- Decisão: a Ideia 1 — maior benefício em experiência por ciclo, D
  (rotação após o ciclo I da tolerância), fecha o fio aberto pelo
  ciclo do sinal da pinça e dá ao evento mais raro do jogo um momento
  próprio com leitura, som e contra-jogo. De quebra, o ciclo provou
  por reprodução instrumentada que a esquiva é voar para frente (o
  jogador parado no ponto travado sempre é pego) e endureceu o teste
  contra a duração variável da investida.

## Implementação do ciclo 2026-12-07 — 👹 Investida do Alfa (D/A)
- FEITO 2026-12-07: EVENTOS.alfa.investida (mirar 0,8s, vel 26 u/s,
  faixa 10–30u, antecipação 0,35s, recuperar 1,2s, recarga 7s,
  duracaoMax 2,5s, cor '#b678ff', olhos 1,6/4,0, brilho altura 3,2);
  máquina de estados no Alfa (mirar → investir → recuperar →
  nenhuma), só como perseguidor direto, nunca interceptando na pinça;
  roubo na investida encerra sem contar desvio; névoa cancela; Pó
  congela os relógios; aviso da primeira investida uma só vez por
  evento; desvio em save.estatisticas.investidas (com migração), na
  noite, no resumo do fim de noite e da Infinita e na tela de
  estatísticas; sons alfaMirar (82→61 Hz) e alfaInvestida (220/330/
  494 Hz) no padrão dos outros; linha na ajuda do menu. Zero malhas
  novas. Teste de fumaça com 1606 verificações OK em 3/3 rodadas
  (~45 novas da investida); GitHub main 397b203; hospedada com edição
  concluída e confirmada por handoff — node --check OK, harness novo
  teste-hospedada-investida.js com 60/60 verificações em 3/3 rodadas
  e regressões da colisão, corrente-tolerância, coruja, farejo,
  farejo-sinal, pinça-sinal, meteoros e malhas OK. O que
  mudou para o jogador: o Alfa agora avisa antes de atacar e investe
  em linha reta — dá para ver a mira roxa, ouvir o rugido e desviar
  para o lado. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou
  progressão.
- Próximas oportunidades (do diagnóstico do ciclo): Voo Rasante (B),
  Reflexos na rua molhada (A), Correntes à deriva (C/B), Modo Noturno
  Silencioso (G), fundir as casas por material (I). O veredito do
  Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (💧 Reflexos na rua molhada, A)
- Diagnóstico: o backlog estava vazio; o ponto fraco era um estado visual
  que existia pela metade — a chuva molha o asfalto (rugosidade 0,25) e as
  poças de chuva brilham no chão, mas a rua não reflete a luz quente dos
  postes: de cima, voando, a rua molhada parece a rua seca. A auditoria
  listava "sem reflexos reais no asfalto molhado" como ponto fraco
  conhecido desde o início (P2 — e o Isaac quer capricho no visual).
  Três pontos em categorias diferentes, por prioridade do Isaac:
  (1) A/P2 — a rua molhada não reflete a luz (só nas noites de chuva,
  mas a chuva cobre as noites 2, 3 e 4 e a Infinita — quase o jogo
  todo); (2) B/P3 — Voo Rasante (voar baixo e rápido pagaria bônus,
  mas é farmável na rua aberta e o risco é fraco porque a colisão só
  desliza); (3) I/P1 — fundir as casas por material (maior economia
  restante, mas invisível para o jogador e de risco alto — e o teto de
  meshes agora tem folga).
- Pesquisa: reflexos falsos em jogos (thequickstories.com — "o reflexo
  falso é baixar a rugosidade e mentir de onde vem a luz"; o reflexo
  quase nunca é a cena renderizada de novo: é SSR, mapa de ambiente ou
  as duas coisas juntas); andersonmancini.dev — uma rua molhada sem SSR
  (o autor tirou o SSR por custo e instabilidade e ficou com material
  PBR molhado + reflexão planar manual em meia resolução); shanebrumback
  .com — Three.js com ruas molhadas que espelham as lâmpadas (mapa de
  reflexão + rugosidade baixa + poças com ondulação). A lição comum:
  SSR e espelho planar são caros demais para o Redmi Note 8 Pro — o
  falso barato que funciona é um brilho emprestado da luz, desenhado no
  chão. E o jogo já tem o idioma pronto: a poça de luz redonda sob cada
  poste — o reflexo é ela esticada ao longo da rua.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência,
  universo, novidade, custo, desempenho, risco):
  1. 💧 Reflexos na rua molhada (A) — ESCOLHIDA: um risco quente no chão
     sob cada poste, só com chuva, na medida da chuva e do nível do
     poste (some junto com a lâmpada apagada). Diversão: baixa (não muda
     o que se faz). Experiência: alta (a chuva passa a mudar o que se vê
     no chão, não só o céu — e o jogador voa olhando para baixo o tempo
     todo). Universo: perfeita (luz quente = magia; o reflexo é a luz do
     poste chegando ao chão). Novidade: baixa (polimento). Custo: baixo
     (plano com textura que já existe, sem luz nem textura nova).
     Desempenho: desprezível (16 planos aditivos). Risco: baixo (só
     visual; o reflexo lê o nível do poste, que já existe).
  2. 🛫 Voo Rasante (B) — fica no backlog: voar baixo e rápido perto do
     chão pagaria bônus — farmável na rua aberta e o risco é fraco
     porque a colisão só desliza.
  3. 🌬️ Correntes à deriva (C/B) — fica no backlog: as correntes
     mudariam de lugar durante a noite — risco médio, ganho médio (e a
     cavalgada acabou de ganhar o "coyote time": mexer na coluna agora
     é mexer num sistema recém-estabilizado).
  4. 🌙 Modo Noturno Silencioso (G) — fica no backlog: quase redundante
     com o toggle "música desligada" que já existe.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior
     economia restante, mas invisível para o jogador, de risco alto e
     ciclo dedicado; o teto de meshes agora tem folga (797/750).
- Decisão: a Ideia 1 — maior benefício em experiência por custo e risco
  baixos, A (rotação após o ciclo D/A da Investida do Alfa), fecha o
  ponto fraco que a auditoria listava desde o início e faz três sistemas
  conversarem (chuva × poste apagado × visual: o Comedor apaga o poste
  e o reflexo morre junto). De quebra, a validação provou que o teste
  precisa estacionar e congelar os Comedores ao medir a opacidade — a
  patrulha apaga postes no meio da medição, e o jogo está certo.

## Implementação do ciclo 2026-12-07 — 💧 Reflexos na rua molhada (A)
- FEITO 2026-12-07: REFLEXOS (cor '#ffb45c', opacidadeMax 0,30,
  comprimento 12, largura 1,6, altura 0,07, tremor 0,12 a 1,4 rad/s,
  fade 3/s); criarReflexos/atualizarReflexos/esconderReflexos em jogo.js
  (um risco por poste, material próprio, brilho radial reutilizado,
  aditivo; alvo = 0,30 × chuva × nível do poste × (1 + tremor); congela
  na pausa/modo foto; some no menu, no fim de noite e no fim da
  Infinita); gancho estadoReflexos; linha 💧 na ajuda do menu. Teste de
  fumaça com 1620 verificações OK em 6/6 rodadas (~14 novas dos
  reflexos); GitHub main 1091b6c; hospedada com edição concluída e
  confirmada por handoff — node --check OK, harness novo com 34/34
  verificações (12 reflexos, Noite 2 média 0,185, Noite 3 média 0,259 na
  faixa do tremor, Infinita 0,149; poste apagado pelo caminho real some
  e volta ao reacender com +1 ⭐; pausa e modo foto congelam; some sem
  chuva, no fim de noite, no fim da Infinita e no menu; censo N4
  862/780) e regressões da colisão, coruja, farejo, farejo-sinal,
  pinça-sinal, meteoros, malhas, corrente-tolerância e investida OK. O
  que mudou para o jogador: nas noites de chuva a rua molhada reflete a
  luz quente dos postes em riscos alongados — e quando um Comedor apaga
  um poste, o reflexo some junto com a luz. Nada mudou nas regras de
  entrega, sonho, Pó, Bolha ou progressão.
- Próximas oportunidades (do diagnóstico do ciclo): Voo Rasante (B),
  Modo Noturno Silencioso (G), Correntes à deriva (C/B), fundir as
  casas por material (I). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🛫 Voo Rasante, B)
- Diagnóstico: o backlog estava vazio; o ponto fraco era um vazio de maestria — voar bem não pagava nada: não havia motivo para dominar a pilotagem além de entregar, e o jogador experiente não tinha o que dominar (o voo já era gostoso desde o ciclo de voo, mas a habilidade não tinha recompensa). Três pontos em categorias diferentes, por prioridade do Isaac: (1) B/P3 — voar bem não paga nada (o experiente não tem o que dominar); (2) C — Correntes de Sonho estáticas a noite toda (o mundo não muda durante a noite); (3) G — sem modo silencioso (nicho, quase redundante com o toggle 'música desligada' que já existe).
- Pesquisa: Altitude0 (indiedb.com — 'Acrobatic points: the game will reward players that can fly daringly: low flying, knife edge, rolls, loops, dives'); Wing Breakers (exophase.com — medalha por 'Fly under 15 meters for 25 seconds'); Sky Drop (hotarcadeworld.com — abrir o paraquedas mais baixo paga cada vez mais); Peregrine: Apex Stoop (itch.io devlog — mergulhos com a velocidade valendo até 2,5x com aviso claro). Lição comum: o risco tem que se ler (baixo + rápido, com chip) e o prêmio tem que ter teto.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🛫 Voo Rasante (B) — ESCOLHIDA: voar a ≤3,5u e ≥12 u/s paga +1 ⭐ a cada 2s, teto de +10 ⭐ por noite (por corrida na Infinita), quebra com raspão na parede ou roubo. Diversão: alta (dá motivo para dominar a pilotagem — o experiente ganha um jogo dentro do jogo). Experiência: alta (o chip lê o risco: baixo + rápido). Universo: boa (voar rente aos telhados é o entregador mostrando perícia). Novidade: média (acrobacia premiada existe em jogos de voo, mas é nova aqui). Custo: baixo (relógio + chip + popup, sem mesh nova). Desempenho: desprezível (0 meshes). Risco: baixo (só recompensa; não muda entrega, colisão ou inimigos). A objeção antiga ('farmável na rua aberta, risco fraco porque a colisão só desliza') foi respondida no desenho: o teto corta o farm e o raspão/roubo quebra o feito.
  2. 🌬️ Correntes à deriva (C/B) — fica no backlog: as correntes mudariam de lugar durante a noite — risco médio, ganho médio (e a cavalgada acabou de ganhar o 'coyote time': mexer na coluna agora é mexer num sistema recém-estabilizado).
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: quase redundante com o toggle 'música desligada' que já existe.
  4. 🌀 Mergulho premiado (B) — sobrepõe o rasante: pagar por mergulhar rápido é o mesmo jogo de risco (baixo + rápido) com outra leitura — um só dos dois.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes agora tem folga (745/681 na Noite 1).
- Decisão: a Ideia 1 — maior benefício em diversão por custo e risco baixos, B (rotação após o ciclo A dos Reflexos), fecha o vazio de maestria que a análise listava e faz três sistemas conversarem (voo × colisão × roubo: o raspão e o roubo quebram o feito, a Bolha protege sem quebrar). De quebra, a validação expôs e corrigiu um flake pré-existente do teste do vento — o limiar fixo de reciclagem (proj > 20) não aguentava a deriva do traço após o renascimento; a asserção agora aceita o salto de trás para frente.

## Implementação do ciclo 2026-12-07 — 🛫 Voo Rasante (B)
- FEITO 2026-12-07: RASANTE (alturaMax 3,5, alturaSai 4,0, velMin 12, velSai 10,5, dwell 2000ms, recompensa 1, tetoNoite 10); atualizarRasante/pagarRasante/zerarRasante em jogo.js (histerese sem tolerância; +1 ⭐ com popup '+1 ⭐ 🛫' #7fb8ff, assobio 587→880 Hz, explosão azul 0x9fd8ff, vibração 15ms, msg 1x/sessão e msg de teto; quebra no raspão de verdade e no roubo real, Bolha não quebra; chip hud-rasante '🛫 X.Xs'/'🛫 MAX'; reset por noite, teto por corrida na Infinita somando nos pontos); ganchos estadoRasante/definirRasanteGanhos/definirRumo; resumos de fim de noite e da Infinita; estatística rasantes com migração em save.js; chip, linha de estatísticas e linha na ajuda em index.html; .popup-pontos.rasante em style.css. Teste de fumaça com 1672 verificações OK em 20 rodadas no total (~52 novas do rasante: config, save/migração, censo intacto, pagamento, devagar/alto não entram, histerese, saída zerando, raspão, roubo na Noite 2, pausa, teto, resumos, estatísticas, chip no menu, noite nova, Infinita); GitHub main d6e0864; hospedada com edição concluída e confirmada por handoff — node --check OK, harness novo com 71/71 verificações (pagamento, histerese, raspão, roubo, Bolha preservando o relógio, pausa no loop real, teto, Infinita com 8+2 pagamentos, resumos, estatísticas, chip no menu, noite nova; regressões de entrega, colisão, correntes, segredos, loja e modos OK) e regressões OK. O que mudou para o jogador: voar baixo e rápido agora paga — o piloto habilidoso ganha até +10 ⭐ por noite rasanteando rente às ruas, e um raspão ou um roubo corta o feito. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou progressão.
- Próximas oportunidades (do diagnóstico do ciclo): Modo Noturno Silencioso (G), Correntes à deriva (C/B), fundir as casas por material (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🌬️ Correntes à deriva, C/B)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o céu estático — as 3 Correntes de Sonho nasciam num ponto e ficavam paradas a noite toda: o jogador decorava onde estavam e o céu não mudava de noite para noite, nem durante a noite. Três pontos em categorias diferentes, por prioridade do Isaac: (1) C — correntes fixas (o céu não muda; cavalgar é ficar parado dentro de um tubo); (2) C/H — entregas independentes, sem encadeamento nem decisão de rota além do pedido especial; (3) D/H — o bairro não reage à caçada (só o Comedor mostra o perigo; as janelas continuam acesas com um Comedor caçando ao lado).
- Pesquisa: Windmancer (itch.io — "See the air — gold where air rises": o jogador aprende a LER o ar em vez de decorar o mapa; cada terra ensina uma ideia real do voo); gamecrew.ai (térmicas e updrafts dão estrutura invisível à paisagem; o jogador lê o céu); Project Feathers / Sorceress (sorceress.games — "Thermals gave the landscape invisible structure": circular dentro da térmica troca paciência por altitude). Lição comum: o ar que se move ensina o jogador a ler o céu — o recurso não pode ser um ponto fixo decorado.
- Seis ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🌬️ Correntes à deriva (C/B) — ESCOLHIDA: cada corrente vaga devagar ao redor da âncora (órbita de até 4u, volta em ~50s, ~0,5 u/s), com a órbita validada no nascimento e a melhor âncora escolhida entre 40 sorteios. Diversão: alta (cavalgar vira pilotagem ativa — acompanhar o tubo — e o céu muda a cada noite). Experiência: alta (o tubo dourado se move no céu e o pontinho dourado do minimapa se move junto). Universo: alta (o ar se move — natural no mundo). Novidade: média-alta (térmicas que vagam são novas aqui). Custo: médio (deriva + validação de órbita + teste). Desempenho: desprezível (0 meshes, 0 luzes). Risco: médio (mexe na posição da coluna; mitigado pela validação exata da órbita e pelo coyote time, que já absorve saídas breves).
  2. 🔗 Entregas em cadeia (C/H) — fica no backlog: entregar um pedido especial revelaria um pedido encadeado no vizinho (+4 ⭐) — decisão de rota e narrativa emergente, mas custo alto e risco médio-alto (toca o coração dos pedidos).
  3. 🪟 Janelas que escurecem com o perigo (D/H) — fica no backlog: as janelas acesas de uma casa apagariam com um Comedor caçando por perto e voltariam depois — a luz do bairro leria a caçada; custo baixo-médio, risco baixo, mas ganho de diversão menor que a deriva.
  4. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle 'música desligada' que já existe.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4).
  6. 🌬️ Vento que vira durante a noite (C/B) — fica no backlog: o vento da Noite 4 mudaria de direção no meio da noite; mexe no voo sem o veredito do Isaac sobre a pilotagem — arriscado sem ele.
- Decisão: a Ideia 1 — maior benefício por custo e risco, categoria C (rotação após os ciclos B do rasante e A dos reflexos), faz o céu mudar de verdade e três sistemas conversarem (correntes × minimapa × nascimento dos alvos, que agora medem a distância à órbita, não à posição de agora).

## Implementação do ciclo 2026-12-07 — 🌬️ Correntes à deriva (C/B)
- FEITO 2026-12-07: CORRENTES.deriva (raioMax 4, periodo 50); distanciaDaCorrente (distância à órbita) e orbitaLivre (validação exata pela âncora com as folgas somadas do raio — desigualdade triangular) em jogo.js; nascerCorrente escolhe a melhor âncora entre 40 sorteios (maior órbita; para no raio máximo); atualizarCorrentes integra o ângulo (derivaAng += dt·2π/periodo) e move o grupo; nascimento de fragmentos, segredos, nuvens e o escore dos anéis medem a distância à órbita; estadoCorrentes expõe derivaRaio/centro/periodo; ganchos forcarDeriva e forcarCorrente sem deriva (corrente forçada fica parada); correntesPos no minimapa; linha na ajuda do menu. Teste de fumaça com 1686 verificações OK em 10/10 rodadas (~14 novas da deriva: config, raios 4/4/4 com a melhor âncora, fórmula da órbita, deriva natural, minimapa acompanhando, pausa congelando e retomar, âncoras e limites do céu). GitHub main e018dec. Hospedada: edição concluída e confirmada — node --check OK, harness novo teste-hospedada-corrente-deriva.js com 39/39 verificações em 3/3 execuções (config, raios, fórmula da órbita, deriva natural, minimapa, pausa, noite nova, corrente forçada, cavalgada +2 ⭐, censo) e regressões da colisão, corrente-tolerância, coruja, farejo, farejo-sinal, pinça-sinal, meteoros, malhas, investida e reflexos OK; censo de meshes idêntico ao anterior (N4 862/780, 0 malhas novas); divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O builder entregou o harness escrito mas não executado (e sem regressões) — o ciclo principal rodou tudo depois; a divergência aparente sobre a linha de ajuda era uma inspeção de 03:20Z, anterior à edição — o export atual traz o texto novo.
- De quebra, a validação expôs e corrigiu dois problemas do teste (não do jogo): (1) o cenário de histerese do rasante teleportava o jogador para 3,8u, e a flutuação idle (que integra o seno, com excursão de até +0,32u conforme a fase) o levava acima dos 4,0u de saída — a deriva deste ciclo só mudou a fase do bob ao somar ~212 frames antes da seção; o cenário agora usa 3,6u, com margem para a excursão máxima do bob; (2) a validação da órbita por 8 amostras deixava a coluna roçar a quina de uma casa entre amostras (o teste da colisão pegou 1 vez em 8 rodadas) — agora a validação é exata, pela âncora com as folgas somadas.
- Próximas oportunidades (do diagnóstico do ciclo): Entregas em cadeia (C/H), Janelas que escurecem com o perigo (D/H), Modo Noturno Silencioso (G), fundir as casas por material (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🪟 Janelas que escurecem com o perigo, D/H)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o bairro não reagir à caçada — só o Comedor mostra o perigo (olhos inflamados, rugido, música de tensão, aviso do Pirilampo) e as janelas continuam acesas com um Comedor caçando ao lado da casa, no momento de maior tensão do jogo. Três pontos em categorias diferentes, por prioridade do Isaac: (1) D/H — o bairro não lê a caçada (a luz quente, o coração da identidade "Noite Acolhedora", continua igual durante a perseguição); (2) C/H — entregas sem encadeamento (cada pedido é independente; não há decisão de rota além do pedido especial); (3) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe).
- Pesquisa: telegraphing (gamedesign.guide — telegraphing é o sinal deliberado antes da mudança de estado, por cor, brilho, pose ou som; appscale.blog — "a change in the environment such as shaking or cracking" é um canal de telegraph, e os telegraphs mais fortes combinam 2+ canais, para quem perde um canal ainda receber o aviso pelo outro; a meta não é facilitar, é deixar o perigo legível para o jogador culpar a si mesmo, não o jogo, quando é pego); luz e sombra como mecânica (newscans.com — a escuridão cria tensão sem combate, porque tira informação; a luz pode acabar e virar recurso; "Light Can Change Enemy Behavior" — a luz apagada é o sinal legível do que o inimigo fez). Lição comum: o ambiente é o canal de telegraph que falta à caçada — a música avisa o ouvido e o Pirilampo aponta, mas nada no cenário muda quando o perigo chega; e a janela apagada é o idioma que o jogo já fala (os postes apagam, os reflexos somem junto).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🪟 Janelas que escurecem com o perigo (D/H) — ESCOLHIDA: quando um Comedor caça, as janelas acesas das casas perto dele escurecem (fator 0,25, fade de ~0,5s) e voltam quando a caçada passa; a casa do pedido atual e a do morador acenando ficam acesas (a janela de entrega tem que continuar legível) e a Agência nunca escurece. Diversão: média-alta (a caçada ganha leitura no mapa — a onda de escuridão mostra onde está o perigo, até fora da câmera). Experiência: alta (o bairro prende a respiração junto com o jogador e volta a acender na fuga — o alívio se vê). Universo: perfeita (luz quente = segurança, escuridão = pesadelo; os moradores se escondem quando os Comedores caçam — é a ficção do jogo). Novidade: alta (nenhum sistema faz o bairro reagir ao estado da IA; é o terceiro sistema a ler a caçada, depois da música e do Pirilampo, e o primeiro no ambiente). Custo: médio (materiais de janela por casa + fade no loop + teste). Desempenho: desprezível (0 meshes, 0 luzes, só lerp de emissiva em 16 materiais). Risco: médio-baixo (não toca o laço base; o risco é apagar a janela de entrega por engano — mitigado pela isenção do pedido atual e do morador acenando — e brigar com o brilho do morador — que é um sprite separado, não o material da janela).
  2. 🔗 Entregas em cadeia (C/H) — fica no backlog: entregar um pedido revelaria um pedido encadeado no vizinho (+4 ⭐) — decisão de rota e narrativa emergente, mas custo alto e risco médio-alto (toca o coração dos pedidos, e o combo já premia a sequência sem roubo — a cadeia sobreporia o combo em vez de somar).
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe (com a música off, a noite já é só grilos, vento, coruja e efeitos).
  4. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  5. ⚡ Trovão distante nas noites de chuva (G/A) — fica no backlog: relâmpago suave no céu + trovão grave nas noites 2–3 dariam drama à chuva, mas só existem nessas noites e são um momento, não um sistema — e o clarão pede cuidado com fotossensibilidade (nada de strobe). Vale um ciclo próprio de atmosfera, depois que a caçada tiver leitura no ambiente.
- Decisão: a Ideia 1 — maior benefício em experiência + universo por custo e risco baixos, categoria D/H (rotação após o ciclo C/B das correntes; a IA não tinha ciclo próprio desde o sinal da pinça), fecha o ponto fraco que o ciclo das correntes deixou listado ("o bairro não reage à caçada") e faz três sistemas conversarem (IA × iluminação × atmosfera: a caçada se lê no ouvido, no Pirilampo e agora nas janelas). Regra de ouro respeitada: as janelas escurecem, nunca apagam de vez (um fio de luz, nunca preto — a escuridão é azul, nunca preta) e a janela de entrega continua acesa — o perigo se lê sem tirar informação do jogador.

## Implementação do ciclo 2026-12-07 — 🪟 Janelas que escurecem com o perigo (D/H)
- FEITO 2026-12-07: JANELAS_PERIGO (raio 14, fator 0,25, fade 3); materiais de janela acesa (1,1) e morna (0,45) clonados por casa em criarCasas (a apagada continua partilhada); atualizarJanelasPerigo/resetarJanelasPerigo em jogo.js (fade com snap, isenções da casa do pedido atual e do morador acenando, Agência nunca escurece; chamada no loop após atualizarPostes; resets em comecarNoite/voltarMenu/fimDaNoite/fimDaNoiteInfinito); gancho estadoJanelasPerigo; linha 🪟 na ajuda do menu. Teste de fumaça com 1706 verificações OK em 6/6 rodadas (20 novas das janelas: config, baseline, escurecimento a 0,25, acesa/morna seguindo o nível, casa longe acesa, reacendimento no meio do fade, pausa congelando, casa do pedido isenta, casa do morador acenando isenta, menu, meshes); GitHub main 13eb41c; hospedada com edição concluída e confirmada — node --check OK no export, harness novo teste-hospedada-janelas-perigo.js com 24/24 verificações em 3/3 execuções (config, baseline, escurecimento a 0,28, casa longe acesa, reacendimento, pausa, isenções, menu, censo 834 → 834, 0 malhas novas) e regressões da colisão (1 flake numa execução — o harness lê o export antigo, traço pré-existente; OK em 3/3 re-execuções), coruja, farejo, farejo-sinal, pinça-sinal, meteoros, malhas, investida, reflexos, corrente-tolerância e corrente-deriva OK; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: durante a caçada, as janelas das casas perto do Comedor escurecem e o bairro prende a respiração — o perigo se lê no cenário, até fora da câmera — e quando o jogador escapa, as janelas voltam a acender. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou progressão.
- De quebra, a validação corrigiu o harness novo (não o jogo): o check de reacendimento completo esperava 60 frames com dt=1/60, mas o fade com snap (< 0,01) precisa de ~80 frames nesse passo — agora usa 90. E confirmou a lição do ciclo das correntes: o builder entregou o harness escrito mas não executado — o ciclo principal rodou tudo depois.
- Próximas oportunidades (do diagnóstico do ciclo): Entregas em cadeia (C/H), Modo Noturno Silencioso (G), Trovão distante nas noites de chuva (G/A), fundir as casas por material (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🔗 Entregas em cadeia, C/H)
- Diagnóstico: o backlog estava vazio; o ponto fraco era a falta de encadeamento entre as entregas — cada pedido é independente e a noite se joga seguindo a seta do início ao fim: o pedido especial diz "desvie para cá", mas nada nasce DA entrega — o bairro não reage quando um sonho chega. Três pontos em categorias diferentes, por prioridade do Isaac: (1) C/H — entregas sem encadeamento (não há decisão de rota no meio da noite além do pedido especial; o jogador não escolhe entre dois destinos); (2) A — o momento da entrega é plano no jogador (o morador acena, o popup sobe, o som sobe com o combo — mas o entregador não reage: os braços não se movem, sem gesto de alegria; ponto fraco listado na DIRECAO-ARTISTICA.md); (3) G/A — as noites de chuva não têm drama (a chuva é só visual + som contínuo; falta o momento atmosférico do trovão distante).
- Pesquisa: quest chains (strayspark.studio — "Consequence Chain Quests": cada conclusão afeta a próxima e o jogador sente que a decisão ecoa; limitar a cadeia a 3–5 elos e planejar de trás para frente; skillmd.com — cada objetivo precisa apresentar uma escolha significativa, não só "vá aqui, pegue aquilo"; slyflourish.com — os caminhos precisam oferecer escolhas reais, senão o jogador só segue passos predeterminados); juice na entrega (psu.com — "a win that nobody announces barely feels like a win at all"; gamedevacademy.org — celebrar o sucesso do jogador com partículas, som e animação; cirrusoul.com — escalar o efeito com a importância do momento); trovão distante (bgm.cotorano.com — chuva e vento como loops, trovão como one-shots aleatórios a cada 15–60s, o clarão antes do som com atraso de 1 a poucos segundos; mymoods-app.com — o trovão distante é grave e raro, nunca um susto). Lição comum: a cadeia precisa criar uma DECISÃO (desviar agora ou seguir a rota — e gastar um sonho que outra casa quer é o preço legível da decisão), não só um próximo passo.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🔗 Entregas em cadeia (C/H) — ESCOLHIDA: ao entregar um pedido especial, a casa vizinha mais próxima sem pedido pendente também quer um sonho — o mesmo tipo que o jogador ainda carrega na mochila (ou um tipo novo, se a mochila estiver vazia) — valendo +4 ⭐ fixos além do ganho normal; marcador verde-menta com 🔗, anel no minimapa, som de sino. A cadeia é bônus opcional: não conta nos pedidos da noite nem no fim dela, nunca encadeia a cadeia, expira ao amanhecer e nunca rouba o tipo dourado nem o relâmpago. Diversão: alta (decisão de rota real com preço visível — gastar um sonho que outra casa quer). Experiência: alta (o bairro reage à entrega: o vizinho "ouviu o sino" e pede também; narrativa emergente sem texto). Universo: alta (fofoca de bairro, moradores que se contam — o universo acolhedor). Novidade: alta (nenhum sistema encadeia pedidos hoje). Custo: alto (toca o coração dos pedidos, marcador, minimapa, HUD, resumos, estatísticas, testes). Desempenho: desprezível (reusa marcador/placa/orbe — 0 meshes novas). Risco: médio-alto (toca o coração dos pedidos; mitigado por nunca contar em pedidosRestantes/entregasFeitas, nunca encadear a cadeia e nunca tocar no dourado/relâmpago).
  2. 🎉 Gesto de alegria na entrega (A) — fica no backlog: o entregador levantaria os braços e daria um pulinho ao entregar (juice no momento mais frequente do jogo). Custo baixo, risco baixo, universo alta — mas o payoff da entrega já tem popup, som que sobe com o combo e o morador acenando; o gesto soma pouco e o ciclo precisa de uma melhoria significativa, não só juice. A objeção do ciclo ("o rosto não tem outras expressões, os braços não reagem") continua válida e o gesto é o próximo passo de personagens.
  3. ⚡ Trovão distante nas noites de chuva (G/A) — fica no backlog: clarão suave no céu + trovão grave com atraso de 1–3s nas noites 2–3, em intervalos irregulares de 20–50s. Momento atmosférico, não sistema; só existe nas noites de chuva e pede cuidado com fotossensibilidade (clarão lento e suave, nunca strobe). Custo baixo-médio, risco médio.
  4. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (862/780 na hospedada na Noite 4).
- Decisão: a Ideia 1 — maior benefício em diversão + experiência + universo, categoria C/H (rotação após o ciclo D/H das janelas), fecha o ponto fraco que a análise de game design listava desde o início (o elo mais fraco era "o bairro como cenário sem decisões no meio da noite" — os pedidos especiais deram a primeira decisão, a cadeia dá a segunda, que nasce da primeira) e faz três sistemas conversarem (pedidos × mochila × rota: a cadeia usa o sonho que o jogador carrega e cobra a escolha de onde gastá-lo). A objeção antiga ("a cadeia sobreporia o combo") foi respondida no desenho: o combo premia a SEQUÊNCIA sem roubo e a cadeia cria a ESCOLHA espacial — elas se compõem (a entrega em cadeia também alimenta o combo), não se sobrepõem.

## Implementação do ciclo 2026-12-07 — 🔗 Entregas em cadeia (C/H)
- FEITO 2026-12-07: CADEIA (bonus 4, cor #8affd1) em sonhos.js; `cadeias: 0` no save padrão e na migração em save.js; em jogo.js — estado (cadeiasNoite, cadeiasBonusNoite, cadeiaSom), Audio3.cadeia() (1046,5→1318,5 Hz, sine) com getter, criarMarcador com cor/placa/luz da cadeia, limparCadeias() chamada em voltarMenu/fimDaNoite/fimDaNoiteInfinito, ramo da cadeia em tentarEntregar (contadores, vooMagico verde-menta, explosão, bônus +4, popup `.popup-pontos.cadeia`, anúncio na mensagem), tentarCadeia() (vizinho mais próximo em XZ, exclui origem/cadeias/pedidos pendentes, aceita casa já entregue, tipo da mochila ou novo, nunca dourado nem relâmpago), ganchos estadoCadeias/entregarCadeia, entregarPrimeira pulando a cadeia; index.html com a linha 🔗 na ajuda e estat-cadeias; style.css com .popup-pontos.cadeia. Teste de fumaça com 1755 verificações OK em 6/6 rodadas (~49 novas da cadeia: config, migração, criação no vizinho, exclusão do dourado/relâmpago, sons desligados, entrega com +4 exatos, pulo do entregarPrimeira, Noite 4 sem vizinho, especial que fecha a noite, resumo, Infinita, HTML/CSS); GitHub main a823bd6; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-cadeia.js com 47/47 verificações em 15/15 rodadas (config, criação, ganho exato pela fórmula da hospedada, contador de entregas parado, pulo, sons, Noite 4, resumo, Infinita, 0 malhas novas) e regressões OK; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: entregar um pedido especial agora faz o vizinho pedir um sonho também — uma decisão de rota que nasce da entrega, com +4 ⭐, marcador verde-menta e sino. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou progressão: a cadeia é bônus opcional e a noite nunca depende dela.
- De quebra, a validação achou 2 divergências pequenas no jogo hospedado (não nos arquivos) e o builder corrigiu: estadoCadeias().restantes devolvia os pedidos que faltam na noite em vez das cadeias pendentes, e o sino da cadeia só contava com AudioContext criado — agora conta a tentativa com sons ligados, seguindo o padrão do raspoesSom. E corrigiu o harness novo (não o jogo) em três pontos: a hospedada embaralha as casas com pedido a cada noite (a prova de casa sem pedido conta as casas com sonho, 3→4, em vez do índice da casa), a placa mostra o NOME do sonho (Jovem) e não o id (juventude), e o HUD de entregas ganha o sufixo de combo (" · 🔥 x2") — o check compara só o "N/M". A contagem de meshes precisa ser medida dentro de uma noite, com os transitórios expirados: medir no menu e no fim de muitas noites soma bursts, morador e popup ainda vivos (+56) e culpa a cadeia à toa — isolada, a cadeia soma 0 meshes (820 → 820).
- Próximas oportunidades (do diagnóstico do ciclo): 🎉 Gesto de alegria na entrega (A), ⚡ Trovão distante nas noites de chuva (G/A), 🌙 Modo Noturno Silencioso (G), 🏠 fundir as casas por material (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🎉 Gesto de alegria na entrega, A)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o momento da entrega ser plano NO jogador — o morador acena, o popup sobe, o som sobe com o combo e o corpo gira, mas o próprio entregador não reage: os braços não se movem, o corpo não pula, o rosto não muda. O payoff da entrega tem três canais externos (número, som, morador) e zero canais no personagem que o jogador controla — e é o personagem que a câmera mostra o tempo todo. Três pontos em categorias diferentes, por prioridade do Isaac: (1) A — o entregador não reage ao entregar (ponto fraco listado na DIRECAO-ARTISTICA.md desde o início; o gesto é o próximo passo de personagens); (2) G/A — as noites de chuva não têm drama (a chuva é só visual + som contínuo; falta o momento atmosférico do trovão distante); (3) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe).
- Pesquisa: juice/game feel (cirrusoul.com — o juice confirma, comunica e recompensa o que o jogador fez, e tem três trabalhos: confirmar que a entrada contou, comunicar o que aconteceu e recompensar o sucesso; "scale effects with importance" — uma moeda pequena ganha um pop pequeno, um chefe derrotado ganha o show inteiro; gamedevacademy.org — celebrar o sucesso do jogador com partículas, som e animação, e tocar a emoção dele; getflikk.com — a reação certa para o momento certo: um número que surge, coisas que voam, explosões de partículas; charmotion.app — uma celebração por evento (feliz quando ganha o emblema), com volta ao idle ao fim e teste de eventos seguidos e de interrupção no meio do clipe). Lição comum: a entrega é o momento mais frequente do jogo (3–8 vezes por noite, toda noite) e é o payoff do loop principal — o gesto do personagem é o canal de feedback que falta, e ele precisa escalar com a importância (a entrega dourada não pode comemorar igual à normal).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🎉 Gesto de alegria na entrega (A) — ESCOLHIDA: a cada entrega o Jovem levanta os braços em "V", dá um pulinho e estica (squash & stretch), com faíscas douradas ao redor dele — 0,9s na entrega normal, 1,3s nas especiais (dourado, relâmpago, especial, cadeia ou combo x3+), com os braços subindo mais no grande. Diversão: alta (o payoff do loop principal ganha corpo — o jogador VÊ o entregador feliz, não só lê um número). Experiência: alta (o momento mais frequente do jogo deixa de ser plano no personagem; a festa escala com a importância). Universo: alta (o Jovem é um entregador alegre de sonhos — comemorar combina com ele; o gesto é "yay", não é pose de combate). Novidade: média (juice clássico, mas inédito neste jogo — nenhum sistema faz o jogador reagir). Custo: baixo-médio (pivôs nos ombros, relógio de dt, gatilho na entrega, teste). Desempenho: desprezível (0 meshes novas — os pivôs são grupos; as faíscas usam o pool que já existe). Risco: baixo (só visual; o risco é a mão ficar flutuando ao girar só o braço — mitigado pelos pivôs — e a lanterna ficar para trás — mitigado por ela morar no pivô direito).
  2. ⚡ Trovão distante nas noites de chuva (G/A) — fica no backlog: clarão suave no céu + trovão grave com atraso de 1–3s nas noites 2–3, em intervalos irregulares de 20–50s. Momento atmosférico, não sistema; só existe nas noites de chuva e pede cuidado com fotossensibilidade (clarão lento e suave, nunca strobe). Custo baixo-médio, risco médio.
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe.
  4. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  5. 🧚 Pirilampo comemora junto (A/D) — fica no backlog: o companheiro daria uma volta rápida ao redor do jogador a cada entrega; é a mesma ideia do gesto aplicada ao companheiro — soma pouco por cima do gesto e compete com o alerta de perigo dele (que é o trabalho dele). Vale depois, se o gesto pedir companhia.
- Decisão: a Ideia 1 — maior benefício em diversão + experiência por custo e risco baixos, categoria A (rotação após o ciclo C/H das cadeias; o visual não tinha ciclo próprio desde os reflexos), fecha o ponto fraco que a direção artística listava ("os braços não reagem") e responde à objeção do ciclo da cadeia ("o gesto soma pouco"): o popup, o som e o morador são canais externos — o gesto é o ÚNICO canal no personagem que o jogador controla, e é ele que a câmera mostra. A regra de ouro do juice vale aqui: a reação cresce com a importância do momento (nível 2 nas especiais), e o gesto volta ao idle sozinho, sem travar o voo.

## Implementação do ciclo 2026-12-07 — 🎉 Gesto de alegria na entrega (A)
- FEITO 2026-12-07: PERSONAGENS.gesto (duracao 0,9, duracaoGrande 1,3, bracoZ 1,15, pulso 0,3, esticar 0,06) em sonhos.js; em jogo.js — bracosJogador/modeloJogador + iniciarGesto/atualizarGesto/resetarGesto (amplitude em seno: 0 no começo e no fim, auge no meio; o relógio é de dt e congela na pausa/modo foto; retrigger recomeça o relógio; resets em comecarNoite/voltarMenu/fimDaNoite/fimDaNoiteInfinito), gatilho em tentarEntregar após o combo (nível 2 no dourado, relâmpago, especial, cadeia ou combo x3+), chamada no loop junto ao giro da entrega, braços em pivôs nos ombros e lanterna+luz dentro do pivô direito (mesma posição mundial de repouso), ganchos estadoPersonagens/forcarGesto; index.html com a linha 🎉 na ajuda. Teste de fumaça com 1783 verificações OK em 12/12 rodadas (28 novas do gesto: config, 2 pivôs, repouso, lanterna no pivô com repouso 0,95/0,12, entrega disparando o gesto, auge — braço 1,15 rad, pulinho 0,30u, esticar 1,06 — fim sozinho e volta ao repouso, nível 2 com braço 1,44 rad, pausa congelando, retrigger, noite nova zerando, entrega dourada disparando o nível 2); GitHub main bd07f3c; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-gesto.js com 31/31 verificações em 3/3 execuções (picos 1,15/1,34 rad amostrados, pulinho 0,36u, esticar 1,056, pausa pelo loop real, retrigger, noite nova, especial real disparando o nível 2, censo 820 → 820) e regressões da colisão, coruja, farejo, farejo-sinal, pinça-sinal, meteoros, malhas, investida, reflexos, corrente-tolerância, corrente-deriva, cadeia e janelas-perigo OK; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: a cada entrega o Jovem comemora de verdade — braços para cima, pulinho e faíscas douradas — e nas entregas especiais a festa é maior. Nada mudou nas regras de entrega, sonho, Pó, Bolha ou progressão: o gesto é só visual.
- De quebra, a validação corrigiu o teste (não o jogo) em dois pontos: a 1ª casa da noite pode ser o pedido especial, o dourado ou o relâmpago — o check do nível 1 não pode assumir que a primeira entrega é normal (agora verifica que o nível casa com a duração e mede os níveis 1 e 2 com forcarGesto) — e expôs um flake raro pré-existente do segredo na Infinita (1 em ~23 rodadas, "segredo na Infinita soma +5 nos pontos (pontos 0 -> 0)"): o cenário do segredo roda antes da seção do gesto e nada do gesto toca em segredos, Comedores ou coleta; a reprodução isolada em 200 rodadas passou 200/200, então o flake depende do estado acumulado do teste completo (hipótese: roubo ou empurrão de colisor no teletransporte do cenário) — registrado na AUDITORIA.md como flake conhecido, sem relação com o ciclo.
- Próximas oportunidades (do diagnóstico do ciclo): ⚡ Trovão distante nas noites de chuva (G/A), 🌙 Modo Noturno Silencioso (G), 🏠 fundir as casas por material (I), 🧚 Pirilampo comemora junto (A/D). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (⚡ Trovão distante nas noites de chuva, G/A)
- Diagnóstico: o backlog estava vazio; o ponto fraco era a chuva ser só visual + som contínuo — as noites 2, 3 e 4 (e a Infinita) têm chuva, reflexos no asfalto e grilos mais baixos, mas o céu não muda nunca: falta o momento da tempestade, o instante em que a noite inteira prende a respiração. Três pontos em categorias diferentes, por prioridade do Isaac: (1) G/A — as noites de chuva não têm drama (a chuva é só visual + som contínuo; o clarão + estrondo dariam o momento atmosférico que falta); (2) A — o entregador não reage quando perde o sonho (o gesto da entrega cobre o sucesso; o roubo, o momento ruim mais frequente, não tem reação nenhuma — é o próximo estado sem reação); (3) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe).
- Pesquisa: trovão distante (bgm.cotorano.com "Weather Ambience in Games" — chuva e vento como loops, trovão como one-shots aleatórios a cada 15–60s, o clarão antes do som com atraso de 1 a poucos segundos porque a luz viaja mais rápido que o som; nunca o mesmo som duas vezes seguidas; Night City Thunderstorms — a tempestade é 30% das chuvas, intervalos irregulares, nunca metrônomo; mymoods-app.com — o trovão distante é grave e raro, nunca um susto) e game feel (cirrusoul.com, gamedevacademy.org, getflikk.com, charmotion.app — o juice confirma, comunica e recompensa o que o jogador fez; uma celebração por evento, com volta ao idle ao fim). Lição comum: o trovão é um momento, não um sistema — ele precisa de DOIS canais (luz + som) chegando na ordem certa, com intervalo irregular, para o jogador sentir que a tempestade vive; e o clarão pede cuidado com fotossensibilidade (lento, suave, nunca strobe).
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. ⚡ Trovão distante nas noites de chuva (G/A) — ESCOLHIDA: nas noites de chuva, a cada 25–60s um relâmpago distante ilumina o horizonte (dois pulsos lentos em 0,9s, mais no horizonte que no topo) e 1–3s depois um trovão grave rola por baixo da chuva. Diversão: média (atmosfera, não gameplay — mas o momento quebra a monotonia da noite de chuva). Experiência: alta (a noite de chuva ganha um instante memorável que o jogador espera sem saber quando vem; o céu deixa de ser estático). Universo: alta (tempestade distante combina com a Noite Acolhedora — longe, suave, sem susto; a luz quente contra o azul profundo continua valendo). Novidade: média-alta (nenhum sistema usa luz + som juntos para contar uma coisa só). Custo: médio (som sintetizado novo, clarão no domo, relógio com dois tempos, teste). Desempenho: desprezível (0 meshes, 0 luzes — só modula o céu que já existe). Risco: médio (fotossensibilidade — mitigado pelo clarão suave em rampa, sem corte seco, e pelo evento ser raro; e o risco de o som nunca disparar se o relógio dele viver dentro do ramo do clarão — mitigado por relógios separados).
  2. 😔 Reação do Jovem ao roubo (A) — fica no backlog: o entregador murcharia ao perder o sonho (braços caem, cabeça baixa, squash) — o espelho do gesto da entrega, com os mesmos pivôs. Custo baixo, risco baixo, universo alta — mas é a mesma categoria A do ciclo anterior em sequência, e a novidade é baixa (é o gesto ao contrário); o trovão abre uma categoria nova (G) e um momento novo (a tempestade). É o próximo passo de personagens.
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe.
  4. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  5. 🎉 Comemoração da vitória da noite (A) — fica no backlog: o Jovem comemoraria no fim da noite; momento raro (1x por noite) e sobrepõe o gesto da entrega.
- Decisão: a Ideia 1 — maior experiência + universo por custo e risco controlados, categoria G (rotação após o ciclo A do gesto — o áudio/imersão não tinha ciclo próprio desde os Sons da noite), fecha o ponto fraco que a análise listava ("a chuva é só visual") e é o primeiro momento do jogo que usa LUZ e SOM juntos para contar uma coisa só — com a física certa (o clarão chega antes do som). A objeção antiga ("é só um momento, não um sistema") foi respondida no desenho: o momento É o produto — a tempestade não precisa de regras, precisa de presença; e a presença se mede no teste (o clarão levanta o horizonte mais que o meio, o estrondo chega 1–3s depois, o céu volta à base).

## Implementação do ciclo 2026-12-07 — ⚡ Trovão distante nas noites de chuva (G/A)
- FEITO 2026-12-07: TROVAO (intervalo 25–60s, primeiro 12–30s, atraso do som 1–3s, cauda 2,5s, volume 0,22, cor do clarão #b9ccff, horizonte 0,45/meio 0,25/topo 0,12, luz extra 0,18, clarão 0,9s) em sonhos.js; em jogo.js — Audio3.trovao() (ruído branco com passa-baixa em 120 Hz, ataque 0,08s, decaimento exponencial de 2,5s; conta trovoesTocados só com sons ligados) + ruidoBuf partilhado no garantir + atualizarTrovao/resetarTrovao (o relógio do som anda SOZINHO, fora do ramo do clarão; o clarão é dois pulsos lentos em 0,9s) + clarão em atualizarCeu (horizonte/meio/topo em direção à cor do clarão) e na luz ambiente + chamada no loop ao lado de atualizarAmbiente + resets em comecarNoite/voltarMenu/fimDaNoite/fimDaNoiteInfinito, ganchos estadoTrovao/forcarTrovao; index.html com a linha ⚡ na ajuda. Teste de fumaça com 1812 verificações OK em 6/6 rodadas (29 novas do trovão: config, sem trovão na Noite 1, primeiro agendado em 12–30s, clarão levantando o horizonte mais que o meio e a luz ambiente, estrondo 1–3s depois com o clarão já apagado, céu de volta à base, sons off com clarão sem estrondo, pausa congelando, retomada entregando o som, menu zerando, meshes); GitHub main 678f808; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-trovao.js com 32/32 verificações em 3/3 execuções (config, Noite 1 seca, 1º em 23,21s, clarão com horizonte 241 > meio 190, luz 0,650→0,783, estrondo aos 1,30s com clarão apagado aos 0,90s, próximo sorteado em 52,53s, céu de volta à base, sons off, pausa congelando e retomada, menu, censo 834 → 834) e 14 regressões OK (malhas, colisão, coruja, meteoros, reflexos, janelas-perigo 24/24, gesto 31/31, cadeia 47/47, farejo, farejo-sinal, pinça-sinal 22/22, investida 60/60, corrente-tolerância, corrente-deriva); divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: nas noites de chuva, de tempos em tempos o horizonte clareia e um trovão grave rola — a tempestade respira, e a noite de chuva deixa de ser só chuva. Nada mudou nas regras, preços, física ou dificuldade: o trovão é só presença.
- De quebra, o teste achou um bug REAL do jogo antes de publicar: o relógio do estrondo vivia dentro do ramo do clarão em atualizarTrovao — como o clarão dura 0,9s e o som chega em 1–3s, quando o clarão apagava o `return` do ramo de espera pulava a contagem do som e o estrondo nunca dispararia (2 checks falharam antes da correção e passaram depois). A regra que fica: dois relógios com tempos diferentes não vivem um dentro do outro — cada um precisa do seu próprio relógio (o mesmo padrão do erro da corrente, cujo relógio zerava junto com a saída da coluna). E o contador de trovões é da sessão inteira, então a seção do teste mede deltas a partir da base, nunca o zero absoluto — um trovão natural pode ter rolado numa seção anterior com chuva.
- Próximas oportunidades (do diagnóstico do ciclo): 😔 Reação do Jovem ao roubo (A), 🌙 Modo Noturno Silencioso (G), 🏠 fundir as casas por material (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (😖 Reação do entregador ao roubo, B/G)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o pior momento do jogo não ter juice nenhum — o roubo só tira o sonho, zera o combo e mostra uma mensagem, e o corpo do jogador não reage: os braços não caem, o corpo não murcha, o rosto não muda. A entrega (o melhor momento) tem três canais no personagem e fora dele (gesto, faíscas, som ascendente, popup, morador acenando); o roubo tem zero canais no personagem que a câmera mostra o tempo todo — e é o momento ruim mais frequente do jogo (toda noite com Comedor). Três pontos em categorias diferentes, por prioridade do Isaac: (1) B/G — o entregador não reage quando perde o sonho (o gesto cobre o sucesso; o roubo, o momento ruim mais frequente, não tem reação nenhuma — é o próximo estado sem reação, apontado pela autocrítica do ciclo do trovão); (2) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe); (3) I — fundir as casas por material (maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga).
- Pesquisa: juice/game feel (developer.playkovo.com — todo input merece uma resposta, mesmo quando falha; squash and stretch é o juice mais barato; som é metade do game feel; skills.lc game-feel — três camadas de feedback: mecânica, audiovisual, emocional, e o início do feedback tem que chegar em 1–2 frames; spielerando.com — o golpe pequeno aparece no corpo sem parar a ação, só o grande interrompe (flinch, não stagger), com cooldown para não travar o lutador; kybernetik.com.au — flinch com invulnerabilidade temporária e tremor de câmera; playadsmaker.com — o juice no fracasso importa mais que no sucesso, porque um erro que se sente bem é um erro que o jogador tenta de novo). Lição comum: o roubo já tem a camada mecânica (sonho, combo, ❤) e a informativa (mensagem) — falta a camada audiovisual e a emocional no corpo do jogador; e ela não pode punir duas vezes (o roubo já pune), então a reação é flinch: aparece no corpo sem parar o voo.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 😖 Reação do entregador ao roubo (B/G) — ESCOLHIDA: ao ser roubado, o Jovem murcha por 1,0s — braços caem, corpo afunda e achata (squash), com tremor curto, sopro lilás ao redor dele e "tum" grave sob o som descendente que já existe. Diversão: média-alta (o momento ruim deixa de ser plano — perder dói de um jeito legível, e o jogador entende na hora o que aconteceu sem ler a mensagem). Experiência: alta (o pior momento do jogo ganha corpo; o espelho do gesto fecha o par sucesso/fracasso no personagem). Universo: alta (o Jovem é um entregador alegre — murchar ao perder o sonho combina com ele; o lilás é a cor do pesadelo, não do sonho). Novidade: média (flinch clássico, mas inédito neste jogo — nenhum sistema faz o jogador reagir ao ruim). Custo: baixo (mesmos pivôs e canais do gesto, relógio de dt, gatilho no roubo, teste). Desempenho: desprezível (0 meshes novas — o sopro usa o pool de partículas que já existe). Risco: baixo (só visual e sonoro; o risco é a reação apagar o gesto a cada frame — mitigado porque ela só escreve enquanto está ativa — e o roubo de mochila vazia continuar silencioso — mitigado porque o som agora toca nos dois casos).
  2. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe.
  3. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  4. 🧚 Pirilampo comemora junto (A/D) — fica no backlog: o companheiro daria uma volta rápida ao redor do jogador a cada entrega; é a mesma ideia do gesto aplicada ao companheiro — soma pouco por cima do gesto e compete com o alerta de perigo dele (que é o trabalho dele). Vale depois, se o gesto pedir companhia.
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinhas de poeira ao voar baixo e rápido; o rasante já tem chip, popup, assobio e vibração — a poeira seria o quinto sinal do mesmo momento.
- Decisão: a Ideia 1 — maior experiência + universo por custo e risco baixos, categoria B/G (rotação após o ciclo G/A do trovão — o game feel não tinha ciclo próprio desde o gesto), fecha o ponto fraco que a autocrítica do ciclo anterior apontava ("o próximo momento que pede dois canais é o roubo") e completa o par com o gesto: o jogador agora reage aos dois lados do loop — comemora quando entrega, murcha quando perde. A regra de ouro do juice vale nos dois sentidos: a reação não pune duas vezes (o roubo já pune), então ela é flinch — aparece no corpo sem parar o voo — e o último evento vence (o susto cancela a festa, a festa cancela o susto).

## Implementação do ciclo 2026-12-07 — 😖 Reação do entregador ao roubo (B/G)
- FEITO 2026-12-07: PERSONAGENS.reacaoRoubo (duracao 1,0, bracoZ −0,9, afundar 0,14, achatar 0,10, tremor 0,05, tremorHz 34) em sonhos.js; em jogo.js — iniciarReacaoRoubo/atualizarReacaoRoubo/resetarReacaoRoubo (amplitude em seno: 0 no começo e no fim, auge no meio; o relógio é de dt e congela na pausa/modo foto; a função só escreve na pose enquanto está ativa, para não apagar o gesto; resets em comecarNoite/voltarMenu/fimDaNoite/fimDaNoiteInfinito), Audio3.roubo com o "tum" grave (sine 90/65 Hz) sob as notas descendentes e contador roubosSom, gatilho em aplicarRoubo após o bloqueio da Bolha (que não dispara a reação) e remoção do som do ramo "mochila com sonho" (agora toca nos dois casos), chamada no loop logo após atualizarGesto, ganchos estadoPersonagens/forcarReacaoRoubo; index.html com a linha 😖 na ajuda. Teste de fumaça com 1851 verificações OK em 6/6 rodadas (39 novas da reação: config, repouso, auge — braço −0,90 rad, afunda −0,14u, achata 0,900, alarga 1,050, tremor 0,047u — fim sozinho e volta ao repouso, roubo real disparando a reação e cancelando o gesto com +1 som, roubo de mochila vazia com reação e som, Bolha bloqueando reação e som, prioridade nos dois sentidos, pausa congelando, sons off, noite nova zerando, 0 malhas novas); GitHub main 1bd3084; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-reacao.js com 45/45 verificações em 3/3 execuções (tabela, repouso, auge, fim sozinho, roubo real com +1 som, mochila vazia, Bolha, prioridade, pausa pelo loop real, sons off, noite nova, censo 820 → 820) e regressões da colisão, gesto 31/31, corrente-tolerância, corrente-deriva, coruja, farejo, farejo-sinal, pinça-sinal 22/22, meteoros, reflexos, janelas-perigo 24/24, investida 60/60, trovão 32/32, malhas e cadeia 47/47 OK; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: quando um Comedor rouba o sonho, o Jovem sente na hora — braços caem, corpo murcha e treme, o sonho escapa num sopro lilás e o som tem peso. Nada mudou nas regras de roubo, sonho, Pó, Bolha ou progressão: a reação é só visual e sonora.
- De quebra, corrigido um defeito real do jogo: roubar de mochila vazia era silencioso — o som de roubo só tocava quando havia sonho para roubar; agora o som (e a reação) disparam nos dois casos.
- Próximas oportunidades (do diagnóstico do ciclo): 🌙 Modo Noturno Silencioso (G), 🏠 fundir as casas por material (I), 🧚 Pirilampo comemora junto (A/D), 💨 Poeira ao raspar o chão no rasante (A/B). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🧚 Pirilampo comemora junto, A/D)
- Diagnóstico: o backlog estava vazio; o ponto fraco era a entrega — o melhor momento do jogo — ser celebrada só por um lado: o jogador comemora (gesto, faíscas, som ascendente, popup, morador acenando) e o companheiro, o único amigo dele, fica na órbita preguiçosa. A alegria compartilhada é o que faz a vitória parecer vitória (o high-five do Mario & Luigi, o "every action gets a reaction" do juice como empatia). Três pontos em categorias diferentes, por prioridade do Isaac: (1) A/D — o companheiro não reage à entrega (o gesto cobre o jogador; o Pirilampo, que a câmera mostra o tempo todo, não tem reação nenhuma — é o fio que o ciclo do gesto deixou aberto); (2) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe); (3) I — fundir as casas por material (maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga).
- Pesquisa: juice como empatia (sparkanvil.org — "every action gets a reaction": o juice não é só feedback, é o mundo respondendo ao jogador; o companheiro que reage transforma a vitória solitária em momento compartilhado); o gesto compartilhado na vitória (Mario & Luigi high-five, papai.org.br — a celebração a dois reforça o loop, porque o jogador vê o parceiro comemorar junto); um estado por momento, com volta ao repouso e cancelamento na interrupção (charmotion.app — um mascote, um estado por momento; o clipe volta ao idle quando acaba e cancela na hora quando algo interrompe). Lição comum: a festa do Pirilampo tem que andar junto com o gesto — mesma duração e mesmo nível — para os dois comemorarem em sincronia; e o perigo passa por cima da alegria, porque o alerta é o trabalho dele.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🧚 Pirilampo comemora junto (A/D) — ESCOLHIDA: a cada entrega, o Pirilampo dá uma volta rápida ao redor do jogador (1 volta, 1,5 na grande), órbita aberta +1,2u, looping +0,5u, asinhas 1,6x, halo mais forte, luz 1,0 e chilro alegre — mesma duração e nível do gesto. Diversão: alta (o melhor momento do jogo ganha o segundo celebrante; a vitória deixa de ser solitária). Experiência: alta (a entrega já era o auge — agora tem um parceiro comemorando junto, e o jogador sente que o mundo responde). Universo: alta (o Pirilampo é o único amigo do entregador — comemorar junto é o que ele faria). Novidade: média (a volta rápida é inédita neste jogo, mas a ideia é o gesto aplicado ao companheiro). Custo: baixo (mesmos canais do farejo — órbita, halo, luz, asinhas — relógio de dt, gatilho na entrega, teste). Desempenho: desprezível (0 meshes e 0 luzes novas). Risco: baixo (só visual e sonoro; o risco é a festa competir com o alerta — mitigado porque o perigo cancela a festa e impede o início — e o halo portado dos arquivos inverter o efeito na hospedada — mitigado porque o teste mede o halo da festa contra o calmo da versão dela).
  2. Vaga-lumes do bairro reagem ao jogador (A/C) — fica no backlog: os 36 vaga-lumes se espantariam e se reagrupariam quando o jogador passa perto; pouco perceptível — eles voam baixo e o jogador raramente passa perto deles.
  3. 🌙 Modo Noturno Silencioso (G) — fica no backlog: toggle de noite sem música, só sons da noite; quase redundante com o toggle "música desligada" que já existe.
  4. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  5. 🔦 Farol da Agência (A/E) — fica no backlog: um farol dourado girando sobre a Agência para achar o rumo de casa; decorativo — a seta-guia e o minimapa já resolvem a navegação, e o risco é o farol ser lido como sinal de gameplay.
- Decisão: a Ideia 1 — maior experiência + universo por custo e risco baixos, categoria A/D (rotação após o ciclo B/G da reação — o visual não tinha ciclo próprio desde o gesto), fecha o ponto fraco que o ciclo do gesto deixou aberto ("a entrega é celebrada só por um lado") e completa o par com o gesto: o jogador e o companheiro agora comemoram juntos — e o perigo continua passando por cima da alegria, como o alerta já fazia com o farejo.

## Implementação do ciclo 2026-12-07 — 🧚 Pirilampo comemora junto (A/D)
- FEITO 2026-12-07: VAGALUME.comemora (duracao 0,9, duracaoGrande 1,3, voltas 1, voltasGrande 1,5, raioExtra 1,2, alturaExtra 0,5, luzMax 1,0, haloMax 0,5, batidaMult 1,6) em sonhos.js; em jogo.js — Audio3.comemoracao() (duas notas ascendentes 1318,5→1760 Hz, vol 0,06; conta comemoracoesSom mesmo sem AudioContext, respeita sons desligados) + iniciarComemoracaoPirilampo/cancelarComemoracaoPirilampo (recusa com Pirilampo desligado ou Comedor dentro dos 26u do alerta, medido na hora) + ramo da festa em atualizarVagalume (órbita com o ângulo avançando voltas·2π/duração, raio 2,2+1,2, altura +0,5·sen(π·progresso), lerp com taxa 20 na festa, halo 0,5·(0,85+0,15·sen) em [0,35, 0,5], luz 1,0, asinhas 1,6x, corpo pulsando; o alerta cancela a festa) + gatilho em tentarEntregar logo após iniciarGesto (mesma expressão de nível) + cancelamento em aplicarRoubo + resets em mostrar/esconderVagalume + ganchos estadoVagalume (comemora, comemoraNivel, comemoraRestante, comemoraDuracao, comemoracoesSom)/forcarComemoracao; index.html com a linha 🔥 estendida na ajuda. Teste de fumaça com 1899 verificações OK em 6/6 rodadas (45 novas da festa + 3 do raio: config, órbita calma lenta e fechada, festa normal com chilro +1, halo e luz, giro rápido, órbita aberta, retrigger, fim sozinho com volta ao calmo, festa grande, entrega real em sincronia com o gesto, pausa congelando, alerta cancelando, roubo cancelando, sons off, Pirilampo desligado, noite nova zerando, 0 malhas novas); GitHub main e71a92b; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-comemoracao.js com 62/62 verificações em 6/6 execuções (tabela adaptada, repouso, festa normal e grande, giro, órbita, halo, luz, retrigger, entrega real, pausa, alerta, roubo, sons off, Pirilampo desligado, noite nova, censo 820 → 820) e 16 regressões OK (colisão, gesto 31/31, corrente-tolerância, corrente-deriva, coruja, farejo, farejo-sinal, pinça-sinal 22/22, meteoros, reflexos, janelas-perigo 24/24, investida, trovão 32/32, malhas, cadeia 47/47, reação 45/45); divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres. O que mudou para o jogador: a cada entrega, o Pirilampo comemora junto — uma volta rápida ao redor do jogador com um chilro alegre, em sincronia com o gesto. Nada mudou nas regras, preços, física ou dificuldade: a festa é só visual e sonora.
- De quebra, a validação achou dois defeitos reais de adaptação: (1) o halo da festa copiado dos arquivos (0,35–0,5) é mais escuro que o halo calmo da hospedada (0,65±0,2, até 0,85) — na hospedada a festa agora pulsa entre 0,9 e 1,0; (2) a órbita da festa não abria — o alvo gira a ~7 rad/s e a taxa de interpolação (6 na hospedada, 10 nos arquivos) é lenta demais para acompanhar (em regime, o raio é R·k/√(k²+ω²), então ficava em 2,2u/2,8u em vez dos 3,4u do alvo); com taxa 20 o raio chega a ~3,2u nas duas versões — e o teste agora mede o raio da órbita nas duas versões. A regra que fica: número portado de uma versão para a outra sem olhar a base local vira o efeito ao contrário — a adaptação pede a conta na base de destino, não a cópia do número. E dois flakes do teste endurecidos: a mira natural do Alfa (nuvem sorteada no caminho cancelava a mira por desenho — agora o teste limpa as nuvens antes da mira) e o teto do rasante (fragmento no caminho pagava +1 ⭐ — novo gancho limparFragmentos no cenário do teto).
- Próximas oportunidades (do diagnóstico do ciclo): 🌙 Modo Noturno Silencioso (G), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C). O veredito do Isaac jogando no celular dele continua pendente para tudo.
## Análise de oportunidades — ciclo 2026-12-07 (🕊️ Mergulho que acelera, B)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o voo não ter orçamento de energia — altura e velocidade eram independentes (subir e descer tinham a mesma força, e mergulhar não dava nada), então o experiente não tinha o que dominar no ar além do turbo, e o voo não parecia voo de verdade: sem a troca altura↔velocidade, sem motivo para pensar na trajetória, sem a sensação de "mergulhar para ir mais rápido". O mergulho é o movimento mais natural do voo — o que falta é o jogo reconhecê-lo. Três pontos em categorias diferentes, por prioridade do Isaac: (1) B — o voo não tem economia de energia (descer em picada não paga velocidade; o foco máximo do Isaac é o voo, e o rasante já provou que voar com risco merece recompensa — o mergulho é o irmão dele, a recompensa pelo risco vertical); (2) G — sem modo silencioso (nicho, quase redundante com o toggle "música desligada" que já existe); (3) I — fundir as casas por material (maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga).
- Pesquisa: Peregrine: Apex Stoop v2.2 (itch.io devlog — "speed is now earned through altitude, commitment, and gravity": a velocidade deixa de ser um botão e passa a ser um recurso que se ganha com altura e compromisso; os mergulhos chegam a 300–450+ km/h via gravidade; "High-Speed Wind Streaks Only" — os rastros de velocidade só aparecem no mergulho de verdade, para o cruzeiro ficar limpo; o stoop tem que se destacar); gamecrew.ai (voo de wingsuit — "trading altitude for airspeed... feel exhilarating and predictable": a troca altura↔velocidade tem que ser empolgante E previsível; FOV, vento e rastro guiados pela velocidade normalizada); Tall Move — Stall Limits ("climbs and turns cost speed for the next turn and dives add it": altura e velocidade são um orçamento só, e a decisão do jogador é quando gastar e quando recuperar). Lição comum: a velocidade tem que ser ganha, não dada — o mergulho é um compromisso (descer em picada é se expor) e um orçamento (a velocidade se gasta subindo), não um botão; e o feedback tem que ser o que já escala com a velocidade, para o mergulho se ler sem HUD novo.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🕊️ Mergulho que acelera (B) — ESCOLHIDA: descer em picada (vel.y < −4) soma gravidade de 10 u/s² ao longo da direção do voo e enche um orçamento de 0–5 que eleva o teto de velocidade para velMax + extra (~18,5 u/s sem turbo); nivelado esvazia a 3/s, subindo forte a 6/s; "fiu" descendente e guia de primeira vez ao engatar; feedback pelo vento, FOV e som do vento que já escalavam com a velocidade. Diversão: alta (o voo ganha uma decisão real — mergulhar para ir rápido, subir para recuperar — e o experiente tem o que dominar: a trajetória vira o recurso). Experiência: alta (o voo passa a parecer voo: altura vira velocidade, o mergulho é o jeito mais rápido de cruzar o bairro e de fugir de um Comedor, e o embalo depois da saída tem gosto de embalo). Universo: alta (o entregador voa como um pássaro noturno — o mergulho é o movimento que falta a ele; o "fiu" é o som do vento no mergulho). Novidade: alta (nenhum sistema do jogo trata altura e velocidade como um orçamento só; o rasante recompensa o risco horizontal, o mergulho o risco vertical). Custo: baixo (um bloco no update de voo, um orçamento, um som espelhado do rasante, uma guia, teste). Desempenho: desprezível (0 meshes, 0 luzes, 0 partículas novas — só física). Risco: baixo (só física; o risco é o orçamento virar "velocidade grátis" — mitigado porque esvazia nivelado e 2x mais rápido subindo — e a saída do mergulho levar ~14 frames para a vertical sangrar — medido e coberto pelo teste com janela de 90 frames).
  2. 🌙 Modo Noturno Silencioso (G) — fica no backlog (descartado como redundante: música e sons são canais separados — cfg.musica controla só o loop de acordes, cfg.sons controla efeitos + grilos/coruja — então "música desligada" já deixa só grilos, coruja, vento e efeitos; o toggle não acrescentaria nada audível).
  3. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  4. 🔦 Farol da Agência (A/E) — fica no backlog: um farol dourado girando sobre a Agência para achar o rumo de casa; decorativo — a seta-guia e o minimapa já resolvem a navegação (pesquisa: nextleveldesign.org — landmarks orientam e marcam o porto seguro, mas o farol seria o terceiro guia para o mesmo problema).
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinhas de poeira ao voar baixo e rápido; o rasante já tem chip, popup, assobio e vibração — a poeira seria o quinto sinal do mesmo momento.
- Decisão: a Ideia 1 — maior diversão + experiência + novidade por custo e risco baixos, categoria B (rotação após o ciclo A/D da festa — o gameplay não tinha ciclo próprio desde a reação), fecha o ponto fraco que o foco máximo do Isaac aponta (o voo precisa ser o sistema mais gostoso do jogo) e completa o par com o rasante: o risco horizontal paga em ⭐, o risco vertical paga em velocidade — e os dois se combinam com as correntes, que recuperam a altura que o mergulho gastou. A regra de ouro do stoop vale aqui: a velocidade é ganha, não dada — o mergulho é um compromisso (descer em picada é se expor) e um orçamento (a velocidade se gasta subindo), e o feedback é o que já escala com a velocidade, para o mergulho se ler sem HUD novo.

## Implementação do ciclo 2026-12-07 — 🕊️ Mergulho que acelera (B)
- FEITO 2026-12-07: MERGULHO (velYMin −4, gravidade 10, extraMax 5, crescimento 5, decaimento 3, velYSubida 4, decaimentoSubida 6) + GUIAS.mergulho em sonhos.js; em jogo.js — estado mergulhoExtra/mergulhoAtivo (junto a stamina), o feed de gravidade ao longo da direção da velocidade enquanto vel.y < −4 (depois das acelerações, antes do arrasto), o orçamento que cresce 5/s mergulhando e esvazia 3/s nivelado e 6/s subindo forte (depois do arrasto, antes do clamp), o clamp virando velMax + mergulhoExtra, Audio3.mergulho() (duas notas descendentes 880 → 587,3 Hz, espelho do assobio do rasante; conta mergulhosSom mesmo sem AudioContext, respeita sons desligados) + mostrarGuia('mergulho') ao cruzar extra ≥ 1 (uma só vez por save), reset em comecarNoite, ganchos estadoVoo (mergulhoExtra, mergulhando, mergulhoAtivo, mergulhosSom)/estadoGuias/redefinirGuias/redefinirJogadorNovo; em save.js — mergulho: false no padrão das guias e na migração; index.html com a linha 🕊️ na ajuda. Teste de fumaça com 1925 verificações OK em 6/6 rodadas (26 novas do mergulho: config, noite nova zerada, voo nivelado sem mergulho com teto 13,5, mergulho com vel.y −13, extra 5 e vel ~18,5, FOV aberto, vento mais forte que o cruzeiro, "fiu" +1, guia uma só vez, nivelar esvaziando e voltando ao teto, subir gastando mais rápido, pausa congelando, sons off, noite nova zerando, linha na ajuda); GitHub main d8a7e45; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-mergulho.js com 46/46 verificações em 5/5 execuções (config, voo nivelado, mergulho velY −13,1/extra 5,0/vel 18,5, vento 0,15→0,24, som +1, guia uma só vez, nivelar, subir gastando a 0,78, pausa, sons off, noite nova, ajuda, malhas 820→820) e regressões da colisão, corrente-deriva, malhas e investida 60/60 OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: descer em picada agora acelera de verdade — a altura vira velocidade, o mergulho é o jeito mais rápido de cruzar o bairro e de fugir de um Comedor, e o embalo dura um pouco depois da saída (mas subir forte gasta ele mais rápido). Nada mudou nas regras de entrega, sonho, Pó, Bolha, Comedor ou progressão: o mergulho é pura física e game feel, sem botão novo, sem ⭐, sem chip e sem estatística.
- De quebra, a validação corrigiu o teste (não o jogo): a saída do mergulho leva ~14 frames (a velocidade vertical sangra pelo arrasto antes de o orçamento começar a esvaziar), então a janela da asserção de nivelar é de 90 frames, não 60 — com 60 o extra marcava 0,87 e a velocidade 14,4 (o jogo estava certo: o teto era 13,5 + 0,87). E a investigação documentou um achado de afinação do voo (ver AUDITORIA.md): o equilíbrio arrasto/aceleração (~15,1 u/s) fica abaixo do velMax da Asa Nv.2/Nv.3 e do turbo, então em voo nivelado a Asa Nv.3 não ganha nada sobre a Nv.2 e o turbo dá só ~+12% — não é bug (nas correntes o teto maior vale), mas é o próximo candidato a ciclo de afinação do voo.
- Próximas oportunidades (do diagnóstico do ciclo): ⚖️ Afinar o teto de velocidade por arrasto (B/I — o achado deste ciclo), 🌙 Modo Noturno Silencioso (G — descartado como redundante), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C). O veredito do Isaac jogando no celular dele continua pendente para tudo.
## Análise de oportunidades — ciclo 2026-12-07 (⚖️ Afinação do teto por arrasto, B/I)
- Diagnóstico: o backlog estava vazio; o ponto fraco era a loja mentir — a Asa Veloz promete Nv.2 +25% e Nv.3 +50% de velocidade, mas o equilíbrio arrasto/aceleração travava o cruzeiro em ~15,4 u/s para as duas: a Nv.3 não ganhava nada sobre a Nv.2 (60 ⭐ por zero) e o turbo dava só ~+14%. É um problema de progressão (P5) escondido dentro da física (P3): o jogador compra o upgrade, equipa, voa — e nada muda. O upgrade mais caro da loja de voo era um placebo. Três pontos em categorias diferentes, por prioridade do Isaac: (1) B/I — a Asa Veloz não cumpre o prometido (o achado que o ciclo do Mergulho deixou como candidato, e o único com impacto alto e perceptível: o jogador sente a diferença a cada voo, sem botão novo, sem regra nova, sem HUD novo); (2) G — sem modo silencioso (nicho, descartado como redundante: "música desligada" já deixa só grilos, coruja, vento e efeitos); (3) I — fundir as casas por material (maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga).
- Pesquisa: flukz.org — Player Ship Movement Tuning (o arrasto se afina separado da aceleração; a assimetria entre acelerar e parar tem que ser uma escolha, não um acidente do valor que foi afinado primeiro e do outro que ficou no padrão); Battlescape — Atmospheric flight model 2.0 (o arrasto é a força dominante do voo: "when drag reaches thrust capacity, you hit terminal velocity" — o arrasto é o que define a velocidade terminal, e o coeficiente de arrasto é o que faz um objeto aerodinâmico ser mais rápido que um tijolo). Lição comum: a velocidade terminal é uma propriedade do arrasto, não do teto — um teto que o arrasto não deixa alcançar é um número morto na loja. E a segunda lição é de integração discreta: o arrasto é aplicado depois da aceleração no mesmo frame, então o equilíbrio discreto fica ~5% abaixo do contínuo — a folga de 14% (15,4/13,5) que o jogo já tinha é o que faz o clamp segurar o cruzeiro firme contra vento e curvas, em vez de o cruzeiro cair a cada rajada.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. ⚖️ Afinar o teto por arrasto (B/I) — ESCOLHIDA: arrasto com entrada derivado do teto — aceleracao ÷ (teto × 1,14) — com o turbo cortado no teto do vento (23 u/s). Nv.1 cruza a 13,5, Nv.2 a 16,9 (+25%), Nv.3 a 20,3 (+50%), turbo a ~23; o arrasto sem entrada (5,5) não muda. Diversão: alta (o upgrade passa a valer de verdade — comprar a asa muda o voo a cada segundo, e o turbo vira um botão que se sente). Experiência: alta (a loja deixa de mentir: o que ela promete é o que o jogador sente; e a Nv.1 não muda nada, então quem está começando não sente nenhuma diferença). Universo: alta (asas melhores voam mais rápido — é o que "Asa Veloz" quer dizer; o turbo levar ao teto do vento casa com a corrente, que já alcançava 23). Novidade: baixa (não é sistema novo — é a física existente cumprindo o prometido; a novidade é o jogo ficar honesto). Custo: médio (um cálculo no update de voo + ganchos + teste por nível + regressão ampla do voo inteiro — rasante, mergulho, correntes, vento, colisão). Desempenho: zero (uma divisão por frame, 0 meshes, 0 luzes, 0 partículas). Risco: médio (o arrasto toca todo o voo validado — o mergulho, o rasante e a corrente dependem dele; mitigado porque na Nv.1 o arrasto volta a ser exatamente 2,6, como era, e porque o teste mede o cruzeiro por nível e roda a regressão do voo inteiro).
  2. 🌙 Modo Noturno Silencioso (G) — fica no backlog (descartado como redundante: música e sons são canais separados — cfg.musica controla só o loop de acordes, cfg.sons controla efeitos + grilos/coruja — então "música desligada" já deixa só grilos, coruja, vento e efeitos; o toggle não acrescentaria nada audível).
  3. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  4. 🔦 Farol da Agência (A/E) — fica no backlog: um farol dourado girando sobre a Agência para achar o rumo de casa; decorativo — a seta-guia e o minimapa já resolvem a navegação (pesquisa: nextleveldesign.org — landmarks orientam e marcam o porto seguro, mas o farol seria o terceiro guia para o mesmo problema).
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinhas de poeira ao voar baixo e rápido; o rasante já tem chip, popup, assobio e vibração — a poeira seria o quinto sinal do mesmo momento.
- Decisão: a Ideia 1 — maior diversão + experiência por custo médio e risco mitigado, categoria B/I (rotação após o ciclo B do mergulho — mas é o fio que o mergulho deixou aberto e o achado de afinação mais importante do jogo, então a rotação cede para ele), fecha o ponto fraco que a auditoria listava como afinação conhecida (P3): a loja passa a cumprir o que promete e o turbo passa a ser um botão que se sente — e o voo, o foco máximo do Isaac, ganha a última peça da trilogia de afinação (colisão + vento + câmera + mergulho + teto). A regra que fica: um teto que o arrasto não deixa alcançar é um número morto — toda promessa de velocidade da loja tem que ser medida no cruzeiro real, por nível.

## Implementação do ciclo 2026-12-07 — ⚖️ Afinação do teto por arrasto (B/I)
- FEITO 2026-12-07: VOO sem o campo arrasto fixo (removido — uso único, na linha do arrasto) em sonhos.js, com o comentário do desenho; em jogo.js — estado arrastoVoo (junto a stamina/mergulhoExtra), o corte do velMax no teto do vento (Math.min(velMax, VENTO.velMax)) logo após o bloco do turbo, o cálculo arrastoVoo = VOO.aceleracao / (velMax × 1,14) e o uso dele na linha do arrasto com entrada (temEntrada ? arrastoVoo : VOO.arrastoFreio), ganchos estadoVoo (arrastoVoo)/definirAsa; sem mudança em index.html (nenhum texto novo: a loja já promete +25%/+50% — agora é verdade) e sem mudança em style.css. Teste de fumaça com 1941 verificações OK em 7/7 rodadas (16 novas da afinação: config da asa e do vento, VOO.arrasto removido, cruzeiro por nível com arrastoVoo medido, ganhos +25%/+50% medidos, turbo ~23 com stamina gastando e volta ao cruzeiro, freio ao soltar igual); GitHub main 690c173; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-arrasto.js com 36/36 verificações em 4/4 execuções (cruzeiros 13,5/16,9/20,3, turbo, freio, censo 820 → 820) e regressões do mergulho, malhas e colisão OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55 (por isso lá o turbo Nv.1 chega a ~20,9 e só a Nv.3 com turbo bate os 23). O que mudou para o jogador: comprar a Asa Veloz agora muda o voo de verdade — Nv.2 voa 25% mais rápido e Nv.3 50% mais rápido que a Nv.1, e o turbo leva a ~23 u/s em vez de ~15,4. Nada mudou nas regras de entrega, sonho, Pó, Bolha, Comedor ou progressão: a afinação é pura física, sem botão novo, sem ⭐, sem chip e sem estatística.
- De quebra, a validação expôs o mecanismo do equilíbrio discreto antes de qualquer mudança: a 1ª versão do desenho (arrasto = aceleracao ÷ teto, sem folga) media o cruzeiro Nv.1 em 12,8 u/s em vez de 13,5 — porque o arrasto é aplicado depois da aceleração no mesmo frame, o equilíbrio discreto fica ~5% abaixo do contínuo — e os cenários do rasante perdiam ~300ms de relógio (a entrada no rasante atrasava de ~18 para ~28 frames). A correção certa não foi compensar o discreto nem afrouxar o teste: foi preservar a folga de 14% que o jogo já tinha (15,4/13,5) — com o equilíbrio acima do teto, o clamp segura o cruzeiro no teto exato e a Nv.1 volta a ter o arrasto 2,6 de sempre, então os cenários do rasante passam sem tocar neles. A lição é de física, não de código: quando dois tempos (ou dois equilíbrios) competem, o que manda é o que limita — e o clamp só limita se o equilíbrio estiver acima dele. E a regressão da colisão na hospedada flakou 1 vez na verificação própria (o harness lê o export antigo — traço pré-existente, documentado desde o ciclo das janelas) e passou em 4/4 re-execuções — o jogo estava certo, o harness media um snapshot antigo.
- Próximas oportunidades (do diagnóstico do ciclo): 🌙 Modo Noturno Silencioso (G — descartado como redundante), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C). O veredito do Isaac jogando no celular dele continua pendente para tudo.
## Análise de oportunidades — ciclo 2026-12-07 (🌅 Celebração da vitória da noite, E/H)
- Diagnóstico: o backlog estava vazio; o ponto fraco era a vitória da noite não ter momento — a última entrega chamava fimDaNoite(true) na hora e a tela aparecia com estrelas estáticas dentro de um parágrafo e o total já escrito. A fanfarra (arpejo ascendente), o gesto grande, a festa do Pirilampo, a alvorada e a explosão dourada já existiam separados — o jogo tinha todos os ingredientes da celebração e não os juntava. É o fio aberto que as autocríticas do trovão, da reação e da festa deixaram ("o próximo momento sem dois canais é a vitória da noite"). Três pontos em categorias diferentes, por prioridade do Isaac: (1) E/H — a vitória não tem momento (o fim de noite ainda é só texto e botões; o jogador completa a noite e o jogo não comemora com ele); (2) G — sem modo silencioso (nicho, descartado como redundante: "música desligada" já deixa só grilos, coruja, vento e efeitos); (3) I — fundir as casas por material (maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga).
- Pesquisa: getflikk.com "Game Feel" (a reação do tamanho certo para o momento — o juice confirma o momento sem roubar a cena); skills.lc juice (o Tier 3 dramático é para o fim de nível: confete, zoom, slam — a vitória é o momento que pede o tratamento grande); gamefeel.yalp.games "Score Ticker" (o número contando é movimento: estica a recompensa, ease-out, duração escala com o ganho, nunca bloquear a progressão, pousar exato no alvo); Jelly Mix 0.6.0 ("your score counts up... and your stars pop in one by one, each with its own note, followed by confetti" — a sequência estrelas → contagem → confete é o padrão do gênero); floow.design (a tela de resultados em sequência: resultado → performance → recompensas contando uma após outra — a ordem importa: primeiro o que aconteceu, depois o quanto valeu); Peggle/Ode to Joy como referência de fanfarra (a vitória precisa de um som que só ela tem). Lição comum: o fim de noite é o momento de maior emoção do loop (o jogador acabou de vencer) e é exatamente onde o jogo hoje é mais seco — o juice tem que estar onde a emoção já está, não onde falta emoção.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🌅 Celebração da vitória da noite (E/H) — ESCOLHIDA: festa de 2,2s na cena (alvorada sobe ao máximo, explosão dourada, gesto grande + festa do Pirilampo, fanfarra) + resumo animado (estrelas estalam uma a uma com nota ascendente, total conta de 0 até o valor, detalhe entra por último; toque pula festa e resumo). Diversão: alta (a vitória vira um momento — o jogador sente que venceu, não só lê que venceu). Experiência: alta (o fim de noite deixa de ser um corte seco; a sequência festa → estrelas → contagem dá tempo de saborear o resultado). Universo: alta (tudo já existe no universo — alvorada, Pirilampo, gesto, explosão dourada — a ideia só junta os ingredientes). Novidade: média (não é sistema novo — é a montagem dos momentos que já existem num momento só). Custo: médio (festa + resumo animado + guardas + teste em 17 seções que liam o fim síncrono). Desempenho: zero (0 meshes, 0 luzes, 0 partículas novas — a explosão usa o burst que já existe). Risco: médio (o fim da noite muda de síncrono para 2,2s depois — todo leitor do fim precisa esperar; mitigado com esperarFimNoite() e com o pulo que restaura o comportamento imediato).
  2. 🌙 Modo Noturno Silencioso (G) — fica no backlog (descartado como redundante: música e sons são canais separados — cfg.musica controla só o loop de acordes, cfg.sons controla efeitos + grilos/coruja — então "música desligada" já deixa só grilos, coruja, vento e efeitos; o toggle não acrescentaria nada audível).
  3. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto de meshes tem folga (797/750 nos arquivos na Noite 4, 862/780 na hospedada).
  4. 🔦 Farol da Agência (A/E) — fica no backlog: um farol dourado girando sobre a Agência para achar o rumo de casa; decorativo — a seta-guia e o minimapa já resolvem a navegação (pesquisa: nextleveldesign.org — landmarks orientam e marcam o porto seguro, mas o farol seria o terceiro guia para o mesmo problema).
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinhas de poeira ao voar baixo e rápido; o rasante já tem chip, popup, assobio e vibração — a poeira seria o quinto sinal do mesmo momento.
- Decisão: a Ideia 1 — maior diversão + experiência por custo médio e risco mitigado, categoria E/H (rotação após o ciclo B/I do arrasto — a experiência do jogador não tinha ciclo próprio desde a reação), fecha o fio aberto das autocríticas (a vitória sem momento) e completa o par com o gesto e a reação: o jogador agora comemora quando entrega (gesto), murcha quando perde (reação) e celebra quando vence a noite (festa + resumo). A regra que fica: o juice vai onde a emoção já está — e o fim de noite é o pico de emoção do loop.

## Implementação do ciclo 2026-12-07 — 🌅 Celebração da vitória da noite (E/H)
- FEITO 2026-12-07: CELEBRACAO (duracao 2200, explosaoQtd 40, estrelasIntervalo 380, contagemBase 500, contagemPorMoeda 4, contagemMax 1600) em sonhos.js; em jogo.js — estado celebrando/celebrandoAte/celebracaoDesafio/kCeuAtual + resumoAnimando/resumoInicio/resumoEstrelasTocadas/resumoEstrelasTotal/resumoMoedasAlvo, iniciarCelebracao (esconde controles/dica-entregar, iniciarGesto(2), iniciarComemoracaoPirilampo(2), explosaoMagica dourada de 40 faíscas, Audio3.vitoria()), encerrarCelebracao, atualizarCelebracao (só gesto/reação/Pirilampo/coruja/morador/histórias/vaga-lumes + rampa de kCeuAtual até 1 e luz ambiente), duracaoContagemResumo, mostrarResumoAnimado/animarResumoPasso (rAF próprio, ease-out, pouso exato)/finalizarResumo/limparResumoAnimado, Audio3.estrela(i) (notas 523,3/659,3/784 Hz) + contadores vitoriasSom/estrelasSom, fimDaNoite sem fanfarra na vitória (ela toca no início da festa) e com mostrarResumoAnimado, guardas || celebrando em tentarEntregar/usarPo e pulo por Espaço/Enter e toque na tela, ramo do loop com !celebrando, alvorada guardando kCeuAtual, resets em comecarNoite/voltarMenu, ganchos estadoCelebracao/estadoResumo/pularCelebracao/pularResumo; em index.html — #fim-estrelas e #fim-moedas na tela de fim; em style.css — .fim-estrela com estrela-pop, .fim-estrela.cheia dourada com brilho, #fim-moedas, fim-detalhe-entra. Teste de fumaça com 1965 verificações OK em 4/4 rodadas (~24 novas da celebração: config, festa abre sem resumo, sol nasce, guarda do ENTREGAR, pulo por Espaço, resumo com 3 estrelas e total exato +65 ⭐, pulo do resumo, derrota sem festa, meshes 615 < 900); GitHub main ee796af; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-celebracao.js com 65/65 verificações em 4/4 execuções (config, festa, sol nasce, guarda, pulo, resumo, relógio congelado, pulo do resumo, derrota, meshes 820 → 820) e regressões do arrasto, gesto, comemoração e malhas OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: completar a noite agora é um momento — a cena comemora (o sol nasce sobre a festa) e o resumo celebra (estrelas com nota, total contando) — e a derrota continua imediata, sem festa. Nada mudou nas regras de entrega, sonho, Pó, Bolha, Comedor, progressão ou Noite Infinita.
- De quebra, a validação corrigiu o teste (não o jogo) em três pontos: (1) o stub não limpava os filhos ao zerar innerHTML — agora se comporta como o navegador, e as 3 seções da loja que compensavam o bug ("antes + N") passaram a esperar a lista recriada; (2) 17 seções que completam a noite e leem o resumo ganharam esperarFimNoite() — o fim da noite mudou de síncrono para 2,2s depois da última entrega, e sem a espera o save ficava com 0 noites e o resumo lido era o da corrida anterior; (3) a conta de moedas do desafio de 5 entregas media antes do fim da noite e escondia o bônus de 20 ⭐ — a expectativa agora inclui os 20. E a verificação da hospedada expôs que o jogo vive dentro de startGame() — festa/resumoNotas não são globais, então o harness observa via DOM + ganchos + código (e o builder confirmou a integração por grep). A lição é de contrato, não de código: quando uma melhoria move um evento no tempo, a primeira coisa a revisar é quem lê esse evento.
- Próximas oportunidades (do diagnóstico do ciclo): 🌙 Modo Noturno Silencioso (G — descartado como redundante), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🌕 Lua Vermelha, C/G)
- Diagnóstico: o backlog estava vazio; o ponto fraco era as noites se parecerem — os 4 eventos são todos recompensa pura e nenhum muda a decisão do jogador: a Chuva de Estrelas pede para voar alto, o Alfa pede para não ser pego, o Nevoeiro pede para entregar, os Meteoros pedem para descer — mas nenhum pede para o jogador ESCOLHER entre arriscar e se esconder. O evento é um presente que cai do céu, não um momento de decisão. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P5/C — as noites se parecem: os 4 eventos são todos recompensa pura, nenhum muda a decisão do jogador; (2) P3/D — os Comedores são idênticos fora o Alfa (o farejo, a pinça, o sinal e a investida deram leitura à IA, mas não personalidade — cada Comedor caça do mesmo jeito); (3) P2/A — a vitória da Noite 4 não tem toque especial (a celebração cobre o fim de noite em geral, mas completar a campanha inteira — as 4 noites — não tem momento próprio).
- Pesquisa: Terraria (a lua de sangue é o evento noturno de risco/recompensa: inimigos mais agressivos e exclusivos aparecem, e é a hora de farmar o que só ela dá — o jogador DECIDE entrar no perigo pelo que só ele paga); Hyrule Warriors: Age of Calamity (a Blood Moon deixa a fase mais difícil e paga armas melhores — a dificuldade e a recompensa andam juntas, e o evento é raro o bastante para ser um momento); Moonscars ("enemies get harder... the game compensates by giving you more — a cool risk/reward system that incentivizes staying in the more difficult mode" — a compensação é o que torna o modo mais difícil um convite, não uma punição). Lição comum: o risco só funciona como jogo quando é anunciado, temporário e opcional — o jogador tem que saber o que está em jogo, poder esperar passar e escolher se entra ou não.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🌕 Lua Vermelha (C/G) — ESCOLHIDA: 5º evento noturno, 30s a partir da Noite 2 (onda 2 na Infinita) — céu vermelho, lua vermelha, Comedores 30% mais rápidos, cada entrega +50%. Diversão: alta (a noite vira uma decisão — aproveitar os 30s com +50% ou se esconder na névoa até passar — e a decisão se repete a cada entrega, não uma vez por noite). Experiência: alta (o céu inteiro muda de cor, o gongo grave marca o momento, o chip conta os segundos — o jogador SENTE que a noite virou). Universo: alta (a lua de sangue é o evento noturno clássico do gênero, e aqui ela sangra sobre o bairro acolhedor — o contraste é o ponto). Novidade: alta (nenhum evento mistura risco e recompensa — é a primeira exceção anunciada da regra de ouro). Custo: baixo (um tipo de evento a mais no sorteio, um modo de céu, um multiplicador de velocidade e um de ganho, um som, um chip — tudo em cima dos sistemas que já existem). Desempenho: zero (0 meshes, 0 luzes, 0 partículas novas — só cor). Risco: baixo (o evento expira sozinho, a fuga continua possível, o bônus é por entrega e não muda nenhuma regra permanente — o risco é o jogador achar o vermelho "punição", mitigado porque o anúncio diz a recompensa junto com o risco).
  2. 👹 Personalidades dos Comedores (D) — fica no backlog: cada Comedor com um jeito próprio de caçar (um direto, um que corta o caminho, um que espera na patrulha) — a pinça já distribui papéis, mas os papéis não têm rosto; custo médio (estados por Comedor + sinais), risco médio (mexe na IA validada).
  3. 🎵 Música por noite (G) — fica no backlog: uma trilha diferente por noite (a Noite 1 calma, a Noite 4 tensa) — o som não é verificável de ouvido no Node, então a validação seria só de código; e a música reativa já dá tensão por perseguição.
  4. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga (N4 862/780 na hospedada, teto 900).
  5. 🌙 Noite 5 (C/F) — fica no backlog: uma quinta noite na campanha — mais do mesmo (mais casas, mais entregas, mais Comedores) com custo e risco altos e nenhuma decisão nova; a Infinita já é o "depois da Noite 4".
- Decisão: a Ideia 1 — maior diversão + experiência + novidade por custo e risco baixos, categoria C/G (rotação após o ciclo E/H da celebração — o conteúdo não tinha ciclo próprio desde as cadeias), fecha o ponto fraco que o diagnóstico apontou (as noites se parecem) e completa o conjunto de eventos: agora há um evento para cada decisão — voar alto (estrelas), não ser pego (Alfa), entregar no escuro (nevoeiro), descer (meteoros) e arriscar (Lua Vermelha). A regra que fica: o risco só é jogo quando é anunciado, temporário e opcional — e a recompensa tem que estar no mesmo anúncio que o risco.

## Implementação do ciclo 2026-12-07 — 🌕 Lua Vermelha (C/G)
- FEITO 2026-12-07: VISUAL.ceu.luaVermelha (topo 0x140a24, meio 0x3a1626, horizonte 0x7a2a30) + EVENTOS.tipos com 5 tipos + EVENTOS.luaVermelha (duracao 30, velComedor 1.3, multGanho 1.5, luaCor 0xff6a4a, haloCor 0xff5a3c, luzCor 0xff9a80) em sonhos.js; em jogo.js — contadores luaVermelhaEntregas/luaVermelhaBonus, Audio3.luaVermelha() (gongo 98→73,4 Hz, cauda 1,2s; contador luaVermelhaSom conta a tentativa com sons ligados, antes do AudioContext) + aplicarCeuModo() escolhendo o modo luaVermelha quando o evento está ativo (por cima da lua cheia) + aplicarLuaVermelha()/restaurarLuaVermelha() (restaurar NÃO chama aplicarLuaCheia() para não forçar atualizarCeu(0) no meio da alvorada) + reset dos contadores em sortearEvento() + ramo luaVermelha em iniciarEvento() (céu, gongo, msg de 4200ms com risco + recompensa) e encerrarEvento() (restaura; sem bônus no fim — o bônus é por entrega) + chip "🌕 Lua Vermelha Ns" em atualizarEvento() e atualizarHUD() + ganho da entrega com extraLV = Math.round(ganho × 0,5) após a Oficina e antes dos bônus fixos + multLV (1 ou 1,3) nos 3 usos de velocidade em atualizarComedores() e no t da pinça + ganchos em estadoEventos() + resumo da campanha e da Infinita ("🌕 Lua Vermelha: N entregas (+X ⭐)"); index.html com a linha dos 5 eventos e a linha dedicada na ajuda. Teste de fumaça com 1998 verificações OK em 12/12 rodadas (~24 novas da Lua Vermelha: config, velocidade relativa 1,15–1,45, céu vermelho com névoa #7a2a30, lua #ff6a4a, halo #ff5a3c, luz #ff9a80, gongo +1 e sons off, 0 meshes, entrega 23 ⭐ com contadores 1/8 e popup "+23 ⭐", pausa congelando, fim natural restaurando céu/lua/halo/luz e escondendo o chip, Infinita +23, resumo); GitHub main 5f8bc20; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-lua-vermelha.js com 60/60 verificações em 4/4 execuções (config, sorteio com 5 tipos, anúncio com 🌕, céu exato, velocidade relativa 1,30, entrega 23 ⭐, Noite 4 com LV 35 ⭐, pausa/modo foto, fim natural, Infinita +23, resumo, 0 meshes 749 → 749) e regressões dos meteoros, cadeia, colisão e malhas OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55; divergências novas medidas — a perseguição real da hospedada é 8,4 u/s (não 10,6), o THREE interpola cores no espaço linear, o céu atrasa 1 quadro do evento, o clarão do trovão contamina leituras, o popup nasce na casa, o SAVE.coins é poluído por bônus de título. O que mudou para o jogador: algumas noites a lua sangra por 30 segundos — o céu fica vermelho, os Comedores voam mais rápido e cada entrega vale +50% — e o jogador decide: aproveitar ou se esconder até passar. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita fora do evento.
- De quebra, a validação corrigiu o teste (não o jogo) em três pontos: (1) a verificação do anúncio do evento natural listava só os 4 emojis antigos — um evento Lua Vermelha sorteado naturalmente falhava nela em 3 de 12 rodadas — agora inclui 🌕 (a lição é de contrato: quando um sistema ganha um membro, toda enumeração dos membros antigos precisa ser revisada); (2) o cenário principal do rasante não limpava fragmentos — um fragmento a y=5 pagava +1 ⭐ junto com o rasante — agora usa limparFragmentos(), mesmo precedente do teto; (3) a mensagem do farejo é uma só vez por sessão e uma seção anterior podia consumi-la — agora a seção verifica o diário de mensagens, mesmo padrão da névoa e da investida. E o builder atualizou dois harnesses antigos: o dos meteoros assertava sorteio entre 4 tipos (agora 5) e o da cadeia não esperava a festa da vitória da celebração no fim de noite (agora avança os quadros da festa, com o stub cancelAnimationFrame que faltava).
- Próximas oportunidades (do diagnóstico do ciclo): 👹 Personalidades dos Comedores (D), 🎵 Música por noite (G), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (👹 Personalidades dos Comedores, D)
- Diagnóstico: o backlog estava vazio; o ponto fraco era os Comedores serem idênticos fora o Alfa — o farejo, a pinça, o sinal e a investida deram leitura à IA, mas não personalidade: cada Comedor caça do mesmo jeito e o papel na caçada vinha do índice entre os que perseguiam (o 1º ia direto, os outros interceptavam), mudando quando o 1º desistia — o jogador não sabia quem era quem nem o que cada um faria, e a caçada com 2 ou 3 Comedores era um cerco anônimo em vez de três problemas diferentes. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P3/D — os Comedores são idênticos fora o Alfa (a IA tem leitura mas não tem rosto — cada Comedor caça do mesmo jeito); (2) P5/G — as noites soam iguais (a música é um loop só, sem variação por noite — a tensão vem da música reativa, não do momento da noite); (3) P2/A — o voo baixo não deixa marca no mundo (o rasante tem chip, popup, assobio e vibração, mas o chão não reage ao jogador raspando nele).
- Pesquisa: Pac-Man — theartofcode.io "Pac-Man: Personality by Algorithm" (Blinky persegue direto, Pinky corta o caminho à frente, Inky flanqueia pelo outro lado do Caçador, Clyde recua quando chega perto demais — cada fantasma tem um alvo diferente, e é o alvo que faz a personalidade), harlepengren.com e techspot.com (o mesmo mapa de personalidades); usecaddie.app "What Makes Good AI?" ("distinct personalities make AI characters readable" — o jogador lê quem é quem antes de agir — e "good AI is fair and readable"); abratabia.com "Common Enemy AI Patterns" (os arquétipos patroller/flanker/rusher/ambusher — o flanqueador e o emboscador são papéis diferentes, não variações do perseguidor); alpittare.github.io "Survival Arena" (weighted state machine com 8 personalidades — o comportamento nasce de pesos por estado, não de um script só). Lição comum: a personalidade tem que se LER antes de se jogar — a cor e o comportamento têm que dizer quem é quem sem texto — e a IA tem que ser justa e legível: o jogador precisa conseguir prever o que cada inimigo vai fazer e fugir dele.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 👹 Personalidades dos Comedores (D) — ESCOLHIDA: cada Comedor com um jeito próprio de caçar, legível na cor dos olhos e dos chifres (Caçador direto, Emboscador cortando o caminho, Volúvel flanqueando, Tímido que foge e volta). Diversão: alta (a caçada vira leitura — o jogador aprende quem é quem e foge de cada um do jeito certo: do Tímido se enfrenta, do Emboscador se desvia, do Volúvel se protege o flanco). Experiência: alta (cada Comedor tem rosto — a cor dos olhos diz o comportamento antes da perseguição começar; a noite com 3 Comedores vira 3 problemas diferentes, não 3 cópias). Universo: alta (cada Comedor é um pesadelo com um jeito — combina com o bestiário do jogo; o Tímido que foge e volta mais corajoso tem humor e caráter). Novidade: alta (nenhum sistema dava identidade aos inimigos — a pinça distribuía papéis sem rosto). Custo: médio (config + papéis por personalidade + medo com recarga + recolorir + ganchos — tudo em cima da IA que já existe). Desempenho: zero (0 meshes, 0 luzes, 0 partículas novas — só cor). Risco: médio (mexe na IA validada — a pinça e a investida dependiam do papel por índice; mitigado porque o farejo, o roubo, a névoa, o Pó e a Bolha não foram tocados e o teste cobre cada papel).
  2. 🎵 Música por noite (G) — fica no backlog: uma trilha diferente por noite (a Noite 1 calma, a Noite 4 tensa) — o som não é verificável de ouvido no Node, então a validação seria só de código; e a música reativa já dá tensão por perseguição.
  3. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga (N4 780 na hospedada, teto 900).
  4. 🔦 Farol da Agência (A/E) — fica no backlog: um farol de luz quente girando sobre a Agência — bonito e orienta o voo de volta, mas decorativo (a seta-guia e o minimapa já orientam) e é mais um elemento luminoso num céu que já tem muitos.
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinha de poeira ao voar baixo no rasante — quinto sinal do mesmo momento (o rasante já tem chip, popup, assobio e vibração), pouco perceptível e fácil de confundir com o rastro de poeira da loja.
- Decisão: a Ideia 1 — maior diversão + experiência + novidade por custo médio e risco mitigado, categoria D (rotação após o ciclo C/G da Lua Vermelha — a IA não tinha ciclo próprio desde o sinal da pinça), fecha o ponto fraco que o diagnóstico apontou (os Comedores eram idênticos) e dá rosto ao sistema de caçada que os ciclos anteriores construíram (farejo, pinça, sinais, investida). É a ideia 2 da análise do ciclo da Lua Vermelha, que ficava no backlog. A regra que fica: a personalidade tem que se ler antes de se jogar — se o jogador não consegue dizer quem é quem de longe, a personalidade não existe.

## Implementação do ciclo 2026-12-07 — 👹 Personalidades dos Comedores (D)
- FEITO 2026-12-07: PERSONALIDADES (ordem cacador/emboscador/voluvel/timido; Caçador olhos #ff2233 chifres #8a7fd0, Emboscador #ff9a3d, Volúvel #4ad8ff flancoDist 20, Tímido #ffd94a medoDist 10 medoDuracao 3 medoRecarga 4) em sonhos.js; em jogo.js — criarComedor(personalidade) com olhos/chifres na cor da personalidade e campos medoAte/medoProximoAte + ordem por índice em comecarNoite + pontoPrevisto() extraído da pinça + ramo da caçada reescrito por personalidade em atualizarComedores (Caçador direto; Emboscador no ponto previsto; Volúvel no espelho do Caçador a 20u ou no ponto previsto sem Caçador; Tímido direto fora do medo e fugindo 3s a velocidade de patrulha para 15u, sem interceptar e sem roubar, com recarga de 4s) + comentário do sinal da pinça atualizado (o "!" marca interceptador e flanqueador) + estadoIA com personalidade/medo/olhoCor + gancho definirPersonalidade(i, id) + criarAlfa sem mudança (o Alfa é Caçador por padrão); index.html com a linha 👹 na ajuda. Teste de fumaça com 2040 verificações OK em 12/12 rodadas (~42 novas das personalidades: config, ordem por noite, cores dos olhos, Emboscador sozinho interceptando, flanco do Volúvel a +20u com movimento, Volúvel sem Caçador, ciclo completo do medo do Tímido, meshes); GitHub main f5cd7c7; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-personalidades.js com 43/43 verificações em 6/6 execuções (config, ordem por noite, cores, Emboscador, flanco +20u, Volúvel sem Caçador, medo completo, Alfa Caçador, pinça, meshes 780) e regressão da pinça OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55; divergências novas medidas — na hospedada o roubo faz o Comedor recuar 2,2s e patrulhar (o cenário do 2º medo precisa trazer o Comedor de volta para 8u antes da recarga acabar) e o relógio do jogo anda ~32ms por quadro no harness (2 chamadas de performance.now() por quadro). O que mudou para o jogador: cada Comedor agora tem um jeito próprio de caçar — dá para ver pela cor dos olhos quem vai direto, quem corta o caminho, quem flanqueia e quem foge quando chega perto — e a caçada com 2 ou 3 Comedores virou um cerco com papéis fixos, não um enxame igual. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação endureceu o teste (não o jogo) em quatro pontos: (1) o cenário do Tímido media a recarga sem trazer o Comedor de volta — depois do medo ele foge para ~26u, fora do gatilho de caçada, e volta a patrulhar — agora o cenário o traz de volta antes de medir; (2) a seção da Lua Vermelha não limpava as nuvens — uma nuvem sorteada em cima de (0,8,0) escondia o jogador e o Comedor não perseguia a 15u (flake 1/15, mecanismo confirmado) — agora usa limparNuvens(); (3) o cenário principal do rasante não limpava os anéis — um anel a y=5 pagava +2 ⭐ junto com o rasante — agora usa limparAneis(); (4) a seção da Chuva de Estrelas não estacionava o Comedor — o roubo empurrava o jogador 6u para longe e a coleta perdia a estrela (flake ~1/12) — agora o cenário estaciona o Comedor longe antes de voar até a estrela. E o harness da hospedada expôs dois limiares do próprio teste: a rampa suave de velocidade do Comedor e o relógio de ~32ms por quadro. Consequência intencional: o Alfa é Caçador e a investida dele agora vale sempre que ele caça em alcance com a recarga pronta.
- Próximas oportunidades (do diagnóstico do ciclo): 🎵 Música por noite (G), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🏠 O bairro acorda com as entregas, A/H)
- Diagnóstico: o backlog estava vazio; o ponto fraco era o bairro não guardar o progresso da noite — depois de 8 entregas ele parecia o mesmo do começo: as casas eram cenário (o elo fraco que a análise original já tinha apontado — casas intercambiáveis, moradores invisíveis, sem decisões no meio da noite) e o avanço da noite só se lia no HUD. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P2/A — o bairro não reage ao progresso da noite (as entregas não deixam marca no mundo — o jogador não vê o que já fez sem olhar o HUD); (2) P5/G — as noites soam iguais (a música é um loop só, sem variação por noite — a tensão vem da música reativa, não do momento da noite); (3) P3/B — o voo baixo não deixa marca no mundo (o rasante tem chip, popup, assobio e vibração, mas o chão não reage ao jogador raspando nele).
- Pesquisa: o mundo reagindo ao progresso (Hollow Knight — o mundo muda de estado com o avanço do jogador, então o progresso se lê no cenário; thedesignlab.blog — game juice: a iluminação dinâmica confirma as ações do jogador; datafield.dev cap. 8 — o feedback é como o jogo fala com o jogador), marcos como orientação (nextleveldesign.org — o marco global é ímã visual e ponto de orientação, como a Torre do Monumento de BioShock Infinite) e música adaptativa por camada (rottenwifi.com — reservar identidades musicais distintas para escolhas que mudam o entendimento/objetivo/rota; GNOG — o progresso do quebra-cabeça soma camadas). Lição comum: o mundo tem que responder ao que o jogador FEZ, não só ao que ele está fazendo — e a resposta tem que se ler sem texto nem HUD, porque o jogador olha para o bairro, não para os números.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🏠 O bairro acorda com as entregas (A/H) — ESCOLHIDA: cada casa entregue fica com as janelas 1,5x mais quentes e uma poça de luz quente no jardim da frente, com fade de ~1s — no fim da noite o bairro inteiro está aceso. Diversão: alta (o progresso vira recompensa visível a cada entrega — o jogador VÊ o bairro acordando — e a última entrega fecha o quadro). Experiência: alta (a noite tem arco visual: começa escura e termina acesa; o jogador lê o avanço no mundo, sem HUD). Universo: alta (a luz quente é a língua do jogo — janelas âmbar, sonhos dourados, Pirilampo verde-dourado; a casa acordada é a mesma luz que o sonho leva). Novidade: alta (nenhum sistema guardava o progresso no cenário — o bairro era estático a noite toda). Custo: baixo (1 mesh por casa com material próprio + multiplicar o brilho que já existe por casa + resets nos lugares que já existem). Desempenho: baixo (8 meshes, 0 luzes — a poça é um círculo com material básico, invisível até a entrega). Risco: baixo (só brilho por casa — nenhuma regra muda; o perigo escurece por cima do acordar, como já fazia com o brilho base).
  2. 🎵 Música por noite (G) — fica no backlog: uma trilha diferente por noite (a Noite 1 calma, a Noite 4 tensa) — a música reativa já dá tensão por perseguição, e o som não é verificável de ouvido no Node, então a validação seria só de código; segue o principal candidato de áudio.
  3. 🔦 Farol da Agência (A/E) — fica no backlog: um farol de luz quente girando sobre a Agência — bonito e orienta o voo de volta, mas decorativo (a seta-guia e o minimapa já orientam) e é mais um elemento luminoso num céu que já tem muitos.
  4. 🌕 Lua que atravessa o céu (A) — fica no backlog: a lua cruzando o céu durante a noite — o HUD já mostra o tempo da noite, então o movimento seria só cenário em movimento, sem leitura nova para o jogador.
  5. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinha de poeira ao voar baixo no rasante — quinto sinal do mesmo momento (o rasante já tem chip, popup, assobio e vibração), pouco perceptível e fácil de confundir com o rastro de poeira da loja. (Os vaga-lumes do bairro reagindo ao jogador caem no mesmo balde: sinal fraco demais para um ciclo próprio.)
- Decisão: a Ideia 1 — maior diversão + experiência + novidade por custo e risco baixos, categoria A/H (rotação após o ciclo D das Personalidades — o visual não tinha ciclo próprio desde os reflexos), fecha o ponto fraco que o diagnóstico apontou (o bairro não guardava o progresso) e usa a linguagem que o jogo já fala: luz quente = magia e progresso. A regra que fica: o progresso tem que se ler no mundo — se o jogador precisa olhar o HUD para saber o que já fez, o mundo está mudo.

## Implementação do ciclo 2026-12-07 — 🏠 O bairro acorda com as entregas (A/H)
- FEITO 2026-12-07: BAIRRO_ACORDA (brilho 1,5, pocaRaio 3,4, pocaOp 0,14, fade 3) em sonhos.js; em jogo.js — uma poça por casa em criarCasas (CircleGeometry 3,4 com material próprio, no jardim da frente, invisível até a entrega) + acordar/fatorAcordar em atualizarJanelasPerigo (o acordar segue c.entregue com fade 3/s e snap < 0,01; acesa 1,1 × nível × fatorAcordar, morna 0,45 × nível × fatorAcordar, poça 0,14 × acordar × nível; a cadeia zera o acordar ao reabrir a casa) + resets em resetarJanelasPerigo (comecarNoite/voltarMenu/fimDaNoite/fimDaNoiteInfinito) + ganchos em estadoJanelasPerigo (brilhoAcordar, pocaOpMax e, por casa, acordar, pocaOp, pocaVisivel, entregue); index.html com a linha 🏠 na ajuda. Teste de fumaça com 2071 verificações OK em 6/6 rodadas (~31 novas do bairro que acorda: config, baseline, fade no meio do caminho, pausa congelando, brilho 1,65/0,68 e poça 0,14 só na casa entregue, cadeia reabrindo e reacendendo, Noite 2 com Pó, escurecimento na caçada a ~0,41 e volta ao quente, menu e noite nova zerando, censo 753/681 na Noite 1, +8 poças); GitHub main 3dd5a5d; hospedada com edição concluída e confirmada — node --check OK no código exportado (build 2), harness novo teste-hospedada-bairro-acorda.js com 42/42 verificações em 6/6 execuções (config pelo gancho, baseline, fade, pausa, brilho e poça por casa, cadeia, Noite 2 com caçada, menu, noite nova, censos N1 828/N2 842/N4 870) e regressões da cadeia (47/47), colisão (OK), janelas-perigo (24/24), malhas (OK, casas 516) e personalidades (TUDO PASSOU) — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: cada entrega acende a casa — janelas mais quentes e luz no jardim — e no fim da noite o bairro inteiro está aceso; a cadeia apaga a casa até ser entregue de novo; e a casa acordada também escurece quando um Comedor caça ao lado dela. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação achou e corrigiu um bug grave do porte ANTES de validar: o build 1 do builder definiu BAIRRO_ACORDA depois da criação das casas — a poça lia pocaRaio de undefined e a inicialização 3D abortava (o jogo não abria); a primeira verificação do builder declarou "SUCCEEDED" com o jogo quebrado e o problema só apareceu nos attested_over_findings — o build 2 moveu a definição para antes do primeiro uso e o harness prova o boot. E corrigiu o teste (não o jogo) em três pontos: (1) o fade é um lerp 3/s com dt=1/60 por passo — 60 passos dão ~0,95, não o snap; as esperas de fade completo agora usam 100 passos; (2) a tabela vive dentro de startGame() na hospedada — não é global; o harness lê a tabela pelo gancho; (3) no menu o `acesa` exato 1,1 nunca vale — o updateCommon aplica o cintilar ambiente pré-existente (1,1 ± 0,18) por cima do reset; o check do menu agora aceita a banda do cintilar e exige nível 1 e morna 0,45. E endureceu dois harnesses antigos que a regressão expôs: o das janelas do perigo tinha flake de sorteio (o Comedor nasce perto do jogador e a caçada já rola no baseline; o registro da caçada precisa de mais de 2 passos) — agora estaciona o Comedor longe antes do 1º passo e usa 5 passos nos checks de caçada; o das malhas assertava 508 malhas de casas — agora 516 (508 base + 8 poças).
- Próximas oportunidades (do diagnóstico do ciclo): 🎵 Música por noite (G), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Análise de oportunidades — ciclo 2026-12-07 (🎵 Música por noite, G)
- Diagnóstico: o backlog estava vazio; o ponto fraco era as noites soarem iguais — a mesma progressão de 4 acordes em Lá menor, no mesmo andamento, do começo ao fim da campanha: a Noite 1 (calma, primeira vez) soava igual à Noite 4 (lua cheia, 3 Comedores) e à Infinita (a corrida que empurra sem parar); a tensão vinha da música reativa, não do momento da noite — o som não contava em que noite o jogador estava. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P5/G — as noites soam iguais (a música é um loop só, sem variação por noite — a tensão vem da música reativa, não do momento da noite); (2) P2/A — o voo baixo não deixa marca no mundo (o rasante tem chip, popup, assobio e vibração, mas o chão não reage ao jogador raspando nele); (3) P4/E — o farol da Agência não existe (a volta para casa se orienta pela seta-guia e pelo minimapa, mas não há um marco luminoso no céu dizendo "a Agência está aqui").
- Pesquisa: música adaptativa por área (Temtem — gamedeveloper.com: cada lugar tem seu tema, com uma intro curta na chegada e melodias alternadas sobre a mesma progressão, para a música não cansar sem virar outra música; Meltwise, itch.io — cada área com seu som, em vez de um só tema tocado mais alto e mais rápido; Spore — as regras escrevem as notas dentro de escalas e modos, e a fase muda o instrumento e o tom; Creaks — a música se autogera por randomização controlada e nunca se repete igual). Lição comum: a identidade de um lugar (ou de uma noite) se ouve antes de se ver — e a variação tem que viver sobre a mesma progressão, para o jogador reconhecer a música do jogo em qualquer noite.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🎵 Música por noite (G) — ESCOLHIDA: a mesma progressão de 4 acordes transposta para a raiz da noite, com andamento e volume próprios (Noite 1 220 Hz/4000 ms — o tema de hoje, intacto; Noite 2 196 Hz/4600 ms — um tom abaixo, mais lenta e baixa; Noite 3 246,94 Hz/3600 ms; Noite 4 220 Hz/3400 ms com sino agudo de 659,2 Hz por cima; Infinita 174,61 Hz/3200 ms), o pulso grave da tensão transpondo junto pela mesma razão, a troca no início da noite e a abertura apresentando o tema. Diversão: média-alta (a noite ganha clima próprio — a de chuva soa pesada, a de lua cheia brilha, a Infinita empurra — e o jogador sente a noite mudar antes de ver o céu dela). Experiência: alta (a música conta em que noite você está sem texto nem HUD; a abertura apresentando o tema faz a noite parecer um capítulo, não um nível repetido). Universo: alta (a mesma progressão em tons diferentes é a mesma música do jogo em outra luz — como o bairro que acorda com as entregas, mas no ouvido). Novidade: alta (nenhum sistema variava o som por noite — a música reativa varia por perseguição, não por momento). Custo: baixo (uma tabela + transpor o acorde e o pulso que já existem + troca no início da noite). Desempenho: zero (0 meshes, 0 luzes, nenhum arquivo de som — só números em notas que já tocavam). Risco: baixo (nenhuma regra muda; o pulso transpõe pela mesma razão para a tensão nunca sair do tom; com música desligada não há acorde nem pulso).
  2. 🔦 Farol da Agência (A/E) — fica no backlog: um farol de luz quente girando sobre a Agência — bonito e orienta o voo de volta, mas decorativo (a seta-guia e o minimapa já orientam) e é mais um elemento luminoso num céu que já tem muitos.
  3. 🌕 Lua que atravessa o céu (A) — fica no backlog: a lua cruzando o céu durante a noite — o HUD já mostra o tempo da noite, então o movimento seria só cenário em movimento, sem leitura nova para o jogador.
  4. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinha de poeira ao voar baixo no rasante — quinto sinal do mesmo momento (o rasante já tem chip, popup, assobio e vibração), pouco perceptível e fácil de confundir com o rastro de poeira da loja.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga (N4 870 na hospedada, teto 900).
- Decisão: a Ideia 1 — maior experiência + universo + novidade por custo e risco baixos, categoria G (rotação após o ciclo A/H do bairro que acorda — o áudio não tinha ciclo próprio desde o trovão), fecha o ponto fraco que o diagnóstico apontou (as noites soavam iguais) e é a ideia 2 da análise do ciclo do bairro que acorda, que ficava no backlog. A regra que fica: a noite tem que se ouvir — se o jogador fecha os olhos e não sabe em que noite está, a música está muda.

## Implementação do ciclo 2026-12-07 — 🎵 Música por noite (G)
- FEITO 2026-12-07: MUSICA_NOITES (Noite 1 "Primeira Noite" 220/4000/0,045 sem brilho; Noite 2 "Noite de Chuva" 196/4600/0,038; Noite 3 "Noite de Vento" 246,94/3600/0,045; Noite 4 "Noite de Lua Cheia" 220/3400/0,05 com brilho; Infinita "Noite Infinita" 174,61/3200/0,05) em sonhos.js; em jogo.js — tocarAcorde transpondo o loop por raiz/220 com sino agudo (nota mais alta ×2, sine 0,015) só com brilho + definirMusicaNoite(n, inf) com trava (0→1, 99→4) reiniciando acordeIdx e o timer no andamento novo + estadoMusicaNoite/acordeAgora + iniciar/setConfig usando musicaCfg.intervalo + pulso da tensão em tensao() transposto por raiz/220 + troca em comecarNoite (modoInfinito? 0 : noiteAtual) e volta ao tema de casa em voltarMenu + tema na abertura da noite + estadoMusica estendido; index.html com a linha 🎵 na ajuda. Teste de fumaça com 2102 verificações OK em 6/6 rodadas (~31 novas da música: tabela, tema por noite, transposição do acorde e do pulso, sino, Infinita, volta ao menu, música desligada, gancho direto com travas, meshes, HTML); GitHub main 96d9412; hospedada com edição concluída e confirmada — node --check OK no código exportado, harness novo teste-hospedada-musica-noite.js com 54/54 verificações em 3/3 execuções (tabela, tema por noite, progressão dos 4 acordes e volta ao 1º, transposição do acorde e do pulso, sino, Infinita, menu, música desligada, travas, abertura com o tema, 0 malhas novas) e regressões do trovão (32/32), malhas, celebração, meteoros e personalidades OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: cada noite agora tem sua música — a de chuva é mais lenta e grave, a de vento mais rápida, a de lua cheia brilha com o sino por cima, a Infinita empurra sem parar — e a abertura da noite apresenta o tema dela; o menu volta ao tema calmo da Noite 1. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação achou que na hospedada NÃO havia loop de acordes — a música era só um drone contínuo de 3 notas; o builder fez o startMusic rodar o loop de acordes que o pedido (e a versão de arquivos) define como a música do jogo — na hospedada a mudança é maior que uma transposição: a música passa a existir como loop. E corrigiu o teste (não o jogo) em dois pontos: (1) a mensagem do check do pulso da Noite 2 dizia [49.09, 73.62], mas o valor certo é [49, 73.42] (55×196/220 é 49,0 exato); (2) o harness da Lua Vermelha esperava 8 usos de *lvVelF, mas o flanco do Volúvel (ciclo das Personalidades, posterior ao harness) é o 9º — o jogo está certo e o harness agora espera 9; lua-vermelha, meteoros e personalidades verdes depois da correção.
- Próximas oportunidades (do diagnóstico do ciclo): 🔦 Farol da Agência (A/E), 🌕 Lua que atravessa o céu (A), 💨 Poeira ao raspar o chão no rasante (A/B), 🏠 fundir as casas por material (I), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (🎵 Música por noite, categoria G)
- O ponto fraco: todas as noites tocavam o mesmo loop de acordes — a Noite 1 calma e a Noite 4 de lua cheia soavam iguais, e a música não contava em que noite você estava.
- A solução: MUSICA_NOITES em js/sonhos.js (5 temas, mesma progressão transposta) + definirMusicaNoite/estadoMusicaNoite em js/jogo.js; a troca acontece no início de cada noite e o tema de casa volta no menu. O pulso grave da tensão transpõe junto, então perigo e música continuam no mesmo tom.
- Limite honesto: o som real nunca foi ouvido nos testes (Node não tem AudioContext) — só ritmo, contagem e transposição foram verificados. O ouvido do Isaac no celular é o teste que falta.

## Análise de oportunidades — ciclo 2026-12-07 (🧹 HUD enxugado, E)
- Diagnóstico: o backlog estava vazio e a prioridade era a Missão 02, Fase B — o primeiro item dela a ser feito era o HUD, porque era um defeito concreto e visível, não um gosto: a linha única do HUD não quebrava — numa noite cheia (lua cheia, vento, evento, especial, corrente, anel, segredo, combo, bolha...) a soma dos chips passava da largura do celular e os botões de foto/pausa, últimos da fila, saíam da tela. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P4/E — o HUD estoura a tela e empurra os botões para fora (a linha única sem quebra, com 17 itens, não cabe num celular em retrato numa noite cheia); (2) P4/E — três chips permanentes em 0 (corrente "🌬️ 0/3", anel "💍 0", segredo "🔍 0/3") ocupam a tela o começo inteiro da noite sem dizer nada que o céu não dissesse; (3) P2/A — o chip do rasante não tinha a pílula de vidro nem a cor dos outros chips (era o único fora da linguagem visual da interface).
- Pesquisa: HUD mínimo viável (strayspark.studio — sempre visível × contextual × sob demanda: "cada elemento do HUD compete pela atenção do jogador — só entra o que justifica estar sempre na tela"); envyui.com ("mostre menos do que você acha" — para cada item, pergunte se o jogador age com ele nos próximos segundos; o que sai pode aparecer só quando muda); lacnova.com (corte a lista pela metade; mostre só o que importa agora; agrupe o relacionado num canto); aigamedev.ai (mostre só quando precisa — sistemas que o jogador ainda não conheceu ficam escondidos até serem apresentados); aslain.dev (vital sempre visível, contextual quando precisa, resto no menu). Lição comum: a tela do celular é pequena demais para tudo ao mesmo tempo — o HUD tem que ter prioridade, não volume.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🧹 HUD em duas fileiras com prioridade (E) — ESCOLHIDA: linha principal curta e fixa (noite, tempo, ⭐, entregas, vidas + espaço elástico + foto/pausa à direita) e linha contextual menor, mais apertada e com quebra de linha. Diversão: média (não muda regra, mas tira a frustração de não achar a pausa numa noite cheia). Experiência: alta (os botões nunca mais saem da tela; a tela respira; o jogador lê o vital num relance e o resto só quando existe). Universo: alta (mesma linguagem — pílulas de vidro, mesma paleta, sem elemento novo). Novidade: baixa (é arrumação, não sistema novo — e é isso que a Fase B pede). Custo: baixo (HTML + CSS + 3 regras de display). Desempenho: zero (0 meshes, 0 luzes; o fade é só opacidade). Risco: baixo (nenhuma regra muda; os chips continuam com as mesmas regras de aparecer/sumir, só mudam de fileira).
  2. 🔢 Contadores só quando contam (E) — PARTE DA ESCOLHIDA: corrente/anel/segredo escondidos em 0, aparecendo na primeira coleta (a abertura da noite já anuncia os segredos; correntes e anéis se apresentam sozinhos no céu). Experiência: alta (tira 3 chips permanentes do começo da noite); custo e risco: baixos (3 condições em atualizarHUD); o único custo é perder o "lembrete" do total 0/3 — aceito, porque a abertura anuncia e o céu mostra.
  3. 🎨 Logotipo da tela inicial (A) — fica no backlog: emblema desenhado por código (lua + entregador + sonho), como os ícones do PWA — impacto alto na primeira impressão, mas só na primeira tela, não durante o jogo; custo e risco médios (canvas novo no menu); é mais Fase F (abertura) que Fase B.
  4. ⏱️ Relógio fundido na barra de tempo (E) — fica no backlog: o "2:00" sai da linha e vive dentro da barra — libera um chip permanente, custo baixo, risco baixo, mas o ganho é de um chip só.
  5. ✨ Animação de entrada dos chips (A/E) — PARTE DA ESCOLHIDA: fade curto de opacidade quando o chip aparece (só transform/opacidade, barato no celular) — polimento, não resolve o estouro sozinho, mas faz o HUD "respirar" em vez de piscar.
- Decisão: a Ideia 1, com a 2 e a 5 como partes da mesma melhoria "HUD enxugado" — um defeito concreto resolvido com a linguagem que o jogo já fala. A regra que fica: o HUD tem prioridade, não volume — se um chip não diz nada que o mundo não diga, ele espera a vez dele.

## Implementação do ciclo 2026-12-07 — 🧹 HUD enxugado (E)
- FEITO 2026-12-07: index.html com .hud-linha.hud-principal (noite, tempo, ⭐, entregas, vidas + .hud-espaco + btn-foto/btn-pausa) e .hud-linha.hud-contexto (12 chips); style.css com .hud-contexto (gap 6px, 13px, flex-wrap: wrap), .hud-espaco (flex: 1), #hud-rasante na pílula e com cor #7fb8ff, chip-entra (só opacidade, 0,3s) e prefers-reduced-motion desligando a animação; js/jogo.js com as três regras novas em atualizarHUD (corrente com correntesNoite > 0, anel com aneisNoite > 0, segredo com segredosNoite > 0 && segredos3d.length > 0); teste de fumaça com 2194 verificações OK em 6/6 rodadas (~56 novas do HUD: estrutura das duas fileiras, CSS, contadores escondidos em 0, aparecendo na 1ª coleta, segredo sumindo com os 3, noite nova escondendo os 3 de novo; 3 checks antigos atualizados para o novo comportamento e 2 endurecidos com o display). GitHub main 3a29bac; hospedada com edição concluída e confirmada — node --check OK no código exportado, harness novo teste-hospedada-hud-enxugado.js com 68/68 verificações em 3/3 execuções (estrutura, CSS, regras no fonte, comportamento ao vivo, 0 malhas novas) e regressões de malhas (33/33), corrente-tolerância (32/32), arrasto (36/36) e farejo (42/42) OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: a tela do voo ficou limpa — só o vital no topo, os botões de foto e pausa sempre ao alcance, os chips do momento numa segunda linha que desce quando precisa e os contadores aparecendo só quando começam a contar. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação julgou no fonte os dois "problemas sérios" do audit do builder: (1) o chip do rasante "sem a cor pedida" estava errado — #rasanteChip .v{color:#7fb8ff;} já existia na hospedada (o audit lia só o span, sem olhar a regra CSS); (2) a principal "não conter só o vital listado" era adaptação legítima — a hospedada nunca teve chip de noite nem de vidas no topo (a noite aparece no botão CONTINUAR e as vidas na barra da Infinita), então o vital de lá é tempo/entregas/moedas/mochila e a principal continua curta e fixa, que é o que a missão pedia. E o harness achou e corrigiu um artefato do próprio stub (textContent numérico não vira string sozinho — a leitura agora usa String(), como o DOM real), não do jogo.
- Próximas oportunidades (do diagnóstico do ciclo): 🎨 Logotipo da tela inicial (A — Fase B), ⏱️ Relógio fundido na barra de tempo (E — Fase B), 🔦 Farol da Agência (A/E), 🌕 Lua que atravessa o céu (A), 💨 Poeira ao raspar o chão no rasante (A/B), 🏠 fundir as casas por material (I), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (🧹 HUD enxugado, categoria E)
- O ponto fraco: a linha única do HUD não quebrava — numa noite cheia os botões de foto/pausa saíam da tela, e três contadores em 0 ocupavam a tela o começo inteiro da noite.
- A solução: duas fileiras com prioridade em index.html/style.css (principal fixa com o vital + botões; contextual com quebra de linha) + as três regras de display em atualizarHUD (corrente/anel/segredo só depois da 1ª coleta) + fade de entrada só de opacidade.
- Limite honesto: a quebra de linha foi verificada no CSS e na estrutura, não vista acontecendo numa tela estreita de verdade — o layout real em retrato ainda precisa do teste no celular do Isaac.

## Análise de oportunidades — ciclo 2026-12-07 (🌕 Lua que atravessa o céu, A)
- Diagnóstico: o backlog estava vazio e a rotação pedia categoria A depois de dois ciclos E seguidos (relógio, menus com vida). Três pontos em categorias diferentes, por prioridade do Isaac: (1) P2/A — a lua é o único objeto do céu que não se mexe: estrelas cintilam, nuvens derivam, estrelas cadentes cruzam, a alvorada esquenta o domo, e a lua fica pregada no mesmo ponto a noite inteira — num céu vivo, o objeto parado se lê como congelado, não como relógio; (2) P4/E — da Fase B só resta a auditoria de "telas numa só linguagem" (os tokens, painéis e botões já foram unificados nos ciclos anteriores; o que resta é conferir as telas uma a uma — trabalho de auditoria, não de uma melhoria perceptível só); (3) P2/A — o voo baixo não deixa marca no mundo (o rasante tem chip, popup, assobio e vibração, mas o chão não reage ao jogador raspando nele).
- Pesquisa: lua como relógio (wiki.sasgaming.net/wiki/Minecraft:Moon — a lua nasce no leste e atravessa o céu para o oeste conforme a noite passa, e o jogador lê o tempo nela; o céu é o relógio que não precisa de HUD); movimento celeste mapeado do tempo (issazbb.artstation.com — a rotação da lua é mapeada do tempo da noite, com faixas separadas para depois do anoitecer e antes do amanhecer). Lição comum: o corpo celeste mais visível do céu é o relógio que o jogador não precisa procurar — ele olha para o céu o tempo todo voando.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🌕 Lua que atravessa o céu (A) — ESCOLHIDA: a lua nasce no leste, sobe até o alto no meio da noite e se põe no oeste, no mesmo progresso do relógio do HUD (1 − tempoRestante/cfg.tempo), com o halo viajando junto; congela na pausa/modo foto/festa; recomeça a cada noite e a cada onda da Infinita. Diversão: média (não muda regra, mas a noite ganha um arco visível — o jogador sente o tempo passar sem olhar o número). Experiência: alta (a leitura do tempo sai do HUD e vai para o mundo; a lua baixa no oeste avisa o amanhecer sem texto). Universo: alta (a lua é a protagonista de dois eventos — cheia e vermelha — e agora ela se move como lua, não como adesivo no céu). Novidade: média (o céu já se movia em tudo menos na lua — é fechar o círculo, não inventar um sistema). Custo: baixíssimo (uma config + uma função de posição + duas chamadas). Desempenho: zero (0 meshes, 0 luzes; só uma posição por frame). Risco: baixo (só posição; escala e cor são de outros sistemas e não mudam; o arco cabe dentro do domo com folga).
  2. 🖼️ Auditoria de "telas numa só linguagem" (E) — fica no backlog: o último item nomeado da Fase B — conferir as 10 telas uma a uma contra os tokens (paleta, botões, painéis, títulos) e corrigir o que destoar. Experiência: média (só aparece onde houver inconsistência — e os ciclos anteriores já unificaram o grosso); é trabalho de auditoria, e a rotação pede A neste ciclo.
  3. 💨 Poeira ao raspar o chão no rasante (A/B) — fica no backlog: nuvenzinha de poeira ao voar baixo no rasante — quinto sinal do mesmo momento (o rasante já tem chip, popup, assobio e vibração), pouco perceptível e fácil de confundir com o rastro de poeira da loja.
  4. 🔦 Farol da Agência (A/E) — fica no backlog: um farol de luz quente girando sobre a Agência — bonito e orienta o voo de volta, mas decorativo (a seta-guia e o minimapa já orientam) e é mais um elemento luminoso num céu que já tem muitos.
  5. 🏠 Fundir as casas por material (I) — fica no backlog: maior economia restante de meshes, mas invisível para o jogador, de risco alto e ciclo dedicado; o teto tem folga (N4 870 na hospedada, teto 900).
- Decisão: a Ideia 1 — reavaliação da objeção antiga: a lua tinha sido adiada duas vezes com "o HUD já mostra o tempo, então seria só cenário". A reavaliação é que a objeção errava o ponto em dois sentidos: (1) a leitura nova não é o número — é o tempo lido no mundo, sem desviar o olhar do voo; (2) o objeto parado num céu vivo não é neutro — ele se lê como congelado, e fechar esse círculo é o que faltava para o céu parecer vivo por inteiro. Maior experiência + universo por custo e risco mínimos, categoria A (a rotação pedida), e o último candidato visual barato do backlog.
- Reavaliação registrada: a ideia 1 estava no backlog desde o ciclo da Música por noite com a nota "fica no backlog: o HUD já mostra o tempo" — a nota fica corrigida por esta análise (o céu agora conta o tempo sem o HUD) e a ideia sai do backlog como feita.

## Implementação do ciclo 2026-12-07 — 🌕 Lua que atravessa o céu (A)
- FEITO 2026-12-07: VISUAL.lua.arco {x:135, yBase:18, yTopo:96, z:-110} em sonhos.js; em jogo.js — atualizarLua(p) (clamp 0–1, ang=π·p, x=135·cos, y=18+78·sin, z=-110, halo copiando a posição) + chamada no loop após atualizarCeu(1 − frac) + atualizarLua(0) em comecarNoite + ganchos luaPos/luaHaloPos/luaProgresso em estadoCeu; index.html com a linha 🌕 na ajuda. Teste de fumaça com 2277 verificações OK em 6/6 rodadas (14 novas da lua: arco, nascer/meio/poente, dentro do domo, progresso, halo junto, movimento entre frames, pausa congelando, noite nova recomeçando, lua cheia com escala 1,6 E lua no alto); GitHub main d2521dc; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-lua-ceu.js com 29/29 verificações em 3/3 execuções (fonte, arco ao vivo, halo, movimento, pausa, noite nova, lua cheia, divergências, censo de meshes intacto 828 → 828, 0 malhas novas) e regressões do relógio (31/31), logotipo (36/36), HUD enxugado (69/69), malhas, trovão (32/32) e lua-vermelha OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55; divergência nova medida — a lua é criada em (-85, 72, -120) na hospedada, não (95, 62, -110) como nos arquivos, e o menu não muda. O que mudou para o jogador: a lua agora atravessa o céu durante a noite — nasce no leste, fica no alto no meio da noite e se põe no oeste no amanhecer — e a ajuda do menu ensina a leitura. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação corrigiu o harness (não o jogo) em dois pontos: (1) o censo media o menu (828) contra a Noite 4 (870) — a diferença de 42 é exatamente os 3 Comedores da Noite 4, e a medida certa é no mesmo estado nas duas pontas; (2) o check da lua cheia na Noite 4 esperava y=96 com 60s restantes, mas a Noite 4 dura 140s — o meio dela é com 70s restantes, e lá o y é 96,0 exato.
- Próximas oportunidades (do diagnóstico do ciclo): 🖼️ Auditoria de "telas numa só linguagem" (E — o último item da Fase B), 💨 Poeira ao raspar o chão no rasante (A/B), 🔦 Farol da Agência (A/E), 🏠 fundir as casas por material (I), vaga-lumes do bairro reagem ao jogador (A/C), toque especial na vitória da Noite 4 (E/H), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (🌕 Lua que atravessa o céu, categoria A)
- O ponto fraco: a lua era o único objeto do céu que não se mexia — estrelas cintilam, nuvens derivam, estrelas cadentes cruzam, a alvorada esquenta o domo, e a lua ficava pregada no mesmo ponto a noite inteira.
- A solução: VISUAL.lua.arco em js/sonhos.js + atualizarLua(p) em js/jogo.js, chamada no loop com o mesmo progresso do relógio do HUD e zerada no início de cada noite; o halo viaja junto e a escala/cor da lua cheia e da lua vermelha não mudam.
- Limite honesto: o arco da lua foi verificado no código e nos números (posição, progresso, halo, pausa, censo), não visto numa tela de verdade — o movimento ao vivo no céu continua pendente do teste no celular do Isaac.

## Análise de oportunidades — ciclo 2026-12-07 (📦 ENTREGAR legível, C/E)
- Diagnóstico: a Fase B acabou e o loop entrou na Fase C (jogabilidade) da Missão 02. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P3/C — o botão ENTREGAR é uma falsa affordance: o `casaPerto` do loop é só distância (janela a <7u com pedido pendente) e não olha a mochila — a dica e o botão convidam a entregar mesmo sem o sonho, e o jogador só descobre que falta o sonho ao apertar (a mensagem existe, mas chega depois do toque, não antes); (2) P3/D — a perseguição nunca foi auditada por justiça depois das personalidades, da investida do Alfa e da Lua Vermelha: é preciso verificar se existe caçada injusta (nascimento em cima do jogador, roubo durante a festa, perseguidor mais rápido que o cruzeiro sem fuga); (3) P1/I — o inventário de áudio da hospedada nunca foi auditado por dentro (a música reativa, o trovão e os sons da noite podem não existir lá como nos arquivos — achado aberto desde o ciclo da Música por noite).
- Pesquisa: affordances (alehhaiko.com — "não apresente elementos como interativos se eles não respondem à ação"; "opções indisponíveis precisam ser reconhecíveis"; "affordances precisam permitir ação confiante sem domínio prévio"); Nielsen (jakobnielsenphd.substack.com — três padrões para o comando inativo: aparência ativa com erro ao clicar, estado visivelmente desabilitado com explicação, ou esconder; 60% preferem o botão sempre clicável com feedback claro do que falta e recuperação em um passo); Ready HUD 1.3 (itch.io — o estado "blocked" da interação carrega o motivo da indisponibilidade, "Requires a recovery tool"); construct.net ("cada ação deve ter uma reação, mesmo que seja para indicar que não pode ser interagida no momento — visual e áudio"). Lição comum: o botão que cobra um pré-requisito precisa LER o pré-requisito antes de convidar — a informação do que falta e de como recuperar pertence ao rótulo, não ao erro depois do toque.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 📦 ENTREGAR legível (C/E) — ESCOLHIDA: sem o sonho na mochila, a dica nomeia o sonho que falta e manda voltar à Agência e o botão fica apagado (cinza-azulado, opacidade 0,7, dica sem pulo); com o sonho, tudo como era; o toque continua mostrando a mensagem de sempre. Diversão: média (não cria diversão nova, tira uma frustração — e frustração removida é diversão que sobra). Experiência: alta (o novato entende o que fazer sem apertar para descobrir — a pergunta central da Fase C). Universo: alta (a mochila É a mecânica da entrega; o botão passar a lê-la é coerência, não novidade). Novidade: baixa (é UX padrão, não invenção — mas é nova neste jogo, onde o botão era o único convite que não lia o estado). Custo: baixíssimo (duas flags no loop + texto + estilos inline; 0 meshes). Desempenho: zero. Risco: baixíssimo (nenhuma regra muda; o toque de fallback continua igual).
  2. 🛡️ Zona segura na Agência (C/D) — fica no backlog: os Comedores não caçam nem roubam num raio da Agência — o recarregamento vira refúgio de verdade. Experiência: média (o recarregamento hoje é instantâneo ao passar perto, então o refúgio só valeria para quem para para pensar); risco: médio (muda regra de caçada, abre acampamento na Agência e mexe no equilíbrio da Lua Vermelha).
  3. 🎉 Toque especial na vitória da Noite 4 (E/H) — fica no backlog: a última noite da campanha ganha uma celebração própria ("Campanha completa!"). Experiência: média-alta, mas momento raro (só quem termina a Noite 4 vê) e a celebração da vitória já existe para toda noite — o ganho marginal é pequeno.
  4. 🔍 Inventário de áudio da hospedada (I/G) — fica no backlog: auditar por dentro se a música reativa, o trovão e os sons da noite existem na hospedada como nos arquivos. É auditoria, não melhoria perceptível — e se não achar nada faltando, o ciclo entrega "nada mudou"; vale como ciclo de auditoria, não como este.
  5. 🔦 Farol da Agência (A/E) — fica no backlog: decorativo (a seta-guia, o minimapa e a luz do sonho já orientam a volta) — descartado pela terceira vez pelo mesmo motivo.
- Decisão: a Ideia 1 — o defeito é concreto, verificado no código (o `casaPerto` ignora a mochila nas duas versões), ataca o item nomeado da Fase C ("clareza do objetivo"), tem o maior ganho de experiência por custo e risco mínimos, e a auditoria de justiça (ideia 2 na forma de auditoria, não de mudança) foi feita junto e concluiu que a caçada é justa — sem precisar mudar regra nenhuma.

## Implementação do ciclo 2026-12-07 — 📦 ENTREGAR legível (C/E)
- FEITO 2026-12-07: em js/jogo.js — temSonhoPerto/faltaSonho no loop (a dica vira "🧳 Falta o sonho de <nome> — volte à Agência" sem o sonho, com fundo/cinza e sem pulo; o botão ganha o gradiente #7b8aa8→#4a5878 e opacidade 0,7) + gancho janelaDe só para o teste; teste de fumaça com 2320 verificações OK (24 novas do ENTREGAR legível: com/sem sonho, dica e botão nos dois estados, toque sem o sonho, recarregar e voltar, longe das casas, dourado sem o sonho, standalones; 9/10 rodadas OK — a falha é o flake da fanfarra na seção da Celebração, sem relação com o ciclo); GitHub main 85279f8; hospedada com edição concluída e confirmada — node --check OK no código extraído, harness novo teste-hospedada-entregar-legivel.js com 39/39 verificações em 2/2 execuções (fonte, CSS, comportamento ao vivo com/sem sonho, toque, recarregar e voltar, longe das casas, censo de meshes intacto 828 → 828, 0 malhas novas) e regressões do HUD enxugado, telas-linguagem, malhas e colisão OK — verificação própria do ciclo principal, não só do builder; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55; divergências novas medidas — na hospedada o jogador nasce a 8,5u da Agência e o recarregamento pede dAg < 6,5 (a mochila só enche ao encostar na Agência, não ao nascer) e o botão ouve 'pointerdown', não 'click'. O que mudou para o jogador: perto de uma casa sem ter o sonho dela, o jogo diz na hora qual sonho falta e onde buscar, em vez de deixar apertar para descobrir. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a validação expôs um flake pré-existente na seção da Celebração (1 em 10 rodadas): a fanfarra marcou +2 em vez de +1 — a 3ª entrega coincidiu com uma subida de título ou a conclusão do Desafio Diário, que também tocam vitória. O jogo está certo e o teste não isola a fanfarra da festa (o check deveria ler a fanfarra logo antes da 3ª entrega, não antes da 1ª) — candidato P1/I para um ciclo futuro.
- Próximas oportunidades (do diagnóstico do ciclo): 🔧 isolar a fanfarra da festa no teste (I/P1 — flake 1/10 com mecanismo confirmado), 🔍 inventário de áudio da hospedada (I/G), 🎉 toque especial na vitória da Noite 4 (E/H), 🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (📦 ENTREGAR legível, categoria C/E)
- O ponto fraco: a dica e o botão ENTREGAR acendiam perto de qualquer casa com pedido pendente, mesmo sem o sonho na mochila — o jogador voava até a casa e só descobria que faltava o sonho ao apertar. A seta-guia, a luz do sonho e o marcador já filtravam pela mochila; só o botão não lia o estado que ele mesmo cobra.
- A solução: duas flags no loop (temSonhoPerto/faltaSonho) — sem o sonho, a dica nomeia o sonho que falta e manda voltar à Agência e o botão fica apagado; com o sonho, os textos e cores de sempre; o toque continua mostrando a mensagem de sempre (o botão não foi desabilitado).
- Auditoria de justiça da perseguição (feita junto, sem mudança de regra): a caçada é justa — nascimentos longe da Agência (~68u), festa com Comedores congelados, aviso do Pirilampo a 26u antes do gatilho de 20u, rugido + música + olhos telegrafando a caçada, cruzeiro 13,5 > perseguição 10,6, invulnerabilidade de 2,5s após o roubo. O único ponto macio é a Lua Vermelha (13,78 contra 13,5 na Asa Nv.1), mas é o evento de risco anunciado e o turbo escapa.
- Limite honesto: a dica apagada foi verificada no código e nos números (texto, cor, opacidade, animação, toque, recarregar), não vista numa tela de verdade — a leitura ao vivo numa tela estreita continua pendente do teste no celular do Isaac.

## Análise de oportunidades — ciclo 2026-12-07 (🖐️ Multi-toque do joystick, B)
- Diagnóstico: a Fase C acabou (ENTREGAR legível + perseguição auditada como justa) e o loop entrou na Fase D (controles mobile) da Missão 02 — a primeira auditoria completa de controles desde o voo refeito. Três pontos em categorias diferentes, por prioridade do Isaac: (1) P1/B — o fim do joystick é global: o `touchend` na janela chama `fimJoy()` sem checar o identifier, então soltar o TURBO (ou o PÓ) com o segundo polegar zera `joy.dx/dy` e o avião para de virar até o jogador tocar de novo na base; o `touchmove` já filtra pelo id — o `touchend` não — e o `touchcancel` nem é ouvido, então um toque interrompido pelo sistema deixa o joystick preso no último rumo; (2) P4/E — em paisagem baixa a coluna de botões cobre o minimapa: a coluna tem ~266px (▲ 40 + PÓ 38 + TURBO ~40 + ENTREGAR 84 + ▼ 40 + gaps) e o mapa vive em top 96px com 92px de altura — o ▲ sobrepõe o círculo em telas de ~411px de altura e o TURBO junto em telas de ~360px (retrato está limpo: a coluna termina em H−336 e o mapa em 250px); (3) P1/I — o flake da fanfarra na seção da Celebração (1 em 10 rodadas, mecanismo confirmado no ciclo do ENTREGAR legível: a 3ª entrega coincide com subida de título ou conclusão do Desafio Diário e a fanfarra marca +2 em vez de +1 — o jogo está certo, o teste não isola a fanfarra da festa).
- Pesquisa: multi-toque em joysticks virtuais (goodfirstissue.org — o mesmo defeito documentado num joystick virtual: "when the second finger lifts, onUp sets tracking = false and sends (0, 0), while the first finger is still down... the player's character stops dead until they lift and touch again"; simplified.media — Pointer Events com pointerId estável por contato, "track each finger by that ID", e "treat pointercancel as a first-class ending, identical to pointerup"; bugnet.io — "Handle each touch independently by its identifier... so simultaneous stick and button presses both register"). Lição comum: o controle pertence ao dedo que o iniciou — o fim de qualquer outro dedo não pode encerrar o gesto, e o cancelamento é um fim como outro qualquer.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🖐️ Multi-toque do joystick (B) — ESCOLHIDA: o fim só vale para o dedo piloto (identifier), o touchstart na base não deixa o 2º dedo roubar o id (vivacidade em e.touches) e o touchcancel solta. Diversão: alta (tirar a frustração de perder a direção a cada toque é diversão que sobra — e o Isaac já disse que não consegue pilotar bem). Experiência: alta (o gesto de dois polegares — pilotar + apertar botão — é o gesto básico do jogo no celular; hoje ele se autodestrói). Universo: alta (não muda regra nenhuma, só faz o controle cumprir o que promete). Novidade: baixa (é correção de bug, não invenção — mas é o bug com maior impacto perceptível da auditoria). Custo: baixíssimo (uma guarda + uma checagem + um ouvinte; 0 meshes). Desempenho: zero. Risco: baixíssimo (o caminho do piloto não muda; só os fins de outros dedos deixam de interferir).
  2. 🗺️ Coluna de ações cobre o minimapa em paisagem (E) — fica no backlog: medir o overlap em retrato/paisagem e reposicionar (mapa mais alto ou coluna mais compacta em paisagem baixa). Experiência: média (só em paisagem baixa, e o mapa tem pointer-events none — o botão cobre, mas não bloqueia o toque); custo médio (decisão de layout, sem teste real em tela).
  3. 👆 ENTREGAR/PÓ no `pointerdown` em vez de `click` (B) — fica no backlog: o botão responderia ao tocar, não ao soltar o dedo. Experiência: baixa-média (o atraso do click moderno é pequeno com viewport travado); risco: médio (duplo disparo se os dois ouvintes conviverem — precisa trocar, não somar).
  4. 🎯 Joystick flutuante (B) — fica no backlog: a base aparece onde o polegar pousa na metade esquerda, em vez de exigir acertar os 124px fixos. Experiência: média (mais tolerante para o novato); custo: médio e risco médio (muda o gesto que o jogador já aprendeu; sem teste real em tela, não dá para validar a ergonomia).
  5. 🔧 Isolar a fanfarra da festa no teste (I) — fica no backlog: o check deveria ler a fanfarra logo antes da 3ª entrega, não antes da 1ª. É correção de teste (o jogo está certo), sem efeito perceptível para o jogador — e o ciclo da Fase D pede um defeito do jogador, não do teste.
- Decisão: a Ideia 1 — o único defeito P1 da auditoria, com o maior ganho de experiência por custo e risco mínimos, e o primeiro item nomeado da Fase D; a pesquisa descreve o defeito exato deste jogo, não um parente distante. As ideias 2–4 ficam como os próximos itens da Fase D (o overlap já medido, o pointerdown e o joystick flutuante); a ideia 5 continua como P1 de teste.

## Implementação do ciclo 2026-12-07 — 🖐️ Multi-toque do joystick (B)
- FEITO 2026-12-07: em js/jogo.js — guarda de piloto vivo no touchstart da base (ignora o 2º toque enquanto o id do piloto estiver em e.touches; se ele sumiu sem touchend, um toque novo pode assumir) + fimJoy com checagem de identifier (só o dedo piloto solta; mouseup sem changedTouches sempre vale) + touchcancel registrado como fim + joy.id zerado ao soltar; teste de fumaça com 2332 verificações OK em 3/3 rodadas (12 novas do multi-toque: soltar o 2º dedo não mata, movimento do 2º dedo ignorado, piloto continua no controle, touchcancel do outro dedo não solta e do piloto solta, touchend do piloto solta com o knob no centro, pegada seguinte funciona, standalones); prova de sensibilidade — contra o código antigo, exatamente os 5 checks de comportamento falham (joyDx=0.00 ao soltar o 2º dedo, o movimento do 2º dedo assume o joystick); GitHub main 8c10147; hospedada com edição concluída e confirmada — node --check OK, harness novo teste-hospedada-joystick-multitoque.js com 30/30 verificações em 3/3 execuções (fonte, knob ao vivo, roubo, cancelamento, vivacidade, voo de verdade com eventos reais — vel > 3 segurado e freio ao soltar — censo de meshes intacto 828 → 828, 0 malhas novas) e regressões da colisão (46/46), arrasto (36/36), entregar-legivel (39/39) e malhas (33/33) OK — verificação própria do ciclo principal, não só do builder; prova de sensibilidade — sem a guarda, o harness falha exatamente nos 6 checks do roubo; adaptações: na hospedada o joystick é Pointer Events (não Touch Events) — o fim (joyEnd) já comparava o pointerId e o roubo vivia só no pointerdown da base, então a correção foi a guarda com joyToques (ids ativos no document) e o pointercancel já estava registrado; divergências preservadas — id 'juventude', gatilho 16u, Festa #b78bff, 12 postes, câmera 4,2, estatísticas só na sessão, áudio em funções livres, turbo ×1,55. O que mudou para o jogador: segurar o joystick com um polegar e apertar TURBO, PÓ ou ENTREGAR com o outro não mata mais a direção — o avião continua virando enquanto o botão é apertado. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a auditoria da Fase D mediu o overlap da coluna de botões com o minimapa em paisagem baixa (achado registrado na AUDITORIA.md como próximo item da Fase D) e confirmou o que já estava certo: zona morta 0,12 com reescalonamento, knob dentro da base no curso máximo, alvos de toque ≥44px, safe-area respeitada nos dois cantos.
- Próximas oportunidades (do diagnóstico do ciclo): 🗺️ Coluna de ações cobre o minimapa em paisagem (E — o achado desta auditoria), 👆 ENTREGAR/PÓ no `pointerdown` (B), 🎯 Joystick flutuante (B), ↕️ ▲ e ▼ juntos na coluna (B), 🔧 isolar a fanfarra da festa no teste (I/P1), 🔍 inventário de áudio da hospedada (I/G), 🎉 toque especial na vitória da Noite 4 (E/H), 🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (🖐️ Multi-toque do joystick, categoria B)
- O ponto fraco: o fim do joystick era global — QUALQUER touchend na janela zerava a direção, então o gesto básico do jogo no celular (um polegar pilota, o outro aperta botão) se autodestruía a cada toque. O touchmove já filtrava pelo identifier; o touchend não — a assimetria vivia no mesmo bloco, e o touchcancel nem era ouvido.
- A solução: o fim só vale para o dedo piloto (identifier), o touchstart na base ignora o 2º dedo enquanto o piloto estiver vivo (vivacidade em e.touches, não joy.ativo puro — para um toque perdido sem touchend não travar o joystick para sempre) e o touchcancel vira fim; o mouse segue como era (um só ponteiro).
- Auditoria da Fase D (feita junto, sem mudar mais nada): zona morta, knob, alvos de toque e safe-area confirmados; um segundo achado medido — a coluna de botões cobre o minimapa em paisagem baixa (▲ sempre, TURBO em telas de ~360px); retrato limpo.
- Limite honesto: o multi-toque foi verificado no código e nos números (knob, voo com eventos reais, censo), não visto com dois polegares de verdade numa tela — o gesto ao vivo continua pendente do teste no celular do Isaac.

## Análise de oportunidades — ciclo 2026-12-07 (🗺️ Coluna de ações em grade na paisagem, B/E)
- Diagnóstico: a Fase D continua (o multi-toque fechou o 1º item) e o 2º item é o achado medido na auditoria da Fase D: em paisagem baixa a coluna de botões cobre o minimapa. Geometria medida: a coluna é uma só pilha ancorada embaixo (▲ 40 + PÓ 38 + TURBO ~33 + ENTREGAR 84 + ▼ 40 + 4 gaps de 6px ≈ 259px) e o mapa é ancorado em cima (top 96px, 92px de altura, termina em 188px); numa tela de 360px de altura a coluna começa em 360−12−259 = 89px — ou seja, ▲ e TURBO nascem POR CIMA do círculo do mapa. Em retrato está limpo (a coluna termina em H−336 e o mapa em 250px). O mapa tem pointer-events none, então o botão cobre mas não bloqueia o toque — o dano é de leitura: o jogador perde o mapa justamente quando precisa dele (voando deitado, com a coluna na mão direita). E a coluna única NÃO tem conserto por encolhimento: para o mapa terminar acima do topo da coluna ele precisaria ter altura negativa com top 96px — ou a coluna se divide, ou o mapa muda de lugar.
- Pesquisa: layout de HUD em paisagem (floow.design — "Landscape thumb zones": movimento embaixo à esquerda, ações primárias embaixo à direita com as secundárias em arco ao redor, minimapa e pausa no canto superior direito, centro livre; "Size controls generously... Never go below 44pt"; discover1st.com — agrupar os controles por função, "Reserve the center of the screen for gameplay"; dev.to/RuneScape Mobile — "Critical HUD elements anchor to screen edges and corners... As the viewport changes, elements reflow without overlapping"). Lição comum: em paisagem os elementos se ancoram nos cantos e refluem sem sobrepor — e as ações secundárias vivem em arco ao redor da primária, não empilhadas por cima do mapa.
- Cinco ideias avaliadas nos 7 critérios (diversão, experiência, universo, novidade, custo, desempenho, risco):
  1. 🗺️ Coluna de ações em grade na paisagem (B/E) — ESCOLHIDA: só em paisagem baixa a coluna vira grade 2×3 (▲▼ numa coluna à esquerda, PÓ/TURBO/ENTREGAR à direita, ENTREGAR 76px) e o mapa encolhe para 80px — a coluna passa a ter ~161px e começa em 187px, 11px abaixo do mapa (176px). Diversão: média (não é sistema novo — é o mapa legível de novo). Experiência: alta (o mapa some atrás do botão hoje; o jogador deitado volta a navegar pelo mapa e o ENTREGAR continua embaixo à direita, no arco do polegar). Universo: alta (só CSS, nenhuma regra muda). Novidade: baixa (correção de layout). Custo: baixíssimo (só CSS, sem JS, sem HTML). Desempenho: zero. Risco: baixíssimo (só vale na media query de paisagem; retrato e PC não mudam; o PÓ some sem colapsar a grade porque o ▲ segura a linha).
  2. ↕️ ▲▼ para o lado esquerdo, ao lado do joystick (B) — fica no backlog: a coluna direita viraria PÓ+TURBO+ENTREGAR (170px, topo em 178px) e ainda precisaria do mapa menor para não roçar (188px) — resolve metade e mexe no modelo mental (subir/descer longe do ENTREGAR); a altitude sob o polegar esquerdo é ergonomicamente boa, mas o custo (HTML+CSS+teste de posição) e o risco (colisão com o joystick em paisagem estreita) são maiores que o da grade, para o mesmo resultado.
  3. 🗺️ Minimapa para o canto superior esquerdo em paisagem (E) — fica no backlog: resolve o conflito vertical por completo e em qualquer altura, mas quebra a convenção "mapa no canto superior direito" (o jogador procura onde sempre esteve), e o novo lugar colide com a #dica-voo/#dica-guia (centradas, top 108/136) e com a fileira contextual do HUD quando ela quebra em 2 linhas — troca uma colisão medida por duas prováveis.
  4. 📏 Só encolher mapa e coluna, mantendo a pilha única (E) — descartada com prova: a pilha tem 259px e a tela 360px — mesmo com o mapa em 64px (termina em 160px) a coluna começaria em 89px e ainda cobriria 71px do mapa; encolher os botões até caber (ENTREGAR 40px) quebraria o alvo mínimo de toque (44px) e a hierarquia. A geometria prova que a pilha única não cabe em 360px.
  5. 🙈 Esconder o minimapa em paisagem muito baixa (E) — descartada: o mapa é a bússola do jogador e a Missão 02 não remove recurso — esconder navegação para resolver layout é o contrário do redesign.
- Decisão: a Ideia 1 — o único defeito P3/P4 medido da Fase D, com o maior ganho de experiência por custo e risco mínimos, e o segundo item nomeado da Fase D; a pesquisa descreve o reflow sem sobreposição que o jogo hoje não tem. As ideias 2 e 3 ficam como alternativas registradas (a 2 se um dia a altitude for para a mão esquerda; a 3 se o HUD superior for redesenhado); a 4 está refutada pela geometria e a 5 pela regra da missão.

## Implementação do ciclo 2026-12-07 — 🗺️ Coluna de ações em grade na paisagem (B/E)
- FEITO 2026-12-07: em style.css — a coluna vira grid só na media query de paisagem (max-height 500px): `display: grid; grid-template-columns: auto auto; grid-template-areas: "cima po" "baixo turbo" "baixo entregar"` com as 5 áreas atribuídas, ENTREGAR 76px, mapa 80px em top 96px; nível extra (max-height 380px) com mapa 64px em top 92px e ENTREGAR 68px; teste de fumaça com 2347 verificações OK em 5/5 rodadas (15 novas da grade: áreas, tamanhos, folga em 360px e em 320px com os limites superiores de cada linha, base flex intacta, standalones); standalones regenerados (node --check OK); GitHub main f85e2ca; hospedada com edição concluída e confirmada — a auditoria NÃO achou o defeito em 360px (as duas linhas .rowBtns já deixam a coluna com 139px, 23px de folga), então só o nível extra (max-height:360px) foi adicionado; verificação própria com harness novo teste-hospedada-paisagem-mapa.js com 24/24 verificações em 3/3 execuções (nível extra, folgas em 360px/320px/361px, regras de 500px/540px, ordem dos botões, retrato, chaves balanceadas) e regressões do joystick-multitoque (30/30), malhas e entregar-legivel OK (1 flake sem reprodução na entregar-legivel, sem relação com o ciclo) — verificação própria do ciclo principal, não só do builder; node --check OK no script hospedado extraído. O que mudou para o jogador: jogando deitado, o minimapa não some mais atrás dos botões — a coluna fica embaixo à direita em duas colunas e o mapa continua visível no alto. Nada mudou nas regras de entrega, sonho, Pó, Bolha, progressão ou Noite Infinita.
- De quebra, a 2ª edição do CSS quase apagou as regras do ENTREGAR e do .btn-voo no bloco de paisagem (o old_text da fusão engoliu as duas linhas) — o erro foi pego na leitura do bloco inteiro antes de qualquer teste e as linhas foram restauradas. E a #dica-entregar em paisagem estreita (~600px, texto longo) pode roçar a borda esquerda da grade por alguns pixels — transitória e sem bloquear toque, fica como canto conhecido.
- Próximas oportunidades (do diagnóstico do ciclo): 👆 ENTREGAR/PÓ no `pointerdown` (B), 🎯 Joystick flutuante (B), ↕️ ▲ e ▼ juntos na coluna (B), 🔧 isolar a fanfarra da festa no teste (I/P1), 🔍 inventário de áudio da hospedada (I/G), 🎉 toque especial na vitória da Noite 4 (E/H), 🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material (I), 🔦 Farol da Agência (A/E), 💨 Poeira ao raspar o chão no rasante (A/B), vaga-lumes do bairro reagem ao jogador (A/C), 🌙 Noite 5 (C/F). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Diagnóstico do ciclo — 2026-12-07 (🗺️ Coluna de ações em grade na paisagem, categoria B/E)
- O ponto fraco: em paisagem baixa a coluna de botões cobria o minimapa — a pilha única começava em H−271, por cima do mapa que termina em 188px. O mapa tem pointer-events none, então o botão cobria mas não bloqueava o toque — o dano era de leitura: o jogador deitado perdia o mapa justamente quando precisava dele.
- A solução: só em paisagem a coluna vira grade 2×3 (▲▼ à esquerda, PÓ/TURBO/ENTREGAR à direita, ENTREGAR grande embaixo à direita, no arco do polegar) e o mapa encolhe para 80px; um nível extra cobre telas muito baixas. Retrato e PC não mudam; nenhuma regra muda; só CSS.
- Auditoria das duas versões (feita junto, sem mudar mais nada): na hospedada o defeito NÃO existia em 360px — os botões de lá já vivem em duas linhas (.rowBtns) e a coluna tem só 139px; o defeito de lá era só abaixo de ~337px e foi coberto pelo nível extra. A pergunta certa antes de alinhar é "o que a MAIORIA faz nesta versão?" — copiar a correção de uma versão para a outra sem olhar teria reestruturado à toa.
- Limite honesto: a grade foi verificada no CSS e nos números (folgas em 360px/320px/361px), não vista numa tela deitada de verdade — o layout ao vivo continua pendente do teste no celular do Isaac.
