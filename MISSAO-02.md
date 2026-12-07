# MISSÃO 02 — Redesign profissional, gameplay e aplicativo instalável
Diretriz do Isaac, 2026-12-07. Esta missão passa a ser a prioridade do loop
contínuo — antes da expansão do Super Prompt (EVOLUCAO-DEFINITIVA.md), que
fica como base futura (seção 6: preparar arquitetura, não implementar sistema
incompleto). Regra da missão: polir o que existe, não empilhar novidade.

## Verificação real feita em 2026-12-07 (antes de planejar)
- Repo publicado NÃO tem PWA: `manifest.json`, `sw.js`, `service-worker.js`,
  `icons/icon-192.png`, `icons/icon-512.png` e `favicon.ico` retornam 404
  na API do GitHub. O jogo hoje NÃO é instalável no Android.
- `index.html` (199 linhas) carrega o Three.js do CDN cdnjs — a primeira
  abertura precisa de internet. Existe `vendor/three-r128.min.js` local, mas
  o `index.html` não o usa. O `standalone-offline.html` embute o motor.
- `js/jogo.js` tem 9391 linhas (o grosso do jogo); `style.css` 239 linhas
  já com a paleta "Noite Acolhedora" em `:root` (ciclo da linguagem visual
  da interface) — o redesign constrói sobre ela, não a substitui.
- HUD tem ~15 chips (noite, tempo, moedas, entregas, combo, bolha,
  corrente, rasante, anel, segredo, nuvem, lua, relâmpago, especial,
  evento, vidas, vento) — o "excesso de informações na tela" é real.
- Controles mobile existem (joystick + ▲/▼ + PÓ + TURBO + ENTREGAR) e
  precisam de auditoria de posição/tamanho/sobreposição, não de reconstrução.

## Fases (ordem de execução do loop)

### Fase A — PWA instalável (seções 7 e 8, obrigatória, primeira) — ✅ CONCLUÍDA 2026-12-07 (implementação direta, Missão 03): manifest + SW + ícones no ar, GitHub main 893d92e, Pages verificado (200). Falta só o teste de instalação no Android do Isaac.
- `manifest.json`: nome "Entregador de Sonhos 3D", curto "Sonhos 3D",
  display standalone, orientação, cores de tema, ícones, start_url e scope
  compatíveis com GitHub Pages (`/Entregador-de-sonhos/`).
- `sw.js`: cache dos arquivos do jogo, abertura offline, estratégia de
  atualização com versionamento (nunca servir versão incompatível), fallback
  sem rede. Pré-requisito: `index.html` passa a usar
  `vendor/three-r128.min.js` em vez do CDN, para o offline ser real.
- Identidade: ícone principal (entregador mágico voando sobre a cidade à
  noite, sonho luminoso, lua e estrelas — legível pequeno, sem texto
  miúdo), 192, 512, maskable, favicon, apple-touch-icon, imagem de
  apresentação e logo da tela inicial. Ícones gerados por código (canvas),
  sem dependência externa.
- Verificação: instalar no Android pelo Chrome, abrir sem barra do
  navegador, fechar e reabrir offline, atualizar versão sem conflito.

### Fase B — Redesign visual (seção 2)
- Logotipo, tipografia (só fontes do sistema — nada externo, regra do
  offline), paleta consolidada no `:root`, botões com hierarquia e resposta
  ao toque, menus/telas (inicial, carregamento, loja, inventário, pausa,
  vitória, derrota, estatísticas) numa só linguagem, animações suaves de
  abrir menu/comprar/recompensa/objetivo.
- HUD: agrupar e esconder chips fora de contexto (só mostrar o que vale
  naquela noite/momento) — menos informação, mesma informação útil.
  ✅ CONCLUÍDO 2026-12-07 (ciclo do HUD enxugado, categoria E): duas
  fileiras com prioridade (principal com o vital + foto/pausa sempre ao
  alcance; contextual com os chips do momento, quebrando de linha),
  contadores de progresso só depois da 1ª coleta e fade de entrada dos
  chips — GitHub main 3a29bac; hospedada com harness novo 68/68.
  O resto da Fase B (logotipo, tipografia, botões, telas, animações)
  continua pendente para os próximos ciclos.

### Fase C — Jogabilidade (seção 3)
- Voo: refinamento contínuo (resposta, aceleração/desaceleração, curvas,
  subida/descida, câmera, sensação de velocidade) — nunca reconstrução.
- Entregas: identificação das casas, clareza do objetivo, feedback visual
  e sonoro de conquista por entrega.
- Perseguição: personalidades já existem — auditar justiça (sem perseguição
  injusta) e sensação de perigo. Não endurecer artificialmente.

### Fase D — Controles mobile (seção 4)
- Auditoria completa: joystick confortável, botões com tamanho/espaçamento,
  feedback ao pressionar, nada cobrindo nada, adaptação a telas diferentes
  (retrato e paisagem). Comandos de PC preservados.

### Fase E — Progressão (seção 5)
- Auditoria de preços, recompensas, ritmo e repetitividade com os sistemas
  que existem (estrelas, fragmentos, anéis, correntes, loja, combos,
  estatísticas). NENHUMA moeda ou colecionável novo. Se algo atrapalhar,
  propor a melhoria antes de remover.

### Fase F — Abertura, desempenho e testes reais (seções 9, 10, 11)
- Abertura: logo + animação curta + carregamento REAL (amarrado ao
  carregamento dos recursos, não animação falsa).
- Desempenho: FPS, memória, geometria, sombras, partículas, bateria;
  opções de qualidade gráfica se necessário.
- Testes reais (seção 11): menu, novo jogo, continuar, controles, câmera,
  voo, entregas, loja, inventário, save, configurações, modo foto, pausa,
  troca de telas, instalação PWA, ícones, atualização, recarregar após
  reiniciar, console sem erros. Nada declarado como testado sem ter sido.

## Entrega final (seção 12)
Arquivos atualizados + manifest + SW + ícones + logo + capa + código
revisado + instruções de publicação no GitHub Pages + instruções de
instalação no Android. O que não puder ser concluído é explicado com
franqueza — nada inventado, nenhum botão sem função, nenhum recurso
removido sem justificativa.

## Relação com o Super Prompt
- O dia (EVOLUCAO-DEFINITIVA Fase 1) NÃO é implementado aqui: só se
  prepara a arquitetura (seção 6) para ele não nascer torto.
- Depois da Missão 02, o loop volta ao plano de evolução — com um produto
  profissional por baixo.
