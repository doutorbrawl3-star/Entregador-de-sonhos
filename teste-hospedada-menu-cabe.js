// teste-hospedada-menu-cabe.js — verifica o 📐 MENU CABE EM 1920×1000 na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d, Missão 02, Fase F,
// 2026-12-08): em 1920×1000 o menu em coluna única passava de 1000px de
// altura — "📖 A história" nascia 2px abaixo da dobra e "apagar save" 31px
// abaixo, totalmente invisível no 1º quadro (medição ao vivo no GitHub
// Pages, 2026-12-08 06:50–06:58) — e o topo também estava cortado: o
// emblema do logotipo aparecia só de y=0 a y≈65, inalcançável ao rolar de
// volta (justify-content:center + overflow). Agora, em viewport larga
// (≥1000px) o menu tem colunas flex independentes (.menuCol) e a .screen
// usa justify-content:safe center, então o topo fica sempre alcançável.
// Adaptação à estrutura hospedada: as colunas são contêineres próprios
// em flex (não a grade compartilhada dos arquivos — ela emparelhava as
// alturas linha a linha e o menu hospedado, mais alto, continuava
// passando de 1000px); as larguras (480/420) e o gap (48px) espelham as
// de lá. Fora do desktop largo os .menuCol são display:contents e o menu
// volta a ser a coluna única de sempre.
// TRÊS COLUNAS (2026-12-08): as duas colunas resolveram o menu de
// ~1580px, mas a caixa visível em 1920×1000 tem 920px e o menu continuava
// rolando por dentro (1324px medidos ao vivo no ciclo das colunas flex —
// a coluna do progresso media 1278px e a da ação 950px no típico e 1111px
// no cheio). A terceira coluna tira o Painel da ação (que sozinho a
// deixava em ~983px no modelo) e o menu passa a caber nos 920px: ação
// ~707px, meio ~712px, progresso ~776px no típico; ~816px, ~766px e
// ~776px no cheio, pelo modelo — painel ~822px e ~862px, abaixo do teto
// de 920px. O preço é conhecido: entre 1000px e 1499px o resto empilha
// meio+progresso e o menu fica mais alto (~1541px no típico e ~1595px no
// cheio, pelo modelo) que as duas colunas antigas (~1324px ao vivo) —
// nessa faixa a caixa visível tem 662–828px e o menu já rolava antes,
// com o JOGAR no 1º quadro. O teto de regressão das duas colunas é
// < 1700px (modelo cheio ~1595px + o resíduo de ~41px da calibração com
// a fonte Baloo 2): o < 1400px do ciclo das colunas flex NÃO vale mais
// aqui — o resto sozinho já mede ~1549px no cheio, porque a coluna do
// progresso hospedada (~776px, com HISTÓRIAS, A história, estrelas e
// moedas) é bem mais alta que a dos arquivos (~550px, 3 links); o
// < 1400px da versão de arquivos continua valendo lá. Se a medição ao
// vivo divergir > 60px do modelo, ajustar o modelo, não a constante.
// A conta das alturas usa os valores EFETIVOS do CSS (o .panel do desktop
// é padding 26px 24px 20px — os 18px do harness da dobra são da media query
// de paisagem baixa, que não vale em 1920×1000) e conta TODOS os cartões
// das três colunas — a versão anterior não contava painel, nível, missões
// e histórias, e calibrava em ~799px medidos ao vivo ANTES desses cartões
// existirem: o modelo afirmava que o menu cabia enquanto o menu real media
// ~1580px. A guarda contra isso voltar é o check de completude abaixo: a
// conta lista cada cartão que está nas colunas, e o teste falha se algum
// cartão do DOM ficar fora da conta. Nenhum texto, botão, cartão ou regra
// do jogo mudou; 0 meshes novas.
// Uso: node teste-hospedada-menu-cabe.js (sai com código 0 se passar)
const fs = require('fs');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

let falhas = 0;
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas++; }

