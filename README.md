# 🌙 Entregador de Sonhos

Jogo 3D feito com **Three.js**: você é o entregador da Agência dos Sonhos. Toda noite, voe pelo bairro, carregue a mochila na Agência e entregue o sonho certo em cada casa antes do amanhecer — fugindo dos **Comedores de Pesadelo**, que patrulham o céu e roubam os sonhos da sua mochila.

## Como jogar

Abra o `index.html` no navegador (celular ou PC).

- **Celular:** joystick virtual para voar, botões ▲ ▼ para subir/descer, botão ENTREGAR e botão PÓ.
- **PC:** WASD ou setas para voar, **R** sobe, **F** desce, **Espaço** entrega, **X** usa o Pó do Sono, **SHIFT** (ou botão ⚡) usa o Turbo com barra de stamina. O celular vibra na entrega e quando um Comedor rouba um sonho.

## O jogo

- **7 tipos de sonho:** Voar, Mar, Praia, Jovem, Festa, Tesouro e Aventura (laranja) — cada um com sua cor.
- **3 noites:** Noite 1 (tutorial, 3 entregas, 120s) · Noite 2 (5 entregas, 1 Comedor, 110s) · Noite 3 (6 entregas, 2 Comedores, 100s). O céu clareia conforme o tempo acaba.
- **Loja entre as noites:** Mochila maior (3 → 5 → 8 sonhos), Asas mais rápidas (+25% / +50%) e Pó do Sono (congela os Comedores por 3s).
- **Progresso salvo** no navegador (moedas de estrela, melhorias, noite atual e estrelas).
- **Seta-guia** dourada sobre o personagem apontando para a próxima entrega (ou de volta à Agência).
- **Minimapa** no HUD: janela redonda com o bairro visto de cima — casas com pedidos na cor do sonho (dourado com halo, relâmpago pulsante), a Agência, você (seta branca) e os Comedores revelados pela Lanterna Lunar. Pode ser desligado nas Configurações.

## Estrutura

- `index.html` — telas, HUD e controles
- `style.css` — visual da interface
- `js/sonhos.js` — dados dos sonhos, noites e loja
- `js/jogo.js` — cena 3D, voo, IA dos Comedores, entregas e áudio sintetizado
- `js/loja.js` — tela da loja
- `js/save.js` — salvamento automático

_Projeto criado por Isaac com o Muse._
