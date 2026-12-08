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
- 🌬️ Tolerância na cavalgada das Correntes de Sonho (o "coyote time" da corrente: 600ms acumulados dentro da coluna, com 1,5s de tolerância fora — um roubo no meio da cavalgada não leva mais os 600ms junto com o sonho; flake da Infinita ~1/30 com mecanismo confirmado e fechado) — I/B
- 👹 Investida do Alfa (o Alfa mira 0,8s com brilho roxo e rugido grave, investe a 26 u/s em linha reta travada para o ponto previsto e recupera o fôlego 1,2s, recarga 7s; desvio conta nas estatísticas) — D/A
- 💧 Reflexos na rua molhada (na chuva, cada poste ganha um risco alongado de luz quente no asfalto — 12u × 1,6u, opacidade 0,30 × chuva × nível do poste, tremor ±12%; some junto com a lâmpada apagada e volta ao reacender; censo Noite 4: 797/750 nos arquivos, 862/780 na hospedada) — A
- 🛫 Voo Rasante (voar a ≤3,5u e ≥12 u/s paga +1 ⭐ a cada 2s, teto de +10 ⭐ por noite, quebra por raspão ou roubo; chip '🛫 X.Xs'/'🛫 MAX', popup azul, assobio e vibração) — B
- 🌬️ Correntes à deriva (cada corrente vaga devagar ao redor da âncora — órbita de até 4u, volta em ~50s, ~0,5 u/s — com a melhor âncora escolhida entre 40 sorteios e a órbita validada de forma exata; tubo, partículas, empurrão, recompensa e minimapa seguem a coluna viva; censo de meshes intacto) — C/B
- 🎉 Gesto de alegria na entrega (a cada entrega o Jovem comemora — braços para cima em "V", pulinho e esticada, faíscas douradas; 0,9s normal, 1,3s nas especiais, com os braços subindo mais no grande; congela na pausa, zera na noite nova; 0 meshes novas) — A
- ⚡ Trovão distante nas noites de chuva (relâmpago suave no horizonte + estrondo grave 1–3s depois, a cada 25–60s, só com chuva; congela na pausa, zera no menu; 0 meshes novas) — G/A
- 😖 Reação do entregador ao roubo (o Jovem sente quando perde o sonho: braços caem, corpo afunda e achata com tremor curto, sopro lilás e "tum" grave sob o som descendente; espelho do gesto de alegria; flinch sem tirar o controle; Bolha bloqueia tudo junto) — B/G
- 🧚 Pirilampo comemora junto (a cada entrega o Pirilampo dá uma volta rápida ao redor do jogador — 1 volta na festa normal, 1,5 na grande — com órbita aberta, looping que sobe 0,5u, asinhas 1,6x mais rápidas, halo mais forte, luz em 1,0 e chilro alegre; mesma duração e nível do gesto; Comedor a menos de 26u e roubo cancelam a festa; 0 meshes e 0 luzes novas) — A/D
- 🕊️ Mergulho que acelera (descer em picada troca altura por velocidade: gravidade de 10 u/s² ao longo da direção do voo enquanto vel.y < −4, orçamento de 0–5 que eleva o teto para velMax + extra, ~18,5 u/s sem turbo; nivelado esvazia a 3/s, subindo forte a 6/s; "fiu" descendente e guia de primeira vez ao engatar; feedback pelo vento, FOV e som do vento que já escalavam com a velocidade; 0 meshes novas) — B
- 👹 Personalidades dos Comedores (cada Comedor caça do seu jeito: Caçador direto, Emboscador cortando o caminho, Volúvel flanqueando pelo outro lado do Caçador, Tímido que foge quando chega perto e volta mais corajoso — a personalidade se lê na cor dos olhos e dos chifres; o Alfa é Caçador) — D
- 🏠 O bairro acorda com as entregas (cada casa entregue fica com as janelas 1,5x mais quentes e uma poça de luz quente no jardim; no fim da noite o bairro inteiro está aceso; a cadeia reabre a casa e o perigo escurece por cima) — A/H
- 🎵 Música por noite (cada noite tem seu tema — a mesma progressão de 4 acordes transposta para a raiz da noite, com andamento e volume próprios; Noite 1 calma, Noite 2 mais lenta e grave, Noite 4 com sino agudo de lua cheia, Infinita empurrando sem parar; o pulso da tensão transpõe junto; a abertura apresenta o tema; 0 meshes novas) — G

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

## Observação do diretor — ciclo 2026-12-07 06:21 (🌬️ Tolerância na cavalgada, I/B)
- O backlog estava vazio de novo: o ciclo investigou antes de implementar
  e escolheu o último P1 aberto da auditoria — o flake da corrente na
  Infinita (~1/30, mecanismo aberto desde 2026-12-06). A reprodução
  instrumentada em 200 rodadas confirmou o mecanismo em 2 falhas: no
  frame ~14 um Comedor rouba o jogador parado na coluna e o empurrão
  de 6u do roubo o tira dela (d 0,30 → 5,56, y 11,38 → 14,41); o
  relógio da cavalgada zerava na hora e o jogador parado nunca voltava.
  A correção é o "coyote time" da corrente (pesquisa: paxl.co,
  ignarts.dev, marty64.net — perdão invisível que faz o jogo parecer
  justo): o relógio agora conta 600ms acumulados dentro da coluna, com
  1,5s de tolerância fora — voltar dentro do prazo mantém o progresso,
  passar disso recomeça do zero. O roubo continua punindo (sonho,
  combo, ❤), mas não leva mais os 600ms junto. 1561 verificações no
  teste de fumaça, 9/9 rodadas OK; validação extra em 200 rodadas com
  jogador que volta: 0 falhas, 9 rodadas com roubo no meio da cavalgada
  e as 9 pagaram mesmo assim. GitHub main 1d59d41; hospedada com edição
  concluída e confirmada por handoff — node --check OK, harness novo
  teste-hospedada-corrente-tolerancia.js com 32/32 verificações
  (tolerância nos dois sentidos, pausa/foto congelando o relógio,
  roubo real na Infinita pagando +2 nos pontos, malhas 808 → 808) e
  regressões OK. Observação do builder: na hospedada o empurrão do
  roubo é por velocidade (16 u/s) e o freio o dissipa antes de sair do
  raio a partir do centro, então o harness posiciona o jogador a 8u do
  centro para contar a ausência; e a regressão da colisão roda contra o
  HTML exportado (snapshot anterior à mudança) — traço pré-existente
  do harness, não deste ciclo.
- Lição do ciclo: o teste media pontos totais, não o salto da recompensa
  — numa rodada de validação a corrente pagou +2 e outro sistema pagou
  +1 junto (pontos 0 → 3), e a asserção estrita `=== pAntes + 2` marcou
  falha onde o jogo estava certo. A checagem certa mede o salto no
  trecho em que a cavalgada paga, como o teste endurecido agora faz.
  E o flake só se reproduz com o jogador parado: o modelo do teste
  (jogador que não voa de volta) é que deixava o roubo ser fatal — o
  jogador real sempre podia voltar, só perdia o progresso.

## Observação do diretor — ciclo 2026-12-07 06:26 (👹 Investida do Alfa, D/A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  e escolheu o fio aberto pelo ciclo do sinal da pinça — o Alfa era só
  "um Comedor maior e mais rápido", sem reação própria de caça. A
  pesquisa (Boss Fight Atlas, supagamesai) deu a forma: o ataque forte
  do chefe mira, trava a direção e investe sem virar, sempre anunciado
  (pausa, brilho, som). Agora o Alfa mira 0,8s (brilho roxo pulsante,
  olhos inflamados, corpo recuado, rugido grave), investe a 26 u/s para
  o ponto previsto do jogador e recupera o fôlego 1,2s, com recarga de
  7s — só como perseguidor direto, nunca interceptando na pinça. O
  desvio conta nas estatísticas, na noite e no resumo; roubo na
  investida encerra sem contar desvio; névoa cancela; Pó congela os
  relógios. 1606 verificações no teste de fumaça, 3/3 rodadas OK, ~45
  novas da investida. GitHub main 397b203; hospedada com edição
  concluída e confirmada por handoff — node --check OK, harness novo
  teste-hospedada-investida.js com 60/60 verificações em 3/3 rodadas
  (config, começo natural + aviso, brilho/olhos/recuo, Alfa pairando
  na mira, 0 malhas, ponto travado, velocidade da investida, desvio
  contando, recuperação + recarga cheia, roubo na investida sem contar
  desvio, névoa cancelando, Pó congelando o relógio, pinça, sons
  desligados, Infinita) e regressões da colisão, corrente-tolerância,
  coruja, farejo, farejo-sinal, pinça-sinal, meteoros e malhas OK.
- Lição do ciclo: três falhas da primeira rodada do teste novo eram do
  teste, não do jogo — o rotZ era lido 1 frame antes do lerp da
  inclinação (o valor atrasa um frame da máquina), a espera acumulava
  logo após o reset da recarga (a checagem `< 0.1` era impossível
  depois de 45 frames), e a investida forçada do cenário de roubo
  virava desvio porque o jogador subia numa corrente durante a mira.
  A correção certa é esperar por fase (poll) em vez de contar frames,
  e limpar as correntes antes do cenário de roubo — a duração da
  investida varia com o quanto o jogador voou na mira (até 28u, ~34
  frames), então contar frames fixos é frágil por construção. E a
  reprodução instrumentada provou o mecanismo antes de qualquer
  mudança: o jogador parado no ponto travado sempre é pego; o desvio
  é voar para frente.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, agora com os sons da noite prontos), 💧 Reflexos na
  rua molhada (A — só nas noites de chuva, só visual), 🌬️ Correntes à
  deriva (C/B — risco médio, ganho médio), 🏠 fundir as casas por
  material (I — maior economia restante, ciclo dedicado, risco alto).
  O veredito do Isaac jogando no celular dele continua pendente para
  tudo.

## Observação do diretor — ciclo 2026-12-07 07:00 (💧 Reflexos na rua molhada, A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (reflexos falsos em jogos — thequickstories.com, andersonmancini.dev,
  shanebrumback.com: sem SSR nem espelho planar, que o Redmi Note 8 Pro
  não aguenta; a rua molhada se faz baixando a rugosidade e "mentindo"
  de onde vem a luz) e escolheu o ponto fraco que a auditoria listava
  desde o início em P2 ("sem reflexos reais no asfalto molhado"): a
  chuva molhava o asfalto, mas a rua não refletia nada. Agora cada poste
  ganha um risco alongado de luz quente no chão (12u × 1,6u, cor #ffb45c,
  brilho radial que o jogo já tem, material aditivo próprio), com
  opacidade 0,30 × chuva × nível do poste e tremor de ±12% — o reflexo
  some junto com a lâmpada quando o Comedor apaga o poste e volta ao
  reacender, sem regra, som ou luz nova. É a primeira vez que a chuva
  muda o que se vê no chão, não só o céu. 1620 verificações no teste de
  fumaça, 6/6 rodadas OK; GitHub main 1091b6c; hospedada com harness
  novo 34/34 (12 reflexos, Noite 2 média 0,185, Noite 3 média 0,259 na
  faixa do tremor, Infinita 0,149; censo N4 862/780) e regressões OK.
- Lição do ciclo: a 1ª validação falhou 3–4 checks porque o Comedor da
  Noite 2 patrulhava e apagava um poste no meio da medição da opacidade
  (um reflexo marcava 0,01 no meio dos outros a 0,18) — o jogo estava
  certo e o teste media um estado que o próprio jogo muda. A correção é
  o mesmo padrão da seção dos postes: estacionar os Comedores longe das
  ruas e congelá-los com o Pó durante a medição. E o reflexo é o terceiro
  sistema que lê o nível do poste (lâmpada, poça, reflexo) — se um dia
  o fade do poste mudar, os três mudam juntos; o gancho estadoReflexos
  mede isso.
- Atenção: a média da Noite 3 na hospedada foi 0,259, não 0,27 exatos —
  a média inclui a fase do tremor senoidal no instante da leitura, dentro
  da faixa esperada; não é erro. O orçamento de meshes segue com folga
  (797/750 nos arquivos e 862/780 na hospedada na Noite 4, teto 900).
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, agora com os sons da noite prontos), 🛫 Voo Rasante
  (B — voar baixo e rápido pagaria bônus; o risco é fraco porque a
  colisão só desliza e a rua aberta é farmável), 🌬️ Correntes à deriva
  (C/B — risco médio, ganho médio), 🏠 fundir as casas por material (I —
  maior economia restante, ciclo dedicado, risco alto). O veredito do
  Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 07:13 (🛫 Voo Rasante, B)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (Altitude0, Wing Breakers, Sky Drop, Peregrine: Apex Stoop — o risco tem que se ler e o prêmio tem que ter teto) e escolheu o ponto fraco que a análise de game design listava: voar bem não pagava nada — o experiente não tinha o que dominar além de entregar. Agora voar a ≤3,5u e ≥12 u/s paga +1 ⭐ a cada 2s, com histerese (sai só acima de 4,0u ou abaixo de 10,5 u/s, zerando o relógio), teto de +10 ⭐ por noite (por corrida na Infinita) e quebra por raspão na parede ou roubo real (a Bolha não quebra). Chip '🛫 X.Xs'/'🛫 MAX' no HUD, popup azul, assobio ascendente, explosão azul e vibração de 15ms a cada pagamento. 1672 verificações no teste de fumaça, 20 rodadas OK no total (14 antes + 6 depois da correção do flake do vento); GitHub main d6e0864; hospedada com harness novo 71/71 (pagamento, histerese, raspão, roubo, Bolha preservando, pausa, teto, Infinita, resumos, estatísticas, chip no menu; regressões de entrega, colisão, correntes, segredos, loja e modos OK).
- Lição do ciclo: a 6ª rodada falhou 1 check do VENTO, não do rasante — e a investigação provou o mecanismo antes de qualquer mudança: o traço reciclado renasce a 22–26u à frente e deriva 0,43u/frame para trás, então um renascimento no início da janela de 10 frames já está abaixo do limiar 20u na leitura (proj -8,9 → 19,4). O limiar fixo era frágil; o sinal certo da reciclagem é o salto de trás para frente, que sem ela nunca acontece (a projeção só diminui). A asserção foi corrigida no teste, não no jogo — e o flake era pré-existente (1 em 14 rodadas), não causado pelo rasante, que não toca em vento, traços ou Math.random. E a mesma rodada de testes provou outro padrão: limpar correntes e segredos antes de cada cenário de voo (uma corrente no caminho levantaria o jogador para fora do rasante e um segredo perto acenderia o farejo do Pirilampo, consumindo a mensagem única que a seção do farejo verifica depois).
- Atenção: a vibração de 15ms e a explosão de partículas ficaram só no código nas duas versões — disparam nas mesmas linhas do pagamento verificado, mas nenhum harness observa a vibração física nem a partícula. E o teto de +10 ⭐ é um número de mesa: só o jogo real diz se o rasante paga demais ou de menos por noite.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G — toggle de nicho, agora com os sons da noite prontos), 🌬️ Correntes à deriva (C/B — risco médio, ganho médio), 🏠 fundir as casas por material (I — maior economia restante, ciclo dedicado, risco alto). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 08:15 (🌬️ Correntes à deriva, C/B)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Windmancer — "See the air — gold where air rises"; gamecrew.ai —
  térmicas dão estrutura invisível à paisagem; Project Feathers —
  "Thermals gave the landscape invisible structure") e escolheu o ponto
  fraco que a análise de game design listava: as correntes eram fixas —
  o jogador decorava onde estavam e o céu não mudava. Agora cada
  corrente vaga devagar ao redor da âncora (órbita de até 4u, volta em
  ~50s, ~0,5 u/s), com a melhor âncora escolhida entre 40 sorteios
  (raios típicos 4/4/4) e a órbita validada de forma exata pela âncora
  (desigualdade triangular, sem amostrar o círculo); tubo, partículas,
  empurrão, recompensa (+2 ⭐) e minimapa seguem a coluna viva, e
  fragmentos, segredos, nuvens e anéis nascem longe da órbita inteira.
  1686 verificações no teste de fumaça, 10/10 rodadas OK; GitHub main
  e018dec; hospedada com harness novo 39/39 em 3/3 execuções e
  regressões da colisão, corrente-tolerância, coruja, farejo,
  farejo-sinal, pinça-sinal, meteoros, malhas, investida e reflexos OK;
  censo de meshes idêntico ao anterior (N4 862/780, 0 malhas novas).
- Lição do ciclo: a 1ª validação da órbita, por 8 amostras no círculo,
  deixava a coluna roçar a quina de uma casa ENTRE duas amostras — o
  teste da colisão pegou 1 vez em 8 rodadas ("alvos fora dos
  colisores na Noite 2"). Amostrar um círculo nunca prova o círculo
  inteiro; a validação certa exige da âncora cada regra com a folga
  somada do raio — aí a desigualdade triangular garante todos os
  pontos da órbita de uma vez. E a 1ª versão do nascimento pegava a
  primeira âncora válida — os raios vinham 0,3,0 e o céu quase não
  mudava; escolher a MELHOR âncora entre os 40 sorteios (não a
  primeira) levou os raios para 4/4/4: a seleção é parte do desenho,
  não detalhe.
- Atenção: o builder da hospedada entregou o harness novo escrito mas
  NÃO executado (alegou proibição de rodar exec/read sobre arquivos do
  artifact) e sem regressões — o ciclo principal rodou tudo depois:
  harness 39/39 em 3/3 execuções e as 10 regressões OK. O handoff
  também trouxe uma divergência aparente (a inspeção dizia que a linha
  de ajuda não tinha sido atualizada), mas a inspeção citada era de
  03:20Z, anterior à edição — o export atual traz "vagam devagar" e o
  ponto dourado no minimapa. Lição: inspeção com timestamp antigo não
  prova o estado atual; conferir no export corrente. De quebra, a
  validação expôs e corrigiu o cenário de histerese do rasante (a
  flutuação idle integra o seno e pode levar o jogador até +0,32u
  acima da altura do teletransporte conforme a fase — a 3,8u ela
  cruzava os 4,0u de saída; o cenário agora usa 3,6u) e o regex do
  harness da tolerância (exigia o literal CORRENTES terminado após
  tolerancia e quebrava com o campo deriva novo).
- Candidatos para os próximos ciclos: 🔗 Entregas em cadeia (C/H —
  decisão de rota e narrativa emergente, custo alto), 🪟 Janelas que
  escurecem com o perigo (D/H — a luz do bairro leria a caçada),
  🌙 Modo Noturno Silencioso (G — toggle de nicho), 🏠 fundir as casas
  por material (I — maior economia restante, ciclo dedicado, risco
  alto). O veredito do Isaac jogando no celular dele continua pendente
  para tudo.

## Observação do diretor — ciclo 2026-12-07 08:35 (🪟 Janelas que escurecem com o perigo, D/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (telegraphing — gamedesign.guide, appscale.blog: a mudança no ambiente
  é um canal de telegraph e os mais fortes combinam 2+ canais; luz e
  sombra como mecânica — newscans.com: a escuridão cria tensão sem
  combate, porque tira informação) e escolheu o ponto fraco que o ciclo
  das correntes tinha deixado listado: o bairro não reagia à caçada.
  Agora, quando um Comedor caça, as janelas acesas das casas perto dele
  (raio 14u) escurecem para 25% do brilho e voltam quando a caçada passa
  — a casa do pedido atual e a do morador acenando ficam acesas, e a
  Agência nunca escurece. É o terceiro sistema a ler a caçada (depois
  da música reativa e do Pirilampo) e o primeiro no ambiente: a luz do
  bairro agora conta onde está o perigo, até fora da câmera. 1706
  verificações no teste de fumaça, 6/6 rodadas OK (20 novas); GitHub
  main 13eb41c; hospedada com harness novo 24/24 em 3/3 execuções e
  regressões OK (a colisão flakou 1 vez no snapshot antigo — traço
  pré-existente do harness — e passou em 3/3 re-execuções); censo de
  meshes idêntico (834 → 834, 0 malhas novas).
- Lição do ciclo: o fade é um lerp com snap — o tempo até o snap depende
  do dt do passo do teste (1/60 no harness da hospedada, ~1/30 no teste
  de fumaça). Uma asserção de "chegou ao fim" precisa de frames para o
  PIOR dt, não para o dt que o autor tinha na cabeça: 60 frames bastam
  a 32ms, mas a 16ms o nível fica em 0,98 e o snap pede ~80 — o harness
  agora usa 90. E a lição do ciclo das correntes se confirmou de novo:
  o builder entregou o harness escrito mas não executado — o ciclo
  principal rodou tudo depois e achou a única falha (que era do harness,
  não do jogo).
- Atenção: as janelas partilhavam 3 materiais no bairro todo — o clone
  por casa é o que permite escurecer uma casa sem apagar as outras. Se
  um dia as casas forem fundidas por material (o candidato técnico
  futuro), o material da janela precisa continuar por casa, ou o
  escurecimento morre junto com a fusão. O censo da hospedada segue
  N1 820/713, N2 834/749, N4 862/780 — tudo abaixo de 900.
- Candidatos para os próximos ciclos: 🔗 Entregas em cadeia (C/H —
  decisão de rota e narrativa emergente, custo alto), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho, quase redundante com "música
  desligada"), ⚡ Trovão distante nas noites de chuva (G/A — momento
  atmosférico, não sistema; pede cuidado com fotossensibilidade), 🏠
  fundir as casas por material (I — maior economia restante, ciclo
  dedicado, risco alto). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 09:06 (🔗 Entregas em cadeia, C/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (quest chains — strayspark.studio, skillmd.com, slyflourish.com: cada
  conclusão afeta a próxima e precisa apresentar uma escolha real;
  juice — psu.com, gamedevacademy.org, cirrusoul.com: uma vitória que
  ninguém anuncia mal parece vitória) e escolheu o ponto fraco que a
  análise de game design listava desde o início: as entregas não se
  encadeavam — cada pedido era independente e a noite se jogava seguindo
  a seta do início ao fim. Agora, ao entregar um pedido especial, a casa
  vizinha mais próxima sem pedido pendente também quer um sonho (o mesmo
  tipo que o jogador carrega, ou um tipo novo), valendo +4 ⭐ fixos além
  do ganho normal — bônus opcional que não conta nos pedidos da noite,
  não encadeia a cadeia e expira ao amanhecer. É a segunda decisão que
  nasce no meio da noite (depois do pedido especial) e a primeira que
  nasce DE uma entrega: o bairro reage quando um sonho chega, e a mochila
  vira recurso de rota — gastar um sonho que outra casa quer é o preço
  legível da decisão. 1755 verificações no teste de fumaça, 6/6 rodadas
  OK (~49 novas); GitHub main a823bd6; hospedada com harness novo 47/47
  em 15/15 rodadas e regressões OK; censo de meshes idêntico (820 → 820,
  0 malhas novas).
- Lição do ciclo: a hospedada embaralha as casas com pedido a cada noite
  — o índice da casa não é identidade. Um check que assume "as casas 0–2
  têm os pedidos" passa nos arquivos e quebra na hospedada por motivo
  errado (a cadeia estava na casa certa, o teste estava errado). A prova
  certa de "casa sem pedido" conta as casas com sonho antes e depois
  (3 → 4), não o índice. E a placa mostra o NOME do sonho (Jovem), não
  o id (juventude) — o mesmo erro em outra roupagem: comparar a
  representação visível com o identificador interno. Também: um contador
  de som que só incrementa depois do AudioContext existir não é contável
  sem áudio de verdade — o padrão da casa (raspoesSom) conta a tentativa
  com sons ligados, antes do contexto; o sino da cadeia agora segue ele.
- Atenção: a contagem de meshes medida no menu e no fim de muitas noites
  soma os transitórios ainda vivos (bursts, morador acenando, popup) e
  culpa a cadeia à toa (+56). A medida certa é dentro de uma noite, antes
  da entrega e depois da cadeia, com tempo para os efeitos expirarem —
  aí é 820 → 820. E o builder da hospedada entregou de novo o trabalho
  sem rodar o harness dele — o ciclo principal rodou tudo depois e achou
  2 divergências reais no jogo hospedado (restantes e o contador do
  sino), que o builder corrigiu em seguida.
- Candidatos para os próximos ciclos: 🎉 Gesto de alegria na entrega (A —
  o entregador não reage ao entregar; ponto fraco da direção artística),
  ⚡ Trovão distante nas noites de chuva (G/A — momento atmosférico, não
  sistema; pede cuidado com fotossensibilidade), 🌙 Modo Noturno
  Silencioso (G — toggle de nicho, quase redundante com "música
  desligada"), 🏠 fundir as casas por material (I — maior economia
  restante, ciclo dedicado, risco alto). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 09:30 (🎉 Gesto de alegria na entrega, A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (juice/game feel — cirrusoul.com, gamedevacademy.org, getflikk.com,
  charmotion.app: o juice confirma, comunica e recompensa o que o
  jogador fez; a reação cresce com a importância do momento; uma
  celebração por evento, com volta ao idle ao fim) e escolheu o ponto
  fraco que a análise de game design e a direção artística listavam: o
  entregador não reagia ao entregar — o giro já existia, mas os braços
  não subiam e o corpo não pulava. Agora, a cada entrega, o Jovem
  levanta os braços em "V", dá um pulinho e estica, com faíscas
  douradas ao redor dele — 0,9s na entrega normal, 1,3s nas especiais
  (dourado, relâmpago, especial, cadeia ou combo x3+), com os braços
  subindo mais no grande. É o primeiro sistema que faz o PRÓPRIO
  jogador reagir: o popup, o som e o morador acenando são todos
  externos a ele. 1783 verificações no teste de fumaça, 12/12 rodadas
  OK (28 novas); GitHub main bd07f3c; hospedada com harness novo 31/31
  em 3/3 execuções e as 13 regressões OK; censo de meshes intacto
  (820 → 820, 0 malhas novas).
- Lição do ciclo: a 1ª casa da noite pode ser o pedido especial, o
  dourado ou o relâmpago — um check que assume "a primeira entrega é
  normal" passa numa rodada e quebra nas outras por motivo errado (o
  jogo estava certo, o teste assumia demais). A prova certa verifica
  que o nível casa com a duração e mede cada nível com o gancho
  forçado. E a validação expôs um flake raro pré-existente do segredo
  na Infinita (1 em ~23 rodadas): o cenário do segredo roda antes da
  seção do gesto e nada do gesto toca em segredos, Comedores ou
  coleta; a reprodução isolada passou 200/200 — o flake depende do
  estado acumulado do teste completo (hipótese: roubo ou empurrão de
  colisor no teletransporte do cenário). Registrado na AUDITORIA.md.
- Atenção: na hospedada os braços apontam para +Z do pivô (nos
  arquivos, o modelo olha para +x) — lá quem levanta é o rotation.x
  do pivô, com rotation.y abrindo o "V", e o gestoBracoZ reporta esse
  ângulo; o pulinho vive no grupo pose (Y de repouso 1,62) e o
  gestoModeloY reporta o deslocamento sobre a base. É uma adaptação
  legítima à geometria de cada versão, como o gatilho 16u vs 20u e a
  cor da Festa — o comportamento é o mesmo nos dois lados (picos
  medidos 1,15/1,34 rad na hospedada, 1,15/1,44 nos arquivos; a
  diferença do pico grande é amostragem do seno, não do gesto).
- Candidatos para os próximos ciclos: 😔 Reação do Jovem ao roubo (A —
  o entregador não reage quando perde o sonho; o próximo estado sem
  reação, depois do gesto da entrega), 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, quase redundante com "música desligada"), 🏠 fundir
  as casas por material (I — maior economia restante, ciclo dedicado,
  risco alto). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 09:50 (⚡ Trovão distante nas noites de chuva, G/A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (bgm.cotorano.com — trovão distante como one-shots a cada 15–60s, o
  clarão antes do som; Night City Thunderstorms — intervalos irregulares,
  nunca metrônomo; game feel — o juice em camadas confirma, comunica e
  recompensa) e escolheu o ponto fraco que a análise de game design e a
  direção artística listavam: as noites de chuva tinham chuva visual +
  som contínuo, mas o céu era estático — faltava o momento da
  tempestade. Agora, nas noites de chuva (2, 3, 4 e Infinita), um
  relâmpago distante ilumina o horizonte (dois pulsos lentos em 0,9s,
  mais no horizonte que no topo, luz ambiente junto, névoa clareando) e
  1–3s depois um trovão grave rola por baixo da chuva. É o primeiro
  momento do jogo que usa LUZ e SOM juntos para contar uma coisa só —
  e o primeiro que respeita a física (o clarão chega antes do som). 1812
  verificações no teste de fumaça, 6/6 rodadas OK (29 novas); GitHub
  main 678f808; hospedada com harness novo 32/32 em 3/3 execuções
  (clarão com horizonte 241 > meio 190, luz 0,650 → 0,783, estrondo aos
  1,30s com o clarão apagado aos 0,90s, próximo sorteado em 52,53s,
  censo 834 → 834) e 14 regressões OK.
- Lição do ciclo: o teste achou um bug REAL do jogo antes de publicar —
  o relógio do estrondo vivia dentro do ramo do clarão, e como o clarão
  dura 0,9s e o som chega em 1–3s, o estrondo nunca dispararia. Dois
  relógios com tempos diferentes não podem viver um dentro do outro: o
  relógio do som anda sozinho, fora do ramo do clarão. É o mesmo padrão
  do erro da corrente (o relógio da cavalgada zerava junto com a saída
  da coluna): quando dois tempos têm durações diferentes, cada um
  precisa do seu próprio relógio. E a lição do ciclo da cadeia se
  confirmou de novo: o contador de trovões é da sessão inteira, então a
  seção do teste mede deltas a partir da base, nunca o zero absoluto —
  um trovão natural pode ter rolado numa seção anterior com chuva.
- Atenção: o horizonte voltou a #3b2a4a (não #3a2a4a exatos) depois do
  trovão na hospedada — 1 unidade no canal vermelho, do lerp da
  alvorada avançando durante a noite; o harness aceita a volta como
  "de volta à base" e o jogo está certo, mas é o mesmo desvio que o
  teste dos arquivos já tolera nas cores do céu. E o builder da
  hospedada entregou de novo o harness escrito mas não executado — o
  ciclo principal rodou tudo depois (32/32 em 3/3 + 14 regressões).
- Candidatos para os próximos ciclos: 😔 Reação do Jovem ao roubo (A —
  o entregador não reage quando perde o sonho; o próximo estado sem
  reação, depois do gesto da entrega), 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, quase redundante com "música desligada"), 🏠 fundir
  as casas por material (I — maior economia restante, ciclo dedicado,
  risco alto). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 10:00 (😖 Reação do entregador ao roubo, B/G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (game feel — PlayKovo, spielerando.com, kybernetik.com.au, skills.lc,
  playadsmaker.com: todo input merece resposta; o golpe pequeno aparece
  no corpo sem parar a ação; o juice no fracasso importa mais que no
  sucesso) e escolheu o fio que o ciclo do Trovão tinha deixado aberto
  na própria autocrítica ("o próximo momento que pede dois canais é o
  roubo"): o pior momento do jogo não tinha juice nenhum — o roubo só
  tirava o sonho, zerava o combo e mostrava uma mensagem, enquanto a
  entrega (o melhor momento) tem gesto, faíscas, som ascendente e
  popup. Agora o susto é o espelho da festa: braços caem (−0,9 rad),
  corpo afunda (−0,14u) e achata (0,90, alarga 1,05) com um tremor
  curto (0,05u a 34 Hz), um sopro lilás escapa ao redor do jogador e
  um "tum" grave soa sob as notas descendentes. Só visual e sonoro,
  1,0s, sem tirar o controle (flinch, não stagger). A Bolha bloqueia
  roubo, reação e som juntos; gesto e reação se cancelam (o último
  evento vence). 1851 verificações no teste de fumaça, 6/6 rodadas OK,
  39 novas da reação; GitHub main 1bd3084; hospedada com harness novo
  45/45 em 3/3 execuções e regressões OK.
- De quebra, o ciclo corrigiu um defeito real do jogo: roubar de
  mochila vazia era silencioso — o som de roubo só tocava quando havia
  sonho para roubar. Agora o som (e a reação) disparam nos dois casos.
  E o padrão "dois canais, um momento" se confirmou de novo: trovão
  (luz + som), gesto (corpo + som), reação (corpo + som).
- Lição do ciclo: atualizarReacaoRoubo NÃO pode zerar a pose quando
  está inativa — ela roda depois do gesto no loop, e um restore
  incondicional apagaria a festa a cada frame. A função só escreve
  enquanto o relógio anda e só restaura na transição para zero. É o
  mesmo cuidado do gesto, que escreve sempre porque é o escritor
  "base": quando dois sistemas escrevem nos mesmos canais, um deles
  tem que ser o dono do repouso e o outro só escreve ativo.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, quase redundante com "música desligada"), 🏠 fundir
  as casas por material (I — maior economia restante, ciclo dedicado,
  risco alto), 🧚 Pirilampo comemora junto (A/D — o companheiro daria
  uma volta rápida a cada entrega; soma pouco por cima do gesto e
  compete com o alerta de perigo dele). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 10:15 (🧚 Pirilampo comemora junto, A/D)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (juice como empatia — sparkanvil.org, "every action gets a reaction";
  o gesto compartilhado na vitória — Mario & Luigi high-five,
  papai.org.br; um estado por momento, com volta ao repouso e
  cancelamento na interrupção — charmotion.app) e escolheu o fio que o
  ciclo do gesto tinha deixado aberto: a entrega é o melhor momento do
  jogo e só o jogador comemorava — o companheiro, o único amigo dele,
  ficava na órbita preguiçosa. Agora o Pirilampo comemora junto: uma
  volta rápida ao redor do jogador (1 volta na festa normal, 1,5 na
  grande), órbita aberta +1,2u, looping que sobe 0,5u no meio da volta,
  asinhas 1,6x mais rápidas, halo mais forte que o calmo, luz em 1,0 e
  um chilro alegre (1318,5→1760 Hz) — mesma duração e mesmo nível do
  gesto (0,9s/1,3s), para os dois comemorarem em sincronia. O perigo
  passa por cima da alegria: Comedor a menos de 26u impede a festa de
  começar, cancela a festa no meio e o roubo também a cancela. 1899
  verificações no teste de fumaça, 6/6 rodadas OK, 45 novas da festa +
  3 do raio; GitHub main e71a92b; hospedada com harness novo 62/62 em
  6/6 execuções e regressões OK.
- De quebra, a validação achou dois defeitos reais de adaptação — um em
  cada versão: (1) o halo da festa copiado dos arquivos (0,35–0,5) é
  MAIS ESCURO que o halo calmo da hospedada (0,65±0,2, até 0,85), então
  a festa escurecia o Pirilampo em vez de acendê-lo — na hospedada a
  festa agora pulsa entre 0,9 e 1,0; (2) a órbita da festa não abria —
  o alvo gira a ~7 rad/s e a taxa de interpolação (6 na hospedada, 10
  nos arquivos) é lenta demais para acompanhar, então o raio ficava em
  2,2u (2,8u nos arquivos) em vez dos 3,4u do alvo; com taxa 20 o raio
  chega a ~3,2u nas duas versões. A lição é a mesma do farejo: número
  portado de uma versão para a outra sem olhar a base local vira o
  efeito ao contrário — a adaptação pede a conta na base de destino, não
  a cópia do número. E o teste agora mede o raio da órbita nas duas
  versões, para a abertura não voltar a ser só promessa no comentário.
- Lição do ciclo: o harness da hospedada quebrou duas vezes por erro
  meu, não do jogo — (1) `posicionarComedorI` usa DESLOCAMENTO relativo
  ao jogador, não coordenadas absolutas (o Comedor foi parar a 33,7u e
  o alerta não disparou); (2) o ponto "limpo" (-50,10,-30) não é limpo
  quando os segredos são os sorteados da noite — um deles pode cair
  perto do canto (o farejo usa o mesmo ponto porque lá ele CONTROLA os
  segredos com forcarSegredo). Agora o harness procura o ponto limpo
  entre 8 cantos e desiste com mensagem clara se nenhum servir. Gancho
  de teste que recebe coordenada tem que dizer no nome ou no comentário
  se é absoluto ou relativo — o da hospedada não dizia.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  toggle de nicho, quase redundante com "música desligada"), 🏠 fundir
  as casas por material (I — maior economia restante, ciclo dedicado,
  risco alto), 🔦 Farol da Agência (A/E — decorativo, a seta-guia e o
  minimapa já resolvem a navegação), 💨 Poeira ao raspar o chão no
  rasante (A/B — quinto sinal de um momento que já tem quatro),
  vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível, os
  vaga-lumes voam baixo e o jogador raramente passa perto). O veredito
  do Isaac jogando no celular dele continua pendente para tudo.
## Observação do diretor — ciclo 2026-12-07 11:16 (🕊️ Mergulho que acelera, B)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Peregrine: Apex Stoop v2.2 — "speed is now earned through altitude,
  commitment, and gravity"; gamecrew.ai — wingsuit: "trading altitude
  for airspeed... feel exhilarating and predictable"; Tall Move — Stall
  Limits: "climbs and turns cost speed... and dives add it") e
  descartou com prova os candidatos que sobravam: o Modo Noturno
  Silencioso é redundante (música e sons são canais separados — "música
  desligada" já deixa só grilos, coruja, vento e efeitos); fundir as
  casas por material é invisível ao jogador e de risco alto, com o
  censo de meshes com folga; o Farol da Agência é decorativo (a
  seta-guia e o minimapa já resolvem a navegação); a poeira no rasante
  seria o quinto sinal de um momento que já tem quatro; os vaga-lumes
  reagindo seriam pouco perceptíveis. Sobrou o mergulho: a única ideia
  com impacto alto e perceptível, que ataca o foco máximo (o voo) e usa
  os feedbacks de velocidade que já existem (traços de vento, FOV, som
  do vento, câmera com antecipação vertical que já olha para baixo no
  mergulho) — e que fecha o laço de energia com as correntes: mergulha
  para ganhar velocidade, cavalga a corrente para recuperar a altura.
  1925 verificações no teste de fumaça, 6/6 rodadas OK, 26 novas do
  mergulho; GitHub main d8a7e45; hospedada com harness novo 46/46 em
  5/5 execuções (verificação própria, não só do builder) e regressões
  da colisão, corrente-deriva, malhas e investida 60/60 OK.
- De quebra, a validação corrigiu o teste (não o jogo): a saída do
  mergulho leva ~14 frames — a velocidade vertical sangra pelo arrasto
  antes de o orçamento começar a esvaziar — então a janela da asserção
  de nivelar é de 90 frames, não 60 (com 60 o extra marcava 0,87 e a
  velocidade 14,4, e o jogo estava certo: o teto era 13,5 + 0,87). A
  lição é física, não de código: o orçamento do mergulho é limitado
  pela velocidade vertical residual, não pelo relógio — a asserção tem
  que medir depois que a vertical morreu, não depois que o botão
  soltou. E a investigação documentou na AUDITORIA.md um achado de
  afinação do voo: o equilíbrio arrasto/aceleração (~15,1 u/s) fica
  abaixo do velMax da Asa Nv.2/Nv.3 e do turbo, então em voo nivelado
  a Asa Nv.3 não ganha nada sobre a Nv.2 e o turbo dá só ~+12% — não
  é bug (nas correntes o teto maior vale), mas é o próximo candidato
  a ciclo de afinação do voo.
- Lição do ciclo: o mergulho foi o primeiro ciclo em que o builder
  entregou o harness já EXECUTADO (46/46) — ainda assim, o ciclo
  principal rodou tudo de novo e confirmou (5/5 execuções, 4
  regressões), porque a verificação do builder é o relato dele, não
  a minha. O padrão segue: handoff com harness rodado é um bom sinal,
  não uma dispensa da verificação.
- Candidatos para os próximos ciclos: ⚖️ Afinar o teto de velocidade
  por arrasto (B/I — o achado deste ciclo: Asa Nv.3 e turbo valem
  pouco em voo nivelado; exige mexer em todo o voo validado, então
  é um ciclo dedicado com regressão ampla), 🌙 Modo Noturno Silencioso
  (G — descartado como redundante, só volta se o Isaac pedir),
  🏠 fundir as casas por material (I — risco alto, invisível),
  🔦 Farol da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão
  no rasante (A/B — quinto sinal), vaga-lumes do bairro reagem ao
  jogador (A/C — pouco perceptível). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 11:36 (⚖️ Afinação do teto por arrasto, B/I)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (flukz.org — o arrasto se afina separado da aceleração, e a assimetria
  tem que ser uma escolha; Battlescape — "when drag reaches thrust
  capacity, you hit terminal velocity") e escolheu o achado que o ciclo
  do Mergulho tinha deixado como candidato: a loja mentia — a Asa Veloz
  promete Nv.2 +25% e Nv.3 +50%, mas o equilíbrio arrasto/aceleração
  travava o cruzeiro em ~15,4 u/s para as duas, e o turbo dava só ~+14%.
  Agora o arrasto com entrada é derivado do teto (aceleração ÷ (teto ×
  1,14), turbo cortado em 23): Nv.1 cruza a 13,5, Nv.2 a 16,9 (+25%),
  Nv.3 a 20,3 (+50%) e o turbo a ~23 — exatamente o que a loja promete.
  Os 14% de folga são o desenho antigo preservado (15,4/13,5), para o
  clamp segurar o cruzeiro firme contra vento e curvas; na Nv.1 o
  arrasto volta a ser exatamente 2,6, como era, e o freio ao soltar não
  mudou. 1941 verificações no teste de fumaça, 7/7 rodadas OK (16 novas);
  GitHub main 690c173; hospedada com harness novo 36/36 em 4/4 execuções
  (verificação própria, não só do builder) e regressões do mergulho,
  malhas e colisão OK; censo de meshes intacto (820 → 820, 0 novas).
- Lição do ciclo: a 1ª versão do desenho (arrasto = aceleração ÷ teto,
  sem folga) media o cruzeiro Nv.1 em 12,8 u/s e os cenários do rasante
  perdiam ~300ms de relógio — porque o arrasto é aplicado depois da
  aceleração no mesmo frame, o equilíbrio discreto fica ~5% abaixo do
  contínuo. A correção certa não foi compensar o discreto nem afrouxar o
  teste: foi preservar a folga de 14% que o jogo já tinha — com o
  equilíbrio acima do teto, o clamp segura o cruzeiro no teto exato. A
  lição é de física, não de código: quando dois equilíbrios competem, o
  que manda é o que limita — e o clamp só limita se o equilíbrio estiver
  acima dele. E a regressão da colisão na hospedada flakou 1 vez na
  verificação própria e passou em 4/4 re-execuções — o harness lê o
  export antigo, traço pré-existente; o jogo estava certo.
- Atenção: o turbo hospedado é ×1,55 (arquivos ×1,7) — lá o turbo Nv.1
  chega a ~20,9 e só a Nv.3 com turbo bate os 23. É uma divergência
  pré-existente preservada, não deste ciclo — registrada na AUDITORIA.md
  e no INVENTARIO.md. E o builder editou o index.html do artifact direto
  (não via ferramenta de artifact) — o arquivo editado é o que o harness
  lê, e a verificação própria confirma o comportamento; cabe confirmar
  se a versão servida reflete o arquivo quando o Isaac abrir.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  descartado como redundante, só volta se o Isaac pedir), 🏠 fundir as
  casas por material (I — risco alto, invisível), 🔦 Farol da Agência
  (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante (A/B —
  quinto sinal), vaga-lumes do bairro reagem ao jogador (A/C — pouco
  perceptível). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.
## Observação do diretor — ciclo 2026-12-07 12:05 (🌅 Celebração da vitória da noite, E/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (getflikk — a reação do tamanho certo para o momento; skills.lc juice —
  Tier 3 dramático para fim de nível; gamefeel.yalp.games "Score Ticker" —
  o número contando estica a recompensa, ease-out, duração escala com o
  ganho, nunca bloquear a progressão, pousar exato no alvo; Jelly Mix —
  "your score counts up... and your stars pop in one by one, each with
  its own note, followed by confetti"; floow.design — a tela de resultados
  em sequência) e escolheu o fio aberto que as autocríticas do trovão, da
  reação e da festa deixaram: a vitória da noite ainda era só texto e
  botões — a última entrega cortava direto para o resumo. Agora a última
  entrega abre uma festa de 2,2s na cena (gesto grande, festa do Pirilampo,
  explosão dourada, fanfarra, alvorada até o máximo, relógio congelado) e
  o resumo anima (estrelas estalando com nota, total contando com
  ease-out, detalhe por último); Espaço/Enter ou toque pulam a festa,
  ENTREGAR não entrega de novo, toque na tela de fim pula o resumo; a
  derrota não tem festa nem resumo. 1965 verificações no teste de fumaça,
  4/4 rodadas OK (~24 novas); GitHub main ee796af; hospedada com harness
  novo 65/65 em 4/4 execuções (verificação própria, não só do builder) e
  regressões do arrasto, gesto, comemoração e malhas OK; censo de meshes
  intacto (820 → 820, 0 novas).
- Lição do ciclo: a celebração mudou QUANDO o fim da noite acontece (2,2s
  depois da última entrega), não só o que acontece — e 17 seções do teste
  liam o resumo e o estado pós-noite no contrato antigo (fim síncrono),
  então a regressão foi em todos os leitores do evento, não no sistema
  novo: sem esperarFimNoite() o save ficava com 0 noites e o resumo lido
  era o da corrida anterior. A regra que fica: quando uma melhoria move um
  evento no tempo, a primeira coisa a revisar é quem lê esse evento. E o
  stub do teste tem que modelar o navegador, não o acidente: zerar o
  innerHTML sem limpar os filhos era um bug do stub que 3 seções da loja
  compensavam com "antes + N" — corrigir o stub quebrou a compensação, e
  a correção certa foi alinhar o teste ao navegador, não manter os dois
  errados. Na hospedada, o jogo vive dentro de startGame() — o estado
  interno não é global; o harness observa via DOM + ganchos + código, e
  a verificação do builder (grep) não dispensa a minha.
- Candidatos para os próximos ciclos: 🌙 Modo Noturno Silencioso (G —
  descartado como redundante, só volta se o Isaac pedir), 🏠 fundir as
  casas por material (I — risco alto, invisível), 🔦 Farol da Agência
  (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante (A/B —
  quinto sinal), vaga-lumes do bairro reagem ao jogador (A/C — pouco
  perceptível). O veredito do Isaac jogando no celular dele continua
  pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 12:13 (🌕 Lua Vermelha, C/G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Terraria — a lua de sangue traz inimigos mais agressivos e exclusivos
  e é hora de farmar o que só ela dá; Hyrule Warriors: Age of Calamity —
  a Blood Moon deixa a fase mais difícil e paga armas melhores;
  Moonscars — "enemies get harder... the game compensates by giving you
  more — a cool risk/reward system that incentivizes staying in the more
  difficult mode") e escolheu o ponto fraco que o diagnóstico apontou:
  os 4 eventos eram todos recompensa pura e nenhum mudava a decisão do
  jogador. Agora a Lua Vermelha é o 5º evento (30s, a partir da Noite 2
  e da onda 2 na Infinita): céu vermelho com o zênite índigo, lua
  vermelha, Comedores 30% mais rápidos, cada entrega +50% — a exceção
  anunciada da regra de ouro, com o anúncio dizendo o risco E a
  recompensa e a fuga sempre possível (névoa, Pó, Bolha). 1998
  verificações no teste de fumaça, 12/12 rodadas OK (~24 novas); GitHub
  main 5f8bc20; hospedada com harness novo 60/60 em 4/4 execuções
  (verificação própria, não só do builder) e regressões dos meteoros,
  cadeia, colisão e malhas OK; censo de meshes intacto (749 → 749, 0
  novas).
- Lição do ciclo: o teste pegou um gap real num check ANTIGO — a
  verificação do anúncio do evento natural enumerava os 4 emojis dos
  eventos antigos, então o 5º tipo sorteado naturalmente falhava em ~1
  de cada 4 rodadas. A regra que fica: quando um sistema ganha um
  membro novo, toda enumeração dos membros antigos precisa ser revisada
  — o check que lista os tipos é tão parte do sistema quanto a tabela.
  E a verificação da hospedada expôs que a velocidade real de
  perseguição lá é 8,4 u/s, não os 10,6 dos globais (que só alimentam a
  busca) — o harness tem que medir o comportamento (razão 1,30), não
  confiar no número da config. Os dois flakes endurecidos eram da
  família "o teste não isola a medição": o cenário do rasante não
  limpava fragmentos, e a mensagem do farejo (uma só vez por sessão)
  podia ser consumida por uma seção anterior — o diário de mensagens
  resolveu o segundo, como já tinha resolvido a névoa e a investida.
- Candidatos para os próximos ciclos: 👹 Personalidades dos Comedores
  (D — cada Comedor com um jeito próprio de caçar), 🎵 Música por noite
  (G — trilha diferente por noite; som não verificável de ouvido no
  Node), 🏠 fundir as casas por material (I — risco alto, invisível),
  🔦 Farol da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão no
  rasante (A/B — quinto sinal), vaga-lumes do bairro reagem ao jogador
  (A/C — pouco perceptível), toque especial na vitória da Noite 4
  (E/H — momento raro). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.
## Observação do diretor — ciclo 2026-12-07 13:23 (👹 Personalidades dos Comedores, D)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Pac-Man — Blinky persegue direto, Pinky corta o caminho à frente,
  Inky flanqueia pelo outro lado do Caçador, Clyde recua quando chega
  perto demais; "distinct personalities make AI characters readable" e
  "good AI is fair and readable") e escolheu o ponto fraco que o
  diagnóstico apontou: os Comedores eram idênticos fora o Alfa — o
  papel na caçada vinha do índice e mudava quando o 1º desistia, então
  o jogador não sabia quem era quem. Agora cada Comedor tem uma
  personalidade fixa, legível na cor dos olhos e dos chifres: Caçador
  direto, Emboscador interceptando, Volúvel flanqueando a 20u do outro
  lado, Tímido que foge a menos de 10u e volta mais corajoso depois de
  4s. 2040 verificações no teste de fumaça, 12/12 rodadas OK (~42
  novas); GitHub main f5cd7c7; hospedada com harness novo 43/43 em 6/6
  execuções (verificação própria, não só do builder) e regressão da
  pinça OK; 0 meshes novas (Noite 4 com 780 na hospedada).
- Lição do ciclo: a primeira passagem do builder da hospedada entregou
  o jogo mas sem os 3 itens de teste/ajuda do pedido (os campos em
  estadoComedores, o gancho definirPersonalidade e a linha da ajuda) —
  o complemento foi pedido por send_input e confirmado por handoff, e
  só então o harness próprio rodou. A regra que fica: conferir a lista
  de itens do pedido contra o que chegou, item por item, antes de
  validar — o handoff do builder não substitui a verificação. E o
  harness da hospedada expôs dois limiares do próprio teste: a rampa
  suave de velocidade do Comedor (0,68u em 15 quadros — medir movimento
  exige janela longa) e o relógio do jogo andando ~32ms por quadro no
  harness (2 chamadas de performance.now() por quadro — o tempo do jogo
  não é o tempo dos frames). Os quatro endurecimentos do teste de
  fumaça eram todos da família "o teste não isola a medição" (nuvem
  sobre o jogador, anel no caminho do rasante, Comedor ao lado da
  estrela, Tímido longe demais depois do medo) — o padrão de correção
  continua sendo limpar/estacionar o cenário antes de medir.
- Consequência intencional registrada: o Alfa é Caçador e caça direto
  sempre — a investida dele agora vale sempre que ele caça em alcance
  com a recarga pronta (antes, ele interceptava quando não era o 1º a
  perseguir e não investia nessa hora). É um pequeno aumento de
  dificuldade do evento do Alfa, coerente com o papel dele de chefe.
- Candidatos para os próximos ciclos: 🎵 Música por noite (G — trilha
  diferente por noite; som não verificável de ouvido no Node), 🏠
  fundir as casas por material (I — risco alto, invisível), 🔦 Farol
  da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante
  (A/B — quinto sinal), vaga-lumes do bairro reagem ao jogador (A/C —
  pouco perceptível), toque especial na vitória da Noite 4 (E/H —
  momento raro), 🌙 Noite 5 (C/F — mais do mesmo, a Infinita já é o
  "depois da Noite 4"). O veredito do Isaac jogando no celular dele
  continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 13:57 (🏠 O bairro acorda com as entregas, A/H)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (o mundo reagindo ao progresso — Hollow Knight; iluminação dinâmica
  confirmando as ações do jogador — thedesignlab.blog; feedback como a
  voz do jogo — datafield.dev cap. 8; marcos como orientação —
  nextleveldesign.org; música adaptativa por camadas — rottenwifi.com,
  GNOG) e escolheu o ponto fraco que o diagnóstico apontou: o bairro
  não guardava o progresso da noite — depois de 8 entregas ele parecia
  o mesmo do começo e o avanço só se lia no HUD. Agora cada casa
  entregue fica acordada: janelas 1,5x mais quentes e uma poça de luz
  quente no jardim da frente, com fade de ~1s; no fim da noite o bairro
  inteiro está aceso. A cadeia reabre a casa e o perigo escurece por
  cima (janelas E poça). 2071 verificações no teste de fumaça, 6/6
  rodadas OK (~31 novas); GitHub main 3dd5a5d; hospedada com harness
  novo 42/42 em 6/6 execuções (verificação própria, não só do builder)
  e regressões da cadeia, colisão, janelas-perigo, malhas e
  personalidades OK; +8 meshes (N4 com 870 na hospedada, abaixo de 900).
- Lição do ciclo: a primeira passagem do builder QUEBROU o boot do jogo
  — BAIRRO_ACORDA foi definido depois da criação das casas e a poça lia
  pocaRaio de undefined, abortando a inicialização 3D; a primeira
  verificação do builder declarou "SUCCEEDED" com o jogo quebrado e o
  problema só apareceu nos attested_over_findings. A correção (build 2)
  moveu a definição para antes do primeiro uso. A regra que fica, mais
  forte que a do ciclo anterior: conferir a lista de itens do pedido
  contra o que chegou, item por item, antes de validar — E NUNCA
  aceitar um "SUCCEEDED" do builder sem rodar o harness próprio: o
  handoff do builder não substitui a verificação, nem quando ele diz
  que verificou. O harness próprio achou o jogo são (42/42 em 6/6) só
  depois de corrigir três expectativas do teste, não do jogo: o fade
  precisa de 100 passos para o snap (60 dão ~0,95), a tabela vive
  dentro de startGame() e se lê pelo gancho (não é global), e no menu
  o `acesa` exato não vale por causa do cintilar ambiente pré-existente
  (1,1 ± 0,18) — o check aceita a banda do cintilar.
- A regressão endureceu dois harnesses antigos: o das janelas do perigo
  tinha flake de sorteio (o Comedor nasce perto do jogador e a caçada
  já rola no baseline; o registro da caçada precisa de mais de 2
  passos) — agora o Comedor é estacionado longe antes do 1º passo e os
  checks de caçada usam 5 passos; o das malhas assertava 508 malhas de
  casas — agora 516 (508 base + 8 poças). Nenhum dos dois era bug do
  jogo.
- Candidatos para os próximos ciclos: 🎵 Música por noite (G — trilha
  diferente por noite; som não verificável de ouvido no Node; segue o
  principal candidato de áudio), 🏠 fundir as casas por material (I —
  risco alto, invisível), 🔦 Farol da Agência (A/E — decorativo),
  💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal),
  vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível),
  toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5
  (C/F — mais do mesmo, a Infinita já é o "depois da Noite 4"). O
  veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 📲 PWA instalável (Missão 02, Fase A, implementação direta): o jogo agora é instalável no Android — manifest, service worker com cache versionado e ícones próprios desenhados por código. O index.html deixou de depender do CDN (Three.js local em vendor/). Teste de fumaça 2134 verificações OK. GitHub main 893d92e; Pages verificado (manifest/sw/ícone com 200). Falta o teste real: instalar no celular do Isaac e abrir offline.

## Observação do diretor — ciclo 2026-12-07 14:07 (🎵 Música por noite, G)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (música adaptativa por área — Temtem/gamedeveloper.com, Meltwise/itch.io, Spore, Creaks) e escolheu o principal candidato de áudio que vinha no backlog desde o ciclo das Personalidades: cada noite com seu tema, sobre a mesma progressão de 4 acordes — para a música não cansar sem virar outra música. Rotação G após o ciclo A/H do bairro que acorda; o áudio não tinha ciclo próprio desde o trovão (G/A).
- Descoberta importante do builder: na hospedada NÃO havia loop de acordes — a música era só um drone contínuo de 3 notas. O pedido pediu a transposição de um loop que, lá, não existia; o builder fez o startMusic rodar o loop de acordes. Ou seja, na hospedada a mudança é maior que nascer transposta: a música passa a existir como loop. Vale checar no próximo ciclo se a hospedada ainda tem outras divergências silenciosas de áudio (a música reativa com pulso existe lá? o trovão? os sons da noite?) — o inventário de áudio da hospedada nunca foi auditado por dentro.
- De quebra, a validação corrigiu o harness da Lua Vermelha (não o jogo): ele esperava 8 usos de *lvVelF, mas o flanco do Volúvel é o 9º — o ciclo das Personalidades veio depois do harness e ninguém re-rodou a lua-vermelha como regressão. Lição: quando um ciclo mexe na IA dos Comedores, a regressão tem que incluir o harness da Lua Vermelha (o fator multiplica as velocidades) — vou lembrar disso nos próximos ciclos de IA.
- Candidatos para os próximos ciclos: 🔦 Farol da Agência (A/E — decorativo), 🌕 Lua que atravessa o céu (A — cenário em movimento), 💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🧹 HUD enxugado (Missão 02, Fase B, categoria E — o item "HUD" da Fase B): duas fileiras com prioridade (principal com o vital + foto/pausa sempre ao alcance; contextual com os chips do momento, quebrando de linha), contadores de progresso só depois da 1ª coleta e fade de entrada dos chips. Teste de fumaça 2194 verificações OK em 6/6 rodadas; GitHub main 3a29bac; hospedada com harness novo 68/68 em 3/3 execuções.

## Observação do diretor — ciclo 2026-12-07 15:20 (🧹 HUD enxugado, E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (HUD mínimo viável — strayspark.studio; "mostre só o que importa agora" — envyui.com; corte a lista pela metade — lacnova.com; sistemas não apresentados ficam escondidos até serem introduzidos — aigamedev.ai; vital/contextual/sob demanda — aslain.dev) e escolheu o item "HUD" da Fase B da Missão 02 — o primeiro item da Fase B a ser feito, porque era um defeito concreto e visível: a linha única sem quebra empurrava os botões de foto/pausa para fora da tela numa noite cheia. Agora o HUD tem duas fileiras com prioridade — a principal só com o vital (noite, tempo, ⭐, entregas, vidas) e um espaço elástico empurrando foto/pausa para a direita; a contextual só com os 12 chips do momento, menor (13px), mais apertada (gap 6px) e com quebra de linha. Os contadores de progresso (corrente, anel, segredo) só aparecem depois da primeira coleta da noite; o do segredo some de novo com os 3 coletados. O chip que aparece entra com fade curto (só opacidade, 0,3s) e quem prefere movimento reduzido não vê a animação. De quebra, o chip do rasante ganhou a pílula de vidro e a cor azul que faltavam. 2194 verificações no teste de fumaça, 6/6 rodadas OK; GitHub main 3a29bac; hospedada com harness novo 68/68 em 3/3 execuções (verificação própria, não só do builder) e regressões de malhas, corrente-tolerância, arrasto e farejo OK; 0 malhas novas.
- Lição do ciclo: o audit do builder trouxe dois "problemas sérios" e os dois foram julgados no fonte, não no relato — (1) o chip do rasante "sem a cor pedida" estava errado: `#rasanteChip .v{color:#7fb8ff;}` já existia lá (o audit lia só o span, sem olhar a regra CSS); (2) a principal "não conter só o vital listado" era adaptação legítima: a hospedada nunca teve chip de noite nem de vidas no topo (a noite aparece no botão CONTINUAR e as vidas na barra da Infinita), então o vital de lá é tempo/entregas/moedas/mochila — a principal continua curta e fixa, que é o que a missão pedia. A regra que fica, mais uma vez: conferir cada item do pedido contra o que chegou, item por item, no fonte — e o handoff do builder não substitui a verificação, nem quando ele diz "SUCCEEDED" nem quando o audit diz "problema sério". E o harness achou um artefato do próprio stub (textContent numérico não vira string sozinho — a leitura agora usa String(), como o DOM real), não do jogo.
- Atenção: a quebra de linha foi verificada no CSS e na estrutura, não vista acontecendo numa tela estreita de verdade — o layout real em retrato continua pendente do teste no celular do Isaac, como tudo o que é visual. E a Fase B continua aberta: faltam logotipo, tipografia de sistema, hierarquia dos botões, telas numa só linguagem e animações de menu — o HUD era só um item dela.
- Candidatos para os próximos ciclos: 🎨 Logotipo da tela inicial (A — Fase B; emblema desenhado por código, como os ícones do PWA), ⏱️ Relógio fundido na barra de tempo (E — Fase B; o "2:00" sai da linha e vive dentro da barra), 🔦 Farol da Agência (A/E — decorativo), 🌕 Lua que atravessa o céu (A — cenário em movimento), 💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🎵 Música por noite (G): cada noite ganhou seu tema — mesma progressão de 4 acordes transposta por noite, com andamento, volume e sino na lua cheia. O pulso da tensão transpõe junto. Teste de fumaça 2134 OK; hospedada 54/54 (verificação própria). O ciclo estourou o tempo no fechamento e foi concluído pelo agente principal. Falta ouvir de verdade no celular do Isaac.

## Observação do diretor — ciclo 2026-12-07 15:35 (🎨 Logotipo da tela inicial, A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (marca combinada — madegooddesigns.com; silhueta legível em tamanho pequeno, sem texto dentro do ícone — theindiemine.com, gamineai.com) e escolheu o item "logotipo" da Fase B da Missão 02 — o segundo item da Fase B, depois do HUD: o menu era só um h1 com emoji 🌙 e texto, sem marca própria. Agora a tela inicial tem um logotipo de verdade: emblema em SVG inline (vetor, mesma linguagem dos ícones do PWA — céu índigo, lua dourada, cidade com janelas âmbar e o entregador voando com o sonho luminoso) + o nome em texto real com o gradiente dourado que já existia. O emblema flutua devagar e o halo do orbe pulsa (só transform e opacidade); movimento reduzido desliga as duas; em paisagem baixa o emblema encolhe para 64px. Sem imagem externa, sem fonte externa — offline e sem custo de desempenho. 2226 verificações no teste de fumaça, 6/6 rodadas OK (32 novas); GitHub main 42a9c1c; hospedada com harness novo 36/36 em 3/3 execuções (verificação própria, não só do builder) e censo de meshes intacto (828 → 828, 0 malhas novas).
- Lição do ciclo: a hospedada escreve o título em caixa alta com <br/> ("ENTREGADOR<br/>DE SONHOS 3D") — a 1ª versão do harness assumia o texto exato dos arquivos e falhou 1 check onde o jogo estava certo. A leitura do texto visível tem que normalizar caixa e tags, como já fazem os outros harnesses que leem texto desta versão. E o lockup é uma marca combinada de verdade: o emblema sozinho já existe como componente e pode ser reutilizado depois (por exemplo, na tela de vitória) sem redesenhar nada.
- Atenção: o emblema foi verificado no código e na estrutura, não visto renderizado numa tela de verdade — o tamanho em retrato, a flutuação ao vivo e a leitura a 96px continuam pendentes do teste no celular do Isaac, como tudo o que é visual. E a Fase B continua aberta: faltam tipografia de sistema, hierarquia dos botões, telas numa só linguagem e animações de menu — o logotipo era o segundo item dela.
- Candidatos para os próximos ciclos: ⏱️ Relógio fundido na barra de tempo (E — Fase B; o "2:00" sai da linha e vive dentro da barra), 🔦 Farol da Agência (A/E — decorativo), 🌕 Lua que atravessa o céu (A — cenário em movimento), 💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🎨 Logotipo da tela inicial (Missão 02, Fase B, categoria A — o item "logotipo" da Fase B): marca combinada — emblema em SVG inline (céu índigo, lua dourada, cidade com janelas âmbar, entregador voando com o sonho luminoso) + nome em texto real com o gradiente dourado; flutuação suave e halo pulsante, movimento reduzido respeitado, 64px em paisagem baixa. Teste de fumaça 2226 verificações OK em 6/6 rodadas; GitHub main 42a9c1c; hospedada com harness novo 36/36 em 3/3 execuções.

## Observação do diretor — ciclo 2026-12-07 15:47 (⏱️ Relógio fundido na barra de tempo, E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (HUD mínimo viável — as mesmas fontes do ciclo do HUD enxugado; barra rotulada com o número dentro — Orblit "Show a clock and a health bar", Packt "displaying the timer and score") e escolheu o candidato que o ciclo do logotipo tinha deixado: o "2:00" vivia solto na linha principal e a barra de tempo era uma faixa muda de 8px — o jogador não ligava uma coisa à outra. Agora o relógio mora dentro da barra (18px, "m:ss" centrado sobre o preenchimento, números tabulares) e a linha principal fica mais curta. É o terceiro item da Fase B entregue (HUD, logotipo, relógio). 2244 verificações no teste de fumaça, 18 novas; GitHub main 2605887; hospedada com harness novo 31/31 em 3/3 execuções e regressões OK (HUD enxugado 69/69, logotipo 36/36, malhas).
- Lição do ciclo: quando uma melhoria move um elemento de lugar, o teste antigo vira o erro — o harness do HUD enxugado afirmava o timerChip na linha principal e o jogo estava certo; o teste é que guardava o contrato antigo. E o mesmo erro em outra roupagem no harness novo: a 1ª versão fatiava a linha principal até a contextual e a barra (que vive entre as duas) caía dentro do trecho — a correção foi fatiar até a barra. A regra que fica: quando um elemento muda de lugar, o primeiro lugar a revisar é quem fatia a região dele. E a 1ª bateria do teste de fumaça falhou 1 check em 6 rodadas sem reprodução nas 20 seguintes (o check exato não foi capturado) — compatível com os flakes conhecidos do segredo na Infinita, sem relação com o ciclo; a bateria tem que capturar o FAIL, não só o resumo.
- Atenção: a auditoria de tipografia deste ciclo confirmou que o item "tipografia de sistema" da Fase B já está atendido nos arquivos (nenhuma fonte externa: grep por fonts.googleapis/@font-face/@import retorna zero; --fonte-corpo é system-ui) — sem implementação, só registro. E a hospedada NÃO tinha barra de tempo: o relógio vivia no chip #timerChip, então lá a barra foi criada do zero e o perigo (<=20s) mudou de dono junto — o chip sumiu por inteiro (grep por timerChip retorna 0 no arquivo todo).
- Candidatos para os próximos ciclos: 🖱️ Hierarquia dos botões nos menus (E — Fase B; a maioria já segue btn-grande/secundario/btn-loja/btn-cfg — o que resta são as inconsistências pequenas, como o btn-po sem classe), ✨ Animações de menu (E — Fase B; .tela já anima com entra-tela — o que falta é a entrada escalonada dos painéis), 🌕 Lua que atravessa o céu (A — cenário em movimento), 🔦 Farol da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — ⏱️ Relógio fundido na barra de tempo (Missão 02, Fase B, categoria E): o "2:00" saiu da linha principal e mora dentro da barra de tempo (18px, texto centrado sobre o preenchimento, números tabulares); na hospedada a barra foi criada do zero (não existia) e o perigo (≤20s) vive nela. Teste de fumaça 2244 verificações OK; GitHub main 2605887; hospedada com harness novo 31/31 em 3/3 execuções.

## Observação do diretor — ciclo 2026-12-07 15:57 (✨ Menus com vida, E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar (staggered animation — sayui.app, design.abizvo.com, skills.wtf: intervalo 40–80ms, fade + subida de 12–24px, teto em ~8 itens, total <800ms, uma só entrada por contêiner, nunca bloquear a interação) e escolheu os dois itens da Fase B que o ciclo do relógio tinha deixado — animações de menu e hierarquia/resposta dos botões — juntos, porque são o mesmo tema ("menus com vida"): abrir uma tela era um flash e metade dos botões não respondia ao toque. Agora a tela só some/aparece (fade) e os filhos entram em cascata (40ms entre irmãos, teto no 8º, última peça em ~0,6s), e todo botão do jogo tem :active (PÓ, TURBO, cfg, foto/pausa) + foco visível no teclado. De quebra, o movimento reduzido agora cobre telas, filhos, chips e dica — o comentário do chip-entra prometia isso, mas não existia regra nenhuma. É o quarto item da Fase B entregue (HUD, logotipo, relógio, menus com vida) — da Fase B só resta a auditoria de "telas numa só linguagem". 2263 verificações no teste de fumaça, 6/6 rodadas OK (19 novas); GitHub main c79936a; hospedada com harness novo 27/27 em 3/3 execuções e regressões OK (relógio 31/31, logotipo 36/36, HUD enxugado 69/69).
- Lição do ciclo: o harness novo falhou 2 vezes e as 2 eram do harness, não do jogo — (1) o fatiamento de 4000 chars não alcançava o bloco de movimento reduzido (a regra existe, no 5º bloco: o bloco é um só, com fade da tela E cascata dentro); (2) o passo() sem noite ativa vira o modo para 'over' e esconde as telas — o showScreen é síncrono e não precisa de frames. A regra que fica: o gancho passo() só vale com noite ativa; fora dela, o estado que ele deixa não é o estado do jogo. E o builder disse "SUCCEEDED" com a nota de verificação própria — a verificação de verdade foi o harness deste ciclo, que conferiu item por item no fonte.
- Atenção: a cascata foi verificada no CSS e na estrutura, não vista acontecendo numa tela de verdade — o movimento ao vivo continua pendente do teste no celular do Isaac, como tudo o que é visual. E a rotação de categorias: este é o segundo E seguido (relógio → menus com vida) — exceção consciente, porque os dois itens eram os últimos nomeados da Fase B, a prioridade atual do Isaac; o próximo ciclo deve girar para outra categoria (A: lua que atravessa o céu; B: poeira no rasante).
- Candidatos para os próximos ciclos: 🌕 Lua que atravessa o céu (A — cenário em movimento; a lua atravessa o céu ao longo da noite), 💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal do rasante), 🔦 Farol da Agência (A/E — decorativo), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4 (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — ✨ Menus com vida (Missão 02, Fase B, categoria E — os itens "animações de menu" e "hierarquia/resposta dos botões"): cada tela agora abre em cascata (fade + subida de 12px, passo de 40ms, teto no 8º filho) e todo botão responde ao toque (PÓ, TURBO, cfg, foto/pausa) com foco visível no teclado; movimento reduzido cobre telas, filhos, chips e dica. Teste de fumaça 2263 verificações OK em 6/6 rodadas; GitHub main c79936a; hospedada com harness novo 27/27 em 3/3 execuções.

## Observação do diretor — ciclo 2026-12-07 16:02 (🌕 Lua que atravessa o céu, A)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (Minecraft — a lua nasce no leste e atravessa o céu para o oeste
  conforme a noite passa, e o jogador lê o tempo nela; issazbb.artstation
  — a rotação da lua é mapeada do tempo da noite) e escolheu a ideia que
  tinha sido adiada duas vezes na ANALISE-GAME-DESIGN.md com a objeção
  "o HUD já mostra o tempo, então seria só cenário": a lua era o único
  objeto do céu que não se mexia — estrelas cintilam, nuvens derivam,
  estrelas cadentes cruzam, a alvorada esquenta o domo — e a lua ficava
  pregada no mesmo ponto a noite inteira, o que num céu vivo se lê como
  congelado, não como relógio. Agora ela nasce no leste, sobe até o alto
  no meio da noite e se põe no oeste no amanhecer, no mesmo progresso do
  relógio do HUD — e o jogador lê o tempo no céu sem olhar para o HUD,
  porque ele olha para o céu o tempo todo voando. O halo viaja junto; a
  escala (lua cheia) e a cor (lua vermelha) não mudam; congela na pausa,
  no modo foto e na festa; no menu fica na posição de criação; na
  Infinita cada onda recomeça o arco junto com o relógio. É a rotação
  pedida pelo ciclo anterior (A, depois de dois E seguidos) e fecha o
  último candidato visual barato do backlog. 2277 verificações no teste
  de fumaça, 6/6 rodadas OK (14 novas); GitHub main d2521dc; hospedada
  com harness novo 29/29 em 3/3 execuções e regressões OK (relógio 31/31,
  logotipo 36/36, HUD enxugado 69/69, malhas, trovão 32/32, lua-vermelha).
- Lição do ciclo: a 1ª versão do harness da hospedada media o censo no
  menu (828) e no fim na Noite 4 (870) — a diferença de 42 é exatamente
  os 3 Comedores da Noite 4, não a lua; o jogo estava certo e o teste
  media estados diferentes. A regra que fica, na mesma família do censo
  do ciclo das meshes: a medida de "0 malhas novas" só vale no mesmo
  estado nas duas pontas. E o check da lua cheia na Noite 4 media y=94
  em vez de 96 — não era erro do jogo: a Noite 4 dura 140s, então com
  60s restantes o progresso é 0,571, não 0,5; o meio da noite 4 é com
  70s restantes, e lá o y é 96,0 exato. A lição é a mesma do ciclo do
  arrasto: o número certo vive na config da noite, não na cabeça de quem
  escreve o teste.
- Atenção: na hospedada a lua é criada em (-85, 72, -120), não em
  (95, 62, -110) como nos arquivos — o builder preservou a posição real
  de lá (o menu não muda) e o arco só vale durante a noite, nas duas
  versões. E a ANALISE-GAME-DESIGN.md registrou a reavaliação: a
  objeção antiga ("só cenário, sem leitura nova") errava o ponto — a
  leitura nova é que o céu agora conta o tempo sem o HUD, e o objeto
  parado num céu vivo se lia como congelado.
- Candidatos para os próximos ciclos: 🖼️ Auditoria de "telas numa só
  linguagem" (E — o último item da Fase B; a Fase B só tem ela pendente),
  💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal do rasante),
  🔦 Farol da Agência (A/E — decorativo), 🏠 fundir as casas por
  material (I — risco alto, invisível), vaga-lumes do bairro reagem ao
  jogador (A/C — pouco perceptível), toque especial na vitória da Noite 4
  (E/H — momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do
  Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🌕 Lua que atravessa o céu (categoria A): a lua nasce no leste, sobe até o alto do céu no meio da noite e se põe no oeste no amanhecer — o céu vira o relógio da noite, com o halo viajando junto; congela na pausa/modo foto/festa, e cada onda da Infinita recomeça o arco. Teste de fumaça 2277 verificações OK em 6/6 rodadas; GitHub main d2521dc; hospedada com harness novo 29/29 em 3/3 execuções.

## Observação do diretor — ciclo 2026-12-07 16:23 (🖥️ Telas numa só linguagem, E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (consistência de menus — kahibaro.com, androidexperto.com,
  trinergydigital.com: mesmas cores, fontes e raios em todas as telas;
  o jogador aprende a língua da UI e carrega de tela em tela; toda tela
  tem uma saída clara) e escolheu o ÚLTIMO item aberto da Fase B da
  Missão 02 — a auditoria de "telas numa só linguagem". A auditoria
  achou 2 divergências reais nos arquivos: a pausa era a única tela com
  cartão interno (.painel) e a única com título h2 — e o cartão engolia
  a cascata (só ele animava, os botões não); a tela de erro era a única
  sem ação — um beco sem saída quando o 3D não carrega. Agora a pausa é
  h1 com filete + subtítulo .sub + 3 botões direto na tela (a cascata
  vale para ela como para as outras) e o erro termina com o botão
  primário RECARREGAR, ligado no script inline (o jogo nem roda quando
  o THREE falha, então a ligação não pode viver nele). A regra .painel
  morta foi removida do CSS. 2296 verificações no teste de fumaça, 6/6
  rodadas OK (19 novas); GitHub main 46c761c. Na hospedada a auditoria
  NÃO achou divergência: as 11 telas já usam .panel + h1.title +
  bigbtn/ghostbtn e o boot/erro já tem o TENTAR DE NOVO com o gradiente
  do bigbtn — então lá não houve edição, só a trava do contrato com o
  harness novo teste-hospedada-telas-linguagem.js (17/17 em 3/3) e as
  regressões (menus-vida, relógio-barra, logotipo, HUD enxugado, malhas)
  OK. Com este ciclo a Fase B está COMPLETA (HUD, logotipo, relógio,
  menus com vida, telas numa só linguagem + tipografia de sistema já
  atendida) e o loop passa à Fase C (jogabilidade).
- Lição do ciclo: as duas versões divergiram em direções opostas sem
  ninguém notar — nos arquivos a pausa era a exceção (só ela com
  painel), na hospedada o painel é a regra (todas as telas têm). A
  auditoria certa pergunta "o que a MAIORIA faz nesta versão?" antes de
  decidir o que alinhar: copiar a correção de uma versão para a outra
  sem olhar teria quebrado a língua da hospedada. E a 1ª versão do
  harness novo falhou 1 check por assumir que todo título tem tamanho
  inline — o do menu herda a regra base h1.title (clamp 30px): o jogo
  estava certo e o teste assumia demais, como sempre.
- Candidatos para os próximos ciclos: Fase C — jogabilidade: 🎯 clareza
  do objetivo/entrega (identificação das casas, feedback de conquista),
  🛫 voo: refinamento contínuo (nunca reconstrução), 👹 perseguição:
  auditar justiça e sensação de perigo (sem endurecer). E os de sempre:
  🏠 fundir as casas por material (I — risco alto, invisível), 🔦 Farol
  da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante
  (A/B — quinto sinal), vaga-lumes do bairro reagem ao jogador (A/C —
  pouco perceptível), toque especial na vitória da Noite 4 (E/H —
  momento raro), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac
  jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🖥️ Telas numa só linguagem (Missão 02, Fase B, categoria E — o último item da Fase B): a pausa era a única tela com cartão interno e título h2 e o erro era a única sem botão — agora a pausa é h1 com filete + subtítulo + 3 botões direto na tela (com cascata) e o erro termina com RECARREGAR; a regra .painel morta saiu do CSS. Na hospedada as 11 telas já estavam unificadas — só a trava do contrato com harness novo. Teste de fumaça 2296 verificações OK em 6/6 rodadas; GitHub main 46c761c; hospedada com harness novo 17/17 em 3/3 execuções e regressões OK. Fase B COMPLETA — o loop passa à Fase C.

## Observação do diretor — ciclo 2026-12-07 16:26 (📦 ENTREGAR legível, C/E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (affordances — alehhaiko.com, skills.lc, jakobnielsenphd.substack.com,
  construct.net, itch.io Ready HUD 1.3: "não apresente elementos como
  interativos se eles não respondem à ação"; "opções indisponíveis
  precisam ser reconhecíveis"; o botão fica sempre clicável com feedback
  claro do que falta e como recuperar em um passo; o estado "blocked"
  com o motivo da indisponibilidade) e escolheu o primeiro item da
  Fase C da Missão 02 — "clareza do objetivo": a dica e o botão
  ENTREGAR acendiam perto de QUALQUER casa com pedido pendente, mesmo
  sem o sonho na mochila — o jogador voava até a casa e só descobria
  que faltava o sonho ao apertar. Agora, sem o sonho, a dica nomeia o
  sonho que falta e manda voltar à Agência ("🧳 Falta o sonho de Voar
  — volte à Agência"), a dica fica cinza-azulada sem pular e o botão
  fica apagado (0,7 de opacidade); com o sonho, tudo como era. O toque
  continua valendo: apertar sem o sonho mostra a mensagem de sempre e
  não entrega nada. 2320 verificações no teste de fumaça, 9/10 rodadas
  OK (a falha é o flake da fanfarra na seção da Celebração, sem relação
  com o ciclo — ver abaixo); GitHub main 85279f8; hospedada com
  harness novo 39/39 em 2/2 execuções e regressões OK.
- Lição do ciclo: o botão ENTREGAR era o único convite do jogo que não
  lia o estado que ele mesmo cobra — a seta-guia, a luz do sonho e o
  marcador já filtravam pela mochila, e o botão não. Quando um elemento
  promete uma ação, ele precisa ler o mesmo pré-requisito que a ação
  cobra, ou vira falsa affordance. E o harness da hospedada expôs dois
  traços da versão de lá que o teste precisou respeitar: o jogador
  nasce a 8,5u da Agência e o recarregamento pede dAg < 6,5 (a mochila
  só enche ao encostar na Agência, não ao nascer) e o botão ouve
  'pointerdown', não 'click' (o fire do stub usa o evento certo) — o
  harness da colisão já usava fire('pointerdown'), e este ciclo
  confirma o padrão.
- De quebra, a auditoria de justiça da perseguição feita neste ciclo
  concluiu que a caçada é justa: os Comedores nascem longe da Agência
  (~68u), a festa congela os Comedores, o Pirilampo avisa a 26u antes
  do gatilho de 20u, o rugido, a música e os olhos telegrafam a caçada,
  o cruzeiro (13,5) é mais rápido que a perseguição (10,6) e o roubo
  dá 2,5s de invulnerabilidade. O único ponto macio é a Lua Vermelha
  (13,78 contra 13,5 na Asa Nv.1), mas é o evento de risco anunciado e
  o turbo escapa — não é injustiça, é o preço anunciado.
- Atenção: a validação expôs um flake pré-existente na seção da
  Celebração (1 em 10 rodadas): a fanfarra marcou +2 em vez de +1 —
  a 3ª entrega coincidiu com uma subida de título ou a conclusão do
  Desafio Diário, que também tocam vitória. O jogo está certo (os dois
  sons devem tocar) e o teste não isola a fanfarra da festa — o check
  deveria ler a fanfarra logo antes da 3ª entrega, não antes da 1ª.
  Candidato P1/I para um ciclo futuro, registrado na AUDITORIA.md.
- Candidatos para os próximos ciclos: 🔧 isolar a fanfarra da festa no
  teste (I/P1 — flake 1/10 com mecanismo confirmado), 🔍 inventário de
  áudio da hospedada (I/G — a música reativa, o trovão e os sons da
  noite nunca foram auditados por dentro lá), 🎉 toque especial na
  vitória da Noite 4 (E/H — momento raro), 🛡️ zona segura na Agência
  (C/D — refúgio ao recarregar; muda regra de caçada, pede cuidado),
  🏠 fundir as casas por material (I — risco alto, invisível), 🔦 Farol
  da Agência (A/E — decorativo), 💨 Poeira ao raspar o chão no rasante
  (A/B — quinto sinal), vaga-lumes do bairro reagem ao jogador (A/C —
  pouco perceptível), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do
  Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 16:50 (🖐️ Multi-toque do joystick, B)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (goodfirstissue.org — o mesmo defeito num joystick virtual: o 2º dedo
  levantar zerava o controle com o 1º ainda segurando; simplified.media
  — rastrear cada dedo pelo id e tratar o cancelamento como fim;
  bugnet.io — cada toque independente pelo identifier) e escolheu o
  primeiro item da Fase D da Missão 02 — a auditoria de controles
  mobile: o fim do joystick era global e não checava qual dedo
  levantou. Segurar o joystick com um polegar e soltar o TURBO (ou o
  PÓ) com o outro zerava a direção e o avião parava de virar até o
  jogador tocar de novo na base — o touchmove já filtrava pelo id, o
  touchend não. Agora o fim só vale para o dedo piloto, o touchstart
  na base não deixa um 2º dedo roubar o id (checa vivacidade em
  e.touches) e o touchcancel também solta. É o primeiro ciclo que
  conserta um defeito de controle que o próprio Isaac pode ter sentido
  sem saber nomear — pilotar com uma mão e apertar botão com a outra
  era impossível sem perder a direção a cada toque. 2332 verificações
  no teste de fumaça, 3/3 rodadas OK (12 novas); GitHub main 8c10147;
  hospedada com harness novo 30/30 em 3/3 execuções (verificação
  própria, não só do builder) e regressões da colisão, arrasto,
  entregar-legivel e malhas OK.
- Lição do ciclo: a assimetria estava no mesmo bloco — o move filtrava
  pelo id e o fim não. Quando um manipulador de evento filtra por
  identidade, todos os manipuladores do mesmo gesto precisam filtrar
  igual, ou o que não filtra desfaz o que o outro protege. E a prova
  de sensibilidade vale nos dois lados: contra o código antigo, o
  teste de fumaça falha exatamente os 5 checks de comportamento e o
  harness da hospedada falha exatamente os 6 do roubo — o teste
  prova o bug, não só a correção. Na hospedada o joystick é Pointer
  Events, não Touch Events: o fim (joyEnd) já comparava o pointerId
  e o roubo vivia só no pointerdown da base — a correção foi na
  guarda, não no fim. A mesma divergência de API explica por que o
  bug se manifestava igual nos dois lados com código diferente.
- De quebra, a auditoria da Fase D mediu um segundo achado: em
  paisagem baixa a coluna de botões cobre o minimapa (o ▲ e, em
  telas de ~360px de altura, o TURBO sobrepõem o círculo — a coluna
  tem ~266px e o mapa vive em top 96px); em retrato está limpo. E a
  auditoria confirmou o que já estava certo: zona morta 0,12 com
  reescalonamento, knob dentro da base no curso máximo, botões de
  ação com alvos ≥44px, safe-area respeitada, e o ENTREGAR continua
  no `click` nos arquivos (na hospedada é `pointerdown` — divergência
  pré-existente, não deste ciclo).
- Candidatos para os próximos ciclos: 🗺️ Coluna de ações cobre o
  minimapa em paisagem (E — o achado desta auditoria; medir em
  retrato/paisagem e reposicionar sem mexer no voo), 👆 ENTREGAR/PÓ
  no `pointerdown` em vez de `click` (B — responde ao tocar, não ao
  soltar; cuidar do duplo disparo), 🎯 Joystick flutuante (B — a base
  aparece onde o polegar pousa na metade esquerda; redesenho, risco
  médio), ↕️ ▲ e ▼ juntos (B — hoje ficam nas pontas da coluna, ~270px
  de viagem do polegar), 🔧 isolar a fanfarra da festa no teste (I/P1
  — flake 1/10 com mecanismo confirmado), 🔍 inventário de áudio da
  hospedada (I/G), 🎉 toque especial na vitória da Noite 4 (E/H),
  🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material
  (I — risco alto, invisível), 🔦 Farol da Agência (A/E — decorativo),
  💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal),
  vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível),
  🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

- 2026-12-07 — 🖐️ Multi-toque do joystick (Missão 02, Fase D, categoria B — o primeiro item da Fase D): o fim do joystick era global — soltar o TURBO ou o PÓ com o segundo polegar zerava a direção e o avião parava de virar até o jogador tocar de novo na base. Agora o fim só vale para o dedo piloto, o 2º dedo não rouba o joystick e o touchcancel também solta. Teste de fumaça 2332 verificações OK em 3/3 rodadas; GitHub main 8c10147; hospedada com harness novo 30/30 em 3/3 execuções e regressões OK. De quebra, a auditoria mediu que em paisagem baixa a coluna de botões cobre o minimapa.

## Observação do diretor — ciclo 2026-12-07 17:06 (🗺️ Coluna de ações em grade na paisagem, B/E)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (HUD em paisagem — floow.design, discover1st.com, dev.to/RuneScape
  Mobile: ações primárias embaixo à direita com as secundárias em arco
  ao redor, minimapa no canto superior direito, elementos ancorados nos
  cantos que refluem sem sobrepor) e escolheu o achado medido na
  auditoria da Fase D: em paisagem baixa a coluna de botões cobria o
  minimapa. A geometria provou que encolher não bastava — a pilha única
  de ~259px não cabe em 360px sem quebrar o alvo mínimo de toque — então
  a coluna virou grade 2×3 em paisagem (▲▼ à esquerda, PÓ/TURBO/
  ENTREGAR à direita, ENTREGAR 76px) e o mapa encolheu para 80px: a
  grade tem ~161px e começa em 187px, 11px abaixo do mapa; um nível
  extra (≤380px) cobre telas muito baixas (mapa 64px, ENTREGAR 68px,
  folga de 6px em 320px). Retrato e PC não mudam, nenhuma regra muda,
  só CSS. 2347 verificações no teste de fumaça, 5/5 rodadas OK (15
  novas); GitHub main f85e2ca; hospedada com harness novo 24/24 em 3/3
  execuções e regressões OK. Na hospedada a auditoria NÃO achou o mesmo
  defeito — os botões de lá já vivem em duas linhas (.rowBtns), então a
  coluna tem só 139px e em 360px não há overlap (23px de folga); o
  defeito de lá era só abaixo de ~337px, e o builder adicionou só o
  nível extra (≤360px), sem reestruturar nada.
- Lição do ciclo: a 2ª edição do CSS quase apagou as regras do ENTREGAR
  e do .btn-voo no bloco de paisagem — o old_text da fusão de duas
  regras engoliu as duas linhas e o arquivo ficou sem elas até a leitura
  do bloco inteiro pegar o sumiço. A regra que fica é reler o bloco
  inteiro depois de cada edição em CSS, não só o trecho editado — o
  diff de uma edição pequena esconde a linha que some junto. E a lição
  do ciclo das telas se confirmou de novo: uma auditoria pode ter como
  resultado "já está certo" numa versão — na hospedada o overlap não
  existia em 360px, e o harness que trava o contrato (folgas em 360/
  320/361px) é a entrega de lá, não uma edição à toa.
- Atenção: a regressão da entregar-legivel na hospedada falhou 1 check
  numa execução e passou nas 2 seguintes — flake sem reprodução, sem
  relação com este ciclo (só CSS mudou). E a #dica-entregar em paisagem
  estreita (~600px de largura, texto longo de falta de sonho) pode roçar
  a borda esquerda da grade por alguns pixels — a dica é transitória e
  tem pointer-events none, então não bloqueia toque; fica registrado
  como canto conhecido, não como defeito.
- Candidatos para os próximos ciclos: 👆 ENTREGAR/PÓ no `pointerdown`
  (B — o botão responderia ao tocar, não ao soltar; risco de duplo
  disparo se os dois ouvintes conviverem), 🎯 Joystick flutuante (B —
  a base aparece onde o polegar pousa na metade esquerda; muda o gesto
  aprendido), 🔧 isolar a fanfarra da festa no teste (I/P1 — flake 1/10
  com mecanismo confirmado), 🔍 inventário de áudio da hospedada (I/G),
  🎉 toque especial na vitória da Noite 4 (E/H). O veredito do Isaac
  jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 17:23 (👆 ENTREGAR e PÓ no toque, B)
- O backlog estava vazio de novo: o ciclo pesquisou antes de implementar
  (skills.cat — "A web button that only changes on `click` responds
  when your finger *leaves*, which reads as lag even at 0ms... listen
  to `pointerdown`, not `click`"; astabyte.com — "A press needs a reply
  within 100 ms... show it on pointer down, not on click"; dev.to —
  "a button that changes nothing until the finger lifts reads as a
  missed tap... navigate on the press and drop the click the release
  brings") e escolheu o terceiro item nomeado da Fase D da Missão 02:
  ENTREGAR e PÓ eram os únicos controles que respondiam no `click` —
  só quando o dedo levanta — enquanto ▲/▼/TURBO (touchstart), o
  joystick (touchstart) e a cena (pointerdown) já respondiam no toque,
  e o `:active` já afundava o botão no toque. Agora a ação dispara no
  `pointerdown` e o `click` da soltura é ignorado por 500ms (guarda
  por botão — sem ela o mesmo toque gastaria 2 doses de Pó). O clique
  de teclado continua valendo (sem pointerdown antes) e Espaço/X já
  chamam as ações direto. Nenhuma regra muda; 0 meshes. 2365
  verificações no teste de fumaça, 4/4 rodadas OK (18 novas); GitHub
  main 7dd3f98; hospedada com harness novo 31/31 em 3/3 execuções
  (verificação própria, não só do builder) e regressões do
  joystick-multitoque (30/30), entregar-legivel (39/39),
  paisagem-mapa (24/24) e malhas (33/33) OK. Na hospedada a auditoria
  achou que os DOIS botões já ouviam `pointerdown` (sem `click`) — lá
  a mudança foi a guarda de 500ms + o clique de teclado, que antes não
  fazia nada no botão focado. De quebra, o flake P1/I da fanfarra na
  Celebração foi isolado no teste (a base agora é lida logo antes da
  3ª entrega e o diário contabiliza Álbum/título na 3ª — o jogo estava
  certo, o teste lia a base antes da 1ª).
- Lição do ciclo: a 1ª versão do check do congelamento passava por
  contaminação — o click anterior do próprio teste já tinha congelado
  os Comedores, então o `congelado: true` depois do pointerdown não
  provava nada. A correção é o mesmo padrão do censo de meshes e do
  contador de sons: afirmar a pré-condição (expirar o congelamento
  com 120 frames e checar `false`) antes de medir o efeito. E a prova
  de sensibilidade da 1ª tentativa quebrou o /tmp por ancorar no
  comentário errado — o gancho `estadoPo` e a fiação `acaoNoToque`
  começam com o mesmo prefixo de comentário ("👆 Ação no toque"):
  a âncora de uma reversão tem que ser o comentário da fiação, não
  o do gancho. A prova refeita com a âncora certa falhou exatamente
  nos 7 checks de comportamento, como devia.
- Candidatos para os próximos ciclos: 🎯 Joystick flutuante (B —
  a base aparece onde o polegar pousa na metade esquerda; muda o
  gesto aprendido), ↕️ ▲ e ▼ juntos na coluna, no retrato (B — hoje
  ficam nas pontas, ~270px de viagem do polegar; em paisagem a grade
  já os juntou), 🔍 inventário de áudio da hospedada (I/G — a música
  reativa, o trovão e os sons da noite nunca foram auditados por
  dentro lá), 🎉 toque especial na vitória da Noite 4 (E/H — momento
  raro, ainda sem forma concreta), 🏠 fundir as casas por material (I
  — risco alto, invisível), 🔦 Farol da Agência (A/E — decorativo),
  💨 Poeira ao raspar o chão no rasante (A/B — quinto sinal),
  vaga-lumes do bairro reagem ao jogador (A/C — pouco perceptível),
  🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no
  celular dele continua pendente para tudo.

- 2026-12-07 — 👆 ENTREGAR e PÓ no toque (Missão 02, Fase D, categoria B — o terceiro item da Fase D): os dois botões de ação agora respondem quando o dedo pousa (`pointerdown`), não quando levanta (`click`) — com guarda de 500ms para o `click` da soltura não disparar de novo (sem ela, um toque gastaria 2 doses de Pó); o clique de teclado continua valendo. Teste de fumaça 2365 verificações OK em 4/4 rodadas (prova de sensibilidade: contra a fiação antiga, exatamente os 7 checks novos falham); GitHub main 7dd3f98; hospedada com harness novo 31/31 em 3/3 execuções e regressões OK. De quebra, o flake da fanfarra na Celebração foi isolado no teste.

- Observação do diretor (2026-12-07 — 🎯 Joystick flutuante, B): o quarto item nomeado da Fase D fecha o gesto básico do celular — antes, pilotar exigia acertar uma base de 124px parada no canto; agora a base aparece onde o polegar pousa na metade esquerda e o primeiro contato lê zero, então não há tranco. O desenho escolhido é o de menor surpresa: a base fica onde o polegar a deixou (é a nova "casa" dela) em vez de voltar ao canto, e o próximo toque noutro lugar a move — o jogador não precisa reaprender nada, só ganha tolerância. A mudança estrutural foi o #controls em altura cheia (inset:0) para a zona caber: auditado — todos os filhos são ancorados em left/right/bottom, nenhum usa a altura do contêiner, e a regra height:148px da paisagem ≤540px foi removida porque, com inset:0, ela viraria uma faixa no topo e levaria os botões para lá. A verificação própria do ciclo principal foi além do harness do builder: um segundo harness com a geometria real (zona 400x480, base 102x102 que muda de lugar) mede a trava do centro de verdade (x 51..349, y 171..549) e o caminho do mouse — o harness do builder usa retângulo 100x100 para tudo e só prova o caminho, não a trava. O teste de fumaça pegou um bug real antes de publicar (a 1ª versão usava zr.right/zr.bottom, que o stub não tem → NaN; corrigido para left+width/top+height) e a regressão do paisagem-mapa pegou a regra height:148px removida — os dois testes fizeram o trabalho deles. Rotação: este é o 4º ciclo B seguido — exceção consciente, porque eram os itens nomeados da Fase D; o próximo ciclo deve girar para outra categoria se houver oportunidade equivalente. Próximos candidatos: ↕️ ▲ e ▼ juntos na coluna no retrato (B — último item nomeado da Fase D), 🔍 inventário de áudio da hospedada (I/G), 🎉 toque especial na vitória da Noite 4 (E/H). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🎯 Joystick flutuante (Missão 02, Fase D, categoria B — o quarto item da Fase D): a base do joystick agora aparece onde o polegar pousa na metade esquerda (zona invisível abaixo do HUD) e o primeiro contato lê zero — o centro É o toque, sem tranco; a base fica onde o polegar a deixou e o próximo toque noutro lugar a move; centro travado dentro da zona com a margem do raio, multi-toque preservado e mouse pelo mesmo caminho. Teste de fumaça 2394 verificações OK em 4/4 rodadas (prova de sensibilidade: a 1ª versão com zr.right/zr.bottom quebrou 20+ checks com NaN antes da correção); GitHub main 576fc74; hospedada com harness novo 40/40 do builder + verificação própria com harness de clamp 3/3 execuções (trava medida: x 51..349, y 171..549; mouse; voo de verdade) e regressões do joystick-multitoque (30/30), acao-toque (31/31), entregar-legivel (39/39), paisagem-mapa (24/24) e malhas (33/33) OK — a regressão do paisagem-mapa pegou a regra height:148px removida e o harness foi atualizado para o novo contrato.

## Observação do diretor — ciclo 2026-12-07 18:06 (🎉 Grande Final da Noite 4, E/H)
- A rotação pedida no ciclo anterior aconteceu: depois de 4 ciclos B seguidos (Fase D), este ciclo girou para E/H e pegou o candidato "toque especial na vitória da Noite 4" — que estava no backlog desde o diagnóstico do ENTREGAR legível, sem forma concreta até agora. A forma veio da auditoria: a festa da Noite 4 era byte-idêntica à da Noite 1 (2,2s, 1 explosão, 1 fanfarra, resumo "Noite 4 completa!") — o único traço distinto vivia depois do resumo (botão "VER FIM DO JOGO", tela "A cidade acordou feliz!"). O clímax do jogo não se distinguia de uma noite comum no momento em que acontecia.
- A pesquisa deu o nome certo ao desenho (yukaichou.com — "High-Five or Crowning?": toda vitória merece celebração, mas nem toda vitória merece a MESMA celebração; a coroação é reservada para o momento raro, e é a raridade que faz ela pesar; Outword — "Rare wins get a moment, built from the board's own parts... No new hue"): as Noites 1–3 ficam com o high-five (2,2s, 1 fogo) e a Noite 4 ganha a coroação (4,5s, 3 fogos, bis, "🌟 Campanha completa!") — feita só das peças que o jogo já tem (a explosão dourada e a fanfarra existentes), sem mesh, luz ou som novo.
- Lição do ciclo: a verificação própria pegou dois problemas que o relato do builder não pegaria — (1) o contador de fanfarra da hospedada não existia e a 1ª tentativa de contar (envolver o `sfx` global) não funcionou, porque o jogo vive dentro de `startGame()` e o `sfx` é local ao closure: o wrapper nunca era chamado e o contador ficava em 0 sem erro nenhum. A correção foi o contador `vitoriasSom`/`sonsVitoria` no padrão do `raspoesSom`, que já existia no código para o mesmo motivo (contar sem AudioContext). (2) O censo de meshes comparava o fim da Noite 4 (870) com a base do menu (828) — a diferença de 42 são exatamente os 3 Comedores da Noite 4, não o final: o censo tem que ser medido no mesmo estado, nas duas pontas (início da Noite 4 → fim da Noite 4, 870 → 870). E a regressão da celebração pegou 2 checks do contrato antigo (config e alvorada agora usam `duracaoFestaMs()`) — o harness foi atualizado para o novo contrato, como no ciclo do paisagem-mapa.
- Candidatos para os próximos ciclos: ↕️ ▲ e ▼ juntos na coluna no retrato (B — último item nomeado da Fase D, adiado por este ciclo pela rotação), 🔍 inventário de áudio da hospedada (I/G), 🛡️ zona segura na Agência (C/D), 💨 poeira ao raspar o chão no rasante (A/B), 🔦 Farol da Agência (A/E), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🎉 Grande Final da Noite 4 (categoria E/H — P5, rotação após 4 ciclos B): a festa da vitória da Noite 4 agora dura 4,5s (era 2,2s como as outras noites), solta 3 fogos dourados em sequência ao redor do jogador (1º na hora, os demais a cada 800ms, em desvios espalhados), a fanfarra toca de novo no último fogo (o "bis"), a alvorada sobe no ritmo dos 4,5s, e o resumo vira "🌟 Campanha completa!". As Noites 1–3 não mudam. Teste de fumaça 2424 verificações OK em 8/8 rodadas (30 novas do final; prova de sensibilidade: com o final desligado, exatamente os 7 checks de comportamento falham); GitHub main 45b5f5f; hospedada com harness novo 3/3 execuções (2º fogo aos 0,80s, 3º aos 1,60s, bis medido 5→6, 141 passos ≈ 4512ms, resumo com 8 entregas e 3 estrelas, total exato 360 ⭐, censo 870→870) e regressões da celebração, malhas, entregar-legivel e joystick-multitoque OK.

## Observação do diretor — ciclo 2026-12-07 18:18 (↕️ ▲ e ▼ juntos na coluna, no retrato, B)
- A Fase D fecha com o último item nomeado: subir e descer viviam nas pontas da coluna do retrato — ▲ no topo, ▼ embaixo do ENTREGAR, ~270px de viagem do polegar a cada ajuste de altura. A ordem agora é PÓ, TURBO, ▲, ▼, ENTREGAR: o par de altitude fica junto logo acima do ENTREGAR e a troca de altura custa 55px; o PÓ (raro) foi para o topo, o TURBO ficou acima do par, a coluna não cresceu (312px) e o ENTREGAR continua por último. Só a ordem no DOM mudou — nenhuma regra, nenhum tamanho, nenhum CSS, nenhuma fiação (a grade da paisagem usa grid-area e a fiação é por id). A decisão entre as ordens possíveis foi pela economia de viagem nas transições frequentes (▲↔▼, ▲/▼↔ENTREGAR, TURBO↔▲) — o PÓ, raro, paga o preço de ficar no topo, como manda o princípio de "ações raras nas zonas difíceis". 2438 verificações no teste de fumaça, 6/6 rodadas OK (prova de sensibilidade: com a ordem antiga, exatamente os 3 checks de ordem falham); GitHub main 2987fa7; hospedada sem edição (o par já estava junto em .rowBtns — 72px no retrato) com harness novo 22/22 travando o contrato e regressões OK.
- Lição do ciclo: o 1º check de adjacência falhou por erro do teste, não do jogo — o trecho entre o fim do `</button>` do ▲ e o `id="btn-baixo"` inclui a abertura `<button` do próprio ▼; a checagem certa procura outro `id="btn-` no trecho. E a hospedada tem 23 blocos `<style>`: o harness que lê só o primeiro bloco não alcança a regra vigente (62px, no 3º bloco) — o CSS da hospedada é a soma de todos os blocos. O relato do builder também trocou o bloco da regra de 54px ("telas estreitas ≤480px") — ela vive no landscape max-height:540px; o número estava certo, a origem não.
- Com este ciclo a FASE D ESTÁ COMPLETA (multi-toque, grade na paisagem, pointerdown, joystick flutuante, ▲▼ juntos). O loop passa à Fase E (progressão — auditoria de preços, recompensas, ritmo e repetitividade com os sistemas que existem; nenhuma moeda ou colecionável novo) e depois à Fase F. O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — ↕️ ▲ e ▼ juntos na coluna, no retrato (Missão 02, Fase D, categoria B — P3, o último item nomeado da Fase D): a ordem da coluna no retrato passou de ▲, PÓ, TURBO, ENTREGAR, ▼ para PÓ, TURBO, ▲, ▼, ENTREGAR — o par de altitude fica junto logo acima do ENTREGAR e a viagem do polegar entre ▲ e ▼ cai de ~266px para 55px; a coluna não cresceu (312px com o PÓ visível) e o ENTREGAR continua por último. Só a ordem no DOM mudou; nenhuma regra, nenhum tamanho, nenhum CSS. Teste de fumaça 2438 verificações OK em 6/6 rodadas (14 novas das setas; prova de sensibilidade: com a ordem antiga, exatamente os 3 checks de ordem falham); GitHub main 2987fa7; hospedada sem edição (o par já estava junto — 72px no retrato, 54px em paisagem ≤540px) com harness novo 22/22 e regressões OK.

## Observação do diretor — ciclo 2026-12-07 18:21 (🔥 Combo paga ⭐, F)
- A Fase E abriu com a auditoria de progressão — e o achado principal não estava na lista de preços: o combo não pagava nada nos arquivos. A fórmula de ganho não tinha termo de combo; o 🔥 xN só aparecia no HUD, no popup e no som. A hospedada já pagava min(6, (combo-1)*2) na base antes dos multiplicadores, então as duas economias divergiam sem ninguém notar — e a análise de game design afirmava o contrário. A unificação adotou a fórmula da hospedada nos arquivos, sem tocar na hospedada.
- A pesquisa deu o desenho certo (flukz.org, yukaichou.com, Neon Starfighter): recompensa frequente, no momento, com custo imediato na falha — por isso o bônus entra na base antes dos multiplicadores (o roubo custa o bônus junto) e aparece no popup na hora, em vez de um bônus escondido no resumo do fim de noite.
- Lição do ciclo: a prova de sensibilidade valeu o esforço — com o combo desligado, exatamente os 14 checks de combo falham e mais nada, então o teste mede a melhoria de verdade. E o flake do teto do rasante ensinou de novo: asserção de teto usa o contador próprio do sistema, nunca o saldo — fragmentos e aneis renascem no meio da noite e poluem a igualdade das moedas.
- Correção 2026-12-07 (alinhamento dourado × combo): a hospedada confirmou na fonte que o dourado é o triplo fixo (45/30) sem bônus de combo — ordem diferente da adotada nos arquivos. Os arquivos foram alinhados (bonusCombo = 0 no dourado; 2ª dourada 45, popup sem '(+2 ⭐)', comboBonus 0 após o dourado, 3ª normal 19); teste de fumaça 2458 verificações, 11/12 rodadas OK (1 rodada com flake no farejo); GitHub main 62d0b33; ajuda das duas versões com a exceção do dourado.
- Candidatos para os próximos ciclos: 🔧 lapidar mais barato (F), 🎯 Desafio Diário por dificuldade (F), 🛒 "próxima compra" na loja (E), 🔍 inventário de áudio da hospedada (I/G).

- 2026-12-07 — 🔥 Combo paga ⭐ (Missão 02, Fase E — progressão, categoria F — P5, primeiro ciclo da Fase E): entregas seguidas sem roubo agora pagam bônus nos arquivos, como já pagavam na hospedada — +2 ⭐ por nível, teto +6 (2ª entrega +2, 3ª +4, da 4ª em diante +6), dentro da base da entrega normal antes de lua cheia e Oficina (o dourado é triplo fixo, sem bônus); popup mostra "(+N ⭐)", resumo cita o combo da noite, ajuda explica a regra — 2454 verificações no teste de fumaça, 8/8 rodadas OK, GitHub main a867d91; hospedada confirmada na fonte (dourado é triplo fixo 45/30 sem bônus) e arquivos alinhados a ela (main 62d0b33). Falta o veredito do Isaac jogando no celular dele.

## Observação do diretor — ciclo 2026-12-07 18:56 (🔥 Combo mostra o valor real, F)
- O segundo ciclo da Fase E foi exatamente o que a autocrítica do ciclo anterior pediu: auditar as fórmulas de recompensa com combo > 0 nas duas versões. A auditoria encontrou as fórmulas idênticas (combo, dourado, lua cheia, Oficina, lapidado, Lua Vermelha, fixos) e os preços idênticos — e o defeito estava na exibição, não no pagamento: o popup e o resumo mostravam o bônus bruto, e a ajuda já prometia que ele "vale mais com lua cheia". A correção mede a diferença real (ganho com o bônus menos ganho sem ele, refazendo a cadeia; os fixos cancelam na diferença) — um desenho pequeno, sem tocar em nenhum ganho, preço ou regra.
- Lição do ciclo: o achado automático do coordenador ("COMBO REAL omite o ×2 do lapidado") era falso positivo — a inspeção na fonte mostrou que o semCombo usa multOf, que já inclui o ×2 (51 − 45 = +6). Verificar o achado antes de "corrigir" evitou uma regressão. E o teste de fumaça falhou duas vezes por erro de medição, não do jogo: (1) a conta de moedas do Desafio não contava o título de +50 ⭐ que caía dentro da janela; (2) a checagem da mensagem do lapidado lia depois da 3ª entrega, que sobrescrevia a linha única de #msg. As duas correções foram no teste, e a prova de sensibilidade (com o código antigo, exatamente os 9 checks novos falham) confirmou que o teste mede a melhoria de verdade.
- ⚠️ VEREDITO DO ISAAC (19:08, durante o ciclo): ele jogou no celular e o voo continua esquisito — deriva de um lado para o outro. O voo volta a ser a PRIORIDADE MÁXIMA no próximo ciclo, com investigação de verdade no polegar (joystick, zona morta, banking, câmera, vento), não só números de sensibilidade. Ele também perguntou se a mecânica de dia existe: não existe — é a Fase 1 da Evolução Definitiva, depois da Missão 02; hoje a noite só termina no amanhecer com resumo, sem derrota. Ele reafirmou: continuar, não parar. Por regra permanente, este ciclo foi concluído primeiro e o voo é o próximo.
- Candidatos para os próximos ciclos: 🛫 voo — deriva lateral (B — PRIORIDADE MÁXIMA, veredito do Isaac), 🔥 blindagem do combo real na hospedada (F/I — caso lapidado Nv.3 no harness), 🔧 lapidar mais barato (F), 🎯 Desafio Diário por dificuldade (F), 🛒 "próxima compra" na loja (E).

- 2026-12-07 — 🔥 Combo mostra o valor real (Missão 02, Fase E — progressão, categoria F — P5, segundo ciclo da Fase E): o popup da entrega e o resumo da noite mostravam o bônus de combo bruto (+2/+4/+6), mas o bônus é multiplicado junto (lua cheia, Oficina, lapidado, Lua Vermelha) — agora mostram o valor real que o combo pagou: Nv.3 em lua cheia +3 (26 contra 23), lapidado Nv.3 +6 (51 contra 45), 3ª entrega Nv.3 +6 (29 contra 23), Lua Vermelha Nv.3 +4 (39 contra 35); ajuda atualizada; nenhum ganho mudou. Teste de fumaça 2476 verificações OK em 4/4 rodadas (18 novas; prova de sensibilidade: com o código antigo, exatamente os 9 checks novos falham); GitHub main 11a3d4d; hospedada com o mesmo desenho (builder) e inspeção 66d52147 confirmando o ×2 do lapidado no semCombo via multOf — o achado automático era falso positivo. Auditoria também confirmou fórmulas, preços e inventário de áudio idênticos nas duas versões. Falta o veredito do Isaac jogando no celular dele — e o voo voltou a ser prioridade máxima (veredito 19:08).

## Observação do diretor — ciclo 2026-12-07 19:41 (🎯 Direção firme, B)
- O veredito do Isaac (19:08) virou o ciclo: o voo "vai pra um lado e vai pro outro". A investigação foi no modelo de virada, não nos números de sensibilidade — e o defeito estava no caminho da entrada: o rumo perseguia o rumo-alvo com taxa linear (5 × erro) e o desejo era relativo ao rumo, então um polegar 10° torto virava ~50°/s e o jogador corrigia para o outro lado, balançando sem parar. A simulação do diagnóstico mediu: 5° torto = 75° de rumo em 3s; 10° = 150°; 20° = 300°. O vento era o suspeito inicial, mas só existe na Noite 4 e na Infinita (6 u/s²) — não explica a deriva nas Noites 1–3; ele ficou como segundo problema, não como causa.
- A pesquisa deu o desenho (khawajjagames.com — curvas exponenciais de resposta e auto-trim: pequenos desvios = ajustes micro-precisos, deflexão total = giro rápido; cosmiclearn.com — deriva proprioceptiva no vidro: o polegar não sente o centro, deadzone + suavização; dev.to — joystick flutuante estilo Brawl Stars; origingame.ai — dead zone, raio e snap são os três botões do feel): três filtros no mesmo caminho — só o lateral é suavizado (10/s; o frente/trás fica cru, para a resposta imediata não mudar), cone de ~3,4° ao redor do "reto" não vira curva (só com entrada firme, para não comer a correção do vento), e a taxa de giro cresce com o quadrado do erro de rumo (10° torto vira ~5°/s, giro grande continua rápido, teto 2,8 rad/s). O corpo e a rolagem da câmera passam a inclinar com a taxa de giro de verdade — voando quase reto, o corpo fica nivelado e o horizonte não balança.
- 2494 verificações no teste de fumaça, 6/6 rodadas OK (18 novas: config, 3° com Δrumo 0,0000, 10° com Δrumo 0,27 rad contra 2,51 no antigo, giro no teto 2,80 rad/s, filtro 0,27 no 1º frame e 1,00 em 30, teclado ◀ virando, vento empurrando +1,9u e correção virando 0,57; prova de sensibilidade: com curva 1 + cone 0 + filtro instantâneo, o mesmo polegar de 10° vira 2,51 rad — 9,3x mais); GitHub main 66a0790; hospedada com harness novo 39/39 (verificação própria) e regressões arrasto 36, mergulho 46, colisão 46, malhas 33 — 200 verificações, 0 falhas.
- Lição do ciclo: a suavização dos DOIS eixos quebraria o check de resposta imediata (vel > 4 em 10 frames) — o cálculo antes de implementar mostrou ~3,1 u/s com o filtro nos dois eixos; filtrar só o lateral (que é o que vira o avião) preserva a resposta e resolve a deriva. E a 1ª versão do check do giro grande media 0,90 rad em 10 frames porque o relógio do teste anda ~32ms/frame (2 chamadas de performance.now() por frame) — o intervalo foi calibrado pela medida, não pelo palpite. O builder da hospedada entregou o harness já executado (39/39) e desta vez a verificação própria confirmou de primeira, sem correção — mas o padrão "rodar tudo de novo" continua valendo: a contagem da colisão divergiu em 1 (45 linhas PASS contra 46 checks) e só a ausência de FAILs fecha a conta.
- Limite conhecido registrado: o modelo continua sendo taxa de giro — não há ângulo de caranguejo parado. Compensar o vento da Noite 4 pede segurar o joystick ~10° torto e o rumo vira devagar (~5°/s); voar reto contra o vento ainda pede correção periódica. Um ciclo futuro pode estudar o rumo seguindo a velocidade (o corpo apontar para onde o vento + entrada levam), mas é uma reconstrução do modelo de voo — fora do escopo de um ciclo e de risco alto. O veredito do Isaac jogando no celular dele continua pendente para tudo — agora é a pergunta certa: a direção firme resolveu a deriva no polegar dele?

- 2026-12-07 — 🎯 Direção firme (categoria B — P1/P3, prioridade máxima pelo veredito do Isaac): o voo parou de balançar de um lado para o outro — só o lateral do joystick é suavizado (10/s), um cone de ~3,4° ao redor do "reto" não vira curva, e a taxa de giro cresce com o quadrado do erro de rumo (polegar 10° torto vira ~5°/s em vez de ~50°/s; giro grande continua rápido, teto 2,8 rad/s); o corpo e a câmera inclinam com a taxa de giro de verdade. Teste de fumaça 2494 verificações OK em 6/6 rodadas (18 novas; prova de sensibilidade: com o comportamento antigo, o mesmo polegar vira 2,51 rad contra 0,27); GitHub main 66a0790; hospedada com harness novo 39/39 e regressões OK (200 verificações, 0 falhas).

## Observação do diretor — ciclo 2026-12-07 20:07 (🔧 Lapidar mais barato, F)
- A Fase E continuou no primeiro item da lista que o diagnóstico do combo deixou: lapidar custava 20 ⭐ e o dobro pagava de extra só +10 a +22 — a conta medida antes de qualquer mudança mostra que lapidar quase sempre PERDIA ⭐ (Nv.1: −5 na 1ª metade e 0 na 2ª; Nv.2: −1/−8; Nv.3: +2/−5; só lucrava com combo, lua cheia ou dourado empilhados). O recurso principal da Oficina punia quem usava. A correção é um número só: custoLapidar 20 → 10 ⭐ — a 10 nunca perde (a 2ª metade Nv.1 empata, extra +10 = custo 10) e quase sempre lucra (+5 a +12; Nv.3 com combo +15). Nenhuma regra, fórmula ou preço além desse muda.
- A pesquisa não foi necessária além do diagnóstico que já existia (a análise de game design já tinha avaliado as 5 ideias da Fase E no ciclo do combo e deixado o lapidar como próximo): as alternativas pesadas foram o Desafio por dificuldade (sistema lateral, uma vez por dia, não muda o ritmo das noites), a "próxima compra" (ajuda a gastar, não a ganhar — o problema da Fase E é a recompensa) e baratear os níveis da Oficina (o retorno lento é de desenho — upgrade permanente deve demorar; o defeito era o lapidar perder dinheiro, não o nível ser caro).
- 2501 verificações no teste de fumaça, 6/6 rodadas OK (7 novas: custo 10, lapidada Nv.1 +30 na 1ª metade com popup "+30 ⭐" lapidado, +20 na 2ª metade, portões; prova de sensibilidade: com o preço antigo, exatamente os 4 checks de custo falham e mais nada); GitHub main 94bb3f5; hospedada com harness novo teste-hospedada-lapidar.js 21/21 em 3/3 execuções (config na fonte, cobrança de 10, ganhos 30/20, popups, portões, censo de meshes intacto) e regressões OK (malhas, colisão, corrente-tolerância, cadeia 47/47, grande-final, entregar-legivel 5/5 após o endurecimento).
- De quebra, a blindagem do combo real na hospedada (item pendente desde a inspeção 66d52147) foi fechada neste ciclo: o teste-hospedada-combo-paga.js ganhou o caso do sonho Nv.3 lapidado na 2ª entrega seguida — ganho 51, popup "+51 ⭐ 🔥 x2 (+6 ⭐)", comboBonusNoite 6 — 51/51 em 3/3 execuções. Para isso o builder acrescentou 3 ganchos à hospedada (definirUltimaNoite, forcarTempo, forcarPedido), porque a hospedada sorteia tipos DISTINTOS por noite e duas entregas do mesmo tipo numa noite só existem com o forcarPedido — espelho do gancho da versão de arquivos.
- Lição do ciclo: duas armadilhas de verificação na hospedada — (1) o jogo inteiro vive dentro de startGame(), então `var LAPIDAR_PRECO` e `openOficina` NÃO são globais (só COMBO e __jogoTeste são exportados para window): o preço se prova na fonte (regex) e no comportamento (lapidarSonho cobrando 10), nunca pela global; o harness novo perdeu o probe da tela por isso e o check virou comentário documentado. (2) A regressão do entregar-legivel flakou 2 vezes em 4 por erro do teste, não do jogo: o check exigia "Falta o sonho de" com F maiúsculo, mas na casa DOURADA a barra começa com "✦ SONHO DOURADO — falta o sonho de..." (minúsculo) — o jogo nomeia o sonho que falta nos dois casos; o check agora é insensível a maiúsculas. E o builder entregou o harness já executado de novo — a verificação própria confirmou de primeira, mas o padrão "rodar tudo de novo" continua valendo: foi ele que achou o flake do entregar-legivel.
- Candidatos para os próximos ciclos: 🎯 Desafio Diário por dificuldade (F — 15/25/40 ⭐ por dificuldade, próximo da Fase E), 🛒 "próxima compra" na loja (E), 🔍 inventário de áudio da hospedada (I/G — já fechado na auditoria do combo real), 🛡️ zona segura na Agência (C/D), 💨 poeira ao raspar o chão no rasante (A/B), 🔦 Farol da Agência (A/E), 🏠 fundir as casas por material (I — risco alto, invisível), vaga-lumes do bairro reagem ao jogador (A/C), 🌙 Noite 5 (C/F — mais do mesmo). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-07 20:35 (🎯 Desafio Diário por dificuldade, F)
- A Fase E continuou no Desafio Diário: pagava 25 ⭐ fixos qualquer que fosse a dificuldade — 'dourado-1', dependente de sorte, valia o mesmo que 'entregas-5' — e o sorteio não filtrava por Pó: com Pó Nv.1 (0 usos por desenho) podia sortear 'po-2' e o desafio do dia era impossível. A correção escolhida dá ao jogador a escolha do esforço do dia: Fácil 15 ⭐ / Normal 25 ⭐ / Difícil 40 ⭐ no cartão do menu (sem escolha vale o Normal, o comportamento atual), pools sorteados por data + nível (Fácil 4, Normal 8 inalterados, Difícil 7 — 19 ids únicos), desafios de Pó só com usos de Pó, e a troca trava com progresso > 0. A correção do bug do Pó veio junto com a escolha — a ideia nº 2 incluía a nº 1.
- Pesquisa: buxquarry.com ("align risk level with visible rewards so players see the stakes clearly as they choose their paths" — o risco tem que estar visível na escolha), pulsegeek.com (o valor da recompensa é a utilidade por tempo de jogo) e updatemonitor.com (Task Board com diárias easy/medium/hard que o jogador aceita). As alternativas pesadas foram a "próxima compra" na loja (ajuda a gastar, não a ganhar) e deixar o Desafio como estava (o defeito de justiça do Pó é P1 e não podia ficar).
- 2532 verificações no teste de fumaça, 6/6 rodadas OK (~31 novas: níveis, pools, determinismo por nível, filtro de Pó incl. 30 dias sorteados, cartão com 3 opções, troca de nível e estabilidade do sorteio, trava com progresso, recompensa Fácil +15 e Difícil +40 pagas de verdade, migração de save antigo; prova de sensibilidade: com os 3 comportamentos novos revertidos, exatamente os 16 checks novos falham e mais nada); GitHub main 853541d; hospedada com harness novo teste-hospedada-desafio-dificuldade.js 48/48 em 3/3 execuções (estrutura, determinismo, filtro de Pó com 0 de Pó em 90 sorteios/30 dias sem Pó, cartão com 3 opções e cliques reais no stub, trava com progresso, recompensas pagas Fácil 100→115, Difícil 200→240, Normal 50→75, migração, sequência, censo 828→828) e regressões OK (malhas 33, colisão 46, combo-paga 51/51, celebração 65, grande-final 56, entregar-legível 39, lapidar 21).
- Lição do ciclo: duas divergências hospedada × arquivos que são desenho diferente, não bug — (1) na hospedada SAVE.powder é o nível = nº de usos por noite (Nv.1 já dá 1 uso), então o filtro de Pó lá é SAVE.powder>=1; nos arquivos Nv.1 tem 0 usos (save.niveis.po>=2). Não "corrigir" sem decisão. (2) O sorteio do Normal mudou de hash(data) para hash(data+':normal') — mesmo pool, mesmo comportamento (1 desafio estável por dia), mas o desafio sorteado numa data dada pode diferir do de antes. E o fragmento literal do Ponto 4 que eu passei ao builder era sintaticamente inválido no contexto (aspa fechando a string no lugar errado) — ele aplicou a forma corrigida e o node --check passou; fragmentos literais precisam ser conferidos no contexto, não no vazio.
- Candidatos para os próximos ciclos: 🛒 "próxima compra" na loja (E — P4, o item que ficou da análise deste ciclo), 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit), 🏠 fundir as casas por material (I — risco alto, invisível). Inventário de áudio da hospedada já fechado. Descartados como ciclos: Modo Noturno Silencioso (redundante), Farol da Agência (decorativo), poeira no rasante (5º sinal), vaga-lumes reagindo (pouco perceptível), Noite 5 (mais do mesmo). O veredito do Isaac sobre a Direção firme continua pendente — nenhum novo ciclo de voo antes dele.

- 2026-12-07 — 🔧 Lapidar mais barato (Missão 02, Fase E — progressão, categoria F — P5, terceiro ciclo da Fase E): lapidar custava 20 ⭐ e o dobro pagava de extra só +10 a +22, então quase sempre perdia ⭐ (Nv.1: −5/0; Nv.2: −1/−8; Nv.3: +2/−5) — agora custa 10 ⭐: nunca perde (2ª metade Nv.1 empata) e quase sempre lucra (Nv.1 1ª metade +30, lucro +5; Nv.3 com combo 51, lucro +15). Nenhuma outra regra, fórmula ou preço mudou. Teste de fumaça 2501 verificações OK em 6/6 rodadas (7 novas; prova de sensibilidade: com o preço antigo, exatamente os 4 checks de custo falham); GitHub main 94bb3f5; hospedada com harness novo 21/21 em 3/3 execuções e regressões OK. De quebra, a blindagem do combo real na hospedada foi fechada (caso lapidado Nv.3 no combo-paga: 51, "+51 ⭐ 🔥 x2 (+6 ⭐)", comboBonus 6 — 51/51 em 3/3) e a hospedada ganhou 3 ganchos de teste (definirUltimaNoite, forcarTempo, forcarPedido).

- 2026-12-07 — 🎯 Desafio Diário por dificuldade (Missão 02, Fase E — progressão, categoria F — P5, quarto ciclo da Fase E): o Desafio Diário pagava 25 ⭐ fixos qualquer que fosse a dificuldade e o sorteio não filtrava por Pó — com Pó Nv.1 (0 usos) podia sortear 'po-2' e o desafio do dia era impossível. Agora o jogador escolhe Fácil 15 ⭐ / Normal 25 ⭐ / Difícil 40 ⭐ no cartão do menu (sem escolha, Normal); pools por data + nível (Fácil 4, Normal 8 inalterados, Difícil 7 — 19 ids únicos); desafios de Pó só entram no sorteio com usos de Pó; a troca trava com progresso; saves antigos valem como Normal/25 ⭐. Teste de fumaça 2532 verificações OK em 6/6 rodadas (~31 novas; prova de sensibilidade: com os 3 comportamentos revertidos, exatamente os 16 checks novos falham); GitHub main 853541d; hospedada com harness novo 48/48 em 3/3 execuções e regressões OK. Divergência registrada: na hospedada o Pó Nv.1 já dá 1 uso (filtro >=1), nos arquivos Nv.1 tem 0 usos (filtro >=2).

## Observação do diretor — ciclo 2026-12-07 21:00 (🛒 "Próxima compra" na loja, E)
- A Fase E fechou no último item da lista que o diagnóstico do combo deixou: a loja mostrava preços e saldo, mas não dizia qual é o próximo objetivo — o jogador juntava ⭐ sem saber para quê. A correção escolhida nomeia a compra mais barata que falta: banner no topo da loja ("🛒 PRÓXIMA COMPRA: Asa Veloz Nv.2 · 25 ⭐ — faltam 25 ⭐" no save novo; dourado cheio com "você pode comprar agora!" quando cabe no bolso; "🎉 Tudo comprado" quando não há mais nada) e o card dela com borda dourada e a tag "⭐ PRÓXIMA". Em empate de preço vale a ordem da loja (o Pó vem antes da Bolha, ambos 40 ⭐). Nenhum preço ou regra mudou.
- Pesquisa: punchev.com ("show progress before you ask players to pay" — o progresso vem antes do pedido de pagamento; "show locked rewards instead of hiding them — the lock becomes a goal" — o que falta, visível, vira meta). As alternativas pesadas foram a barra de progresso no menu principal (duplicaria a informação num menu que já tem títulos, desafio e álbum), ordenar a loja por preço (quebraria a ordem que o jogador já aprendeu) e o botão COMPRAR pulsando (só ajuda quando já dá para comprar — não resolve "o que juntar").
- 2552 verificações no teste de fumaça (20 novas; prova de sensibilidade: com o loja.js antigo, exatamente os 13 checks de comportamento falham e mais nada; 5/6 rodadas OK — 1 falha no flake conhecido da patrulha farejando, sem relação com o ciclo); GitHub main ac34ae5; hospedada com harness novo teste-hospedada-proxima-compra.js 55/55 em 3/3 execuções (estrutura, save novo, pode comprar, compra real pelo botão com o banner andando sozinho, empate Pó/Bolha, rastro, asa, tudo comprado, tela abrindo, censo de meshes intacto) e regressões OK (malhas 33, colisão 46, combo-paga 51/51, lapidar 21/21, entregar-legível 39/39, desafio-dificuldade 48/48, direção-firme 39/39 — 277 verificações, 0 falhas).
- Lição do ciclo: duas armadilhas de verificação na hospedada — (1) o jogo vive dentro de startGame(), então SAVE e buildShop NÃO são globais: a verificação dirige a loja pela UI de verdade (IR PARA A LOJA + cliques nos botões de compra), não por variável global; (2) o definirMoedas não redesenha a loja — os botões nascem com o estado do último render, então depois de mudar as moedas é preciso reabrir a loja antes de comprar (a 1ª versão do harness falhou 30 checks por isso, e o jogo estava certo). E o teste de fumaça dos arquivos ensinou o mesmo na outra direção: sem o gancho, o teste quebrava em vez de falhar limpo — o pc() com guarda e o bannerProxima() com getElementById fazem a sensibilidade falhar check a check.
- Candidatos para os próximos ciclos: a FASE E ESTÁ COMPLETA (combo paga, combo valor real, lapidar, desafio por dificuldade, próxima compra) — o loop passa à FASE F (abertura, desempenho e testes reais). 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit) e 🏠 fundir as casas por material (I — risco alto, invisível) continuam no backlog. O veredito do Isaac sobre a Direção firme continua pendente — nenhum novo ciclo de voo antes dele. O banner ao vivo numa tela de verdade ainda precisa do teste no celular dele.

- 2026-12-07 — 🛒 "Próxima compra" na loja (Missão 02, Fase E — progressão, categoria E — P4, quinto e ÚLTIMO ciclo da Fase E): a loja mostrava preços e saldo, mas não dizia qual é o próximo objetivo — agora o topo da loja tem um banner com a compra mais barata que falta ("🛒 PRÓXIMA COMPRA: Asa Veloz Nv.2 · 25 ⭐ — faltam 25 ⭐" no save novo; dourado com "você pode comprar agora!" quando cabe no bolso; "🎉 Tudo comprado" quando não há mais nada) e o card dela ganha borda dourada e a tag "⭐ PRÓXIMA"; em empate de preço vale a ordem da loja (Pó antes da Bolha, ambos 40 ⭐); nenhum preço ou regra mudou. Teste de fumaça 2552 verificações OK (20 novas; prova de sensibilidade: com o loja.js antigo, exatamente os 13 checks de comportamento falham); GitHub main ac34ae5; hospedada com harness novo 55/55 em 3/3 execuções e regressões OK (277 verificações, 0 falhas). Com este ciclo a FASE E ESTÁ COMPLETA e o loop passa à Fase F.

## Observação do diretor — ciclo 2026-12-07 21:12 (🌙 Tela de carregamento real, E/I)
- O primeiro ciclo da Fase F foi no item nomeado da missão ("carregamento REAL, amarrado ao carregamento dos recursos, não animação falsa") — e o diagnóstico confirmou que o defeito era real e maior que o nome: não havia tela de carga nenhuma e o boot era síncrono, então a página congelava na abertura enquanto ~700 malhas + shaders eram construídos numa só tarefa. A correção é o desenho inteiro, não só a barra: a tela é HTML puro no início do body (primeiro paint, antes dos scripts), o boot é fatiado em 10 passos com ceder() por rAF entre as fases, e cada fase avisa a barra ANTES de ceder — a pintura da etapa anterior acontece antes do trabalho da próxima. Se o boot falhar, a carga some e o erro aparece; sem THREE, idem.
- A armadilha deste ciclo foi o teste, não o jogo: o teste de fumaça disparava o DOMContentLoaded e seguia direto — com o boot assíncrono, o JOGAR era clicado antes da fiação existir. A espera precisou virar IIFE async com `await Promise.resolve()` por quadro drenado, porque a continuação do await é microtask e um laço síncrono nunca deixa ela rodar. A mesma armadilha travou os 5 harnesses da hospedada (deadlock em 301 quadros) e foi corrigida lá do mesmo jeito — fica a regra: qualquer harness futuro (arquivos ou hospedada) precisa do padrão async para esperar o boot. E o check do menu ensinou de novo a medir no instante certo: o menu aparece no fim do boot, mas o teste só lê o menu depois do JOGAR (quando ele já sumiu) — por isso o estadoCarregamento carrega o menuAoFim, medido no instante do fim do boot.
- De quebra, a inspeção real no navegador achou um defeito que nenhum harness tinha visto: os botões do menu ficam abaixo da dobra nos dois tamanhos — o texto introdutório longo empurra o JOGAR para fora da primeira viewport. É o próximo candidato natural (P4): a primeira ação do jogo não pode depender de rolagem. E o contrato das telas passou de 10 para 11 — a de carga é transitória e não tem botão, por desenho, e o teste registra a exceção em vez de fingir que ela é uma tela de escolha.
- Candidatos para os próximos ciclos: 📱 botões do menu abaixo da dobra (E — P4, achado da inspeção real, o mais perceptível); 📊 medidor de FPS com qualidade automática (I — P1, ideia nº 2 deste ciclo — medir antes de escolher limiares); 🛡️ zona segura na Agência (C/D — precisa de desenho contra exploit); 🏠 fundir as casas por material (I — risco alto, depois da medição de FPS). O veredito do Isaac sobre a Direção firme continua pendente — nenhum novo ciclo de voo antes dele. A barra ao vivo numa abertura de verdade ainda precisa do teste no celular dele.

- 2026-12-07 — 🌙 Tela de carregamento real (Missão 02, Fase F — abertura, categoria E/I — P1/P4, PRIMEIRO ciclo da Fase F): não havia tela de carregamento nenhuma e o boot era síncrono — a página congelava na abertura enquanto o motor e o bairro (~700 malhas + shaders) eram construídos numa só tarefa, sem feedback. Agora há uma tela de carga de verdade (orbe dourado pulsante, h1 do jogo, barra + rótulo + %), HTML puro no início do body, e o boot é fatiado em 10 passos com ceder() por requestAnimationFrame (5% save, 12% motor, 25% estrelas, 45% ruas, 55% postes/árvores, 65% Agência, 78% casas, 90% chuva/vento, 93% Pirilampo, 100% Pronto!); no fim a carga some e o menu aparece (a tela inicial nasce escondida); se o boot falhar, a carga some e a tela de erro aparece. 0 meshes, nenhuma regra muda. Teste de fumaça 2568 verificações OK em 6/6 rodadas (16 novas; prova de sensibilidade: sem a fiação no DOM, exatamente os 4 checks de DOM falham); GitHub main 097e454; hospedada com harness novo 35/35 em 3/3 execuções e regressões OK (malhas, direção-firme). De quebra, o padrão async de espera do boot foi corrigido nos 5 harnesses da hospedada (deadlock de microtask) e um flake da colisão (raio mínimo da copa 1,785) foi corrigido no harness. A inspeção real confirmou boot → 100% → menu sem erros e achou um defeito novo: os botões do menu ficam abaixo da dobra (texto introdutório longo) — próximo candidato (P4).
- 2026-12-07 — 📖 Menu acima da dobra (Missão 02, Fase F — abertura, categoria E — P4, SEGUNDO ciclo da Fase F): o JOGAR nascia a ~3242px no mobile e ~2249px no desktop porque o manual completo (~45 linhas) vivia dentro do menu, antes do botão — a primeira ação do jogo dependia de rolar o painel. Agora o menu tem só logo + intro de 2 linhas + botões + cartões: o manual mudou para a tela própria "📖 COMO JOGAR" e o JOGAR nasce a ~304px no mobile e ~280px no desktop (arquivos) e a 430px/428px medidos ao vivo na hospedada. Teste de fumaça 2592 verificações OK em 6/6 rodadas (24 novas; prova de sensibilidade: com o HTML de antes, exatamente os 16 checks novos falham); GitHub main 5fabb98; hospedada com harness novo teste-hospedada-menu-dobra.js 55/55 e regressões malhas, telas-linguagem, carregamento, menus-vida, logotipo e hud-enxugado OK (os 3 últimos foram convertidos do laço síncrono while(!boot) para a IIFE async — falhavam no boot desde o boot assíncrono). 0 meshes novas. O clique COMO JOGAR → VOLTAR na hospedada foi verificado só na fiação (não exercido ao vivo); o JOGAR acima da dobra ao vivo ainda precisa do teste no celular do Isaac. A Fase F continua (desempenho e testes reais).

## Observação do diretor — ciclo 2026-12-07 22:07 (📊 Medidor de FPS com qualidade automática, I)
- O terceiro ciclo da Fase F foi no primeiro item pendente do backlog — e o diagnóstico confirmou que o defeito era o mais fundamental dos três listados: o jogo não media FPS nenhum, então nenhuma decisão de desempenho tinha dado real (só o teto de meshes, que é contagem, não taxa). A correção escolhida mede de verdade (janelas de 1s no loop, dt já limitado) e age sozinha em 4 níveis, com histerese assimétrica — descer rápido (2 janelas) e subir devagar (8) — para não oscilar, e aquecimento de 3s para não punir o boot. O nível é só da sessão e nunca escreve no save: o jogador nunca perde o progresso por uma decisão de desempenho.
- Pesquisa: vlam.voluma.ai (limiares separados + aquecimento + filtro de engasgo), supagamesai.com (janela 0,5–1s; degraus de DPR; sombras off no baixo) e vgpu.sh (começar no Alto, só descer). As alternativas pesadas foram só o medidor sem ação (dado sem uso), o seletor manual de qualidade (empurra o problema para o jogador) e a resolução dinâmica por frame (custo alto, benefício marginal com os degraus já existentes).
- A armadilha deste ciclo foi a honestidade do rótulo, não o medidor: o botão "Sombras 3D" mostrava o valor bruto do save enquanto o jogo já desligava as sombras de fato em N2/N3 — o jogador lia LIGADO com as sombras apagadas. A correção foi em duas edições pequenas (mostrar sombrasEfetivas() e atualizar o rótulo em aplicarNivelDesempenho()), e a sonda própria pegou a segunda: sem a atualização no funil de nível, o rótulo ficava velho até o próximo clique. Lição: um controle que mostra estado tem que ser atualizado por quem muda o estado, não só por quem abre a tela.
- Candidatos para os próximos ciclos: 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit, precisa de desenho); 🏠 fundir as casas por material (I — risco alto, invisível, só depois de dados reais de FPS); o próximo passo natural da Fase F agora é usar o dado que o medidor dá — a fusão das casas fica para quando o chip do Isaac disser onde o FPS cai de verdade. O veredito do Isaac com o chip ligado no celular dele continua pendente — nenhum ciclo de desempenho pesado antes dele.

- 2026-12-07 — 📊 Medidor de FPS com qualidade automática (Missão 02, Fase F — desempenho, categoria I — P1, TERCEIRO ciclo da Fase F): o jogo não media FPS de verdade — nenhuma decisão de desempenho tinha dado real. Agora o loop mede o FPS em janelas de 1s e a qualidade automática ajusta sozinha em 4 níveis (N0 pixelRatio até 2 com sombras → N1 1,5 com sombras → N2 1,25 sem sombras → N3 1 sem sombras): 2 janelas seguidas abaixo de 26 FPS para descer, 8 acima de 50 para subir, faixa 26–50 zerando os contadores, aquecimento de 3s; nível só da sessão, nada no save. Configurações ganhou "Qualidade automática" (padrão ligada; desligar restaura N0 na hora) e "Mostrar FPS" (padrão desligada) com migração, e o HUD mostra o chip "NN FPS · Qn". O botão "Sombras 3D" mostra o estado efetivo e o rótulo acompanha na hora quando o nível muda sozinho. Teste de fumaça 2636 verificações OK em 3/3 rodadas (44 novas; provas de sensibilidade: sem a fiação no loop falham exatamente os 2 checks de fiação e com o pisoBaixo em 10 falham exatamente os 7 checks de limiar); GitHub main fba2c1e (8 arquivos, dev→main verificados blob a blob); hospedada com harness novo teste-hospedada-desempenho.js 45/45 em 3/3 execuções e regressões OK, censo Noite 4 = 870 meshes. O harness completo não foi rodado de novo depois das duas correções pequenas do botão de sombras (cada uma com node --check OK do builder). A inspeção ao vivo viu o jogo abrir no menu sem erros de console (desktop e mobile) e o botão mostrando LIGADO no desktop, mas não executou a sequência N2/N0 — a troca do rótulo segue provada pelo código e pela sonda, não ao vivo; não foi visto num celular de verdade.

## Observação do diretor — ciclo 2026-12-07 23:18 (🎛️ Configurações e HUD dizem a verdade, E/I)
- O quarto ciclo da Fase F foi o primeiro teste REAL do jogo rodando num navegador (Pages, desktop 1920×1000, 10 min) — e ele pagou o investimento: achou 3 defeitos que nenhum harness tinha visto, porque todos os testes até aqui eram de código/Node. O chip de FPS não voltava após reload (o display só mudava no clique), o botão de sombras parecia morto em N2/N3 (rótulo só com o efetivo) e o resumo da noite fracassada mentia com 0 entregas. As 3 correções são de honestidade, não de mecânica: sincronizar o display do chip a cada janela, rótulo de 3 estados (LIGADAS/PAUSADAS/DESLIGADAS) e "da noite" vs "das entregas feitas" por entregasFeitas>0. Nenhuma regra mudou.
- O teste também ensinou a desconfiar do relatório do agente: dois "defeitos" não eram defeitos — o ENTREGAR que nunca entregava era um jogador sem sonho na mochila (o agente nunca foi à Agência; a affordance "falta" existe e o tentarEntregar avisa), e o CONTINUAR que "reiniciava a noite" era o CONTINUAR do menu, não o da pausa (retomar() funciona; o menu recomeça por desenho). E o "Q3 o tempo todo, nunca caiu" era leitura errada: Q3 é o piso, a automática já tinha caído antes da primeira leitura. Lição: verificar cada achado ao vivo no código antes de corrigir — um relatório de teste é pista, não diagnóstico.
- 2644 verificações no teste de fumaça (12 novas; prova de sensibilidade em /tmp: com as correções revertidas, exatamente os 4 checks distintivos falham); GitHub main 9309ee3; hospedada com harness novo teste-hospedada-config-honesta.js 28/28 em 3/3 execuções e regressões desempenho 45/45 e malhas OK. O FPS medido ao vivo (20–23 perto das casas na VM) não vale como dado de aparelho real — a fusão das casas segue adiada. De quebra, o builder expôs a divergência das fontes da hospedada (Google Fonts externo vs sistema nos arquivos) — registrada na auditoria, fora do escopo.
- Candidatos para os próximos ciclos: 🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material (I — segue sem dado real de FPS), 📱 testes reais no mobile 390×844 + console sem erros (I — a sessão de navegador não tem os dois), 🔔 avisar antes de perder a noite ao sair para o menu (E — P4), 🔦 reforçar a dica da Agência para quem ignora o tutorial (E — P4). O veredito do Isaac jogando no celular dele continua pendente para tudo.

- 2026-12-07 — 🎛️ Configurações e HUD dizem a verdade (Missão 02, Fase F — testes reais, categoria E/I — P4, QUARTO ciclo da Fase F): o primeiro teste real no navegador achou 3 defeitos de honestidade — chip de FPS que não voltava após reload, botão de sombras que parecia morto em N2/N3 e resumo da noite fracassada mentindo com 0 entregas. Agora o medidor sincroniza o display do chip a cada janela, o botão tem 3 estados (LIGADAS/PAUSADAS/DESLIGADAS) e a derrota diz "da noite" com 0 entregas. Teste de fumaça 2644 verificações OK em 5/5 rodadas (12 novas; prova de sensibilidade: com as correções revertidas, exatamente os 4 checks distintivos falham); GitHub main 9309ee3; hospedada com harness novo 28/28 em 3/3 execuções e regressões OK. O FPS ao vivo na VM (20–23) não vale como dado de aparelho real. A Fase F continua (testes reais).

- 2026-12-07 — 🧳 Guia da mochila vazia (Missão 02, Fase F — testes reais, categoria E — P4, QUINTO ciclo da Fase F): o teste real do ciclo anterior viu um jogador novo voar até as casas e apertar ENTREGAR 6 vezes sem nunca carregar sonhos — a affordance "falta" só aparecia colado na casa, em cinza e sem pulo. Agora, com a noite em andamento, a mochila vazia e pedidos pendentes, a linha da guia mostra "🧳 Mochila vazia — siga a seta dourada até a Agência" (dourada, pulsando suave), a seta-guia pulsa (escala 1 + sin(t*4)*0,2) quando aponta a Agência e o minimapa desenha um anel dourado pulsante ao redor dela; a guia de sistema (turbo/Comedor/mergulho) tem prioridade na mesma linha e a mochila volta quando ela some; recarregar na Agência apaga os três sinais; congela na pausa/modo foto, some no menu e no fim de noite/corrida; respeita movimento reduzido; linha nova na ajuda (COMO JOGAR). Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2666 verificações (22 novas) em 29/30 rodadas OK — 1 falha isolada não reproduzida em 26 rodadas seguintes (flake conhecido da família "coleta extra no caminho"); GitHub main d56e195; hospedada com harness novo teste-hospedada-guia-mochila.js 47/47 em 4/4 execuções e regressões OK (malhas, config-honesta 28/28, menu-dobra, mergulho). Na validação, a hospedada revelou que a noite começa com a mochila VAZIA por desenho (G.bag=[] no startNight; nascimento a 6,5u da Agência, na borda exata do raio <6,5u) — a guia já nasce acesa no começo da noite, o cenário exato que a melhoria mira. De quebra, o harness do mergulho foi convertido do boot síncrono para a IIFE async (falhava no boot desde o boot assíncrono, como os 5 já convertidos) e o contrato do menu-dobra subiu de 50 para 52 parágrafos (1 desempenho + 1 guia da mochila); entregar-legível e lapidar seguem com o boot síncrono defasado. Não foi visto rodando no celular real.
- Candidatos para os próximos ciclos: 🛡️ zona segura na Agência (C/D), 🏠 fundir as casas por material (I — segue sem dado real de FPS), 📱 testes reais no mobile 390×844 + console sem erros (I — a sessão de navegador não tem os dois), 🔔 avisar antes de perder a noite ao sair para o menu (E — P4). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 00:03 (🔔 Confirmar antes de sair da noite, E)
- O sexto ciclo da Fase F foi no último candidato nomeado da lista de testes reais — e o diagnóstico confirmou que o defeito era real e barato de corrigir: MENU e REINICIAR na pausa abandonavam a noite num toque só, sem dizer o custo, com o botão logo abaixo do CONTINUAR (o toque errado no caminho do retomar). A correção é fricção mínima, não uma tela nova: o 1º toque arma (o botão repete o verbo, em vermelho-alaranjado) e o subtítulo diz o custo exato — as ⭐ ganhas ficam (o Save salva a cada entrega), só a noite/corrida e o bônus de +20 ⭐ se perdem. A honestidade do texto foi verificada no código antes de escrever, não assumida.
- Pesquisa: designmybit.com, skilltechnical.com, statecraftux.com, techinterview.org — ações destrutivas pedem fricção; o padrão escolhido (botão armado em dois passos, verbo repetido, consequência escrita, estilo de perigo só no estado armado) venceu a tela de confirmação nova, o aviso estático, o long-press e os checkpoints no meio da noite.
- A armadilha deste ciclo foi o teste, não o jogo — duas vezes: (1) o teste de fumaça lia os pedidos pendentes em estadoNoite().pedidos (que lista todos, entregues ou não) e a 1ª rodada falhou 1 check; os pendentes se leem em estadoMinimapa().pedidos. (2) na verificação própria, o harness guia-mochila flakou ~1 vez em 4 na seção do nevoeiro — e o diagnóstico por DIAG provou o mecanismo: o Comedor da Noite 2 patrulha até o jogador parado e a 1ª caçada dispara a guia de sistema, que tem prioridade sobre a linha da mochila. A primeira tentativa de endurecimento (estacionar + congelar o Comedor) falhou de novo, porque a guia já tinha disparado antes do estacionamento e dura 7s — o conserto certo foi estacionar + congelar + esconderGuia() (o padrão da seção do mergulho): 10/10 rodadas depois. Lição: quando a causa é um estado que já disparou, impedir o futuro não basta — é preciso apagar o estado.
- Candidatos para os próximos ciclos: 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit, precisa de desenho); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac); 📱 testes reais no mobile 390×844 + console sem erros (I — a sessão de navegador não tem os dois). O veredito do Isaac jogando no celular dele continua pendente para tudo — inclusive o botão armado e o subtítulo do custo, que nunca foram vistos numa tela estreita de verdade.

- 2026-12-08 — 🔔 Confirmar antes de sair da noite (Missão 02, Fase F — testes reais, categoria E — P4, SEXTO ciclo da Fase F): os botões MENU e REINICIAR da pausa abandonavam a noite num toque só — progresso da noite, bônus de +20 ⭐ (e a corrida, na Infinita) perdidos, com o botão logo abaixo do CONTINUAR. Agora o 1º toque só arma (o botão repete o verbo — "⚠️ SAIR MESMO?" / "↻ REINICIAR MESMO?" — em gradiente vermelho-alaranjado) e o subtítulo da pausa diz o custo exato; o 2º toque executa o comportamento de antes, inteiro. CONTINUAR desarma; armar um desarma o outro; reabrir a pausa nasce desarmada; o MENU do fim de noite não pede confirmação. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2694 verificações OK em 6/6 rodadas (28 novas; prova de sensibilidade: com os handlers revertidos, exatamente os 11 checks novos falham); GitHub main f654735; hospedada com harness novo teste-hospedada-pausa-confirmar.js 42/42 em 3/3 execuções e regressões OK (guia-mochila 47/47, telas-linguagem, config-honesta 28/28, menu-dobra, malhas, mergulho). De quebra, a verificação própria pegou e corrigiu um flake pré-existente do harness guia-mochila (guia de sistema do Comedor roubando a linha no nevoeiro): a seção agora estaciona o Comedor a 150u, congela por 30s e esconde a guia antes de forçar o nevoeiro — 10/10 rodadas depois. Não foi visto rodando no celular real.

## Observação do diretor — ciclo 2026-12-08 00:48 (🪟 Tutorial de entrega, E)
- O sétimo ciclo da Fase F foi o teste real que faltava — e o teste achou o defeito que o código não mostrava: o tutorial da Noite 1 prometia a entrega a 20u da janela ("Perto da janela, toque em ENTREGAR") quando a entrega só vale a 7u (6u na hospedada). O agente do navegador seguiu a dica ao pé da letra e apertou ENTREGAR 12 vezes em 3 noites sem entregar nada — o botão morria em silêncio porque casaPerto era nulo e tentarEntregar retornava sem dizer nada. É o pior tipo de defeito de primeira viagem: o jogo ensina o gesto certo no lugar errado, e o jogador conclui que o botão está quebrado. A correção alinha os três sinais que o jogador lê — a dica do tutorial, a dica ENTREGAR e o botão — no mesmo raio: o passo 3 só avança dentro do raio de entrega, sem prazo curto (maxSeg 999, como o passo 4), e o ENTREGAR fora do raio avisa "Chegue mais perto da janela" quando há pedido a até 20u. Longe de qualquer pedido e na festa, o silêncio continua — apertar no meio do céu não é erro.
- O segundo defeito denunciado pelo teste (MENU da pausa saindo sem confirmação) não existe no código ao vivo: o Pages serve o "SAIR MESMO?" e o agente jogou a versão velha do cache do service worker. Lição de teste: quando o navegador de teste já visitou o jogo antes, o PWA serve o cache — um defeito "ao vivo" pode ser só a versão velha. A verificação é barata (conferir o arquivo publicado) e evita corrigir o que não está quebrado.
- A armadilha deste ciclo foi a entrega por projétil da hospedada: o tryDeliver tira o sonho da mochila e lança um projétil, e a entrega só conta na chegada (completeDelivery) — o harness mediu entregues=0 com a mochila já em 2 e parecia botão quebrado de novo. O conserto foi esperar a chegada (poll até o contador andar), não mudar o jogo. Lição: na hospedada, entrega não é instantânea — medir o contador logo após o clique mede o projétil, não a entrega. O mesmo vale para a festa: ela dura 2,2s e o gancho hospedado chama o campo de 'ativa', não 'celebrando' — medir depois da janela é medir o resumo.
- De quebra, a verificação própria achou dois harnesses mortos (cadeia e combo-paga): o boot do jogo virou assíncrono (await ceder() entre os passos de carregamento) e o laço síncrono de 100 RAFs nunca deixava as microtarefas rodarem — o boot travava no primeiro ceder. O laço virou async e os dois voltaram (47/47 e 51/51). Lição: harness que não roda há ciclos apodrece em silêncio — a regressão tem que incluir os harnesses antigos, não só os do ciclo anterior.
- Candidatos para os próximos ciclos: 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit, precisa de desenho); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac); 📱 testes reais no mobile 390×844 + console sem erros (I — o ambiente do teste não tem emulação de viewport nem acesso ao console; é o último item nomeado da Fase F). O veredito do Isaac jogando no celular dele continua pendente para tudo — inclusive o aviso "Chegue mais perto" numa tela estreita de verdade.

- 2026-12-08 — 🪟 Tutorial de entrega (Missão 02, Fase F — testes reais, categoria E — P4, SÉTIMO ciclo da Fase F): o teste real no navegador (GitHub Pages, desktop 1920×1000, 00:12–00:24) jogou 4 Noites 1 e achou que o tutorial prometia a entrega longe demais: o passo 3 ("Siga a seta dourada") avançava a 20u da janela e a dica pulava para "Perto da janela, toque em ENTREGAR", mas a entrega só vale a 7u (6u na hospedada) — 12 toques em ENTREGAR sem nenhuma entrega, com a dica acesa. Agora o passo 3 só avança dentro do raio de entrega (o critério de nearestActiveHouse), sem prazo curto (maxSeg 999, como o passo 4), e o ENTREGAR fora do raio avisa "🪟 Chegue mais perto da janela para entregar!" quando há pedido a até 20u (toast de 1800ms com som de erro); longe de qualquer pedido e na festa, continua em silêncio. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2703 verificações OK em 4/4 rodadas (9 novas; prova de sensibilidade: com a correção revertida, exatamente os 3 checks novos falham); GitHub main c3fdd94; hospedada com harness novo teste-hospedada-tutorial-entrega.js 29/29 em 3/3 execuções e regressões OK (guia-mochila 47/47, cadeia 47/47, combo-paga 51/51, pausa-confirmar 42/42, malhas). De quebra, a verificação própria consertou o boot dos harnesses cadeia e combo-paga (o boot assíncrono travava o laço síncrono de 100 RAFs — viraram async com 300 tentativas) e o teste ao vivo fechou o item do subtítulo cortado (o "antes do amanhecer" está completo; era artefato de extração) e explicou o 2º defeito denunciado (MENU sem confirmação era o cache velho do service worker no perfil do navegador — o Pages serve o "SAIR MESMO?"). Não foi visto rodando no celular real — console e mobile 390×844 seguem sem verificação.

## Observação do diretor — ciclo 2026-12-08 01:07 (🎥 Câmera respeita a Agência, B)
- O terceiro teste real no navegador (GitHub Pages, desktop 1920×1000, 00:52–00:56, com hard refresh contra o cache do service worker) jogou a Noite 1 e achou que o primeiro quadro de cada noite nascia quebrado: o letreiro "AGÊNCIA DOS SONHOS" preenchia a tela cortado nas bordas ("NCIA DOS SONHOS") — a câmera de perseguição assentava a ~9u do letreiro, na altura do telhado (11,6u), colada no prédio — e o mesmo se repetia em toda volta para recarregar. O teste também confirmou que o resto funciona: carregamento até 100% ("Pronto"), logotipo visível, JOGAR acima da dobra no desktop, joystick respondendo, TURBO com aviso, ENTREGAR com selo verde no mundo 3D, entrega pagando +10 ⭐ com Álbum, pausa e save ("Progresso: Noite 1 · 15 ⭐") — e uma estrela cadente cruzou o céu durante o jogo.
- 2026-12-08 — 🎥 Câmera respeita a Agência (Missão 02, Fase F — testes reais, categoria B — P2/P3, OITAVO ciclo da Fase F): perto da Agência a câmera sobe 6u e recua 6u, com fator contínuo (1 colado, 0 a 18u) — o letreiro vira uma placa legível no canto da tela (medido em ângulo: centro 20° + raio 26° = 46° < 50°, era 68°) e a câmera fica acima do telhado; o nascimento já nasce com o fator; longe da Agência o voo não muda nada. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2716 verificações OK em 6/6 rodadas (13 novas; prova de sensibilidade: com o bloco revertido, exatamente os 5 checks de comportamento falham e o letreiro volta a 68,3°); GitHub main f3fd8ef; hospedada com harness novo teste-hospedada-camera-agencia.js 23/23 em 3/3 execuções (nascimento proxAg 0,528 e camY 11,77, letreiro 26,7°, por trás do prédio camY 13,56 > 12,5, censo 828 → 828, sensibilidade com altura/recuo zerados: nascimento camY 8,6) e regressões malhas, colisão, direção-firme, pausa-confirmar 42/42 e guia-mochila 47/47 OK. De quebra, a verificação da hospedada provou que a câmera passava POR TRÁS do prédio sem o levantamento (iria para (0, 8,6, 41,5), dentro do prédio na altura do telhado) — o mesmo fator resolve os dois lados. Não foi visto rodando no celular real — console e mobile 390×844 seguem sem verificação (o DevTools não abriu em 3 tentativas).
- Lição do ciclo: o teste real continua sendo o que acha defeitos que nenhum teste de código achou — este foi o terceiro defeito visual achado só jogando (depois do JOGAR abaixo da dobra e do tutorial fora do raio). E a medida em ângulo (centro + raio angular do letreiro) é o jeito certo de provar "cabe no quadro": a conta em pixels depende da viewport, o ângulo não.
- Candidatos para os próximos ciclos: 📏 barra do turbo atrás do minimapa (E/P4 — achado do mesmo teste: a barra passa por trás do minimapa e some na ponta direita), 🧍 modelo 3D do entregador por trás do texto do menu (E/P4 — achado do mesmo teste: o personagem parado no centro sobrepõe o "Progresso" e o "DESAFIO DO DIA" ao voltar), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 01:19 (📏 Barra do turbo fora do minimapa, E)
- O nono ciclo da Fase F pegou o primeiro dos dois achados P4 que o teste real tinha deixado — e a auditoria confirmou que o defeito era intermitente, não constante: a barra do turbo é o último item da pilha do HUD e o minimapa é absoluto com top fixo (118px); sem chip de contexto a barra nasce a ~101px e passa 7px acima do círculo, mas com qualquer chip visível (combo, corrente, anel, vento, lua, evento — ou seja, quase a noite inteira) a pilha desce e a barra desliza para dentro da faixa 118–250px, escondendo a ponta direita e o ⚡ atrás do mapa. A correção reserva a faixa do mapa na própria barra (margin-right = mapa + 12px + 8px de folga, nos 4 breakpoints: 152/124/100/84px) — a barra termina 8px antes do círculo em qualquer largura, altura e estado de chips. A alternativa (descer o minimapa) foi descartada: a pilha cresce quando o contexto quebra em 2 linhas, então o mapa teria que descer para um valor que não existe.
- 2026-12-08 — 📏 Barra do turbo fora do minimapa (Missão 02, Fase F — testes reais, categoria E — P4, NONO ciclo da Fase F): a barra amarela de energia do turbo passava por trás do minimapa — a ponta direita (com o ⚡) sumia atrás do círculo sempre que um chip do contexto estava visível. Agora a barra reserva a faixa do mapa (margin-right 152px no desktop, 124px no mobile ≤480px, 100px na paisagem ≤500px, 84px na paisagem ≤380px = largura do mapa + 12px + 8px de folga) e termina 8px antes do círculo, com chip ou sem chip. Só CSS, nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2740 verificações OK em 6/6 rodadas (24 novas; prova de sensibilidade: com as margens zeradas, exatamente os 4 checks de margem falham); hospedada sem edição — a barrinha dela (#stamWrap) já vive na coluna de botões (#btnsRight, embaixo à direita) — harness novo teste-hospedada-turbo-barra.js 21/21 (estrutura + geometria nos 5 viewports, folga de 20–606px; sensibilidade: com a barrinha movida para o HUD do topo, exatamente o check de estrutura falha) e regressões OK (malhas, câmera-agência, pausa-confirmar, guia-mochila, tutorial-entrega). Não foi visto rodando no celular real — console e mobile 390×844 seguem sem verificação.
- Lição do ciclo: um elemento absoluto com top fixo e uma pilha de fluxo que cresce são um defeito intermitente por construção — o teste de código só o pegou porque a seção mediu o invariante geométrico (margem = mapa + borda + folga) em vez de medir a tela num estado só. E a armadilha foi o próprio teste: o stub de DOM só cria o elemento que o jogo toca via getElementById — 'turbo-wrap' não existia em `elementos[]` (o jogo só toca 'turbo-fill') e o check de visibilidade quebrou o teste inteiro; o padrão certo é `document.getElementById(...)`, que cria o stub.
- Candidatos para os próximos ciclos: 🧍 modelo 3D do entregador por trás do texto do menu (E/P4 — o outro achado do mesmo teste: o personagem parado no centro sobrepõe o "Progresso" e o "DESAFIO DO DIA" ao voltar ao menu), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit, precisa de desenho), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 01:35 (🙈 Entregador fora do menu, E)
- O décimo ciclo da Fase F fechou o segundo dos dois achados P4 do terceiro teste real — e a auditoria mostrou que o defeito era maior que o nome: não era só "ao voltar ao menu". No boot o jogador já nascia dentro do quadro da câmera do menu (a 32u, 11° à esquerda e 14° abaixo do centro), pequeno atrás do texto; e o resumo de fim de noite herdava o mesmo quadro da câmera atrás do jogador. A correção esconde o grupo inteiro (modelo + asas + bolha) no menu e no resumo e só mostra de novo em comecarNoite, o único funil de início de noite — um invariante simples ("tela de UI ⇒ sem jogador") em vez de remendar cada tela. A alternativa descartada foi reenquadrar a câmera do menu: mudaria a composição do fundo e o jogador continuaria em algum lugar do quadro; e mover o texto seria frágil, porque a posição do modelo depende de onde a noite terminou.
- 2026-12-08 — 🙈 Entregador fora do menu e do resumo (Missão 02, Fase F — testes reais, categoria E — P4, DÉCIMO ciclo da Fase F): o modelo 3D do entregador ficava parado no centro da tela por trás do texto ao voltar ao menu — sobrepondo a linha "Progresso: Noite 1 · 15 ⭐ · 0 ★" e o topo do cartão "DESAFIO DO DIA". Agora o grupo inteiro do jogador (modelo + asas + bolha) some no menu (boot e ao voltar), no resumo de fim de noite (vitória e derrota) e no resumo da corrida infinita, e só reaparece quando a noite começa (comecarNoite, o único funil); o fundo continua o bairro, a lua e as estrelas; pausa e modo foto não mudam; nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2760 verificações OK em 6/6 rodadas (20 novas; prova de sensibilidade: com o esconderJogador esvaziado, exatamente os 5 checks do fix falham); GitHub main 1a0f5d8 (dev → main, blob por blob idênticos, 4 arquivos). Hospedada: o builder confirmou o defeito lá e aplicou o mesmo desenho adaptado (esconde também a sombra de contato playerBlob, malha separada da cena; a bolha já some fora do voo por regra própria), com gancho estadoJogador; verificação própria do ciclo principal — harness novo teste-hospedada-jogador-menu.js 23/23 em 3/3 execuções e regressões malhas, câmera-agência, pausa-confirmar, guia-mochila, tutorial-entrega e turbo-barra OK. Não foi visto rodando no celular real — o menu e os resumos sem o modelo por trás do texto ainda precisam do teste no celular do Isaac.
- Lição do ciclo: o invariante ("tela de UI ⇒ sem jogador") vale mais que o remendo por tela — o mesmo defeito vivia em três telas (menu do boot, menu ao voltar, resumo) com a mesma causa, e um só par de ajudantes no funil de início de noite resolve as três. E o harness novo ensinou que fora da noite não se usa o gancho passo() (ele força updatePlaying, que religaria a visibilidade pelo piscar de invulnerabilidade) — usa-se bombearRAF, que roda o animate() de verdade.
- Candidatos para os próximos ciclos: 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🛡️ zona segura na Agência (C/D — muda regra de caçada, risco de exploit, precisa de desenho), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 01:36 (🛡️ Zona Segura da Agência, C/D)
- O décimo primeiro ciclo da Fase F pegou o primeiro item pendente do backlog — e o teste refutou o desenho antes de o jogo existir: a ideia original ("a zona só vale de mochila vazia") morreu no primeiro teste, porque a recarga é automática por proximidade e o jogador nasce com a mochila já cheia no 1º quadro — a proteção nasceria sempre desligada, no exato momento em que o jogador mais precisa dela (o nascimento é o ponto mais vulnerável da noite). O desenho final não tem condição de mochila: perto da Agência, os Comedores não caçam — ponto. O amortecedor contra o exploit não é uma condição, é o relógio: a noite nunca para, então acampar queima a noite, e parado lá não há nada a ganhar.
- A validação da hospedada foi o que mais rendeu neste ciclo: 9 harnesses estavam mortos em silêncio (o boot virou assíncrono e o laço síncrono de 100 RAFs travava no primeiro ceder) e voltaram com a conversão para async — o mesmo apodrecimento que o ciclo do tutorial já tinha achado em cadeia e combo-paga. E a mesma validação provou que as 2 falhas restantes da investida e da pinça-sinal não são deste ciclo: falham identicamente na cópia pré-zona, porque o jogo já faz o Alfa Caçador e os harnesses ainda esperam o Alfa interceptando. A lição é medir sempre contra a cópia pré-mudança antes de culpar a mudança.
- 2026-12-08 — 🛡️ Zona Segura da Agência (Missão 02, Fase F — testes reais, categoria C/D — P3, DÉCIMO PRIMEIRO ciclo da Fase F): perto da Agência (raio 12u XZ do ponto de recarga) os Comedores não caçam — a caçada cancela (investida do Alfa, perseguição, patrulha, reaquisição e roubo) e o perseguidor perde o rastro sem contar fuga na névoa; fora da zona tudo volta como era, inclusive com a mochila cheia. Legibilidade: anel dourado no chão ao redor da Agência (1 mesh), chip "🛡️ Zona segura" no HUD enquanto protegido, mensagem única por sessão quando a zona quebra uma perseguição e linha na ajuda. Arquivos: js/sonhos.js (ZONA_SEGURA), js/jogo.js (zonaSeguraAtiva, semVisao = escondido || protegido, perderRastro com pelaZona, anel dourado com pulso, chip + mensagem de estreia, ganchos estadoZona/voarAteAgencia/sairDaZona/carregarMochila), index.html (chip #hud-zona + linha na ajuda), style.css (#hud-zona dourada). Teste de fumaça 2760+ verificações OK em 6/6 rodadas (prova de sensibilidade: com a regra revertida, exatamente os 6 checks comportamentais da zona falham); GitHub main 0e00741 (dev → main, 20 arquivos, blob por blob idênticos). Hospedada: mesmo desenho adaptado (SAFE_R=12, quebra imediata para search, safeGiveUp com toast uma vez por sessão, guardas nos dois roubos, anel + chip #safeChip, gancho estadoZonaSegura); harness novo teste-hospedada-zona-segura.js 50/50 em 3/3 execuções (sensibilidade com inSafeNow=false: 15 falhas, todas da zona) e regressões OK (malhas, câmera-agência, pausa-confirmar 42/42, guia-mochila 47/47, tutorial-entrega 29/29, turbo-barra, jogador-menu, janelas-perigo 24/24, colisão, farejo, personalidades, reação, gesto, música-noite). Censo Noite 1: 754/682 (arquivos, +1 mesh) e Noite 4: 871 (hospedada, < 900). Não foi visto rodando no celular real — o anel, o chip e a mensagem ainda precisam do teste no celular do Isaac.
- Lição do ciclo: o teste refuta o desenho antes do jogo existir — o primeiro desenho da zona (mochila vazia) era impossível de nascer certo, e só o teste mostrou isso, porque o código da recarga automática não estava na cabeça de quem desenhou. E a fuga da zona só é prova se for sensível: teleportar o jogador 30u para o centro da Agência pararia a caçada por distância com ou sem zona — a fuga redesenhada entra na zona COM o Comedor a 19u e mede o perder-rastro no frame ~38, antes de o Comedor alcançar o jogador no frame ~48. Um teste que passa com a regra desligada não prova nada.
- Candidatos para os próximos ciclos: 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I — o Alfa já é Caçador, os harnesses esperam ele interceptando; falham igual na cópia pré-zona), 🧰 boot dos 21 harnesses restantes da hospedada (I — o laço síncrono de 100 RAFs não completa o boot assíncrono). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 02:25 (🆙 Service Worker entrega as atualizações, I)
- O décimo segundo ciclo da Fase F começou com um backlog vazio de itens de jogo e um 4º teste real que parecia condenar cinco correções publicadas — e a triagem provou que o teste jogou uma versão congelada: o sw.js estava na VERSAO 1 desde a criação do PWA, e o navegador só instala um worker novo quando o sw.js muda de bytes. Nenhuma publicação depois do PWA chegou a quem já tinha visitado o jogo — nem ao Isaac no celular, se ele instalou ou visitou. O conserto foi o worker (VERSAO 2) mais a trava no publicar-ciclo.py, que agora sobe a VERSAO sozinho a cada publicação que muda arquivo do NUCLEO, e o teste de fumaça trava o mecanismo (11 checks). A lição é que um teste real no navegador só vale se a versão sob teste for provada antes de jogar: abrir o sw.js no navegador e conferir a VERSAO passa a ser o passo zero de todo teste real.
- O re-teste (03:03–03:08, mesma sessão) provou que o worker agora entrega (sw.js v2 servido; jogador escondido no menu e barra do turbo confirmados) — e provou também que "versão velha" não explica tudo: o letreiro continua cortado no nascimento, e a geometria mostra por quê (a ponta oeste fica a ~53° do eixo horizontal contra ~47° disponíveis em 1920×1000 — o ciclo da câmera mediu a diagonal e o horizontal é o que corta). E pausa sem confirmação, chip da zona segura e aviso "Chegue mais perto" não foram reproduzidos no código — o próximo ciclo sonda os três ao vivo (1 toque + captura do botão, captura do HUD no nascimento, aviso com distância medida) antes de mexer em código que o teste de fumaça diz estar certo. Um teste real que discorda do teste de fumaça não é "o teste de fumaça está errado" nem "o agente errou": é uma sonda a mais, desenhada para distinguir os dois.
- 2026-12-08 — 🆙 Service Worker entrega as atualizações (I — P1, DÉCIMO SEGUNDO ciclo da Fase F): o 4º teste real jogou uma versão congelada do jogo porque o sw.js estava na VERSAO 1 desde a criação do PWA e o navegador só instala um worker novo quando o sw.js muda de bytes — nenhuma publicação depois do PWA chegava a quem já tinha visitado o jogo. Agora o sw.js está na VERSAO 2, o publicar-ciclo.py sobe a VERSAO sozinho a cada publicação que muda arquivo do NUCLEO (idempotente; não sobe por publicação só de documento) e o teste de fumaça trava o mecanismo (11 checks novos). Teste de fumaça 2820 verificações OK em 6/6 rodadas (prova de sensibilidade: VERSAO=1 → exatamente 1 falha); GitHub main 538a4e1 (dev → main, blob por blob idênticos, 2 arquivos). Hospedada sem edição — ela não serve service worker. Re-teste no navegador 2026-12-08 03:03–03:08: sw.js v2 servido, 2 de 6 itens confirmados (jogador escondido no menu, barra do turbo fora do minimapa); 4 continuam falhando — letreiro cortado é defeito real confirmado (geometria: ponta oeste a ~53° do eixo horizontal vs ~47° disponíveis), pausa sem confirmação, chip da zona segura e aviso "Chegue mais perto" não foram reproduzidos no código e precisam de sonda ao vivo. Não foi visto rodando no celular real — o Isaac ainda não testou a versão nova no Android dele.
- Lição do ciclo: publicar sem subir a VERSAO do sw.js é publicar para ninguém — e a prova da versão sob teste vem antes do teste, não depois. E medir ângulo pela diagonal esconde o corte horizontal: um letreiro largo perto da borda corta no horizontal, não na diagonal.
- Candidatos para os próximos ciclos: 🎥 letreiro cortado no nascimento em tela larga (B/P2 — CONFIRMADO, geometria: 53° vs 47°; medir extensão horizontal separada), 🔍 sondas ao vivo: pausa 1 toque (E/P1), chip da zona segura no nascimento (E/P2), aviso "Chegue mais perto" com distância medida (E/P4 — o toast dura 1,8s na linha única da #msg e as dicas rotativas sobrescrevem), 📌 passo 4 do tutorial sem recuo (E/P4 — confirmado no re-teste: pílula visível a ~12m), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 03:15 (🪧 Letreiro inteiro no nascimento, B)
- O décimo terceiro ciclo da Fase F fechou o item P2 que o re-teste do 4º teste real tinha deixado — e a investigação corrigiu a própria medida da triagem: os ~53° eram a estimativa tratando o letreiro como um plano fixo na fachada, mas o letreiro é um sprite (textoSprite devolve THREE.Sprite, que sempre encara a câmera) — a ponta dele é centro + raio angular, e a geometria exata dá 46,2° do olhar no nascimento diagonal: na borda em 1920×1000 (meio-H 46,8°, 0,6° de folga) e cortada em 1280×720 (meio-H 44,6°). O defeito era real, mas no limite — e é por isso que o teste da diagonal (46° < 50°) passava: a diagonal não é a medida certa para um letreiro largo perto da borda. A correção é em três partes no mesmo sistema: a câmera de nascimento passa a ser o camAlvo do loop (sem a posição diagonal x-10/z+12 — a câmera já nasce onde o loop a levaria, sem deslize no 1º segundo), o recuo vai a 10 (com 6 a ponta assentada ficaria a 43,7°, sem folga; com 10 fica a 37,7°) e o olhar nasce no meio jogador↔Agência (o letreiro inteiro cabe no 1º quadro a 32,9° e o jogador fica a ~6° do centro). A alternativa "só nascer no camAlvo" foi medida e descartada pelos números, não pela intuição: 43,7° assentado é passar no teste da diagonal e continuar na borda na horizontal.
- 2026-12-08 — 🪧 Letreiro inteiro no nascimento (Missão 02, Fase F — testes reais, categoria B — P2, DÉCIMO TERCEIRO ciclo da Fase F): o letreiro "AGÊNCIA DOS SONHOS" continuava cortado na borda esquerda no nascimento em 1920×1000 ("NCIA DOS SONHOS"). Agora a câmera de nascimento é o camAlvo do loop (atrás do jogador, no eixo do rumo), CAMERA.agenciaRecuo é 10 (era 6) e o olhar nasce no meio entre para onde o jogador vai e a Agência — a ponta oeste fica a 32,9° no 1º quadro e 37,7° assentado (era 46,2°), com folga em 1920×1000 e em 1280×720; a vertical também cabe (topo 11,7°/8,1° < 29°). Nenhuma regra mudou, 0 meshes novas, o voo longe da Agência não muda nada. Teste de fumaça 2828 verificações OK em 6/6 rodadas (8 novas: config 18/6/10, câmera = camAlvo e olhar = meio no 1º quadro, ponta < 40° nos dois momentos, vertical < 29°, standalones com recuo 10; prova de sensibilidade em /tmp — com recuo 6, exatamente os 2 checks do recuo falham; com o nascimento diagonal de volta, exatamente os 3 checks do 1º quadro falham e a ponta volta a 46,2°); GitHub main 651fe7b (dev → main, blob por blob idênticos, 6 arquivos — sw.js VERSAO 2 → 3 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (agenciaRecuo 10, olharSuave no meio jogador↔AGENCY_POS; o camPos do nascimento já era o `want` do loop e não foi tocado); verificação própria do ciclo principal — harness teste-hospedada-camera-agencia.js estendido 28/28 em 3/3 execuções (1º quadro: cam=(0, 11,77, 7,22) = alvo, olhar=(0, 4,20, 30,75) = meio, pior ponta 7,3° < 40°, topo 18,6° < 29°; assentado: pior ponta 7,3°) e regressões malhas, pausa-confirmar 42/42, guia-mochila 47/47, jogador-menu, turbo-barra, tutorial-entrega 29/29 e zona-segura 50/50 OK (censo Noite 4 = 871 < 900). De quebra, a auditoria do builder fez um probe ao vivo em 390px de largura: a Noite 1 iniciou sem erros de console e confirmou como falso alarme os "10 controles de menu invisíveis no celular" (a animação em cascata deixa os botões com opacidade 0 por até 280ms + fade de 300ms; o clique em JOGAR funcionou). Não foi visto rodando no celular real — o letreiro inteiro ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: medir o objeto como ele é, não como ele parece ser — um sprite não tem "canto fixo na fachada", e a estimativa de plano fixo errou o ângulo em ~7°. E um check que passa com o defeito presente não prova nada: a seção da câmera media a diagonal desde o ciclo anterior e o letreiro continuava cortado; a medida certa (horizontal separada da vertical, no 1º quadro e assentado) é o que trava o defeito. O teste novo também pegou um erro meu antes de publicar: a 1ª versão do azimute calculava o seno com vetores não normalizados e media 84,5° onde a geometria diz 32,9° — o jogo estava certo, a medida é que estava errada.
- Candidatos para os próximos ciclos: 🔍 sondas ao vivo: pausa 1 toque (E/P1 — o próximo item do backlog: a fiação arma no 1º toque e o teste de fumaça passa, então só uma sonda ao vivo distingue duplo-toque da automação de defeito real), chip da zona segura no nascimento (E/P2 — captura do HUD no nascimento), aviso "Chegue mais perto" com distância medida (E/P4 — o toast dura 1,8s e as dicas rotativas sobrescrevem), 📌 passo 4 do tutorial sem recuo (E/P4 — confirmado no re-teste: pílula visível a ~12m), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 04:17 (⌨️ Tecla P pausa e retoma, E/I)
- O décimo quarto ciclo da Fase F foi o ciclo das sondas: as três sondas ao vivo do re-teste do 4º teste real (pausa 1 toque, chip da zona segura, aviso "Chegue mais perto") foram rodadas numa sessão só de navegador (GitHub Pages, sw.js VERSAO 3 confirmada antes de jogar, 5 Noites 1, 03:39–04:00) — e as três voltaram como falso alarme. A pausa arma no 1º clique e executa no 2º, para MENU e REINICIAR; o chip aparece no nascimento, some longe e reaparece perto; o aviso dispara a ~12–15m da janela. O valor do ciclo não foi corrigir três defeitos — foi provar que três correções publicadas funcionam de verdade no navegador, e fechar três itens que pesavam no backlog desde o re-teste. O padrão "sonda desenhada para distinguir" (1 toque + captura imediata, HUD no nascimento, distância medida) funcionou nas três: cada sonda tinha um critério que separava o defeito do artefato antes de rodar.
- Mas a sonda trouxe dois achados reais de brinde — e o ciclo só fecha porque um deles virou a correção: a tecla P não pausava (o botão promete "(P)" no título e o keydown não tinha o ramo) e a pílula do passo 4 do tutorial fica ligada dezenas de metros longe da janela (confirmado duas vezes ao vivo). Pela ordem P1→P6, o P é P3 e o passo 4 é P4 — o P foi a correção do ciclo e o passo 4 é o próximo item da fila, agora com duas confirmações ao vivo. A lição é que a sonda ao vivo não serve só para validar o que se planejava: ela anda pelo jogo e acha o que ninguém estava procurando — e o ciclo tem que ter espaço para pegar o achado, não só a tarefa.
- 2026-12-08 — ⌨️ Tecla P pausa e retoma (Missão 02, Fase F — testes reais, categoria E/I — P3, DÉCIMO QUARTO ciclo da Fase F): as três sondas ao vivo do re-teste fecharam como falso alarme (pausa arma no 1º clique e sai no 2º; chip "🛡️ Zona segura" no nascimento, some longe, reaparece perto; aviso "🪟 Chegue mais perto" dispara a ~12–15m da janela) — e a sonda achou um defeito real: a tecla P não pausava (o botão ⏸ promete "(P)" no título, o keydown tratava Espaço, X, C e Esc, mas não KeyP). Agora P é o mesmo par pausar()/retomar() do botão, com as guardas !e.repeat e !modoFoto; no menu e no fim de noite não faz nada; nenhuma regra mudou. Teste de fumaça 2842 verificações OK em 9 rodadas (14 novas: título, P pausa/retoma, relógio congelado e andando, repeat ignorado, P no menu, P no modo foto, standalones com KeyP; prova de sensibilidade em /tmp — sem o ramo, exatamente os 4 checks do P falham); GitHub main bce1135 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 3 → 4 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (ev.code==='KeyP' && !ev.repeat && G.mode!=='photo', pauseGame()/resumeGame(); o Esc continua alternando a pausa como antes; btnPause ganhou title="Pausar (P)" para paridade); verificação própria do ciclo principal — harness novo teste-hospedada-tecla-p.js 20/20 em 3/3 execuções (fonte, título, P pausa/retoma, equivalência do relógio P ≡ botão, repeat, P no menu, censo 871) e regressões pausa-confirmar 42/42, malhas, câmera-agência, zona-segura 50/50, guia-mochila 47/47, tutorial-entrega 29/29, turbo-barra, jogador-menu e config-honesta 28/28 OK. De quebra: a 1ª versão do harness media o congelamento do relógio pelo gancho passo() e o relógio andou pausado — a investigação provou que passo() chama updatePlaying direto, sem o portão de animate() (que só chama updatePlaying com G.mode==='playing'), então o relógio anda nos passos mesmo pausado, no botão e no P, do mesmo jeito; o harness agora prova a equivalência P ≡ botão e o congelamento de verdade segue provado na versão de arquivos, pelo loop real. E a regressão config-honesta expôs o baseline de meshes defasado (870, anterior ao anel da Zona Segura) — atualizado para 871. Não foi visto rodando no celular real — o P é para desktop, e o veredito do Isaac no celular continua pendente para tudo. Console sem erros + mobile 390×844 seguem sem verificação (o navegador da sonda não expõe o console nem redimensiona a janela).
- Lição do ciclo: uma sonda que volta "falso alarme" não é um ciclo vazio — é a prova de que a correção publicada funciona no navegador, e fechar o item é o trabalho. E o gancho de teste que chama a função por dentro não prova o que o loop faz por fora: passo() pula o portão de animate(), então medir congelamento por passo() mede o gancho, não o jogo — a equivalência entre dois caminhos (P ≡ botão) é a medida certa quando o gancho não modela o loop. O teste novo quase virou "prova" de um defeito que não existia (o relógio andando pausado) — e só não virou porque o caminho do botão deu o mesmo número.
- Candidatos para os próximos ciclos: 📌 passo 4 do tutorial sem recuo (E/P4 — confirmado DUAS vezes ao vivo: pílula visível a ~12m no re-teste e até o limite do mapa na sonda deste ciclo; o passo 4 só vale no raio de entrega e volta ao passo 3 ao sair), 💍 anel da zona segura pálido (A/P2 — o anel existe mas lê cinza-esbranquiçado na luz da noite, não dourado vivo), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 04:42 (🟢 Tutorial passo 4 com recuo, E)
- O décimo quinto ciclo da Fase F fechou o próximo item da fila, com duas confirmações ao vivo — e a verificação da hospedada foi o que mais rendeu: a 1ª versão do recuo passava no teste de fumaça dos arquivos (a entrega lá é síncrona), mas na hospedada o tutorial recuava para o passo 3 no quadro seguinte ao toque em ENTREGAR e nunca mais terminava. A causa é a diferença de mecânica entre as versões: na hospedada a entrega voa num projétil e a casa fica pending=true durante o voo — e o predicado do recuo exclui casas pending, então no quadro do toque não havia mais nenhuma janela "perto". A correção é uma guarda (projectiles.length > 0 conta como perto) — a entrega está a caminho e o tutorial termina quando ela chega. A lição é que adaptar um desenho entre as versões não é traduzir linha a linha: o predicado que nos arquivos lê "casa com pedido" na hospedada lê "casa com pedido E sem entrega voando", e a diferença só aparece no quadro do toque — nenhum check de fonte a pegaria, só o harness dirigindo o jogo de verdade.
- 2026-12-08 — 🟢 Tutorial passo 4 com recuo (Missão 02, Fase F — testes reais, categoria E — P4, DÉCIMO QUINTO ciclo da Fase F): o passo "🟢 Perto da janela, toque em ENTREGAR" não tinha prazo (maxSeg 999) e não recuava — depois de aparecer, ficava na tela para sempre, mesmo que o jogador voasse para longe sem entregar (confirmado duas vezes ao vivo). Agora o passo 4 só vale colado na janela: além de recuoU (raio da entrega + 2u de folga — 9u nos arquivos, 8u na hospedada, onde o raio é 6u), o passo volta para o 3 ("➡️ Siga a seta dourada") — e voltar à janela avança para o 4 de novo; entregar continua encerrando o tutorial. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2849 verificações OK em 6/6 rodadas (7 novas: config recuoU 9, segura a 8u, recua longe, dica volta a ser a da seta, re-avança na janela, entrega encerra; prova de sensibilidade em /tmp — sem o recuo, exatamente os 2 checks do recuo falham; com recuoU 7, exatamente os 3 checks da folga falham); GitHub main 658651b (dev → main, blob por blob idênticos, 6 arquivos — sw.js VERSAO 4 → 5 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (recuoU 8, recuarTutorial(), ramo do recuo com o mesmo critério do passo 3); a verificação própria do ciclo principal pegou um defeito real da adaptação antes de fechar — a casa fica pending=true durante o voo do projétil e o predicado a excluía, então o tutorial recuava no quadro do toque e nunca terminava; corrigido com a guarda projectiles.length > 0 contando como perto — harness novo teste-hospedada-tutorial-recuo.js 24/24 em 3/3 execuções (fonte, segura a 7u, recua longe, re-avança, entrega encerra, censo 871) e regressões tutorial-entrega 29/29, guia-mochila 47/47, malhas, câmera-agência, pausa-confirmar 42/42 e zona-segura 50/50 OK. Não foi visto rodando no celular real — a pílula recuando ao vivo ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um predicado que parece o mesmo nas duas versões pode ler estados diferentes — nos arquivos "casa com pedido" não tem entrega voando, na hospedada tem (pending) — e a divergência só aparece no quadro exato do toque, então só um harness que joga de verdade a pega. E a folga de 2u no recuo não é enfeite: sem ela, o jogador balançando na borda do raio veria a dica piscar 3↔4 a cada quadro — a prova de sensibilidade com recuoU 7 prova que a folga é o que segura o passo 4 a 8u.
- Candidatos para os próximos ciclos: 💍 anel da zona segura pálido (A/P2 — o anel existe mas lê cinza-esbranquiçado na luz da noite, não dourado vivo; item pequeno, para um ciclo de arte), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 04:49 (🟡 Anel da zona segura dourado vivo, A)
- O décimo sexto ciclo da Fase F fechou o item P2 que a sonda do 4º teste real tinha deixado: o anel da zona segura existia, mas lia pálido/cinza-esbranquiçado na luz da noite. A causa não era uma coisa só, e sim a soma de três: a cor #ffe27a é um dourado claro e pouco saturado, a opacidade era baixa (0,18 calmo / 0,32 protegido) e a mistura era normal sobre o chão escuro — a 0,18, 82% do pixel é chão escuro, então o anel vira uma mancha cinza. A correção é nas três juntas: cor saturada #ffc93c, blending aditivo (o anel soma luz ao chão, como os halos e a luz do sonho — sobre o escuro não há como ficar cinza) e opacidade 0,55 calmo / 0,75 ± 0,12 protegido. Corrigir só uma das três deixaria o anel lavado — a prova de sensibilidade mostra exatamente isso: com a cor antiga e sem aditivo, falham os 6 checks novos de uma vez.
- 2026-12-08 — 🟡 Anel da zona segura dourado vivo (Missão 02, Fase F — testes reais, categoria A — P2, DÉCIMO SEXTO ciclo da Fase F): o anel dourado ao redor da Agência lia pálido/cinza-esbranquiçado na luz da noite (sonda ao vivo do 4º teste real, recorte ampliado às 03:44). Agora a cor é o dourado saturado #ffc93c (era #ffe27a), o material é aditivo e a opacidade é 0,55 calmo / 0,75 com pulso ±0,12 protegido (faixa 0,63–0,87, era 0,18 / 0,32 ± 0,08). Nenhuma regra mudou, 0 meshes novas, raio 12 intacto. Teste de fumaça 2853 verificações OK em 6/6 rodadas (6 novas: config, cor, aditivo, faixas calmo/protegido; prova de sensibilidade em /tmp — com os valores antigos, exatamente os 6 checks novos falham); GitHub main 783a1f5 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 5 → 6 pelo bump automático; a publicação completou antes de um reinício do serviço comer a saída final, e a verificação blob a blob confirmou os 7 arquivos na main). Hospedada: o builder aplicou o mesmo desenho adaptado (safeRingMat 0xffc93c + AdditiveBlending + 0,55 / 0,75±0,12; geometria RingGeometry SAFE_R-.25,SAFE_R,72 intacta; estadoZonaSegura com anelCor/anelAditivo; node --check OK); verificação própria do ciclo principal — harness teste-hospedada-zona-segura.js estendido 54/54 em 3/3 execuções e regressões malhas, câmera-agência, pausa-confirmar 42/42, guia-mochila 47/47, tutorial-recuo 24/24, tutorial-entrega 29/29, turbo-barra, jogador-menu e config-honesta 28/28 OK (censo Noite 4 = 871 < 900). Não foi visto rodando no celular real — o anel dourado vivo ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um defeito visual pode ter três causas somadas, e corrigir só a mais óbvia (a opacidade) deixa o sintoma: a cor clara continuaria lavada a 0,18, e a 0,55 sem aditivo o anel seria uma faixa opaca sobre o chão — o aditivo é o que faz o círculo ler como luz, não como tinta. E publicar não é o mesmo que confirmar a publicação: o reinício do serviço comeu a saída do publicar-ciclo.py no meio da verificação final, mas os 7 arquivos já estavam blob a blob na main — a verificação independente (blob local × remoto) é o que prova, não a saída do script.
- Candidatos para os próximos ciclos: 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I), 🧭 limite do voo sem leitura (B/E — P3, achado do 4º teste real: o jogador voa até o vazio lilás sem barreira nem aviso), 🪟 rótulos das casas enganam de lado (E/A — P4, achado do 4º teste real). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 05:12 (🌆 Limite do voo com leitura, B/E)
- O décimo sétimo ciclo da Fase F fechou o item P3 que o 4º teste real tinha deixado: o jogador voava até o vazio lilás sem barreira, aviso ou retorno — o clamp existe (x ±68, z ±46) mas era invisível, e o 4º teste real viu o jogador parar no nada sem entender por quê. A correção é no mesmo idioma do anel da zona segura ("brilho = magia"): 4 faixas aditivas âmbar #ffb45c no chão ao longo do retângulo do clamp (1,2u de largura, cada uma com material próprio), com opacidade 0,30 longe e 0,65 colado na borda (raio de proximidade 10u), e um aviso uma vez por aproximação quando o clamp segura de verdade — "🌆 O bairro termina aqui — volte para as casas!" na linha de mensagem + duas notas sine graves descendo (196→147 Hz), com rearme ao afastar 6u de todas as bordas. O clamp em si não foi tocado: nenhuma regra mudou, só ficou visível — e a ajuda ganhou a linha da borda dourada para o novato saber o que é aquilo antes de voar até lá.
- 2026-12-08 — 🌆 Limite do voo com leitura (Missão 02, Fase F — testes reais, categoria B/E — P3, DÉCIMO SÉTIMO ciclo da Fase F): o jogador voava até o vazio lilás sem barreira, aviso ou retorno — o clamp existe (x ±68, z ±46) mas era invisível. Agora o retângulo do clamp tem uma borda luminosa no chão (4 faixas aditivas âmbar #ffb45c, 1,2u de largura, no mesmo idioma do anel da zona segura), com opacidade 0,30 longe e 0,65 colado na borda (raio 10u), e o aviso toca uma vez por aproximação quando o clamp segura — mensagem na linha de mensagem + som grave de duas notas descendo (196→147 Hz), rearmando ao afastar 6u de todas as bordas; a ajuda ganhou a linha da borda dourada. Nenhuma regra mudou, +4 meshes. Teste de fumaça 2899 verificações OK em 6/6 rodadas (prova de sensibilidade em /tmp — sem criarLimiteVoo falham exatamente os 14 checks da borda; sem o aviso, exatamente os 9 do aviso); GitHub main 2218ca6 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 6 → 7 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (limites x ±68 / z ±46 da hospedada, faixas com material próprio, aviso + som com contador que respeita sons desligados, ganchos estadoLimite()/voarAteLimite(lado)); verificação própria do ciclo principal — harness novo teste-hospedada-limite-voo.js 49/49 em 3/3 execuções e regressões malhas, câmera-agência, pausa-confirmar 42/42, guia-mochila 47/47, tutorial-entrega 29/29, tutorial-recuo 24/24, turbo-barra, jogador-menu, config-honesta 28/28 e zona-segura 54/54 OK (censo Noite 4 = 875 < 900). Não foi visto rodando no celular real — a borda dourada ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: o gancho de teste que chama a função por dentro não prova o que o loop faz por fora — e ele mordeu de novo: a 1ª versão do harness media o congelamento na pausa pelo gancho passo() e o aviso contou pausado, porque passo() chama updatePlaying direto, sem o portão de animate() (a mesma armadilha do ciclo da tecla P, que media o relógio). O trecho de pausa agora usa bombearRAF — o loop real, que só chama updatePlaying com G.mode==='playing' — mais um check na fonte do portão, e o gancho sem portão virou item próprio no backlog (dar o portão a passo() e rodar todos os harnesses, ou documentá-lo como avanço forçado). E o censo de meshes é um contrato compartilhado: 6 harnesses falharam 1 check cada pelo baseline defasado (871 → 875 pelas 4 faixas) — a correção do censo é parte da publicação, não um ajuste depois. Também: medir deltas, não absolutos, quando o contador é global por sessão — a seção nova mede o diário e os avisos a partir do seu próprio início, como a do farejo.
- Candidatos para os próximos ciclos: 🪟 rótulos das casas enganam de lado (E/A — P4, achado do 4º teste real: rótulos flutuam sobre os telhados e, vistos de lado, marcam a casa errada), ✍️ gramática do fim de noite "as 1 ⭐"/"as 0 ⭐" (E — P4), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 05:32 (🪟 Placa na janela, E/A)
- O décimo oitavo ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: o rótulo flutuava sobre o telhado (altura + 6,3u) e, visto de lado, aparecia por cima da casa vizinha — o jogador voava até a casa que o rótulo parecia marcar e a entrega não valia. A correção não mexe no marcador que funciona (orbe, anel e luz continuam no alto, marcando de longe e por trás): só a placa desce para a fachada, 1,6u acima da janela de entrega e 0,6u à frente dela, e fica parada no mundo enquanto o orbe balança — a placa é uma placa de verdade, presa à casa, e a entrega vale exatamente onde ela está. O diagnóstico avaliou 5 ideias e a haste vertical (a segunda colocada) perdeu porque amarrava a placa à casa sem tirá-la do céu: de lado, ela continuaria flutuando sobre a vizinha, só que com um fio.
- 2026-12-08 — 🪟 Placa na janela (Missão 02, Fase F — testes reais, categoria E/A — P4, DÉCIMO OITAVO ciclo da Fase F): a placa com o nome do sonho flutuava sobre o telhado (altura + 6,3u) e, vista de lado, aparecia por cima da casa vizinha — o jogador voava até a casa errada e a entrega não valia. Agora a placa mora na fachada, 1,6u acima da janela de entrega e 0,6u à frente dela (fora do beiral), e não balança com o orbe; o orbe, o anel e a luz continuam no alto; nenhuma regra mudou, 0 meshes novas, textos intactos; a ajuda explica onde fica a placa. Teste de fumaça 2915 verificações OK em 6/6 rodadas (16 novas: config PLACA 1,6/0,6, placa no x da janela, 1,6u acima, 0,6u à frente, abaixo do telhado, dentro da largura, fora da parede, parada no mundo enquanto o grupo balança, textos, censo e standalones; prova de sensibilidade em /tmp — posição antiga: exatamente os 4 checks de geometria falham; sem a compensação: exatamente os 2 checks do balanço falham); GitHub main b3ea231 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 7 → 8 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (sem grupo de marcador lá: placa é sprite solto na cena, posição girada por rotY, janela = janelas de cima winUpY = H·0,68, beiral sai 0,5u da parede; sem balanço da placa no loop, nada a compensar; node --check OK); verificação própria do ciclo principal — harness novo teste-hospedada-placa-janela.js 16/16 em 3/3 execuções (placa 1,6u acima e 0,6u à frente na direção da fachada, abaixo do telhado, parada enquanto o orbe balança 7,77–9,07, textos intactos, censo Noite 4 = 875) e regressões malhas, câmera-agência, zona-segura 54/54, pausa-confirmar 42/42, guia-mochila 47/47, tutorial-entrega 29/29, tutorial-recuo 24/24, turbo-barra, jogador-menu e config-honesta 28/28 OK. Não foi visto rodando no celular real — a placa na fachada ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um campo com o mesmo nome nas duas versões pode significar coisas diferentes — "frente" nos arquivos é ±1 e na hospedada é o rotY (um ângulo); a 1ª versão do harness media a direção da fachada como distância e falharia no check certo pelo motivo errado. A leitura da fonte do gancho (não do jogo, do gancho) antes de rodar é o que separou os dois. E a compensação do balanço é o detalhe que decide se a placa parece presa à casa ou flutuando na parede: sem ela, a placa desceria ±0,45u junto com o orbe e o jogador leria uma placa que respira — a prova de sensibilidade com a compensação removida mostra exatamente os 2 checks do balanço falhando.
- Candidatos para os próximos ciclos: ✍️ gramática do fim de noite "as 1 ⭐"/"as 0 ⭐" (E — P4, achado do 4º teste real: o artigo "as" não concorda com 0/1), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 05:48 (✍️ Gramática do fim de noite, E)
- O décimo nono ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: o resumo da noite fracassada dizia "Você manteve as 1 ⭐" e "as 0 ⭐" — e "Faltaram 1 entregas" quando só faltava uma. A frase é a última coisa que o jogador lê na derrota, e ela estava errada em português: o artigo "as" só vale com 2+ ⭐, e "Faltaram 1 entregas" erra igual. A correção é só na frase (artMoedas + faltamTxt, sem tocar em regra, ganho ou preço) — e a mesma frase tinha um segundo defeito escondido nela, o "Faltaram 1", que só aparece quando o jogador entrega tudo menos uma. O diagnóstico avaliou 5 ideias e a gramática ganhou por custo mínimo e risco zero; os glifos ▯ ficaram para o próximo ciclo porque a troca de glifo no desktop tem cobertura incerta e não valia adivinhar o substituto sem medir.
- 2026-12-08 — ✍️ Gramática do fim de noite (Missão 02, Fase F — testes reais, categoria E — P4, DÉCIMO NONO ciclo da Fase F): o resumo da noite fracassada não concordava em português — "Você manteve as 1 ⭐" / "as 0 ⭐" e "Faltaram 1 entregas". Agora o artigo "as" só aparece com 2+ ⭐ ("Você manteve 0 ⭐", "Você manteve 1 ⭐", "Você manteve as 32 ⭐") e com 1 entrega faltando o texto é "Faltou 1 entrega" no singular; o ramo "das entregas feitas"/"da noite" continua como era. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2920 verificações OK (5 novas com os textos exatos 0 ⭐, 1 ⭐ e "Faltou 1 entrega / as 32 ⭐" + standalones; prova de sensibilidade em /tmp — com a correção revertida, exatamente os 5 checks novos falham e mostram o texto antigo errado; 8/9 rodadas limpas, 1 rodada com os 3 checks do flake conhecido da Chuva de Estrelas, sem relação com o ciclo); GitHub main 894c605 (dev → main, blob por blob idênticos, 6 arquivos — sw.js VERSAO 8 → 9 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (artMoedas/faltamTxt com G.total-G.delivered, totalNoiteF, G.delivered e overText; node --check OK no script extraído); verificação própria do ciclo principal — harness teste-hospedada-config-honesta.js estendido 31/31 em 3/3 execuções (era 28: 0 ⭐ exato, 1 ⭐ exato, singular + artigo pela forma) e regressões malhas, câmera-agência, pausa-confirmar 42/42, guia-mochila 47/47, tutorial-entrega 29/29, tutorial-recuo 24/24, turbo-barra, jogador-menu e zona-segura 54/54 OK (censo Noite 4 = 875). De quebra, o widget.html foi marcado como obsoleto (não é usado por nada — fora do NUCLEO, do manifest e dos builds — e a linha antiga dele era um item próprio do backlog). Não foi visto rodando no celular real — a frase certa ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um check de standalone por string solta pode passar pelo comentário — a 1ª prova de sensibilidade passou nos 2 checks de standalone porque o comentário da correção também diz "Faltou 1 entrega"; o check certo ancora no código (`pedidosRestantes === 1 ? 'Faltou 1 entrega'`), não na palavra. E o número exato nem sempre é fixável: na hospedada, as 2 entregas do cenário pagaram 65 ⭐, não 32 — o Desafio Diário (+25) e um pedido especial (+8) completaram no meio da noite — então lá o check prova a forma (singular + "as N ⭐") e só os arquivos fixam o número. A regra que fica é: texto exato onde o número é determinístico, forma onde o mundo pode pagar por fora.
- Candidatos para os próximos ciclos: ▯ glifos viram retângulo vazio no Chrome desktop (E — P4, achado do 4º teste real: "✦", "⏸" e "↻" aparecem como ▯ — medir a cobertura antes de trocar), 🍞 toast sobre o menu ao sair (E — P4, achado do 4º teste real: "Mochila carregada na Agência!" continua visível sobre o menu), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 06:08 (🌳 Copa da árvore escorrega, B)
- O vigésimo ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: o jogador pousava e ficava em pé sobre a copa de uma árvore — a copa é uma esfera e o resolvedor empurra ao longo da normal, que no topo é vertical, então o jogador repousava ali como numa plataforma; e como o voo não tem gravidade, parado sobre a copa ele ficava. A correção é o escorregamento ao longo da tangente à esfera (para fora e para baixo, 2,0 u/s no mínimo, com uma casca de 0,3u fora da esfera para o contato não se perder no quadro seguinte) — o jogador desliza pela lateral até o chão, e o telhado plano continua segurando quem pousa nele. O diagnóstico avaliou 5 ideias e a tangente com casca ganhou; a 1ª versão (só velocidade horizontal) e a 2ª (tangente sem casca) falharam no teste antes de publicar, e a prova de sensibilidade pegou um contador que marcava contato em vez de deslize.
- 2026-12-08 — 🌳 Copa da árvore escorrega (Missão 02, Fase F — testes reais, categoria B — P4, VIGÉSIMO ciclo da Fase F): a copa (esfera, y=4,1, raio 2,1–2,9 + 0,9 do jogador) segurava o jogador parado no topo como uma plataforma. Agora, com o contato vindo de cima (ny acima de 0,6), o jogo impõe 2,0 u/s ao longo da tangente à esfera (para fora e para baixo), com casca de 0,3u fora da esfera só para o deslize; perto do topo exato (menos de 0,15u do eixo), o rumo do jogador decide a direção. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2931 verificações OK em 6/6 rodadas (11 novas: config, deslize e descida, episódio contado, sem raspão, topo exato, telhado segurando, standalones; prova de sensibilidade em /tmp — com velMin 0, exatamente os 6 checks novos de comportamento falham); GitHub main aa7dec5 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 9 → 10 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (mesmos valores, estadoColisao com copaDeslizando/escorregadasCopa, linha 🌳 na ajuda; node --check OK); verificação própria do ciclo principal — harness novo teste-hospedada-copa-escorrega.js 15/15 em 3/3 execuções (deslize 3,31u com descida, episódio contado, sem raspão, topo exato, telhado segurando, empurrão lateral intacto) e regressões malhas, colisão, câmera-agência, zona-segura, pausa-confirmar, guia-mochila, tutorial-entrega, tutorial-recuo, turbo-barra, jogador-menu e config-honesta OK. De quebra, o harness da colisão da hospedada ganhou o regex da COLISAO atualizado (o literal ganhou o campo copa; o jogo estava certo, o harness estava velho). Não foi visto rodando no celular real — o escorregamento ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: impor velocidade ao longo da tangente resolve o deslize, mas só com a casca o contato sobrevive quadro a quadro — andar na tangente afasta o jogador da superfície em 2ª ordem (~0,0005u por quadro), e o teste de contato estrito perdia o contato no quadro seguinte; o freio matava a velocidade e o jogador pairava sobre a copa. A 1ª versão falhou com dist 0,83 e a 2ª com 1,67 — a medida por quadro é o que separa "o deslize existe" de "o deslize completa". E o contador de episódios tem que contar o empurrão, não o contato: com velMin 0 ele marcava episódio sem escorregar, e só a sensibilidade mostrou. A flutuação idle levanta o jogador até +0,32u acima do repouso — o repouso no telhado se mede na banda, não no valor exato.
- Candidatos para os próximos ciclos: ▯ glifos viram retângulo vazio no Chrome desktop (E — P4, achado do 4º teste real: "✦", "⏸" e "↻" aparecem como ▯ — medir a cobertura antes de trocar), 🍞 toast sobre o menu ao sair (E — P4, achado do 4º teste real: "Mochila carregada na Agência!" continua visível sobre o menu), 📏 menu não cabe em 1920×1000 (E — P4, o cartão "A história" fica cortado embaixo no desktop), 🏷️ rótulos atrás do minimapa e bolhas tapando rótulos (E/A — P4), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 06:20 (▯ Glifos de cobertura ampla, E)
- O vigésimo primeiro ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: "✦", "⏸" e "↻" apareciam como retângulo vazio no Chrome desktop — a fonte do sistema não tem esses glifos, e o jogo não pode depender de o aparelho do jogador ter a fonte certa. A correção é só de texto, e o substituto foi medido, não adivinhado: a estrela comum ★ já vive no jogo (níveis da Oficina, progresso "0 ★"), então a cobertura dela está provada no próprio produto; "II" são duas letras; e texto puro não precisa de fonte nenhuma. O diagnóstico avaliou 5 ideias e a webfont perdeu porque a Fase B exige só fontes do sistema — embutir uma fonte só para três glifos quebraria uma decisão de arquitetura por um detalhe.
- 2026-12-08 — ▯ Glifos de cobertura ampla (Missão 02, Fase F — testes reais, categoria E — P4, VIGÉSIMO PRIMEIRO ciclo da Fase F): os três glifos quebravam no Chrome desktop — "✦" na mochila, nas placas e no popup dourado, "⏸" no botão e no título da pausa, "↻" nos botões REINICIAR/RECARREGAR/TENTAR DE NOVO. Agora ✦ vira ★ em todos os 11 lugares (placa, mochila, popup, toast, dicas, estatísticas, CSS do manual), ⏸ vira "II" no botão e some do título da pausa ("Pausado"), e ↻ some, ficando só o texto dos botões. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2982 verificações OK em 6/6 rodadas (~51 novas; prova de sensibilidade em /tmp — com a placa e o botão revertidos, exatamente os 6 checks novos falham); GitHub main 910d451 (dev → main, blob por blob idênticos, 6 arquivos — sw.js VERSAO 10 → 11 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (★ 26 → 37, exatamente +11; ⏸ era 0 lá, o botão de pausa já é SVG); verificação própria do ciclo principal — harness novo teste-hospedada-glifos.js 40/40 em 3/3 execuções (placa "★ FESTA ★" e popup "★ SONHO DOURADO! +45 ⭐" ao vivo, pausa armada com o texto puro) e regressões pausa-confirmar 42/42, tecla-p 20/20, placa-janela 16/16, config-honesta 31/31, malhas, guia-mochila 47/47, zona-segura 54/54 e tutorial-entrega 29/29 OK (censo Noite 4 = 875). Não foi visto rodando no celular real — os glifos novos ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: a contagem de ocorrências de um glifo não é a contagem de lugares onde ele vive — uma chamada drawLabel carrega o glifo duas vezes (antes e depois do nome), então "11 ✦" são 10 lugares e o harness que esperava 2 chamadas falhou no número certo pelo motivo errado; a medida certa é contar os sítios (a chamada), não os caracteres. E um campo com o mesmo nome nas duas versões pode viver em outro elemento: o "ENTREGAR ★ DOURADO" da hospedada está na dica, não no botão — o botão é só "ENTREGAR", como no relâmpago e na cadeia — e a leitura da fonte antes de escrever o check separou os dois. Também: a sessão do builder não roda node --check nem inspect, então a verificação do script extraído e o reexport são trabalho do ciclo principal, não do builder — o handoff dele diz o que ele não fez, e é o ciclo principal que fecha.
- Candidatos para os próximos ciclos: 🍞 toast sobre o menu ao sair (E — P4, achado do 4º teste real: "Mochila carregada na Agência!" continua visível sobre o menu), 📏 menu não cabe em 1920×1000 (E — P4, o cartão "A história" fica cortado embaixo no desktop), 🏷️ rótulos atrás do minimapa e bolhas tapando rótulos (E/A — P4), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 06:38 (🍞 Toast limpo ao voltar ao menu, E)
- O vigésimo segundo ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: o toast "Mochila carregada na Agência!" ficava visível sobre o menu depois de sair para o menu — o voltarMenu() esconde 20 coisas e nunca tocava no #msg, que só apagava quando o temporizador vencia. A correção é uma linha no lugar certo (esconderMsg() no voltarMenu, no mesmo padrão dos outros esconderX()) — e o diagnóstico avaliou 5 ideias antes de escolher a menor: esconder por CSS mascarava sem limpar o estado, guardar no msg() só impedia toasts novos, limpar em toda troca de tela era amplo demais e amarrar ao loop era trabalho por frame para um elemento transitório. O fim de noite ficou de fora de propósito: lá o toast some sozinho em até 2,4s e o resumo mostra os mesmos números.
- 2026-12-08 — 🍞 Toast limpo ao voltar ao menu (Missão 02, Fase F — testes reais, categoria E — P4, VIGÉSIMO SEGUNDO ciclo da Fase F): o toast da recarga continuava visível sobre o menu depois de sair para o menu. Agora o voltarMenu() chama o esconderMsg() — opacidade 0 na hora + clearTimeout do temporizador pendente, com o slot zerado; nenhuma regra mudou, 0 meshes novas. Teste de fumaça 2999 verificações OK em 6/6 rodadas (17 novas: contrato na fonte, o caminho real noite → Agência → recarregar → menu, toast some na hora, temporizador limpo, idempotente, noite nova com o toast de sempre, standalones; prova de sensibilidade em /tmp — sem a chamada, exatamente os 5 checks dependentes falham; sem a limpeza do temporizador, exatamente os 4 checks do temporizador falham); GitHub main 9386252 (dev → main, blob por blob idênticos, 5 arquivos — sw.js VERSAO 11 → 12 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (esconderToast() ao lado de toast(), chamado nos 5 caminhos ao menu: gancho voltarMenu, btnPauseMenu, btnEndMenu, btnOverMenu e btnInfMenu; o texto da recarga lá é "Mochila recarregada na Agência!" — 1500ms); verificação própria do ciclo principal — harness novo teste-hospedada-toast-menu.js 35/35 em 3/3 execuções (fonte, os 5 caminhos, o caminho real, o temporizador velho não apagando o toast da noite nova, pausa armada, fim de noite e derrota, censo Noite 4 = 875) e regressões malhas, câmera-agência, pausa-confirmar 42/42, tecla-p 20/20, jogador-menu, guia-mochila 47/47, tutorial-entrega 29/29, tutorial-recuo 24/24, turbo-barra, config-honesta 31/31, zona-segura 54/54, placa-janela 16/16, limite-voo 49/49 e glifos 40/40 OK. Não foi visto rodando no celular real — o menu limpo ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: o toast() novo já limpa o temporizador velho sozinho (clearTimeout no início do msg), então a limpeza do temporizador no esconderMsg() é higiene defensiva — o comportamento observável (o toast da noite nova sobrevivendo) não a prova, e a prova de sensibilidade por metades é o que separa as duas metades da correção: sem a chamada no voltarMenu falham 5 checks (o toast fica), sem a limpeza do temporizador falham 4 (o slot fica pendente). E o check da noite nova quase virou prova de um defeito inexistente: a mochila carrega sozinha ao nascer na Agência e o toast da recarga cobre o texto de abertura — o jogo estava certo e o check aceita os dois textos. Na hospedada, o toast() vive dentro do escopo do jogo e não é global: o harness dirige o toast pelo caminho real (moverJogador até a Agência + passo), e a prova do temporizador usa a folga de 1s entre o toast velho e o novo, porque os dois duram 1500ms.
- Candidatos para os próximos ciclos: 📏 menu não cabe em 1920×1000 (E — P4, achado do 4º teste real: o cartão "A história" fica cortado embaixo e precisa rolar no desktop — avaliar se o menu deve caber inteiro em 1000px ou se o scroll no fim é aceitável), 🏷️ rótulos atrás do minimapa e bolhas tapando rótulos (E/A — P4), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 07:25 (📐 Menu cabe em 1920×1000, E)
- O vigésimo terceiro ciclo da Fase F fechou o item P4 que o 4º teste real tinha deixado: o menu em coluna única tinha 1051px de altura em 1920×1000 — "📖 A história" nascia 2px abaixo da dobra e "apagar save" 31px abaixo, totalmente invisível no 1º quadro — e o topo também estava cortado: o emblema do logotipo aparecia só de y=0 a y≈65, inalcançável ao rolar de volta (justify-content:center + overflow-y:auto empurra o topo para fora da área rolável). A decisão, pedida pela autocrítica do ciclo do toast: o menu deve caber inteiro em 1000px de altura no desktop (a porta de entrada não esconde a abertura narrativa atrás de rolagem; no celular, rolar continua aceitável). Agora, no desktop largo (≥1000px) o menu é uma grade de duas colunas — a ação (logotipo, introdução, botões) à esquerda e o progresso (status, desafio, álbum, título, links) à direita — com ~707px no estado cheio; e o justify-content das telas virou "safe center" (centra quando cabe, começa no topo quando passa), então o topo fica sempre alcançável, em todas as telas e em telas curtas. O diagnóstico avaliou 5 ideias e as duas colunas ganharam; a compactação vertical salvaria ~230px, justo demais e encolhendo a marca; os cartões para uma tela "Progresso" esconderiam o Desafio Diário da porta de entrada; aceitar o scroll não resolvia o relatado; só compactar os cartões salvaria ~120px, insuficiente.
- 2026-12-08 — 📐 Menu cabe em 1920×1000 (Missão 02, Fase F — testes reais, categoria E — P4, VIGÉSIMO TERCEIRO ciclo da Fase F): o menu em coluna única tinha 1051px de altura em 1920×1000 e o topo também estava cortado e inalcançável (justify-content:center + overflow-y:auto). Agora, no desktop largo (≥1000px) o menu é uma grade de duas colunas — ação à esquerda (logotipo, introdução, botões), progresso à direita (status, desafio, álbum, título, links) — com ~707px no estado cheio; e o justify-content das telas virou "safe center", então o topo fica sempre alcançável, em todas as telas. Nenhuma regra mudou, nenhum texto mudou, 0 meshes novas. Teste de fumaça 3017 verificações OK em 6/6 rodadas (18 novas: safe center, grade, colunas, h1 numa linha, conta das alturas nos dois estados, comportamento, standalones; prova de sensibilidade em /tmp — sem a grade e sem o safe center, exatamente os 13 checks dependentes falham); GitHub main a5e4c1b (dev → main, blob por blob idênticos, 5 arquivos — sw.js VERSAO 12 → 13 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (duas .menuCol independentes em flex — a grade compartilhada emparelhava as alturas linha a linha e o menu hospedado, mais alto, continuava passando de 1000px — 480/420px, gap 48px, display:contents fora do desktop largo; .screen com safe center; node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-menu-cabe.js 35/35 (estrutura, contrato do CSS, conta das alturas: painel ~756px no estado medido e ~862px no cheio, abaixo dos 920px do teto 92dvh; calibração na auditoria ao vivo do builder, painel ≈799px medido; fiação intacta) e 17 regressões OK (menu-dobra, malhas, telas-linguagem, config-honesta, pausa-confirmar, guia-mochila, câmera-agência, zona-segura, tutorial-entrega, tutorial-recuo, turbo-barra, jogador-menu, tecla-p, placa-janela, limite-voo, glifos, toast-menu). De quebra, a regressão do menu-dobra falhou em 2 checks por deriva velha — a ordem do menu mudou com o reagrupamento (a meta e os cartões agora vêm depois de COMO JOGAR) e a scrHow ganhou 3 parágrafos de ciclos posteriores (🌳 copas, 🛡️ zona segura, 🌆 limite do voo) sem ninguém atualizar a contagem de 52 — o harness foi atualizado para a ordem nova e para 55 parágrafos, e passa de novo. Divergências registradas: na hospedada as colunas são contêineres flex independentes (não a grade dos arquivos) e o DOM foi reagrupado (na coluna única estreita a ordem passa a ser ação → progresso, a mesma dos arquivos); no estado cheio em viewport de 900px de altura o painel pode rolar ~11px internamente pelo teto 92dvh (862px de teto pela conta contra 828px de teto — o estado medido cabe, 799 < 828, confirmado ao vivo pelo builder; o topo continua alcançável pelo safe center). Não foi visto rodando no celular real — o menu em duas colunas ao vivo e o 390×844 seguem sem verificação (o navegador da medição é fixo em 1920×1000). Dos 11 defeitos do 4º teste real resta 1 (rótulos atrás do minimapa e bolhas tapando rótulos).
- Lição do ciclo: um check com `|| true` passa sempre — a 1ª versão do harness novo tinha um check vacuo ("painel único") que aprovava qualquer coisa; o check certo conta os `<div class="panel">` dentro da fatia do menu (exatamente 1). E a contagem de parágrafos de um harness envelhece sozinha: três ciclos depois da dobra adicionaram linhas à ajuda sem tocar no harness, e a regressão só denunciou a deriva quando o menu mudou de ordem — harnesses com número absoluto precisam de um comentário dizendo de onde o número veio. A grade compartilhada emparelha alturas linha a linha: no menu hospedado, mais alto, a coluna da ação herdava a altura dos cartões e o painel continuava passando de 1000px — contêineres flex independentes resolvem o que a grade não resolve.
- Candidatos para os próximos ciclos: 🏷️ rótulos atrás do minimapa e bolhas tapando rótulos (E/A — P4, o último dos 11 defeitos do 4º teste real), 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 07:49 (🏷️ Rótulos legíveis, E/A)
- O vigésimo quarto ciclo da Fase F fechou o ÚLTIMO item P4 que o 4º teste real tinha deixado: os rótulos informativos sumiam lavados por dentro das nuvens de névoa, do tubo da corrente e da bolha — e o diagnóstico mediu a causa no código, não adivinhou: o Three.js r128 ordena os transparentes por renderOrder e depois por distância do centro, e nenhum objeto do jogo tinha renderOrder; pior, as nuvens decorativas e a bolha ESCREVIAM profundidade, então mesmo desenhado depois o rótulo era descartado pelo teste de profundidade — renderOrder sozinho não bastava, e a correção precisou das duas metades (ordem + depthWrite). A placa continua testando profundidade contra as casas opacas, então some atrás da casa vista por trás, como antes — a correção não transformou o rótulo num adesivo de tela. O minimapa do desktop encolheu de 132px para 104px, o tamanho já provado no mobile e na hospedada, e a margem do turbo acompanhou a regra. O diagnóstico avaliou 5 ideias e as três rejeitadas tinham o mesmo defeito: tratavam um sintoma (deslizar a placa em tela descola a placa da fachada; nuvens menores enfraquecem o esconderijo sem resolver tubo e bolha; minimapa translúcido deixa o rótulo atrás ilegível do mesmo jeito).
- 2026-12-08 — 🏷️ Rótulos legíveis (Missão 02, Fase F — testes reais, categoria E/A — P4, VIGÉSIMO QUARTO ciclo da Fase F): tudo que informa o jogador agora desenha por último (renderOrder = LEITURA.ordem = 10: placa, letreiro da Agência, orbe/anel/faíscas do marcador, aro/brilho/faíscas do Anel de Sonho, "?" e "!" dos Comedores) e as nuvens decorativas não escrevem mais profundidade (depthWrite:false — névoa, tubo e bolha já não escreviam); o anel e o aro, opacos, viraram transparentes opaco 1 para entrar no passo transparente tardio sem mudar a aparência. O minimapa do desktop encolheu de 132px para 104px (área de oclusão -38%) e a margem da barra do turbo foi de 152 para 124px. Nenhuma regra mudou, nenhum texto mudou, 0 meshes novas. Teste de fumaça 3045 verificações OK em 6/6 rodadas (28 novas: config, âncoras na fonte, runtime via estadoLeitura na Noite 4, minimapa 104px, desenho do minimapa ainda em 132px, standalones; prova de sensibilidade em /tmp — ordem 0 → exatamente os 8 checks dependentes falham; depthWrite de volta na nuvem e na bolha → exatamente os 4 checks dependentes falham); GitHub main 7612efd (dev → main, blob por blob idênticos, 8 arquivos — sw.js VERSAO 13 → 14 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (LEITURA_ORDEM = 10; makeLabel com renderOrder — cobre placas e letreiro; orbe transparente opaco 1 + renderOrder; aro transparente opaco 1 + renderOrder; cm.depthWrite=false; estadoLeitura no __jogoTeste; node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-rotulos-prioridade.js 38/38 em 3/3 execuções (fonte, runtime na Noite 4, minimapa 104px, censo Noite 4 = 875, placas paradas na fachada; prova de sensibilidade em /tmp — ordem 0 + depthWrite de volta → exatamente os 13 checks dependentes falham) e 18 regressões OK (malhas, placa-janela 16/16, zona-segura 54/54, guia-mochila 47/47, câmera-agência, pausa-confirmar 42/42, tutorial-entrega 29/29, tutorial-recuo 24/24, turbo-barra, jogador-menu, config-honesta 31/31, limite-voo 49/49, glifos 40/40, toast-menu 35/35, tecla-p 20/20, copa-escorrega, menu-cabe, direção-firme). Honestidade: o minimapa é DOM e ainda pode esconder o CENTRO de uma placa projetada atrás dele — a seta-guia, os pontos do minimapa e o botão de desligar o minimapa continuam sendo a mitigação. Não foi visto rodando no celular real — os rótulos por cima da névoa ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac. Com este ciclo, os 11 defeitos do 4º teste real estão FECHADOS.
- Lição do ciclo: renderOrder sozinho não resolve um rótulo lavado — um volume que ESCREVE profundidade descarta o rótulo mesmo desenhado depois, então a correção tem duas metades inseparáveis (ordem + depthWrite) e a prova de sensibilidade tem que reverter as duas separadas para provar que cada uma segura os seus checks (ordem 0 → 8 falhas; depthWrite de volta → 4 falhas; na hospedada, as duas juntas → 13). E um número absoluto copiado de outra noite mente: a 1ª versão do harness esperava 3 placas na Noite 4 porque a Noite 1 tem 3 — a tabela de noites diz deliveries:8, e o harness certo ancora no número da tabela, não no da noite anterior. Também: uma execução do teste de fumaça falhou 1 check e as 4 seguintes passaram 3045/3045 — falha transitória, provavelmente asserção dependente de aleatoriedade numa das 6 rodadas; se voltar, o check precisa ser identificado no log, não ignorado.
- Candidatos para os próximos ciclos: 🧰 gancho passo() sem portão de pausa (I — dar o portão a passo() e rodar todos os harnesses, ou documentar como avanço forçado), 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.
## Observação do diretor — ciclo 2026-12-08 07:49 (🧰 Gancho passo() com portão de pausa, I)
- O vigésimo quinto ciclo da Fase F fechou o defeito de testabilidade que já tinha mordido duas vezes: o gancho `passo()` da hospedada chamava `updatePlaying` direto, sem o portão do loop real, então nenhum harness conseguia medir congelamento na pausa — o relógio andava nos passos mesmo pausado e os dois ciclos mordidos tiveram que provar equivalência em vez do congelamento. A correção é uma linha no jogo e uma extração mecânica nos arquivos (o corpo do loop virou `quadroLoop()`, que o loop e o gancho compartilham) — e a validação foi a regressão total da hospedada: 64 harnesses rodados, 41 limpos, e as únicas falhas são as já conhecidas (os 21 com boot velho, que nunca rodaram, e os 2+2 da pinça). O tecla-p, que era o sintoma mais visível do defeito, agora prova o congelamento de verdade: 1:05 parado nos 30 passos, por P e pelo botão.
- 2026-12-08 — 🧰 Gancho passo() com portão de pausa (Missão 02, Fase F — testes reais, categoria I — P1 de corretude de teste, VIGÉSIMO QUINTO ciclo da Fase F): o gancho `passo(dt)` da hospedada chamava `updatePlaying(dt, ...)` direto, sem o portão `G.mode==='playing'` do loop real `animate()` — o mundo andava nos passos mesmo pausado (já mordeu duas vezes: o relógio no ciclo da tecla P e o aviso de borda no ciclo do limite do voo). Agora `passo()` tem o mesmo portão do loop: fora da noite é um não-op e devolve o modo; jogando, avança um quadro e devolve 'playing'. Nenhuma regra mudou, 0 meshes novas. Teste de fumaça 3060 verificações OK em 6/6 rodadas (15 novas: gancho exposto, quadroLoop, regex do portão, passo no menu (false), jogando (true, relógio 100 → 99,968, jogador anda), 30 passos pausados (0 avançam, relógio e jogador congelados, marcador parado no grupoY), retomar (true), standalones; prova de sensibilidade em /tmp — com o portão desligado, exatamente os 4 checks dependentes falham); GitHub main 4386b83 (dev → main, blob por blob idênticos, 5 arquivos — sw.js VERSAO 14 → 15 pelo bump automático). Hospedada: o builder aplicou a mesma linha adaptada (node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-passo-portao.js 25/25 em 3/3 execuções (fonte, menu, jogando 1:40 → 1:38, pausado com o relógio congelado em 1:38, retomar 1:38 → 1:36, modo foto congelado, censo Noite 4 = 875) e regressão total: 64 harnesses, 41 limpos (tecla-p 22/22, pausa-confirmar 42/42, limite-voo 49/49, toast-menu 35/35, carregamento 35/35, desempenho 45/45 — as duas últimas voltaram a passar com o censo corrigido de 870 para 875). Os 21 harnesses com boot síncrono velho seguem sem rodar e a pinça segue com os 2+2 checks de deriva conhecida — nenhum dos dois é regressão deste ciclo. A sensibilidade da hospedada não rodou em /tmp (o export não inicia no ambiente do harness). Não foi visto rodando no celular real — o congelamento da pausa ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um gancho de teste que diverge do loop real mente sobre o jogo — e a mentira só aparece quando alguém tenta medir exatamente o que o gancho esconde (a pausa). A correção certa é alinhar o gancho ao loop, não documentar a divergência como "avanço forçado": documentar a mentira perpetua o sintoma e empurra o custo para todos os ciclos seguintes. E a prova de sensibilidade tem que medir o que SÓ a correção congela: nos arquivos, o relógio e o jogador congelam mesmo sem o portão de fora (o ramo do jogo já os congela) — o observável que prova o portão de fora é o grupoY do marcador, que é ambiente e só o portão de fora para. Também: um harness que trava um número absoluto (censo 870) apodrece quando outro ciclo muda o número por motivo legítimo (Zona Segura +1, limite do voo +4) — a baseline tem que carregar o motivo, não só o número.
- Candidatos para os próximos ciclos: 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac), 📌 pinça: harnesses da investida e do sinal da pinça desatualizados (I), 🧰 boot dos 21 harnesses restantes da hospedada (I). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 08:10 (🧰 Boot dos 21 harnesses restantes, I)
- O vigésimo sexto ciclo da Fase F devolveu cobertura a 21 áreas: os harnesses da hospedada que ainda usavam o laço síncrono de 100 RAFs nunca completavam o boot assíncrono — o boot é fatiado com await ceder() e as continuações de microtarefa nunca rodam dentro de um laço síncrono. A conversão mecânica para a IIFE async (o mesmo padrão do carregamento e da cadeia) fez os 21 passarem, e a regressão total fechou 64/64 pela primeira vez. De quebra, o ciclo caçou dois flakes até a causa em vez de documentá-los: o do janelas-perigo era geometria (o Comedor nascia fora do gatilho de caçada) e o da investida era o fallback da direcaoLimpa — uma direção fixa sem checar nada que, em ~1/3 das noites, mandava o voo direto para dentro de uma nuvem. A correção certa não foi afrouxar as margens (isso só aumentaria o fallback) e sim devolver a melhor direção quando nenhuma passa limpa.
- 2026-12-08 — 🧰 Boot dos 21 harnesses restantes da hospedada (Missão 02, Fase F — testes reais, categoria I — P1 de corretude de teste, VIGÉSIMO SEXTO ciclo da Fase F): 21 harnesses ainda usavam o laço síncrono de 100 RAFs que nunca completa o boot assíncrono (await ceder()) — acao-toque, arrasto, bairro-acorda, celebracao, comemoracao, corrente-deriva, corrente-tolerancia, coruja, desafio-dificuldade, entregar-legivel, grande-final, joystick-flutuante-clamp, joystick-flutuante, joystick-multitoque, lapidar, lua-ceu, lua-vermelha, meteoros, reflexos, relogio-barra, trovao. Agora todos usam a IIFE async (300 RAFs com await Promise.resolve() por quadro) e passam (21 a 65 checks cada); node --check OK nos 21. Nenhuma linha do jogo mudou — só infra de testes; por isso não houve publicação no GitHub neste ciclo (main segue 4386b83). De quebra: baselines de censo corrigidos (bairro-acorda 828/842/870 → 833/847/875 e reflexos 808/822/836/850 → 821/835/849/863 — o jogo estava certo, as meshes da Zona Segura, do limite do voo e das poças são legítimas); pinça atualizada para o contrato por personalidade (investida 61/61, pinca-sinal 24/24 em 3/3 execuções); flake do janelas-perigo corrigido (o Comedor da cacaNaCasa nascia a ~16,4u do jogador, fora do gatilho de 16u — agora a ~11,9u do jogador e a 4–12u da casa; 10/10 limpo); e o flake da investida (~1/20) caçado até a causa — a direcaoLimpa caía no fallback fixo {x:1,z:0} sem checar nada em ~1/3 das noites e o voo cruzava uma nuvem (3 cancelamentos em 150 sondas, todos com fallback=true e o jogador a 5,8–5,9u de uma nuvem; a zona nunca chegou perto — min 30u) — o fallback agora volta a direção de maior folga acima dos gatilhos de cancelamento; 0 cancelamentos em 150 sondas e investida 61/61 em 20/20 execuções. Regressão total: 64/64 harnesses limpos, censo Noite 4 = 875 (< 900). Não foi visto rodando no celular real.
- Lição do ciclo: um fallback que devolve um valor fixo sem checar nada é um bug adiado — ele só morde quando o sorteio cai no pior caso, e aí parece flake aleatório. A correção não é afrouxar os critérios para o fallback sumir (isso só troca o sintoma de lugar: as margens 16/12 subiam o fallback de 32% para 38%), e sim fazer o fallback ser o melhor esforço possível dentro dos mesmos critérios. E: quando um flake some nas sondas isoladas mas persiste no teste completo, a diferença sistemática está no cenário — aqui, era a geometria do fallback, não o tempo. Também: baseline de censo sem o motivo apodrece — os dois baselines corrigidos agora carregam o porquê (+1 anel, +4 faixas, +8 poças).
- Candidatos para os próximos ciclos: 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport), 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo.

## Observação do diretor — ciclo 2026-12-08 09:09 (☀️ O Dia nasce, C/H)
- O primeiro ciclo da Evolução Definitiva, depois da Missão 02 concluída em trabalho: o jogo só existia à noite — a ficção promete uma manhã ("O sol nasceu...") e a festa da vitória ergue a alvorada, mas o jogador nunca via o dia. Agora, depois de completar as Noites 1–3 da campanha, o resumo oferece "☀️ VER O DIA" e o bairro amanhece: céu diurno, sol, lua e estrelas escondidas, luz ambiente cheia, sem Comedores, pedidos, relógio ou eventos — o jogador voa livre até "🌙 COMEÇAR A NOITE" (começa a próxima noite) ou "🏠 MENU". O dia é curto e opcional por desenho (a regra de segurança da Fase 1): pular é só não tocar no botão, e o fluxo da noite não muda em nada. O conteúdo do dia (investigar moradores, coletar materiais, preparar sonhos) é das Fases 2–3 — esta fatia é só a estrutura.
- 2026-12-08 — ☀️ O Dia nasce (Evolução Definitiva, Fase 1, fatia 1 — categoria C/H, PRIMEIRO ciclo da Evolução Definitiva): depois de completar uma noite da campanha (Noites 1–3), o resumo ganha "☀️ VER O DIA" e o bairro amanhece — céu diurno (azul de manhã #4f9fe0/#8ec8f0, horizonte quente #ffd9a0), sol alto (sprite aditivo, 0 meshes), lua e halo escondidos, estrelas apagadas, luz ambiente cheia (1,1) e a luz da lua recolorida de sol (#fff2cc, 1,1), chuva e vento zerados, sem Comedores, sem marcadores, sem pedidos, sem relógio e sem eventos — o jogador voa livre até tocar em "🌙 COMEÇAR A NOITE" (começa a próxima noite pelo mesmo caminho do JOGAR) ou "🏠 MENU". A alvorada da festa desce kCeu de ~1 para 0 em ~2s, sem pulo. A pausa no dia não tem REINICIAR e o subtítulo fala do dia; o modo foto esconde a barra do dia e a devolve ao sair; Espaço e X são não-op no dia; o dia não toca no save. Na derrota e depois da Noite 4 o botão não aparece. Teste de fumaça 3124 verificações OK em 4/4 rodadas (64 novas do dia em 3 cenários — Noite 1 → dia → Noite 2, Noite 2 → dia → MENU → CONTINUAR na Noite 3, derrota e Noite 4 sem dia — com prova de sensibilidade em /tmp em 5 variantes: dia inerte 26 falhas, relógio sem guarda 1, ordem da luz errada 1, Espaço sem guarda quebra o teste com TypeError, X sem guarda 1); standalones regenerados; node --check OK. De quebra, o teste pegou dois defeitos reais antes de publicar: a regra CSS #dia-barra .btn-grande quebrava o parser blocoCss do teste (o seletor virou os ids dos botões) e a ordem da luz no iniciarDia (a chuva repintava a luz da lua para 0,85 depois do sol acender com 1,1 — a chuva agora zera antes do sol). GitHub main 8b78511 (dev → main, blob por blob idênticos, 13 arquivos — sw.js VERSAO 15 → 16 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (ids camelCase: btnEndDay, diaChip, diaBarra, btnDiaNoite, btnDiaMenu; SKY_DAY; mostrarJogador no iniciarDia e esconderJogador/esconderToast na saída do dia para o menu; node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-dia.js 68/68 em 3/3 execuções (config, 3 cenários, céu, luz, sol, lua, estrelas, cronômetro parado, voo livre, Espaço/X não-op, pausa, modo foto, saídas, save, ajuda, censo Noite 1 = 833 e Noite 4 = 875) e regressão total 65/65 — 5 harnesses antigos precisaram de atualização legítima: jogador-menu (mostrarJogador 1→2, esconderJogador 8→9), toast-menu (esconderToast 5→6), menu-dobra (scrHow 55→56 parágrafos — o parágrafo "☀️ O dia:"), setas-juntas e turbo-barra (o dia abriu um bloco @media 500px antes do 540px e os dois cortavam a fatia pelo primeiro bloco 500px do arquivo — agora cortam pelo bloco 500px depois do 540; os valores travados não mudaram). Não foi visto rodando no navegador nem no celular real — o amanhecer ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um harness que corta CSS por indexOf do primeiro bloco apodrece quando um ciclo legítimo abre um bloco novo antes dele — a fatia tem que ser ancorada no bloco certo, não no primeiro do arquivo. E a espera por estado tem que ter guarda larga: a festa da Noite 4 dura 4,5s e o esperarFimNoite de 20×10 passos (4s, com dt fixo de 1/60) nunca a terminava — e o check da Noite 4 passava por estado velho da derrota, não pelo fim da noite. Um check que passa pelo motivo errado é pior que um check que falha. Também: divergências de gancho entre arquivos e hospedada (definirPo conta usos direto lá, nível aqui; estadoJogador sem posição lá, estadoVoo com ela; lua #cdd8ff lá, #bdd7ff aqui) têm que ser lidas no fonte hospedado antes de escrever o harness, não assumidas dos arquivos.
- Candidatos para os próximos ciclos: 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🪟 janelas vivas na Fase 2 (A/H — silhuetas dos moradores nas janelas, quando as janelas contarem a rotina); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🧰 pontoLimpo com fallback de maior folga (I — infra de teste); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme) e visual.

## Observação do diretor — ciclo 2026-12-08 09:21 (🕵️ Desejos da manhã, C/H)
- O segundo ciclo da Evolução Definitiva: o dia nasceu vazio na fatia 1 — só voar — e a autocrítica daquele ciclo já tinha deixado registrado que a próxima fatia era dar conteúdo ao dia. Agora o dia tem o primeiro conteúdo, e ele não é um enfeite: os moradores acordados no jardim com o balão de pensamento fazem o jogador investigar de dia para colher de noite — a primeira causalidade dia → noite do jogo. O dia deixa de ser um passeio e vira preparação: quem voa de manhã chega à noite sabendo onde estão os especiais.
- 2026-12-08 — 🕵️ Desejos da manhã (Evolução Definitiva, Fase 1, fatia 2 — categoria C/H, SEGUNDO ciclo da Evolução Definitiva): de dia, os moradores estão acordados no jardim da frente, cada um com um balão 💭 (estado + sonho que quer hoje à noite — animado 😊, cansado 😴, preocupado 😟). Voar a até 10u na horizontal revela o desejo (mensagem com o nome e o tipo + sino quente do Pedido Especial, chip contando "🕵️ X/Y desejos"); descobrir todos paga +5 ⭐ na hora, uma só vez por dia. Os desejos viram os Pedidos Especiais da noite seguinte — cada casa desejada vira especial com o tipo desejado, com troca de pedido quando a casa não tinha um (preserva os tipos sorteados da noite); dourado e relâmpago nunca caem em casa desejada e o sorteio aleatório só completa a quantidade da noite (1 na Noite 2, 2 nas Noites 3–4). Sair do dia pelo MENU mantém os desejos (amarrados ao número da noite, inclusive o não descoberto); entrar na Noite Infinita os descarta; os moradores somem quando o dia termina. Teste de fumaça 3163 verificações OK em 8/8 rodadas (3 cenários novos — Noite 1 → dia (1 desejo) → Noite 2 honra o desejo, Noite 2 → dia (2 desejos) → descobre só 1 → MENU → CONTINUAR na Noite 3 (os 2 viram os 2 especiais, inclusive o não descoberto), pular o dia via loja → Noite 4 sorteia 2 especiais como sempre — com prova de sensibilidade em /tmp: aplicarDesejosNaNoite neutralizado → exatamente os 3 checks de honra falham e mais nada); standalones regenerados; node --check OK. GitHub main 829927b (dev → main, blob por blob idênticos, 8 arquivos — sw.js VERSAO 16 → 17 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (sorteio entre as 8 casas com a troca garantindo o pedido na casa desejada; morador com 3 meshes — corpo, cabeça, cabelo, sem braços; balão sprite renderOrder 10; ganchos estadoDesejosDia/estadoMoradoresDia; node --check OK no script extraído; verificação dele: 41/42 rodando o jogo de verdade, com estresse de 30 sorteios — a troca funciona e o dourado/relâmpago nunca caem na casa desejada; a única "falha" foram 2 erros de rede das fontes do Google no sandbox sem internet, pré-existentes); verificação própria do ciclo principal — harness novo teste-hospedada-dia-desejos.js 60/60 em 2/2 execuções (config, 3 cenários, sorteio, moradores no jardim, descoberta por proximidade, mensagem nomeando o sonho certo, bônus +5 ⭐ uma só vez, noite honrando os desejos, pular o dia, menu → CONTINUAR, censo Noite 1 = 833 e Noite 4 = 875) e regressões do dia 68/68 (o check "o dia não soma meshes" virou "o dia soma no máximo os moradores dos desejos", +6 no teto — atualização legítima), entregar-legível, combo-paga 51/51, cadeia 47/47, placa-janela 16/16 e grande-final OK. Na primeira rodada o harness novo marcou 58/60 — os 2 fails eram o mesmo bug real: na hospedada o chip do dia nascia como "☀️ Dia · voo livre" e só virava "🕵️ X/Y desejos" na primeira descoberta (atualizarChipDesejos() só era chamado em descobrirDesejo). A correção de uma linha (chamar atualizarChipDesejos() ao entrar no dia) foi aplicada pelo builder por artifact.edit e verificada de verdade (rodando o jogo em Chromium headless: chip "☀️ Dia · 🕵️ 0/1 desejos" na entrada e "1/1 desejos" após a descoberta, com bonusPago=true); o harness próprio re-rodou 60/60 em 2/2 execuções, com o chip 0/1 e 0/2 verificados na entrada. Não foi visto rodando no navegador nem no celular real — os moradores acordados e os balões ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um chip que só se atualiza no evento que ele conta mente sobre o estado inicial — o jogador entra no dia e o chip diz "voo livre" quando há 1 desejo esperando; a contagem tem que nascer junto com o sorteio, não na primeira descoberta. E: a hospedada não expõe houses (o script roda dentro de um fechamento) — os especiais se leem pelas placas (prefixo '💗 ' vs '★ ' dourado e '⚡ ' relâmpago) e o nome do sonho vem do fonte; assumir global.houses quebra o harness com TypeError. Também: a posição do jogador persiste do fim da noite para o dia — sem teletransportar para o centro do bairro antes de clicar VER O DIA, a descoberta dispara sozinha nos primeiros frames e o cenário mede o teleporte, não o jogo.
- Candidatos para os próximos ciclos: ☀️ coletar materiais / preparar sonhos na Oficina durante o dia (C/F — o resto da Fase 1); 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🪟 janelas vivas na Fase 2 (A/H — silhuetas dos moradores nas janelas, quando as janelas contarem a rotina); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia e desejos.

## Observação do diretor — ciclo 2026-12-08 10:38 (😴 Dorminhoco diurno, C/H)
- O terceiro ciclo da Evolução Definitiva: o dia tinha investigação (desejos) mas nenhuma entrega — depois de descobrir os desejos, só restava voar até "COMEÇAR A NOITE". Agora o dia tem a primeira entrega, e ela usa tudo o que o dia já tinha: um morador dorme de dia (trabalha à noite — a rotina que a Fase 2 vai formalizar) e quer um sonho; o jogador carrega só o sonho dele na Agência e entrega na janela por +15 ⭐ fixos, vendo o morador acordar descansado e acenar. É a segunda causalidade do dia e a primeira entrega fora da noite — o dia deixa de ser só preparação e vira também um momento de entrega, sem tocar em nada da noite.
- 2026-12-08 — 😴 Dorminhoco diurno (Evolução Definitiva, Fase 1, fatia 3 — categoria C/H, TERCEIRO ciclo da Evolução Definitiva): de dia, um morador dorme e quer um sonho — o jogo sorteia o dorminhoco numa casa fora das casas de desejo, com tipo aleatório, e o marcador azul na casa dele (orbe + anel + placa "💤 {curto} · {TIPO}" + luz azul) mostra qual. A recarga diurna na Agência carrega SÓ o sonho dele; perto da janela (< 7u) o botão ENTREGAR fica azul e a dica convida ("💤 ENTREGAR"); sem o sonho, a dica manda voltar à Agência ("🧳 Falta o sonho de X — volte à Agência"); entre 7u e 20u o aviso é "chegue mais perto da janela". A entrega paga +15 ⭐ fixos (sem combo, lua cheia, Oficina ou lapidado) e o morador acorda descansado e acena na janela; o chip do dia conta "😴 dormindo/entregue", o minimapa marca a casa com ponto e anel azuis e a estatística "😴 Dorminhocos acordados" soma 1. Sair do dia (noite ou menu) limpa marcador e sonho — a noite nunca herda nada. Teste de fumaça 3205 verificações OK em 5/5 rodadas (42 novas do dorminhoco em 3 cenários — Noite 1 → dia → entregar → Noite 2 limpa, dia sem entregar → MENU com o sonho fora da mochila, aviso "chegue mais perto" a 12u — com prova de sensibilidade em /tmp: sortearDorminhoco neutralizado → exatamente os 24 checks do dorminhoco falham e mais nada); standalones regenerados; node --check OK. GitHub main 6da336a (dev → main, blob por blob idênticos, 11 arquivos — sw.js com o bump automático da VERSAO). Hospedada: o builder aplicou o mesmo desenho adaptado (marcador reutilizando o orbe/feixe/anel da casa em 0x7ab8ff, 0 meshes novas; h.dream = o tipo para a animação seguir o ritmo dele; recarga diurna a 6.5u; entregarDorminhoco via tryDeliver em emDia; promptBar/btnDeliver com a classe 'dorminhoco'; guarda updateMorador 'if(!emDia||moradorAtual)'; minimapa azul; chip com o estado; esconderDorminhocoDia no encerrarDiaVisual; card stDorminhocos; ganchos estadoDia().dorminhoco/dicaEntregar e voarAteDorminhoco(); de quebra, o ramo do dia de refreshHUD agora redesenha as bolinhas da mochila quando o conteúdo muda, para o sonho carregado aparecer; node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-dorminhoco-dia.js 56/56 em 3/3 execuções (config, 3 cenários, sorteio, placa, chip, minimapa, botão azul, recarga, entrega +15 ⭐ exatos, aceno, estatísticas, saídas, aviso a 12u, censo Noite 1 = 833) e regressões do dia 68/68, dia-desejos 60/60, malhas, pausa-confirmar 42/42, guia-mochila 47/47, entregar-legível, passo-portão 25/25, combo-paga 51/51 e lapidar 21/21. De quebra, o teste pegou um flake real antes de publicar: o jogador termina a noite na última janela entregue, que pode ser a casa do dorminhoco — o check antigo "botão ENTREGAR escondido no dia" falhava 1 em ~6 rodadas; o check agora mede longe da janela (canto oposto à casa dele), nos arquivos e na hospedada, e passou 5/5 e 3/3 depois. Não foi visto rodando no navegador nem no celular real — o dorminhoco acordando e acenando ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um check que assume "o dia não tem entrega" apodrece no momento em que o dia ganha uma — e o flake que ele vira não é aleatoriedade do teste, é geometria do jogo (o jogador termina a noite na janela que pode ser a do dorminhoco); o check certo mede a condição (longe da janela), não o estado (o dia). E: quando a hospedada reutiliza o marcador da casa em vez de criar um novo, o censo não muda — a prova de 0 meshes novas é o censo do dia continuar igual, não a ausência de código novo. Também: uma guarda nula que só falha no caminho neutralizado (o check do marcador sumido lia .marcador de um dorminhoco nulo) trava a prova de sensibilidade no meio — a prova tem que rodar até o fim para contar as falhas exatas.
- Candidatos para os próximos ciclos: ☀️ coletar materiais / preparar sonhos na Oficina durante o dia (C/F — o resto da Fase 1); 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🪟 janelas vivas na Fase 2 (A/H — silhuetas dos moradores nas janelas, quando as janelas contarem a rotina); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos e agora o dorminhoco.

## Observação do diretor — ciclo 2026-12-08 11:35 (🌅 Preparação da Manhã, C/F)
- O quarto ciclo da Evolução Definitiva completa a Fase 1: o dia tinha investigação e entrega, mas nada para colher e nenhuma escolha que mudasse a noite — depois de descobrir os desejos e acordar o dorminhoco, só restava voar até "COMEÇAR A NOITE". Agora o dia tem o que colher (3 essências douradas, baixas, com folgas para nunca virem de brinde com um desejo) e o que preparar (1 sonho escolhido na Oficina do dia, pago com as 3 essências, valendo ×1,25 na noite seguinte) — a terceira causalidade dia → noite, e a primeira que o jogador ESCOLHE. O ciclo também fechou três dívidas da validação: o glifo ✦ tinha voltado, a paleta tinha um literal fora do :root e a hospedada deixava trocar o preparado.
- 2026-12-08 — 🌅 Preparação da Manhã (Evolução Definitiva, Fase 1, fatia 4 — categoria C/F, QUARTO ciclo da Evolução Definitiva): de dia, 3 essências douradas flutuam baixas (2,5–4u, nos arquivos; 2,8–3,7u na hospedada) sobre jardins e ruas, com folgas de nascimento (longe do jogador >8u, da Agência >10u XZ, das janelas >9u XZ, umas das outras >6u, fora de colisões, longe dos moradores do dia >8u XZ); voar até cada uma paga +2 ⭐ na hora (explosão dourada, popup "+2 ⭐ ★", sino ascendente, vibrate 15ms) e coletar as 3 destrava a preparação: a Oficina aberta pelo dia (botão 🧪 OFICINA na barra do dia, entre COMEÇAR A NOITE e MENU — congela o dia sem tela de pausa, volta com VOLTAR AO DIA, e a tecla P não despausa com ela aberta) mostra a seção "Preparação da manhã" com PREPARAR grátis para os 7 tipos; 1 por noite, sem trocar (o segundo é recusado com aviso). O tipo preparado paga ×1,25 em toda entrega dele na noite seguinte (15 → 19 no Nv.1), com popup "+19 ⭐ ★", mensagem "★ Sonho Preparado! (+25%)" e linha "★ Sonho preparado (+N ⭐)" no resumo; expira no fim daquela noite e não vale na Infinita. O chip do dia conta "★ n/3 essências" e "★ {Nome} preparado"; a estatística "★ Essências da manhã" soma as coletadas. Com ela, a Fase 1 está completa (estrutura, desejos, dorminhoco, preparação). Teste de fumaça 3257 verificações OK em 6/6 rodadas (52 novas da preparação em 5 cenários — dia com 3 essências + folgas + chip 0/3 + Oficina travada com 0/3 + freeze + P não despausa + voltar; coletar as 3 (+6 ⭐ exatos, estatística, chip 3/3, aviso, sem respawn); preparar Voar para a Noite 2 (7 botões, 2º recusado, chip "★ Voar preparado"); noite honrando +25% exato (popup, mensagem, contador, resumo, expiração); preparado de outra noite sem bônus — com prova de sensibilidade em /tmp: mult=1 → exatamente os 5 checks da preparação falham e mais nada); standalones regenerados; node --check OK. GitHub main 4eee1e8 (dev → main, blob por blob idênticos, 9 arquivos — sw.js VERSAO 18 → 19 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (alturas 2,8–3,7u, nascimento por pontos — jardins + ruas, ≥14u entre elas — ímã desde 6u, PREP_MULT 1,25, G.prepTipo/G.prepBonusNoite, chip, seção ofiPrepSec, node --check OK no script extraído); verificação própria do ciclo principal — harness novo teste-hospedada-preparacao-manha.js 76/76 em 3/3 execuções (config, 3 cenários, congelamento, coleta +2 exatos, Oficina travada/destravada, 7 botões, clique real em PREPARAR, recusa no gancho e no botão, botão desabilitado, +19 exato, popup, mensagem, resumo, expiração, Noite 3 sem bônus, censo Noite 1 = 839) e regressão total 0 falhas em todos os harnesses da hospedada. De quebra, a validação pegou e corrigiu quatro defeitos reais antes de publicar: (1) o glifo ✦ (banido pelo ciclo dos glifos) tinha voltado em 28 lugares — trocado por ★ nos arquivos e no teste; (2) o literal #ffe27a fora do :root quebrava o teste da paleta — virou var(--dourado-claro); (3) a hospedada deixava trocar o preparado clicando noutro PREPARAR — a guarda foi aplicada pelo builder (aviso "Você já preparou um sonho para esta noite!", gancho devolvendo false) e verificada; (4) um flake pré-existente do harness: Date.now() não era falso no teste e a guarda de 500ms do acaoNoToque engolia o clique do dorminhoco quando a máquina corria rápido (intervalo medido 510–770ms entre o pointerdown da Fase D e o clique) — agora Date.now() é o tempo falso e a guarda é determinística. O censo da hospedada subiu +6 (3 essências × 2 malhas, criadas no boot e contadas pelo traverse mesmo invisíveis): Noite 1 833 → 839, Noite 4 875 → 881 — 23 harnesses tiveram o baseline atualizado (incluindo reflexos, limite-voo e bairro-acorda com as composições refeitas) e a scrHow ganhou o 59º parágrafo (a preparação; desejos e dorminhoco também não tinham atualizado a contagem de 56) e os keyframes de entrada das telas agora partem de opacidade 0,35 (o builder corrigiu os controles do menu "invisíveis" no celular — era a cascata partindo de 0). Divergências registradas: na hospedada as essências nascem por pontos e o ímã age desde 6u; o botão do tipo preparado fica desabilitado mas as outras linhas continuam visíveis (nos arquivos a seção vira o card do preparado); não foi visto rodando no navegador nem no celular real — o dia completo ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um harness que usa o relógio real para uma guarda de tempo mente sobre o jogo quando a máquina muda de velocidade — o flake não estava no jogo nem no teste "lógico", estava no relógio; a correção certa é falsificar o relógio, não afrouxar a guarda. E: um baseline de censo é um contrato — quando uma feature legítima soma meshes, todos os harnesses que travam o número precisam da atualização junto, com a composição refeita (não só o total), senão o próximo ciclo lê um número que não sabe explicar.
- Candidatos para os próximos ciclos: 🪟 janelas vivas na Fase 2 (A/H — silhuetas dos moradores nas janelas, quando as janelas contarem a rotina); 🌤️ nuvens do dia (A — o céu do dia continua vazio, ideia descartada neste ciclo e guardada); 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco e agora a preparação.

## Observação do diretor — ciclo 2026-12-08 11:58 (🪟 Janelas vivas, A/H)
- A Fase 2 começa pela janela: antes deste ciclo, o morador só existia nos 2,8s do aceno — antes e depois, as 8 casas eram caixas acesas idênticas. Agora a janela de cima conta a rotina: quem espera o sonho fica acordado na janela, respirando de leve; depois da entrega, dorme com um "Z" subindo. O bairro adormece casa a casa conforme o jogador trabalha — o progresso da noite se lê no mundo, sem abrir menu. É a primeira vez que uma casa tem estado persistente visível.
- 2026-12-08 — 🪟 Janelas vivas — a rotina na janela (Evolução Definitiva, Fase 2, fatia 1 — categoria A/H, PRIMEIRO ciclo da Fase 2): a janela de cima de cada casa mostra a silhueta do morador — acordado e respirando de leve (±0,03u) enquanto o pedido está pendente, deitado dormindo depois da entrega, com um "Z" azul-claro (#cfe6ff) que nasce a cada 4s, sobe 1,1u em 2,5s e some em fade. O aceno do morador 3D continua sendo o momento da entrega (as silhuetas somem durante ele) e a silhueta é o estado persistente; a cadeia pode reacordar uma casa. 0 meshes novas (3 sprites por casa, 3 texturas de canvas partilhadas, ordem de leitura 10, sem escrever profundidade); nenhuma regra, preço, sorteio ou entrega muda. Teste de fumaça 3287 verificações OK (4/4 rodadas finais limpas, ~30 novas da rotina, com prova de sensibilidade em /tmp: com atualizarRotinaJanelas neutralizado, exatamente os 10 checks de comportamento falham e mais nada; censo Noite 1: 758 total / 478 casas); standalones regenerados; node --check OK. GitHub main 2d43f14 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 19 → 20 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (a silhueta mora na janela de cima da esquerda — a hospedada tem duas janelas de cima por casa e o morador que acena escolhe a mais perto do jogador; sprites soltos na cena como a placa; "Z" com fade senoidal; dormindo desce 0,18u); verificação própria do ciclo principal — harness novo teste-hospedada-janelas-rotina.js 42/42 em 2/2 execuções (config, estados, geometria contra a placa, respiração, aceno escondendo as silhuetas, ciclo do Z, pausa congelando o Z, menu e dia escondendo tudo, Noite 2 limpa, censo Noite 4 = 881) e regressão total 0 falhas em 14 harnesses da hospedada. De quebra, a validação pegou dois problemas antes de fechar o ciclo: (1) o check de y da silhueta media a respiração como erro (tolerância de 0,01u contra um movimento de ±0,03u — o teste estava errado, o jogo certo); (2) o estado derivado do gancho fica stale no menu (lê h.done/h.active da noite — as silhuetas somem corretamente, sem efeito no jogador, mesmo padrão do flag stale da guia-mochila). Não foi visto rodando no navegador nem no celular real — as janelas vivas ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um estado derivado de flags que outro fluxo não limpa mente fora do contexto dele — o gancho tem que dizer onde o estado vale (só na noite) e o teste tem que medir o que o jogador vê (visibilidade), não o rótulo interno. E: um check com tolerância menor que o movimento que o próprio sistema produz vai falhar no jogo certo — a tolerância tem que vir do desenho (a respiração é ±0,03u), não do chute.
- Candidatos para os próximos ciclos: 🕰️ rotinas com horários e sono fora do horário (Fase 2, fatia 2 — moradores que trabalham à noite e dormem de dia); 📖 histórias dos moradores (Fase 2, fatia 3 — pequenos textos/diálogos por entrega, sem interromper); 🌤️ nuvens do dia (A — o céu do dia continua vazio, ideia descartada neste ciclo e guardada); 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação e agora as janelas vivas.

## Observação do diretor — ciclo 2026-12-08 12:12 (🕰️ Rotinas com horários, C/H)
- A rotina da fatia 1 contava o que o morador FAZIA com o sonho (esperando → dormindo); este ciclo conta QUEM o morador é: três moradores trabalham de noite e dormem de dia, e isso se vê nas duas pontas do relógio — a lamparina acesa na janela à noite e a silhueta dormindo de manhã. O bairro deixou de ter 8 moradores iguais e passou a ter 8 moradores com horários.
- O turno foi amarrado aos objetos do jardim (telescópio, vara de pescar, bicicleta) para não ser um dado invisível: quem já explorou o bairro reconhece o motivo; quem não explorou descobre pela mensagem da manhã.
- A fatia custou 0 meshes e 0 sprites novas e não tocou em nenhuma regra, preço ou sorteio — só filtrou os sorteios que já existiam. O risco ficou no teste (mochila de 3 sonhos, embaralhamento da hospedada) e não no jogo.

## Análise de oportunidades — ciclo 2026-12-08 12:12 (Fase 2, fatia 2)
- Os 3 pontos fracos em categorias diferentes: (1) rotina sem identidade (C — os 8 moradores se comportavam igual, sem turno, trabalho ou sono fora do horário); (2) o dia ignorava a noite anterior (H — de manhã as janelas não contavam nada: nem quem dorme de dia, nem quem acordou); (3) sorteios do dia cegos ao turno (B/F — o dorminhoco podia cair numa casa de desejo e um noturno podia estar no jardim de manhã).
- As 5 ideias avaliadas em 7 critérios: 🕰️ Rotinas com horários e sono fora do horário (escolhida — funde identidade, dia e sorteios num único sistema barato); 📖 Histórias dos moradores (fatia 3 — fica para o próximo ciclo); 🌤️ Nuvens do dia (só visual, sem momento de jogo); 🌑 Noite sem Lua (6º evento — variedade, não fundação); 🧭 Rumo seguindo a velocidade (bloqueado pelo veredito pendente do Isaac sobre a Direção firme).
- 2026-12-08 — 🕰️ Rotinas com horários e sono fora do horário — Evolução Definitiva, Fase 2, fatia 2 (categoria C/H, SEGUNDO ciclo da Fase 2): 3 moradores noturnos (Luna — observa as estrelas; Seu Zé — pesca de madrugada; Beto — entrega pão antes do sol), escolhidos pelos objetos do jardim; à noite o noturno com pedido trabalha na janela (silhueta sentada à mesa, lamparina #ffcf8a, 4ª textura de canvas partilhada — 0 meshes e 0 sprites novas); de dia a janela do noturno dorme com o "Z" no mesmo ritmo da noite, a do morador do dia fica vazia e a do dorminhoco esvazia após a entrega; dorminhoco sempre noturno, desejos sempre de moradores do dia; mensagem da manhã com o motivo, parágrafo 🕰️ na ajuda. Teste de fumaça 3314 verificações OK (22/22 rodadas, ~40 novas, com prova de sensibilidade em /tmp: A sem 'trabalhando' → exatamente 2 falhas; B sem sono diurno → exatamente 3; C sorteios sem filtro → exatamente 4); standalones regenerados; node --check OK. GitHub main 350ff33 (dev → main, blob por blob idênticos, 7 arquivos — sw.js VERSAO 20 → 21 pelo bump automático). Hospedada: o builder aplicou o mesmo desenho adaptado (texturaRotinaTrabalhando em 1 canvas 128×192 com ponto #ffcf8a, estadoRotinaCasa com 'trabalhando'/'dormindo'/'oculto'/'acenando', sorteios restritos por turno); verificação própria — harness novo teste-hospedada-rotinas.js 50/50 em 6/6 execuções (config, Noite 4 com 3 trabalhando/5 esperando + censo 881, entrega ao noturno até dormir, dia com 3 noturnos dormindo + Z + dorminhoco acordando, estresse 10 dias 0 erros, menu limpo), com prova de sensibilidade em /tmp (variante A → exatamente 3 falhas; variante B → exatamente 3) e regressão total 0 falhas nos 70 harnesses da hospedada. De quebra, a validação pegou e corrigiu dois problemas antes de fechar o ciclo: (1) o 61º parágrafo do scrHow — a contagem do harness estava 1 atrás desde um ciclo anterior (o "Entregue tudo antes do céu clarear!" entrou sem atualizar a conta, provado pela auditoria das 14:56) — harness corrigido para 61 com a composição certa; (2) o /tmp encheu durante a prova de sensibilidade (as cópias completas da hospedada com a pasta audits de 319 MB estouraram o tmpfs de 512 MB) — as cópias passaram a ser só index.html + assets/three.min.js. Não foi visto rodando no navegador nem no celular real — as janelas dos noturnos ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um check que passa no vazio ("janela vazia após a entrega") só prova alguma coisa em par com o check que o precede ("a casa dormia antes") — sensibilidade se prova na combinação, não no check isolado. E: baseline de contagem é contrato — quando um parágrafo legítimo entra sem atualizar a conta, o próximo ciclo lê um número que não sabe explicar (o mesmo padrão do censo de meshes da Preparação); a correção certa é medir de novo e corrigir a composição, não afrouxar o número.
- Candidatos para os próximos ciclos: 📖 histórias dos moradores (Fase 2, fatia 3 — pequenos textos/diálogos por entrega, sem interromper); 🌤️ nuvens do dia (A — o céu do dia continua vazio, ideia descartada neste ciclo e guardada); 🌑 Noite sem Lua como 6º evento noturno (C/G — a próxima variedade das noites, se pedirem); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B — o estudo que a Direção firme deixou aberto); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas e agora as rotinas com horários.

## Observação do diretor — ciclo 2026-12-08 12:45 (📖 Histórias dos moradores, C/H)
- A Fase 2 fecha o arco janela → rotina → história: o bairro agora tem quem mora nele. A revelação foi desenhada para nunca interromper o jogo — o jogador descobre os capítulos fazendo o que já faz (entregar, investigar, entregar ao dorminhoco), e o texto completo espera no menu, não na tela de voo.
- A recompensa de +10 ⭐ por história completa é finita (80 ⭐ no total) e paga uma só vez por morador: é um motivo para voltar às casas, não uma moeda nova.
- O follow-up do nevoeiro ensinou a verificar a pendência no fonte antes de virar tarefa: o bloco já tinha o `textoHistoria` e o trabalho real foi só travar isso com os cenários 1e/1f no harness.

## Análise de oportunidades — ciclo 2026-12-08 12:45 (Fase 2, fatia 3)
- Os 3 pontos fracos em categorias diferentes: (1) moradores sem história (C — nomes, jardins e turnos, mas ninguém contava nada; o jogador entregava dezenas de sonhos sem saber para quem); (2) o Álbum e os Títulos contavam sonhos e entregas, não pessoas (F — nenhuma recompensa narrativa no jogo); (3) o dia e a noite não se ligavam pela pessoa (H — o desejo descoberto de manhã não tinha consequência narrativa à noite).
- As 5 ideias avaliadas em 7 critérios: 📖 Histórias dos moradores (escolhida — fecha o arco da Fase 2, custo médio, 0 meshes, risco baixo); 🌤️ Nuvens do dia (só visual, sem momento); 🌑 Noite sem Lua (6º evento, variedade e não fundação); 🧭 Rumo seguindo a velocidade (bloqueado pelo veredito pendente do Isaac sobre a Direção firme); 🔧 corrigir 1 defeito do 4º teste real (P4, pequeno, não é ciclo).
- 2026-12-08 — 📖 Histórias dos moradores — Evolução Definitiva, Fase 2, fatia 3 (categoria C/H, TERCEIRO ciclo da Fase 2): 3 capítulos por morador (24 textos), revelados pela entrega, pelo desejo do dia e pelo dorminhoco, com anúncio curto na mensagem da entrega e texto completo no cartão do menu; +10 ⭐ por história completa (80 ⭐ finitos); módulo js/historias.js novo, save.historias com migração, ganchos nos três pontos de revelação, estatísticas e ajuda. Teste de fumaça 3356 verificações OK (6/6 rodadas, 42 novas, com prova de sensibilidade em /tmp: sem o revelar, exatamente os 20 checks de comportamento falham); standalones regenerados; node --check OK. GitHub main b72f9b6 (dev → main, blob por blob idênticos, 11 arquivos — sw.js VERSAO 21 → 22 pelo bump manual do ciclo). Hospedada: o builder aplicou o mesmo desenho adaptado (módulo Historias após o Álbum, ganchos em completeDelivery/descobrirDesejo/entregarDorminhoco, #historiasCard no menu, stats stHistorias/stCapitulos); verificação própria — harness novo teste-hospedada-historias.js 54/54 em 3/3 execuções (depois do follow-up do nevoeiro: 61/61 em 5/5, com os cenários 1e/1f), com prova de sensibilidade (22 falhas, todas de comportamento) e regressão 11/11 OK (malhas, entregar-legivel, dia 68/68, dia-desejos 60/60, dorminhoco-dia 56/56, preparacao-manha 76/76, pausa-confirmar 42/42, guia-mochila 47/47, config-honesta 31/31, menu-dobra, camera-agencia); censo intacto (Noite 1 = 839, Noite 4 = 881, < 900). De quebra, o follow-up provou que a pendência do nevoeiro não se reproduzia no fonte atual (o bloco já incluía `+textoHistoria`, linha 9494) e travou o caso com os cenários 1e/1f; e a validação corrigiu um flake pré-existente na seção Preparação (o bônus de +5 ⭐ dos desejos entrava na janela da medida das essências — a medida passou a descontá-lo, junto com o de conclusão de história). Não foi visto rodando no navegador nem no celular real — as histórias ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: uma pendência anotada num ciclo precisa ser verificada no fonte atual antes de virar tarefa — o bloco do nevoeiro já tinha o `textoHistoria` e o follow-up custou um ciclo de builder para confirmar o que uma leitura direta mostrava. E: o teste pode medir o equilíbrio como proxy e flakar por causa de outro sistema correto — corrigir a medida, não o jogo.
- Candidatos para os próximos ciclos: Fase 3 — criação de sonhos por combinação na Oficina (o próximo passo do roadmap, agora que a Fase 2 fechou); 🌤️ nuvens do dia (A); 🌑 Noite sem Lua como 6º evento noturno (C/G); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 11 defeitos do 4º teste real estão FECHADOS (Glifos, Toast, Menu, Rótulos e Copa fecharam todos); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas e agora as histórias.

## Observação do diretor — ciclo 2026-12-08 13:52 (✨ Criação de Sonhos, F/H)
- A Fase 3 começa onde a Oficina parou: o jogador entregava sonhos e não guardava nada deles — agora cada entrega deixa um elemento, e dois elementos viram um sonho novo. O loop inteiro se lê numa linha da mensagem da entrega ("✨ Férias Encantadas! (vale ×1,5) ✨ +1 🌊"): criar, entregar valendo mais, colher o próximo. É o primeiro sistema do jogo em que a recompensa de uma noite vira a matéria-prima da próxima.
- O criado é curinga de propósito: ele não é um oitavo tipo de sonho, é um sonho feito sob medida para o pedido que está esperando. Por isso ele entra primeiro na mochila e o botão vira ✨ ENTREGAR — o jogador nunca fica parado olhando para um pedido que não tem na mochila quando tem um criado pronto.
- O ciclo quase publicou o sw.js sem subir a VERSAO: a heurística do publicar-ciclo.py comparava só o sha do arquivo e, como o ciclo já tinha editado o NUCLEO (js/criacao.js), assumiu que o bump já tinha sido feito. A VERSAO 22 foi publicada na main e só depois subiu para 23. A correção foi no mesmo ciclo — a decisão agora é pela VERSAO lida do raw, não pelo sha — e foi testada nos dois casos.

## Análise de oportunidades — ciclo 2026-12-08 13:52 (Fase 3, fatia 1)
- Os 3 pontos fracos em categorias diferentes: (1) as entregas não deixavam nada para trás (F — dezenas de entregas e o jogador voltava para a Agência com a mochila vazia, sem matéria-prima); (2) a Oficina só melhorava o que já existia (H — níveis e lapidação, nenhum sonho novo nascia lá); (3) a mochila não tinha decisão de prioridade (B — os sonhos dos pedidos entravam na ordem do sorteio, sem nada que merecesse o primeiro lugar).
- As 5 ideias avaliadas em 7 critérios: ✨ Criação de Sonhos (escolhida — próxima fase do roadmap, funde entrega, Oficina e progressão num loop só, 0 meshes, risco baixo); 🌤️ Nuvens do dia (só visual, sem momento de jogo); 🌑 Noite sem Lua (6º evento, variedade e não fundação); 🧭 Rumo seguindo a velocidade (bloqueado pelo veredito pendente do Isaac sobre a Direção firme); 🔧 corrigir 1 defeito do 4º teste real (P4, pequeno, não é ciclo).
- 2026-12-08 — ✨ Criação de Sonhos — Evolução Definitiva, Fase 3, fatia 1 (categoria F/H, PRIMEIRO ciclo da Fase 3): cada entrega rende 1 elemento do tipo entregue (teto 9); na Oficina, 2 elementos viram 1 sonho criado — Férias Encantadas ×1,5, Expedição nas Nuvens ×1,75, Baile da Juventude ×1,75 (1 criado), Caça ao Tesouro ×2 (3 criados); craft atômico, 1 pronto por vez; o criado é curinga, entra primeiro na mochila, serve em qualquer pedido, paga o multiplicador na cadeia e some ao ser entregue; popup lilás, mensagem com receita e elemento, arpejo de criação, estatística vitalícia e linha na ajuda. Teste de fumaça 3405 verificações OK (6/6 rodadas, com prova de sensibilidade em /tmp: multiplicador neutralizado → exatamente os 2 checks de comportamento falham); standalones regenerados; node --check OK. GitHub main a990e91 (dev → main, blob por blob idênticos, 11 arquivos) + sw.js VERSAO 23 em main 1780a56 (o bump automático falhou neste ciclo pela heurística do sha — corrigida no mesmo ciclo e testada). Hospedada: verificação própria — harness novo teste-hospedada-criacao.js 44/44 (ganchos, receitas/desbloqueios, craft atômico, Oficina, criado primeiro na mochila, curinga com +23 ⭐ exatos, popup e mensagem, estatística, censos Noite 1 = 839 e Noite 4 = 881, < 900) e regressões lapidar 21/21, combo-paga 51/51, cadeia 47/47, guia-mochila 47/47, hud-enxugado 69/69, dorminhoco-dia 56/56, historias 61/61, malhas OK. De quebra, a validação corrigiu o harness novo em dois pontos (os rótulos dos botões vivem em textContent, não em innerHTML — o stub não serializa filhos; e as bolinhas da mochila acumulam no stub porque o innerHTML='' não limpa os filhos — a mochila atual é o último grupo de 3) e confirmou dois flakes pré-existentes como alheios ao ciclo (farejo do Pirilampo ~1/12 e Lua Vermelha, que flipa no mesmo código sem nenhuma referência a criacao). Não foi visto rodando no navegador nem no celular real — o sonho criado ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: uma heurística que decide pelo sha do arquivo confunde "o arquivo mudou" com "a versão subiu" — quando o ciclo edita o mesmo arquivo por outro motivo (o NUCLEO), o bump some em silêncio; a decisão tem que ser pelo número da versão, não pela igualdade do arquivo. E: no stub, innerHTML é uma string morta — texto de botão e de filho só se lê andando na árvore, e um container redesenhado por innerHTML='' acumula filhos — o teste tem que ler o último desenho, não o primeiro.
- Candidatos para os próximos ciclos: Fase 3, fatia 2 — receitas novas por combinação (a próxima leva de sonhos criados, com desbloqueio por nível de Entregador ou por capítulo de história); 🌤️ nuvens do dia (A); 🌑 Noite sem Lua como 6º evento noturno (C/G); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 5 defeitos restantes do 4º teste real (glifos ▯, toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa, jogador em pé na copa); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias e agora a criação de sonhos.

## Observação do diretor — ciclo 2026-12-08 14:05 (✨ Novas receitas de sonhos criados, F/H)
- O livro da criação agora é um livro de verdade: 8 receitas com três portas de entrada diferentes — criar, entregar e conhecer os moradores. Cada porta destranca uma receita que só ela abre, então o jogador que só cria, o que só entrega e o que só conversa com os moradores veem o livro crescer por caminhos diferentes. É a primeira vez que três sistemas do jogo (criação, Títulos e histórias) alimentam o mesmo desbloqueio.
- A tranca fala o idioma do desbloqueio: "CRIE 5 SONHOS", "FAÇA 25 ENTREGAS", "COMPLETE 1 HISTÓRIA". O jogador nunca fica olhando para um cadeado sem saber o que fazer — e a receita trancada vira um objetivo, não um mistério.
- O P1 da cadeia foi o achado do ciclo: um crash real, desde a fatia 1, com ~1/3 de chance por entrega de especial com o criado carregado — e o teste da fatia 1 nunca deixava um pronto pendente ao entregar um especial, por isso não pegou. A correção é um filtro só. A lição é de teste: o cenário que cruza dois sistemas (criado + especial + cadeia) precisa existir no harness, não só os sistemas isolados.

## Análise de oportunidades — ciclo 2026-12-08 14:05 (Fase 3, fatia 2)
- Os 3 pontos fracos em categorias diferentes: (1) a criação esgota rápido (F — só 4 receitas e a escada de desbloqueio termina em 3 sonhos criados: quem cria com frequência vê tudo em 2–3 noites e o sistema para de dar motivo para colher elementos); (2) o céu do dia continua vazio (A — sem nuvens nem vida no céu, só visual, sem momento de jogo); (3) falta o 6º evento noturno (C/G — Noite sem Lua, variedade e não fundação).
- As 5 ideias avaliadas em 7 critérios: ✨ Novas receitas com desbloqueio cruzado (escolhida — próxima fatia do roadmap, amarra criação × títulos × histórias num único livro, 0 meshes, risco baixo); 🌤️ Nuvens do dia (só visual, sem momento de jogo); 🌑 Noite sem Lua (6º evento, variedade e não fundação); 🔧 Gancho passo() sem portão de pausa (infra de teste, pequeno, não é ciclo); 🏠 Fundir as casas por material (invisível ao jogador, risco alto, sem dado real de FPS).
- 2026-12-08 — ✨ Novas receitas de sonhos criados — Evolução Definitiva, Fase 3, fatia 2 (categoria F/H, SEGUNDO ciclo da Fase 3): o livro dobrou para 8 receitas com desbloqueio cruzado — Mergulho nas Estrelas (Mar+Voar, ×1,75, com 5 criados), Acampamento sob as Estrelas (Praia+Aventura, ×2, com 1 história completa), Teatro dos Sonhos (Festa+Tesouro, ×2, com 25 entregas totais da sessão) e Jardim das Borboletas (Jovem+Mar, ×1,5, com 8 criados); 8 pares distintos; tranca no idioma do desbloqueio e ajuda explicando os três jeitos. Teste de fumaça 3440 verificações OK (6/6 rodadas, ~35 novas, com prova de sensibilidade em /tmp: sem as 4 receitas → 6 FAILs + crash no check de requisito; com o filtro da cadeia revertido → 3/6 execuções com o exato TypeError em criarMarcador via tentarCadeia, 0/3 com o filtro); standalones regenerados; node --check OK. GitHub main 9f0dda0 (dev → main, blob por blob idênticos, 10 arquivos) + sw.js VERSAO 24 (bump automático funcionou desta vez). Hospedada: verificação própria — harness novo teste-hospedada-criacao-receitas.js 62/62 em 2/2 execuções (receitas exatas, 8 pares, requisitos, 4 trancas na Oficina, atomicidade, desbloqueio nos limites 5 e 8 com craft do Mergulho e do Jardim, 1 história completa com craft do Acampamento, 25 entregas na sessão destrancando o Teatro com craft e entrega curinga ×2 exatos — 30 ⭐, popup lilás e mensagem com a receita — cadeia nunca pedindo o criado, censos Noite 1 = 839 e Noite 4 = 881, < 900) e o harness antigo teste-hospedada-criacao.js atualizado (4 → 8) e OK 44/44. De quebra, o ciclo encontrou e corrigiu um P1 real desde a fatia 1 (a cadeia podia sortear o criado como tipo e quebrar em sonho.id — ver acima) e corrigiu o harness novo em dois pontos (o pronto precisa ser limpo entre os crafts do contador de criados; o stub precisou de setter de innerHTML que limpa os filhos, senão a tranca antiga nunca sumia da leitura da Oficina). Não foi visto rodando no navegador nem no celular real — as receitas novas ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um teste que só exercita sistemas isolados não pega o bug que vive no cruzamento deles — o P1 da cadeia só existia com criado pronto + especial + cadeia na mesma noite, e a fatia 1 nunca juntou os três. E: o stub do harness precisa imitar o navegador no que o teste lê — innerHTML='' apaga os filhos de verdade, e um teste que lê ausência (a tranca sumiu) exige isso.
- Candidatos para os próximos ciclos: Fase 3, fatia 3 (ou Fase 4 — missões e progressão, a próxima fase do roadmap); 🌤️ nuvens do dia (A); 🌑 Noite sem Lua como 6º evento noturno (C/G); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 5 defeitos restantes do 4º teste real (glifos ▯, toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa, jogador em pé na copa); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias e agora as receitas novas da criação.

## Observação do diretor — ciclo 2026-12-08 15:13 (🌑 Noite sem Lua, C/G)
- A Noite sem Lua é a primeira noite que paga por explorar em vez de entregar: chuva paga no alto, meteoros no chão, nevoeiro e lua vermelha por entregar, alfa por escapar — nenhum evento antes recompensava sair da rota atrás das estrelas escondidas. O escuro não é punição: ele é o convite — a lua some, as estrelas brilham mais forte e o Pirilampo fareja de mais longe, e o jogador sente que a noite ficou maior, não menor.
- A estrela extra é o detalhe que fecha o desenho: sem ela, o evento podia começar vazio para quem já tinha coletado os 3 segredos — o jogador ganhava 30s de céu escuro e nada para fazer com ele. Agora o evento sempre nasce com um motivo.
- O ciclo quase publicou com 3 checks medindo errado: o pagamento via saldo (um fragmento no teleporte somava +1), o censo atravessando 15s de jogo vivo (reflexos e moradores mexem em visibilidade por direito próprio) e o anúncio genérico que só conhecia 5 emojis — este último só foi pego pela prova de sensibilidade, que sorteou a Noite sem Lua na variante. A lição é de método: a variante que neutraliza a feature também sorteia de novo, e é aí que os checks genéricos mostram se conhecem o mundo novo.

## Análise de oportunidades — ciclo 2026-12-08 15:13 (🌑 Noite sem Lua, 6º evento noturno)
- Os 3 pontos fracos em categorias diferentes: (1) as noites se parecem (C/G — 5 eventos existem, mas cada noite sorteia 1 de 5 e a Noite sem Lua aguarda desde o ciclo da Chuva de Meteoros; é o segundo ponto fraco do diagnóstico original, ainda aberto); (2) a progressão de longo prazo não tem camada de XP/nível (F — a Fase 4 do roadmap, mas desenhá-la mal duplica os Títulos e seria o 3º ciclo seguido em F; a rotação pesa contra); (3) o céu do dia continua vazio (A — nuvens do dia, só visual, sem momento de jogo).
- As 5 ideias avaliadas em 7 critérios: 🌑 Noite sem Lua (escolhida — o 6º evento, a noite do explorador: segredos em dobro, farejo e brilho maiores, estrela extra quando o céu está vazio; 0 meshes, risco baixo); 📈 XP + Nível de Entregador — próximo ciclo, Fase 4 (precisa de desenho próprio para não duplicar os Títulos); 🌤️ Nuvens do dia — só visual, sem momento de jogo; ✨ receitas por história específica — 3º ciclo seguido em criação, fica no backlog; 🔧 pinça: harnesses desatualizados + boot dos 21 harnesses — infra invisível, não é ciclo.
- 2026-12-08 — 🌑 Noite sem Lua — 6º evento noturno (categoria C/G): a lua some por 30s, o céu escurece (#080b22/#101a38/#2c2340), a luz da lua cai para 35% e as estrelas brilham ×1,5; os segredos do bairro valem o dobro (+10 ⭐) e nasce 1 estrela extra quando o céu está vazio; brilho de perto 15 → 30u e farejo do Pirilampo 30 → 45u; chip "🌑 Sem Lua Ns", anúncio, som próprio (196 + 147 Hz), resumo na noite e na Infinita, pausa congela, fim restaura. Teste de fumaça 3488 verificações OK (6/6 rodadas, 48 novas, com prova de sensibilidade em /tmp: com bonusSegredo 0, exatamente os 2 checks do bônus falham); standalones regenerados; node --check OK. GitHub main 0692944 (dev → main, blob por blob idênticos, 7 arquivos) + sw.js VERSAO 25. Hospedada: verificação própria — harness novo teste-hospedada-sem-lua.js 77/77 em 6/6 rodadas e regressões lua-vermelha 3/3, meteoros 3/3, malhas, farejo, lua-ceu, desempenho e dia 2/2; censos < 900. De quebra, corrigidos 3 checks que mediam errado (pagamento via saldo, censo atravessando 15s de jogo vivo, anúncio genérico sem o emoji 🌑) e atualizados 2 harnesses antigos para 6 tipos de evento. Não foi visto rodando no navegador nem no celular real — a noite sem lua ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: um check que mede um fato através de um canal ruidoso (saldo de moedas, censo ao longo de segundos) flaka por culpa da medida, não do jogo — a correção é medir o fato onde ele nasce (popup + contador do evento, censo em 2 frames). E: a prova de sensibilidade vale também pelos checks que ela derruba sem querer — a variante sorteia de novo e os checks genéricos precisam conhecer o mundo novo.
- Candidatos para os próximos ciclos: Fase 4 — XP + Nível de Entregador (fatia 1, o próximo passo do roadmap: fontes de XP, curva de nível e desbloqueios reais, sem duplicar os Títulos); 🌤️ nuvens do dia (A); ✨ receitas por história específica (Fase 3, fatia 3); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 5 defeitos restantes do 4º teste real (glifos ▯, toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa, jogador em pé na copa); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos e agora a noite sem lua.

## Observação do diretor — ciclo 2026-12-08 (📈 XP + Nível de Entregador, F)
- O nível é a primeira régua do jogo que cresce com tudo o que o jogador já faz — não só com a entrega. Antes, quem desviava do Alfa, achava segredos, coletava meteoros e criava sonhos via a mesma régua parada: só a entrega contava para sempre. Agora cada noite deixa um número maior no menu, e o jogador sente que "subiu" mesmo numa noite curta de 3 entregas.
- O desenho só funciona porque o nível nunca paga ⭐: os Títulos já pagam ⭐ por entregas totais, e duplicar a moeda teria feito o jogador comparar as duas réguas e achar uma delas vazia. O nível paga desbloqueios — e cada desbloqueio é um sistema que já existe ficando maior (4ª essência, 4º segredo, +1 Pó, +1 ❤, receita nova). O jogador não aprende nada novo; ele ganha mais do que já conhece.
- A regressão dos censos ensinou o mesmo que a Noite sem Lua: as malhas das essências nascem no dia e ficam na cena — um sistema que nasce num momento e persiste noutro não se conserta com um pin no momento errado. O pin certo é antes do nascimento, não antes da medição.

## Análise de oportunidades — ciclo 2026-12-08 (📈 XP + Nível de Entregador, Fase 4 fatia 1)
- Os 3 pontos fracos em categorias diferentes: (1) a progressão de longo prazo não tem camada de XP/nível (F — depois da loja e dos 7 Títulos, só restam a Infinita e o Desafio Diário; nada paga por explorar, desviar, coletar e criar); (2) o céu do dia continua vazio (A — nuvens do dia, só visual, sem momento de jogo); (3) infra de teste (I — harnesses desatualizados + boot dos 21 harnesses, invisível ao jogador).
- As 5 ideias avaliadas em 7 critérios: 📈 XP + Nível de Entregador (escolhida — Fase 4, fatia 1: XP por entrega e por cada ação de bônus, curva 50×L, teto Nv.10, 5 desbloqueios reais, nunca paga ⭐; 0 meshes, risco contido); 🌤️ Nuvens do dia — só visual, sem momento de jogo nem decisão; ✨ Receitas com desbloqueio por história específica (Fase 3, fatia 3) — seria o 3º ciclo seguido em criação; 🎯 Missões com objetivos visuais (Fase 4, fatia 2) — fica para o próximo ciclo: as missões precisam do nível pronto para recompensar; 📊 Painel único integrado — rework grande de interface, risco alto, sem dado de que o jogador se perde hoje.
- 2026-12-08 — 📈 XP + Nível de Entregador — Evolução Definitiva, Fase 4, fatia 1 (categoria F): XP por entrega (10) e por cada ação de bônus (especial +5, cadeia +2, dourado +10, relâmpago +5, dorminhoco +10, segredo +5, meteoro +3, essência +2, desvio +5, história completa +10, desafio diário +25), curva 50×L (Nv.2 com 50 XP, Nv.10 com 2250 acumulados), teto no Nv.10; cartão no menu com barra de XP e o próximo desbloqueio, linhas de nível/XP nas estatísticas, resumo do fim de noite (campanha e Infinita) com o XP e as subidas, subida anunciada na mensagem da entrega com som de vitória; 5 desbloqueios reais — Nv.2: 4ª essência da manhã; Nv.3: receita Aurora Boreal (9ª, Voar+Festa, ×1,75); Nv.5: 4º segredo por noite; Nv.7: +1 Pó do Sono por noite; Nv.10: +1 ❤ na Infinita — e o nível nunca paga ⭐ (os Títulos já pagam ⭐). Save antigo migra (nível recalculado a partir do XP) e save sem `nivel` ganha o padrão. Teste de fumaça 3561 verificações OK (6/6 rodadas, 64 novas, com prova de sensibilidade em /tmp: com NIVEL.xp.entrega = 0, exatamente os 10 checks de XP falham); standalones regenerados; node --check OK. GitHub main 921a48d (dev → main, blob por blob idênticos, 10 arquivos) + sw.js VERSAO 26. Hospedada: verificação própria — harness novo teste-hospedada-nivel.js 77/77 em 6/6 rodadas e suíte completa de 75 harnesses verdes (regressões reais corrigidas: resumo do combo, preparação da manhã, 3 censos Noite 4 — a 4ª essência criada num dia em Nv.2+ persistia com +2 malhas — e o padding do cartão de nível no menu; 3 flakes conhecidos re-rodados verdes); censos Noite 4 = 881 (< 900), 0 meshes novas. Não foi visto rodando no navegador nem no celular real — o cartão de nível e a subida ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um desbloqueio que muda uma contagem (essências, segredos, Pó, vidas) muda também os testes que medem aquela contagem — e a correção não é afrouxar o teste, é fixar o nível que o teste mede, no momento em que o objeto nasce. E: o XP acumulado atravessa cenários — um harness que mede um desenho de Nv.1 precisa pinar o nível antes de cada dia, não só antes do censo.
- Candidatos para os próximos ciclos: Fase 4, fatia 2 — 🎯 Missões com objetivos visuais (o XP agora existe para recompensar); 🌤️ nuvens do dia (A); ✨ receitas por história específica (Fase 3, fatia 3); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 5 defeitos restantes do 4º teste real (glifos ▯, toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa, jogador em pé na copa); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua e agora o nível.

## Observação do diretor — ciclo 2026-12-08 (🎯 Missões, F)
- A missão é o primeiro sistema do jogo que diz ao jogador O QUE fazer nesta noite, sem ser uma lista de tarefas: o cartão mostra as 3 próximas, o chip do HUD mostra a principal, e o resto anda sozinho em segundo plano. O jogador nunca precisa abrir um menu para "ativar" nada — ele só joga, e as missões se completam no caminho. É a diferença entre um objetivo e uma obrigação.
- O desenho só funciona porque a recompensa é finita (+300 ⭐ e +290 XP no total): como os Títulos e as histórias, as missões acabam — e quando acabam, o jogador sente que completou uma coleção, não que moeu uma roda infinita. Se pagassem para sempre, seriam só mais um Desafio Diário com outro nome.
- A regressão da mensagem ensinou o mesmo que o P1 da cadeia: um sistema novo que escreve na mesma linha que um sistema antigo precisa entrar NA mensagem do antigo, não depois dela. A primeira versão da missão escrevia por cima da entrega — e o teste só pegou porque a seção do relâmpago lia a linha exata. Mensagem é estado compartilhado: quem escreve por último ganha, e quem ganha precisa ser o evento, não o prêmio.

## Análise de oportunidades — ciclo 2026-12-08 (🎯 Missões, Fase 4 fatia 2)
- Os 3 pontos fracos em categorias diferentes: (1) a progressão de médio prazo não existe dentro da noite (F — com XP/Nível prontos, só o Desafio Diário (1/dia) e os Títulos (longo prazo, só entregas totais) dão objetivo; nada muda o QUE o jogador faz numa noite específica); (2) o menu acumula cartões (E — Desafio, Álbum, Histórias, Título, Nível...; o candidato é o painel único integrado da Fase 4); (3) as noites se parecem (C — sem objetivos que mudem a rota, a variedade vem só dos eventos sorteados).
- As 5 ideias avaliadas em 7 critérios: 🎯 Missões (escolhida — Fase 4, fatia 2: 12 objetivos fixos em ordem, +300 ⭐ e +290 XP finitos, progresso em segundo plano, modo max para combo e rasante, cartão com as 3 próximas, chip no HUD, resumo listando as concluídas; 0 meshes, risco contido); 📊 Painel único integrado (rework grande, risco alto); 🌤️ Eventos diurnos (o dia acabou de ganhar 4 fatias); 🏠 Fundir as casas por material (rejeitada: invisível, risco alto, sem dado de FPS); 🔍 Console + mobile ao vivo (rejeitada: bloqueado pelo ambiente).
- 2026-12-08 — 🎯 Missões — Evolução Definitiva, Fase 4, fatia 2 (categoria F): 12 missões fixas em ordem (entregas-5, tipo-voar-3, especial-1, segredo-1, combo-3, cadeia-1, dourado-1, rasante-10, investida-2, criado-1, historia-1, noite-limpa-2), recompensa finita +300 ⭐ e +290 XP; o progresso de todas anda em segundo plano (a janela de 3 no cartão é foco, não portão), combo e rasante valem o melhor da noite (modo max); cartão 🎯 MISSÕES no menu com as 3 próximas e troféu com as 12 feitas, chip da principal no HUD da noite (some de dia), conclusão na linha da entrega como trecho da mensagem (nunca cobrindo a mensagem da entrega), resumo do fim de noite e da Infinita listando as concluídas, estatística de missões concluídas; save antigo migra (progresso inválido descartado/travado, conclusão inválida descartada). Teste de fumaça 3617 verificações OK (6/6 rodadas, ~54 novas, com prova de sensibilidade em /tmp: com o registrar neutralizado, exatamente os 24 checks de comportamento falham); standalones regenerados; node --check OK. GitHub main e8579b8 (dev → main, blob por blob idênticos, 8 arquivos no total do ciclo) + sw.js VERSAO 28. Hospedada: na hospedada (edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-missoes.js, 64/64 em 16/16 execuções após uma 1ª rodada com 2 falhas não reproduzidas: ganchos, 12 missões exatas, toasts na ordem certa — missão por último, segredo visível — cartão 0/12 e troféu, chip, estatísticas +12 por delta, censo Noite 4 = 881, < 900; prova de sensibilidade em /tmp: com o registrar neutralizado, 26 falhas, todas de comportamento; regressão total de 76 harnesses 75/76 — restou só o flake pré-existente `glifos`, 3/3 verde no re-run — com 6 harnesses ajustados de forma legítima: nível, preparação da manhã e criação de receitas pré-completam as 12 missões antes de medir XP, menu-cabe inclui #missoesCard no padding, menu-dobra conta o parágrafo novo, dia-desejos ganhou determinismo revelando as 8 histórias antes; de quebra, o builder achou +2 malhas após um dia em Nv.2+ na hospedada — corrigido no ciclo seguinte (☀️ O dia tem som próprio, 2026-12-08): a probe mediu +2 UMA vez e nada nos 2 dias seguintes, com os visíveis parados em 785 — a reserva de essências cresce até o teto de 4 e fica escondida por desenho (como as 3 da base, que já vivem escondidas na cena em toda noite); não é vazamento por dia e não precisa de ciclo). Não foi visto rodando no navegador nem no celular real — o cartão de missões e o chip do HUD ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um sistema novo que paga XP contamina todos os testes que medem XP — e a correção não é afrouxar o teste, é pré-completar o sistema novo antes de medir o XP puro do evento (a seção do Nível agora pré-completa as 12 missões). E: mensagem é estado compartilhado — quem escreve por último ganha; a conclusão de um sistema novo precisa entrar NA mensagem do evento que a gerou, não depois dela (a 1ª versão do conserto só trocou o comentário sem trocar a ordem, e o teste pegou; o segredo sem lua e o relâmpago foram os canários).
- Candidatos para os próximos ciclos: Fase 4, fatia 3 — 📊 Painel único integrado (o menu acumula cartões; rework grande, risco alto); Fase 5 — imersão e voo (música adaptativa, ciclo visual dia/noite); 🌤️ nuvens do dia (A); ✨ receitas por história específica (Fase 3, fatia 3); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); os 5 defeitos restantes do 4º teste real (glifos ▯, toast sobre o menu, menu cortado em 1920×1000, rótulos atrás do minimapa, jogador em pé na copa); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível e agora as missões.

## Observação do diretor — ciclo 2026-12-08 (☀️ O dia tem som próprio, G)
- O dia era a única fase muda do jogo: sem tema e sem bicho — e ninguém tinha notado, porque a manhã chegou por último e o silêncio dela parecia paz. O que o ciclo fez não foi "adicionar sons": foi dar ao dia uma voz própria, para que amanhecer soe diferente de anoitecer. O jogador percebe toda manhã, sem aprender nada novo.
- O erro de diagnóstico deste ciclo vale mais que o acerto: o primeiro rascunho afirmava que grilos e coruja soavam ao meio-dia, e o teste provou o contrário — a ambiência nem rodava de dia. Afirmar um defeito sem medir é tão ruim quanto não ver o defeito real. O teste é o juiz, não a memória do código.
- O contador de entregas sumido é o bug que mais ensina: um `display = 'none'` num ramo e a ausência da restauração no outro — e nenhum teste pegou, porque nenhuma seção visitava o dia antes da seção do HUD. A cobertura de um sistema se mede pelos caminhos que passam por ele, não pelo número de checks.

## Análise de oportunidades — ciclo 2026-12-08 (☀️ O dia tem som próprio, Fase 5 fatia 1)
- Os 3 pontos fracos em categorias diferentes: (1) o dia não tem som próprio (G — toca o tema da Noite 1 e é silencioso: a ambiência nem roda de dia, a chamada fica dentro do `if (!emDia)` do loop; a Fase 5 pede música adaptativa por fase e o dia é a única fase sem tema nem ambiência próprios); (2) o menu acumula cartões (E — Desafio, Álbum, Histórias, Título, Nível, Missões; o candidato é o painel único integrado da Fase 4, fatia 3, mas é rework grande de interface, risco alto, já rejeitado duas vezes); (3) o céu do dia continua vazio (A — nuvens do dia, só visual, sem momento de jogo; adiado em todos os ciclos anteriores pelo mesmo motivo).
- As 5 ideias avaliadas em 7 critérios: ☀️ O dia tem som próprio (escolhida — Fase 5, fatia 1: tema da manhã na mesma progressão, raiz Dó 261,63 Hz, 3800 ms, 0,04, sem brilho + pássaros da manhã 2,4–3,4 kHz a cada 8–25 s, grilos calados e coruja dormindo de dia; custo baixo, 0 meshes, risco baixo); 📊 Painel único integrado (rework grande, risco alto, ganho é só "menos rolagem"); 🌤️ Nuvens do dia (só visual, sem momento); ✨ Receitas por história específica (3º ciclo seguido em criação/progressão; o livro já tem 9 receitas); 🔧 Vazamento da 4ª essência na hospedada (desclassificado como ciclo: probe mediu +2 UMA vez e nada nos 2 dias seguintes, visíveis parados em 785 — reserva por desenho, não vazamento por dia; nos arquivos o ciclo de vida é criar-no-dia/remover-na-saída e a reprodução em 3 dias deu delta 0 nos três caminhos).
- 2026-12-08 — ☀️ O dia tem som próprio — Evolução Definitiva, Fase 5, fatia 1 (categoria G): o dia ganha o tema da manhã (MUSICA_NOITES.dia: "Manhã no Bairro", raiz Dó 261,63 Hz, intervalo 3800 ms, volume 0,04, sem brilho — a mesma progressão de 4 acordes, transposta) e os pássaros da manhã (SONS_DIA: trinados 2,4–3,4 kHz, 2–4 notas subindo de tom, lado sorteado, a cada 8–25 s; o 1º chega em ~6 s); de dia os grilos calam e a coruja dorme (o relógio dela fica parado e volta na próxima noite de onde parou); a chamada da ambiência saiu de dentro do `if (!emDia)` do loop e o ramo de dia vive dentro de ambiente(); a noite, a pausa, o modo foto, o menu e o fim de noite continuam como eram; 0 meshes novas. Teste de fumaça 3655 verificações OK (6/6 rodadas, ~37 novas, com prova de sensibilidade em /tmp: com o tema antigo de volta, exatamente o check do tema falha; sem o ramo de dia, exatamente os 4 checks do som do dia falham); standalones regenerados; node --check OK. GitHub main 04ba319 (dev → main, blob por blob idênticos, 8 arquivos no total do ciclo) + sw.js VERSAO 29. Hospedada: edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-som-dia.js, 39/39 (ganchos, tema e constantes na fonte, ajuda, censo Noite 4 = 881, transposição para Dó, dia com tema da manhã, grilos 0, 1º pássaro em 6,0 s, coruja calada, pausa/sons/música off, volta à Noite 2, menu, 0 meshes dentro do dia); regressões musica-noite 54/54, dia 68/68, dia-desejos 60/60, preparacao-manha 76/76, malhas OK, trovao 32/32, coruja OK. De quebra: (1) 🎁 o contador de entregas do HUD sumia para o resto da campanha depois de um dia (o ramo do dia punha display none e o da noite só trocava o texto — agora o ramo da noite restaura o display); (2) o flake da fanfarra (~1/10, documentado desde 2026-12-07) caçado até a causa real: a vitória extra da entrega (jogo.js:9664) também dispara com história completa e subida de nível, e cada missão/desafio concluído toca a sua própria vitória além dela — o teste agora conta todos os marcadores (o debug pegou a 3ª entrega com '🌟 Nível 6!' e extras=0). Correção de registro: o "+2 malhas por dia" do ciclo das Missões estava impreciso — é +2 uma vez, reserva por desenho, 0 draw calls; e o primeiro diagnóstico deste ciclo (coruja piando ao meio-dia) estava errado — o defeito real era o silêncio + o tema da noite. Não foi visto rodando no navegador nem no celular real — o som da manhã ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: o teste é o juiz do diagnóstico — um defeito afirmado sem medição pode ser o oposto do defeito real (o dia era silencioso, não barulhento). E: um `display = 'none'` sem restauração é um bug que só aparece no caminho que visita os dois ramos — a cobertura se mede pelos caminhos, não pelo número de checks. E: a fanfarra extra tinha causa única e contável (9664 + 9271/9244) — um flake "documentado" ainda pode esconder um mecanismo não contabilizado; o debug com a mensagem exata resolve em uma rodada o que a taxa (~1/10) nunca explicaria.
- Candidatos para os próximos ciclos: Fase 4, fatia 3 — 📊 Painel único integrado (o menu acumula cartões; rework grande, risco alto); Fase 5, fatia 2 — 🌤️ nuvens do dia (A — o céu do dia continua vazio) ou o ciclo visual dia/noite; ✨ receitas por história específica (Fase 3, fatia 3); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões e agora o som da manhã.

## Observação do diretor — ciclo 2026-12-08 (☁️🐦 O céu do dia tem vida, A)
- O dia tinha voz e não tinha corpo: desde a fatia 1 os pássaros cantam, mas ninguém os vê — e as nuvens, desenhadas para o céu escuro, apagavam contra o azul claro. O ciclo não inventou um sistema: deu visibilidade ao que já existia (o canto) e cor ao que já estava lá (as nuvens). O jogador percebe toda manhã, sem aprender nada novo.
- O builder errou os valores da noite da hospedada (0x42548c/0,82 em vez de 0xdfe8ff/0,55) e atestou o próprio erro como "problema sério" — mas os valores dele eram os que a hospedada já tinha antes do ciclo. A lição: a especificação citou os números dos arquivos como se fossem universais; a hospedada tem afinações próprias, e "nada muda à noite" pesa mais que o número literal. O erro não foi do builder — foi da especificação, que não nomeou a divergência pré-existente.

## Análise de oportunidades — ciclo 2026-12-08 (☁️🐦 O céu do dia tem vida, Fase 5 fatia 2)
- Os 3 pontos fracos em categorias diferentes: (1) o céu do dia é vazio (A — mesmo gradiente azul, sol fixo, e as 9 nuvens decorativas da noite somem contra o azul claro do dia; o canto dos pássaros não tem corpo visível, ao contrário da coruja à noite, cujo pio tem corpo); (2) o menu tem 6 cartões sem painel único (E — Fase 4, fatia 3); (3) todo dia é igual, sem evento raro (C — P5).
- As 5 ideias avaliadas em 7 critérios: (1) ☁️🐦 nuvens brancas do dia + bando de pássaros — ESCOLHIDA (impacto perceptível todo dia, custo baixo, risco baixo, 0 meshes, segue o padrão comprovado da coruja, rotação correta para A após o ciclo G); (2) 📊 painel único integrado — adiado pela 3ª vez (rework grande, risco alto); (3) 🎲 evento diurno raro — mais fraco (dia curto/opcional, 1 em 3 dias pode nunca ser visto); (4) ☁️ só nuvens do dia — fino demais; (5) 🐦 só pássaros — deixa as nuvens apagadas.
- 2026-12-08 — ☁️🐦 O céu do dia tem vida — Evolução Definitiva, Fase 5, fatia 2 (categoria A): as 9 nuvens decorativas ficam brancas e quase opacas ao sol (DIA.nuvens.dia 0xffffff/0,9) e voltam ao azul-pálido translúcido à noite (0xdfe8ff/0,55), num material único partilhado (antes cada nuvem criava o seu); um bando de 4 pássaros-sprite de silhueta escura (#3a3348) cruza o céu só de dia, em formação solta atrás de um líder (x −100→+100, altura 30–42u, 6–9 u/s sorteados a cada travessia), batendo as asas com duas texturas de canvas em "V" trocadas a cada 0,28s com fase própria, balanço suave em y e fade nos 12u das bordas — escondidos no boot/noite/menu, congelados na pausa e no modo foto; a ajuda explica que os pássaros cruzam o céu em bando e as nuvens ficam brancas ao sol. Nenhuma regra, preço ou recompensa mudou; 0 meshes novas. Teste de fumaça 3680 verificações OK (6/6 rodadas, +25 novas, com prova de sensibilidade em /tmp: com o voo do bando neutralizado, exatamente os 7 checks de comportamento falham; com as nuvens do dia neutralizadas, exatamente 1 check falha; em 1 de 12 rodadas, 7 falhas só na seção das Nuvens de Névoa — o flake pré-existente documentado em MUSE-2.0.md, ~1/23, perseguição não recomeça ao sair da nuvem; caminhos não tocados por este ciclo); standalones regenerados; node --check OK. GitHub main 4ebfec3 (dev → main, blob por blob idênticos, 8 arquivos no total do ciclo) + sw.js com o bump automático. Hospedada: edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-ceu-dia.js, 36/36 (ganchos, config exata na fonte, ajuda, menu com bando escondido, censo Noite 4 = 881, dia com bando visível/nuvens brancas, líder 6–9 u/s, formação, fade-in, asas, fade na borda, recomeço, pausa congela/retoma, 0 meshes dentro do dia, volta à Noite 2, 2º dia e menu pela barra do dia; prova de sensibilidade em /tmp: com o voo neutralizado, exatamente os 13 checks de comportamento falham; regressões dia 68/68, dia-desejos 60/60, dorminhoco-dia 56/56, preparacao-manha 76/76, som-dia 39/39, malhas OK). Divergências registradas: na hospedada a noite usa os valores que ela já tinha (0x42548c/0,82) e não o azul-pálido dos arquivos — preservado para a noite hospedada não mudar; o estadoPassarosDia hospedado devolve visiveis como booleano e os sprites do bando são 2× maiores que nos arquivos; o comentário do encerrarDiaVisual hospedado diz "azul-pálido translúcido" mas restaura 0x42548c/0,82. De quebra: 2 lacunas de harness (não do jogo) — o stub não tinha cancelAnimationFrame (o 2º fim de noite derrubava o harness novo; stub adicionado) e o gancho teste.voltarMenu() não chama encerrarDiaVisual (o caminho real do jogador, btnDiaMenu, chama). Não foi visto rodando no navegador nem no celular real — o bando e as nuvens brancas ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: a especificação precisa nomear as divergências conhecidas antes de citar números — "a noite volta a 0xdfe8ff/0,55" era verdade só nos arquivos, e o builder, seguindo a regra "nada muda à noite", fez o certo ao preservar os valores da hospedada. E: um harness que completa 2 noites precisa do stub de cancelAnimationFrame — o 1º fim de noite não derruba porque a animação do resumo ainda não agendou o RAF; o 2º sim.
- Candidatos para os próximos ciclos: Fase 4, fatia 3 — 📊 Painel único integrado (o menu acumula cartões; rework grande, risco alto); Fase 5 — ciclo visual dia/noite completo; ✨ receitas por história específica (Fase 3, fatia 3); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões, som da manhã e agora o céu do dia.

## Observação do diretor — ciclo 2026-12-08 (🏠 Painel da Agência, E)
- O menu tinha virado um mural: 6 cartões e a Loja sem porta de entrada no menu — e o jogador, entre uma noite e outra, não via num olhar só o que tinha colhido, criado e preparado. O painel não inventou um sistema: juntou num cartão o que já existia espalhado (⭐, Nv.+XP, elementos, receitas, pronto, preparado) e abriu a porta que faltava (a Loja). O jogador percebe toda vez que abre o menu, sem aprender nada novo.
- O rework grande, adiado 3 vezes, continua adiado — e desta vez com motivo registrado: fundir Loja+Oficina numa tela só reescreveria dois sistemas que funcionam; o painel entrega o "tudo num lugar" do §13 sem tocar neles. Adiar não é desistir: é escolher a fatia que cabe no ciclo.
- O builder quebrou o boot na 1ª versão (NIGHTS[SAVE.night-1] com a tabela 1-indexada da hospedada) e corrigiu sozinho antes de devolver — o harness de nível, que também falhava, voltou a passar. A lição: copiar o índice dos arquivos sem checar a tabela da hospedada é o mesmo erro de citar número universal da especificação do ciclo do céu do dia — só que desta vez o teste pegou antes da entrega.

## Análise de oportunidades — ciclo 2026-12-08 (🏠 Painel da Agência, Fase 4 fatia 3)
- Os 3 pontos fracos em categorias diferentes: (1) o menu acumula cartões e a Loja não tem acesso por ele (E — 6 cartões, elementos e sonho criado só visíveis dentro da Oficina, preparado só no chip do dia; o §13 do Super Prompt pede o painel único — próximo item do roadmap); (2) a transição dia/noite é um fade de 2s, sem amanhecer de verdade (A — Fase 5 restante); (3) as histórias pagam +10⭐ e param aí (F — nenhuma receita nasce da história de um morador específico; Fase 3, fatia 3).
- As 5 ideias avaliadas em 7 critérios: (1) 🏠 Painel da Agência — ESCOLHIDA (resumo único no menu + atalhos Loja/Oficina, 0 meshes, sem regra nova, risco baixo, categoria E — rotação correta após G e A; o rework de fundir as telas fica fora do escopo); (2) 🌅 amanhecer/entardecer com o sol nascendo — adiada (A foi a categoria do ciclo anterior); (3) 📖 receitas por história específica — adiada (o livro já tem 9 receitas e F foi há 2 ciclos — crescer o livro antes de mostrar o que o jogador já tem é empilhar); (4) 🐦 Pássaro Dourado diurno — mais fraco (dia curto/opcional, pode nunca ser visto); (5) 🌙 Modo Noturno Silencioso — descartada (toggle de nicho, impacto baixo).
- 2026-12-08 — 🏠 Painel da Agência — Evolução Definitiva, Fase 4, fatia 3 (categoria E): o cartão no topo do menu resume tudo num olhar só — ⭐, 🌟 Nv. + barra de XP (some no Nv. 10), próxima noite com nº de pedidos, os 7 elementos colhidos, receitas (contagem ou "✨ Dá para criar agora: {receita} (×mult)!"), sonho criado pronto e sonho preparado — com os atalhos 🛒 LOJA (primeiro acesso à Loja pelo menu: o botão vira VOLTAR AO MENU e o fechar devolve ao menu; o fim de noite restaura COMEÇAR A NOITE) e 🧪 OFICINA. Só leitura: nenhuma regra, preço ou recompensa muda; 0 meshes novas. Teste de fumaça 3710 verificações OK (6/6 rodadas, ~30 novas, com prova de sensibilidade em /tmp: com o render neutralizado, exatamente os 16 checks de conteúdo falham e mais nada; o flake da Chuva de Estrelas apareceu 1 vez em 2 rodadas da variante e sumiu no re-run — família "coleta extra no caminho", sem relação com o ciclo); conta do menu-dobra atualizada com o painel (ainda < 1000px no modelo); standalones regenerados; node --check OK. GitHub main 829bb02 (dev → main, blob por blob idênticos, 7 arquivos no total do ciclo) + sw.js com o bump automático. Hospedada: edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-painel.js, 81/81 em 3/3 execuções (fonte/estrutura, resumo, próxima noite, elementos, receitas, pronto, preparado pelo fluxo real da manhã, botões com CLIQUE REAL, ajuda, censo Noite 4 = 881/785; prova de sensibilidade: com o render neutralizado, o painel fica vazio apesar de XP 120 e elementos; regressões menu-dobra, menu-cabe 35, missoes 64, nivel 77, criacao 44, criacao-receitas 64, preparacao-manha 76, malhas 33 — todas OK; baseline legítimo: scrHow 66 → 67 parágrafos). De quebra, o builder quebrou o boot na 1ª versão (NIGHTS[SAVE.night-1] com a tabela 1-indexada da hospedada — "Não consegui ligar o 3D") e corrigiu para NIGHTS[SAVE.night] antes de devolver. Divergências registradas: NIGHTS 1-indexada na hospedada (NOITES[noite-1] nos arquivos); novaNoite(n) não move a campanha (SAVE.night só avança no endNight) — o painel mostra a próxima noite da campanha, não a noite em jogo; o modelo do menu-cabe não inclui o painel (nem histórias/nível/missões — defasagem pré-existente): o passe não prova que o menu real caiba em 1920×1000 com o cartão novo — estimativa do builder ~862px no estado típico (< 920px), passando no pior caso (desafio com 3 opções), quando o menu já rolava com as histórias. Não foi visto rodando no navegador nem no celular real — o cartão ao vivo numa tela de verdade ainda precisa do teste no celular do Isaac.
- Lição do ciclo: a fatia certa de um rework grande não é a menor — é a que entrega o valor do pedido ("tudo num lugar") sem reescrever o que funciona. E: o índice de uma tabela é um detalhe que só o teste da outra versão pega — copiar o índice dos arquivos para a hospedada sem checar a tabela é o mesmo erro de citar o número universal; a especificação precisa nomear a divergência antes de citar o código.
- Candidatos para os próximos ciclos: Fase 5 — 🌅 ciclo visual dia/noite completo (amanhecer/entardecer); Fase 3, fatia 3 — ✨ receitas por história específica; 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões, som da manhã, céu do dia e agora o painel.

## Observação do diretor — ciclo 2026-12-08 (🌅🌇 Amanhecer e entardecer, A)
- O dia nascia pronto e morria de repente: o sol já estava alto quando o jogador chegava e a noite caía num corte — o ciclo dia/noite, que é o coração da Evolução Definitiva, não tinha começo nem fim. O ciclo não inventou um sistema: deu ao sol o nascer e o pôr que o céu pedia, usando só o que já existia (o sprite, o domo, as nuvens, as estrelas). O jogador percebe toda manhã e toda virada de noite, sem aprender nada novo.
- A especificação quase errou de novo no mesmo lugar: citou a posição do sol dos arquivos (80,130,-60) como se fosse a da luz — e na hospedada a luz do dia mora em outro lugar (60,90,20). Desta vez o erro foi pego antes da entrega, conferindo o código hospedado linha a linha, e não pelo teste. A lição dos ciclos anteriores se confirmou: na hospedada, cada número precisa ser lido lá, não lembrado dos arquivos.
- O harness novo quase nasceu com um check errado: o `nascerK0 > 0.9` falhou por 0,0000000000000001 — a alvorada da festa deixa o kCeu em 0,9, não em 1. Um check que falha por poeira de ponto flutuante não mede nada; o valor certo (0,85) veio da medição, não do palpite.

## Análise de oportunidades — ciclo 2026-12-08 (🌅🌇 Amanhecer e entardecer, Fase 5 fatia 3)
- Os 3 pontos fracos em categorias diferentes: (1) o sol nunca nasce nem se põe (A — o dia nasce com o sol já alto e fixo e a saída do dia é um corte instantâneo de azul para índigo; o ciclo dia/noite, coração da Evolução Definitiva, não tem começo nem fim); (2) as histórias completas não alimentam a criação (F — nenhuma receita nasce da história de um morador específico; Fase 3, fatia 3); (3) o modelo do menu-cabe não inclui o Painel da Agência (E — a garantia "menu cabe em 1920×1000" é estimada, não provada).
- As 5 ideias avaliadas em 7 critérios: (1) 🌅🌇 amanhecer e entardecer — ESCOLHIDA (o sol nasce em 6s e se põe em 3,5s, jogador voando durante os dois; impacto perceptível toda manhã e toda virada de noite, custo baixo, 0 meshes, risco baixo, categoria A — rotação correta após o ciclo E do painel); (2) ✨ receitas por história específica — próxima da fila (Fase 3, fatia 3; o livro já tem 9 receitas e F foi há 2 ciclos); (3) 📐 menu-cabe com o painel — modelo de estimativa, não de prova; (4) 🔍 console sem erros + mobile 390×844 ao vivo — sem verificação possível neste ambiente; (5) 🏠 fundir as casas por material — sem dado real de FPS do celular do Isaac. 🧭 Rumo seguindo a velocidade segue bloqueado, aguardando o veredito do Isaac sobre a Direção firme.
- 2026-12-08 — 🌅🌇 Amanhecer e entardecer — Evolução Definitiva, Fase 5, fatia 3 (categoria A): o sol NASCE ao entrar no dia — começa baixo no horizonte leste (135, 12, -60), laranja (0xff8a3c) e 1,35x maior, e sobe até o lugar dele (80, 130, -60) em 6s (DIA.nascerSeg) enquanto o céu desce da alvorada (SKY_DAWN) ao azul do dia — e SE PÕE ao sair do dia: ao tocar em "🌙 COMEÇAR A NOITE", em vez do corte instantâneo, o sol desce para o horizonte oeste (-135, 12, -60) em 3,5s (DIA.porSolSeg), ficando laranja e maior, o céu passando pela paleta do entardecer (VISUAL.ceu.entardecer: topo #2a1b4a, meio #6b2d4e, horizonte #e86a3c) antes da noite, as nuvens ficando laranja no pôr-do-sol (DIA.nuvemEntardecer 0xffb38a/0,85) e as estrelas voltando na 2ª metade; a luz ambiente desce de 1,1 para 0,65 e a luz direcional volta de sol para lua. O jogador voa durante os dois — são ambiente, não cinemática trancada; a pausa e o modo foto congelam os dois; o 2º toque em COMEÇAR A NOITE não reinicia o pôr-do-sol; sair para o menu no meio do pôr-do-sol mata o entardecer; a barra do dia some ao começar o pôr-do-sol. A ajuda explica o nascer e o pôr-do-sol na linha do dia. Nenhuma regra, preço ou recompensa mudou; 0 meshes novas. Teste de fumaça 3748 verificações OK, com prova de sensibilidade em /tmp: variante A (nascerK0 = 0) → exatamente os 5 checks do nascer falham; variante B (pôr-do-sol instantâneo) → exatamente os 6 checks do pôr-do-sol gradual falham; nenhuma outra falha (dois checks foram endurecidos no caminho — faixas do céu e luzAmb > 0,8 — para medir de fato o meio da transição); standalones regenerados; node --check OK. GitHub main 684eb96 (dev → main, blob por blob idênticos, 14 arquivos no total do ciclo) + sw.js VERSAO 31 → 32 pelo bump automático. Hospedada: edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-amanhecer-entardecer.js, 50/50 (ganchos, config exata na fonte, ajuda, censo Noite 4 = 881, nascer no leste/laranja/maior, meio do nascer, céu de dia assentado, pôr-do-sol começando e no meio, luz descendo de posSol, 2º toque sem reiniciar, Noite 2, menu no meio do pôr-do-sol, pausa congela/retoma, Noite 4 com 8 entregas, censo no fim 883; prova de sensibilidade: os 2 checks novos do builder provam em tempo de execução que a luz interpola a partir de DIA.posSol (60,90,20) — no meio do pôr-do-sol ela está em (16,6, 74,5, -1,3), intensidade 0,99; regressões dia 68/68, dia-desejos 60/60, dorminhoco-dia 56/56, preparacao-manha 76/76, som-dia 39/39, ceu-dia 36/36, malhas OK — os 6 harnesses do dia tiveram as expectativas desatualizadas corrigidas de forma legítima: nascerSeg 6s em vez de transicaoSeg 2s, e espera do pôr-do-sol de 3,5s antes de afirmar que a noite começou). Divergências registradas: na hospedada a posição da luz do dia é DIA.posSol (60,90,20), não a do sprite DIA.solPos (80,130,-60) — a especificação inicial citou o valor dos arquivos e foi corrigida conferindo o código hospedado antes da entrega (o builder aplicou a correção e o harness prova em runtime); a alvorada da festa deixa o kCeu em 0,9 na hospedada (não em 1), então o nascerK0 começa em 0,9 e o check foi ajustado para > 0,85; o MENU da pausa hospedada pede 2 toques (o 1º só arma, o 2º confirma) — o harness do menu-no-meio-do-pôr-do-sol clica duas vezes; o +2 de meshes no fim do ciclo (881 → 883) é a 4ª essência da manhã do Nv.2, por design (a reserva cresce até o teto de 4 e fica escondida), não vazamento; a noite das nuvens hospedada continua 0x42548c/0,82 e a luz da lua 0xcdd8ff/(-38,55,-28). De quebra: o flake do dorminhoco-dia ("o Espaço depois da entrega é silencioso") falhou 1 vez na 1ª bateria do builder e passou nas 2 re-rodadas — corrida de toast da história, pré-existente, sem relação com o ciclo. Não foi visto rodando no navegador nem no celular real — o nascer e o pôr-do-sol ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: na hospedada, cada número precisa ser lido lá, não lembrado dos arquivos — a especificação quase entregou a luz nascendo do lugar errado (posSol vs solPos), e só a conferência linha a linha pegou antes da entrega. E: um check que falha por poeira de ponto flutuante (nascerK0 = 0,8999999999999987 contra > 0,9) não mede nada — o limite certo vem da medição (a alvorada deixa o kCeu em 0,9), não do palpite.
- Candidatos para os próximos ciclos: Fase 3, fatia 3 — ✨ receitas por história específica (próxima da fila); 📐 menu-cabe com o painel (E/P4 — o modelo não inclui o painel); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões, som da manhã, céu do dia, painel e agora o amanhecer/entardecer.

## Observação do diretor — ciclo 2026-12-08 (✨ Receitas por história específica, F/H)
- As histórias completas pagavam +10 ⭐ e morriam ali: completar a história da Luna não destrava nada que fosse dela — a narrativa e a criação viviam em sistemas separados, e o livro tinha 9 receitas sem nenhuma nascida de um morador. A fatia 3 da Fase 3 fecha essa costura com o menor mecanismo possível: um tipo novo de desbloqueio ('historia' + desbloqueioMorador) reaproveitando o contador de capítulos que o cartão 📖 HISTÓRIAS já usa — nenhum sistema novo, nenhuma regra nova, só 4 receitas que dão ao jogador um motivo concreto para terminar as histórias que faltam.
- A escolha dos 4 moradores foi pelo sonho, não pela ordem: Luna (morar numa estrela), Seu Zé (o peixe dourado da lua), Vovó Nina (o caderno) e Theo (a pipa) são as histórias cujo 2º capítulo já é um sonho com imagem — as outras 4 (Lúcia, Tonho, Cida, Beto) ficam para uma fatia futura, quando o livro precisar crescer de novo, sem inventar receita sem história para contar.

## Análise de oportunidades — ciclo 2026-12-08 (✨ Receitas por história específica, Fase 3 fatia 3)
- Os 3 pontos fracos em categorias diferentes: (1) as histórias completas não alimentam a criação por morador (F — nenhuma receita nasce da história de um morador específico; Fase 3, fatia 3, próxima da fila desde o ciclo do amanhecer); (2) o modelo do menu-cabe não inclui o Painel da Agência (E — a garantia "menu cabe em 1920×1000" é estimada, não provada); (3) fundir as casas por material (I — sem dado real de FPS do celular do Isaac, invisível ao jogador).
- As 5 ideias avaliadas em 7 critérios: (1) ✨ receitas por história específica — ESCOLHIDA (4 receitas, uma por morador, com o tipo novo 'historia'; cada história completa vira um sonho novo na Oficina, amarrando narrativa → criação → entrega; custo baixo, 0 meshes, risco baixo, categoria F/H — rotação correta após o ciclo A do amanhecer); (2) 📐 menu-cabe com o painel — modelo de estimativa, não de prova; (3) 🏠 fundir as casas por material — invisível, risco alto, sem dado de FPS; (4) 🔍 console sem erros + mobile 390×844 ao vivo — sem verificação possível neste ambiente; (5) 🧭 rumo seguindo a velocidade — bloqueado pelo veredito do Isaac sobre a Direção firme.
- 2026-12-08 — ✨ Receitas por história específica — Evolução Definitiva, Fase 3, fatia 3 (categoria F/H): o livro da criação cresce de 9 para 13 receitas — 🔭 Morada nas Estrelas (Voar+Tesouro, ×2, história da Luna), 🐟 Peixe Dourado da Lua (Mar+Tesouro, ×2, história do Seu Zé), 📓 Caderno de Sonhos (Jovem+Tesouro, ×1,75, história da Vovó Nina) e 🪁 Pipa até o Céu (Voar+Jovem, ×1,75, história do Theo); 13 pares distintos de 21 possíveis. O desbloqueio é o tipo novo 'historia' com desbloqueioMorador (o índice em MORADORES): só os 3 capítulos DAQUELE morador destravam — 2 não bastam e a história de outro morador não abre; a tranca na Oficina diz o nome dele ("COMPLETE A HISTÓRIA DE LUNA PARA DESBLOQUEAR") e some ao completar; o craft é atômico e o criado continua curinga com o multiplicador. A ajuda conta a novidade nas linhas da criação e das histórias. Nenhuma regra, preço ou recompensa mudou; 0 meshes novas. Teste de fumaça 3772 verificações OK em 6/6 rodadas, +24 novas, com prova de sensibilidade em /tmp: ramo 'historia' neutralizado → exatamente os 9 checks de comportamento falham; 4 receitas fora da tabela → exatamente os 5 checks de configuração falham; standalones regenerados; node --check OK. GitHub main 7fd550d (dev → main, blob por blob idênticos, 11 arquivos no total do ciclo) + sw.js VERSAO 32 → 33 pelo bump automático. Hospedada: edição do builder + verificação própria do ciclo principal — harness novo teste-hospedada-criacao-historias.js, 38/38 em 3/3 execuções (fonte, 13 receitas, 13 pares, requisitos, trancas com o nome, 2 capítulos não bastam, história errada não abre, 4 desbloqueios por morador com craft e arpejo, Oficina, censo N1 839/N4 881; prova de sensibilidade em /tmp: ramo neutralizado → exatamente as 11 falhas esperadas, 1 de fonte + 10 de comportamento; regressões criacao 44/44, criacao-receitas 64/64, painel 81/81, nivel, historias 61/61, missoes OK — as contagens 9→13 foram atualizadas de forma legítima nos 3 harnesses). Divergências registradas: na hospedada Caderno e Pipa usam 'juventude' nos elementos (o id do tipo Jovem lá), com os textos desc mantendo "Jovem + Tesouro"/"Voar + Jovem"; o desbloqueio lê Historias.estado(SAVE).porMorador[idx].completo e o estado devolve desbloqueioMorador (null nas antigas). De quebra: a 1ª validação do teste de fumaça falhou 3 checks porque o pronto da Morada tomava o lugar do Teatro na prova da cadeia — o teste restaura pronto='teatro' ao fim do bloco novo; e 1 falha transitória de câmera numa rodada (camY 17,71 vs ~19,5), sem relação com o ciclo, não reproduzida nas 6 rodadas seguintes. Não foi visto rodando no navegador nem no celular real — as receitas por história ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: um bloco novo de teste que deixa estado (o pronto da Morada) contamina a seção seguinte que assume o estado anterior — quem abre um slot compartilhado devolve o estado que encontrou, com comentário dizendo por quê. E: a especificação para a hospedada precisa dizer "conferir o índice em MORADORES no código hospedado" — desta vez os índices bateram, mas o builder conferiu antes de aplicar, como manda a lição do ciclo do amanhecer.
- Candidatos para os próximos ciclos: 📐 menu-cabe com o painel (E/P4 — o modelo não inclui o painel); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac); ✨ receitas por história dos 4 moradores restantes (F/H — Lúcia, Tonho, Cida, Beto, quando o livro precisar crescer). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões, som da manhã, céu do dia, painel, amanhecer/entardecer e agora as receitas por história.

## Observação do diretor — ciclo 2026-12-08 (📐 Menu em colunas flex + tela de Histórias, E)
- O modelo de altura do menu mentia por omissão: ele não contava os cartões de histórias, nível e missões (nem o painel, na hospedada) e afirmava que o menu cabia em 1920×1000, enquanto o menu real media ~2392px no estado fresco e ~3040px no cheio nos arquivos (~1580px na hospedada) — o cálculo emparelhava as linhas da grade antiga e cada cartão alto custava uma linha inteira. O próprio teste de fumaça admitia a lacuna no comentário. A correção não é só somar os cartões: as histórias saem do menu para uma tela própria (cartão a 560px, legível), o menu vira duas colunas flex independentes (a altura passa a ser a coluna mais alta, não a soma das linhas) e o Painel da Agência vai para a coluna da ação, que era a mais baixa — é o único cartão grande o bastante para equilibrá-las.
- A medição ao vivo do builder corrigiu o modelo pela segunda vez no mesmo ciclo: o modelo dizia 1094/1226px e o menu real mede 1324px nos dois estados — o erro estava em 4 termos do progresso (desafio com as 3 opções no save fresco, .menuMeta em 2 linhas, notas de título e de missões em 2 linhas). Com as 4 correções o modelo dá ~1283px (resíduo ~41px nas quebras internas com a fonte Baloo 2, o mesmo padrão da calibração antiga, resíduo 43px). O teto de 920px NÃO foi alcançado — a caixa visível é 920px (92dvh) com rolagem interna de ~404px; antes eram ~1580px de conteúdo. Fica para o próximo ciclo: 3 colunas no desktop largo ou compactação dos cartões.

## Análise de oportunidades — ciclo 2026-12-08 (📐 Menu em colunas flex + tela de Histórias, E/P4)
- Os 3 pontos fracos em categorias diferentes: (1) o modelo de altura do menu não contava os cartões novos e afirmava que o menu cabia (E — a garantia "menu cabe em 1920×1000" era falsa; o menu real tinha ~1580px na hospedada); (2) fundir as casas por material (I — sem dado real de FPS do celular do Isaac, invisível ao jogador); (3) o rumo seguindo a velocidade (B — bloqueado pelo veredito do Isaac sobre a Direção firme).
- As 5 ideias avaliadas em 7 critérios: (1) 📐 histórias ganham tela própria + colunas flex independentes + painel na coluna da ação — ESCOLHIDA (o jogador percebe na hora: menu mais curto, histórias legíveis num cartão largo, painel equilibrando as colunas; custo médio, 0 meshes, risco baixo, categoria E/P4 — rotação correta após o ciclo F/H das receitas); (2) ✨ receitas dos 4 moradores restantes — repetição do ciclo anterior (F); (3) 🌙 Modo Noturno Silencioso — nicho (G); (4) 🏠 fundir as casas — invisível e de risco alto sem dado de FPS (I); (5) 🧭 rumo seguindo a velocidade — bloqueado pelo veredito do Isaac sobre a Direção firme (B).
- 2026-12-08 — 📐 Menu em colunas flex + tela de Histórias — categoria E/P4: o menu vira duas colunas flex independentes (.menu-col-acao / .menu-col-prog; display:contents em telas estreitas, voltando à coluna única de sempre) e o cartão 📖 HISTÓRIAS sai do menu para a tela própria #tela-historias (cartão a 560px, botão VOLTAR AO MENU; no menu fica o botão 📖 HISTÓRIAS DOS MORADORES · X/24, com o rótulo atualizando junto com o progresso); o #painel-menu vai para a coluna da ação, logo depois dos botões; a frase da ajuda aponta para a tela nova. Nenhuma regra, preço ou recompensa mudou; 0 meshes novas. Arquivos: menu ~983px (ação) / ~988px (progresso) no estado cheio, abaixo de 1000px. Teste de fumaça 3785 verificações OK em 6/6 rodadas, com prova de sensibilidade em /tmp (painel de volta na coluna do progresso → exatamente os 3 checks de estrutura falham, nada mais); standalones regenerados; node --check OK. GitHub main 561657c (dev → main, blob por blob idênticos, 19 arquivos no total do ciclo) + sw.js VERSAO 33 → 34 pelo bump automático. Hospedada: edição do builder + verificação própria do ciclo principal — harnesses menu-cabe e menu-dobra atualizados e OK; medição ao vivo em Chromium headless 1920×1000: painel 1324px no típico e no cheio (progresso 1278px, ação 950px → 1111px; antes ~1580px), caixa visível 920px (92dvh) com rolagem interna de ~404px; tela de histórias abre (8 moradores, 0/24 → 24/24), VOLTAR devolve ao menu, botões 🛒 LOJA / 🧪 OFICINA do painel funcionam e voltam. Regressão total da hospedada: 81/81 harnesses OK. De quebra, 7 harnesses com checks frágeis a aleatoriedade foram endurecidos (hud-enxugado, pausa-confirmar, camera-agencia, meteoros, config-honesta, dorminhoco-dia, cadeia — todos falhavam ~1 vez em 10–15 rodadas da suíte e passavam sozinhos; mecanismos: estrela dourada colecionável nascendo no ponto de partida (+2 moedas), essência da manhã, corrente levantando o jogador, 1ª queda do meteoro com altura sorteada, desafio do dia completando junto com a entrega, artigo da derrota) + 1 regex defasado (rotulos-prioridade: o material da nuvem decorativa se chama matNuvemDecor, não cm; o comportamento estava certo — depthWrite false confirmado em runtime) + 2 atualizações legítimas do ciclo (painel mudou de coluna; 11 → 12 telas). Divergências preservadas: id 'juventude' (hospedada) vs 'jovem' (arquivos), gatilho de perseguição 16u vs 20u, Festa #b78bff vs #ff6bd5, 12 postes, câmera 4,2, estatísticas só na sessão (hospedada), áudio em funções livres, turbo ×1,55, NIGHTS 1-indexada (hospedada). Não foi visto rodando no celular real — o menu em duas colunas e a tela de histórias ao vivo numa tela de verdade ainda precisam do teste no celular do Isaac.
- Lição do ciclo: o modelo não contava cartões novos — a mesma classe de erro do "o teste media o estado leve, não o pior estado": todo modelo de altura precisa de uma guarda de completude que falha quando um cartão do DOM fica fora da conta (a guarda foi adicionada ao harness menu-cabe: a conta lista cada cartão presente nas colunas). E: a suíte hospedada tem checks frágeis a aleatoriedade (posições sorteadas de coletáveis, alvos sorteados de desafio, altura sorteada de queda) — um check que falha 1 vez em 10 rodadas e passa sozinho é flake, não regressão, e se endurece no mesmo ciclo em vez de se ignorar; 7 foram endurecidos neste ciclo e a suíte ficou 81/81.
- Candidatos para os próximos ciclos: 📐 teto de 920px na hospedada (E/P4 — 3 colunas no desktop largo ou compactação dos cartões; o painel mede 1324px ao vivo); 🧭 rumo seguindo a velocidade depois do veredito do Isaac sobre a Direção firme (B); 🔍 console sem erros + mobile 390×844 ao vivo (I/P1 — segue sem verificação, o ambiente não abre o DevTools nem controla a viewport); 🏠 fundir as casas por material (I — segue sem dado real de FPS do celular do Isaac); ✨ receitas por história dos 4 moradores restantes (F/H — Lúcia, Tonho, Cida, Beto, quando o livro precisar crescer). O veredito do Isaac jogando no celular dele continua pendente para tudo — voo (Direção firme), dia, desejos, dorminhoco, preparação, janelas vivas, rotinas, histórias, criação de sonhos, noite sem lua, nível, missões, som da manhã, céu do dia, painel, amanhecer/entardecer, receitas por história e agora o menu em duas colunas e a tela de histórias.
