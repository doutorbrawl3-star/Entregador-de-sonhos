# ENTREGADOR DE SONHOS — Plano da 1ª versão (v1)

Criador: Isaac + Muse
Tema original: à noite, o jogador voa de janela em janela entregando o sonho certo
para cada morador, antes do amanhecer, fugindo dos Comedores de Pesadelo.
Loop central: entregar → ganhar moedas de estrela → comprar melhoria → entregar mais e mais rápido.

## Objetivo da v1
Um jogo jogável de ponta a ponta no celular (navegador), pequeno e organizado
em arquivos separados. Nada de arquivo gigante único.

## O que ENTRA na v1
- 1 bairro com 6 casas (mapa 2D, vista lateral, céu noturno com lua e estrelas)
- 3 noites jogáveis:
  - Noite 1: tutorial — 3 entregas, sem Comedores, tempo folgado (120s)
  - Noite 2: 5 entregas, 1 Comedor lento, tempo 110s
  - Noite 3: 6 entregas, 2 Comedores, tempo 100s
- 7 tipos de sonho: Voar, Mar, Praia, Juventude, Festa, Tesouro, Aventura (laranja)
  (cada casa mostra um balão com o ícone do sonho pedido)
- Mochila: começa carregando 3 sonhos; voltou à Agência, recarrega
- Comedores de Pesadelo: voam em patrulha; se encostar, roubam 1 sonho da mochila
- Relógio da noite: barra do céu clareando; acabou o tempo, acaba a noite
- Pontuação: entrega certa = 10 moedas de estrela; entrega rápida (bônus) = +5;
  entrega errada não pune moeda, só não conta; noite completa = bônus de 20
- Loja entre as noites, com 3 melhorias de 3 níveis cada:
  - Mochila: Nv1 3 sonhos (inicial) → Nv2 5 sonhos (30 moedas) → Nv3 8 sonhos (70 moedas)
  - Asa: Nv1 velocidade base → Nv2 +25% (25 moedas) → Nv3 +50% (60 moedas)
  - Pó do Sono: Nv1 sem pó → Nv2 congela Comedor por 3s, 1 uso/noite (40 moedas)
    → Nv3 2 usos/noite (80 moedas)
- Tela de vitória da noite (entregas, moedas, estrelas 1–3) e tela de fim de jogo
  após a Noite 3, com total de moedas e estrelas
- Save automático no aparelho (localStorage): moedas, melhorias e noite atual
- Controles: joystick virtual (esquerda) + botão ENTREGAR (direita);
  no PC, setas/WASD + espaço

## O que NÃO entra na v1 (fica pra v2)
- Mapa dos Sonhos e Relógio de Areia (melhorias extras da loja)
- Prédios altos / vários bairros / Noite Especial
- Sons e música (v1 pode ter só efeitos simples, se sobrar tempo)
- Online, ranking, contas
- Publicar no GitHub (só depois que o Isaac jogar e aprovar aqui)

## Arquivos (separados, pequenos)
- index.html — telas e HUD
- style.css — visual
- js/sonhos.js — tipos de sonho e pedidos
- js/jogo.js — voo, entregas, Comedores, relógio da noite
- js/loja.js — loja e melhorias
- js/save.js — save no aparelho

## Ordem de construção (cada etapa jogável/testável)
1. Esqueleto: tela inicial + céu/cidade desenhados + personagem voando com joystick
2. Entregas: casas com pedidos, mochila, entregar certo/errado, relógio da noite
3. Comedores: patrulha, roubo de sonho, fim da noite e tela de vitória
4. Loja + save: moedas, 3 melhorias, save automático
5. Noites 2 e 3 + tela de fim de jogo + ajustes de dificuldade

## Critério de "pronto"
Isaac consegue, no celular: abrir, jogar a Noite 1 até o fim, comprar uma
melhoria na loja, jogar a Noite 2 com a melhoria funcionando, e fechar/abrir
o jogo sem perder moedas nem melhorias.
