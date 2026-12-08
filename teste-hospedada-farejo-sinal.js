// teste-hospedada-farejo-sinal.js — verifica o 🐾 SINAL DO FAREJO do
// Comedor na versão HOSPEDADA (artifact entregador-de-sonhos-3d): o
// farejo (pausa de patrulha) passa a se LER de longe — "?" âmbar
// (sprite, não malha) sobre a cabeça, nariz para baixo (inclinação
// no rotation.z) e um "snf-snf" baixinho ao entrar no alcance.
// Nenhuma regra muda: a pausa continua sem cegar e a caçada cancela
// o farejo na hora. Carrega o Three.js que o próprio artifact
// embarca (assets/three.min.js) + o script do jogo extraído do
// index.html, com stubs de DOM/WebGL. Uso:
// node teste-hospedada-farejo-sinal.js (sai com código 0 se tudo passar)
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

// ---------- boot ----------
// boot async: o boot é fatiado com await ceder(), então o laço síncrono
// antigo nunca chegava ao fim — padrão dos harnesses novos (2026-12-08)
(async () => {
let quadros = 0;
while (!global.__gameBooted && quadros++ < 300) { bombearRAF(1); await Promise.resolve(); }
if (!global.__gameBooted) { console.log(`FAIL  jogo não iniciou (boot) após ${quadros} quadros`); process.exit(1); }
bombearRAF(3);


// ---------- verificações ----------
const falhas = [];
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function ec0() { return teste.estadoComedores().lista[0]; }
function mediaInclinacao(n) {
  let s = 0;
  for (let i = 0; i < n; i++) { passo(1); s += ec0().inclinacao; }
  return s / n;
}

ok(!!teste && typeof teste.estadoComedores === 'function', 'gancho estadoComedores exposto');
ok(html.includes('Comedor farejando? O "?" âmbar acima dele e o nariz para baixo contam que ele parou para cheirar o ar — ele ainda pode te ver, mas está distraído!'),
  'a ajuda do menu explica o sinal do farejo, com o texto exato do pedido');

// ---------- noite 2 (1 Comedor): configuração e "?" invisível sem farejo ----------
teste.novaNoite(2);
teste.posicionarComedorI(0, 150, 0, 0, 'patrol'); // estaciona longe antes de qualquer passo
teste.limparFarejo(0);
passo(2);
let ec = teste.estadoComedores();
const SF = ec.ia.sinalFarejo;
ok(!!SF && SF.cor === '#ffcf5c' && SF.altura === 3.2 && SF.escala === 1.3 && SF.inclinacao === 0.35 && SF.somAlcance === 25,
  `config sinalFarejo confere (cor ${SF && SF.cor} · altura ${SF && SF.altura} · escala ${SF && SF.escala} · inclinação ${SF && SF.inclinacao} · somAlcance ${SF && SF.somAlcance})`);
ok(ec0().farejoSinal === false, 'sem farejo, o "?" nasce invisível');

// ---------- farejo forçado a 60u: "?" visível, nariz para baixo, sem som, sem malha nova ----------
teste.posicionarComedorI(0, 60, 0, 0, 'patrol');
passo(1);
const malhasAntes = teste.estadoJardins().malhasCena;
const somAntes = teste.estadoComedores().farejoComedorSom;
teste.forcarFarejo(0, 900);
passo(10);
ok(ec0().farejoSinal === true, 'farejando, o "?" âmbar aparece sobre o Comedor');
const malhasDepois = teste.estadoJardins().malhasCena;
console.log(`INFO  malhas visíveis medidas (noite 2, com o sinal aceso): ${malhasDepois}`);
ok(malhasDepois === malhasAntes, `o sinal é sprite: malhas visíveis não mudam (${malhasAntes} → ${malhasDepois})`);
const inclFarejo = mediaInclinacao(240);
ok(inclFarejo < -0.2, `farejando, o nariz desce: inclinação média ${inclFarejo.toFixed(3)} < -0,2`);
ok(teste.estadoComedores().farejoComedorSom === somAntes, 'a 60u (fora do alcance de 25u) o "snf" não toca');

// ---------- pausa acaba: inclinação volta a ~0 e o "?" some ----------
// o alvo da patrulha vai para 40u de distância: um farejo novo não
// pode rebaixar o nariz no meio da medição da volta
const posE = ec0();
teste.definirPontoPatrulha(0, posE.x + 40, posE.y, posE.z);
teste.limparFarejo(0);
passo(5);
ok(ec0().farejoSinal === false, 'pausa acabada, o "?" some');
const inclVolta = mediaInclinacao(240);
ok(Math.abs(inclVolta) < 0.05, `depois da pausa a inclinação volta a ~0 (média ${inclVolta.toFixed(3)})`);

// ---------- som de farejo: 1x por entrada no alcance ----------
const somBase = teste.estadoComedores().farejoComedorSom;
teste.posicionarComedorI(0, 22, 0, 0, 'patrol'); // 22u: dentro dos 25u do som, fora dos 16u do gatilho de caça
teste.forcarFarejo(0, 900);
passo(3);
ok(teste.estadoComedores().farejoComedorSom === somBase + 1, 'entrar a 22u de um Comedor farejando toca o "snf" (+1)');
ok(ec0().estado === 'patrol', 'a 22u não há caçada: o farejo não cega, mas o gatilho continua a 16u');
passo(30);
ok(teste.estadoComedores().farejoComedorSom === somBase + 1, 'ficar perto NÃO repete o "snf" no mesmo farejo');
teste.posicionarComedorI(0, 60, 0, 0);
passo(3);
teste.posicionarComedorI(0, 22, 0, 0);
passo(3);
ok(teste.estadoComedores().farejoComedorSom === somBase + 2, 'sair e reentrar no alcance toca o "snf" de novo (+1)');
teste.definirSons(false);
teste.posicionarComedorI(0, 60, 0, 0);
passo(2);
teste.posicionarComedorI(0, 22, 0, 0);
passo(3);
ok(teste.estadoComedores().farejoComedorSom === somBase + 2, 'com os sons desligados o "snf" não toca nem conta');
teste.definirSons(true);

// ---------- a caçada cancela o farejo: o sinal apaga na hora ----------
teste.posicionarComedorI(0, 22, 0, 0, 'patrol');
teste.forcarFarejo(0, 900);
passo(3);
ok(ec0().farejoSinal === true, 'farejo novo a 22u: o "?" está aceso antes da caçada');
// 🛡️ Zona Segura (2026-12-08): a noite começa no nascimento, dentro da
// zona — a caçada desta seção precisa começar fora dela, senão o Comedor
// nem persegue e o "?" nunca apaga por caçada
teste.teleportar(0, 6, 0); passo(2);
teste.posicionarComedorI(0, 10, 0, 0); // 10u < 16u: o gatilho de caça dispara
passo(3);
ok(ec0().estado === 'chase' && ec0().farejoSinal === false, 'a caçada começa e o "?" apaga na hora');

// ---------- fim de noite apaga o sinal ----------
teste.fimDeNoite(false);
ok(ec0().farejoSinal === false, 'no fim da noite o "?" está apagado');

// ---------- congelado pelo Pó do Sono: sem som e sem sinal ----------
teste.novaNoite(2);
teste.posicionarComedorI(0, 22, 0, 0, 'patrol');
teste.forcarFarejo(0, 900);
teste.congelarComedor(0, 30);
const somAntesCong = teste.estadoComedores().farejoComedorSom;
passo(5);
ok(teste.estadoComedores().farejoComedorSom === somAntesCong, 'congelado pelo Pó, o Comedor não toca o "snf"');
ok(ec0().farejoSinal === false, 'congelado pelo Pó, o "?" não aparece');

// ---------- medição informativa: malhas visíveis na noite 3 ----------
// (a noite 3 já mediu 921 antes do evento dos meteoros — acima do
// teto de referência 900; segue sob investigação, NÃO é deste ciclo:
// o sinal do farejo soma 0 malhas, como medido acima na noite 2)
teste.novaNoite(3);
passo(2);
console.log(`INFO  malhas visíveis medidas (noite 3, estado inicial): ${teste.estadoJardins().malhasCena}`);

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
