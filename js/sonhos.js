// sonhos.js — tipos de sonho, noites e definição da loja
const SONHOS = [
  { id: 'voar',    nome: 'Voar',    cor: '#4fd1ff', emoji: '🪽' },
  { id: 'mar',     nome: 'Mar',     cor: '#2e9bff', emoji: '🌊' },
  { id: 'praia',   nome: 'Praia',   cor: '#ffd34a', emoji: '🏖️' },
  { id: 'festa',   nome: 'Festa',   cor: '#ff6bd5', emoji: '🎉' },
  { id: 'tesouro', nome: 'Tesouro', cor: '#ffb02e', emoji: '💎' },
  { id: 'jovem',   nome: 'Jovem',   cor: '#7dff8a', emoji: '🌱' },
  // Aventura: laranja vivo — distinto do âmbar do Tesouro (#ffb02e)
  { id: 'aventura', nome: 'Aventura', cor: '#ff6a1a', emoji: '🗺️' },
];

// ORBES — identidade visual de cada tipo de sonho no marcador: cada
// sonho brilha do seu jeito, para o jogador reconhecer o tipo de longe
// sem ler a placa. A cor sozinha não basta à noite, na névoa e de
// longe: Praia #ffd34a e Tesouro #ffb02e, Voar #4fd1ff e Mar #2e9bff
// ficam parecidos quando o brilho some na distância. freq = pulsações
// por segundo · amp = força do pulso (fração da escala) · forma =
// desenho da onda do pulso · anel = velocidade do anel ao redor do
// orbe (rad/s) · balanco = amplitude do balanço vertical (u) · tamanho
// = raio base do orbe (fração do raio padrão 0.62) · inclinacao =
// inclinação do anel (rad). Só vale para o marcador normal: o dourado,
// o relâmpago e o especial mantêm o pulso próprio deles, que grita o
// estado (o especial continua rosa, mas o ritmo conta QUAL sonho o
// morador quer). Sem luz nova, sem mesh nova, sem textura nova — só
// movimento e proporção do que já existe.
const ORBES = {
  voar:     { freq: 1.6, amp: 0.10, forma: 'seno',     anel: 1.4, balanco: 0.55, tamanho: 1.00, inclinacao: Math.PI / 2.4 },
  mar:      { freq: 1.8, amp: 0.13, forma: 'duplo',    anel: 1.0, balanco: 0.45, tamanho: 1.00, inclinacao: Math.PI / 2.05 },
  praia:    { freq: 3.4, amp: 0.07, forma: 'cintilar', anel: 2.0, balanco: 0.35, tamanho: 0.95, inclinacao: Math.PI / 2.4 },
  festa:    { freq: 4.6, amp: 0.15, forma: 'piscar',   anel: 2.6, balanco: 0.60, tamanho: 1.05, inclinacao: Math.PI / 3.0 },
  tesouro:  { freq: 1.1, amp: 0.18, forma: 'batida',   anel: 0.7, balanco: 0.25, tamanho: 1.15, inclinacao: Math.PI / 2.4 },
  jovem:    { freq: 3.8, amp: 0.12, forma: 'saltitar', anel: 2.2, balanco: 0.70, tamanho: 0.90, inclinacao: Math.PI / 2.8 },
  aventura: { freq: 2.6, amp: 0.14, forma: 'crescer',  anel: 1.8, balanco: 0.50, tamanho: 1.08, inclinacao: Math.PI / 2.2 },
};

// PLACA — onde fica a placa com o nome do sonho no marcador de pedido.
// Antes ela flutuava no alto do grupo (altura + 6,3u, sobre o telhado)
// e, vista de lado, aparecia por cima da casa vizinha: o jogador voava
// até a casa que o rótulo parecia marcar e a entrega não valia (achado
// do 4º teste real, 2026-12-08). Agora a placa mora na fachada, acima
// da janela de entrega — a placa marca a casa de verdade, no lugar onde
// a entrega acontece. O orbe e o anel continuam no alto, marcando a casa
// de longe e por trás (a placa some atrás da casa vista por trás — é o
// certo: placa de fachada não se lê pelo fundo). acimaJanela = altura
// da placa acima da janela (u) · afastamento = quanto a placa sai da
// fachada, para não encostar no beiral (u). A placa NÃO balança com o
// orbe: o loop compensa o balanço do grupo (ver criarMarcador).
const PLACA = {
  acimaJanela: 1.6,
  afastamento: 0.6,
};

// LEITURA — prioridade de profundidade dos marcadores e anéis-guia
// (achado do 4º teste real, 2026-12-08): as nuvens de névoa, as nuvens
// decorativas, o tubo da corrente e a bolha são volumes translúcidos
// grandes, e o three.js ordena os transparentes pela distância do centro
// — um volume com o centro mais perto da câmera desenhava por cima do
// rótulo e do anel (os 6 puffs da névoa somam até ~0,7 de véu). Pior:
// as decorativas e a bolha escrevem profundidade (depthWrite é true por
// padrão), então mesmo desenhado depois o rótulo seria descartado pelo
// teste de profundidade — por isso a correção tem as duas metades: tudo
// que informa o jogador desenha por último (ordem 10) E os volumes não
// escrevem profundidade. A placa continua escondida atrás da casa (o
// teste de profundidade contra a geometria opaca continua valendo) —
// só não some mais dentro da névoa, do tubo ou da bolha. ordem =
// renderOrder do three.js (só vale no passe transparente: o anel opaco
// e o aro opaco ganham transparent:true com opacidade 1, que mistura
// igual à opaca, para entrarem no passe tardio).
const LEITURA = {
  ordem: 10,
};

// Onda do pulso de um orbe: recebe a forma do tipo e a fase (rad) e
// devolve um valor em [0, 1] — 0 é o orbe no menor, 1 no maior. Função
// pura e determinística, para o teste comparar os 7 tipos sem rodar a
// cena. Cada forma tem um desenho que se reconhece em 1–2 segundos:
// seno respira, duplo bate duas vezes (ondas do mar), cintilar
// tremeluz rápido (sol na areia), piscar liga e desliga (festa),
// batida é um coração pesado (tesouro), saltitar dá dois pulinhos
// (jovem) e crescer incha devagar e solta de uma vez (aventura).
function ondaOrbe(forma, fase) {
  const s = Math.sin(fase);
  switch (forma) {
    case 'duplo': { // duas batidas por ciclo: a principal e a segunda, menor
      const b1 = Math.pow(Math.max(0, s), 2);
      const b2 = 0.75 * Math.pow(Math.max(0, Math.sin(fase + 1.15)), 2);
      return Math.min(1, Math.max(b1, b2));
    }
    case 'cintilar': // brilho miúdo e rápido por cima da respiração
      return Math.min(1, Math.max(0, 0.5 + 0.5 * s + 0.18 * Math.sin(3 * fase + 1.3)));
    case 'piscar': // liga/desliga rápido, como luz de festa
      return 0.5 + 0.5 * Math.tanh(2.4 * s);
    case 'batida': { // coração pesado: pico agudo, vale longo
      const v = 0.5 + 0.5 * s;
      return v * v * v;
    }
    case 'saltitar': // dois pulinhos por ciclo, sem vale negativo
      return Math.abs(s);
    case 'crescer': { // incha devagar (70% do ciclo) e solta de uma vez
      const q = (((fase / (Math.PI * 2)) % 1) + 1) % 1;
      return q < 0.7 ? q / 0.7 : 1 - (q - 0.7) / 0.3;
    }
    default: // 'seno': respiração suave
      return 0.5 + 0.5 * s;
  }
}

const NOITES = [
  { entregas: 3, tempo: 120, comedores: 0, velComedor: 0, chuva: 0 },
  { entregas: 5, tempo: 110, comedores: 1, velComedor: 55, chuva: 0.6 },
  { entregas: 6, tempo: 100, comedores: 2, velComedor: 75, chuva: 1 },
  // Noite 4: bairro maior (8 casas), 8 entregas, 3 Comedores e vento que
  // empurra o voo — vento é a aceleração lateral (u/s²) e ventoDir o ângulo
  // da direção para onde o vento sopra (rad; PI/2 = para o leste, +x).
  { entregas: 8, tempo: 140, comedores: 3, velComedor: 88, chuva: 0.5, vento: 6, ventoDir: Math.PI / 2 },
];

// Sonho dourado raro: um pedido por noite pode nascer dourado — vale o
// triplo de moedas e brilha no bairro. chance = probabilidade por noite
// (só vale se houver 2+ pedidos, e o tipo dourado aparece uma só vez
// na noite, para não se confundir com o tipo repetido da Noite 4).
// Entrega Relâmpago: um pedido por noite pode nascer "relâmpago" —
// com cronômetro curto e placa ⚡, ele vale um bônus se for entregue
// antes do tempo acabar. Ideia da pesquisa de bônus por tempo limitado:
// temporizadores criam urgência e senso de oportunidade (FOMO) e
// recompensam o comportamento desejado (voar rápido) em vez de punir
// o jogador — se o tempo acabar, o pedido só volta ao normal, sem
// nenhuma perda. chance = probabilidade de haver um relâmpago na
// noite · tempo = segundos do cronômetro · bonus = ⭐ extras na
// entrega feita a tempo (somados depois de qualquer multiplicador).
const RELAMPAGO = { chance: 0.35, tempo: 20, bonus: 5, cor: '#ff5e3a' };

const DOURADO = { chance: 0.5, multiplicador: 3, cor: '#ffd700' };

// 🔥 Combo: entregas seguidas sem ser pego pagam um bônus que entra na
// base da entrega — a 2ª seguida +2 ⭐, a 3ª +4, da 4ª em diante +6 (o
// teto segura o bônus nas noites longas e na Infinita). O bônus é
// multiplicado como o resto da base (lua cheia, Oficina) — mas NÃO no
// dourado: o sonho dourado vale o triplo fixo da base sem combo (45 na
// 1ª metade, 30 na 2ª), como na versão hospedada (completeDelivery) — a
// ordem dourado × combo foi confirmada lá em 2026-12-07 e os arquivos
// foram alinhados a ela (antes, o bônus entrava na base antes do ×3 e
// um dourado na 2ª entrega pagava 51, não 45). O roubo zera o combo,
// então ele também custa o bônus. A regra já existia na versão
// hospedada (o ganho de lá inclui o bônus desde sempre); nos arquivos
// o combo só aparecia no HUD, no popup e nas estatísticas, sem pagar
// nada — as duas versões divergiam na economia e a análise de game
// design chegou a afirmar que "o combo já premia a sequência", o que
// só era verdade na hospedada. porNivel = ⭐ por nível de combo ·
// teto = bônus máximo por entrega.
const COMBO = { porNivel: 2, teto: 6 };

// Moradores do bairro: cada casa tem um morador com nome — as casas
// deixam de ser cenário intercambiável e ganham história. O índice é o
// da casa em casas3d (0..7), fixo: a mesma casa sempre tem o mesmo
// morador. curto = nome curto para a placa do pedido especial.
// Pedidos Especiais dos Moradores: algumas casas pedem um tipo de sonho
// específico numa noite — entregar o pedido certo paga bônus e o morador
// agradece (a janela "acende" com um coração). Ideia escolhida na
// análise de game design (2026-12-06): o bairro era cenário; os pedidos
// especiais criam decisões de rota (seguir a seta ou desviar para o
// especial) e dão identidade às casas. bonus = ⭐ extras na entrega do
// especial (fixos, fora dos multiplicadores, como o relâmpago) ·
// porNoite = quantos especiais por noite da campanha · infinito =
// quantos por onda da Noite Infinita · cor = rosa do pedido especial.
// 🕰️ Rotinas com horários (Evolução Definitiva, Fase 2, fatia 2,
// 2026-12-08): cada morador tem um turno — 'dia' (dorme à noite, como
// todo mundo esperava um sonho) ou 'noite' (trabalha à noite e dorme de
// dia). Os três noturnos foram escolhidos pelos objetos do jardim
// deles, para a história se ler no cenário sem texto: a Luna tem o
// telescópio e observa as estrelas; o Seu Zé tem a vara de pescar e
// pesca de madrugada; o Beto tem a bicicleta e entrega pão antes do
// sol. turno = o horário de trabalho dele · trabalho = o que ele faz
// à noite (só existe no noturno — é o que a mensagem do dia conta).
// O turno decide três coisas: à noite, o noturno com pedido pendente
// trabalha na janela (silhueta sentada, com a lamparina) em vez de
// esperar em pé; de dia, o noturno dorme na janela (com o "Z"); e o
// dorminhoco diurno é sempre um noturno, enquanto os desejos da manhã
// são sempre de moradores do dia (são os que estão acordados no
// jardim). Nada muda em preço, sorteio de pedidos ou recompensa.
// 📖 Histórias dos moradores (Evolução Definitiva, Fase 2, fatia 3,
// 2026-12-08): cada morador tem 3 capítulos curtos, contados em
// ordem — quem ele é, o que ele sonha, e o que mudou desde que os
// sonhos chegam. historia = os 3 capítulos, na ordem da descoberta.
// Regra de identidade: nenhum morador sabe quem é o entregador — o
// capítulo 3 mantém o mistério (o sonho "chega" pela janela, ninguém
// viu quem traz). Os capítulos são descobertos sem interromper o jogo
// — entregar um sonho na casa dele, descobrir o desejo dele de dia ou
// acordar o dorminhoco revelam o próximo capítulo; o texto completo
// vive no cartão 📖 HISTÓRIAS do menu. Completar os 3 capítulos de um
// morador paga +10 ⭐ uma só vez (HISTORIAS.bonusCompleta — 80 ⭐
// finitos no total, como o Álbum e os Títulos).
const MORADORES = [
  { nome: 'Dona Lúcia', curto: 'LÚCIA', pijama: '#b06a9e', cabelo: '#e8e8e8', turno: 'dia', historia: [
    'Dona Lúcia alimenta os passarinhos do bairro há 40 anos — ela diz que cada um tem nome, e que o mais velho se chama Sonho.',
    'Quando era menina, Lúcia sonhava em voar com os pássaros — e até hoje acorda cantando a melodia que ouviu no sonho.',
    'Toda noite, um sonho chega pela janela de Lúcia — ela jura que é um passarinho dourado que traz, e deixa alpiste no parapeito para agradecer.',
  ] },
  { nome: 'Seu Tonho', curto: 'TONHO', pijama: '#4a7ab0', cabelo: '#3a2a1a', turno: 'dia', historia: [
    'Seu Tonho passa as tardes no banco da frente, contando as nuvens — diz que já viu o formato de todos os sonhos que teve.',
    'Tonho foi carteiro por 30 anos e entregava cartas de amor — agora sonha com as cartas que nunca chegaram.',
    'Desde que os sonhos chegam pela janela, Tonho dorme sorrindo — ele acha que é o carteiro do céu fazendo hora extra.',
  ] },
  { nome: 'Vovó Nina', curto: 'NINA', pijama: '#c07a4a', cabelo: '#f0f0f0', turno: 'dia', historia: [
    'Vovó Nina balança na cadeira desde que o marido partiu — diz que o balanço embala a saudade até ela virar sonho bom.',
    'Nina guarda um caderno de sonhos: 60 anos de sonhos anotados, um por noite, com a letra cada vez mais torta e mais doce.',
    'Nina não sabe quem traz os sonhos, mas deixa um copo de leite na janela toda noite — "para o entregador, seja ele quem for".',
  ] },
  { nome: 'Beto', curto: 'BETO', pijama: '#3aa06a', cabelo: '#2a1a0a', turno: 'noite', trabalho: 'entrega pão antes do sol', historia: [
    'Beto acorda às 4h para entregar pão — a bicicleta dele já rodou o bairro inteiro mais vezes do que ele consegue contar.',
    'Beto sonha em pedalar até a lua: diz que, se a lua fosse feita de pão, ele chegava lá antes do sol nascer.',
    'Beto entrega pão de madrugada e recebe sonhos de noite — acha justo: "alguém entrega para mim o que eu entrego para os outros".',
  ] },
  { nome: 'Dona Cida', curto: 'CIDA', pijama: '#a04a5a', cabelo: '#4a2a1a', turno: 'dia', historia: [
    'Dona Cida rega as plantas cantando — as flores do jardim dela florescem até no inverno, e ninguém sabe explicar.',
    'Cida sonha com um jardim que cabe numa xícara: planta sonhos pequenos e colhe flores que só existem dormindo.',
    'Cida deixou de regar à noite: "os sonhos que chegam pela janela regam melhor que eu — acordo e o jardim sorri".',
  ] },
  { nome: 'Seu Zé', curto: 'ZÉ', pijama: '#6a8a3a', cabelo: '#d8d8d8', turno: 'noite', trabalho: 'pesca de madrugada', historia: [
    'Seu Zé pesca de madrugada no rio do fim do bairro — diz que peixe bom só morde quando a lua está no meio do céu.',
    'Zé já pescou de tudo, menos o peixe dos sonhos: um peixe dourado que, diz ele, mora dentro da lua e desce para nadar nos sonhos.',
    'Zé jura que viu o peixe dourado numa noite dessas — nadando na janela, dentro do sonho que chegou. Dormiu pescando e acordou rindo.',
  ] },
  { nome: 'Luna', curto: 'LUNA', pijama: '#7a5ac0', cabelo: '#1a1a2a', turno: 'noite', trabalho: 'observa as estrelas', historia: [
    'Luna passa as noites no telescópio mapeando as estrelas — já deu nome a 214 delas, e a favorita se chama Entregador.',
    'Luna sonha em morar numa estrela: diz que lá o céu é o chão, e que de lá dá para ver o bairro inteiro dormindo.',
    'Luna viu uma luz dourada voando de janela em janela — anotou no caderno: "estrela cadente que entrega sonhos. Confirmar amanhã".',
  ] },
  { nome: 'Theo', curto: 'THEO', pijama: '#c09a3a', cabelo: '#6a3a1a', turno: 'dia', historia: [
    'Theo solta pipa todo dia no jardim — a pipa dele já tocou uma nuvem, e ele jura que a nuvem devolveu o cumprimento.',
    'Theo sonha em voar na pipa até o topo do céu: diz que lá de cima dá para ver onde os sonhos nascem.',
    'Theo deixou um bilhete na janela: "Obrigado pelo sonho de voar. Quando eu crescer, vou entregar sonhos também".',
  ] },
];
const HISTORIAS = { capitulosPorMorador: 3, bonusCompleta: 10 };
const ESPECIAIS = { bonus: 8, porNoite: [1, 1, 2, 2], infinito: 1, cor: '#ff7ab8' };

