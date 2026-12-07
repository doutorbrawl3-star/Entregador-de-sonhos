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