// ---------- 1. estrutura: o menu tem as três colunas, nessa ordem ----------
const menu = html.slice(html.indexOf('id="scrMenu"'), html.indexOf('id="tela-intro"'));
ok(menu.includes('<div class="menuCol menuColAcao">'), 'menu tem a coluna da ação (.menuColAcao)');
ok(menu.includes('<div class="menuColResto">'), 'menu tem o embrulho do resto (.menuColResto)');
ok(menu.includes('<div class="menuCol menuColMeio">'), 'menu tem a coluna do meio (.menuColMeio)');
ok(menu.includes('<div class="menuCol menuColProg">'), 'menu tem a coluna do progresso (.menuColProg)');
ok(menu.indexOf('menuColAcao') < menu.indexOf('menuColResto')
  && menu.indexOf('menuColResto') < menu.indexOf('menuColMeio')
  && menu.indexOf('menuColMeio') < menu.indexOf('menuColProg'),
  'ação → resto (meio → progresso) no DOM (ordem da coluna única estreita)');
const acao = menu.slice(menu.indexOf('<div class="menuCol menuColAcao">'), menu.indexOf('<div class="menuColResto">'));
const meio = menu.slice(menu.indexOf('<div class="menuCol menuColMeio">'), menu.indexOf('<div class="menuCol menuColProg">'));
const prog = menu.slice(menu.indexOf('<div class="menuCol menuColProg">'));
const ordemAcao = ['<div class="logo">', '<p class="subtitle">', 'id="btnPlay"', 'id="btnInfinite"', 'id="infBestLine"', 'id="btnContinue"', 'id="btnStats"', 'id="btnOficina"', 'id="btnSettings"', 'id="btnHow"'];
ok(ordemAcao.every((s, i, a) => i === 0 || acao.indexOf(s) > acao.indexOf(a[i - 1])),
  'coluna da ação na ordem logo → introdução → JOGAR → INFINITA → melhor infinita → CONTINUAR → ESTATÍSTICAS → OFICINA → CONFIGURAÇÕES → COMO JOGAR (sem o painel)');
ok(!acao.includes('id="painelCard"') && !acao.includes('dailyCard') && !acao.includes('albumCard')
  && !acao.includes('tituloCard') && !acao.includes('missoesCard'),
  'nenhum cartão ficou na coluna da ação (o painel saiu para o meio)');
const ordemMeio = ['class="menuMeta"', 'id="painelCard"', 'id="dailyCard"', 'id="albumCard"'];
ok(ordemMeio.every((s, i, a) => i === 0 || meio.indexOf(s) > meio.indexOf(a[i - 1])),
  'coluna do meio na ordem status → PAINEL DA AGÊNCIA → desafio → álbum');
const ordemProg = ['id="tituloCard"', 'id="nivel-menu"', 'id="missoesCard"', 'id="btnHistorias"', 'id="btnStory"', 'id="menuStars"', 'id="menuCoins"'];
ok(ordemProg.every((s, i, a) => i === 0 || prog.indexOf(s) > prog.indexOf(a[i - 1])),
  'coluna do progresso na ordem título → nível → missões → HISTÓRIAS → A história → estrelas → moedas/mochila/asas');
ok(prog.includes('id="btnHistorias"') && prog.indexOf('id="btnHistorias"') > prog.indexOf('id="missoesCard"'),
  'o botão HISTÓRIAS mora na coluna do progresso, depois das missões (o cartão saiu para a tela própria)');
ok(!prog.includes('id="painelCard"') && !prog.includes('id="historiasCard"') && !prog.includes('class="menuMeta"'),
  'o painel, o status e o cartão de histórias saíram da coluna do progresso');
ok(html.includes('id="scrHistorias"'), 'a tela própria das histórias existe (scrHistorias)');
ok(html.slice(html.indexOf('id="scrHistorias"')).includes('id="historiasCard"'),
  'o cartão de histórias mora na tela própria, não mais no menu');

// ---------- 2. o contrato do CSS: colunas só no desktop largo ----------
// (as regras novas usam regex tolerante a espaço: o builder pode formatar
// o bloco de outro jeito sem mudar o sentido)
ok(estilos.includes('.menuCol{display:contents;}'),
  'fora do desktop largo os .menuCol são display:contents (coluna única de sempre)');
