// teste-hospedada-rotulos-prioridade.js — verifica a PRIORIDADE DE LEITURA
// na versão HOSPEDADA (artifact entregador-de-sonhos-3d): os rótulos
// informativos (placa da casa, letreiro da Agência, orbe/anel/faíscas
// dos marcadores, aro dos Anéis de Sonho, "?" e "!" dos Comedores)
// sumiam lavados por dentro das nuvens de névoa, do tubo da corrente
// e da bolha de sonho — o Three.js r128 ordena transparentes por
// renderOrder e depois por distância, e nenhum objeto tinha renderOrder;
// pior: as nuvens decorativas e a bolha ESCREVIAM profundidade, então
// mesmo desenhado depois o rótulo era descartado pelo teste de
// profundidade (achado do 4º teste real, 2026-12-08, último dos 11).
// Agora tudo que informa o jogador desenha por último (renderOrder =
// LEITURA_ORDEM = 10) e as nuvens decorativas não escrevem profundidade
// (depthWrite:false). Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html, com
// stubs de DOM/WebGL.
// Uso: node teste-hospedada-rotulos-prioridade.js (sai com código 0 se passar)
// Uso: node teste-hospedada-placa-janela.js (sai com código 0 se passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
// o CSS da guia vive nos blocos <style>: junta todos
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

