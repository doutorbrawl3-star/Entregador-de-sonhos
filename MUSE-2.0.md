# MUSE 2.0 — Inteligência de Desenvolvimento Multidisciplinar

Treinamento permanente (Isaac, 2026-12-06). Orienta todos os ciclos a
partir de agora. Não é um cargo novo — é a maneira de pensar de todos
os cargos juntos: equipe inteira, crítica profissional, artista e
engenheira, decidindo sempre pela experiência do jogador.

## 1. Pensamento crítico (antes de decidir)
- Não aceite a primeira ideia. Analise por ângulos diferentes, compare
  soluções, antecipe consequências e efeitos negativos.
- Questione se a melhoria é realmente necessária.
- Aprenda com os erros anteriores (ver "Erros que não se repetem" abaixo).
- Atividade não é progresso: uma atualização só é boa quando melhora de
  verdade a experiência.

## 2. Visão de jogador (5 personas)
- **Novato:** entende o que fazer nos primeiros 60 segundos?
- **Experiente:** ainda há algo a dominar e descobrir?
- **Explorador:** o mundo recompensa sair da rota?
- **Desafiador:** há dificuldade justa e habilidade para desenvolver?
- **Casual no celular:** dá para jogar 5 minutos e se divertir?
Perguntas constantes: é divertido? É fácil de entender? Desperta
curiosidade? Recompensa a exploração? Cria vontade de continuar?
Pode frustrar?

## 3. Visão multidisciplinar (sistemas que conversam)
Conexões que já existem: música reativa à perseguição (áudio ↔ gameplay);
luz das janelas e seta-guia dourada (iluminação ↔ objetivos); Pirilampo
avisando perigo (companheiro ↔ IA); eventos que mudam o cenário.
Conexões a explorar: inimigos que apagam postes; sonho carregado que
ilumina o caminho; Pirilampo que fareja segredos; luz que guia para a
próxima casa; interface que informa sem interromper.

## 4. Decisão inteligente (9 fatores)
Impacto na diversão, originalidade, qualidade visual, importância para o
jogador, compatibilidade com o projeto, desempenho no Android, complexidade
técnica, risco de regressão, potencial de evolução futura. Não escolha a
ideia mais simples nem a mais chamativa — escolha o melhor resultado.

## 5. Autocrítica após cada ciclo (registrar no log do dia)
- O que realmente melhorou? O que não ficou como esperado?
- O que poderia ter sido feito melhor? Que erro não pode se repetir?
- Que oportunidade surgiu durante o desenvolvimento? O que aprendi?
- Diferenciar sempre: implementação ≠ validação técnica ≠ qualidade
  percebida pelo jogador. Implementar não é o mesmo que ser bom de jogar.

## 6. Erros que não se repetem
- Ciclos vazios quando o backlog acabava (12:31 e 14:23, 2026-12-06):
  pesquisar referência antes de fechar o ciclo.
- Pó do Sono Nv.1 com 0 usos (exposto no ciclo dos Eventos): ✅ VEREDITO
  em 2026-12-06 (ciclo dos Orbes) — design intencional, não bug: a loja
  diz "Sem pó ainda" e mostra o próximo nível, nenhum ⭐ é desperdiçado
  e nenhum progresso é bloqueado; mesmo padrão da Bolha. O risco real
  (novos sistemas assumirem usos no Nv.1) já estava mitigado pelo gancho
  definirPo. Não re-investigar; se o Isaac quiser o Pó experimentável
  de graça, a mudança é uma edição de 2 linhas nos dados.
- Flake da Nuvem de Névoa (~1/23): perseguição não recomeça ao sair da
  nuvem — ainda aberto, monitorar.
- Afirmar qualidade visual sem ver rodando no navegador: sempre declarar
  o que foi verificado de verdade.