// 🔗 Entregas em cadeia: entregar um pedido especial faz o vizinho
// mais próximo sem pedido pendente querer um sonho também — a casa ao
// lado "ouviu o sino" e pede o mesmo tipo que o jogador ainda carrega
// na mochila (ou um tipo novo, se a mochila estiver vazia). Ideia da
// pesquisa de quest chains (strayspark.studio — "Consequence Chain
// Quests": cada conclusão afeta a próxima e a decisão ecoa; skillmd.com
// — cada objetivo precisa apresentar uma escolha significativa, não só
// "vá aqui, pegue aquilo"): a cadeia cria uma DECISÃO de rota no meio
// da noite — desviar agora para o vizinho ou seguir a rota ótima — e
// o preço é visível (gastar um sonho que outra casa quer). A cadeia é
// bônus opcional: não conta nos pedidos da noite nem no fim dela, não
// encadeia a cadeia, expira ao amanhecer e nunca rouba o tipo dourado
// nem o relâmpago. bonus = ⭐ fixos na entrega da cadeia (além do
// ganho normal da entrega, como o especial) · cor = verde-menta do
// marcador, distinta dos 7 tipos, do dourado, do relâmpago e do rosa
// especial (o estado grita na cor; o ritmo do pulso continua sendo o
// do tipo, como no especial).
const CADEIA = { bonus: 4, cor: '#8affd1' };

// 🏠 Casas com identidade (direção artística, 2026-12-06): cada casa tem
// um arquétipo próprio — telhado, varanda, jardim e chaminé — amarrado ao
// morador, para o jogador reconhecer cada casa de longe sem ler nada. O
// índice é o da casa em casas3d (0..7), fixo como o do morador.
// telhado: 'piramide' (o atual, 4 águas) · 'duas-aguas' (cumeeira com
// frontão) · 'inclinado' (uma água só) · 'plano' (laje + platibanda +
// caixa d'água) · 'torre' (torreão redondo com telhado cônico e janela
// redonda, por cima da pirâmide do corpo principal)
// varanda: 'padrao' (2 colunas + telhadinho) · 'corrida' (largura toda,
// 4 colunas) · 'sacada' (balcão no andar de cima com grade) · 'toldo'
// (só um toldo sobre a porta, sem varanda)
// jardim: 'flores' (canteiro de flores) · 'pedras' (caminho de pedras) ·
// 'arbusto' (arbustos redondos) · 'lanterna' (lampioezinhos de jardim) ·
// 'cerca' (cerca branca de ripas)
// chamine: 'esquerda' · 'direita' · 'dupla' (duas chaminés) · 'nenhuma'
// As 8 combinações são todas diferentes: nenhuma casa é cópia de outra.
const CASAS = [
  { telhado: 'duas-aguas', varanda: 'corrida', jardim: 'flores', chamine: 'esquerda' }, // Dona Lúcia
  { telhado: 'piramide', varanda: 'padrao', jardim: 'pedras', chamine: 'direita' }, // Seu Tonho
  { telhado: 'inclinado', varanda: 'toldo', jardim: 'arbusto', chamine: 'dupla' }, // Vovó Nina
  { telhado: 'plano', varanda: 'sacada', jardim: 'lanterna', chamine: 'nenhuma' }, // Beto
  { telhado: 'duas-aguas', varanda: 'padrao', jardim: 'cerca', chamine: 'direita' }, // Dona Cida
  { telhado: 'piramide', varanda: 'corrida', jardim: 'pedras', chamine: 'esquerda' }, // Seu Zé
  { telhado: 'torre', varanda: 'toldo', jardim: 'lanterna', chamine: 'dupla' }, // Luna
  { telhado: 'inclinado', varanda: 'sacada', jardim: 'arbusto', chamine: 'nenhuma' }, // Theo
];

// 🌱 Histórias sem texto nos jardins (direção de arte / game design,
// 2026-12-07): cada jardim ganha UM objeto que conta quem mora ali —
// sem texto, sem placa e sem regra nova: o jogador lê a história no
// cenário. Pesquisa: environmental storytelling — "one incongruous prop
// beats a wall of debris" (um objeto deliberado lê-se como intenção;
// um monte de enfeite vira textura); Gone Home e What Remains of Edith
// Finch contam vidas inteiras por objetos; as camadas "uma vida" (quem
// mora aqui e como) e "presente" (algo ainda se mexendo). Um objeto por
// casa, no jardim da frente — por onde passa toda aproximação de
// entrega — e três deles animados (a pipa voa, a cadeira balança, o
// telescópio varre o céu), porque o movimento é o que o olho pega de
// longe. dx/dz = posição local no grupo da casa (dz vezes o `frente`
// da casa: o jardim fica sempre do lado da rua) · anim = qual movimento
// o objeto tem ('pipa' | 'balanco' | 'telescopio' | null).
const HISTORIAS_JARDIM = [
  { tipo: 'passarinho', dx: -4.4, dz: 7.8, anim: null }, // Dona Lúcia — casinha de passarinho no poste
  { tipo: 'banco', dx: -3.8, dz: 5.6, anim: null }, // Seu Tonho — banco de jardim
  { tipo: 'balanco', dx: -3.5, dz: 7.6, anim: 'balanco' }, // Vovó Nina — cadeira de balanço
  { tipo: 'bicicleta', dx: 4.2, dz: 5.6, anim: null }, // Beto — bicicleta no jardim
  { tipo: 'regador', dx: -3.9, dz: 6.2, anim: null }, // Dona Cida — regador junto à cerca
  { tipo: 'pesca', dx: 3.9, dz: 7.6, anim: null }, // Seu Zé — vara de pescar e balde
  { tipo: 'telescopio', dx: -4.2, dz: 5.6, anim: 'telescopio' }, // Luna — telescópio apontado para a lua
  { tipo: 'pipa', dx: 3.5, dz: 6.5, anim: 'pipa' }, // Theo — pipa voando sobre o jardim
];

// 🪟 Morador na janela: ao entregar um sonho, o morador da casa aparece
// na janela de cima, acena e agradece — o agradecimento vira um momento
// e os moradores finalmente ficam visíveis (até aqui só existiam por
// nome na placa do pedido especial). duracao = segundos na janela ·
// subir = segundos do pulinho de entrada (escala com overshoot) ·
// especialExtra = segundos a mais no pedido especial (o brilho fica rosa,
// como o coração da placa) · corBrilho = luz quente da janela quando o
// morador aparece. Sem luz nova e com 1 morador visível por vez: custo
// desprezível no Redmi Note 8 Pro.
const MORADOR_JANELA = {
  duracao: 2.8, subir: 0.35, especialExtra: 1.2,
  corBrilho: '#ffcf8a', corBrilhoEspecial: '#ff7ab8',
};

// 🪟 Janelas vivas — a rotina na janela (Evolução Definitiva, Fase 2,
// fatia 1, 2026-12-08): a silhueta do morador na janela de cima conta
// a rotina da casa — acordada esperando o sonho enquanto o pedido está
// pendente, dormindo depois da entrega (o aceno continua sendo o
// momento do agradecimento; a silhueta é o estado, não o momento).
// cor = azul-noite escuro, quase preto — lê-se como sombra contra a
// janela quente · corZ = o "Z" do sono, azul-claro suave · tamanhos =
// cabem no vidro 1,5×1,7u (acordado em pé, dormindo deitado na metade
// de baixo) · intervaloZ/duracaoZ/subidaZ = o ritmo do "Z" (um a cada
// 4s, 2,5s subindo 1,1u com fade) · respiracao = balanço da silhueta
// acordada (u) · afastamento = quanto a silhueta sai da parede (fora
// do vidro a +0,10 e da cruzeta a +0,13, dentro do plano do morador
// que acena a +0,30 — sem z-fight com nenhum dos dois).
const JANELA_ROTINA = {
  cor: '#232c4a', corZ: '#cfe6ff',
  larguraAcordado: 0.95, alturaAcordado: 1.5,
  larguraDormindo: 1.35, alturaDormindo: 0.62,
  tamanhoZ: 0.5,
  intervaloZ: 4, duracaoZ: 2.5, subidaZ: 1.1,
  respiracao: 0.03, afastamento: 0.18,
};

// Noite de Lua Cheia: a Noite 4 da campanha é sempre de lua cheia e, na
// Noite Infinita, a lua cheia volta a cada 4 ondas. Ideia da pesquisa de
// fases da lua e eventos noturnos (Wonder Village "Night & Cozy": a lua
// cheia traz noites especiais com recompensas maiores; Fisch: eventos
// raros da noite quebram a rotina da partida; Cat Mail Co.: a noite
// revela coisas que o dia esconde): a lua cheia é risco e recompensa —
// o céu fica mais claro, a lua maior e mais brilhante, as entregas
// valem 50% a mais, mas os Comedores voam 10% mais rápido.
// aCadaOnda = de quantas em quantas ondas da Infinita a lua cheia volta
// · bonus = multiplicador do ganho das entregas na lua cheia ·
// velComedor = multiplicador da velocidade dos Comedores na lua cheia ·
// escalaLua = quanto a lua (e o halo dela) cresce no céu ·
// luzLua = multiplicador da intensidade da luz da lua ·
// ceu = cor do céu da noite de lua cheia (um pouco mais claro que o normal).
const LUA_CHEIA = {
  aCadaOnda: 4, bonus: 1.5, velComedor: 1.1,
  escalaLua: 1.6, luzLua: 1.25, ceu: 0x141c48,
};

// 🌌 Passe de luz e céu (visual): tone mapping ACES, céu em gradiente,
// lua com crateras e halo, estrelas que cintilam, janelas com variação
// de luz e poças de luz sob os postes. Tudo barato para o Redmi Note 8
// Pro: sem bloom/composer, sem luz nova — 1 domo, 1 camada extra de
// estrelas, 16 círculos no chão e 3 materiais de janela a mais.
// exposicao = toneMappingExposure do ACES · luzAmbiente = base da luz
// hemisfério (compensa o ACES escurecer os meios-tons) · ceu = paradas
// do gradiente (topo/meio/horizonte) por modo e na alvorada.
const VISUAL = {
  exposicao: 1.15,
  luzAmbiente: 0.65,
  ceu: {
    normal: { topo: 0x0b1030, meio: 0x14264a, horizonte: 0x3a2a4a },
    luaCheia: { topo: 0x141c48, meio: 0x1d3260, horizonte: 0x4a3550 },
    // 🌕 Lua Vermelha (2026-12-07): a noite de sangue — o zênite
    // continua índigo (a escuridão é azul, nunca preta), mas o meio
    // vira vinho escuro e o horizonte sangra vermelho quente. A luz
    // quente contra o azul profundo continua valendo: o vermelho é
    // calor, não escuridão.
    luaVermelha: { topo: 0x140a24, meio: 0x3a1626, horizonte: 0x7a2a30 },
    // 🌑 Noite sem Lua (2026-12-08): o 6º evento — a lua some e a noite
    // fica mais escura que a comum, mas a escuridão continua azul,
    // nunca preta: o zênite desce um tom, o meio escurece e o horizonte
    // apaga o calor da alvorada. As estrelas compensam: sem lua, elas
    // brilham mais forte (o brilho vive no loop, não aqui).
    semLua: { topo: 0x080b22, meio: 0x101a38, horizonte: 0x2c2340 },
    alvorada: { topo: 0x7a4a5e, meio: 0xa86a58, horizonte: 0xcf7a52 },
    // ☀️ O Dia (Evolução Definitiva, Fase 1 — fatia 1, 2026-12-08): a
    // manhã depois da noite — céu azul claro de manhã com o horizonte
    // ainda quente do amanhecer (o sol nasceu, mas a noite acabou de
    // passar). A escuridão azul vira azul claro — nunca preto, nunca
    // branco. O modo é escolhido por aplicarCeuModo quando emDia.
    dia: { topo: 0x4f9fe0, meio: 0x8ec8f0, horizonte: 0xffd9a0 },
    // 🌇 Entardecer (Evolução Definitiva, Fase 5 — fatia 3, 2026-12-08):
    // o céu entre o dia e a noite, quando o sol se põe — o zênite fica
    // azul-violeta profundo (a escuridão é azul, nunca preta), o meio
    // vira vinho e o horizonte queima laranja. Não é um modo que o
    // aplicarCeuModo escolhe: é a parada do meio do pôr-do-sol (o
    // atualizarEntardecer interpola dia → entardecer → noite).
    entardecer: { topo: 0x2a1b4a, meio: 0x6b2d4e, horizonte: 0xe86a3c },
  },
  lua: { raio: 6, halo: 30, opacidadeHalo: 0.5,
    // 🌕 Lua que atravessa o céu (2026-12-07): a lua nasce no leste,
    // sobe até o meio da noite e se põe no oeste — o céu vira o relógio
    // da noite (pesquisa: wiki.sasgaming.net/wiki/Minecraft:Moon — a lua
    // nasce no leste e atravessa o céu para o oeste conforme a noite
    // passa, e o jogador lê o tempo nela; issazbb.artstation.com — a
    // rotação da lua é mapeada do tempo da noite). O arco é um
    // semicírculo no plano z fixo: x vai de +arco.x (leste, nascendo) a
    // −arco.x (oeste, se pondo) e y sobe de yBase até yTopo no meio da
    // noite. A distância ao centro fica entre ~146u e ~175u, dentro do
    // domo de 190u. A escala (lua cheia) e a cor (lua vermelha) são de
    // outros sistemas e não mudam aqui.
    arco: { x: 135, yBase: 18, yTopo: 96, z: -110 } },
  estrelas: { camadaA: 300, camadaB: 120 },
  pocaLuz: { raio: 3.0, opacidade: 0.10 },
};

