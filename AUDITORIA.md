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

Próximos na fila (ordem do backlog): P2 — passe visual de luz e céu
(iluminação, céu, modelos, efeitos). A 🧪 Oficina de Sonhos foi
concluída em 2026-12-06 (níveis por tipo + Sonho Lapidado). Também:
gráficos e visual continuam no P2 — o Isaac quer que eu capriche nisso
também (iluminação, céu, modelos, efeitos). A 🎓 Introdução e tutorial
guiado foi concluída em 2026-12-06 (abertura narrativa + passo da
Agência no tutorial + guias de primeira vez do turbo e do Comedor).

## Inventário do que já existe (verificado no código)

- **Código:** `js/jogo.js` ~4.050 linhas, `js/sonhos.js` ~430, `js/loja.js` ~173,
  `js/save.js` ~125, `js/album.js` ~55, `js/desafio.js` ~145, `js/oficina.js`
  ~115, `teste-fumaca.js` ~2.450 linhas (794 verificações). Total ~7.500 linhas.
- **Campanha:** 4 noites (3→8 entregas), Noite Infinita com ondas, 3 vidas, recorde.
- **Sonhos:** 7 tipos (Voar, Mar, Praia, Jovem, Festa, Tesouro, Aventura) + Dourado
  (triplo, 50%/noite) + Relâmpago (cronômetro 20s, +5 ⭐).
- **Mundo:** bairro 3D com casas modeladas, Agência, ruas, postes, árvores, lua,
  estrelas, nuvens de névoa, chuva (noites 2–3), vento (Noite 4), lua cheia
  (Noite 4 / a cada 4 ondas da Infinita, +50% nas entregas).
- **Sistemas:** loja (Mochila, Asa, Pó do Sono, Lanterna Lunar, Bolha de Sonho,
  coleção de Asas 5, Rastros 5), combo, minimapa, seta-guia, turbo com stamina,
  pausa, modo foto, Álbum de Sonhos (7 tipos, +50 ⭐), Desafio Diário (+25 ⭐,
  sequência de dias), Estrela Cadente (+10 ⭐), Fragmentos de Sonho,
  Correntes de Sonho (colunas douradas), Pirilampo (vaga-lume companheiro),
  números flutuantes "+N ⭐", som de entrega que sobe com o combo,
  Pedidos Especiais dos Moradores (1–2 por noite, +8 ⭐, morador agradece).
- **Versões:** hospedada (artifact), arquivos locais (index/standalone/offline)
  e GitHub (main no commit 31d576f em 2026-12-06, ciclo dos Pedidos Especiais). Publicação via token
  (branch dev → main), sem cartão de aprovação.

## Pontos fracos encontrados (por prioridade)

### P1 — Bugs e robustez
- Teste da chuva tem flakiness conhecido (gota reiniciando no topo falhou 1x).
- Deriva entre hospedada e arquivos: id interno do tipo Jovem é `juventude`
  na hospedada e `jovem` nos arquivos (nome visível já unificado).
- Nenhuma verificação real de jogo rodando num navegador: todos os testes são
  de código/Node. Nada garante FPS nem que nada quebrou visualmente.

### P2 — Visual (ainda o ponto mais fraco)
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

### P3 — Jogabilidade e sensação de voo
- ✅ RESOLVIDO em 2026-12-06 (ciclo de voo): aceleração 40, freio ao soltar,
  banking com teto, arfagem por subir/descer, joystick com zona morta,
  câmera com olhar suavizado + FOV por velocidade e orientação, tutorial
  na Noite 1, CSS de paisagem — 679 verificações, 20/20 rodadas OK.
  Falta o veredito do Isaac jogando no celular dele.
- Colisões são por distância; não há colisão real com casas/árvores.
- IA dos Comedores é patrulha/perseguição simples; escapável, mas previsível.

### P4 — Menus e interface
- Menus funcionais e reformados, mas a identidade visual ainda é genérica
  (cores e fontes, sem ilustração própria nem animações de transição).
- ✅ RESOLVIDO em 2026-12-06 (ciclo da introdução): o jogador novo não
  fica mais perdido — abertura narrativa no primeiro JOGAR, Noite 1 guiada
  passo a passo (com o passo da Agência, que faltava) e guias de primeira
  vez do turbo e do Comedor na hora em que aparecem. Falta só o veredito
  do Isaac jogando.

### P5 — Diversão e progressão
- Muita quantidade (sistemas demais), mas a progressão de longo prazo é rasa:
  depois de comprar tudo, resta só a Infinita e o Desafio Diário.
- ✅ PARCIALMENTE RESOLVIDO em 2026-12-06 (Pedidos Especiais): as noites
  ganharam decisões no meio do jogo (seguir a rota ótima ou desviar para o
  pedido especial) e as casas ganharam identidade (moradores com nome) —
  o elo mais fraco apontado na análise de game design. Faltam as outras
  duas ideias da análise: Segredos do Bairro e Eventos Noturnos
  Imprevisíveis (ambas no backlog).

### P6 — Áudio
- Tudo sintetizado em WebAudio (bom e leve), mas a música é um loop de acordes
  simples; poucos sons ambientes variados.

### Desempenho (Android)
- Sem medição real de FPS no aparelho do Isaac (Redmi Note 8 Pro).
- Partículas crescendo (chuva ~500 pingos, névoa, rastros, faíscas) sem
  orçamento medido; sombras e pixelRatio já foram reduzidos no mobile.

## Top 3 para os próximos ciclos (ordem de prioridade)

1. **P2 — Visual:** passe de luz e céu — tone mapping, brilho da lua,
   janelas com variação, reflexo nas poças, profundidade do céu.
2. **P1 — Robustez:** unificar o id do tipo Jovem nas duas versões
   ('juventude' na hospedada × 'jovem' nos arquivos — o nome visível já
   está unificado; trocar o id órfão o Álbum salvo, por isso ficou para
   quando as versões forem unificadas). Flake raro a observar: 1 vez em
   ~30 rodadas a corrente da Noite Infinita não somou +2 nos pontos —
   reapareceu no ciclo da Oficina (2026-12-06) sem relação com a mudança.
3. **P5 — Progressão/variedade:** as ideias 2 e 3 da análise de game design
   (🔍 Segredos do Bairro e 🌠 Eventos Noturnos Imprevisíveis) — a Ideia 1
   (💗 Pedidos Especiais) foi implementada em 2026-12-06.

## Regras do modo profissional (valem para todos os ciclos)

1. Analisar o jogo atual antes de mexer.
2. Listar 3 pontos que precisam melhorar.
3. Escolher o mais importante (prioridades P1→P6).
4. Verificar se já existe — nunca duplicar.
5. Implementar com qualidade (hospedada + arquivos).
6. Testar (fumaça + sintaxe + standalones) e conferir regressão.
7. Publicar dev → main via token quando verificado.
8. Registrar no BACKLOG.md e no log do dia.