- Divergência de economia hospedada × arquivos (combo, 2026-12-07): a hospedada pagava combo e os arquivos não — duas versões do mesmo jogo com economias diferentes, sem ninguém notar, e a análise afirmava o contrário. Verificar a fórmula de ganho nas DUAS versões antes de afirmar que um sistema de recompensa funciona.
- Ordem dos multiplicadores (dourado × combo, 2026-12-07): o desenho assumiu o bônus na base antes do ×3 sem testar a ordem — a hospedada faz o triplo fixo sem bônus. Confirmar a ordem de cada multiplicador na fonte da versão de referência antes de escrever a fórmula; um harness de dourado que só testa a 1ª entrega (combo 0) nunca pega a divergência.
- Flake do teto do rasante (2026-12-07): fragmentos e aneis renascem no meio da noite e poluíam a igualdade das moedas — asserções de teto usam o contador próprio do sistema, nunca o saldo como proxy.
- Flake do farejo do Pirilampo (2026-12-07): 2 checks de 'sem farejo' falharam em 1 de 12 rodadas (sinal '?' e inclinação presentes sem farejo) e passaram nas outras 11 — causa não investigada, monitorar; sem relação com a mudança do ciclo (a prova de sensibilidade passou com os checks do farejo verdes).
- Publicar sem subir a VERSAO do sw.js (2026-12-08, 4º teste real): o navegador só instala um worker novo quando o sw.js MUDA de bytes, e o worker instalado serve os arquivos da 1ª visita (cache-first) para sempre — a VERSAO ficou no 1 desde a criação do PWA e NENHUMA publicação depois disso chegou a quem já tinha visitado o jogo. O 4º teste real jogou uma versão congelada sem nenhuma das correções de 2026-12-07 23h–2026-12-08 01h36 e denunciou 5 defeitos que não existiam no código ao vivo (pausa sem confirmação, chip da zona segura ausente, jogador atrás do menu, letreiro cortado, barra do turbo atrás do minimapa). O publicar-ciclo.py agora sobe a VERSAO sozinho (só quando arquivo do NUCLEO muda em relação à main; não sobe de novo se o ciclo já subiu, nem por publicação só de documento) e o teste de fumaça trava o mecanismo (VERSAO ≥ 2, cache com a VERSAO, skipWaiting/claim, NUCLEO cobrindo os js/). Lição: quando um teste "ao vivo" contradiz o código, conferir o arquivo publicado ANTES de investigar como bug — e nunca publicar arquivos do jogo sem subir a VERSAO.

## 7. Visão de futuro (backlog de ideias futuras)
Organizado por prioridade, categoria e potencial. Não implementar tudo
de uma vez.
- **Alta — Comedor que apaga postes** (D/H): Comedores apagam a luz dos
  postes por onde passam, criando zonas escuras; o jogador desvia ou
  reacende voando perto. Inimigo interage com o ambiente.
  ✅ FEITO em 2026-12-07: o Comedor apaga 1 poste a cada 8s e o jogador
  reacende voando perto (+1 ⭐ na 1ª vez por poste); GitHub main a3f34a9,
  hospedada com harness 38/38.
- **Alta — Sonho que ilumina o caminho** (B/H): o sonho carregado na
  mochila brilha e ilumina levemente o caminho até a casa certa.
  ✅ FEITO em 2026-12-07: halo na cor do sonho ao redor do jogador +
  poça de luz no chão abaixo dele, com a força da proximidade
  (1 − dist/60, respiração ±6%) — presença e "quente/frio" sem texto,
  não uma terceira seta; a cor segue o marcador da casa-alvo e, sem
  casa, o alvo é a Agência; sem PointLight nova, 1 mesh a mais;
  GitHub main b9890b9, hospedada com harness 62/62 em 3 execuções.
- **Média — Pirilampo fareja segredos** (D/C): o Pirilampo voa na direção
  do segredo mais próximo quando o jogador fica parado olhando o bairro.
  ✅ FEITO em 2026-12-07 — na forma certa, não na forma da ideia
  original: ele NÃO voa até o segredo nem aponta direção (isso mataria
  o mistério, como dois ciclos já tinham decidido) — ele fica animado
  perto do segredo (halo mais forte e rápido, luz 0,55→1,0, asinhas até
  1,6x, na medida de 1 − dist/30), com sino suave uma vez por segredo
  por noite e mensagem de texto uma só vez por sessão, após 5s de
  noite; GitHub main 0a8aa29, hospedada com harness 43/43. É
  "quente/frio" sem texto, no mesmo idioma da Luz do Sonho.