// ☀️ O Dia (Evolução Definitiva, Fase 1 — fatia 1, 2026-12-08): depois
// de completar uma noite da campanha (Noites 1–3), o resumo oferece
// "☀️ VER O DIA" e o bairro amanhece — céu diurno, sol, luz cheia,
// sem Comedores, sem pedidos, sem relógio e sem eventos. O dia é curto
// e opcional (pular é só não tocar no botão; o fluxo da noite não muda)
// e o conteúdo dele (investigar moradores, coletar materiais, preparar
// sonhos) é das Fases 2–3 — esta fatia é só a estrutura: o dia existe,
// se vê e se voa. Referências: Don't Starve (o dia é seguro e
// produtivo; a noite é o prazo — teemo.dev), startbase.ai (um só
// relógio guia luz, eventos e feedback; keyframes de cor por fase, não
// fórmula), Mytheria (a hora muda o que se faz; a alvorada é o recomeço
// compartilhado — cobomakesgames.com), Time on Frog Island (seis fases
// com sol, névoa e cor interpolados — Steam), Firewatch free-roam
// (explorar sem objetivo nenhum, com ciclo dinâmico de 24h —
// pcgamesn.com) e Hogwarts Legacy (o controle "Esperar" troca dia/noite
// — o pulo explícito é o padrão para não prender o jogador —
// itechguides.com). nascerSeg = o amanhecer da festa vira o céu de
// dia (6s, com o sol subindo junto) · luzAmbExtra = luz ambiente cheia
// (o mesmo nível da alvorada da festa) · luzSol = a luz direcional da
// lua, recolorida de sol · corSol = sol quente, não branco · posSol = o
// sol nasce alto, do outro lado da lua · solCor/solTamanho/solPos = o
// disco do sol (sprite aditivo, 0 meshes novas).
const DIA = {
  // 🌅🌇 Amanhecer e entardecer (Evolução Definitiva, Fase 5 — fatia 3,
  // 2026-12-08): o ciclo visual dia/noite completo — o sol NASCE ao
  // entrar no dia (sobe do horizonte leste em nascerSeg segundos,
  // enquanto o céu desce da alvorada da festa ao azul do dia) e se PÕE
  // ao sair do dia (desce para o horizonte oeste em porSolSeg segundos,
  // o céu passando pelo entardecer antes da noite). O jogador voa
  // durante os dois — são ambiente, não cinemática trancada (a pausa
  // e o modo foto congelam os dois, como o resto do jogo). Antes desta
  // fatia o dia nascia com o sol já alto e fixo (o céu descia da
  // alvorada em 2s) e a saída do dia era um corte instantâneo de azul
  // para índigo — o sol nunca nascia nem se punha.
  // nascerSeg = o amanhecer dura 6s (antes transicaoSeg: 2 — curto
  // demais para o sol subir) · porSolSeg = o entardecer dura 3,5s ·
  // solNascente/solPoente = os horizontes leste e oeste do sol (o
  // mesmo arco da lua: nasce no leste, se põe no oeste) · solCorQuente
  // = o sol baixo é laranja, não dourado · solEscalaHorizonte = o sol
  // baixo parece maior, como no horizonte de verdade · porSolFaseCeu
  // = o céu vai dia → entardecer até 55% do pôr-do-sol e depois
  // entardecer → noite · nuvemEntardecer = as nuvens ficam laranja no
  // pôr-do-sol (a mesma técnica das nuvens brancas do dia).
  nascerSeg: 6,
  porSolSeg: 3.5,
  solNascente: { x: 135, y: 12, z: -60 },
  solPoente: { x: -135, y: 12, z: -60 },
  solCorQuente: 0xff8a3c,
  solEscalaHorizonte: 1.35,
  porSolFaseCeu: 0.55,
  nuvemEntardecer: { cor: 0xffb38a, opacidade: 0.85 },
  luzAmbExtra: 0.45,
  luzSol: 1.1,
  corSol: 0xfff2cc,
  posSol: { x: 60, y: 90, z: 20 },
  solCor: 0xffd76a,
  solTamanho: 42,
  solPos: { x: 80, y: 130, z: -60 },
  // 🕵️ Desejos da manhã (Fase 1, fatia 2, 2026-12-08): o dia ganha o
  // que fazer — os moradores estão acordados no jardim, cada um com um
  // balão 💭 mostrando o sonho que quer hoje à noite. Voe perto (XZ) de
  // um morador para descobrir o desejo dele (nome + tipo + estado) e
  // descobrir todos paga bonusTodos ⭐. Os desejos VIRAM os Pedidos
  // Especiais da noite seguinte: a noite honra o que o jogador
  // investigou de dia (a quantidade é a da próxima noite, em
  // ESPECIAIS.porNoite — 1 na Noite 2, 2 nas Noites 3–4 — e só valem
  // casas que terão pedido na noite, para o desejo nunca ficar sem
  // casa). emocoes = o estado visível do morador (o balão mostra o
  // emoji dele junto com o do sonho; a animação segue o estado:
  // animado pula, cansado balança devagar, preocupado vira a cabeça).
  // raioDescoberta = distância horizontal para revelar o desejo.
  desejos: {
    raioDescoberta: 10,
    bonusTodos: 5,
    emocoes: [
      { id: 'animado',    emoji: '😊', nome: 'animado' },
      { id: 'cansado',    emoji: '😴', nome: 'cansado' },
      { id: 'preocupado', emoji: '😟', nome: 'preocupado' },
    ],
  },
  // 😴 Dorminhoco diurno (Fase 1, fatia 3, 2026-12-08): o dia ganha
  // uma entrega — um morador dorme de dia (trabalha à noite) e quer
  // um sonho: o jogador carrega o sonho dele na Agência e entrega na
  // janela, como à noite, e o morador acorda descansado e acena.
  // 🕰️ (Fase 2, fatia 2): o dorminhoco é sempre um NOTURNO (turno
  // 'noite' em MORADORES — Luna, Seu Zé ou Beto) — o sorteio não pega
  // mais qualquer casa. A janela dele mostra a silhueta dormindo com
  // o "Z" durante o dia inteiro, e depois da entrega fica vazia.
  // recompensa = ⭐ fixos (sem combo, lua cheia, Oficina ou lapidado:
  // é um momento do dia, não da noite) · raioEntrega = o mesmo raio
  // da entrega da noite (casaPerto usa 7) · raioAviso = até aqui o
  // ENTREGAR avisa "chegue mais perto", como na noite · cor = azul
  // de sono, frio e calmo — o oposto do dourado quente da noite.
  dorminhoco: {
    recompensa: 15,
    raioEntrega: 7,
    raioAviso: 20,
    cor: '#7ab8ff',
  },
  // 🌅 Essências da manhã (Fase 1, fatia 4, 2026-12-08): o dia ganha
  // o que coletar — 3 essências douradas flutuam BAIXAS pelo bairro
  // (altura 2,5–4u, sobre jardins e ruas, não no alto do céu: o dia é
  // para voar baixo, perto dos moradores). Voar até uma coleta
  // (+recompensa ⭐ na hora, como um fragmento de dia) e coletar as 3
  // destrava a preparação na Oficina. quantidade = o total do dia (sem
  // respawn: 3 é o dia inteiro) · raioColeta = o mesmo do fragmento
  // (3u — o gesto de coleta é o mesmo que o jogador já conhece) ·
  // cor = dourado da manhã, o oposto do azul frio do fragmento da
  // noite, para o jogador ler "dia" sem ler texto.
  essencias: {
    quantidade: 3,
    recompensa: 2,
    raioColeta: 3,
    altura: [2.5, 4],
    cor: 0xffd76a,
    corHalo: 0xffd76a,
  },
  // 🌅 Preparação da manhã (Fase 1, fatia 4, 2026-12-08): com as 3
  // essências coletadas, a Oficina (botão 🧪 OFICINA na barra do dia)
  // deixa PREPARAR um tipo de sonho — de graça, uma só vez por dia.
  // O tipo preparado vale mult × nas entregas dele na noite seguinte
  // (só ela: o preparado expira no fimDaNoite). mult = 1,25 (+25% —
  // o bastante para a escolha pesar, sem virar outra moeda: a decisão
  // é QUAL tipo preparar — o do desejo investigado de manhã paga o
  // especial com o bônus junto — e não quantas ⭐ gastar).
  preparacao: {
    mult: 1.25,
  },
  // ☁️🐦 Céu do dia com vida (Evolução Definitiva, Fase 5, fatia 2,
  // 2026-12-08): a manhã ganhou som no ciclo anterior (tema da manhã
  // + pássaros) e o céu continua vazio — o mesmo gradiente azul, o sol
  // fixo e as 9 nuvens da noite (azul-pálido 0xdfe8ff a 0,55, desenhadas
  // para o céu escuro: de dia, contra o azul claro, elas somem). De dia
  // as nuvens ficam brancas e quentes — o MESMO material, só a cor e a
  // opacidade mudam (0 meshes novas) — e um bando de pássaros cruza o
  // céu: o corpo do canto que o jogador ouve desde a fatia 1 (o mesmo
  // padrão da coruja: o som ganha uma fonte visível no mundo). O bando
  // voa em formação solta (o líder manda, os outros seguem com desvios
  // fixos), balança de leve, bate as asas trocando duas texturas de
  // canvas e some nas bordas do céu (fade de margemSome u) antes de
  // recomeçar do outro lado — nunca some no meio do céu. Só existe de
  // dia: à noite e no menu os pássaros se escondem e as nuvens voltam
  // ao azul-pálido. nuvens.dia/noite = cor e opacidade do material das
  // nuvens decorativas em cada fase · quantidade = pássaros no bando ·
  // altura = faixa do voo (alto, acima dos telhados) · velocidade = u/s
  // da travessia · cor = silhueta escura contra o céu claro (lê-se de
  // longe, como a coruja à noite) · escala = tamanho do sprite ·
  // baterAsas = segundos por batida · margemSome = faixa de fade nas
  // bordas · limiteX = x da travessia (vai de −limiteX a +limiteX).
  nuvens: {
    dia: { cor: 0xffffff, opacidade: 0.9 },
    noite: { cor: 0xdfe8ff, opacidade: 0.55 },
  },
  passaros: {
    quantidade: 4,
    altura: [30, 42],
    velocidade: [6, 9],
    cor: '#3a3348',
    escala: 2.2,
    baterAsas: 0.28,
    margemSome: 12,
    limiteX: 100,
  },
};

// 💧 Reflexos na rua molhada (2026-12-07): na chuva, o asfalto molhado
// reflete a luz quente dos postes — um risco alongado no chão sob cada
// poste, na direção da rua. Sem SSR nem espelho de verdade (caro demais
// no celular do Isaac): é a luz "emprestada" do poste, desenhada no chão
// com o mesmo brilho radial da luz do sonho, esticado ao longo da rua
// (pesquisa: thequickstories.com — o reflexo falso é baixar a rugosidade
// e "mentir" de onde vem a luz; andersonmancini.dev — sem SSR, a rua
// molhada se faz com um brilho suave sobre o asfalto). O reflexo some
// junto com a lâmpada quando o Comedor apaga o poste e volta ao
// reacender — inimigo × ambiente × visual no mesmo gesto. Só existe com
// chuva (noites 2, 3 e 4 e Infinita têm chuva; a Noite 1 é seca).
const REFLEXOS = {
  cor: '#ffb45c', // mesma cor quente da poça de luz
  opacidadeMax: 0.30, // com chuva cheia (intensidade 1); a noite multiplica
  comprimento: 12, // ao longo da rua (eixo X, como os 16 postes)
  largura: 1.6,
  altura: 0.07, // acima da poça de luz (0,06) e das poças de chuva (0,05)
  tremor: 0.12, // respiração da opacidade (±12% — a chuva deixa o brilho vivo)
  tremorVel: 1.4, // rad/s do tremor
  fade: 3, // velocidade do fade (lerp por segundo)
};

// 💡 Comedores apagam postes: o Comedor apaga a luz do poste por onde
// passa (a poça de luz some e a lâmpada escurece) e voar perto reacende.
// Ideia da pesquisa de luz e sombra como mecânica (newscans.com: a luz
// vira recurso interativo e a escuridão tira informação sem combater;
// A Plague Tale: a dualidade luz/escuridão molda a navegação; Darkshaper:
// os NPCs reagem a uma luz apagada): a luz apagada é o sinal legível de
// onde o perigo esteve, e reacender é uma decisão pequena com recompensa
// clara — nunca uma punição. apagarDist = distância 3D do Comedor à
// lâmpada para apagar · reacenderDist = distância 3D do jogador à
// lâmpada para reacender · apagarRecarga = ms por Comedor entre um
// poste apagado e o próximo (a escuridão se espalha aos poucos, em vez
// de apagar o bairro todo de uma vez) · recompensa = ⭐ na primeira vez
// que cada poste é reacendido por noite (na Infinita, por corrida —
// reacender de novo o mesmo poste não paga, para não virar fazenda de
// ⭐) · fade = segundos do apagar/acender · lampadaApagada = brilho
// que resta na lâmpada apagada (um fio de luz, nunca preto total).
const POSTES = {
  apagarDist: 4, reacenderDist: 6, apagarRecarga: 8000,
  recompensa: 1, fade: 0.5, lampadaApagada: 0.05,
};

// 🪟 Janelas que escurecem com o perigo (2026-12-07): quando um Comedor
// está caçando, as janelas acesas das casas perto dele escurecem — os
// moradores se escondem e o bairro prende a respiração. A luz do bairro
// passa a ler a caçada (pesquisa: telegraphing — gamedesign.guide e
// appscale.blog: a mudança no ambiente é um canal de telegraph, e os
// telegraphs mais fortes combinam 2+ canais; newscans.com: a escuridão
// cria tensão sem combate, porque tira informação). A casa do pedido
// atual e a do morador acenando ficam acesas — a janela de entrega tem
// que continuar legível — e a Agência nunca escurece (é o porto seguro).
// raio = distância XZ do Comedor caçando ao centro da casa · fator =
// emissive que resta quando escura (um fio de luz, nunca preto total —
// a escuridão é azul, nunca preta) · fade = velocidade do fade (lerp por
// segundo, mesmo padrão dos reflexos).
const JANELAS_PERIGO = {
  raio: 14,
  fator: 0.25,
  fade: 3,
};

// 🏠 O bairro acorda com as entregas (2026-12-07): cada entrega deixa a
// casa acesa — as janelas dela ficam mais quentes e uma poça de luz
// quente aparece no jardim da frente — e o bairro vai clareando com o
// jogador, entrega a entrega. O progresso da noite passa a se ler no
// mundo, sem HUD e sem texto: no fim da noite, o bairro inteiro está
// acordado. (pesquisa: Hollow Knight — "state-driven world updates": a
// ação do jogador muda o ambiente e o mundo parece vivo; thedesignlab —
// o juice confirma o que o jogador fez com luz e som; nextleveldesign —
// a luz quente é o marco que orienta sem texto.) A casa com pedido
// pendente não está acordada (ainda falta o sonho dela); a cadeia
// reabre a casa (ela ganha um pedido novo e o brilho apaga até a
// entrega da cadeia). O perigo continua valendo por cima: a casa
// acordada também escurece na caçada e volta ao brilho quente depois.
// brilho = multiplicador da emissiva das janelas da casa entregue ·
// pocaRaio/pocaOp = poça de luz quente no jardim da frente (mesmo
// padrão da poça do poste) · fade = velocidade do acordar/apagar
// (mesmo padrão do fade do perigo, ~1s até o brilho cheio).
const BAIRRO_ACORDA = {
  brilho: 1.5,
  pocaRaio: 3.4,
  pocaOp: 0.14,
  fade: 3,
};

// 🛣️ Chão e ruas com vida: o chão deixa de ser um plano liso — a grama
// e o asfalto ganham textura procedural (canvas, sem arquivo externo,
// para o jogo continuar offline), a rua transversal ganha faixas e
// calçadas como a principal, a faixa de pedestres marca o cruzamento e
// vaga-lumes do bairro dançam baixo sobre os jardins e as ruas.
// Ideia da pesquisa de guias de luz e navegação (Journey: a luz, a
// animação e a diferença de forma guiam o jogador sem ele perceber;
// Fable II: trilha dourada de luz até o objetivo; Shadow of the Tomb
// Raider: integrar a guia ao cenário em vez de pintar um caminho
// óbvio): aqui a "guia" é o próprio chão — ele passa a ter leitura,
// textura e vida, e os vaga-lumes são pontos de luz que fazem o bairro
// parecer habitado sem roubar a atenção dos marcadores de entrega.
// vagalumes = quantos vaga-lumes do bairro · vagalumeAltura = faixa de
// voo deles (baixo, sobre jardins e ruas — o jogador voa acima) ·
// vagalumeTamanho = tamanho do ponto de luz · vagalumeCor =
// verde-dourado claro, o mesmo tom do Pirilampo (brilho = magia, e o
// bairro inteiro brilha um pouco à noite).
const RUAS = {
  vagalumes: 36,
  vagalumeAltura: [0.6, 2.6],
  vagalumeTamanho: 0.55,
  vagalumeCor: 0xcfe89a,
};

// 🧭 IA dos Comedores menos previsível: a patrulha deixa de ser uma
// linha reta sem fim e a perseguição deixa de ser sempre igual.
// Ideia da pesquisa de IA de inimigos (steering behaviors: perseguição
// pura vs. interceptação com previsão do alvo — o perseguidor mira
// onde o alvo VAI estar, não onde ele está; FSM com pausa de patrulha
// — o guarda para, olha ao redor e só então escolhe o próximo ponto;
// Pac-Man: cada fantasma tem uma personalidade — um persegue direto,
// outro corta o caminho à frente): aqui o farejo é a pausa (o Comedor
// para no ponto de patrulha e gira devagar farejando o ar) e a pinça é
// a interceptação (quando 2+ Comedores perseguem juntos, o primeiro
// vai direto ao jogador e os outros miram o ponto previsto dele).
// farejoChance = chance de pausar ao chegar ao ponto de patrulha ·
// farejoMin/farejoMax = duração da pausa (s) · farejoGiro = giro do
// olhar enquanto fareja (rad/s) · pincaAntecipacaoMax = teto da
// antecipação da interceptação (s) — a previsão é dist/velPerseguição
// limitada a este teto, para não virar uma armadilha perfeita: virar
// de repente quebra a previsão e a fuga continua justa ·
// pincaLimite = onde o ponto previsto pode ficar (os limites do voo).
// A pausa nunca cega o Comedor: se o jogador chegar a menos de 20u,
// a perseguição começa na hora. Com 1 Comedor perseguindo, nada muda
// (perseguição direta, como sempre foi).
const IA_COMEDORES = {
  farejoChance: 0.45,
  farejoMin: 1.2,
  farejoMax: 2.5,
  farejoGiro: 0.9,
  pincaAntecipacaoMax: 0.9,
  pincaLimite: { x: 68, z: 46, yMin: 2, yMax: 20 },
  // 🐾 sinal do farejo: o farejo precisa se LER de longe — sem sinal, a
  // pausa do Comedor é só um vulto girando devagar e o jogador não sabe
  // se ele está distraído ou prestes a caçar (Damian Isla, Halo 2: "se
  // não se lê na tela, é como se não existisse"; datafield.dev, cap. 27).
  // cor = "?" âmbar acima da cabeça (curiosidade, não perigo — o vermelho
  // é da caçada) · altura/escala = onde e quão grande o "?" fica ·
  // inclinacao = nariz para baixo, em radianos · somAlcance = até onde o
  // farejo se ouve (só uma vez por entrada no alcance, para não virar ruído)
  sinalFarejo: { cor: '#ffcf5c', altura: 3.2, escala: 1.3, inclinacao: 0.35, somAlcance: 25 },
  // 🐾 sinal da pinça: o interceptador precisa se LER — sem sinal, os
  // dois Comedores perseguindo parecem iguais e o jogador só percebe
  // que está sendo cercado quando o segundo aparece na frente dele
  // (datafield.dev, cap. 27: "role assignment" — engager vs flanker —
  // e "show the player what the AI sees"; calculator-toolbox.com:
  // "prefer visible intent to hidden optimality"). "!" laranja é o
  // alerta (ele está cortando o seu caminho), distinto do "?" âmbar
  // da curiosidade e do vermelho da caçada · altura/escala = onde e
  // quão grande o "!" fica (mesma altura do "?", porque os dois nunca
  // coexistem: a caçada cancela o farejo). Sem som novo: o rugido já
  // avisa quando a perseguição começa.
  sinalPinca: { cor: '#ff9a3d', altura: 3.2, escala: 1.3 },
};

// 👹 Personalidades dos Comedores: cada Comedor tem um jeito próprio
// de caçar — Pac-Man: cada fantasma tem uma personalidade (Blinky
// persegue direto, Pinky corta o caminho à frente, Inky flanqueia
// pelo outro lado do Caçador, Clyde recua quando chega perto demais;
// theartofcode.io, harlepengren.com) e a personalidade se LÊ na cor
// dos olhos e dos chifres (usecaddie.app: "distinct personalities
// make AI characters readable" — a IA boa é a que o jogador consegue
// ler e prever). Antes, todos os Comedores eram iguais e o papel na
// caçada vinha do índice entre os que perseguiam (o 1º ia direto, os
// outros interceptavam) — o jogador não sabia quem era quem e o papel
// mudava quando o 1º desistia. Agora o papel é da personalidade e não
// muda no meio da caçada: o Caçador vai direto sempre, o Emboscador
// corta o caminho sempre, o Volúvel flanqueia e o Tímido recua.
// ordem = quem nasce em cada índice da noite (i % ordem.length):
// Noite 2 tem 1 (Caçador), Noite 3 tem 2 (+ Emboscador), Noite 4 tem 3
// (+ Volúvel); a Infinita chega ao Tímido (4º) e ao 2º Caçador (5º).
// O Alfa é Caçador: caça direto sempre (antes, ele interceptava quando
// não era o 1º a perseguir — e não investia nessa hora; agora a
// investida dele vale sempre que ele caça, porque o papel dele é
// direto por desenho).
// corOlho/corChifre = a cor que identifica a personalidade de longe
// (o Caçador mantém o vermelho de sempre) · medoDist/medoDuracao/
// medoRecarga = o Tímido recua quando chega a menos de medoDist do
// jogador (medoDuracao segundos fugindo em velocidade de patrulha) e
// só se assusta de novo depois da recarga — no meio, ele caça direto
// e pode roubar, então o medo é uma janela, não uma imunidade.
const PERSONALIDADES = {
  ordem: ['cacador', 'emboscador', 'voluvel', 'timido'],
  cacador: { nome: 'Caçador', corOlho: 0xff2233, corChifre: 0x8a7fd0, descricao: 'Persegue você direto, sem desviar.' },
  emboscador: { nome: 'Emboscador', corOlho: 0xff9a3d, corChifre: 0xff9a3d, descricao: 'Corta o seu caminho, mirando onde você vai estar.' },
  voluvel: { nome: 'Volúvel', corOlho: 0x4ad8ff, corChifre: 0x4ad8ff, descricao: 'Flanqueia pelo outro lado do Caçador — vem de onde você não olha.', flancoDist: 20 },
  timido: { nome: 'Tímido', corOlho: 0xffd94a, corChifre: 0xffd94a, descricao: 'Chega perto, se assusta e foge — mas volta mais corajoso.', medoDist: 10, medoDuracao: 3, medoRecarga: 4 },
};

