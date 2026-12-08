// teste-hospedada-janelas-perigo.js — verifica as 🪟 JANELAS QUE
// ESCURECEM COM O PERIGO na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d): quando um Comedor está caçando, as janelas
// acesas das casas perto dele escurecem (os moradores se escondem) e
// voltam quando a caçada passa — sem texto e sem HUD. A casa do pedido
// atual e a do morador acenando ficam acesas, e a Agência nunca
// escurece. Sem mesh, luz ou som novo: só o brilho das janelas, por casa.
// Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL. Uso:
// node teste-hospedada-janelas-perigo.js (sai com código 0 se tudo passar)
// ATENÇÃO: na hospedada o gatilho de perseguição é 16u — as
// distâncias de perseguição deste harness usam 15u ou menos (o Comedor
// fica a ~12u do jogador e a ~6u do centro da casa).
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];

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
  constructor() { this.domElement = elemStub('canvas'); this.shadowMap = {}; }
  setPixelRatio() {} setSize() {} setClearColor() {}
  render() {}
}
global.THREE.WebGLRenderer = RendererFalso;
vm.runInThisContext(gameSrc, { filename: 'game.js' });

// ---------- boot (async: o boot é fatiado com await ceder(), então o
// laço síncrono antigo nunca chegava ao fim — padrão dos harnesses novos)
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
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function jp() { return teste.estadoJanelasPerigo(); }
// Coloca o jogador na frente da casa i (lado da rua, z=0) e o Comedor
// perto do centro dela, mas longe o bastante do jogador para não roubar
// durante os 60 frames do fade (na hospedada o gatilho é 16u — 3D).
function cacaNaCasa(i, dxCom, dzCom) {
  const c = jp().casas[i];
  const frente = c.z < 0 ? 8 : -8;
  teste.teleportar(c.x + 15, 5, c.z + frente);
  // Comedor a (dxCom,dzCom) do centro da casa, relativo ao jogador
  teste.posicionarComedorI(0, (c.x + dxCom) - (c.x + 15), 3, (c.z + dzCom) - (c.z + frente), 'patrol');
  teste.limparFarejo(0);
}

ok(!!teste && typeof teste.estadoJanelasPerigo === 'function', 'gancho estadoJanelasPerigo exposto');
const idxAceno = html.indexOf('🪟 Ao entregar um sonho, o morador aparece na janela e acena para agradecer!');
const idxJanelas = html.indexOf('🪟 Quando um Comedor caça, as janelas das casas perto dele escurecem — os moradores se escondem! A casa do seu pedido fica acesa, e a Agência nunca escurece.');
ok(idxJanelas > 0 && idxAceno > 0 && idxJanelas > idxAceno,
  'a ajuda do menu explica as janelas do perigo, com o texto exato do pedido, logo depois da linha do aceno');

// ---------- configuração ----------
teste.novaNoite(2); // 1 Comedor, 5 pedidos em 8 casas
// o Comedor nasce num lugar aleatório: se nascer perto do jogador, a
// caçada já está rolando no baseline e o check "sem caçada" falha por
// sorteio, não por regressão — estaciona ele longe ANTES do 1º passo,
// para nenhuma caçada (e nenhum escurecimento) começar
teste.posicionarComedorI(0, 60, 0, 40);
passo(5);
teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
const jp0 = jp();
ok(!!jp0 && jp0.raio === 14 && jp0.fator === 0.25,
  `JANELAS_PERIGO: raio=${jp0 && jp0.raio} fator=${jp0 && jp0.fator} (esperado 14/0.25)`);
ok(!!jp0 && jp0.casas.length === 8, `8 casas com janelas (casas=${jp0 && jp0.casas.length})`);
ok(!!jp0 && jp0.perseguindo === 0, `sem caçada, sem Comedor perseguindo (perseguindo=${jp0 && jp0.perseguindo})`);
ok(!!jp0 && jp0.casas.every(c => c.nivel === 1), 'sem perigo, todas as janelas acesas (nivel 1)');
ok(!!jp0 && jp0.casas.every(c => Math.abs(c.acesa - 1.1) < 0.001 && Math.abs(c.morna - 0.45) < 0.001),
  'brilho base das janelas intacto (acesa 1.1, morna 0.45)');
// casa sem pedido (para escurecer) e casa com pedido (isenta) — a Noite 2
// tem 5 pedidos em 8 casas, então as duas existem
const idxSem = jp0.casas.findIndex(c => !c.pedido);
const idxCom = jp0.casas.findIndex(c => c.pedido);
ok(idxSem >= 0 && idxCom >= 0, `há casa sem pedido (${idxSem}) e com pedido (${idxCom}) na Noite 2`);
const malhasBase = teste.estadoMalhas().total;

// ---------- a casa sem pedido escurece na caçada ----------
const casaSem = jp0.casas[idxSem];
cacaNaCasa(idxSem, 4, 4);
// a caçada demora alguns frames para registrar depois do
// reposicionamento do Comedor — 2 passos já falharam por pouco
passo(5);
const jpCaca = jp();
ok(!!jpCaca && jpCaca.perseguindo === 1, `Comedor perto caça (perseguindo=${jpCaca && jpCaca.perseguindo})`);
// o fade leva ~1s (fade 3/s): depois de 60 frames a casa escureceu
passo(60);
const jpEsc = jp();
ok(!!jpEsc && jpEsc.casas[idxSem].nivel > 0.2 && jpEsc.casas[idxSem].nivel < 0.4,
  `casa perto da caçada escurece (nivel=${jpEsc && jpEsc.casas[idxSem].nivel.toFixed(2)}, esperado ~0.25)`);
