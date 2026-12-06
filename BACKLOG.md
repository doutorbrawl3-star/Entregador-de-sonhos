# Backlog de melhorias — Entregador de Sonhos

O agente de melhoria contínua pega o primeiro item pendente, implementa, testa e marca como feito com a data. Ideias novas entram no fim da lista.

## Pendentes
- [ ] Item novo na loja: Lanterna Lunar (aumenta o raio de luz e revela Comedores no minimapa)
- [ ] Sonhos dourados raros: entrega especial que vale o triplo e aparece com brilho
- [ ] Tela de estatísticas no menu (entregas totais, melhor combo, estrelas pegas)
- [ ] Modo foto simples: botão que esconde a interface para tirar print do bairro

## Feitos
- [x] 2026-12-06 — Novo tipo de sonho: Aventura (cor laranja viva #ff6a1a, distinta do âmbar do Tesouro), com pedidos novos nas casas: marcador, placa e luz usam a cor do tipo automaticamente. Agora são 7 tipos; na Noite 4 (8 entregas) todos os 7 aparecem e só 1 se repete. Na versão de arquivos (js/sonhos.js, js/jogo.js, teste de fumaça estendido — 32 verificações OK, incluindo pedido de Aventura na Noite 4) e na hospedada (edição do builder, node --check OK); GitHub main c28f2b4.
- [x] 2026-12-06 — Noite 4: bairro maior (8 casas, x=-45..+45, limites do voo x=±68/z=±46), 8 entregas (2 tipos de sonho se repetem, precisa recarregar na Agência), 3 Comedores (vel 88, patrulha alargada), vento força 6 para o leste que empurra o voo (nuvens mais rápidas, chuva inclina com o vento, indicador "💨 vento →" no HUD); fluxo do jogo atualizado de 3 para 4 noites (continuar, fim de noite, menu e fim de jogo); corrigido bug em voltarMenu() que usava variáveis inexistentes (comedores/pedidos) e quebrava a volta ao menu. Na versão de arquivos (js/sonhos.js, js/jogo.js, js/save.js, index.html, style.css, teste de fumaça estendido — 27 verificações OK, deriva do vento +4u em 60 frames) e na hospedada (edição despachada); GitHub main d6a28b7.
- [x] 2026-12-06 — Chuva leve nas noites 2 e 3 (Noite 1 seca): ~500 pingos em traços inclinados com vento lateral seguindo o jogador, 7 poças brilhantes no asfalto, rua molhada/reflexiva, névoa mais perto e lua mais fraca, som de chuva sintetizado (respeita sons desligados); chuva continua na pausa e para no fim da noite/menu. Na versão de arquivos (js/sonhos.js, js/jogo.js, teste de fumaça estendido — 18 verificações OK) e na hospedada; GitHub main 1aa03c3.
- [x] 2026-12-06 — Reconstruir os modelos 3D com mais detalhe e proporção melhor (casas com beiral, chaminé e varanda de verdade; personagem com corpo, cabeça e asas modeladas em vez de blocos) para reduzir o aspecto low-poly — item estava duplicado nos Pendentes; o trabalho já constava nos Feitos e o código confirma (beiral, chaminé, varanda e personagem detalhado em js/jogo.js). Marcado como feito sem nova implementação.
- [x] 2026-12-06 — Modelos 3D refeitos (casas com beiral, chaminé com tampa, varanda com colunas e telhadinho, janelas com moldura/cruzeta/peitoril/persianas; personagem com corpo, rosto, braços em pose de voo, asas com penas e mochila arredondada; corrigido bug em que o modelo do jogador nunca entrava na cena) na versão de arquivos e na hospedada; teste de fumaça em Node OK (439 meshes, 6 casas com 40 peças cada)
- [x] 2026-12-06 — Pausa de verdade (botão, tecla P/Esc, continuar/reiniciar/menu) na versão de arquivos, branch dev
- [x] 2026-12-06 — Seta-guia, turbo com stamina e vibração na versão de arquivos
- [x] 2026-12-06 — Botões e interface refeitos na versão hospedada (JOGAR dourado, vidro, ícones desenhados)
- [x] 2026-12-06 — Atmosfera na versão hospedada (prédios distantes, névoa, sombra de contato, luz de contorno)