// Estrela Cadente: evento-surpresa no céu — de tempos em tempos, uma
// estrela cadente cruza o bairro; voar até a cabeça dela dá +10 ⭐.
// Ideia da pesquisa de "surprise & delight": momentos inesperados no
// meio da partida quebram a previsibilidade e dão motivo para olhar o
// céu. recompensa = ⭐ ao coletar · raioColeta = distância da cabeça
// da estrela para coletar · primeiraEspera/espera = intervalos (ms)
// até a primeira estrela e entre uma estrela e a próxima · velocidade
// = u/s do voo da estrela · altura = faixa de altura do cruzeiro
// (20–24: o jogador voa no máximo a y=20 e o raio de coleta é 4.5,
// então a estrela nasce sempre ao alcance — ela ainda desce enquanto
// cruza o céu, mergulhando em direção ao horizonte).
const ESTRELA_CADENTE = {
  recompensa: 10, raioColeta: 4.5,
  primeiraEspera: [18000, 35000], espera: [22000, 40000],
  velocidade: 24, altura: [20, 24],
};

// Minimapa: janela redonda no HUD com o bairro visto de cima (norte
// para cima). Ideia da pesquisa de design de minimapa/HUD: mostrar só
// o que ajuda a decidir para onde ir — onde você está, para onde olha
// e onde estão os pedidos — num canto fixo, fora do meio da tela
// (gamedeveloper: minimapa no canto superior direito, norte para cima;
// cobomakesgames: ícones com tamanho fixo, jogador como seta).
// tamanho = px do canvas (o CSS pode encolher em telas pequenas) ·
// metadeX/metadeZ = metade do bairro mostrado (o bairro cabe inteiro:
// o voo vai até x=±68, a Agência fica em x=-52; z=±46 de voo) ·
// fundo/borda = cores do vidro do minimapa.
// Fragmentos de Sonho: pedacinhos de sonho que brilham soltos no céu da
// noite — voar até eles dá +1 ⭐ cada. Ideia da pesquisa de colecionáveis
// e ímã (Game Feel Library / sharik.fr: o pickup voa até você, toca um
// som e explode em faíscas; Vampire Survivors: o raio do ímã é um
// atributo que o jogador melhora na loja). quantidade = quantos flutuam
// por vez no céu · recompensa = ⭐ por fragmento · raioColeta = distância
// para coletar · respawn = intervalo (ms) até nascer outro no lugar do
// coletado · altura = faixa de altura do voo dos fragmentos (o jogador
// voa de y=1.6 a y=20, então sempre estão ao alcance).
const FRAGMENTOS = {
  quantidade: 8, recompensa: 1, raioColeta: 3,
  respawn: [6000, 10000], cor: '#7fe7ff', altura: [5, 18],
};

// Correntes de Sonho: colunas douradas de ar ascendente no céu da
// noite — voar dentro de uma empurra o jogador para cima e recarrega
// o turbo bem mais rápido. Ideia da pesquisa de térmicas/updrafts em
// jogos de voo (Windmancer: "See the air — gold where air rises";
// Aether Wings: updrafts dão um impulso suave se você escolher bem o
// caminho; Steady Wings: ler o céu antes dele chegar): a corrente
// cria uma decisão de rota no meio do voo — vale a pena desviar para
// pegar carona no ar? quantidade = colunas por noite · recompensa = ⭐
// na primeira vez em cada corrente na noite (entrar de novo na mesma
// não paga de novo, mas o empurrão e a recarga continuam valendo) ·
// raio = distância horizontal do centro para estar "dentro" ·
// altura = faixa vertical da coluna (2–20 cobre o voo todo) ·
// elevacao = aceleração para cima dentro da corrente (u/s²) ·
// recargaTurbo = segundos para encher o turbo dentro da corrente
// (fora dela são 4s) · pontos = partículas douradas subindo na coluna ·
// dwell = ms dentro da mesma corrente para a recompensa pagar: a
// corrente se cavalga, não se atravessa — um voo reto a 13,5 u/s leva
// 0,74s para cruzar os 10u de diâmetro, então 0,6s paga o cruzamento
// normal sem pagar um teletransporte que caia dentro da coluna.
// tolerancia = ms fora da coluna sem perder o progresso da cavalgada:
// o "coyote time" da corrente (pesquisa 2026-12-07 — paxl.co,
// ignarts.dev, marty64.net: perdão invisível que faz o jogo parecer
// justo; o jogador não percebe quando ajuda, só sente que não foi
// roubado duas vezes). Um empurrão de roubo (6u) tira o jogador da
// coluna no meio da cavalgada — sem tolerância, o roubo levava o sonho
// E os 600ms; com ela, voltar em até 1,5s mantém o que já foi cavalgado.
// deriva = a corrente vaga devagar ao redor da âncora (órbita circular,
// raioMax 4u, uma volta em ~50s — ~0,5 u/s, devagar o bastante para o
// jogador acompanhar voando e rápido o bastante para o céu mudar de
// noite para noite; pesquisa 2026-12-07 — Windmancer: "See the air —
// gold where air rises"; gamecrew.ai: térmicas se leem no céu e o
// jogador aprende a ler o ar em vez de decorar o mapa; Project
// Feathers: "Thermals gave the landscape invisible structure"). A
// órbita é validada no nascimento (8 amostras livres de colisão, de
// janelas, da Agência e das outras correntes) e encolhe até 0 quando
// não há céu livre — uma corrente sem espaço para vagar fica parada,
// nunca atravessa uma casa. Cavalgar continua igual: a coluna empurra
// para cima e paga +2 ⭐, só que agora o jogador precisa acompanhar o
// tubo dourado — e o minimapa mostra o pontinho se movendo.
const CORRENTES = {
  quantidade: 3, recompensa: 2, raio: 5,
  altura: [2, 20], elevacao: 26, recargaTurbo: 1.2,
  cor: '#ffd97a', pontos: 12, dwell: 600, tolerancia: 1500,
  deriva: { raioMax: 4, periodo: 50 },
};

// 🛫 Voo Rasante: voar baixo e rápido paga ⭐ — o voo bem pilotado
// finalmente vale alguma coisa (o experiente ganha o que dominar, não
// só entregar). Ideia da pesquisa de acrobacia e voo baixo (Altitude0:
// "Acrobatic points: the game will reward players that can fly
// daringly: low flying, knife edge, rolls, loops, dives"; Wing
// Breakers: medalha por "Fly under 15 meters for 25 seconds"; Sky
// Drop: abrir o paraquedas mais baixo paga cada vez mais — quanto
// mais perto do chão, maior o prêmio; Peregrine: Apex Stoop: mergulhos
// com a velocidade valendo até 2,5x, com o aviso claro do que pagou).
// A lição comum: o risco tem que se ler (baixo + rápido, com chip
// mostrando o tempo) e o prêmio tem que ter teto — sem teto, a rua
// aberta vira fazenda. Aqui o teto é +10 ⭐ por noite (por corrida na
// Infinita, como os postes) e o feito quebra com um raspão na parede
// ou um roubo: voar rente ao telhado é o risco, não só a velocidade.
// alturaMax = entra no rasante abaixo disso (os telhados estão a ~5u,
// então 3,5u é voar ABAIXO da linha dos telhados) · alturaSai = sai
// acima disso (histerese: a flutuação idle não pisca o estado) ·
// velMin = velocidade horizontal para entrar (o cruzeiro sem turbo é
// 13,5 u/s, então dá para rasantear sem turbo — o turbo só facilita) ·
// velSai = sai abaixo disso · dwell = ms contínuos para pagar ·
// recompensa = ⭐ por rasante · tetoNoite = ⭐ por noite/corrida.
const RASANTE = {
  alturaMax: 3.5, alturaSai: 4.0,
  velMin: 12, velSai: 10.5,
  dwell: 2000, recompensa: 1, tetoNoite: 10,
};

// Anéis de Sonho: argolas douradas flutuando no céu da noite — voar
// através de uma paga ⭐ e enche o turbo na hora, e atravessar vários
// em cadeia (um logo após o outro) paga cada vez mais. Ideia da pesquisa
// de anéis de velocidade e precisão no voo (PolyGuild Adventurers:
// "Speed Rings: glide challenges and speed rings to grant temporary
// boosts and reward precision flying"; Cloudpost Pilot: voar através de
// anéis de lanterna no céu): o anel cria um alvo no céu — um motivo para
// desviar a rota e voar com precisão — e a cadeia recompensa quem emenda
// um anel no outro sem perder o ritmo.
// quantidade = anéis por vez no céu · recompensa = ⭐ do primeiro anel
// da cadeia · raio = distância 3D do centro para atravessar o anel (o
// aro tem esse raio, então estar a menos que isso do centro é estar
// dentro do buraco) · altura = faixa de altura do centro do anel (o
// jogador voa de y=1,6 a y=20, então sempre dá para atravessar) ·
// cadeiaJanela = ms entre um anel e o próximo para a cadeia continuar ·
// bonusCadeia = ⭐ extras por nível de cadeia (cadeia x2 paga +1, x3
// paga +2...) · maxCadeia = teto da cadeia · respawn = intervalo (ms)
// até nascer outro anel no lugar do coletado.
const ANEIS = {
  quantidade: 4, recompensa: 2, raio: 3.2,
  altura: [5, 18], cor: '#ffd700',
  cadeiaJanela: 8000, bonusCadeia: 1, maxCadeia: 5,
  respawn: [8000, 12000],
};

// Segredos do Bairro: estrelas douradas escondidas no bairro — atrás
// de casas, no alto do céu, nas bordas do mapa — que recompensam quem
// explora em vez de só seguir a seta-guia. Ideia 2 da análise de game
// design (2026-12-06): o bairro era cenário; o segredo cria um motivo
// para voar além da rota e olhar o céu com atenção. Não há marca no
// minimapa nem seta apontando: a estrela é pequena e dourada, e só
// "acende" (pulso mais rápido e mais forte) quando o jogador chega
// perto — a descoberta é o jogo. Não renascem na noite: são 3 por
// noite, 1 por onda na Infinita, e acabou — um segredo encontrado é
// uma conquista, não uma farm. quantidade = estrelas por noite ·
// recompensa = ⭐ por segredo · raioColeta = distância para coletar ·
// infinito = segredos por onda da Noite Infinita · altura = faixa de
// altura (o jogador voa de y=1,6 a y=20, então sempre dá para chegar) ·
// brilhoPerto = distância em que a estrela acende o brilho de perto.
const SEGREDOS = {
  quantidade: 3, recompensa: 5, raioColeta: 3.5,
  infinito: 1, cor: '#ffe9a8', altura: [6, 19],
  brilhoPerto: 15,
};

// 🌠 Eventos Noturnos Imprevisíveis: a partir da Noite 2, cada noite
// sorteia um evento no meio — Chuva de Estrelas, Comedor Alfa,
// Nevoeiro Espesso, Chuva de Meteoros, Lua Vermelha ou Noite sem Lua — para nenhuma
// noite se repetir. Ideia 3 da análise de game design (2026-12-06): o
// segundo ponto fraco do jogo era as noites se parecerem; o evento muda
// o meio da noite e obriga o jogador a adaptar o plano. Regra de ouro:
// os eventos recompensam, nunca punem — a Chuva paga por coletar, o Alfa
// paga por escapar sem roubo, o Nevoeiro paga por entregar no escuro e
// a Chuva de Meteoros paga por descer até as ruas e pegar os
// fragmentos que caem do céu; o Alfa rouba pelas regras normais (Pó do
// Sono, névoa e Bolha valem contra ele) e o nevoeiro nunca tira a
// seta-guia — pelo contrário, ela brilha mais. A Lua Vermelha é a
// exceção anunciada da regra de ouro: ela SOBE o risco (os Comedores
// voam 30% mais rápido) E a recompensa (cada entrega vale +50%) — e o
// jogador escolhe: entrega valendo mais ou se esconde até os 30s
// passarem (o evento expira sozinho; a névoa, o Pó e a Bolha valem
// contra os Comedores rápidos como sempre). Pesquisa: Terraria (a lua
// de sangue traz inimigos mais agressivos e exclusivos, e é a hora de
// farmar o que só ela dá), Hyrule Warriors: Age of Calamity (a
// Blood Moon deixa a fase mais difícil e paga armas melhores) e
// Moonscars ("enemies get harder... the game compensates by giving you
// more — a cool risk/reward system that incentivizes staying in the
// more difficult mode").
// aPartirDeNoite/aPartirDeOnda = quando os eventos começam a sortear
// (campanha e Noite Infinita) · inicioFrac = fração do tempo da noite
// que falta quando o evento começa (0,55 = 45% da noite já passou) ·
// chuva: duracao = segundos de chuva · intervalo = segundos entre uma
// estrela cadente pequena e a próxima · recompensa = ⭐ por estrela
// coletada · velocidade = u/s da queda · altura = faixa de altura do
// nascimento (o jogador voa até y=20 e o raio de coleta é 4, então
// sempre dá para alcançar) · alfa: duracao = segundos que o Alfa fica
// no céu · escala = quanto ele é maior que um Comedor normal · vel =
// multiplicador da velocidade dele (perseguição e patrulha) · bonus =
// ⭐ por escapar dele sem nenhum roubo · nevoeiro: duracao = segundos
// de névoa fechada · bonus = ⭐ extras por entrega feita no nevoeiro ·
// nevoaPerto/nevoaLonge = a névoa fecha para esses valores (normal é
// 55/150 sem chuva e 40/115 com chuva) · meteoros: duracao = segundos
// de chuva de meteoros · intervalo = segundos entre um meteoro cair e
// o próximo · recompensa = ⭐ por fragmento de meteoro coletado ·
// raioColeta = distância para coletar o fragmento caído ·
// maxFragmentos = quantos fragmentos ficam no chão ao mesmo tempo ·
// cor = laranja quente do meteoro · streaks = quantos rastros de luz
// cruzam o céu ao mesmo tempo (1 LineSegments só, como o vento).
// luaVermelha: duracao = segundos de lua de sangue · velComedor =
// multiplicador da velocidade dos Comedores (patrulha e perseguição —
// a fuga continua possível: 10,6 u/s vira 13,8 u/s, e o jogador cruza
// a 13,5 u/s sem turbo; o gatilho de 20u e o roubo não mudam) ·
// multGanho = multiplicador do ganho da entrega durante o evento
// (1,5 = +50% sobre o ganho já com dourado, lua cheia e Oficina, mas
// fora dos bônus fixos) · luaCor/haloCor/luzCor = o vermelho da lua,
// do halo dela e da luz da lua no bairro (o céu vermelho vive no
// VISUAL.ceu.luaVermelha, junto com os outros modos de céu).
const EVENTOS = {
  aPartirDeNoite: 2, aPartirDeOnda: 2, inicioFrac: 0.55,
  tipos: ['chuva', 'alfa', 'nevoeiro', 'meteoros', 'luaVermelha', 'semLua'],
  chuva: { duracao: 25, intervalo: 3, recompensa: 2, raioColeta: 4, velocidade: 6, cor: '#ffe27a', altura: [20, 24] },
  alfa: { duracao: 35, escala: 1.35, vel: 1.2, bonus: 6,
    // 👹 Investida do Alfa (2026-12-07): o Alfa é o único Comedor que
    // ataca de verdade — ele mira, trava a direção e investe em linha
    // reta, sem virar (Boss Fight Atlas: "Charge — the boss aims, locks
    // its direction, and charges forward. It cannot turn after the
    // lock"; supagamesai: "Fair boss damage is announced — a red circle
    // appears before a slam, a line appears before a dash"). mirar =
    // segundos parado, brilhando roxo, antes de investir · vel = u/s
    // da investida (a perseguição normal é ~12,7 u/s — a investida é o
    // dobro, então desviar para o lado é a resposta, não fugir em
    // linha reta) · distMin/distMax = a investida só começa nessa
    // faixa (perto demais não dá tempo de ler, longe demais não
    // alcança) · antecipacao = segundos de voo do jogador somados ao
    // ponto travado · recuperar = segundos parado depois da investida
    // (a abertura para fugir) · recarga = segundos entre uma
    // investida e a próxima · duracaoMax = teto de segurança da
    // investida · cor = roxo do brilho de mira · olhoEscala/
    // olhoEmissiva = olhos durante a mira (mais inflamados que na
    // caçada normal) · brilhoAltura = altura do brilho roxo (a mesma
    // do "?" e do "!", para os três sinais falarem a mesma língua).
    investida: { mirar: 0.8, vel: 26, distMin: 10, distMax: 30, antecipacao: 0.35, recuperar: 1.2, recarga: 7, duracaoMax: 2.5, cor: '#b678ff', olhoEscala: 1.6, olhoEmissiva: 4, brilhoAltura: 3.2 } },
  nevoeiro: { duracao: 30, bonus: 3, nevoaPerto: 10, nevoaLonge: 45 },
  // ☄️ Chuva de Meteoros (2026-12-07): o 4º evento — o céu inteiro
  // risca de meteoros e alguns CAEM de verdade: o fragmento fica
  // brilhando no chão da rua até ser coletado. É o oposto da Chuva de
  // Estrelas (que se coleta lá no alto, a y 20-24): aqui o jogador
  // precisa DESCER até o chão, onde voa baixo e perto das casas — a
  // noite muda de altitude, não só de cor. Pesquisa: Heartopia (a
  // chuva de meteoros é rara e os fragmentos ficam num lugar fixo
  // para coletar) e 99 Nights in the Forest (o céu pega fogo, os
  // meteoros caem e viram recurso) — o espetáculo é o céu riscado e
  // a recompensa é ir até onde caiu, não ficar olhando.
  meteoros: { duracao: 25, intervalo: 4, recompensa: 3, raioColeta: 3.5, maxFragmentos: 5, cor: '#ff9a3c', streaks: 40 },
  // 🌕 Lua Vermelha (2026-12-07): o 5º evento — a lua sangra e a noite
  // inteira muda de cor: o céu avermelha, a lua fica vermelha e a luz
  // dela banha o bairro de vermelho quente. Os Comedores voam 30% mais
  // rápido (perseguição E patrulha — o multiplicador vive no evento,
  // como o do Alfa, não no global) e cada entrega vale +50%. É o
  // primeiro evento com custo: o jogador decide entre entregar valendo
  // mais ou se esconder até passar. Dura 30s e expira sozinho.
  luaVermelha: { duracao: 30, velComedor: 1.3, multGanho: 1.5,
    luaCor: 0xff6a4a, haloCor: 0xff5a3c, luzCor: 0xff9a80 },
  // 🌑 Noite sem Lua (2026-12-08): o 6º evento — a noite do explorador.
  // Nenhum dos 5 eventos paga por explorar: a chuva paga no alto, os
  // meteoros no chão, o nevoeiro e a lua vermelha por entregar, o alfa
  // por escapar. Sem lua, o céu escurece, as estrelas brilham mais
  // forte e os segredos do bairro valem o dobro — o jogador decide
  // caçar segredos em vez de entregar por 30s. duracao = segundos de
  // noite sem lua · bonusSegredo = ⭐ extras por segredo coletado
  // durante o evento (5 + 5 = 10) · brilhoPertoMult = quanto o brilho
  // de perto do segredo alcança mais longe (15u → 30u) · farejoMult =
  // quanto o Pirilampo fareja mais longe (30u → 45u) · luzLuaMult =
  // quanto a luz da lua enfraquece (a lua some do céu, mas a luz não
  // pode zerar — o bairro precisa continuar legível) · estrelaMult =
  // quanto as estrelas cintilam mais forte (a opacidade é travada em
  // 1,0 — o teto achata o pico da onda, não o brilho).
  semLua: { duracao: 30, bonusSegredo: 5, brilhoPertoMult: 2,
    farejoMult: 1.5, luzLuaMult: 0.35, estrelaMult: 1.5 },
};

