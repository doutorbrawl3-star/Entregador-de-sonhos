# Física, Movimento e Game Feel — Entregador de Sonhos 3D

Especialista em Física, Movimento e Game Feel (Isaac, 2026-12-06).

## Diagnóstico do movimento atual
- Voo refeito em 2026-12-06: aceleração 40, freio 5,5 (soltar = parar),
  vertical 1.0, banking e arfagem nas curvas, câmera com olhar à frente e
  FOV que abre com a velocidade/turbo, joystick com zona morta, controles
  menores em paisagem, 4 dicas de voo na Noite 1.
- O que funciona: resposta imediata, parar rápido, inclinar nas curvas,
  câmera suave no plano horizontal.
- O que ainda é fraco: ver os 3 problemas abaixo.

## Os 3 problemas mais importantes
1. **Colisão inexistente com casas e árvores** — o personagem atravessa
   objetos; o mundo não reage ao corpo. Quebra a imersão e a sensação de
   "mundo real". (O inventário já registra: só existe colisão por distância.)
2. **Falta de sensação de velocidade e vento** — ✅ RESOLVIDO em
   2026-12-06 (ciclo do vento, categoria B): 64 traços de vento
   azul-claros correm para trás conforme a velocidade (invisíveis
   abaixo de 5 u/s, opacidade 0→0,32 e comprimento 0,4→2,2u, teto em
   23 u/s), e o som do vento — que já existia — passou a respeitar
   "sons desligados" e a calar na pausa/modo foto/menu (dois defeitos
   reais corrigidos de quebra). 1052 verificações no teste de fumaça,
   6/6 rodadas OK; GitHub main 0b81950. O voo rápido agora *parece*
   rápido — falta o veredito do Isaac jogando no celular dele.
3. **Câmera sem antecipação vertical** — a câmera olha à frente no plano
   horizontal, mas subir e descer brusco não tem antecipação nem
   amortecimento; curvas fechadas em alta velocidade perdem leitura.

## Três melhorias possíveis
### A. Colisão suave (soft collision)
Esferas de colisão em casas e árvores; empurrão suave + desaceleração ao
encostar, sem travar o jogador; som leve de raspão de vento.
- Custo: médio. Risco: médio (pode prender o jogador se mal calibrado).
- Impacto: alto na imersão.

### B. Vento e velocidade visíveis — ESCOLHIDA
Partículas de vento que passam conforme a velocidade + linhas de velocidade
sutis + som do vento que cresce com a velocidade.
- Custo: baixo-médio. Risco: baixo. Impacto: alto no game feel — o voo
  refeito passa a *parecer* rápido.
- Desempenho: pool reciclado de partículas, quantidade limitada, desligado
  nas configurações de baixo desempenho; não pode mascarar a música reativa.

### C. Câmera com antecipação vertical e amortecimento
Câmera olha para onde o jogador vai subir/descer, inclina levemente nas
curvas, suaviza com interpolação dependente da velocidade.
- Custo: médio. Risco: baixo-médio (câmera errada enjoa).
- Impacto: médio-alto no conforto.

## Decisão
Priorizada a **B (vento e velocidade visíveis)**: maior ganho de sensação
por custo, menor risco de regressão, e faz o voo refeito ser *sentido*.
✅ IMPLEMENTADA em 2026-12-06 (categoria B): traços de vento + som do
vento corrigido — 1052 verificações no teste de fumaça, 6/6 rodadas OK,
GitHub main 0b81950; hospedada confirmada por handoff (harness 37/37,
com correção extra do builder: o loop força o ganho do vento a 0 em
todo frame fora do voo). A colisão suave (A) vem em seguida, com
calibragem cuidadosa para não prender o jogador; a câmera vertical (C)
depois dela.

## Riscos
- Partículas podem pesar no Redmi Note 8 Pro: limitar quantidade, reciclar
  o pool, respeitar as configurações de baixo desempenho.
- Som do vento não pode mascarar a música reativa à perseguição.
- Linhas de velocidade não podem poluir a tela em paisagem.
- Nada aqui muda regras, preços, entregas ou dificuldade — só sensação.