ok(/\.menuColResto\s*\{\s*display\s*:\s*contents\s*;\s*\}/.test(estilos),
  'fora do desktop largo o .menuColResto também é display:contents (coluna única de sempre)');
ok(estilos.includes('@media (min-width:1000px){'),
  'a grade do menu só vale no desktop largo (min-width:1000px)');
ok(/#scrMenu \.panel\{display:flex !important;flex-direction:row;align-items:flex-start;\s*justify-content:safe center;gap:48px;max-width:min\(96vw,1060px\);\}/.test(estilos),
  'painel do menu em linha no desktop largo (flex !important, gap 48px, max-width 1060px, safe center)');
ok(estilos.includes('#scrMenu .menuCol{display:flex;flex-direction:column;gap:12px;min-width:0;}'),
  'colunas em flex vertical com gap 12px');
ok(estilos.includes('#scrMenu .menuColAcao{flex:0 1 480px;}'),
  'coluna da ação com 480px');
ok(/#scrMenu \.menuColResto\{display:flex;flex-direction:column;gap:8px;flex:0\s*1\s*420px;min-width:0;\}/.test(estilos),
  'o resto é a 2ª coluna no desktop largo (flex vertical, 420px, gap 8px)');
ok(/#scrMenu \.menuColProg\{gap:8px;\}/.test(estilos),
  'coluna do progresso com gap 8px no desktop largo (sem flex-basis aqui: dentro do resto, em coluna, 420px fixaria a ALTURA)');