// Nuvens de Névoa: nuvens fofas no céu da noite onde o jogador pode se
// esconder dos Comedores. Ideia da pesquisa de esconderijos e furtividade
// (Ace Combat 8: a nuvem quebra a linha de visão e o perseguidor perde o
// alvo; Sky Pirates: mergulhar na nuvem some do radar; Yoroll "Hiding
// Spots and Exit Timing": entrar é fácil, escolher a hora certa de sair
// é o jogo): dentro da nuvem o jogador fica invisível — um Comedor em
// patrulha não começa perseguição e um perseguidor vai até onde viu o
// jogador pela última vez e desiste, voltando a patrulhar. quantidade =
// nuvens por noite · raio = distância 3D do centro para estar "dentro"
// · altura = faixa de altura do centro da nuvem (o jogador voa de y=1,6
// a y=20, então sempre dá para entrar) · perderRastroEm = ms sem ver o
// jogador até o perseguidor desistir (ou ao chegar onde viu ele pela
// última vez, o que acontecer primeiro) · cor = cor dos pontinhos no minimapa.
const NUVENS = {
  quantidade: 3, raio: 6,
  altura: [10, 14], perderRastroEm: 1200, cor: '#dfe9ff',
};

// 🛡️ Zona Segura da Agência (2026-12-08, Missão 02 Fase F): perto da
// Agência (raio em XZ do ponto de recarga), os Comedores não caçam — a
// Agência é o centro de cada viagem (carregar → entregar → voltar) e o
// jogador precisa recarregar sem um Comedor acampado na porta. A
// proteção NÃO depende da mochila: o recarregamento é automático por
// proximidade (tentarRecarregar enche a mochila no 1º frame dentro de
// 7,5u), então "mochila vazia na Agência" é um estado que dura zero
// frames no jogo de verdade — o teste provou (o nascimento nascia
// "protegido=false" com a mochila já cheia no frame 1) e a regra da
// mochila vazia foi descartada por isso. Anti-exploit: o amortecedor é
// o relógio da noite (que nunca para — acampar queima a noite) e não
// haver nada para ganhar parado lá (as entregas ficam nas casas e os
// colecionáveis já nascem longe da Agência por regra própria). A regra
// é a mesma da névoa (sem visão = sem caçada, o perseguidor perde o
// rastro), mas sem contar fuga na névoa. raio = 12u cobre toda a
// esfera de recarga (7,5u) e o nascimento (5,7u) — o jogador nasce
// protegido. Pesquisa: compendium.tallmove.com (safe rooms — o refúgio
// precisa ser marcado com clareza; o limite de permanência é não haver
// nada a ganhar parado lá) e a Agência como hub (cada viagem é um
// vai-e-volta do centro seguro).
// raio = distância XZ do ponto de recarga até a borda da zona · cor =
// dourado da Agência (a mesma luz quente do letreiro e da porta).
// 🟡 anel dourado vivo (2026-12-08): a sonda ao vivo do 4º teste real
// viu o anel pálido/cinza-esbranquiçado — a causa é a soma de três
// coisas: a cor #ffe27a é um dourado claro e pouco saturado, a
// opacidade era baixa (0,18 calmo / 0,32 protegido) e a mistura era
// normal sobre o chão escuro da noite (a 0,18, 82% do pixel é chão
// escuro — o anel vira uma mancha cinza). A correção é nas três:
// cor saturada #ffc93c, opacidade calmo 0,55 / protegido 0,75 com
// pulso ±0,12, e blending aditivo (o anel SOMA luz ao chão, como os
// halos e a luz do sonho — sobre o escuro não há como ficar cinza).
// Nada muda na regra nem no raio: só o brilho do anel.
const ZONA_SEGURA = {
  raio: 12,
  cor: '#ffc93c',
  opacidadeCalma: 0.55,
  opacidadeProtegida: 0.75,
  pulso: 0.12,
};

// 🌆 Limite do voo: o bairro termina em x=±68, z=±46 (LIM, em jogo.js),
// mas o clamp é invisível — o jogador voa até o vazio lilás e para sem
// explicação (achado do 4º teste real, 2026-12-08). A borda é uma faixa
// luminosa no chão no mesmo idioma do anel da zona segura (aditivo,
// âmbar quente — "brilho = magia"): discreta de longe, mais forte perto
// da borda, e um aviso toca uma vez por aproximação quando o clamp segura
// o jogador. Nenhuma regra muda: o clamp continua o mesmo.
// cor = âmbar quente da luz dos postes · largura = espessura da faixa
// no chão · opacidadeBase = longe da borda (sempre visível, discreta) ·
// opacidadePerto = colado na borda · raioProximidade = distância que
// acende a faixa · avisoRearme = quanto se afastar da borda para o
// aviso poder tocar de novo · msg = o texto do aviso.
const LIMITE_VOO = {
  cor: '#ffb45c',
  largura: 1.2,
  opacidadeBase: 0.30,
  opacidadePerto: 0.65,
  raioProximidade: 10,
  avisoRearme: 6,
  msg: '🌆 O bairro termina aqui — volte para as casas!',
};

// Pirilampo, o vaga-lume companheiro: um vaga-lume verde-dourado voa
// com você em todas as noites — orbita preguiçoso ao seu redor com uma
// luzinha suave e, quando um Comedor chega perto, pisca vermelho, dispara
// para o lado do perigo e avisa. Ideia da pesquisa de companheiros de voo
// (Flock: criaturas que seguem o jogador numa trilha atrás dele e se
// juntam ao bando; Pastel Glider: "wingmen" que voam em formação com
// você): um companheiro que segue com atraso e flutua, em vez de grudar
// no jogador, parece vivo — e o alerta dá um motivo para olhar para ele.
// Não muda nenhuma regra nem vale ⭐: é companhia e alerta.
// raioAlerta = distância do Comedor mais perto que dispara o aviso (o
// Comedor começa a perseguir a 20u, então 26u dá um pequeno aviso antes)
// · orbita = raio da órbita preguiçosa ao redor do jogador e altura sobre
// ele · cor/corAlerta = verde-dourado calmo e vermelho-laranja de alerta.
// 🔥 farejo de segredos (2026-12-07): o Pirilampo sente um segredo não
// coletado por perto e fica animado — halo pulsa mais rápido e forte, a
// luz cresce, as asinhas batem mais rápido. Não aponta direção nenhuma:
// é "quente/frio" sem texto, como a luz do sonho — o jogador ainda
// precisa procurar (o brilho do próprio segredo só acende a 15u). O
// aviso (som + mensagem) toca uma só vez por segredo por noite. A
// versão que apontava o segredo foi descartada duas vezes (o mistério
// morreria); a pesquisa de companheiros diz que a dica tem que ser
// opcional — aqui ela só existe quando o jogador já está explorando
// perto (Indiana Jones: o companheiro só ajuda quando pedem).
// farejo.raio = até onde ele sente o segredo (30u, o dobro do brilho
// do segredo) · farejo.haloMax/luzMax = teto do brilho e da luz quando
// o jogador está em cima do segredo (a força cresce com 1 − dist/30) ·
// farejo.batidaMult = quanto as asinhas aceleram no auge do farejo ·
// farejo.msgApos = segundos de noite antes da mensagem de texto do
// farejo poder aparecer (a abertura da noite dura 4,2s e não pode ser
// engolida por ela).
const VAGALUME = {
  raioAlerta: 26,
  orbita: { raio: 2.2, altura: 1.2 },
  cor: '#a8ff6a', corAlerta: '#ff5e3a',
  farejo: { raio: 30, haloMax: 0.5, luzMax: 1.0, batidaMult: 1.6, msgApos: 5 },
  // 🧚 Pirilampo comemora junto: a cada entrega o companheiro comemora
  // com o jogador — dá uma volta rápida ao redor dele, com as asinhas
  // mais rápidas, o halo mais forte e um chilro alegre de duas notas
  // ascendentes. A festa dele anda junto com o gesto do jogador: mesma
  // duração (0,9s normal, 1,3s grande) e mesmo nível, para os dois
  // comemorarem em sincronia — a entrega é dos dois (a pesquisa de
  // juice e de companheiros diz o mesmo: a reação compartilhada no
  // momento da vitória é o que faz o jogador sentir que o mundo viu
  // o que ele fez; charmotion.app: um estado por momento, volta ao
  // repouso ao fim do clipe e cancela na hora se outro momento
  // interromper). O alerta de perigo passa por cima (um Comedor perto
  // cancela a festa na hora) e o roubo também (o susto vale mais que
  // a festa). duracao/duracaoGrande = segundos da festa · voltas/
  // voltasGrande = voltas ao redor do jogador na festa · raioExtra =
  // o quanto a órbita abre na festa (u) · alturaExtra = o quanto ele
  // sobe no meio da volta (u) · luzMax/haloMax = brilho no auge ·
  // batidaMult = o quanto as asinhas aceleram.
  comemora: { duracao: 0.9, duracaoGrande: 1.3, voltas: 1, voltasGrande: 1.5, raioExtra: 1.2, alturaExtra: 0.5, luzMax: 1.0, haloMax: 0.5, batidaMult: 1.6 },
};

// 🧚 Personagens com vida (direção artística, item nº 2): personagem,
// Pirilampo e Comedores com animação própria — o cachecol esvoaça, os
// olhos piscam, o vaga-lume bate as asinhas e o Comedor mostra quando
// está caçando. Só movimento e proporção do que já existe: nenhuma luz
// nova, nenhuma regra nova, nenhum som novo.
// cachecol: a ponta do cachecol é uma cauda de 3 segmentos encadeados —
// a onda viaja de segmento em segmento (defasagem), com amplitude que
// cresce com a velocidade; rápido, o cachecol estica para trás
// (caimento cai de 0,25 para 0,05). segmentos = elos da cauda · comp =
// comprimento de cada elo (u) · freq = oscilações por segundo ·
// defasagem = atraso da onda entre elos (rad) · ampBase/ampVel =
// amplitude parado e o quanto a velocidade soma · velRef = velocidade
// em que a amplitude chega ao máximo.
// piscar: os olhos do jogador fecham por 0,12s a cada 2,5–5,5s
// (sorteio por piscar, para não parecer metrônomo) — um rosto que
// nunca pisca parece boneco.
// vagalume: duas asinhas translúcidas que batem rápido (30x/s) e dois
// olhinhos — ele olha para onde voa e respira (o corpo pulsa de leve
// quando calmo, e incha um pouco em alerta).
// comedor: em perseguição os olhos inflam (escala e brilho) e o corpo
// estica para a frente — a ameaça se LÊ de longe, antes do rugido; ao
// começar a perseguição ele dá um tremor curto (o rugido ganha corpo)
// e as asas batem quase 2x mais rápido.
const PERSONAGENS = {
  cachecol: { segmentos: 3, comp: 0.34, freq: 6, defasagem: 1.1, ampBase: 0.12, ampVel: 0.35, velRef: 14 },
  piscar: { duracao: 0.12, min: 2.5, max: 5.5 },
  // 🎉 Gesto de alegria na entrega: o entregador comemora — braços para
  // cima em "V", pulinho e esticada (squash & stretch), com faíscas
  // douradas ao redor dele. O giro da entrega já existia; o corpo não
  // reagia — agora reage. duracao/duracaoGrande = segundos do gesto
  // (o grande vale para dourado, relâmpago, especial, cadeia ou combo
  // x3+: a reação cresce com a importância do momento) · bracoZ = o
  // quanto o ombro gira para cima (rad) · pulso = a altura do pulinho
  // (u) · esticar = o quanto o corpo estica no auge (fração da escala).
  gesto: { duracao: 0.9, duracaoGrande: 1.3, bracoZ: 1.15, pulso: 0.3, esticar: 0.06 },
  // 😖 Reação ao roubo: o entregador SENTE quando perde o sonho — o
  // espelho do gesto de alegria (que celebra a entrega). Braços caem,
  // corpo afunda e achata (squash), com um tremor curto; o sonho
  // roubado escapa como um sopro lilás ao redor dele e o som é um
  // "tum" grave sob as notas descendentes que já existiam. Só visual e
  // sonoro: não mexe na física, nas regras nem no voo — o roubo já
  // pune (sonho, combo, ❤), a reação só mostra que doeu. Não tira o
  // controle (flinch, não stagger: o golpe aparece no corpo sem parar
  // a ação — spielerando.com). duracao = segundos da reação ·
  // bracoZ = o quanto o ombro cai (rad, negativo = para baixo) ·
  // afundar = o quanto o corpo desce (u) · achatar = o quanto o corpo
  // achata no auge (fração da escala) · tremor = a amplitude do
  // tremor lateral (u) · tremorHz = a frequência do tremor.
  reacaoRoubo: { duracao: 1.0, bracoZ: -0.9, afundar: 0.14, achatar: 0.10, tremor: 0.05, tremorHz: 34 },
  vagalume: { asaComprimento: 0.4, batida: 30, olho: 0.05, respiro: 0.06 },
  comedor: { olhoEscala: 1.35, emissivaCaca: 3.2, emissivaNormal: 2.4, esticar: 1.15, achatar: 0.92, tremorDuracao: 0.4, tremorAmp: 0.06, batidaCaca: 11, batidaPatrulha: 6 },
};

// 🎵 Música reativa à perseguição: o loop de acordes ganha uma camada
// de tensão que segue o perigo — calmo (só os acordes), alerta (um
// Comedor perto, sem perseguir) e perseguição (o pulso acelera e fica
// mais forte, como um coração). Ideia da pesquisa de música adaptativa
// (gamedeveloper.com "Building a gameplay driven soundtrack": em
// Ocarina of Time o volume de uma trilha extra sobe conforme o inimigo
// se aproxima — a música vira consciência espacial e avisa do perigo
// atrás do jogador; mowjera.com "Stealth Game Music": três estados —
// despercebido, suspeito e alerta — mesma tonalidade e andamento, a
// mudança vem da densidade e não de uma música nova): o pulso usa Lá
// (55 Hz) e Mi (82,4 Hz), raízes dos acordes da música, para entrar e
// sair sem trocar de tom ou de andamento. raioAlerta = a mesma distância
// do aviso do Pirilampo (o ouvido avisa junto com o vaga-lume) ·
// pulsoAlerta/pulsoPerseguicao = segundos entre as batidas em cada
// estado · volumeAlerta/volumePerseguicao = volume da batida (a música
// calma continua por baixo, o pulso só soma densidade).
const MUSICA_REATIVA = {
  raioAlerta: 26,
  pulsoAlerta: 1.1, pulsoPerseguicao: 0.55,
  // notas = o pulso na Noite 1 (Lá e Mi, raízes dos acordes em 220 Hz) —
  // nas outras noites o pulso é transposto pela raiz do tema da noite
  // (MUSICA_NOITES), para a tensão continuar no tom da música.
  notas: [55, 82.41],
  volumeAlerta: 0.05, volumePerseguicao: 0.09,
};