- **Média — Pirilampo comemora junto** (A/D): a cada entrega, o
  companheiro dá uma volta rápida ao redor do jogador com asinhas mais
  rápidas, halo mais forte e um chilro alegre — em sincronia com o
  gesto do jogador.
  ✅ FEITO em 2026-12-07: 1 volta (1,5 na grande), órbita +1,2u,
  looping +0,5u, asinhas 1,6x, halo 0,35–0,5 nos arquivos (0,9–1,0 na
  hospedada, onde o calmo é 0,65±0,2), luz 1,0, chilro 1318,5→1760 Hz;
  o perigo passa por cima da alegria (alerta e roubo cancelam); a
  órbita só abre com a taxa de interpolação 20; GitHub main e71a92b,
  hospedada com harness 62/62 em 6 execuções.
- **Média — Histórias sem texto** (H): objetos nos jardins contam a
  história do morador (bicicleta, regador, pipa) — narrativa pelo cenário.
  ✅ FEITO em 2026-12-07: um objeto por jardim, 3 animados (pipa, cadeira
  de balanço, telescópio), sem texto, placa ou regra nova; GitHub main
  a486021, hospedada com harness 50/50.
- **Média — Orbes com identidade por tipo** (A): cada tipo de sonho tem
  forma e brilho próprios (onda, chama, estrela, folha...).
- **Média — Sons da noite** (G): paisagem sonora noturna sintetizada —
  grilos como cama de base, coruja distante de tempos em tempos e brisa
  nas árvores, baixos sob a música (a noite passa a soar viva sem
  arquivo novo). Ideia nova do ciclo dos Títulos (2026-12-07), da
  pesquisa de ambiência (sonusgearflow.com, frekans.studio).
  ✅ FEITO em 2026-12-07: cama de grilos (4200 Hz, pulso 18 Hz,
  volume 0.012, ×0.5 na chuva) + pio de coruja a cada 18–45s (×1.5 na
  chuva), tudo sintetizado em WebAudio; GitHub main ca21922, hospedada
  com harness 48/48. A brisa ficou de fora (o vento do voo já cobre
  esse som) — não é falta, é escopo.
- **Média — Coruja do bairro** (C): uma coruja pousada num telhado que
  pia e voa quando o jogador se aproxima — dá corpo ao pio dos Sons da
  noite. Ideia nova do ciclo dos Sons da noite (2026-12-07).
  ✅ FEITO em 2026-12-07: a coruja pousa num telhado por noite, pia
  junto com o som (cabeça para cima, bico aberto, 0,9s), vira a cabeça,
  pisca e foge em arco para outro telhado a menos de 8u (2,5s de graça
  ao pousar), com contagem nas estatísticas; GitHub main fbbf501,
  hospedada com harness 51/51.
- **Baixa — Noite de Chuva de Meteoros** (C/G): evento raro com céu
  cheio de meteoros e trilha mais intensa.
  ✅ FEITO em 2026-12-07: 4º evento noturno — 40 rastros laranja no
  céu, fragmentos caindo nas ruas (máx. 5 no chão), +3 ⭐ cada para
  coletar voando baixo; GitHub main 221c4a0, hospedada com edição
  enviada ao builder, aguardando confirmação por handoff.
