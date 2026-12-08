// teste-hospedada-pausa-confirmar.js — verifica o 🔔 CONFIRMAR ANTES DE
// SAIR DA NOITE na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// na tela de pausa, MENU e REINICIAR abandonavam a noite num só toque —
// o progresso da noite, o bônus de +20 ⭐ por completar (e a corrida, na
// Infinita) se perdiam, sem aviso. Agora o 1º toque só ARMA o botão: ele
// vira o botão de perigo (vermelho-alaranjado, o único do jogo), repete
// o verbo ("SAIR MESMO?") e o subtítulo diz o custo — as ⭐ ganhas ficam,
// porque cada ganho já foi salvo na hora. O 2º toque executa. CONTINUAR
// desarma (retomar desarma sempre) e armar um botão desarma o outro: só
// um pede confirmação por vez. Reabrir a pausa nasce desarmada. Nenhuma
// regra muda; o MENU do fim de noite NÃO pede confirmação. Carrega o
// Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-pausa-confirmar.js (sai com código 0 se passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
// o CSS da pausa vive nos blocos <style>: junta todos
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

// ---------- relógio falso + timers virtuais ----------
let tempoFake = 100000;
global.performance = { now: () => (tempoFake += 16) };
let agoraVirtual = 0, timers = [], timerId = 0;
global.setTimeout = (fn, ms) => { const id = ++timerId; timers.push({ id, fn, due: agoraVirtual + (ms || 0) }); return id; };
global.clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
function avancarTempo(ms) {
  agoraVirtual += ms;
  let due = timers.filter(t => t.due <= agoraVirtual);
  timers = timers.filter(t => t.due > agoraVirtual);
  due.forEach(t => { try { t.fn(); } catch (e) { console.log('timer erro:', e.message); } });
}

// ---------- stubs de navegador ----------
function ctx2dStub() {
  const gradiente = { addColorStop() {} };
  return new Proxy({}, {
    get: (t, k) => (k === 'measureText' ? () => ({ width: 10 })
      : (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') ? () => gradiente
      : (...a) => {}),
    set: () => true,
  });
}
function classListStub() {
  const set = new Set();
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (c, f) => { if (f === undefined) set.has(c) ? set.delete(c) : set.add(c); else f ? set.add(c) : set.delete(c); },
    contains: c => set.has(c),
  };
}
const ouvintes = {};
function elemStub(id) {
  const el = {
    id, style: {}, textContent: '', innerHTML: '', className: '', children: [],
    clientWidth: 800, clientHeight: 600, disabled: false, value: '',
    classList: classListStub(),
    parentNode: null,
    appendChild(c) { this.children.push(c); if (c) c.parentNode = this; return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); },
    remove() {},
    setAttribute() {}, getAttribute: () => null,
    querySelector: () => null, querySelectorAll: () => [],
    getContext: () => ctx2dStub(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener(ev, fn) { ((ouvintes[id] = ouvintes[id] || {})[ev] = (ouvintes[id][ev] || [])).push(fn); },
    removeEventListener() {},
    fire(ev, arg) { ((ouvintes[id] || {})[ev] || []).forEach(fn => fn(arg || { preventDefault() {}, stopPropagation() {} })); },
    click() { this.fire('click'); },
  };
  return el;
}
const elementos = {};
const docOuvintes = {};
global.document = {
  getElementById: id => (elementos[id] = elementos[id] || elemStub(id)),
  createElement: tag => elemStub(tag),
  createElementNS: (ns, tag) => elemStub(tag),
  addEventListener: (ev, fn) => { (docOuvintes[ev] = docOuvintes[ev] || []).push(fn); },
  removeEventListener: () => {},
  readyState: 'complete',
  body: elemStub('body'),
  documentElement: elemStub('html'),
};
global.window = global;
global.self = global;
global.navigator = { vibrate() {}, userAgent: 'NodeTest', maxTouchPoints: 0 };
global.devicePixelRatio = 1;
global.innerWidth = 800; global.innerHeight = 600;
global.addEventListener = (ev, fn) => { (docOuvintes[ev] = docOuvintes[ev] || []).push(fn); };
global.removeEventListener = () => {};

// ---------- requestAnimationFrame: roda sob demanda ----------
let filaRAF = [];
global.requestAnimationFrame = fn => { filaRAF.push(fn); return filaRAF.length; };
global.cancelAnimationFrame = () => {};
function bombearRAF(n) {
  for (let i = 0; i < n; i++) {
    const fns = filaRAF; filaRAF = [];
    fns.forEach(fn => { try { fn(); } catch (e) { console.log('RAF erro:', e.message); } });
    avancarTempo(16);
  }
}