// 🎵 Música por noite (2026-12-07): cada noite tem seu tema — a mesma
// progressão de 4 acordes do loop que já existe (Lá menor, em 220 Hz),
// transposta para a raiz da noite, com andamento e volume próprios, e
// um sino agudo por cima só na lua cheia. Ideia da pesquisa de música
// adaptativa por área (Temtem, gamedeveloper.com: cada lugar tem seu
// tema, com uma intro curta na chegada e melodias alternadas sobre a
// mesma progressão, para a música não cansar sem virar outra música;
// Meltwise, itch.io: cada área com seu som — antes era um só tema
// tocado mais alto e mais rápido; Spore: as regras escrevem as notas
// dentro de escalas e modos, e a fase muda o instrumento e o tom): o
// tema é o mesmo motor, não uma música nova — por isso o pulso da
// tensão (MUSICA_REATIVA) transpõe junto, pela mesma raiz, e nunca sai
// do tom. A Noite 1 é o tema de hoje, intacto (o tema de casa, que
// volta no menu) — as outras noites são variações dele: a Noite 2
// desce um tom e fica mais lenta e baixa sob a chuva; a Noite 3 sobe
// e acelera; a Noite 4 (lua cheia) é a mais rápida e ganha o brilho;
// a Infinita desce e empurra sem parar. raiz = a tônica do tema (Hz;
// a razão raiz/220 transpõe o loop inteiro) · intervalo = milissegundos
// entre um acorde e o próximo (o andamento da noite) · volume = volume
// por nota do acorde (a oitava abaixo usa 2/3 dele) · brilho = um sino
// agudo (a nota mais alta do acorde ×2) por cima de cada acorde.
// ☀️ O dia tem tema próprio: a mesma progressão de 4 acordes, na raiz
// do dia (Dó, 261,63 Hz — mais clara que o Lá 220 da noite), com o
// andamento um pouco mais desperto que o da Noite 1 (3800 ms contra
// 4000 ms) e o volume leve, como o dela. O pulso da tensão transpõe
// junto pela mesma raiz (não importa de dia: não há Comedores e a
// tensão é 0) — e, como o tema não é uma noite, ele não passa por
// definirMusicaNoite (que trava noite|0 em 1..4): quem o põe é
// definirMusicaDia (Audio3).
const MUSICA_NOITES = {
  1: { nome: 'Primeira Noite', raiz: 220, intervalo: 4000, volume: 0.045, brilho: false },
  2: { nome: 'Noite de Chuva', raiz: 196, intervalo: 4600, volume: 0.038, brilho: false },
  3: { nome: 'Noite de Vento', raiz: 246.94, intervalo: 3600, volume: 0.045, brilho: false },
  4: { nome: 'Noite de Lua Cheia', raiz: 220, intervalo: 3400, volume: 0.05, brilho: true },
  infinito: { nome: 'Noite Infinita', raiz: 174.61, intervalo: 3200, volume: 0.05, brilho: false },
  dia: { nome: 'Manhã no Bairro', raiz: 261.63, intervalo: 3800, volume: 0.04, brilho: false },
};

// 🌙 Sons da noite: a paisagem sonora da noite — uma cama de grilos
// contínua e baixa, por baixo da música, e o pio distante de uma coruja
// em intervalos irregulares (nunca o mesmo duas vezes). Ideia da
// pesquisa de ambiência (spritepilot.com: uma ambiência é uma cama +
// sons isolados em intervalos aleatórios — o ouvido aprende um loop
// repetido, mas não um chamado que nunca cai no mesmo lugar; itch.io
// "Procedural Wildlife": grilos em trens de pulso, coruja em formante
// grave, tudo sintetizado, sem gravação; zaghaghi.github.io "A forest
// never recorded": cada chamado sorteia tom, notas, distância e lado —
// um cuco que repete igual 3 vezes vira efeito sonoro, não bicho).
// grilosVolume = volume da cama (baixo de propósito: fica por baixo dos
// acordes, que usam 0,045 por nota) · grilosChuva = com chuva os grilos
// cantam mais baixo (a chuva cobre o som deles) · corujaMin/Max =
// segundos entre um pio e o próximo (sorteado a cada vez) ·
// corujaChuva = com chuva a coruja pia menos (o intervalo multiplica).
const SONS_NOITE = {
  grilosFreq: 4200,
  grilosPulso: 18,
  grilosVolume: 0.012,
  grilosChuva: 0.5,
  corujaFreq: 380,
  corujaVolume: 0.05,
  corujaMin: 18, corujaMax: 45,
  corujaChuva: 1.5,
};

// ☀️ Sons do dia: a paisagem sonora da manhã — os pássaros no lugar
// da coruja. De dia os grilos calam e a coruja dorme: o que canta é o
// pássaro, em trinados curtos e agudos, em intervalos irregulares
// (nunca o mesmo duas vezes — o mesmo princípio do pio da coruja).
// passaroMin/Max = segundos entre um trinado e o próximo (sorteado a
// cada vez) · passaroVolume = volume de cada nota do trinado ·
// passaroFreqMin/Max = a frequência inicial do trinado (sorteada —
// cada nota sobe ~6–12% em relação à anterior, como um pássaro de
// verdade, que nunca repete o mesmo canto duas vezes).
const SONS_DIA = {
  passaroMin: 8, passaroMax: 25,
  passaroVolume: 0.05,
  passaroFreqMin: 2400, passaroFreqMax: 3400,
};

// ⚡ Trovão distante nas noites de chuva (2026-12-07): a tempestade
// ganha voz e luz — de tempos em tempos um relâmpago distante ilumina
// o horizonte e, 1–3s depois (a luz viaja mais rápido que o som), um
// trovão grave rola por baixo da chuva. Pesquisa: bgm.cotorano.com
// "Weather Ambience in Games" (trovão distante = one-shots a cada
// 15–60s, com cauda grave longa; o clarão vem antes do som, com atraso
// de ~1s para perto e mais para longe; nunca o mesmo som duas vezes
// seguidas) e o mod Night City Thunderstorms (a tempestade é 30% das
// chuvas; intervalos irregulares, nunca metrônomo). Fotossensibilidade:
// o clarão é um levantamento SUAVE do céu (nunca tela branca, nunca
// estrobo — um evento a cada 25–60s, dois pulsos lentos, pico modesto,
// mais forte no horizonte, onde o relâmpago cai longe). Só existe com
// chuva (Noites 2–4 e Infinita); a Noite 1 é seca e silenciosa.
// intervaloMin/Max = segundos entre um trovão e o próximo (sorteado a
// cada vez) · primeiroMin/Max = quando cai o primeiro da noite ·
// atrasoSomMin/Max = segundos entre o clarão e o estrondo · duracaoSom
// = segundos do estrondo · volume = ganho do ruído grave · corClarao =
// para onde o céu clareia no pico · horizonte/meio/topo = quanto cada
// parada do gradiente levanta no pico · luzExtra = quanto a luz
// ambiente sobe no pico · flashDuracao = segundos do clarão.
const TROVAO = {
  intervaloMin: 25, intervaloMax: 60,
  primeiroMin: 12, primeiroMax: 30,
  atrasoSomMin: 1, atrasoSomMax: 3,
  duracaoSom: 2.5, volume: 0.22,
  corClarao: 0xb9ccff,
  horizonte: 0.45, meio: 0.25, topo: 0.12,
  luzExtra: 0.18, flashDuracao: 0.9,
};

// 🦉 Coruja do bairro: uma coruja de verdade pousa nos telhados — ela
// é o corpo do pio dos Sons da noite: quando a coruja pia, é ELA que
// você ouve (a cabeça inclina para cima e o bico abre no mesmo
// instante do "hu-hu"). Ela vive a vida dela: vira a cabeça para os
// lados, pisca, e quando o jogador chega perto levanta voo e pousa
// noutro telhado — como os bichos do devlog de Ghosthold (itch.io:
// "approach too closely and they flee... the woods settle again when
// they feel safe") e de Red Dead Redemption 2 (o animal reage e volta
// à rotina — o encontro é uma interrupção na vida dele, não um show
// para o jogador). Só mundo vivo: não vale ⭐, não tem regra nova e
// não atrapalha entrega nenhuma (ela foge antes de você chegar).
// raioFuga = a que distância o jogador assusta a coruja · vooDuracao =
// segundos do voo de telhado a telhado · vooAltura = altura do arco
// acima do telhado mais alto · graca = segundos sem fugir de novo
// depois de pousar (para não pingar de telhado em telhado se o jogador
// ficar parado embaixo dela) · giroCabeca = quanto a cabeça vira para
// os lados · giroMin/Max = segundos entre uma virada e outra ·
// pioDuracao = quanto dura o gesto do pio · batida = batidas de asa
// por segundo no voo · distPoleiro = o poleiro novo precisa ficar a
// pelo menos isto do jogador (na prática qualquer outra casa já está
// a 22u ou mais — a regra só protege o 1º poleiro da noite, perto da
// Agência, onde o jogador nasce).
const CORUJA = {
  raioFuga: 8,
  vooDuracao: 1.6,
  vooAltura: 3.5,
  graca: 2.5,
  giroCabeca: 0.6,
  giroMin: 3, giroMax: 7,
  pioDuracao: 0.9,
  batida: 9,
  olhosCor: 0xffb347,
  distPoleiro: 12,
};

// 🔦 LUZ DO SONHO — o sonho carregado na mochila brilha: um halo na
// cor do sonho ao redor do jogador e uma poça de luz no chão abaixo
// dele. Não é uma terceira seta: é presença (a carga ganha corpo, o
// jogador sente o sonho que carrega) e proximidade — quanto mais
// perto da casa certa, mais forte a luz ("quente/frio" sem texto).
// A pesquisa de luz como guia (GameDev Academy: a luz atrai o olhar
// sem quebrar a imersão; "use lighting to guide the player" — John
// Romero; vgleaks: uma luz quente ao longe parece segura e importante)
// diz que a luz funciona quando é sutil e constante, não quando grita:
// por isso o brilho mínimo nunca some (a mochila carregada sempre
// brilha um pouco) e o máximo só chega colado na casa. distMax = a
// distância onde o brilho bate no mínimo · opMin/opMax = opacidade do
// halo (longe → perto) · raioMin/raioMax = tamanho do halo (u) ·
// pocaRaioMin/Max e pocaOpMin/Max = a poça de luz no chão (o mesmo
// padrão das poças dos postes) · respiracao = o brilho respira
// devagar, como o orbe do marcador · yHalo = altura do halo sobre o
// jogador. Sem PointLight nova (a luz do jogador já existe, da
// Lanterna Lunar): só um sprite aditivo e um círculo no chão —
// custo desprezível no Redmi Note 8 Pro, 1 mesh a mais na cena.
const LUZ_SONHO = {
  distMax: 60,
  opMin: 0.10, opMax: 0.55,
  raioMin: 2.2, raioMax: 4.5,
  pocaRaioMin: 2.0, pocaRaioMax: 4.0,
  pocaOpMin: 0.05, pocaOpMax: 0.22,
  respiracao: 0.06,
  yHalo: 0.2,
};

const MINIMAPA = {
  tamanho: 132, metadeX: 76, metadeZ: 54,
  fundo: 'rgba(10, 16, 48, 0.72)', borda: '#8a7fd0',
};

// Noite Infinita: modo sem fim, desbloqueado ao completar as 4 noites.
// Ondas de 8 entregas no bairro grande da Noite 4; a cada onda, +1
// Comedor (até o máximo), +6 de velocidade e vento com direção sorteada.
// A corrida tem 3 vidas (❤): cada roubo de Comedor tira 1 vida; com 0
// vidas — ou quando o sol nasce no meio de uma onda — a corrida acaba e
// os pontos viram recorde. bonusOnda = moedas extras ao fechar uma onda.
const INFINITO = {
  entregas: 8, tempo: 140, comedoresBase: 3, comedoresMax: 5,
  velBase: 88, velPorOnda: 6, vento: 6, chuva: 0.5, vidas: 3, bonusOnda: 10,
};

// custos por nível: índice 0 = preço do Nv2, índice 1 = preço do Nv3
const LOJA = {
  mochila: {
    nome: 'Mochila de Sonhos', max: 3, custos: [30, 70],
    desc: nv => ['Carrega 3 sonhos', 'Carrega 5 sonhos', 'Carrega 8 sonhos'][nv - 1],
    valor: nv => [3, 5, 8][nv - 1],
  },
  asa: {
    nome: 'Asa Veloz', max: 3, custos: [25, 60],
    desc: nv => ['Velocidade normal', 'Voa 25% mais rápido', 'Voa 50% mais rápido'][nv - 1],
    valor: nv => [1, 1.25, 1.5][nv - 1],
  },
  po: {
    nome: 'Pó do Sono', max: 3, custos: [40, 80],
    desc: nv => ['Sem pó ainda', 'Congela Comedores 3s · 1 uso/noite', 'Congela Comedores 3s · 2 usos/noite'][nv - 1],
    valor: nv => [0, 1, 2][nv - 1], // usos por noite
  },
  // Lanterna Lunar: aumenta o raio da luz do jogador e revela os Comedores
  // com um sinal vermelho pulsante sobre o Comedor (Nv.3 cobre o bairro
  // todo) — e com um pontinho vermelho no minimapa. Sem lanterna, o
  // Comedor não aparece no mapa: a lanterna continua valendo a pena.
  lanterna: {
    nome: 'Lanterna Lunar', max: 3, custos: [35, 75],
    desc: nv => ['Luz fraca ao redor de você', 'Luz maior (raio 20) · revela Comedores a até 26u', 'Luz grande (raio 28) · revela Comedores a até 80u'][nv - 1],
    valor: nv => [13, 20, 28][nv - 1], // raio da luz do jogador
    revela: nv => [0, 26, 80][nv - 1], // distância em que o Comedor ganha sinal vermelho
  },
  // Ímã de Sonhos: atrai os Fragmentos de Sonho de longe — o fragmento
  // dentro do raio voa até o jogador (cada vez mais rápido conforme se
  // aproxima, o "snap" final é onde mora o prazer do ímã) e é coletado
  // ao chegar perto. Nv.1 não atrai nada: só coleta ao voar por cima.
  ima: {
    nome: 'Ímã de Sonhos', max: 3, custos: [45, 90],
    desc: nv => ['Coleta fragmentos a até 3u', 'Atrai fragmentos a até 7u', 'Atrai fragmentos a até 12u'][nv - 1],
    valor: nv => [3, 7, 12][nv - 1], // raio do ímã (u)
  },
  // Bolha de Sonho: escudo temático — uma bolha de sonho envolve o
  // jogador e estoura no lugar dele quando um Comedor tenta roubar:
  // o sonho fica, o combo não zera e, na Noite Infinita, não perde ❤.
  // As cargas valem por noite (e recarregam a cada onda da Infinita,
  // como os usos do Pó do Sono).
  bolha: {
    nome: 'Bolha de Sonho', max: 3, custos: [40, 80],
    desc: nv => ['Sem bolha ainda', 'Bloqueia 1 roubo de Comedor por noite', 'Bloqueia 2 roubos de Comedor por noite'][nv - 1],
    valor: nv => [0, 1, 2][nv - 1], // cargas por noite
  },
};

// Asas de Sonho: asas colecionáveis na loja — visuais que mudam as asas 3D
// do jogador durante o voo. Ideia da pesquisa de coleção/retenção: itens
// colecionáveis visíveis na loja (mesmo bloqueados, com o preço à mostra)
// dão às ⭐ um destino depois que os upgrades chegam ao máximo e criam
// "negócio inacabado" para voltar a jogar. preco = ⭐ para comprar
// (0 = já vem com o jogo) · cor/emissiva = cores da asa 3D · arcoiris =
// a cor gira pelo arco-íris enquanto o jogador voa.
const ASAS = [
  { id: 'padrao', nome: 'Asas de Sonho', emoji: '🤍', preco: 0,
    cor: '#ffffff', emissiva: '#bfd9ff',
    desc: 'As asas brancas de sempre, com brilho azul de sonho.' },
  { id: 'dourada', nome: 'Asas Douradas', emoji: '✨', preco: 60,
    cor: '#ffd700', emissiva: '#ff9d00',
    desc: 'Asas de ouro puro — brilham no céu da noite.' },
  { id: 'fogo', nome: 'Asas de Fogo', emoji: '🔥', preco: 100,
    cor: '#ff6a1a', emissiva: '#ff2200',
    desc: 'Asas de brasa viva, como o pôr do sol.' },
  { id: 'arcoiris', nome: 'Asas Arco-íris', emoji: '🌈', preco: 150,
    cor: '#ff6bd5', emissiva: '#ff6bd5', arcoiris: true,
    desc: 'Mudam de cor sem parar enquanto você voa.' },
  { id: 'lua', nome: 'Asas da Lua', emoji: '🌙', preco: 220,
    cor: '#c9b8ff', emissiva: '#8a7fd0',
    desc: 'Prata lilás da lua cheia — o visual mais raro do bairro.' },
];

// Rastros de Sonho: poeira brilhante que o jogador deixa para trás
// enquanto voa — cosmético colecionável da loja, como as Asas de Sonho.
// Ideia da pesquisa de cosméticos/retention: rastros de partícula atrás
// de quem voa (Elytra Trails: 21 rastros; Fortnite: cosméticos puros
// que não mudam o jogo mas dão destino à moeda e motivo para voltar) —
// o rastro não muda nenhuma regra, só deixa o voo mais bonito e dá às
// ⭐ um destino depois que os upgrades chegam ao máximo.
// intervalo = segundos entre uma nuvenzinha e a próxima · pontos =
// partículas por nuvenzinha · tamanho = tamanho do ponto no 3D ·
// maxPuffs = teto de nuvenzinhas vivas (para não pesar no celular).
const RASTRO = { intervalo: 0.06, pontos: 4, tamanho: 0.5, maxPuffs: 24 };

// preco = ⭐ para comprar (0 = já vem com o jogo) · cor = cor das
// partículas do rastro · arcoiris = a cor gira pelo arco-íris no voo.
const RASTROS = [
  { id: 'padrao', nome: 'Poeira de Sonho', emoji: '✨', preco: 0,
    cor: '#ffffff',
    desc: 'Poeirinha branca de sonho atrás de você.' },
  { id: 'dourado', nome: 'Poeira Dourada', emoji: '🌟', preco: 50,
    cor: '#ffd700',
    desc: 'Faíscas douradas que caem como estrelas.' },
  { id: 'ciano', nome: 'Brisa Ciano', emoji: '🩵', preco: 90,
    cor: '#7fe7ff',
    desc: 'Poeira azul-clara, fria como a noite.' },
  { id: 'arcoiris', nome: 'Arco-íris', emoji: '🌈', preco: 140,
    cor: '#ff6bd5', arcoiris: true,
    desc: 'Muda de cor sem parar enquanto você voa.' },
  { id: 'fogofatuo', nome: 'Fogo-fátuo', emoji: '👻', preco: 200,
    cor: '#6fffd8',
    desc: 'Chamas fantasmas verde-água flutuando atrás de você.' },
];