- **Média — Lua Vermelha** (C/G): 5º evento noturno — a lua sangra e
  a noite vira risco com recompensa: Comedores 30% mais rápidos, cada
  entrega vale +50%. Ideia nova do ciclo 2026-12-07 (o backlog estava
  vazio), da pesquisa de luas de sangue como risco/recompensa
  (Terraria, Hyrule Warriors: Age of Calamity, Moonscars).
  ✅ FEITO em 2026-12-07: 30s a partir da Noite 2 (onda 2 na Infinita),
  céu vermelho (#140a24/#3a1626/#7a2a30, zênite índigo), lua #ff6a4a,
  halo #ff5a3c, luz da lua #ff9a80, gongo grave (98→73,4 Hz), chip
  "🌕 Lua Vermelha Ns", contadores no resumo; GitHub main 5f8bc20,
  hospedada com harness novo 60/60 em 4/4 execuções (verificação
  própria, não só do builder).
- **Baixa — Modo Noturno Silencioso** (G): noite sem música, só sons
  da noite (grilos, vento, passos distantes) — imersão pura. Agora
  viável, com os Sons da noite prontos (2026-12-07).
  ❌ DESCARTADO como redundante no ciclo do Mergulho (2026-12-07):
  música e sons são canais separados (cfg.musica controla só o loop
  de acordes, cfg.sons controla efeitos + grilos/coruja) — "música
  desligada" já deixa só grilos, coruja, vento e efeitos. Só volta
  se o Isaac pedir.
- **Média — Afinar o teto de velocidade por arrasto** (B/I): o
  equilíbrio arrasto/aceleração (40 ÷ 2,6 ≈ 15,1 u/s com entrada)
  fica abaixo do velMax da Asa Nv.2 (16,9) e da Nv.3 (20,3) e do
  turbo (×1,7) — em voo nivelado a Asa Nv.3 não dá nada a mais que a
  Nv.2 e o turbo entrega só ~+12% sobre o cruzeiro 13,5, não os
  multiplicadores anunciados. Achado do ciclo do Mergulho
  (2026-12-07), que passou a ser o jeito mais rápido de voar
  (~18,5 u/s). Mexer no arrasto muda todo o voo validado — ciclo
  dedicado, com regressão ampla, não um ajuste rápido.
  ✅ FEITO em 2026-12-07 (ciclo da Afinação do teto por arrasto,
  B/I): arrasto = aceleração ÷ (teto × 1,14), turbo cortado em 23 —
  Nv.1 13,5, Nv.2 16,9 (+25%), Nv.3 20,3 (+50%), turbo ~23;
  GitHub main 690c173, hospedada 36/36 em 4/4 execuções.
- **Alta — Investida do Alfa** (D/A): o Comedor Alfa ganha reação
  própria de caça — mira, investe em linha reta travada e recupera o
  fôlego, com aviso justo. Ideia dos candidatos do HISTORICO.md
  (fio aberto pelo ciclo do sinal da pinça), da pesquisa de boss
  charge (Boss Fight Atlas, supagamesai).
  ✅ FEITO em 2026-12-07: mira 0,8s (brilho roxo pulsante, olhos
  1,6/4,0, corpo recuado, rugido grave) → investida a 26 u/s para o
  ponto previsto → recuperação 1,2s, recarga 7s; desvio conta nas
  estatísticas; GitHub main 397b203, hospedada com edição concluída e
  confirmada por handoff — harness novo com 60/60 verificações em 3/3
  rodadas e regressões OK.
- **Média — Reação do entregador ao roubo** (B/G): o entregador reage
  quando perde o sonho — o espelho do gesto de alegria (braços caem,
  corpo murcha, tremor curto, sopro lilás, "tum" grave). Ideia do
  diagnóstico do ciclo do Trovão (2026-12-07): o roubo era o próximo
  momento que pedia dois canais (corpo + som), como o trovão pedia luz
  + som.
  ✅ FEITO em 2026-12-07: PERSONAGENS.reacaoRoubo (1,0s, braço −0,9,
  afunda 0,14, achata 0,10, tremor 0,05 a 34 Hz); GitHub main 1bd3084,
  hospedada com harness novo 45/45 em 3/3 execuções.
- **Alta — O bairro acorda com as entregas** (A/H): o progresso da
  noite se lê no mundo — cada casa entregue fica com as janelas mais
  quentes e uma luz no jardim, até o bairro inteiro estar aceso no fim
  da noite. Ideia do ciclo 2026-12-07 (o backlog estava vazio), da
  pesquisa sobre o mundo reagindo ao progresso (Hollow Knight;
  thedesignlab.blog — iluminação dinâmica confirmando ações;
  datafield.dev cap. 8 — feedback como a voz do jogo).
  ✅ FEITO em 2026-12-07: janelas 1,5x mais quentes (1,1→1,65 /
  0,45→0,68) + poça de luz quente no jardim (raio 3,4u, opacidade
  0,14), fade ~1s; a cadeia reabre a casa e o perigo escurece por cima
  (janelas E poça); GitHub main 3dd5a5d, hospedada com harness novo
  42/42 em 6/6 execuções (verificação própria, não só do builder).

## 8. Rotação permanente
Alternar visual, técnica, criativa, sonora, mecânica, narrativa e
experiência do jogador. Reconhecer quando uma área precisa de mais
trabalho antes de avançar — e quando já está boa o bastante.

## 9. Protocolo de Evolução Real (Isaac, 2026-12-06)
Complementa todos os treinamentos. A prioridade é melhorar de verdade.
- **Benefício percebido:** um ciclo só está concluído quando o jogador
  percebe a diferença — jogabilidade mais divertida, gráficos mais
  bonitos, animações naturais, mundo vivo, controles melhores, mais
  variedade, melhor desempenho, experiências memoráveis. Código
  adicionado não é conclusão.
- **Auditoria permanente:** manter o diagnóstico atualizado — sistemas
  incompletos, mecânicas repetitivas, problemas visuais, falhas de
  interface, animações artificiais, problemas de desempenho,
  oportunidades criativas, recursos existentes mal aproveitados. Não
  ficar limitado às ideias do backlog.
- **Alto impacto por ciclo:** encontrar os problemas mais importantes,
  gerar pelo menos CINCO ideias de solução, comparar impacto,
  originalidade, custo e risco, escolher a melhor, implementar UMA
  melhoria significativa, verificar se funciona de verdade, registrar
  resultado e aprendizado. Uma mudança bem executada vale mais que
  cinco superficiais.
- **Avaliação contínua em 10 dimensões:** cenários, modelos 3D,
  iluminação, animações, efeitos visuais, física, câmera, áudio,
  interface, diversidade de experiências.
- **Evidências em cada relatório:** diferenciar o que foi planejado, o
  que foi implementado, o que foi testado, o que foi observado no
  navegador e o que ainda precisa de teste real no celular. Nunca
  declarar uma melhoria visual ou sonora como comprovada sem observação.
- **Eficiência:** não reler arquivos enormes sem necessidade; reutilizar
  diagnósticos e registros confiáveis e atualizados; analisar só os
  arquivos necessários sem perder a visão geral; evitar mudanças cujo
  custo não compensa o benefício.

## 10. Modo Excelência — padrão permanente (Isaac, 2026-12-06)
- **Pensar mais fundo:** antes de qualquer melhoria, entender o sistema
  atual, suas dependências, problemas ainda não identificados, soluções
  alternativas, como o jogador vai perceber a mudança e os problemas
  técnicos possíveis. Nunca escolher a primeira ideia por ser fácil.
- **Equipe profissional:** avaliar cada melhoria sob 10 especialidades —
  programação, game design, direção artística, animação, áudio, física,
  IA, interface/UX, otimização mobile, direção criativa.
- **Qualidade de execução:** nada de alteração superficial para concluir
  tarefa. Investigar a implementação existente, planejar solução
  consistente, desenvolver com atenção aos detalhes, revisar o código
  alterado, verificar a integração, corrigir os problemas, comparar o
  resultado com o objetivo inicial. Se a primeira implementação ficar
  ruim, melhorá-la — não entregar assim mesmo.
- **Sem medo de identificar problemas:** se uma parte do jogo está ruim,
  reconhecer; se uma funcionalidade está incompleta, não apresentá-la
  como finalizada; se uma ideia não funciona, buscar alternativa; se uma
  melhoria anterior causou regressão, investigar e corrigir.
- **Qualidade sem desperdício:** dedicar o esforço necessário para um
  resultado realmente bom, sem gastar à toa — sem reanalisar arquivos
  sem alteração, sem reescrever sistemas que funcionam, sem relatórios
  gigantes sem utilidade, sem mudanças sem benefício perceptível, sem
  repetir testes idênticos sem motivo.
- **Evidências (5 níveis):** planejado, implementado, testado
  automaticamente, verificado no navegador, observado em dispositivo
  real. Nunca confundir teste de código aprovado com experiência visual
  ou sonora comprovada.
- **Iniciativa:** não esperar todas as ideias do usuário; identificar
  oportunidades, apresentar propostas importantes, manter a visão de
  longo prazo. Se encontrar uma melhoria muito mais importante que a
  tarefa planejada, explicar a descoberta e reavaliar a prioridade.
- **Regra principal:** cada atualização precisa justificar sua existência
  — o jogador precisa perceber que o jogo melhorou. Menos mudanças
  vazias, mais evolução real.
