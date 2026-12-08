// teste-hospedada-pinca-sinal.js — verifica o 🧭 SINAL DA PINÇA dos
// Comedores na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// quando 2+ Comedores perseguem, só o primeiro vai direto ao
// jogador — os outros interceptam, mirando o ponto previsto dele.
// Agora o interceptador mostra um "!" laranja (sprite, não malha)
// acima da cabeça, com o mesmo pulso suave do "?" âmbar do farejo.
// Nenhuma regra muda: o papel continua decidido pela pinça.
// Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL. Uso:
// node teste-hospedada-pinca-sinal.js (sai com código 0 se tudo passar)
// ATENÇÃO: na hospedada o gatilho de perseguição é 16u — as
// distâncias de perseguição deste harness usam 15u.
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
let total = 0;
function ok(cond, descricao) { total++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function ec(i) { return teste.estadoComedores().lista[i]; }

ok(!!teste && typeof teste.estadoComedores === 'function', 'gancho estadoComedores exposto');
const idxFarejo = html.indexOf('🐾 Comedor farejando?');
const idxPinca = html.indexOf('⚠️ Dois Comedores perseguindo? O "!" laranja acima de um deles avisa que ele está cortando o seu caminho — vire de repente para quebrar a previsão dele!');
ok(idxPinca > 0 && idxFarejo > 0 && idxPinca > idxFarejo,
  'a ajuda do menu explica o sinal da pinça, com o texto exato do pedido, logo depois da linha do farejo');

// ---------- configuração ----------
teste.novaNoite(3); // noite 3: 2 Comedores
// 🛡️ Zona Segura (2026-12-08): a noite começa no nascimento, dentro da
// zona — as caçadas desta seção precisam começar fora dela
teste.teleportar(0, 6, 0); passo(2);
teste.posicionarComedorI(0, 150, 0, 0, 'patrol');
teste.posicionarComedorI(1, -150, 0, 0, 'patrol');
teste.limparFarejo(0); teste.limparFarejo(1);
passo(2);
const SP = teste.estadoComedores().ia.sinalPinca;
ok(!!SP && SP.cor === '#ff9a3d' && SP.altura === 3.2 && SP.escala === 1.3,
  `config sinalPinca confere (cor ${SP && SP.cor} · altura ${SP && SP.altura} · escala ${SP && SP.escala})`);
ok(ec(0).pincaSinal === false && ec(1).pincaSinal === false, 'sem perseguição, nenhum "!" aparece');

// ---------- (g) o sinal é sprite: a contagem de malhas não se move ----------
const malhasAntes = teste.estadoJardins().malhasCena;

// ---------- (a) 2 perseguindo a 15u: o 1º vai direto sem "!", o 2º intercepta com "!" ----------
teste.posicionarComedorI(0, 15, 0, 0, 'patrol');
teste.posicionarComedorI(1, -15, 0, 0, 'patrol');
teste.limparFarejo(0); teste.limparFarejo(1);
passo(3);
ok(ec(0).estado === 'chase' && ec(1).estado === 'chase',
  `(a) os dois Comedores estão perseguindo (estados: ${ec(0).estado}, ${ec(1).estado})`);
ok(ec(0).interceptando === false && ec(0).pincaSinal === false,
  '(a) o 1º vai direto atrás do jogador, sem "!"');
ok(ec(1).interceptando === true && ec(1).pincaSinal === true,
  '(a) o 2º intercepta (corta o caminho) e o "!" laranja aparece');
ok(!!ec(1).previsto, '(a) o interceptador tem ponto previsto calculado');
const malhasDepois = teste.estadoJardins().malhasCena;
console.log(`INFO  malhas visíveis (noite 3): ${malhasAntes} → ${malhasDepois} (com o "!" aceso)`);
ok(malhasDepois === malhasAntes, `(g) o sinal é sprite: malhas visíveis não mudam (${malhasAntes} → ${malhasDepois})`);

// ---------- (f) o Alfa interceptando também mostra "!" ----------
teste.forcarEvento('alfa');
ok(teste.estadoComedores().lista.length === 3, '(f) o evento Alfa entrou na lista de Comedores');
teste.posicionarComedorI(0, 15, 0, 0);            // mantém a caçada do 1º
teste.posicionarComedorI(1, -15, 0, 0);           // mantém a caçada do 2º
teste.posicionarComedorI(2, 0, 0, 15, 'chase');   // o Alfa entra perseguindo
passo(3);
ok(ec(2).alfa === true, '(f) o Comedor de índice 2 é o Alfa');
ok(ec(0).interceptando === false && ec(0).pincaSinal === false,
  '(f) com o Alfa na caçada, o 1º continua direto, sem "!"');
ok(ec(2).interceptando === true && ec(2).pincaSinal === true,
  '(f) o Alfa interceptando também mostra o "!" laranja');

// ---------- (b) 3 perseguindo: só o 1º vai direto; o 2º e o 3º interceptam com "!" ----------
teste.novaNoite(4); // noite 4: 3 Comedores
// 🛡️ Zona Segura (2026-12-08): a noite recomeça no nascimento, dentro da zona
teste.teleportar(0, 6, 0); passo(2);
teste.posicionarComedorI(0, 15, 0, 0, 'patrol');
teste.posicionarComedorI(1, -15, 0, 0, 'patrol');
teste.posicionarComedorI(2, 0, 0, 15, 'patrol');
teste.limparFarejo(0); teste.limparFarejo(1); teste.limparFarejo(2);
passo(3);
ok(ec(0).estado === 'chase' && ec(1).estado === 'chase' && ec(2).estado === 'chase',
  `(b) os três Comedores estão perseguindo (estados: ${ec(0).estado}, ${ec(1).estado}, ${ec(2).estado})`);
ok(ec(0).interceptando === false && ec(0).pincaSinal === false,
  '(b) só o 1º vai direto, sem "!"');
ok(ec(1).interceptando === true && ec(1).pincaSinal === true,
  '(b) o 2º intercepta com "!"');
ok(ec(2).interceptando === true && ec(2).pincaSinal === true,
  '(b) o 3º intercepta com "!"');

// ---------- (c) o papel passa: o 1º desiste e o 2º vira o perseguidor direto ----------
teste.posicionarComedorI(0, 60, 0, 0); // 60u: além dos 26u em que a caçada desiste
passo(3);
ok(ec(0).estado === 'patrol' && ec(0).interceptando === false && ec(0).pincaSinal === false,
  `(c) afastado a 60u, o 1º para de perseguir e o sinal dele está apagado (estado: ${ec(0).estado})`);
ok(ec(1).estado === 'chase' && ec(1).interceptando === false && ec(1).pincaSinal === false,
  '(c) o 2º vira o perseguidor direto e o "!" dele apaga');
ok(ec(2).estado === 'chase' && ec(2).interceptando === true && ec(2).pincaSinal === true,
  '(c) o 3º continua interceptando, com "!"');

// ---------- (d) 1 só perseguindo: ninguém mostra "!" ----------
teste.novaNoite(2); // noite 2: 1 Comedor
// 🛡️ Zona Segura (2026-12-08): a noite recomeça no nascimento, dentro da zona
teste.teleportar(0, 6, 0); passo(2);
teste.posicionarComedorI(0, 15, 0, 0, 'patrol');
teste.limparFarejo(0);
passo(3);
ok(ec(0).estado === 'chase' && ec(0).interceptando === false && ec(0).pincaSinal === false,
  '(d) sozinho na caçada, o Comedor vai direto e não mostra "!"');

// ---------- (e) farejando: o "?" aparece e o "!" não (nunca juntos) ----------
teste.posicionarComedorI(0, 60, 0, 0, 'patrol');
teste.forcarFarejo(0, 900);
passo(5);
ok(ec(0).farejoSinal === true && ec(0).pincaSinal === false && ec(0).interceptando === false,
  '(e) farejando, o "?" âmbar aparece e o "!" não — nunca juntos');

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