// Voo e pilotagem: o ajuste fino de como o entregador responde — o Isaac
// não conseguia pilotar direito nem ele, e um jogador novo tem que voar
// bem de primeira. Ideia de "game feel" de voo (juice em vez de sistema
// novo): resposta imediata ao comando, freio ao soltar, inclinação nas
// curvas, câmera que olha para onde o jogador vai e FOV que abre com a
// velocidade — voar tem que parecer voar, não deslizar.
// aceleracao = u/s² com entrada (era 30 — o voo respondia devagar) ·
// arrastoFreio = arrasto sem nenhuma entrada — soltar o joystick freia
// rápido, para parar com precisão perto da janela · vertical = fração
// da aceleração para subir/descer (era 0.8 — subir era mais fraco que
// voar) · zonaMortaJoy = o joystick ignora tremor do dedo parado ·
// ⚖️ o arrasto COM entrada não é mais um número fixo: ele é derivado
// a cada frame em jogo.js — arrasto = aceleracao / (teto × 1,14).
// Antes era 2.6 fixo, e o equilíbrio aceleração/arrasto (~15,4 u/s)
// travava o cruzeiro antes do teto: a Asa Nv.2 (teto 16,9) e a Nv.3
// (teto 20,3) voavam na MESMA velocidade, e o turbo (teto 23) dava só
// ~+14% — a loja prometia +25%/+50% e o jogador pagava 60 ⭐ por nada.
// Agora o arrasto escala com a asa e o cruzeiro encosta no teto dela.
// Os 14% de folga (15,4/13,5) são o desenho antigo preservado: com o
// equilíbrio acima do teto, o clamp segura o cruzeiro firme contra
// vento e curvas, em vez de o cruzeiro cair a cada rajada — e na Nv.1
// o arrasto volta a ser exatamente 2.6, como era. O turbo é cortado
// no teto do vento (VENTO.velMax, 23 u/s — o mesmo que a corrente já
// alcançava): a asa melhor cruza mais rápido, o turbo leva qualquer
// asa ao teto. Pesquisa: flukz.org (o arrasto se afina separado da
// aceleração) e Battlescape ("when drag reaches thrust capacity, you
// hit terminal velocity" — o arrasto é o que define a velocidade
// terminal).
// bancoMax = inclinação máxima do corpo nas curvas (rad) ·
// fovRetrato/fovPaisagem = campo de visão por orientação — em retrato
// o FOV era 58° fixo e o campo horizontal ficava um túnel de ~35°,
// por isso era tão difícil enxergar para onde voar ·
// fovVelocidade = abertura extra do FOV em velocidade máxima ·
// fovTurbo = abertura extra com o turbo ligado · olharFrente =
// distância base do ponto que a câmera olha à frente do jogador ·
// olharPorVelocidade = quanto o olhar avança por u/s de velocidade ·
// olharMax = teto dessa distância · direcaoFirme = o polegar no vidro
// não sente o centro — sem filtrar, um desvio de 10° no joystick
// virava curva de ~50°/s e o jogador corrigia para o outro lado,
// balançando de um lado para o outro (veredito do Isaac, 2026-12-07):
// suavizacao = taxa do filtro do lateral do joystick (1/s — só o
// lateral é filtrado; o frente/trás fica cru, para a resposta imediata
// não mudar) · coneReto = ângulo ao redor do "reto" que não vira curva
// (rad — ~3,4°) · giroMax = teto da taxa de giro do rumo (rad/s) ·
// curva = potência da resposta da virada (2 = quadrática: um polegar
// 10° torto vira ~5°/s e o giro grande continua rápido; 1 é o
// comportamento antigo, só para o teste provar a diferença).
const VOO = {
  aceleracao: 40, arrastoFreio: 5.5, vertical: 1.0,
  zonaMortaJoy: 0.12, bancoMax: 0.55,
  fovRetrato: 76, fovPaisagem: 58,
  fovVelocidade: 8, fovTurbo: 4,
  olharFrente: 5, olharPorVelocidade: 0.35, olharMax: 11,
  direcaoFirme: { suavizacao: 10, coneReto: 0.06, giroMax: 2.8, curva: 2 },
};

// 🕊️ Mergulho: descer em picada troca altura por velocidade — altura e
// velocidade são um orçamento só, como no voo de verdade (a gravidade
// alimenta o mergulho e a subida "gasta" o embalo). Ideia da pesquisa
// de voo por energia (Peregrine: Apex Stoop v2.2 — "speed is now earned
// through altitude, commitment, and gravity"; gamecrew.ai — "trading
// altitude for airspeed... feel exhilarating and predictable"; Tall
// Move — "climbs and turns cost speed for the next turn and dives add
// it"). Não é botão novo nem ⭐: é física — o jogador sente o mergulho
// pelo vento, pelo FOV e pelo som do vento, que já escalam com a
// velocidade, mais um "fiu" ao engatar e uma guia uma só vez por save.
// velYMin = vel.y abaixo disso é mergulho de verdade (a flutuação idle
// é ±0,35 e a descida mansa não passa de -4) · gravidade = u/s² que a
// gravidade soma ao longo da direção do voo enquanto mergulha ·
// extraMax = u/s a mais no teto de velocidade (13,5 → 18,5 sem turbo;
// o arrasto segura o resto, então o mergulho é o jeito mais rápido de
// voar, mas custa altura) · crescimento = u/s por segundo que o
// orçamento enche mergulhando (cheio em 1s) · decaimento = u/s por
// segundo que o orçamento esvazia nivelado (~1,7s de embalo depois da
// saída) · velYSubida/decaimentoSubida = subindo forte o embalo se
// gasta 2x mais rápido (a subida "paga" a velocidade que o mergulho
// "ganhou").
const MERGULHO = {
  velYMin: -4, gravidade: 10, extraMax: 5,
  crescimento: 5, decaimento: 3,
  velYSubida: 4, decaimentoSubida: 6,
};

// 🎥 Câmera com antecipação vertical (física/game feel, problema nº 3
// da FISICA-GAMEFEEL.md): a câmera já olhava à frente no plano
// horizontal, mas subir e descer brusco não tinha antecipação nem
// amortecimento — o olhar era sempre jogador.y + 1, então numa subida
// o jogador voava para fora do topo da tela e no mergulho ele perdia
// as casas e o chão abaixo; e a câmera não inclinava nas curvas.
// antecipacao = segundos de velocidade vertical que o olhar antecipa
// (subindo, a câmera olha para cima; mergulhando, para baixo) ·
// olharVerticalMax = teto do desvio vertical do olhar (u) ·
// rolagemCurva = quanto da taxa de giro vira rolagem da câmera (por
// rad/s de giro: 0,12 de teto / 2,8 de giroMax — mesmo sinal do banking
// do corpo, para o horizonte girar junto com a curva; antes era por
// radiano de erro de rumo, e o horizonte inclinava com o tremor do
// polegar mesmo voando quase reto) ·
// rolagemMax = teto da rolagem (rad — baixo de propósito, para não
// enjoar) · suavizacaoVertical = taxa do lerp da altura da câmera
// (mais lenta que os 3.2 do plano horizontal: a flutuação idle e as
// subidas curtas não balançam a tela, e a subida sustentada é
// acompanhada sem atraso visível) · agenciaRaio/agenciaAltura/
// agenciaRecuo = a câmera respeita a Agência (2026-12-08): voando
// perto dela, o letreiro de 13u ficava a ~9u da câmera e preenchia a
// tela cortado, com a câmera na altura do telhado (11,6u) — perto, ela
// sobe agenciaAltura e recua agenciaRecuo; o fator some a agenciaRaio.
// O recuo é 10, não 6: o letreiro é um sprite (sempre encara a câmera)
// e a ponta dele é centro + raio angular — com recuo 6 a ponta oeste
// ficava a 46,2° do olhar no nascimento (na borda em 1920×1000, meio-H
// 46,8°, e cortada em 1280×720); com 10 ela fica a 32,9° no 1º quadro
// e 37,7° assentado, com folga nas duas resoluções.
const CAMERA = {
  antecipacao: 0.35, olharVerticalMax: 4,
  rolagemCurva: 0.043, rolagemMax: 0.12,
  suavizacaoVertical: 2.2,
  agenciaRaio: 18, agenciaAltura: 6, agenciaRecuo: 10,
};

// 🧱 Colisão suave com casas e árvores (física/game feel): o bairro é
// sólido — o jogador desliza pelas paredes em vez de atravessá-las, e
// voar por cima do telhado continua livre. Ideia da FISICA-GAMEFEEL.md
// (problema nº 1: não havia colisão nenhuma, o personagem atravessava
// os objetos e o mundo não reagia ao corpo): esferas de colisão nas
// árvores e caixas nas casas, com empurrão suave + desaceleração ao
// encostar, sem travar o jogador.
// jogadorRaio = raio do corpo do jogador para a colisão (o ponto mais
// próximo do colisor tem que ficar a esta distância do centro dele) ·
// somMinimo = só faz o som de raspão acima desta velocidade de impacto
// (encostar devagar é silencioso, como encostar de leve numa parede) ·
// somIntervalo = ms mínimos entre um raspão e outro — o som marca o
// ENCONTRO com a parede, não o deslize grudado nela (o resolver só
// dispara ao encostar, nunca enquanto desliza).
const COLISAO = {
  jogadorRaio: 0.9,
  somMinimo: 4,
  somIntervalo: 800,
  // 🌳 Copa escorrega: a copa é uma esfera — redonda, sem topo plano —
  // então não segura o jogador parado em cima dela. Quando o contato
  // com a copa vem de cima (a normal ny acima de nyMin), o jogador
  // escorrega ao longo da tangente à esfera (para fora e para baixo):
  // a velocidade ao longo da tangente nunca fica abaixo de velMin, até
  // sair da copa. A tangente é perpendicular à normal, então o empurrão
  // da colisão não cancela o deslize. casca = a zona do escorregamento
  // vai 0,3u para fora da esfera: andar ao longo da tangente afasta o
  // jogador da superfície em 2ª ordem, e sem a casca o contato se
  // perderia no quadro seguinte e o freio pararia o deslize. O empurrão
  // da colisão continua valendo só dentro da esfera (d < r). Voando
  // rápido não muda nada (a velocidade já passa de velMin) e no telhado
  // plano da casa o jogador continua podendo parar (a caixa não é
  // esfera). folgaEixo = perto do topo exato, sem direção definida, o
  // rumo do jogador decide para que lado escorregar.
  copa: { nyMin: 0.6, velMin: 2.0, folgaEixo: 0.15, casca: 0.3 },
};

// 💨 Vento e velocidade visíveis (física/game feel): o ar passa pelo
// jogador conforme a velocidade — traços claros que correm para trás,
// para o voo rápido PARECER rápido (antes só o FOV mudava e voar a 13
// u/s parecia igual a voar a 3 u/s). Pool reciclado de traços, sem
// alocação por frame, no mesmo padrão da chuva (LineSegments com o grupo
// centrado no jogador). qtd = traços no pool · velMin = abaixo disso o
// ar parece parado e não há traço nenhum (parado não polui a tela) ·
// velMax = turbo no talo, opacidade máxima · comprimento = quanto o
// traço estica com a velocidade · frente/lado/altura = a caixa ao redor
// do jogador onde os traços nascem (sempre à frente, para virem de
// encontro a ele) · opacidadeMax = teto propositalmente baixo — sutil,
// para não poluir a tela em paisagem · cor = azul-claro frio da paleta
// da noite (a escuridão é azul, nunca preta; o brilho é magia, mas aqui
// o vento é ar, não sonho — por isso quase não brilha). Com sombras
// desligadas (baixo desempenho) o vento some: é o botão de qualidade
// que já existe, e o Redmi Note 8 Pro agradece.
const VENTO = {
  qtd: 64,
  velMin: 5, velMax: 23,
  comprimento: 1.8,
  frente: 26, lado: 12, altura: 8,
  opacidadeMax: 0.32,
  cor: 0xcfe0ff,
};

// Tutorial de voo: dicas vivas na tela nos primeiros segundos da Noite 1,
// só para quem ainda não completou nenhuma noite — ensina a pilotar na
// prática, sem pausar o jogo e sem bloquear nada. Cada passo some quando
// o jogador cumpre o gesto (ou depois de alguns segundos, para nunca
// travar a tela). passo = texto da dica · condicao = o que faz avançar.
// O passo da Agência (2) ensina o coração do jogo — carregar sonhos
// antes de entregar — e a seta-guia já aponta para lá quando a mochila
// está vazia, então o jogador novo não precisa adivinhar para onde ir.
// minSeg = tempo mínimo de leitura do passo: a mochila já nasce carregada
// (o jogador começa ao lado da Agência), então sem ele o passo 2 piscaria
// sem ser lido — com 3s o jogador lê, entende e só então avança.
const TUTORIAL_VOO = [
  { texto: '🕹️ O joystick flutua: toque na metade esquerda e arraste para voar', maxSeg: 9 },
  { texto: '▲ Segure ▲ para subir · ▼ para descer', maxSeg: 9 },
  { texto: '🏢 Voe até a AGÊNCIA roxa e pouse nela para carregar sonhos', maxSeg: 20, minSeg: 3 },
  { texto: '➡️ Siga a seta dourada até a casa do pedido', maxSeg: 999 }, // passo 3 NÃO tem prazo curto (999, como o passo 4): ele só avança quando o jogador chega de verdade à janela — antes, o prazo de 10s fazia a dica pular sozinha para "Perto da janela, toque em ENTREGAR" com o jogador a até 20u, e o ENTREGAR morria em silêncio (a entrega só vale a 7u). A dica não bloqueia nada, então ficar na tela até o jogador chegar é o comportamento certo.
  { texto: '🟢 Perto da janela, toque em ENTREGAR', maxSeg: 999, recuoU: 9 }, // passo 4 SÓ vale colado na janela: se o jogador voar para longe sem entregar, o passo recua para o 3 ("siga a seta") em vez de mentir que ele está "perto da janela" do outro lado do mapa (sonda ao vivo do 4º teste real, 2026-12-08, confirmada 2×: a pílula ficou visível até no limite do mapa e de volta na Agência). recuoU 9 = raio da entrega (7u) + 2u de folga, para a dica não piscar 3↔4 na borda do raio.
];

// Introdução e tutorial guiado: a abertura conta quem você é e o que
// fazer, e as dicas de sistema aparecem na hora em que cada coisa surge
// pela primeira vez — nunca antes (não adianta explicar o Pó antes de
// existir Comedor no céu, e a Noite 1 nem tem Comedores).
// INTRO.historia = os parágrafos da abertura · INTRO.passos = o resumo
// do que fazer em cada noite · GUIAS[id] = a dica de primeira vez
// daquele sistema (turbo = ao usar o turbo pela 1ª vez; comedor = ao
// ser perseguido pela 1ª vez).
const INTRO = {
  titulo: '🌙 Você é o Entregador de Sonhos',
  historia: [
    'Enquanto a cidade dorme, a Agência Noturna confia a você a tarefa mais bonita da noite: levar o sonho certo para cada pessoa adormecida.',
    'Voe de janela em janela com sua mochila cheia de sonhos — e cuidado: os Comedores de Pesadelo rondam o céu para roubar os sonhos que você carrega.',
  ],
  passos: [
    '1 · Pouse na AGÊNCIA roxa para carregar sonhos na mochila',
    '2 · Siga a seta dourada até a casa do pedido',
    '3 · Perto da janela, toque em ENTREGAR — antes do amanhecer!',
  ],
  botao: '🌙 COMEÇAR A PRIMEIRA NOITE',
};

const GUIAS = {
  turbo: { texto: '⚡ Turbo! Você voa mais rápido, mas gasta a barra amarela — ela recarrega sozinha!', duracaoMs: 7000 },
  comedor: { texto: '😱 Um Comedor de Pesadelo te viu! Fuja — ou toque em PÓ para fazê-lo dormir!', duracaoMs: 7000 },
  mergulho: { texto: '🕊️ Mergulho! Descer em picada ganha velocidade — mergulhe para cruzar o bairro rápido ou fugir de um Comedor!', duracaoMs: 7000 },
};

// 🧳 Guia da mochila vazia (E/P4, 2026-12-07): quando a mochila
// esvazia no meio da noite, o jogador precisa voltar à Agência — a
// seta já apontava para lá, mas nada dizia isso, e o teste real no
// navegador viu um jogador novo voar até as casas e apertar ENTREGAR
// 6 vezes sem nunca carregar sonhos. A guia é proativa: aparece antes
// de o jogador chegar à casa, não só quando ele já bateu no "falta o
// sonho" — e a seta pulsa quando aponta a Agência, para a direção se
// ler sem ler o texto.
const GUIA_MOCHILA = {
  texto: '🧳 Mochila vazia — siga a seta dourada até a Agência',
  pulsoSeta: 0.2, // amplitude do pulso da seta quando aponta a Agência
};

// Oficina de Sonhos: na Agência, os sonhos são fabricados e melhorados.
// Cada tipo de sonho tem um nível (Nv.1→3) comprado com ⭐: nível maior
// paga mais na entrega daquele tipo e deixa o orbe/placa mais bonito no
// céu. Além disso, dá para "lapidar" um sonho: se o jogador entregou o
// mesmo tipo 2 vezes na última noite, ele pode lapidá-lo por ⭐ — a
// próxima entrega daquele tipo vale o dobro (só 1 sonho lapidado por
// vez, e ele some ao ser entregue: é um sonho só, não um upgrade).
// Ideia da pesquisa de progressão por maestria (Hades: melhorar o que
// você já usa em vez de só comprar coisas novas; Stardew Valley: a
// Oficina de Sonhos: a lojinha da Agência onde os sonhos são
// fabricados e melhorados (a inspiração é a loja da Stardew Valley e a
// oficina que transforma o que você colheu em algo melhor): a Oficina
// dá às ⭐ um destino de longo prazo ligado ao jeito de jogar de cada
// um — quem entrega muito "Voar" fica especialista em Voar.
// custosNivel = ⭐ do Nv.2 e do Nv.3 · multNivel = multiplicador do
// ganho da entrega por nível · custoLapidar = ⭐ para lapidar ·
// multLapidado = multiplicador do ganho da entrega lapidada.
// O custo de lapidar é 10 ⭐ porque o dobro paga de extra só +10 a +22
// (base 10/15 × nível, antes de lua cheia/combo): a 20 ⭐ lapidar quase
// sempre PERDIA ⭐ (Nv.1: −5 na 1ª metade e 0 na 2ª; Nv.2: −1/−8;
// Nv.3: +2/−5 — só lucrava com combo, lua cheia ou dourado empilhados).
// A 10 ⭐ nunca perde (a 2ª metade Nv.1 empata) e quase sempre lucra
// (+5 a +12) — a Oficina deixa de punir quem usa o recurso dela.
const OFICINA = {
  custosNivel: [40, 90],
  multNivel: [1, 1.25, 1.5],
  custoLapidar: 10,
  multLapidado: 2,
};

