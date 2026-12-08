// teste-hospedada-tecla-p.js — verifica a ⌨️ TECLA P na versão HOSPEDADA
// (artifact entregador-de-sonhos-3d): o botão ⏸ promete "(P)" no título,
// mas a tecla P não fazia nada — o keydown tratava Espaço, X, C e Esc, e
// não tinha nenhum ramo para KeyP (sonda ao vivo do 4º teste real,
// 2026-12-08: um toque em P não pausou, o cronômetro seguiu andando, e
// o botão ⏸ sempre pausou). Agora P é o mesmo par pausar()/retomar() do
// botão: P pausa no meio da noite (a tela de pausa abre e o relógio
// congela), P de novo retoma, segurar a tecla não alterna sem parar
// (o repeat do keydown é ignorado) e no modo foto a tecla não entra
// (lá só C, Esc e o toque saem). No menu e no fim de noite, pausar()
// volta sozinho porque o jogo não está em andamento. Nenhuma regra muda.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js) +
// o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-tecla-p.js (sai com código 0 se passar)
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
ok(!!teste && typeof teste.novaNoite === 'function' && typeof teste.definirTempoRestante === 'function'
  && typeof teste.estadoNoite === 'function' && typeof teste.estadoMalhas === 'function',
  'ganchos novaNoite/definirTempoRestante/estadoNoite/estadoMalhas expostos');
if (!teste || typeof teste.estadoPausa !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoPausa');
  process.exit(1);
}
function tecla(code, rep) { (docOuvintes.keydown || []).forEach(fn => fn({ code, repeat: !!rep, preventDefault() {} })); }

// ---------- fonte: o ramo KeyP existe, com as guardas repeat e modo foto ----------
// O botão ⏸ promete "(P)" no título — o atalho tem que existir no keydown.
ok(html.includes('id="btnPause"'), 'o botão ⏸ existe no HUD (btnPause)');
ok(/title="Pausar \(P\)"/.test(html), 'o botão ⏸ promete a tecla P no título (o atalho tem que existir)');
const mKeyP = gameSrc.match(/\.code\s*===?\s*'KeyP'/);
ok(!!mKeyP, 'fonte: o keydown tem um ramo KeyP');
const segKeyP = mKeyP ? gameSrc.slice(Math.max(0, mKeyP.index - 60), mKeyP.index + 260) : '';
ok(/!e\w*\.repeat/.test(segKeyP) || /repeat\s*===?\s*false/.test(segKeyP),
  'fonte: o ramo KeyP ignora o repeat (segurar a tecla não alterna sem parar)');
ok(/mode\s*!==?\s*'photo'/.test(segKeyP),
  'fonte: o ramo KeyP não entra no modo foto');
ok(/pauseGame\(\)/.test(segKeyP) && /resumeGame\(\)/.test(segKeyP),
  'fonte: o ramo KeyP usa o mesmo par pauseGame()/resumeGame() do botão');

// ---------- o relógio anda igual nos dois caminhos (equivalência P ≡ botão) ----------
// O gancho passo() chama updatePlaying direto, sem passar pelo portão de
// animate() (só chama updatePlaying com G.mode==='playing'; na pausa só
// renderiza a cena parada) — então o relógio anda nos passos mesmo
// pausado, no botão e no P, do mesmo jeito. O congelamento de verdade
// está provado na versão de arquivos, pelo loop real (o teste de fumaça
// mede o tempo parado na pausa por P); aqui o que vale provar é que P
// pausa exatamente como o botão, inclusive no relógio.
teste.novaNoite(1);
passo(3);
teste.definirTempoRestante(65);
passo(2, 0);
tecla('KeyP');
passo(2);
ok(teste.estadoPausa().pausado === true && telaMostrada('scrPause') && teste.estadoNoite().modo === 'paused',
  `P pausa a noite (pausado=${teste.estadoPausa().pausado}, modo=${teste.estadoNoite().modo})`);
passo(30);
const tempoP = elementos['hudTime'].textContent;
teste.retomar();
passo(2);
teste.novaNoite(1);
passo(3);
teste.definirTempoRestante(65);
passo(2, 0);
teste.pausar();
passo(2);
passo(30);
const tempoBotao = elementos['hudTime'].textContent;
ok(tempoP === tempoBotao,
  `o relógio anda igual por P e pelo botão (${tempoP} vs ${tempoBotao} após 30 passos pausado)`);
teste.retomar();
passo(2);

// ---------- P de novo retoma: a pausa some e o jogo volta ----------
tecla('KeyP');
passo(2);
ok(teste.estadoPausa().pausado === true && telaMostrada('scrPause'),
  'P pausa de novo para o teste do retomar');
tecla('KeyP');
passo(2);
const pp1 = teste.estadoPausa();
ok(!!pp1 && pp1.pausado === false && !telaMostrada('scrPause') && teste.estadoNoite().modo === 'playing',
  `P de novo retoma (pausado=${pp1 && pp1.pausado}, modo=${teste.estadoNoite().modo})`);

// ---------- segurar a tecla não alterna sem parar ----------
tecla('KeyP');
passo(2);
ok(teste.estadoPausa().pausado === true, 'P pausa de novo para o teste do repeat');
tecla('KeyP', true);
passo(2);
ok(teste.estadoPausa().pausado === true && telaMostrada('scrPause'),
  'P segurada (repeat) não retoma sozinha');
teste.retomar();
passo(2);
ok(teste.estadoPausa().pausado === false, 'retomar() retoma após o teste do repeat');

// ---------- P no menu não faz nada ----------
// (o invariante é não mudar nada: nem pausar, nem retomar — o estado que
// o menu deixa é o estado que fica, venha ele de onde vier)
teste.pausar();
elementos['btnPauseMenu'].click();
elementos['btnPauseMenu'].click();
passo(2);
ok(telaMostrada('scrMenu') && teste.estadoNoite().modo === 'menu', 'saída em 2 toques para o menu (preparo do teste do P no menu)');
const pausadoNoMenu = teste.estadoPausa().pausado;
tecla('KeyP');
passo(2);
ok(teste.estadoPausa().pausado === pausadoNoMenu && telaMostrada('scrMenu') && teste.estadoNoite().modo === 'menu',
  `P no menu não muda nada (pausado=${teste.estadoPausa().pausado}, modo=${teste.estadoNoite().modo})`);

// ---------- censo de meshes: 0 meshes novas ----------
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 871, `censo de meshes intacto na Noite 4: ${malhasNoite4} (baseline 870 + 1 anel da Zona Segura, 2026-12-08)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