// ---------- carrega o Three do artifact + o jogo ----------
vm.runInThisContext(threeSrc, { filename: 'three.min.js' });
if (!global.THREE) { console.log('FAIL  THREE não carregou'); process.exit(1); }
class RendererFalso {
  constructor() { this.domElement = elemStub('canvas'); this.shadowMap = {}; this._pr = 1; }
  setPixelRatio(v) { this._pr = v; } getPixelRatio() { return this._pr; }
  setSize() {} setClearColor() {}
  render() {}
}
global.THREE.WebGLRenderer = RendererFalso;
vm.runInThisContext(gameSrc, { filename: 'game.js' });

// ---------- boot: drena um quadro por vez até o carregamento ficar pronto ----------
(async () => {
let quadros = 0;
while (!global.__gameBooted && quadros++ < 300) { bombearRAF(1); await Promise.resolve(); }
if (!global.__gameBooted) { console.log(`FAIL  jogo não iniciou (boot) após ${quadros} quadros`); process.exit(1); }
bombearRAF(3);

// ---------- verificações ----------
const falhas = [];
let total = 0;
function ok(cond, descricao) { total++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
const el = id => global.document.getElementById(id);
// Um frame de teste = 32ms (o passo direto do gancho): os mesmos números
// de frames da seção do mergulho do teste de fumaça.
const DT = 0.032;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt === undefined ? DT : dt); }
const SUB_PADRAO = 'A noite está te esperando — o tempo está congelado.';
const telaMostrada = id => el(id).classList.contains('show');

// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoPausa === 'function', 'gancho estadoPausa exposto');
ok(!!teste && typeof teste.pausar === 'function' && typeof teste.retomar === 'function',
  'ganchos pausar/retomar expostos');
ok(!!teste && typeof teste.novaNoite === 'function' && typeof teste.iniciarInfinito === 'function'
  && typeof teste.entregarPrimeira === 'function' && typeof teste.moedas === 'function'
  && typeof teste.pedidosAtuais === 'function' && typeof teste.estadoNoite === 'function'
  && typeof teste.estadoMalhas === 'function',
  'ganchos novaNoite/iniciarInfinito/entregarPrimeira/moedas/pedidosAtuais/estadoNoite/estadoMalhas expostos');
if (!teste || typeof teste.estadoPausa !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoPausa');
  process.exit(1);
}

// ---------- contrato no HTML/CSS: o subtítulo tem id (o aviso escreve
// nele), os botões nascem com o texto de sempre e o armado tem estilo
// próprio (vermelho-alaranjado, o único do jogo) ----------
ok(html.includes('<p class="subtitle" id="pausaSub">' + SUB_PADRAO + '</p>'),
  'pausa com subtítulo padrão e id pausaSub (o aviso escreve nele)');
ok(html.includes('id="btnPauseMenu"') && el('btnPauseMenu') && true, 'MENU existe na pausa (btnPauseMenu)');
ok(gameSrc.includes('pausaConfirmar') && gameSrc.includes('desarmarPausa')
  && gameSrc.includes('armarPausa') && gameSrc.includes('SAIR MESMO')
  && gameSrc.includes('REINICIAR MESMO'),
  'fonte: pausaConfirmar/desarmarPausa/armarPausa e os textos de confirmação existem');
ok(estilos.includes('--perigo:') && estilos.includes('.ghostbtn.armado'),
  'CSS com o botão de perigo (.ghostbtn.armado) e o token --perigo');
ok(/\.ghostbtn\.armado\s*\{[^}]*linear-gradient\(180deg,\s*var\(--perigo-claro\),\s*var\(--perigo\)\)/.test(estilos),
  'fonte: o armado usa o gradiente perigo-claro -> perigo');

// ---------- a pausa nasce desarmada ----------
teste.novaNoite(1);
passo(3);
ok(teste.pausar() === 'paused', 'pausar() põe o jogo em pausa');
const p0 = teste.estadoPausa();
ok(!!p0 && p0.confirmar === null && p0.pausado === true && p0.menuArmado === false && p0.reiniciarArmado === false,
  `pausa nasce desarmada (confirmar=${p0 && p0.confirmar}, pausado=${p0 && p0.pausado})`);
ok(telaMostrada('scrPause') && !telaMostrada('scrMenu'), 'a pausa está na tela e o menu não');

// ---------- 1º toque no MENU só arma: a noite continua, o botão vira
// perigo e o subtítulo diz o custo ----------
elementos['btnPauseMenu'].click();
const p1 = teste.estadoPausa();
ok(!!p1 && p1.confirmar === 'menu' && p1.menuTexto === '⚠️ SAIR MESMO?' && p1.menuArmado === true && p1.pausado === true,
  `1º toque arma o MENU ("${p1 && p1.menuTexto}", armado=${p1 && p1.menuArmado})`);
ok(!!p1 && p1.subTexto.includes('abandona a noite') && p1.subTexto.includes('⭐ ganhas ficam') && p1.subTexto.includes('+20 ⭐'),
  `o subtítulo diz o custo ("${p1 && p1.subTexto}")`);
ok(!telaMostrada('scrMenu') && teste.estadoNoite().modo === 'paused',
  'com o MENU armado o jogo continua na noite (menu escondido, modo paused)');

// ---------- armar o REINICIAR desarma o MENU: só um botão pede
// confirmação por vez ----------
elementos['btnPauseRetry'].click();
const p1b = teste.estadoPausa();
ok(!!p1b && p1b.confirmar === 'reiniciar' && p1b.reiniciarTexto === 'REINICIAR MESMO?' && p1b.reiniciarArmado === true && p1b.menuTexto === 'MENU' && p1b.menuArmado === false,
  `armar o REINICIAR desarma o MENU (reiniciar="${p1b && p1b.reiniciarTexto}", menu="${p1b && p1b.menuTexto}")`);

// ---------- CONTINUAR desarma tudo: os botões voltam ao normal e o
// subtítulo também ----------
elementos['btnResume'].click();
const p2 = teste.estadoPausa();
ok(!!p2 && p2.confirmar === null && p2.menuTexto === 'MENU' && p2.menuArmado === false && p2.reiniciarTexto === 'REINICIAR A NOITE' && p2.reiniciarArmado === false && p2.pausado === false,
  `CONTINUAR desarma (menu="${p2 && p2.menuTexto}", pausado=${p2 && p2.pausado})`);
ok(!!p2 && p2.subTexto === SUB_PADRAO,
  `CONTINUAR restaura o subtítulo ("${p2 && p2.subTexto}")`);
ok(teste.estadoNoite().modo === 'playing', 'CONTINUAR volta ao jogo (modo playing)');

// ---------- 2º toque no MENU sai de verdade: o menu abre e o botão
// volta ao normal ----------
teste.pausar();
ok(teste.estadoPausa().confirmar === null, 'reabrir a pausa nasce desarmada');
elementos['btnPauseMenu'].click();
elementos['btnPauseMenu'].click();
ok(telaMostrada('scrMenu') && teste.estadoNoite().modo === 'menu', '2º toque no MENU abre o menu');
const p3 = teste.estadoPausa();
ok(!!p3 && p3.confirmar === null && p3.menuTexto === 'MENU' && p3.menuArmado === false && p3.subTexto === SUB_PADRAO,
  `depois de sair, o botão volta ao normal (menu="${p3 && p3.menuTexto}")`);

// ---------- REINICIAR: 1 entrega feita, 1º toque arma, 2º recomeça a
// noite do zero — os 3 pedidos voltam e as ⭐ da entrega ficam no bolso
// (os pedidos pendentes se leem em pedidosAtuais(); o minimapa da
// hospedada não tem o campo pedidos — divergência conhecida) ----------
teste.novaNoite(1);
passo(3);
ok(teste.pedidosAtuais().length === 3, `Noite 1 começa com 3 pedidos (ativos=${teste.pedidosAtuais().length})`);
const moedasAntes = teste.moedas();
const entrega = teste.entregarPrimeira();
ok(!!entrega && entrega.entregue === true, `a entrega aconteceu (ganho=${entrega && entrega.ganho})`);
passo(2);
ok(teste.estadoNoite().entregues === 1, `1 entrega feita (entregues=${teste.estadoNoite().entregues})`);
ok(teste.moedas() > moedasAntes, `a entrega pagou na hora (moedas ${moedasAntes} -> ${teste.moedas()})`);
const moedasEntrega = teste.moedas();
teste.pausar();
elementos['btnPauseRetry'].click();
const p4 = teste.estadoPausa();
ok(!!p4 && p4.confirmar === 'reiniciar' && p4.reiniciarTexto === 'REINICIAR MESMO?' && p4.reiniciarArmado === true,
  `1º toque arma o REINICIAR ("${p4 && p4.reiniciarTexto}")`);
ok(!!p4 && p4.subTexto.includes('recomeça a noite do zero') && p4.subTexto.includes('⭐ ficam'),
  `o subtítulo do reinício diz o custo ("${p4 && p4.subTexto}")`);
ok(!telaMostrada('scrMenu') && teste.estadoNoite().modo === 'paused',
  'com o REINICIAR armado a noite continua (menu escondido, modo paused)');
elementos['btnPauseRetry'].click();
ok(!telaMostrada('scrPause') && teste.estadoNoite().modo === 'playing',
  '2º toque no REINICIAR retoma a noite (pausa some, modo playing)');
passo(3);
ok(teste.pedidosAtuais().length === 3, `a noite recomeçou do zero (ativos=${teste.pedidosAtuais().length})`);
ok(teste.estadoNoite().entregues === 0, `a noite recomeçou do zero (entregues=${teste.estadoNoite().entregues})`);
ok(teste.moedas() >= moedasEntrega, `as ⭐ da entrega ficaram no bolso (moedas=${teste.moedas()} — >= ${moedasEntrega}: o reinício nunca tira moedas; pode somar +2 se uma estrela dourada colecionável nascer colada no ponto de partida e for pega nos 3 quadros após o recomeço, posição aleatória, 2026-12-08)`);
const p5 = teste.estadoPausa();
ok(!!p5 && p5.confirmar === null && p5.reiniciarTexto === 'REINICIAR A NOITE' && p5.reiniciarArmado === false,
  `depois de reiniciar, o botão volta ao normal (reiniciar="${p5 && p5.reiniciarTexto}")`);

// ---------- Infinita: o aviso fala da corrida, não da noite — e o 2º
// toque no MENU encerra a corrida ----------
teste.iniciarInfinito();
passo(3);
teste.pausar();
elementos['btnPauseMenu'].click();
const p6 = teste.estadoPausa();
ok(!!p6 && p6.confirmar === 'menu' && p6.subTexto.includes('termina a corrida') && p6.subTexto.includes('pontos se perdem') && p6.subTexto.includes('⭐ ganhas ficam'),
  `na Infinita o aviso fala da corrida ("${p6 && p6.subTexto}")`);
elementos['btnPauseMenu'].click();
ok(telaMostrada('scrMenu') && teste.estadoNoite().modo === 'menu' && teste.estadoNoite().infinito === false,
  `2º toque na Infinita encerra a corrida (modo=${teste.estadoNoite().modo}, infinito=${teste.estadoNoite().infinito})`);

// ---------- Infinita: o REINICIAR também fala da corrida — e o 2º toque
// recomeça a corrida do zero ----------
teste.iniciarInfinito();
passo(3);
teste.pausar();
elementos['btnPauseRetry'].click();
const p7 = teste.estadoPausa();
ok(!!p7 && p7.confirmar === 'reiniciar' && p7.subTexto.includes('termina a corrida atual') && p7.subTexto.includes('pontos se perdem') && p7.subTexto.includes('⭐ ganhas ficam'),
  `na Infinita o reinício fala da corrida ("${p7 && p7.subTexto}")`);
elementos['btnPauseRetry'].click();
ok(teste.estadoNoite().modo === 'playing' && teste.estadoNoite().infinito === true && teste.estadoNoite().onda === 1,
  `2º toque na Infinita recomeça a corrida (modo=${teste.estadoNoite().modo}, onda=${teste.estadoNoite().onda})`);
ok(teste.estadoPausa().confirmar === null, 'depois de reiniciar a Infinita, nada fica armado');

// ---------- o MENU do fim de noite NÃO pede confirmação: lá a noite já
// acabou e não há nada a perder (fonte: o handler de btnEndMenu não arma) ----------
const iEnd = gameSrc.indexOf('btnEndMenu');
const segEnd = iEnd >= 0 ? gameSrc.slice(iEnd, gameSrc.indexOf('});', iEnd)) : '';
ok(iEnd >= 0 && segEnd.length > 0 && !/armarPausa|pausaConfirmar/.test(segEnd),
  'MENU do fim de noite não pede confirmação (o handler de btnEndMenu não arma)');

// ---------- censo de meshes: 0 meshes novas ----------
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 881, `censo de meshes intacto na Noite 4: ${malhasNoite4} (baseline 876 + 1 anel da Zona Segura + 4 faixas do limite do voo, 2026-12-08)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

// ---------- regressões ----------
teste.novaNoite(1); passo(3);
const malhasN1 = teste.estadoMalhas().total;
ok(malhasN1 < 900, `Noite 1 abaixo do teto de 900 malhas (${malhasN1})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