// o flex-basis do progresso só vale no desktop bem largo, quando ele é
// filho direto do painel (linha) de novo — no bloco de 1000px ele não pode
// existir, senão o progresso nasceria com 420px de altura e o conteúdo
// transbordaria por baixo do painel em 1000–1499px
const bloco1000 = estilos.slice(estilos.indexOf('@media (min-width:1000px){'), estilos.indexOf('@media (min-width:1500px){'));
const regraProg1000 = (bloco1000.match(/#scrMenu \.menuColProg\{[^}]*\}/) || [''])[0];
ok(!/flex\s*:/.test(regraProg1000),
  `nenhum flex-basis no progresso dentro do bloco de 1000px ("${regraProg1000}")`);
ok(/@media\s*\(min-width:\s*1500px\)\s*\{/.test(estilos),
  'a terceira coluna só vale no desktop bem largo (min-width:1500px)');
ok(/#scrMenu \.panel\{max-width:min\(96vw,1500px\);\}/.test(estilos),
  'painel do menu alarga para 1500px no desktop bem largo (era 1060px)');
ok(/@media\s*\(min-width:\s*1500px\)[\s\S]*?#scrMenu \.menuColResto\s*\{\s*display\s*:\s*contents\s*;\s*\}/.test(estilos),
  'em ≥1500px o resto vira display:contents (meio e progresso viram colunas próprias)');
ok(/@media\s*\(min-width:\s*1500px\)[\s\S]*?#scrMenu \.menuColMeio\{flex:0\s*1\s*420px;\}/.test(estilos),
  'coluna do meio com 420px no desktop bem largo');
ok(/@media\s*\(min-width:\s*1500px\)[\s\S]*?#scrMenu \.menuColProg\{flex:0\s*1\s*420px;\}/.test(estilos),
  'coluna do progresso com 420px no desktop bem largo');
ok(estilos.includes('#scrMenu .menuCol>*{margin-top:0;margin-bottom:0;}'),
  'margens verticais dos itens zeradas nas colunas (quem espaça é o gap)');
ok(estilos.includes('#scrMenu #dailyCard,#scrMenu #albumCard,#scrMenu #tituloCard,#scrMenu #nivel-menu,#scrMenu #missoesCard{padding:10px 15px 9px;}'),
  'cartões com padding levemente menor no desktop largo (10px/9px) — incluindo o cartão de nível e o de missões');
ok(/\.screen\{[^}]*justify-content:safe center/.test(estilos),
  '.screen com justify-content:safe center (o topo fica alcançável em todas as telas)');
ok(!/\.screen\{[^}]*justify-content:center/.test(estilos),
  'nenhum justify-content:center puro restando na regra .screen');
// os valores efetivos do desktop (fora da media query de paisagem baixa):
ok(/\.logo-emblema\{width:96px;height:96px/.test(estilos), 'emblema do logo com 96px no desktop');
ok(/h1\.title\{font-size:clamp\(32px,9vw,50px\);line-height:1\.04/.test(estilos), 'título com 50px e line-height 1.04 no desktop');
ok(/\.subtitle\{font-size:15\.5px;line-height:1\.5/.test(estilos), 'subtitle com 15.5px / 1.5 no desktop');
ok(/\.bigbtn\{min-height:58px/.test(estilos), 'JOGAR com min-height 58px');
ok(/\.ghostbtn\{min-height:52px/.test(estilos), 'botões secundários com min-height 52px');
ok(/\.panel\{position:relative;border-radius:26px;padding:26px 24px 20px;/.test(estilos), 'painel do desktop com padding 26px 24px 20px');

// ---------- 3. a conta das alturas, com os números do CSS ----------
// Coluna da AÇÃO, estado medido (INFINITA + melhor infinita escondidas),
// SEM o painel: logo = emblema 96 + gap 10 + título 2 linhas × 50 × 1.04
// + margem 2; introdução = linhas visuais pelo método da dobra (cpl pela
// largura da coluna de 480px); JOGAR 58; 5 secundários × 52; 7 gaps × 12.
// Coluna do MEIO, pior caso (desafio destravado, com as 3 opções):
// menuMeta 2 linhas de selos (os 4 spans somam ~516px em 420px de coluna:
// 2 × 12px × 1.2 + margem 16); painel da Agência 231 (padding 19 + head 18
// + resumo 27 + barra 19 + próxima noite 27 + elementos 48 + receitas 27
// + botões 46); desafio = padding 19 + head 18 + texto 22 + margens 16 +
// barra 11 + foot 8 + 19 + opções (margem 10 + 3 × 36 + 2 × 7); álbum =
// padding 19 + head 18 + chips (margem 10 + 2 linhas × 27 + gap 6) + nota
// (margem 10 + 2 linhas × 19); 3 gaps × 12.
// Coluna do PROGRESSO: título = padding 19 + head 18 + atual 22 +
// margens 16 + barra 11 + nota em 2 linhas (margem 8 + 2 × 19 — "Faltam
// 10 entregas para 🕯️ Mensageiro da Noite (+10 ⭐)" quebra em 420px);
// nível = o mesmo desenho do título (atual 17px × 1.3 + margens 7 + 9);
// missões = padding 19 + head 18 + 3 × (margem 10 + texto 21 + barra 17 +
// recompensa 24) + nota em 2 linhas (margem 8 + 2 × 19); HISTÓRIAS (52) e
// A história (52) como botões; estrelas 38 × 1.2; moedas 23 + margem 2;
// 7 gaps × 8.
// O estado medido USA o desafio com opções (dailyH), não o travado: o
// builder mediu típico e cheio com o desafio fresco, e o progresso deu
// 1278px nos dois estados — o travado só vale para um save com o desafio
// já em andamento, que é MENOR, não o pior caso.
const subTxt = acao.slice(acao.indexOf('<p class="subtitle">'), acao.indexOf('</p>'));
const subPartes = subTxt.split('<br/>').map(s => s.replace(/<[^>]+>/g, ''));
const cpl = Math.max(10, Math.floor(480 / (15.5 * 0.5)));
const linhasSub = subPartes.reduce((a, s) => a + Math.max(1, Math.ceil(s.length / cpl)), 0);
const logoH = 96 + 10 + 2 * 50 * 1.04 + 2;
const subH = linhasSub * 15.5 * 1.5;
const painelH = 19 + 18 + (6 + 21) + (8 + 11) + (6 + 21) + (6 + 2 * 21) + (6 + 21) + (10 + 36);
const painelCheioH = painelH + 2 * (6 + 21);
const colAcaoMedido = logoH + subH + 58 + 5 * 52 + 7 * 12;
ok(linhasSub >= 3, `introdução com ${linhasSub} linhas visuais na coluna de 480px (mínimo 3: 2 pelo <br/> + quebra da 1ª parte)`);
const menuMetaH = 2 * 12 * 1.2 + 16;
const dailyH = 19 + 18 + 22 + 16 + 11 + 8 + 19 + 10 + (3 * 36 + 2 * 7);
const albumH = 19 + 18 + 10 + (2 * 27 + 6) + 10 + 2 * 19;
const tituloH = 19 + 18 + 22 + 16 + 11 + 8 + 2 * 19;
const nivelH = 19 + 18 + 23 + 16 + 11 + 8 + 19;
const missoesH = 19 + 18 + 3 * (10 + 21 + 17 + 24) + (8 + 2 * 19);
const colMeioMedido = menuMetaH + painelH + dailyH + albumH + 3 * 12;
const colProg = tituloH + nivelH + missoesH + 52 + 52 + 38 * 1.2 + 25 + 7 * 8;
const painel3Medido = Math.max(colAcaoMedido, colMeioMedido, colProg) + 26 + 20;
ok(painel3Medido < 920, `painel em três colunas no estado medido: ~${Math.round(painel3Medido)}px (ação ~${Math.round(colAcaoMedido)}px, meio ~${Math.round(colMeioMedido)}px, progresso ~${Math.round(colProg)}px — abaixo dos 920px da caixa visível)`);
// Estado cheio: INFINITA (58) + melhor infinita (23 + margem 4) + 2 gaps,
// painel com pronto + preparado (+54).
const colAcaoCheio = colAcaoMedido + 58 + 23 + 4 + 2 * 12;
const colMeioCheio = menuMetaH + painelCheioH + dailyH + albumH + 3 * 12;
const painel3Cheio = Math.max(colAcaoCheio, colMeioCheio, colProg) + 26 + 20;
ok(painel3Cheio < 920, `painel em três colunas no estado cheio: ~${Math.round(painel3Cheio)}px (ação ~${Math.round(colAcaoCheio)}px, meio ~${Math.round(colMeioCheio)}px, progresso ~${Math.round(colProg)}px — abaixo dos 920px)`);
// Largura: as três colunas cabem no painel — no teto de 1500px com folga,
// e em viewport de 1500px encolhem só 24px pelo flex-shrink, sem quebrar.
ok(480 + 420 + 420 + 2 * 48 <= 1500 - 48, 'três colunas (1416px) cabem no painel de 1500px com o padding');
ok(480 + 420 + 420 + 2 * 48 - (1440 - 48) <= 48, 'em viewport de 1500px as colunas encolhem só 24px (flex-shrink), sem overflow');
// DUAS colunas no desktop largo (1000–1499px): o resto empilha meio +
// progresso na 2ª coluna — o preço conhecido desta mudança: a pilha mede
// mais que as duas colunas antigas (~1324px ao vivo), porque o painel
// saiu da ação e foi para o lado que já era o mais alto. Nessa faixa a
// caixa visível tem 662–828px e o menu já rolava antes, com o JOGAR no
// 1º quadro — o teto aqui é só de regressão (< 1700px; o < 1400px do
// ciclo anterior não vale mais — o resto sozinho já mede ~1549px no
// cheio), para nenhuma mudança futura passar em silêncio.
const restoMedido = colMeioMedido + 8 + colProg;
const restoCheio = colMeioCheio + 8 + colProg;
const painel2Medido = Math.max(colAcaoMedido, restoMedido) + 26 + 20;
const painel2Cheio = Math.max(colAcaoCheio, restoCheio) + 26 + 20;
ok(painel2Medido < 1700, `painel em duas colunas no estado medido: ~${Math.round(painel2Medido)}px (teto de regressão 1700px; a pilha meio+progresso domina)`);
ok(painel2Cheio < 1700, `painel em duas colunas no estado cheio: ~${Math.round(painel2Cheio)}px (teto de regressão 1700px)`);
ok(painel2Cheio > painel3Cheio,
  'as duas colunas são mais altas que as três (a pilha empilha o que a 3ª coluna separa)');
// em viewport de 1000px as duas colunas encolhem só 36px pelo
// flex-shrink, sem quebrar (ação 480 + resto 420 + gap 48 = 948px no
// painel de 960px, conteúdo 912px)
ok(480 + 420 + 48 - (960 - 48) <= 48, 'em viewport de 1000px as colunas encolhem só 36px (flex-shrink), sem overflow');
// ---------- 3b. completude: a conta lista TODOS os cartões das colunas ----------
// (a falha que este ciclo corrige: o modelo antigo não contava painel,
// nível, missões e histórias, e afirmava que o menu cabia. Se um cartão
// novo entrar numa coluna e não entrar na conta, este check falha.)
const reCartoes = /id="(painelCard|dailyCard|albumCard|historiasCard|tituloCard|nivel-menu|missoesCard)"/g;
const cartoesAcao = [...acao.matchAll(reCartoes)].map(m => m[1]);
const cartoesMeio = [...meio.matchAll(reCartoes)].map(m => m[1]);
const cartoesProg = [...prog.matchAll(reCartoes)].map(m => m[1]);
ok(cartoesAcao.length === 0,
  `coluna da ação sem cartões (${cartoesAcao.join(', ') || 'nenhum'} — o painel saiu para o meio)`);
ok(cartoesMeio.length === 3 && ['painelCard', 'dailyCard', 'albumCard'].every(c => cartoesMeio.includes(c)),
  `coluna do meio com os 3 cartões contados na altura (${cartoesMeio.join(', ')})`);
ok(cartoesProg.length === 3 && ['tituloCard', 'nivel-menu', 'missoesCard'].every(c => cartoesProg.includes(c)) && !cartoesProg.includes('historiasCard'),
  `coluna do progresso com os 3 cartões contados na altura (${cartoesProg.join(', ')}) e sem o de histórias`);
ok(!menu.includes('id="historiasCard"') || html.slice(html.indexOf('id="scrHistorias"')).includes('id="historiasCard"'),
  'o cartão de histórias não está no menu (só na tela própria)');

// ---------- 4. a fiação continua (o DOM reagrupado não quebrou nada) ----------
ok(/\$\('btnHow'\)\.addEventListener\('click',function\(\)\{sfx\('click'\);showScreen\('scrHow'\);/.test(html),
  'btnHow abre a scrHow');
ok(/\$\('btnHowBack'\)\.addEventListener\('click',function\(\)\{sfx\('click'\);showScreen\('scrMenu'\);/.test(html),
  'btnHowBack volta ao menu');
ok(/\$\('btnStory'\)\.addEventListener\('click',function\(\)\{sfx\('click'\);abrirIntro\(true\);\}\);/.test(html),
  'btnStory abre a história');
ok(/\$\('btnHistorias'\)\.addEventListener\('click',\s*function\s*\(\)\s*\{\s*sfx\('click'\);\s*showScreen\('scrHistorias'\);/.test(html),
  'btnHistorias abre a tela das histórias');
ok(/\$\('btnHistoriasBack'\)\.addEventListener\('click',\s*function\s*\(\)\s*\{\s*sfx\('click'\);\s*showScreen\('scrMenu'\);/.test(html),
  'btnHistoriasBack volta ao menu');
ok(/function showScreen\(id\)\{screens\.forEach\(function\(s\)\{\$\(s\)\.classList\.toggle\('show',s===id\);\}\);/.test(html),
  'showScreen continua alternando a classe .show');
const idsTela = [...html.matchAll(/<div class="screen[^"]*" id="([^"]+)">/g)].map(m => m[1]);
ok(idsTela.length === 12, `12 telas na hospedada (${idsTela.length})`);
ok(idsTela.includes('scrHistorias'), 'a tela scrHistorias existe entre as telas');
const paineisMenu = (menu.match(/<div class="panel">/g) || []).length;
ok(paineisMenu === 1, `menu com um único .panel (${paineisMenu})`);

console.log(falhas === 0 ? '\nHARNESS MENU-CABE: OK' : `\nHARNESS MENU-CABE: ${falhas} FALHA(S)`);
process.exit(falhas === 0 ? 0 : 1);