// ✨ Criação de Sonhos (Evolução Definitiva, Fase 3, 2026-12-08): a
// Oficina não só melhora e lapida — ela CRIA sonhos novos, combinando
// os elementos que as entregas deixam para trás. Cada entrega rende 1
// elemento do tipo entregue (teto 9 por tipo, para não acumular para
// sempre): entregar é colher. Duas unidades de elementos viram 1 sonho
// criado — um sonho curinga, que serve em QUALQUER pedido pendente e
// paga o multiplicador da receita. Só há 1 sonho criado por vez (como
// o lapidado): ele some ao ser entregue, e a próxima criação pede
// outros 2 elementos. As receitas são uma lista (o padrão phone-friendly
// de crafting — startbase.ai: lista de receitas conhecidas, craft
// atômico, primeiro craft em 1–2 minutos): com 2 entregas o jogador já
// tem os 2 elementos da primeira receita. O desbloqueio é por sonhos
// criados, não por moeda nova — a progressão é jogar, não pagar
// (game-designers.net: o loop colher-criar-usar é o motor; a recompensa
// tem que valer o esforço, então o criado paga ×1,5 a ×2).
// desbloqueio = nº de sonhos criados para a receita aparecer.
// mult = multiplicador do ganho da entrega feita com o sonho criado,
// na mesma cadeia dos outros multiplicadores (nível, lapidado,
// preparado, lua cheia) — o criado não duplica o sonho, ele o
// potencializa: o tipo entregue continua contando para álbum, Oficina,
// histórias e desafio.
// desbloqueioTipo = o que o desbloqueio conta: 'criados' (sonhos
// criados, o padrão quando o campo falta), 'entregas' (entregas totais
// da carreira — amarra a criação aos Títulos), 'historias'
// (histórias de moradores completas — amarra a criação à narrativa)
// ou 'historia' (a história de UM morador específico — amarra a
// criação à história dele; pede desbloqueioMorador, o índice dele em
// MORADORES, e desbloqueio = os 3 capítulos).
// A fatia 2 da Fase 3 (2026-12-08) dobrou o livro de receitas: as 4
// novas usam pares que ainda não existiam (de 21 pares possíveis, 8
// estão usados) e três jeitos de desbloquear, para o jogador que cria
// sempre ter uma próxima receita à vista — por criar, por entregar e
// por conhecer os moradores.
// A fatia 3 (2026-12-08) acrescenta 4 receitas por história
// específica: cada uma nasce do sonho de um morador — Luna (a
// estrela), Seu Zé (o peixe dourado da lua), Vovó Nina (o caderno)
// e Theo (a pipa) — e só abre quando a história dele está completa
// (os 3 capítulos). A fatia 4 (2026-12-08) completa o livro com os
// 4 moradores restantes — Lúcia (o passarinho dourado), Tonho (a
// carta na garrafa), Beto (o pedal até a lua) e Cida (o jardim na
// xícara): agora os 8 moradores têm receita própria, 17 pares
// usados de 21.
const CRIACAO = {
  tetoElemento: 9,
  receitas: [
    { id: 'ferias', nome: 'Férias Encantadas', emoji: '🏖️', elementos: ['praia', 'mar'], mult: 1.5, desbloqueio: 0, desbloqueioTipo: 'criados',
      desc: 'Praia + Mar: o sonho das férias perfeitas, com cheiro de maresia.' },
    { id: 'expedicao', nome: 'Expedição nas Nuvens', emoji: '☁️', elementos: ['voar', 'aventura'], mult: 1.75, desbloqueio: 0, desbloqueioTipo: 'criados',
      desc: 'Voar + Aventura: voar para onde ninguém foi ainda.' },
    { id: 'baile', nome: 'Baile da Juventude', emoji: '🎶', elementos: ['festa', 'jovem'], mult: 1.75, desbloqueio: 1, desbloqueioTipo: 'criados',
      desc: 'Festa + Jovem: a festa que devolve a juventude a quem dança.' },
    { id: 'caca', nome: 'Caça ao Tesouro', emoji: '🗺️', elementos: ['tesouro', 'aventura'], mult: 2, desbloqueio: 3, desbloqueioTipo: 'criados',
      desc: 'Tesouro + Aventura: o mapa do tesouro perdido sob a lua.' },
    { id: 'mergulho', nome: 'Mergulho nas Estrelas', emoji: '🤿', elementos: ['mar', 'voar'], mult: 1.75, desbloqueio: 5, desbloqueioTipo: 'criados',
      desc: 'Mar + Voar: mergulhar no mar e sair voando entre as estrelas.' },
    { id: 'acampamento', nome: 'Acampamento sob as Estrelas', emoji: '🏕️', elementos: ['praia', 'aventura'], mult: 2, desbloqueio: 1, desbloqueioTipo: 'historias',
      desc: 'Praia + Aventura: a fogueira, a barraca e o céu inteiro por cima.' },
    { id: 'teatro', nome: 'Teatro dos Sonhos', emoji: '🎭', elementos: ['festa', 'tesouro'], mult: 2, desbloqueio: 25, desbloqueioTipo: 'entregas',
      desc: 'Festa + Tesouro: o palco onde cada sonho vale um tesouro.' },
    { id: 'jardim', nome: 'Jardim das Borboletas', emoji: '🦋', elementos: ['jovem', 'mar'], mult: 1.5, desbloqueio: 8, desbloqueioTipo: 'criados',
      desc: 'Jovem + Mar: o jardim que floresce com a brisa do mar.' },
    { id: 'aurora', nome: 'Aurora Boreal', emoji: '🌌', elementos: ['voar', 'festa'], mult: 1.75, desbloqueio: 3, desbloqueioTipo: 'nivel',
      desc: 'Voar + Festa: as luzes do céu dançando sobre o bairro.' },
    { id: 'morada', nome: 'Morada nas Estrelas', emoji: '🔭', elementos: ['voar', 'tesouro'], mult: 2, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 6,
      desc: 'Voar + Tesouro: a casa que Luna sonha numa estrela — de lá se vê o bairro inteiro dormindo.' },
    { id: 'peixe', nome: 'Peixe Dourado da Lua', emoji: '🐟', elementos: ['mar', 'tesouro'], mult: 2, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 5,
      desc: 'Mar + Tesouro: o peixe dourado que mora dentro da lua e desce para nadar nos sonhos.' },
    { id: 'caderno', nome: 'Caderno de Sonhos', emoji: '📓', elementos: ['jovem', 'tesouro'], mult: 1.75, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 2,
      desc: 'Jovem + Tesouro: 60 anos de sonhos anotados num caderno, um por noite.' },
    { id: 'pipa', nome: 'Pipa até o Céu', emoji: '🪁', elementos: ['voar', 'jovem'], mult: 1.75, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 7,
      desc: 'Voar + Jovem: a pipa que já tocou uma nuvem e quer chegar ao topo do céu.' },
    { id: 'passarinho', nome: 'Passarinho Dourado', emoji: '🐦', elementos: ['voar', 'praia'], mult: 1.75, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 0,
      desc: 'Voar + Praia: o passarinho dourado que Lúcia alimenta há 40 anos — ele traz os sonhos de volta no bico.' },
    { id: 'carta', nome: 'Carta na Garrafa', emoji: '💌', elementos: ['mar', 'aventura'], mult: 2, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 1,
      desc: 'Mar + Aventura: a carta de amor que nunca chegou, encontrada numa garrafa — Tonho finalmente a entrega.' },
    { id: 'pedal', nome: 'Pedal até a Lua', emoji: '🚲', elementos: ['aventura', 'jovem'], mult: 2, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 3,
      desc: 'Aventura + Jovem: a bicicleta do Beto pedalando até a lua — se ela fosse feita de pão, ele chegava antes do sol.' },
    { id: 'xicara', nome: 'Jardim na Xícara', emoji: '🌷', elementos: ['mar', 'festa'], mult: 1.75, desbloqueio: 3, desbloqueioTipo: 'historia', desbloqueioMorador: 4,
      desc: 'Mar + Festa: o jardim que cabe numa xícara — Cida rega cantando e colhe flores que só existem dormindo.' },
  ],
};

// 🏅 Títulos de Entregador: progressão de longo prazo por entregas
// totais (a carreira do entregador, não de uma noite só). Ideia da
// pesquisa de progressão (gtstu.com "Game Progression System": combinar
// recompensas rápidas com metas de longo prazo, e mostrar a barra de
// progresso e o próximo marco direto no menu principal — é a visão do
// progresso que faz o jogador voltar; productgrowth.in: barras de
// progresso e marcos de XP no painel principal dão uma sensação contínua
// de conquista): cada entrega conta para sempre, o título atual aparece
// no menu com a barra até o próximo, e subir de título paga um bônus em
// ⭐ uma única vez (finito — 7 títulos, 785 ⭐ no total da carreira).
// O primeiro título chega cedo (10 entregas ≈ Noite 3, para o jogador
// sentir a progressão logo) e o último é uma meta de muitas noites.
// entregas = entregas totais para alcançar o título · bonus = ⭐ pagos
// uma só vez ao subir (0 no título inicial, que já nasce com o jogador).
// 🌅 Celebração da vitória da noite: a última entrega não corta para
// o resumo na hora — o jogo segura a cena por um instante e a noite
// termina com uma festa, para a vitória se SENTIR (o fio aberto nas
// autocríticas dos ciclos do trovão, da reação e da festa: "o fim de
// noite ainda é só texto e botões"). Na cena: o amanhecer sobe até o
// máximo, uma explosão dourada estoura ao redor do jogador, o gesto
// grande e a festa do Pirilampo tocam juntos e a fanfarra (o arpejo
// ascendente que já existia) abre a festa. No resumo: as 3 estrelas
// estalam uma a uma, cada uma com a sua nota ascendente, e o total de
// ⭐ conta de 0 até o valor com ease-out — o mesmo padrão do Jelly
// Mix ("your score counts up... and your stars pop in one by one,
// each with its own note") e do Score Ticker (gamefeel.yalp.games:
// a contagem estica um instante de recompensa num momento mais longo;
// a duração escala com o ganho; nunca bloqueia a progressão).
// duracao = ms de festa na cena antes do resumo · explosaoQtd =
// faíscas douradas ao redor do jogador · estrelasIntervalo = ms entre
// uma estrela e a próxima no resumo · contagemBase/contagemPorMoeda/
// contagemMax = duração da contagem do total (escala com o ganho,
// com teto — 10 ⭐ não podem demorar tanto quanto 200). Toque na tela
// (ou Espaço/Enter) pula a festa e o resumo na hora, para o final.
const CELEBRACAO = {
  duracao: 2200,
  explosaoQtd: 40,
  estrelasIntervalo: 380,
  contagemBase: 500, contagemPorMoeda: 4, contagemMax: 1600,
  // 🎉 Grande Final da Noite 4: a última noite da campanha termina com
  // festa maior — dura o dobro (4,5s) e solta 3 fogos dourados em
  // sequência ao redor do jogador (o 1º na hora, os demais a cada
  // 800ms, em desvios espalhados no céu); no último fogo a fanfarra
  // toca de novo, o "bis" do final da campanha. A festa normal (Noites
  // 1–3) continua com 1 fogo, 2,2s e 1 fanfarra.
  duracaoFinal: 4500,
  fogosFinal: 3,
  fogosIntervalo: 800,
  fogosDesvios: [[0, 1, 0], [4, 3, -3], [-4, 3, 3]],
};

const TITULOS = [
  { icone: '🌱', nome: 'Aprendiz de Sonhos', entregas: 0, bonus: 0 },
  { icone: '🕯️', nome: 'Mensageiro da Noite', entregas: 10, bonus: 10 },
  { icone: '📬', nome: 'Portador de Sonhos', entregas: 25, bonus: 25 },
  { icone: '🛡️', nome: 'Guardião dos Sonhos', entregas: 50, bonus: 50 },
  { icone: '🕸️', nome: 'Tecelão de Sonhos', entregas: 100, bonus: 100 },
  { icone: '👑', nome: 'Mestre dos Sonhos', entregas: 200, bonus: 200 },
  { icone: '🌟', nome: 'Lenda da Noite', entregas: 400, bonus: 400 },
];

// 📈 XP + Nível de Entregador (Evolução Definitiva, Fase 4, fatia 1,
// 2026-12-08): a segunda régua de progressão do jogo, paralela às ⭐ e
// aos Títulos — e diferente dos dois. Os Títulos pagam ⭐ por entregas
// totais; o nível NUNCA paga ⭐: ele paga desbloqueios reais, um por
// sistema que já existe. O XP vem de tudo o que o jogador já faz —
// entregar (10) e cada ação de bônus (especial +5, cadeia +2, dourado
// +10, relâmpago +5, dorminhoco +10, segredo +5, meteoro +3, essência
// +2, desvio da investida +5, história completa +10, desafio diário
// +25) — então a régua cresce com o jogo inteiro, não só com a entrega.
// A curva é 50×L: subir do nível L para L+1 custa 50×L XP (Nv.2 com
// 50, Nv.3 com 150 acumulados, Nv.10 com 2250) — o Nv.2 chega na 1ª
// noite (para o jogador sentir a progressão logo) e o Nv.10 é meta de
// muitas noites. maximo = teto: no máximo, a barra some e o cartão
// diz que a Agência não tem mais nada a ensinar (por enquanto).
// desbloqueios = o que cada nível destrava, na ordem: o nível 2 mexe
// no dia (4ª essência), o 3 na Oficina (receita Aurora Boreal, que é
// desbloqueioTipo 'nivel' na Criação), o 5 na exploração (4º segredo),
// o 7 no Pó (1 uso extra por noite) e o 10 na Infinita (4ª vida).
const NIVEL = {
  maximo: 10,
  xpPorNivel: 50,
  xp: {
    entrega: 10, especial: 5, cadeia: 2, dourado: 10, relampago: 5,
    dorminhoco: 10, segredo: 5, meteoro: 3, essencia: 2, investida: 5,
    historia: 10, desafio: 25,
  },
  desbloqueios: [
    { nivel: 2, icone: '🌅', nome: '4ª Essência da manhã', desc: 'O dia passa a ter 4 essências douradas para coletar.' },
    { nivel: 3, icone: '🌌', nome: 'Receita: Aurora Boreal', desc: 'Voar + Festa na Oficina — o sonho das luzes do céu (×1,75).' },
    { nivel: 5, icone: '🔍', nome: '4º Segredo por noite', desc: 'O bairro esconde mais uma estrela por noite.' },
    { nivel: 7, icone: '💤', nome: '+1 Pó do Sono por noite', desc: 'O Pó do Sono ganha 1 uso extra em cada noite.' },
    { nivel: 10, icone: '❤️', nome: '+1 ❤ na Noite Infinita', desc: 'A corrida começa com 4 vidas em vez de 3.' },
  ],
};

// 📊 Desempenho — medidor de FPS com qualidade automática (Missão 02,
// Fase F, 2026-12-07): o jogo não media nada — nenhuma decisão de
// desempenho tinha dado real (o Redmi Note 8 Pro do Isaac é o aparelho
// de referência e ninguém sabia quantos FPS ele faz). O medidor conta os
// quadros numa janela de 1s (média, nunca o recíproco de um quadro só —
// um engasgo isolado não pode derrubar a qualidade) e a qualidade cai
// em níveis quando o FPS fica baixo por 2 janelas seguidas, e só volta
// a subir depois de 8 janelas seguidas acima do piso alto — os dois
// limiares separados são a histerese que impede a resolução de ficar
// piscando entre dois níveis. O aquecimento ignora as primeiras
// medições (a compilação dos shaders no boot engasga de propósito).
// Pesquisa: vlam.voluma.ai (limiares separados p/ subir e descer +
// warmup + filtro de engasgo — um quadro lento não vira queda de
// resolução), supagamesai.com (janela de 0,5–1s; tiers de pixelRatio
// 1 / 1,35 / 1,75; sombras desligadas no nível baixo; "reduza o pixel
// ratio antes de destruir a identidade da cena"), vgpu.sh (começar no
// Alto e só descer — nunca subir sozinho, para não oscilar; aqui a
// subida existe, mas exige 8 janelas boas seguidas). Os limiares são
// conservadores e provisórios (piso 26, teto 50) até o Isaac reportar
// o FPS real do celular dele — a leitura dele vive nas Configurações
// ("Mostrar FPS") justamente para isso.
// janelaMs = tamanho da janela de medição · pisoBaixo = abaixo disso
// desce um nível · pisoAlto = acima disso sobe um nível ·
// janelasParaDescer/janelasParaSubir = janelas seguidas para mudar de
// nível · aquecimentoMs = medições ignoradas no começo · niveis = teto
// de pixelRatio e sombras de cada nível (N0 é a qualidade total atual).
const DESEMPENHO = {
  janelaMs: 1000,
  pisoBaixo: 26,
  pisoAlto: 50,
  janelasParaDescer: 2,
  janelasParaSubir: 8,
  aquecimentoMs: 3000,
  niveis: [
    { tetoPixelRatio: 2, sombras: true },
    { tetoPixelRatio: 1.5, sombras: true },
    { tetoPixelRatio: 1.25, sombras: false },
    { tetoPixelRatio: 1, sombras: false },
  ],
};
