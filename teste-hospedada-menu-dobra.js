// teste-hospedada-menu-dobra.js — verifica o 📖 MENU ACIMA DA DOBRA na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d, Missão 02, Fase F,
// 2026-12-07): o menu (#scrMenu) carregava um <p class="subtitle"> com
// ~26 linhas de texto de sistemas ANTES dos cartões e do JOGAR — o
// JOGAR nascia a ~1400px no mobile 390×844. Agora o subtitle tem só
// 2 linhas, as 24 retiradas vivem no fim do .howto da #scrHow (que já
// existia) e o JOGAR (#btnPlay) foi movido para logo depois do subtitle,
// antes dos cartões — a mesma ordem da versão de arquivos (botões antes
// dos cartões). Só estrutura/texto: nenhuma regra muda, 0 malhas novas.
// A conta da dobra usa os valores EFETIVOS do CSS (última regra vence —
// há vários blocos <style> com overrides) e também a calibração do
// primeiro bloco; nas duas o JOGAR tem que ficar acima da dobra.
// Uso: node teste-hospedada-menu-dobra.js (sai com código 0 se passar)
const fs = require('fs');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

let falhas = 0;
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas++; }

// ---------- as 11 telas continuam 11 (a scrHow já existia) ----------
const idsTela = [...html.matchAll(/<div class="screen[^"]*" id="([^"]+)">/g)].map(m => m[1]);
ok(idsTela.length === 12, `12 telas na hospedada (${idsTela.length})`);
ok(idsTela.includes('scrHow'), 'a tela COMO JOGAR (scrHow) continua existindo');
ok(idsTela.includes('scrHistorias'), 'a tela das histórias (scrHistorias) existe');

// fatias
const menu = html.slice(html.indexOf('id="scrMenu"'), html.indexOf('id="tela-intro"'));
const how = html.slice(html.indexOf('id="scrHow"'), html.indexOf('id="scrSettings"'));

// ---------- 1. o subtitle do menu encurtou para 2 linhas ----------
const sub = menu.match(/<p class="subtitle">([\s\S]*?)<\/p>/);
ok(!!sub, 'menu tem o <p class="subtitle">');
const subTxt = sub ? sub[1].replace(/<[^>]+>/g, '') : '';
ok(sub && (sub[1].match(/<br\/>/g) || []).length === 1, `subtitle com exatamente 1 <br/> (2 linhas — eram 25)`);
ok(subTxt.includes('Voe pelo bairro à noite, entregue o sonho certo em cada casa antes do amanhecer'),
  'subtitle mantém a 1ª linha (o convite)');
ok(subTxt.includes('🛫 Primeira vez? A história te apresenta e a Noite 1 ensina tudo passo a passo!'),
  'subtitle mantém a 2ª linha (primeira vez)');
ok(subTxt.length < 300, `subtitle curto (${subTxt.length} caracteres — era ~3700)`);

// ---------- 2. o JOGAR foi para logo depois do subtitle, antes dos cartões ----------
// (📐 Menu cabe, 2026-12-08: o menu foi reagrupado em três colunas no
// desktop bem largo — ação, meio (status, painel, desafio, álbum) e
// progresso — então o painel vem depois do COMO JOGAR e o status antes
// dele, na coluna do meio. O que a dobra protege — o JOGAR logo depois
// do subtitle, antes dos cartões — continua valendo, e o harness novo
// teste-hospedada-menu-cabe.js trava a ordem das três colunas.)
const ordem = ['<p class="subtitle">', 'id="btnPlay"', 'id="btnInfinite"', 'id="btnContinue"',
  'id="btnStats"', 'id="btnOficina"', 'id="btnSettings"', 'id="btnHow"', 'class="menuMeta"', 'id="painelCard"',
  'id="dailyCard"', 'id="albumCard"', 'id="tituloCard"', 'id="nivel-menu"', 'id="missoesCard"', 'id="btnHistorias"', 'id="btnStory"'];
ok(ordem.every((s, i, a) => i === 0 || menu.indexOf(s) > menu.indexOf(a[i - 1])),
  'menu na ordem subtitle → JOGAR → INFINITA → botões da ação → status → painel → desafio → álbum → título → nível → missões → HISTÓRIAS → A história');
ok(menu.indexOf('id="btnPlay"') < menu.indexOf('id="dailyCard"'),
  'JOGAR antes dos cartões (antes vinha depois dos 3)');

// ---------- 3. o manual mudou para a scrHow, sem perder nem duplicar ----------
const paras = [...how.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1]);
// 66 = 53 da dobra e anteriores + 3 linhas de ajuda de ciclos depois
// dele (🌳 copas, 🛡️ zona segura, 🌆 limite do voo) + 1 do dia (☀️ O
// dia — 2026-12-08) + 1 dos desejos (🕵️ Desejos da manhã) + 1 do
// dorminhoco (😴 Dorminhoco diurno) + 1 da preparação (★ Preparação da
// manhã — 2026-12-08) + 1 dos turnos (🕰️ Quem trabalha à noite dorme
// de dia — 2026-12-08) + 1 das histórias (📖 Histórias dos moradores —
// 2026-12-08) + 1 da criação (✨ Criação de Sonhos — 2026-12-08) + 1
// dos títulos (🏅 Títulos de Entregador — 2026-12-07) + 1 do nível
// (📈 XP e nível — 2026-12-08) + 1 do painel (🏠 Painel da Agência —
// 2026-12-08) — nenhuma foi removida. A base era 53, não 52:
// o "Entregue tudo antes do céu clarear!" entrou sem atualizar a
// contagem num ciclo anterior (a auditoria das 14:56 já o tinha, antes
// deste ciclo); a conta antiga dizia 59 e já estava 1 atrás.
ok(paras.length === 67, `scrHow com 67 parágrafos (53 da dobra + copas, zona segura e limite do voo + o dia + desejos + dorminhoco + preparação + turnos + histórias + criação + títulos + nível + missões + painel — ${paras.length})`);
const textos = paras.map(p => p.replace(/<[^>]+>/g, ''));
const dups = textos.filter((t, i) => textos.indexOf(t) !== i);
ok(dups.length === 0, `nenhum parágrafo duplicado na scrHow (${dups.length ? dups[0].slice(0, 60) : '0'})`);
const TOPICOS = ['Lua Cheia', 'lua atravessa o céu', 'Segredos do bairro',
  'janelas das casas perto dele escurecem', 'bairro acorda com você',
  'sorteia um evento', 'Lua Vermelha', 'investida do Alfa', 'Chuva de Meteoros',
  'Cada sonho brilha do seu jeito', 'ruas ganharam vida', 'Títulos de Entregador',
  'A noite tem som', 'trovão distante', 'Comedor farejando', 'cortando o seu caminho'];
