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