ok(!!jpEsc && Math.abs(jpEsc.casas[idxSem].acesa - 1.1 * jpEsc.casas[idxSem].nivel) < 0.01,
  `acesa segue o nível (acesa=${jpEsc && jpEsc.casas[idxSem].acesa.toFixed(2)})`);
ok(!!jpEsc && Math.abs(jpEsc.casas[idxSem].morna - 0.45 * jpEsc.casas[idxSem].nivel) < 0.01,
  `morna segue o nível (morna=${jpEsc && jpEsc.casas[idxSem].morna.toFixed(2)})`);
// a casa mais longe continua acesa — a escuridão é local, não o bairro todo
let idxLonge = 0, dLonge = -1;
jpEsc.casas.forEach((c, i) => { const d = Math.hypot(c.x - casaSem.x, c.z - casaSem.z); if (d > dLonge) { dLonge = d; idxLonge = i; } });
ok(!!jpEsc && jpEsc.casas[idxLonge].nivel > 0.99,
  `casa longe da caçada continua acesa (nivel=${jpEsc && jpEsc.casas[idxLonge].nivel.toFixed(2)}, a ${dLonge.toFixed(0)}u)`);
// a caçada acabou: o Comedor vai para longe e a casa volta a acender
teste.posicionarComedorI(0, 60, 0, 40);
passo(10);
const jpMeio = jp();
ok(!!jpMeio && jpMeio.casas[idxSem].nivel > 0.3 && jpMeio.casas[idxSem].nivel < 0.95,
  `a casa volta a acender aos poucos (nivel=${jpMeio && jpMeio.casas[idxSem].nivel.toFixed(2)} no meio do fade)`);
// a pausa congela o fade no meio do caminho (loop real: updatePlaying não roda pausado)
const nivelPausa = jpMeio.casas[idxSem].nivel;
elementos['btnPause'].click();
bombearRAF(10);
const jpPausa = jp();
ok(!!jpPausa && jpPausa.casas[idxSem].nivel === nivelPausa,
  `fade congelado na pausa (nivel=${jpPausa && jpPausa.casas[idxSem].nivel.toFixed(2)})`);
elementos['btnResume'].click();
// o fade usa dt=1/60 por passo (fator 0,05/frame): do meio do fade até o
// snap (< 0,01 de 1) são ~80 frames — 60 não bastam, o jogo está certo
passo(90);
const jpVolta = jp();
ok(!!jpVolta && jpVolta.casas[idxSem].nivel > 0.99, `casa acesa de novo sem perigo (nivel=${jpVolta && jpVolta.casas[idxSem].nivel.toFixed(2)})`);

// ---------- a casa do pedido atual NÃO escurece com a caçada ao lado ----------
cacaNaCasa(idxCom, 4, 4);
passo(5);
ok(jp().perseguindo === 1, 'Comedor caça ao lado da casa do pedido');
passo(60);
const jpAlvo = jp();
ok(!!jpAlvo && jpAlvo.casas[idxCom].nivel === 1 && jpAlvo.casas[idxCom].pedido,
  `casa do pedido fica acesa na caçada (nivel=${jpAlvo && jpAlvo.casas[idxCom].nivel}, pedido=${jpAlvo && jpAlvo.casas[idxCom].pedido})`);

// ---------- o morador acenando também isenta ----------
// o aceno dura 2,8s — 45 frames cabem; o gancho estadoJanelasPerigo
// confirma a casa acenando (o estadoMoradores não traz o índice da casa)
if (typeof teste.mostrarMoradorTeste === 'function' && typeof teste.limparMoradores === 'function') {
  teste.limparMoradores();
  teste.mostrarMoradorTeste(idxSem, false);
  passo(2);
  ok(jp().casas[idxSem].acenando, 'morador acenando na casa sem pedido');
  cacaNaCasa(idxSem, 4, 4);
  passo(5);
  ok(jp().perseguindo === 1, 'Comedor caça ao lado da casa do morador');
  passo(45);
  const jpMor = jp();
  ok(!!jpMor && jpMor.casas[idxSem].nivel === 1 && jpMor.casas[idxSem].acenando,
    `casa do morador acenando fica acesa (nivel=${jpMor && jpMor.casas[idxSem].nivel}, acenando=${jpMor && jpMor.casas[idxSem].acenando})`);
} else {
  ok(false, 'gancho mostrarMoradorTeste/limparMoradores ausente na hospedada — isenção do morador não verificada');
}

// ---------- menu: o bairro do menu está todo aceso ----------
teste.voltarMenu();
bombearRAF(3);
const jpMenu = jp();
ok(!!jpMenu && jpMenu.casas.every(c => c.nivel === 1), 'janelas acesas no menu');
// regressão: meshes continuam abaixo do teto (só materiais mudaram)
const malhasFim = teste.estadoMalhas().total;
console.log(`INFO  meshes totais: ${malhasBase} → ${malhasFim}`);
ok(malhasFim < 900, `meshes na cena com as janelas do perigo: ${malhasFim} (< 900)`);
ok(malhasFim === malhasBase, `nenhuma mesh nova (total ${malhasBase} → ${malhasFim})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