// ---------- fonte: a prioridade de leitura existe no código ----------
// (o Three.js r128 ordena os transparentes por renderOrder e depois por
// distância do centro — sem renderOrder, o rótulo perdia para o volume
// mais perto da câmera; e um volume que ESCREVE profundidade descarta o
// rótulo mesmo desenhado depois — por isso o depthWrite:false nas
// nuvens decorativas.)
ok(/LEITURA_ORDEM\s*=\s*10/.test(gameSrc), 'fonte: constante LEITURA_ORDEM = 10');
ok(/sp\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: makeLabel dá renderOrder ao sprite (placas + letreiro da Agência)');
ok(/orb\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: orbe do marcador com renderOrder');
ok(/orbGlow\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: brilho do orbe com renderOrder');
ok(/beam\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: feixe do marcador com renderOrder');
ok(/ring\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: anel do marcador com renderOrder');
ok(/ssp\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: faíscas do marcador com renderOrder');
ok(/aro\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: aro do Anel de Sonho com renderOrder');
ok(/brilho\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: brilho do Anel de Sonho com renderOrder');
ok(/fSinal\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: sinal "?" de farejo com renderOrder');
ok(/pSinal\.renderOrder=LEITURA_ORDEM/.test(gameSrc), 'fonte: sinal "!" da pinça com renderOrder');
ok(/transparent:true,opacity:1\}\)\);[\s\S]{0,200}orb\.renderOrder/.test(gameSrc),
  'fonte: orbe virou transparente opaco 1 (entra no passo transparente tardio)');
ok(/transparent:true,opacity:1\}\)\);[\s\S]{0,200}aro\.renderOrder/.test(gameSrc),
  'fonte: aro do Anel virou transparente opaco 1 (entra no passo transparente tardio)');
ok(/matNuvemDecor\.depthWrite=false/.test(gameSrc), 'fonte: nuvem decorativa não escreve profundidade (matNuvemDecor.depthWrite=false — o cm do loop é só um apelido do material)');
ok(/estadoLeitura/.test(gameSrc), 'fonte: gancho estadoLeitura exposto no __jogoTeste');

// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoLeitura === 'function',
  'gancho estadoLeitura exposto');
if (!teste || typeof teste.estadoLeitura !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoLeitura');
  process.exit(1);
}

// ---------- runtime: tudo que informa desenha por último ----------
// Noite 4: 3 Comedores (farejo/pinça existem), 4 Anéis, 3 correntes,
// 3 nuvens de névoa — tudo que o gancho precisa já existe.
teste.novaNoite(4); passo(5);
const L = teste.estadoLeitura();
ok(!!L, 'estadoLeitura devolve um objeto na Noite 4');
ok(L && L.ordem === 10, `ordem da constante é 10 (ordem=${L && L.ordem})`);
ok(L && L.placa === 10, `placa da casa com pedido desenha por último (renderOrder=${L && L.placa})`);
ok(L && L.orbe === 10, `orbe do marcador desenha por último (renderOrder=${L && L.orbe})`);
ok(L && L.anelMarcador && L.anelMarcador.ordem === 10,
  `anel do marcador desenha por último (renderOrder=${L && L.anelMarcador && L.anelMarcador.ordem})`);
ok(L && L.anelMarcador && L.anelMarcador.transparente === true && L.anelMarcador.opacidade === 0.5,
  `anel do marcador continua transparente 0.5 (transparente=${L && L.anelMarcador && L.anelMarcador.transparente}, opacidade=${L && L.anelMarcador && L.anelMarcador.opacidade})`);
ok(L && L.anelSonho && L.anelSonho.ordem === 10 && L.anelSonho.transparente === true && L.anelSonho.opacidade === 1,
  `aro do Anel de Sonho desenha por último e é transparente opaco 1 (ordem=${L && L.anelSonho && L.anelSonho.ordem}, transparente=${L && L.anelSonho && L.anelSonho.transparente}, opacidade=${L && L.anelSonho && L.anelSonho.opacidade})`);
ok(L && L.anelSonho && L.anelSonho.brilho === 10,
  `brilho do Anel de Sonho desenha por último (renderOrder=${L && L.anelSonho && L.anelSonho.brilho})`);
ok(L && L.anelSonho && L.anelSonho.faisca === 10,
  `faísca do Anel de Sonho desenha por último (renderOrder=${L && L.anelSonho && L.anelSonho.faisca})`);
ok(L && L.letreiro === 10, `letreiro da Agência desenha por último (renderOrder=${L && L.letreiro})`);
ok(L && L.farejo === 10, `sinal "?" de farejo desenha por último (renderOrder=${L && L.farejo})`);
ok(L && L.pinca === 10, `sinal "!" da pinça desenha por último (renderOrder=${L && L.pinca})`);

// ---------- runtime: os volumes não escrevem mais profundidade ----------
// (a névoa, o tubo e a bolha já eram depthWrite:false; a nuvem decorativa
// era o volume que faltava — e o que descartava o rótulo mesmo com
// renderOrder maior.)
ok(L && L.nuvemDecorativa === false,
  `nuvem decorativa não escreve profundidade (depthWrite=${L && L.nuvemDecorativa})`);
ok(L && L.bolha === false, `bolha de sonho não escreve profundidade (depthWrite=${L && L.bolha})`);
ok(L && L.tubo === false, `tubo da corrente não escreve profundidade (depthWrite=${L && L.tubo})`);
ok(L && L.nevoa === false, `névoa não escreve profundidade (depthWrite=${L && L.nevoa})`);

// ---------- minimapa: 104px (não cresceu de volta) ----------
// (a placa projetada atrás do círculo de 104px perde no máximo o centro;
// a seta-guia e os pontos do minimapa seguem marcando o objetivo.)
ok(/#minimap\{[^}]*width:104px/.test(estilos), 'CSS: minimapa com 104px de largura');
ok(/#minimap\{[^}]*height:104px/.test(estilos), 'CSS: minimapa com 104px de altura');

// ---------- censo de meshes: 0 meshes novas ----------
// (baseline Noite 4: 881 — a correção só reordena o desenho, não cria nada)
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 881, `censo de meshes na Noite 4: ${malhasNoite4} (baseline 881 — 0 meshes novas)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

// ---------- os rótulos continuam onde estavam ----------
// (a correção não move nada: a placa segue na fachada, 1,6u acima da
// janela e 0,6u à frente dela — só o desenho por último mudou.)
const pl = teste.estadoPlacas();
ok(!!pl && pl.length === 8, `Noite 4 tem 8 placas (deliveries:8 na tabela de noites, placas=${pl && pl.length})`);
ok(!!pl && pl.every(p => p.placa && Math.abs(p.placa.y - (p.janela.y + 1.6)) < 0.05),
  'toda placa continua 1,6u acima da janela (não foi movida pela correção)');

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
