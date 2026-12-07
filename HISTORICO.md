# Histórico de desenvolvimento — Entregador de Sonhos 3D

Cada atualização com sua categoria (A visual, B gameplay, C conteúdo,
D IA, E interface/experiência, F progressão, G áudio/imersão,
H design/criatividade, I qualidade técnica). O diretor evita repetir a
mesma categoria em ciclos consecutivos quando houver outra oportunidade
igualmente importante.

## 2026-12-06 (ordem cronológica)
- Modelos 3D refeitos (casas e personagem) — A
- Chuva nas noites 2–3 — A/G
- Noite 4 (bairro maior, vento) — C
- Sonho Aventura — C/F
- Lanterna Lunar — F
- Sonhos dourados — F
- Estatísticas + combo — E/F
- Modo foto — E
- Noite Infinita — C
- Desafio Diário — C/F
- Bolha de Sonho — F
- Estrela Cadente — C
- Asas de Sonho (coleção) — F
- Álbum de Sonhos — F
- Entrega Relâmpago — C
- Números flutuantes + som do combo — G
- Nome "Jovem" unificado — I
- Minimapa — E
- Fragmentos de Sonho — C/F
- Rastros de Sonho — F
- Correntes de Sonho — C
- Pirilampo (vaga-lume) — D
- Nuvens de Névoa — A
- Lua Cheia — C
- Anéis de Sonho — C
- Voo refeito (física, banking, câmera, tutorial básico) — B
- 🎓 Introdução e tutorial guiado (abertura narrativa + passo da Agência + guias de primeira vez) — E
- 🧪 Oficina de Sonhos (níveis por tipo + Sonho Lapidado) — F/H
- 💗 Pedidos Especiais dos Moradores (moradores com nome, decisão de rota, +8 ⭐ e agradecimento) — C/H
- 🌌 Passe de luz e céu (ACES, céu em gradiente, lua com crateras e halo, estrelas que cintilam, janelas com variação, poças de luz) — A
- 🔍 Segredos do Bairro (3 estrelas escondidas por noite, +5 ⭐, brilho de perto) — C
- 🪟 Morador na janela (morador aparece na janela e acena ao entregar, brilho quente/rosa, sino suave, acenos nas estatísticas) — A
- 🌠 Eventos Noturnos Imprevisíveis (Chuva de Estrelas +2 ⭐, Comedor Alfa com coroa e +6 ⭐ por escapar, Nevoeiro Espesso com +3 ⭐ por entrega) — C
- 🎵 Música reativa à perseguição (camada de tensão: calmo/alerta/perseguição, pulso grave Lá+Mi, congela na pausa, respeita música desligada) — G
- 🏠 Casas com identidade (cada casa com telhado, varanda, jardim e chaminé próprios — 5 telhados, 4 varandas, 5 jardins, 4 chaminés; torreão da Luna com janela redonda; caixa d'água na casa do Beto) — A
- 💨 Vento e velocidade visíveis (64 traços de vento que correm para trás conforme a velocidade + som do vento corrigido: respeita sons desligados e cala na pausa/modo foto/menu) — B
- ✨ Orbes de sonho com identidade por tipo (cada tipo brilha do seu jeito — pulso, anel, balanço, tamanho e inclinação próprios; dourado/relâmpago mantêm o pulso deles; especial rosa com o ritmo do tipo) — A
- 🧱 Colisão suave com casas e árvores (o bairro é sólido — 8 caixas de casa por arquétipo, torreão da Luna, copas e troncos; deslize ao longo da parede, voo livre por cima do telhado, raspão com som e poeira ao encostar; nenhum alvo do céu nasce dentro de um colisor) — B

## 2026-12-07
- 🎥 Câmera com antecipação vertical (o olhar sobe ao subir e desce ao mergulhar, até ±4u; altura da câmera com amortecimento próprio; rolagem leve nas curvas) — B
- 🧚 Personagens com vida (cachecol de 3 elos ao vento, olhos que piscam, Pirilampo com asinhas e olhos, Comedores com reação de caça) — A
- 🎨 Linguagem visual da interface (paleta em tokens, botão principal dourado, títulos com gradiente, painéis unificados, chips do HUD em pílula) — A
- 💡 Comedores apagam postes (o Comedor apaga a luz do poste por onde passa, 1 a cada 8s; voar perto reacende e paga +1 ⭐ na 1ª vez por poste por noite/corrida; o Pó congelado não apaga) — D/H
- 🛣️ Chão e ruas com vida (grama e asfalto com textura procedural em canvas, rua transversal com faixas e calçadas, faixa de pedestres no cruzamento, 36 vaga-lumes dançando baixo sobre jardins e ruas; chuva molha as duas ruas juntas) — A
- 🧭 IA dos Comedores menos previsível (farejo em patrulha: 45% de chance de parar 1,2–2,5s girando ao chegar ao ponto; pinça: com 2+ perseguindo, só o 1º vai direto e os outros interceptam o ponto previsto do jogador) — D
- 🌱 Histórias sem texto nos jardins (o jardim de cada casa ganhou um objeto que conta quem mora ali — pipa, telescópio, cadeira de balanço, casinha de passarinho, banco, bicicleta, regador, vara de pescar; 3 animados) — H
- 🏅 Títulos de Entregador (a carreira do entregador: 7 títulos por entregas totais, de Aprendiz de Sonhos a Lenda da Noite, cartão no menu com barra até o próximo e bônus finito de 785 ⭐) — F
- 🌙 Sons da noite (a noite passou a soar viva: cama de grilos baixa por baixo da música e pio distante de coruja em intervalos irregulares — mais baixo e mais raro na chuva) — G
- 🦉 Coruja do bairro (uma coruja de verdade mora nos telhados: ela é o corpo do pio dos Sons da noite — inclina a cabeça e abre o bico junto com o "hu-hu" — vira a cabeça, pisca e foge em arco para outro telhado quando o jogador chega perto, com 2,5s de graça ao pousar; cada fuga conta nas estatísticas) — C
- 🔥 Pirilampo fareja segredos (o companheiro sente um segredo por perto: halo mais forte e rápido, luz maior, asinhas mais rápidas, na medida de 1 − dist/30 — sem apontar direção, sem voar até o segredo; sino suave uma vez por segredo por noite e mensagem de texto uma só vez por sessão, após 5s de noite) — D/C
- 🌠 Chuva de Meteoros (4º evento noturno: o céu risca com 40 rastros laranja e os fragmentos caem nas ruas, +3 ⭐ cada para coletar voando baixo — a noite muda de altitude, não só de cor; chip, anúncio, sons próprios, minimapa laranja, resumo contando os meteoros, +3 nos pontos da Infinita) — C/G
- 🐾 Sinal do farejo dos Comedores (o farejo agora se lê de longe: "?" âmbar acima da cabeça, nariz para baixo farejando o chão e "snf" audível de perto, uma só vez por entrada no alcance — sem mudar nenhuma regra, a pausa continua não cegando; sprite, 0 meshes) — D/G
- 🔍 Orçamento de meshes: geometria estática fundida (árvores 52→2 malhas, postes 16→1, faixas 35→1, calçadas 6→1, nuvens decorativas ~37→9 — economia de ~130 malhas nos arquivos e 170 na hospedada; Noite 4 de 910–914 para 781 nos arquivos e de 1020/938 para 850/768 na hospedada; censo padronizado por noite no teste de fumaça) — I
- 🐾 Sinal da pinça dos Comedores (o interceptador mostra "!" laranja acima da cabeça, com o mesmo pulso do "?" do farejo — o cerco agora se lê de longe, sem regra, som ou mesh nova; a pinça com 3+ Comedores e com o Alfa interceptando foi exercitada no teste) — D/G

## Observação do diretor
- Muitos ciclos seguidos em F (progressão/colecionáveis) e C (conteúdo).
  As áreas mais carentes agora: E (experiência do jogador novo — tutorial
  guiado), A (visual — luz e céu) e B (sensação de voo, em andamento).
- Próximas prioridades do diretor: 🎨 Linguagem visual da interface
  (A — direção artística, próximo item do backlog: tipografia, botões,
  painéis e ícones consistentes), além do veredito do Isaac sobre o voo
  e o novo visual jogando no celular dele. A 🧚 Personagens com vida foi
  concluída em 2026-12-07 (categoria A — cachecol de 3 elos ao vento,
  olhos que piscam, Pirilampo com asinhas e olhos, Comedores com reação
  de caça — 1152 verificações no teste de fumaça, 6/6 rodadas OK, GitHub
  main e759bf7; com ela, os itens nº 1 e nº 2 da direção artística estão
  feitos — só falta a linguagem visual da interface). A 🎨 Linguagem
  visual da interface foi concluída em 2026-12-07 (categoria A —
  paleta em 36 tokens, botão principal dourado, títulos com gradiente,
  painéis unificados, chips do HUD em pílula — 1181 verificações no
  teste de fumaça, 6/6 rodadas OK, GitHub main fbfcb58; com ela, os 3
  itens da direção artística estão feitos e o backlog de pendentes
  ficou vazio — o próximo ciclo precisa pesquisar e gerar ideias novas
  antes de implementar; candidatos: chão e ruas com vida (A), IA dos
  Comedores menos previsível (D), Comedores apagando postes (D/H),
  além do veredito do Isaac sobre o voo e o novo visual jogando no
  celular dele). A 🎥
  Câmera com antecipação vertical foi concluída em 2026-12-07 (categoria
  B — o olhar sobe ao subir e desce ao mergulhar, até ±4u; altura da
  câmera com amortecimento próprio; rolagem leve nas curvas — 1124
  verificações no teste de fumaça, 6/6 rodadas OK, GitHub main ea02656;
  com ela, a trilogia do voo está completa: colisão + vento + câmera).
  O ciclo 🧱 Colisão suave com casas e árvores foi
  concluído em 2026-12-06 (categoria B — o bairro é sólido: 61 colisores,
  deslize na parede, voo livre por cima do telhado, raspão com som e
  poeira; nenhum alvo do céu nasce dentro de um colisor — 1108 verificações
  no teste de fumaça, 12/12 rodadas OK, GitHub main 3a6b643). O ciclo de
  arte 🏠 Casas com identidade foi concluído em 2026-12-06 (primeiro ciclo
  de direção artística — 5 telhados, 4 varandas, 5 jardins, 4 chaminés, 8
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

## Observação do diretor — ciclo 2026-12-07 01:20 (💡 Comedores apagam postes, D/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (luz e sombra como mecânica — newscans.com, A Plague Tale: Requiem,
  Darkshaper: Caesar) e escolheu a ideia de prioridade Alta do MUSE 2.0:
  os Comedores agora tocam no bairro — apagam os postes por onde passam
  (1 a cada 8s por Comedor, nunca congelados pelo Pó) e o jogador reacende
  voando perto (+1 ⭐ na 1ª vez por poste por noite/corrida). É a primeira
  interação inimigo × ambiente do jogo e a primeira vez que a noite muda
  de verdade durante a partida. 1227 verificações no teste de fumaça,
  6/6 rodadas OK, GitHub main a3f34a9; hospedada com harness 38/38.
- Candidatos para os próximos ciclos: 🧭 IA dos Comedores menos
  previsível (D — pausas, fintas, perseguição em pinça), 🌱 histórias
  sem texto nos jardins (H — narrativa pelo cenário), 🔦 sonho carregado
  ilumina o caminho (B/H). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 01:45 (🛣️ Chão e ruas com vida, A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (luz como guia e navegação — Journey, Fable II, Shadow of the Tomb
  Raider, Monster Hunter, Dead Space) e escolheu o próximo passo visual
  da auditoria: o chão, que o jogador vê o tempo todo voando, deixou de
  ser um plano liso — grama e asfalto com textura procedural em canvas,
  rua transversal com faixas e calçadas, faixa de pedestres no
  cruzamento e 36 vaga-lumes dançando baixo sobre jardins e ruas. A
  chuva molha as duas ruas juntas. Só visual, sem mudar regra nenhuma.
  1252 verificações no teste de fumaça, 6/6 rodadas OK, GitHub main
  720958d; hospedada em 2 rodadas (harness 39/39 + 48/48).
- Lição do ciclo: na hospedada, o diff não prova ausência — a faixa de
  pedestres e as calçadas da transversal já existiam na geometria dela
  e não apareciam no diff; a verificação precisa ler a fonte atual, não
  só o diff. A 2ª rodada só ajustou as faixas para pularem o centro do
  cruzamento.
- Atenção ao orçamento de meshes: a cena está em 677 no boot e ~814 no
  fim do teste (teto 900) — os próximos ciclos que adicionarem meshes
  precisam contar, ou o teto vai estourar no celular do Isaac.
- Candidatos para os próximos ciclos: 🧭 IA dos Comedores menos
  previsível (D — pausas, fintas, perseguição em pinça), 🌱 histórias
  sem texto nos jardins (H — narrativa pelo cenário), 🔦 sonho carregado
  ilumina o caminho (B/H — a seta e o minimapa já resolvem; só vale se
  for mais que direção: brilho de proximidade), 🌠 Chuva de Meteoros
  (C/G — repete a fórmula dos eventos). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 02:10 (🧭 IA dos Comedores menos previsível, D)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (steering behaviors — perseguição vs. interceptação com previsão do
  alvo; FSM com pausa de patrulha; personalidades de perseguidor estilo
  Pac-Man) e escolheu o ponto fraco que a auditoria listava em P3 desde
  o início: a IA dos Comedores era patrulha em linha reta + perseguição
  sempre direta ao jogador, igual para todos. Agora o Comedor fareja
  (45% de chance de parar 1,2–2,5s girando ao chegar ao ponto de
  patrulha, sem nunca ficar cego) e, com 2+ perseguindo, só o primeiro
  vai direto — os outros cortam o caminho mirando o ponto previsto do
  jogador (antecipação com teto de 0,9s, presa aos limites do voo).
  1287 verificações no teste de fumaça, 6/6 rodadas OK, GitHub main
  71d5b5e; hospedada com harness 39/39 em 3 execuções.
- Lição do ciclo: o papel de perseguidor não pode ser decidido por "outro
  Comedor já persegue" — no 2º frame os dois viravam interceptadores e
  ninguém ia direto. O papel certo é o menor índice entre os que
  perseguem: estável enquanto os mesmos perseguem, e passa ao próximo
  se o líder desistir. O teste pegou isso na 1ª rodada.
- Divergência nova exposta pelo builder: na hospedada o gatilho da
  perseguição é 16u, não 20u como nos arquivos — lá, o farejo "não
  cega" só vale até 16u. É afinação pré-existente entre as versões
  (como id 'juventude', 12 postes e câmera 4,2), não regressão deste
  ciclo; registrado na AUDITORIA.md como item de unificação futura.
  A pinça com 3+ Comedores e com o Alfa interceptando ficou só no
  código (o harness testou com 2 Comedores) — vale exercitar num ciclo
  futuro.
- Candidatos para os próximos ciclos: 🌱 histórias sem texto nos
  jardins (H — narrativa pelo cenário), 🔦 sonho carregado ilumina o
  caminho (B/H — só vale se for mais que direção), 🌠 Chuva de
  Meteoros (C/G — repete a fórmula dos eventos), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 02:31 (🌱 Histórias sem texto nos jardins, H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (environmental storytelling — um objeto deliberado por jardim lê-se
  como intenção; Gone Home, What Remains of Edith Finch) e escolheu a
  ideia que já tinha sido adiada duas vezes com a nota "merece um ciclo
  só para ela depois que o chão e as ruas ganharem vida" — e eles
  acabaram de ganhar. Cada jardim ganhou um objeto do morador (pipa do
  Theo voando com corda esticada, telescópio da Luna varrendo o céu,
  cadeira de balanço da Vovó Nina, casinha de passarinho, banco,
  bicicleta, regador, vara de pescar), sem texto, placa ou regra nova.
  1304 verificações no teste de fumaça, 6/6 rodadas OK, GitHub main
  a486021; hospedada com harness 50/50.
- Atenção: na hospedada a contagem bruta de malhas incluindo
  reservatórios escondidos já era 929 antes desta mudança (as visíveis
  são 872 em jogo, abaixo de 900) — o teto de 900 do teste de fumaça
  dos arquivos não mede a mesma coisa que a hospedada; vale alinhar o
  que se conta antes de um ciclo visual pesado.
- Candidatos para os próximos ciclos: 🌠 Chuva de Meteoros (C/G —
  repete a fórmula dos eventos), 🔦 sonho carregado ilumina o caminho
  (B/H — só vale com brilho de proximidade), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 03:00 (🏅 Títulos de Entregador, F)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (progressão de longo prazo — gtstu.com e productgrowth.in: combinar
  recompensas rápidas com metas de longo prazo e mostrar a barra de
  progresso e o próximo marco direto no menu principal) e escolheu o
  ponto fraco aberto há mais tempo na auditoria (P5: depois de comprar
  tudo, resta só a Infinita e o Desafio Diário). A carreira do
  entregador: 7 títulos por entregas totais (de Aprendiz de Sonhos a
  Lenda da Noite, 400 entregas), cartão no menu com barra até o próximo,
  bônus finito de 785 ⭐ no total da carreira, anúncio na entrega e no
  resumo do fim de noite. 1332 verificações no teste de fumaça, 11/12
  rodadas OK (a falha é o flake conhecido da corrente na Infinita, sem
  relação com o ciclo); GitHub main 6d34a8d; hospedada com harness
  117/117.
- Atenção: a mensagem de subida de título pode ser coberta pela
  conclusão do Desafio Diário na mesma entrega (o aviso do desafio
  substitui a mensagem) — o anúncio durável fica no resumo do fim de
  noite, como já acontecia com o Álbum; o teste força um desafio que
  não completa na Noite 1 para verificar a mensagem.
- Candidatos para os próximos ciclos: 🌙 Sons da noite (G — paisagem
  sonora noturna: grilos, coruja distante e brisa, sintetizados como o
  resto do áudio; ideia nova deste ciclo, da pesquisa de ambiência),
  🌠 Chuva de Meteoros (C/G — repete a fórmula dos eventos), 🔦 sonho
  carregado ilumina o caminho (B/H — só vale com brilho de
  proximidade), 🌙 Modo Noturno Silencioso (G — toggle de nicho). O
  veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 03:32 (🌙 Sons da noite, G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (ambiência — spritepilot.com, itch.io "Procedural Wildlife",
  zaghaghi.github.io: cama + chamados isolados em intervalos aleatórios,
  cada chamado com tom, notas, distância e lado sorteados) e escolheu a
  ideia que o ciclo dos Títulos tinha deixado como próxima oportunidade
  de áudio: a noite agora soa viva — cama de grilos baixa por baixo da
  música (4200 Hz pulsando 18x/s, 0.012) e pio distante de coruja a cada
  18–45s, mais baixo e mais raro na chuva. 1357 verificações no teste de
  fumaça, 23 novas; GitHub main ca21922; hospedada com harness 48/48.
- Atenção: a validação diagnosticou o mecanismo do flake do teste da
  colisão (2 falhas em ~14 rodadas): uma Corrente de Sonho nascida sobre
  o caminho do teste levanta o jogador por cima do telhado (y 3 → 11,6)
  — o jogo está certo, o teste é que não limpa as correntes antes do
  cenário da parede. Candidato P1 para um ciclo futuro: o cenário da
  parede deve limpar as correntes (ou desviar o caminho) antes de voar.
  O flake conhecido da corrente na Infinita (~1/30) reapareceu na mesma
  validação. Nenhum dos dois tem relação com este ciclo.
- Candidatos para os próximos ciclos: 🌠 Chuva de Meteoros (C/G —
  repete a fórmula dos eventos), 🔦 sonho carregado ilumina o caminho
  (B/H — só vale com brilho de proximidade), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho; agora faz mais sentido, com os sons
  da noite prontos — seria a noite só com grilos, vento e coruja, sem
  música), 🦉 Coruja do bairro (C — uma coruja pousada num telhado que
  pia e voa quando o jogador se aproxima; reaproveita o pio deste
  ciclo). O veredito do Isaac jogando no celular dele continua pendente
  para tudo.

## Observação do diretor — ciclo 2026-12-07 03:33 (🦉 Coruja do bairro, C)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (vida ambiente — Ghosthold/itch.io, Red Dead Redemption 2, joyplayx:
  o bicho reage e volta à rotina; o encontro é uma interrupção na vida
  dele) e escolheu a ideia Média do MUSE 2.0 que o ciclo dos Sons da
  noite tinha deixado como próxima: o pio da coruja agora tem corpo —
  uma coruja de verdade pousa nos telhados, inclina a cabeça e abre o
  bico junto com o "hu-hu", vira a cabeça, pisca e foge em arco para
  outro telhado quando o jogador chega perto (2,5s de graça ao pousar).
  É a primeira vez que um som do jogo ganha uma fonte visível no mundo.
  1394 verificações no teste de fumaça, 5/6 rodadas OK (a falha é o
  flake conhecido da corrente na Infinita, sem relação com o ciclo);
  GitHub main fbbf501; hospedada com harness 51/51.
- De quebra, o flake P1 do cenário da parede foi corrigido no teste (o
  cenário limpa as correntes antes de voar — o mecanismo tinha sido
  diagnosticado no ciclo anterior). Lição do ciclo: o relógio falso do
  teste avança 16ms por chamada de performance.now() e o loop chama
  duas vezes por frame — um frame vale ~32ms, não 16ms; as contagens
  de frames de tempos (graça 2,5s, voo 1,6s) precisam usar 32ms.
- Atenção: o orçamento de meshes está em 855 no fim do teste dos
  arquivos (883 visíveis na hospedada, teto 900) — os próximos ciclos
  visuais precisam contar antes de adicionar. E a pinça com 3+
  Comedores e com o Alfa interceptando ficou só no código (o harness
  testou com 2) — vale exercitar num ciclo futuro.
- Candidatos para os próximos ciclos: 🌠 Chuva de Meteoros (C/G —
  repete a fórmula dos eventos), 🔦 sonho carregado ilumina o caminho
  (B/H — só vale com brilho de proximidade), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho; agora faz mais sentido, com os sons
  da noite prontos). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 04:14 (🔦 Luz do Sonho, B/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (luz como guia — GameDev Academy, John Romero "use lighting to guide
  the player", vgleaks: a luz é "uma mão suave no ombro, não uma voz
  dando ordens") e escolheu a ideia Alta do MUSE 2.0 que vinha sendo
  adiada desde o ciclo dos Postes com a nota "só vale com brilho de
  proximidade": o sonho carregado na mochila agora brilha — um halo na
  cor do sonho ao redor do jogador e uma poça de luz no chão abaixo
  dele — e a luz fica mais forte quanto mais perto da casa certa
  (proximidade = 1 − dist/60, com respiração de ±6%). Não é uma
  terceira seta: é presença (a carga ganha corpo) e "quente/frio" sem
  texto. A cor segue o marcador da casa-alvo (dourado, relâmpago,
  especial rosa ou o tipo do sonho); sem casa pendente, o alvo é a
  Agência. Sem PointLight nova: só um sprite aditivo e 1 mesh no chão.
  1419 verificações no teste de fumaça, 5/6 rodadas OK (a 3ª falhou em
  3 checks da seção de Eventos/Chuva de Estrelas — flake pré-existente
  da família "coleta extra no caminho", sem relação com o ciclo);
  GitHub main b9890b9; hospedada com harness 62/62 em 3 execuções.
- Lição do ciclo: ao editar com âncora de texto, o `}` que fecha a
  função anterior pode ser consumido pela âncora — o node --check
  quebra no fim do arquivo e o saldo de chaves aponta o lugar exato.
- Atenção: na hospedada a cor do tipo Festa é #b78bff, não #ff6bd5
  como nos arquivos — mais uma divergência de paleta entre as versões
  (como id 'juventude' e o gatilho 16u vs 20u); a luz usa a cor do
  marcador de cada versão, então o comportamento está certo nos dois
  lados, mas a paleta dos tipos diverge. O orçamento de meshes está
  em 858–863 no fim do teste dos arquivos (884 visíveis na hospedada,
  teto 900) — a luz soma só 1 mesh, mas o teto segue apertado.
- Candidatos para os próximos ciclos: 🌠 Chuva de Meteoros (C/G —
  repete a fórmula dos eventos), 🌙 Modo Noturno Silencioso (G —
  toggle de nicho; agora faz mais sentido, com os sons da noite
  prontos). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 04:19 (🔥 Pirilampo fareja segredos, D/C)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (companheiros como guias diegéticos — gdp3; Indiana Jones: a dica tem
  que ser opcional, só quando pedem; o contra-exemplo é a Navi, que
  vira ruído de tanto avisar) e escolheu a ideia Média do MUSE 2.0 que
  tinha sido descartada duas vezes como "apontar o segredo" — desta vez
  na forma certa: o Pirilampo não aponta nada, só fica animado perto do
  segredo (halo mais forte e rápido, luz 0,55→1,0, asinhas até 1,6x,
  na medida de 1 − dist/30). É "quente/frio" sem texto, no mesmo idioma
  da Luz do Sonho — e o mistério continua: o segredo só se revela a
  15u, e o Pirilampo nunca voa até ele. O sino toca uma vez por segredo
  por noite; a mensagem de texto é tutorial, uma só vez por sessão e
  só após 5s de noite. 1448 verificações no teste de fumaça, 6/6
  rodadas OK; GitHub main 0a8aa29; hospedada com harness 43/43 em 5
  execuções.
- Lição do ciclo: a 1ª versão anunciava a cada frame dentro do raio e
  engolia a mensagem de abertura da noite e a do anel — o teste pegou
  as duas. A regra certa para avisos na linha única de msg é: borda de
  subida + mensagem uma só vez por sessão + portão de tempo (5s, porque
  a abertura dura 4,2s). E a espera do teste não pode ser por frames:
  o relógio falso avança em ritmo variável, então a espera é pelo tempo
  medido (gancho tempoNoite). De quebra, o segredo forçado a 2u era
  coletado antes da leitura (raio de coleta 3,5u) — o teste usa 5u.
- Atenção: na hospedada o halo calmo do Pirilampo tem base 0,65, não
  0,18 como nos arquivos — o pulso do farejo entra misturado pela
  própria proximidade para não escurecer de repente ao cruzar a borda
  do raio; em cima do segredo vale a fórmula do pedido integralmente.
  É uma adaptação legítima (aplicar 0,18 lá deixaria o Pirilampo mais
  escuro quando animado, ao contrário do efeito), registrada na
  AUDITORIA.md como divergência. O orçamento de meshes não se moveu:
  862 nos arquivos, 870 visíveis na hospedada, teto 900 — o farejo
  não soma nenhuma malha.
- Candidatos para os próximos ciclos: 🌠 Chuva de Meteoros (C/G —
  repete a fórmula dos eventos), 🌙 Modo Noturno Silencioso (G —
  toggle de nicho; agora faz mais sentido, com os sons da noite
  prontos), 👹 Comedor Alfa com reação própria de caça (D/A — o Alfa
  aparece raramente, pouca visibilidade por ciclo). O veredito do Isaac
  jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 04:43 (🌠 Chuva de Meteoros, C/G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Heartopia — chuva de meteoros rara com fragmentos fixos para coletar;
  99 Nights in the Forest — céu em chamas, meteoros viram recurso) e
  escolheu a ideia Baixa do MUSE 2.0, agora sem concorrente melhor: o
  4º evento noturno. O diferencial contra a Chuva de Estrelas (que se
  coleta no alto, y 20–24) é que os meteoros CAEM e ficam no chão das
  ruas — o jogador precisa descer e voar baixo para coletar, então a
  noite muda de altitude, não só de cor. 1478 verificações no teste de
  fumaça, 12/12 rodadas OK; GitHub main 221c4a0; hospedada com harness
  46/46 em 3 execuções (coruja, colisão e farejo em regressão OK).
  ⚠️ Achado do builder: a Noite 3 da hospedada mediu 921 malhas
  visíveis antes do evento — acima do teto de referência 900; o evento
  em si soma só 5 malhas, então o excedente não veio deste ciclo, mas
  precisa ser investigado (diferença de estado de medição ou
  crescimento real) — registrado na AUDITORIA.md.
- De quebra, o ciclo resolveu os dois flakes P1 da névoa com os
  mecanismos confirmados por reprodução instrumentada em 30 rodadas:
  (A) a mensagem da fuga era coberta 1 frame depois pelo aviso do poste
  apagado ou do Pirilampo e o polling a cada 2 frames perdia — o teste
  agora usa um diário de mensagens; (B) o procedimento de saída da nuvem
  afastava o jogador 12u por desvio e com 1 desvio ele já ficava a 22u,
  fora do gatilho de 20u — o teste agora traz o Comedor de volta para
  10u depois de sair da nuvem. O jogo estava certo nos dois casos; o
  teste é que media errado. E a validação ainda expôs e corrigiu o flake
  da Chuva de Estrelas (uma estrela caía em cima do jogador parado em
  y=5 — a coleta agora é medida pelo delta) e um flake novo do próprio
  teste dos meteoros (o rastro renascia no topo no meio da janela de
  5 frames — agora mede 2 frames e aceita cair ou renascer).
- Lição do ciclo: o texto do chip do evento é montado em DOIS lugares
  (atualizarEvento e atualizarHUD) — o segundo não conhecia meteoros e
  o chip mostrava "Nevoeiro" logo após forçar o evento. Todo texto que
  depende do tipo do evento precisa ser conferido nos dois. E o gancho
  estadoMinimapa enumera os campos explicitamente — um campo novo no
  minimapa precisa entrar lá também. O flake da corrente na Infinita
  não reapareceu em nenhuma das 38 rodadas de validação deste ciclo;
  mecanismo continua aberto.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, agora com os sons da noite prontos), 👹 Comedor Alfa
  com reação própria de caça (D/A — pouca visibilidade por ciclo),
  🐾 sinal do farejo dos Comedores (D/G — polimento pequeno, vale como
  "de quebra"). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 05:38 (🐾 Sinal do farejo dos Comedores, D/G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (telegraphing de IA — seemerce.com, datafield.dev cap. 27, unity.com,
  aigamedev.ai: "legibilidade vence esperteza"; a regra de honestidade de
  Damian Isla, Halo 2: "se não se lê na tela, é como se não existisse")
  e escolheu o ponto fraco que o ciclo da IA tinha deixado aberto: o
  farejo existia desde as 02:10, mas era só uma rotação lenta — invisível
  a distância, o jogador não sabia se o Comedor estava distraído ou
  prestes a caçar. Agora o estado se lê: "?" âmbar acima da cabeça,
  nariz para baixo farejando o chão e "snf" audível de perto, uma só vez
  por entrada no alcance. Sem regra nova: a pausa continua não cegando
  e a caçada apaga o sinal na hora. 1508 verificações no teste de
  fumaça, 12/12 rodadas OK; GitHub main 45905f9; hospedada com harness
  novo 21/21 (inclinação média −0,267 farejando, −0,011 depois da
  pausa; malhas 907 → 907 na Noite 2 — o sprite soma 0).
- Lição do ciclo: a medida do retorno do nariz falhou 1 vez em 13
  rodadas porque um farejo novo sorteado no ponto de patrulha rebaixava
  o nariz de novo no meio da janela de 40 frames — o jogo estava certo
  e o teste media duas pausas. A correção é o mesmo padrão da seção da
  IA: afastar o alvo da patrulha a 40u antes de medir. E a contagem de
  sons é global na sessão: o teste mede o delta, nunca o zero absoluto
  (a 1ª versão do check assumia contador zerado e falhou porque outras
  seções já tinham feito Comedores farejarem perto).
- ⚠️ Confirmação do builder: a Noite 3 da hospedada mede 921 malhas
  visíveis em estado inicial — o valor do ciclo dos meteoros não era
  erro de medição pontual; é o segundo registro acima do teto 900.
  A investigação do orçamento de meshes (categoria I, P1) é o
  candidato natural do próximo ciclo: medição padronizada (mesma noite,
  mesmo estado) e, se o crescimento for real, redução.
- Candidatos para os próximos ciclos: 🔍 investigação do teto de meshes
  na hospedada (I/P1 — 921 na Noite 3, confirmado duas vezes), 🌙 Modo
  Noturno Silencioso (G — toggle de nicho), 👹 Comedor Alfa com reação
  própria de caça (D/A — pouca visibilidade por ciclo). O veredito do
  Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 05:57 (🔍 Orçamento de meshes: geometria estática fundida, I/P1)
- O backlog estava vazio de novo: o ciclo investigou antes de implementar
  (censo padronizado por noite, no mesmo estado) e escolheu o candidato
  P1 que o ciclo do farejo tinha deixado: o teto de 900 malhas estava
  furado nas duas versões, e pior do que o registrado — os arquivos
  chegavam a 910–914 no total na Noite 4 e a hospedada a 1020 no total
  e 938 visíveis na Noite 4 (os 921 da Noite 3 eram crescimento real:
  a diferença entre noites é exatamente os Comedores, 0/14/28/42
  malhas). A correção funde geometria estática com o mesmo material
  (árvores, postes, faixas, calçadas, nuvens decorativas): ~130 malhas
  a menos nos arquivos (Noite 4: 781/734) e 170 a menos na hospedada
  (Noite 4: 850/768), visual idêntico — caixas envolventes conferidas
  nos arquivos e contagem de vértices no harness da hospedada — e o
  teste de fumaça agora mede o censo em todas as noites, para o teto
  nunca mais ser furado em silêncio. 1522 verificações no teste de
  fumaça, 5/6 rodadas OK (a falha é o flake conhecido da corrente na
  Infinita, sem relação com o ciclo); GitHub main 6d3a392; hospedada
  com harness novo (teste-hospedada-malhas.js) verde e regressões
  (colisão 46, coruja 50, farejo 42, farejo-sinal 20, meteoros 46) OK.
- Lição do ciclo: o número que o teste media ("meshes na cena: 862")
  era o estado leve do fim do teste, não o pior estado do jogo — um
  teto só vale se for medido no pior estado, em todas as noites, no
  mesmo estado. E o boot mostra a intro do jogador novo antes da
  noite: medir "Noite 1" logo após o JOGAR mede a intro, não a noite
  (592 vs 729) — o censo certo chama novaNoite.
- Atenção: as casas são agora o maior contribuidor isolado (470
  malhas nos arquivos, 508 na hospedada — mais da metade da cena) e
  o próximo teto a apertar se o jogo crescer: fundir as casas por
  material é o candidato técnico futuro, mas é um ciclo dedicado
  (janelas com materiais individuais, ≥40 filhos por casa no teste,
  colisores por arquétipo). O harness de colisão da hospedada lê a
  cópia exportada antiga — traço pré-existente dele, não deste ciclo
  — e seus invariantes foram reverificados na fonte atual pelo harness
  novo de malhas.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, agora com os sons da noite prontos), 👹 Comedor Alfa
  com reação própria de caça (D/A — pouca visibilidade por ciclo),
  🏠 fundir as casas por material (I — maior economia restante, ciclo
  dedicado, risco alto). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 06:11 (🐾 Sinal da pinça dos Comedores, D/G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (telegraphing de IA — datafield.dev cap. 27, gamecrew.ai,
  calculator-toolbox.com: "role assignment" engager vs flanker, "show
  the player what the AI sees", "prefer visible intent to hidden
  optimality") e escolheu o fio que o ciclo do Sinal do farejo tinha
  deixado aberto: a pinça existia desde as 02:10, mas o papel do
  interceptador não se lia — os dois Comedores perseguindo pareciam
  iguais e o jogador só percebia o cerco quando o segundo aparecia na
  frente. Agora o interceptador mostra "!" laranja acima da cabeça,
  com o mesmo pulso suave do "?" âmbar do farejo. Sem regra nova, sem
  som novo (o rugido já avisa quando a perseguição começa), sem mesh
  nova (sprite). O "!" nunca aparece junto com o "?" (a caçada cancela
  o farejo) e some na hora quando o papel passa ao próximo Comedor.
  1552 verificações no teste de fumaça, 6/6 rodadas OK; GitHub main
  7f59abd; hospedada com harness novo 22/22 (malhas 751 → 751 com o
  "!" aceso) e regressões OK.
- De quebra, o ciclo exercitou no teste a pinça com 3+ Comedores e com
  o Alfa interceptando — os dois estavam só no código desde o ciclo da
  IA (o harness tinha testado só com 2). Os dois caminhos funcionam
  como o desenho previa: com 3 perseguindo, só o 1º vai direto; o Alfa
  intercepta como qualquer Comedor quando não é o líder.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, agora com os sons da noite prontos), 👹 Comedor Alfa
  com reação própria de caça (D/A — pouca visibilidade por ciclo),
  🏠 fundir as casas por material (I — maior economia restante, ciclo
  dedicado, risco alto), 🔧 investigar o flake da corrente na Infinita
  (I/P1 — ~1/30, mecanismo aberto). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.
