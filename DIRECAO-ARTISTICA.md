# Direção Artística — Entregador de Sonhos 3D

Diretor de Arte (Isaac, 2026-12-06). A identidade visual do jogo se chama
**Noite Acolhedora**: luz quente contra o azul profundo da noite.

## Identidade visual — regras
- **Paleta:** céu índigo profundo (#1a2340) → azul-petróleo → brilho quente
  no horizonte; luz das janelas âmbar (#ffb45e); sonhos dourados; Pirilampo
  verde-dourado; Comedores roxo-sombra com olhos vermelhos.
- **Regra de ouro:** toda luz é quente; a escuridão é azul, nunca preta.
- **Formas:** arredondadas, suaves, acolhedoras — nada de ângulo agressivo.
- **Brilho = magia:** tudo que é sonho, estrela ou Pirilampo brilha; tudo
  que é pesadelo é opaco e escuro.
- **Legibilidade:** silhueta do personagem e dos objetivos sempre visíveis
  de longe; o jogador nunca perde o que importa por causa do cenário.

## Auditoria visual (2026-12-06)
### O que já está bom
- Céu e lua: gradiente com profundidade, lua com crateras e halo, estrelas
  que cintilam (passe de luz e céu, 2026-12-06).
- Janelas com variação de vida (20 acesas, 6 mornas, 6 apagadas) e poças
  de luz sob os postes.
- Névoa, prédios distantes, morador na janela com aceno.

### O que ainda é fraco
- **Casas:** caixas com telhado prismático — todas parecidas; falta
  arquitetura (varanda, chaminé, jardim, cercas, detalhes).
- **Personagem:** modelo simples, animação básica; asas e cachecol sem
  vida própria; pouca expressão.
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Personagens com vida): o
  cachecol agora é uma cauda de 3 elos que esvoaça com a velocidade e
  os olhos piscam — mas o rosto continua sem outras expressões.
  ✅ RESOLVIDO em 2026-12-07 (Gesto de alegria na entrega): os braços
  agora reagem — a cada entrega o entregador levanta os braços em "V",
  dá um pulinho e estica, com faíscas douradas (0,9s normal, 1,3s nas
  especiais) — 1783 verificações no teste de fumaça, GitHub main
  bd07f3c. O que continua fraco: o rosto do jogador não tem outras
  expressões.
- **Comedores:** corpo escuro genérico; falta personalidade e ameaça
  visual (só os olhos vermelhos carregam).
  ✅ PARCIALMENTE RESOLVIDO em 2026-12-07 (Personagens com vida): em
  perseguição os olhos inflam, o corpo estica, as asas batem mais
  rápido e há um tremor ao rugir — a ameaça agora se lê de longe; o
  corpo em si continua uma esfera escura genérica.
- **Sonhos e orbes:** esferas simples; o brilho não conta a diferença
  entre os tipos de sonho.
- **Chão e ruas:** asfalto sem reflexo; falta textura e vida no solo.
- **Interface:** menus funcionais mas genéricos — sem linguagem visual
  própria (foi a primeira reclamação do Isaac: botões feios).

## As 3 melhorias visuais de maior impacto (escolhidas)
1. **Casas com identidade** — variedade de telhados, chaminés, varandas,
   jardins e cercas; cada casa reconhecível de longe. (Mundo 3D)
   ✅ FEITO em 2026-12-06 (primeiro ciclo de direção artística): 5
   telhados, 4 varandas, 5 jardins, 4 chaminés — 8 combinações únicas.
2. **Personagens com vida** — personagem, Pirilampo e Comedores com
   silhueta, material e animação próprios (cachecol ao vento, asas com
   penas, olhos e reações). (Personagens e animações)
   ✅ FEITO em 2026-12-07 (segundo ciclo de direção artística): cachecol
   de 3 elos que esvoaça com a velocidade, olhos do jogador que piscam,
   Pirilampo com asinhas e olhos (olha para onde voa, respira calmo e
   incha em alerta), Comedores com reação de caça (olhos inflam, corpo
   estica, asas mais rápidas, tremor ao rugir) — 1152 verificações no
   teste de fumaça, 6/6 rodadas OK, GitHub main e759bf7. ✅ FEITO em
   2026-12-07 (Gesto de alegria na entrega): braços em pivôs nos
   ombros que sobem em "V" a cada entrega, pulinho e esticada, faíscas
   douradas — 0,9s normal, 1,3s nas especiais — 1783 verificações no
   teste de fumaça, 12/12 rodadas OK, GitHub main bd07f3c. O que
   continua fraco: o rosto do jogador não tem outras expressões; o
   corpo do Comedor continua uma esfera escura genérica.
3. **Linguagem visual da interface** — tipografia, botões, painéis e
   ícones consistentes em todos os menus, bonitos e fáceis no celular.
   (Interface profissional)
   ✅ FEITO em 2026-12-07 (terceiro ciclo de direção artística — fecha
   a trilogia casas → personagens → interface): paleta "Noite
   Acolhedora" em 36 tokens em :root, botão principal dourado com
   gradiente e brilho, secundário em vidro índigo, títulos em caixa
   alta com gradiente dourado e filete, painéis com uma só linguagem
   (o painel da pausa não tinha CSS e ganhou), chips do HUD em pílula
   e telas com fade de entrada — só CSS, sem fonte externa, sem mudar
   regra, posição ou tamanho. 1181 verificações no teste de fumaça,
   6/6 rodadas OK, GitHub main fbfcb58. O que continua fraco: o chão e
   as ruas (asfalto sem reflexo, sem textura e vida no solo) e o rosto
   do jogador (sem outras expressões).

## Regra de qualidade visual (7 verificações antes de aprovar)
1. Melhora de verdade a aparência?
2. Combina com a identidade (Noite Acolhedora)?
3. Melhora a experiência durante a partida?
4. Funciona na câmera real do jogo?
5. Funciona na tela de um celular?
6. Mantém o desempenho (Redmi Note 8 Pro)?
7. Não prejudica outros elementos?

Complexidade não é qualidade. Uma mudança simples que deixa o jogo mais
bonito vale mais que um efeito impressionante que pesa o celular.