for (const t of TOPICOS) {
  ok(how.includes(t), `scrHow tem o tema movido "${t}"`);
  ok(!menu.includes(t), `o tema "${t}" saiu do menu`);
}

// ---------- 4. a fiação COMO JOGAR ↔ menu continua ----------
ok(/\$\('btnHow'\)\.addEventListener\('click',function\(\)\{sfx\('click'\);showScreen\('scrHow'\);/.test(html),
  'btnHow abre a scrHow');
ok(/\$\('btnHowBack'\)\.addEventListener\('click',function\(\)\{sfx\('click'\);showScreen\('scrMenu'\);/.test(html),
  'btnHowBack volta ao menu');

// ---------- 5. a conta da dobra, com os números do CSS ----------
// Última regra vence: painel (padding-top), emblema, título, subtitle.
function ultimaProp(sel, prop) {
  const vals = [...estilos.matchAll(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*' + prop + ':\\s*([^;]+);', 'g'))].map(m => m[1].trim());
  return vals.length ? vals[vals.length - 1] : null;
}
const painelPadTop = parseInt((ultimaProp('\\.panel', 'padding') || '18px').split(' ')[0], 10);
const emblema = parseInt((ultimaProp('\\.logo-emblema', 'width') || '96px'), 10);
const tituloClamp = ultimaProp('h1\\.title', 'font-size') || 'clamp(32px,9vw,50px)';
const tituloLH = parseFloat(ultimaProp('h1\\.title', 'line-height') || '1.04');
const subPx = parseFloat(ultimaProp('\\.subtitle', 'font-size') || '15.5px');
const subLH = parseFloat(ultimaProp('\\.subtitle', 'line-height') || '1.5');
ok(painelPadTop === 18 && emblema === 96, `CSS efetivo lido: painel ${painelPadTop}px, emblema ${emblema}px`);
ok(tituloClamp.includes('32px') && tituloClamp.includes('50px'), `título efetivo ${tituloClamp} (line-height ${tituloLH})`);
ok(subPx === 15.5 && subLH === 1.5, `subtitle efetivo ${subPx}px / ${subLH}`);
// topo do JOGAR = topo do painel + padding + logo (emblema + gap 10 +
// título em 2 linhas) + subtitle (linhas visuais + margens 6/18) +
// margem 9 do botão. O painel é centrado na tela; se o conteúdo passa
// de 92dvh, o painel tem 92dvh e o topo é 4dvh.
function topoJogar(vw, vh, tituloPx) {
  const larguraPainel = Math.min(0.94 * vw, 480);
  const larguraTexto = larguraPainel - 40; // padding 20px de cada lado
  const cpl = Math.max(10, Math.floor(larguraTexto / (subPx * 0.5)));
  const linhasSub = sub[1].split('<br/>').reduce((a, s) => a + Math.max(1, Math.ceil(s.replace(/<[^>]+>/g, '').length / cpl)), 0);
  const alturaLogo = emblema + 10 + 2 * tituloPx * tituloLH;
  const alturaSub = 6 + linhasSub * subPx * subLH + 18;
  const conteudo = painelPadTop + alturaLogo + alturaSub + 9 + 50 + 14; // + botão e padding inferior
  const alturaPainel = Math.min(conteudo + 900, 0.92 * vh); // o resto do menu (cartões, botões) passa de 92dvh
  const topoPainel = 20 + ((vh - 40) - alturaPainel) / 2;
  const topo = topoPainel + painelPadTop + alturaLogo + alturaSub + 9;
  return { topo: Math.round(topo), linhasSub };
}
const tituloMobile = Math.min(Math.max(32, 0.09 * 390), 50);
const tituloDesktop = Math.min(Math.max(32, 0.09 * 1440), 50);
const m = topoJogar(390, 844, tituloMobile);
const d = topoJogar(1440, 900, tituloDesktop);
ok(m.topo < 844, `JOGAR a ~${m.topo}px no mobile 390×844 (subtitle com ${m.linhasSub} linhas visuais; era ~1400)`);
ok(d.topo < 900, `JOGAR a ~${d.topo}px no desktop 1440×900 (subtitle com ${d.linhasSub} linhas visuais)`);
// calibração do primeiro bloco (painel 22, emblema 64, título 30/46,
// subtitle 15/1.45): a conclusão tem que ser a mesma
function topoJogarB(vw, vh, tituloPx) {
  const larguraPainel = Math.min(0.94 * vw, 480);
  const larguraTexto = larguraPainel - 44;
  const cpl = Math.max(10, Math.floor(larguraTexto / (15 * 0.5)));
  const linhasSub = sub[1].split('<br/>').reduce((a, s) => a + Math.max(1, Math.ceil(s.replace(/<[^>]+>/g, '').length / cpl)), 0);
  const alturaLogo = 64 + 6 + 2 * tituloPx * 1.02;
  const alturaSub = 6 + linhasSub * 15 * 1.45 + 18;
  const alturaPainel = 0.92 * vh;
  const topoPainel = 20 + ((vh - 40) - alturaPainel) / 2;
  return Math.round(topoPainel + 22 + alturaLogo + alturaSub + 9);
}
const mB = topoJogarB(390, 844, Math.min(Math.max(30, 0.085 * 390), 46));
const dB = topoJogarB(1440, 900, 46);
ok(mB < 844, `calibração do 1º bloco: JOGAR a ~${mB}px no mobile (também acima da dobra)`);
ok(dB < 900, `calibração do 1º bloco: JOGAR a ~${dB}px no desktop (também acima da dobra)`);

console.log(falhas === 0 ? '\nHARNESS MENU-DOBRA: OK' : `\nHARNESS MENU-DOBRA: ${falhas} FALHA(S)`);
process.exit(falhas === 0 ? 0 : 1);
