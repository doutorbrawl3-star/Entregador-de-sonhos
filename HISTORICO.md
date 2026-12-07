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
