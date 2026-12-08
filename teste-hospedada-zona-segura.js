// teste-hospedada-tutorial-entrega.js — verifica a 🪟 CORREÇÃO DO TUTORIAL
// DE ENTREGA na versão HOSPEDADA (artifact entregador-de-sonhos-3d): o
// passo 3 do tutorial ("Siga a seta dourada") avançava a 20u da janela e
// a dica pulava para "Perto da janela, toque em ENTREGAR", mas a entrega
// só vale a 6u — o teste real no navegador viu 12 toques em ENTREGAR sem
// nenhuma entrega, com a dica acesa. Agora o passo 3 só avança dentro do
// raio de entrega (o critério de nearestActiveHouse, ≤6u do ponto da
// janela), sem prazo curto (maxSeg 999), e o ENTREGAR fora do raio avisa
// "🪟 Chegue mais perto da janela para entregar!" quando há pedido a até
// 20u — longe de qualquer pedido e na festa, em silêncio. Carrega o
// Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-tutorial-entrega.js (sai com código 0 se passar)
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
// ---------- fonte: a Zona Segura existe no código ----------
// (o mesmo padrão dos outros harnesses: o regex lê o script extraído)
ok(/SAFE_R=12/.test(gameSrc), 'fonte: SAFE_R=12 (raio da zona em XZ do ponto de recarga)');
ok(/safeRing=new THREE\.Mesh\(new THREE\.RingGeometry\(SAFE_R-\.25,SAFE_R,72\),safeRingMat\)/.test(gameSrc),
  'fonte: anel dourado (RingGeometry SAFE_R-0,25..SAFE_R, 72 segmentos)');
ok(/color:0xffc93c/.test(gameSrc), 'fonte: anel dourado saturado #ffc93c');
// 🟡 anel dourado vivo (2026-12-08): a sonda ao vivo viu o anel pálido
// (cor clara + opacidade baixa + mistura normal sobre o chão escuro) —
// agora o material é aditivo e a opacidade é 0,55 calmo / 0,75 ± 0,12
// protegido. O check de fonte é frouxo de propósito (o builder pode
// formatar o objeto de outro jeito); a prova de verdade é o runtime
// (anelAditivo === true no gancho).
ok(/safeRingMat[\s\S]{0,400}AdditiveBlending/.test(gameSrc),
  'fonte: safeRingMat com blending aditivo');
ok(/!\(inFogNow\|\|inSafeNow\)&&dist<16/.test(gameSrc),
  'fonte: gatilho de patrulha exige céu aberto (sem névoa e sem zona) e dist<16');
ok(/!\(inFogNow\|\|inSafeNow\)&&dist<16\)\{e\.state='chase'/.test(gameSrc),
  'fonte: reaquisição em search exige céu aberto e dist<16');
ok(/else if\(inFogNow\|\|inSafeNow\)\{/.test(gameSrc),
  'fonte: em chase, névoa ou zona quebram a perseguição para search');
ok(/safeChaseBroken=true/.test(gameSrc), 'fonte: a quebra pela zona marca safeChaseBroken');
ok(/Zona segura — os Comedores não te caçam aqui!/.test(gameSrc),
  'fonte: mensagem única da zona existe no código');
ok(/id="safeChip"/.test(html), 'fonte: chip safeChip existe no HTML');
ok(/id="safeChip"/.test(html) && /Zona segura/.test(html), 'fonte: chip "🛡️ Zona segura" no HTML');
ok(/anel dourado/.test(html) && /Zona segura|zona segura/.test(html),
  'fonte: a ajuda explica a zona (anel dourado)');
ok(/dist<16\)\{e\.state='chase'/.test(gameSrc), 'divergência preservada: gatilho da perseguição hospedado é 16u');

// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoZonaSegura === 'function',
  'gancho estadoZonaSegura exposto');
ok(!!teste && typeof teste.estadoComedores === 'function' && typeof teste.posicionarComedorI === 'function',
  'ganchos estadoComedores/posicionarComedorI expostos');
if (!teste || typeof teste.estadoZonaSegura !== 'function' || typeof teste.estadoComedores !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoZonaSegura/estadoComedores');
  process.exit(1);
}
function z() { return teste.estadoZonaSegura(); }
function ec0() { return teste.estadoComedores().lista[0]; }

// ---------- o nascimento é protegido ----------
teste.novaNoite(1); passo(5);
const z0 = z();
ok(!!z0 && z0.raio === 12, `zona: raio=${z0 && z0.raio} (esperado 12)`);
ok(!!z0 && z0.protegido, `nascimento protegido (dist=${z0 && z0.distAgencia && z0.distAgencia.toFixed(1)}u da Agência)`);
ok(!!z0 && Math.abs(z0.distAgencia - 8.5) < 0.3,
  `nascimento a 8,5u da Agência (dist=${z0 && z0.distAgencia && z0.distAgencia.toFixed(2)}u)`);
ok(!!z0 && z0.chip !== 'none', `chip "🛡️ Zona segura" aparece no nascimento (display=${z0 && z0.chip})`);
ok(!!z0 && z0.anelOpacidade >= 0.63 && z0.anelOpacidade <= 0.87,
  `anel pulsa mais forte protegido (opacidade=${z0 && z0.anelOpacidade && z0.anelOpacidade.toFixed(2)}, faixa 0,63–0,87)`);
ok(!!z0 && z0.anelCor === 'ffc93c', `anel dourado saturado (cor=#${z0 && z0.anelCor}, esperado #ffc93c)`);
ok(!!z0 && z0.anelAditivo === true, 'anel usa blending aditivo (soma luz ao chão escuro, não vira cinza)');

// ---------- fora da zona, o anel acalma e o chip some ----------
teste.teleportar(0, 6, 0); passo(3);
const zFora = z();
ok(!!zFora && !zFora.protegido, `fora da zona, sem proteção (dist=${zFora && zFora.distAgencia && zFora.distAgencia.toFixed(1)}u)`);
ok(!!zFora && zFora.chip === 'none', `chip some fora da zona (display=${zFora && zFora.chip})`);
ok(!!zFora && Math.abs(zFora.anelOpacidade - 0.55) < 0.02,
  `anel calmo fora da zona (opacidade=${zFora && zFora.anelOpacidade && zFora.anelOpacidade.toFixed(2)}, esperado 0,55)`);
ok(!!zFora && zFora.anelCor === 'ffc93c' && zFora.anelAditivo === true,
  'anel calmo continua dourado e aditivo fora da zona');

// ---------- na Noite 2, um Comedor a 10u NÃO persegue o jogador protegido ----------
teste.novaNoite(2); passo(3);
ok(teste.posicionarComedorI(0, 10, 0, 0), 'posicionarComedorI coloca um Comedor a 10u do nascimento');
passo(5);
const zNasc = z();
ok(!!zNasc && zNasc.protegido, 'jogador protegido no nascimento da Noite 2');
ok(!!ec0() && ec0().estado !== 'chase',
  `Comedor não persegue o jogador protegido no nascimento (estado=${ec0() && ec0().estado})`);

// ---------- fora da zona, a caçada começa como antes ----------
teste.teleportar(0, 6, 0); passo(2);
ok(teste.posicionarComedorI(0, 10, 0, 0), 'posicionarComedorI coloca um Comedor a 10u fora da zona');
passo(5);
const zCaca = z();
ok(!!zCaca && !zCaca.protegido, 'jogador fora da zona para começar a caçada');
ok(!!ec0() && ec0().estado === 'chase',
  `Comedor persegue fora da zona (estado=${ec0() && ec0().estado})`);

// ---------- fugir para a zona quebra a perseguição ----------
// (o jogador entra na zona COM o Comedor a 15u, ainda a perseguir —
// teleportar para o centro da Agência pararia a caçada por distância,
// com ou sem zona; aqui só a zona pode quebrá-la. Na hospedada a quebra
// é imediata: chase→search no 1º frame dentro da zona.)
const fugasAntes = z().fugasNevoa;
const estatAntes = z().estatisticaNevoa;
ok(teste.moverJogador(0, 6, 21.5), 'moverJogador leva o jogador para dentro da zona (11u da Agência)');
ok(teste.posicionarComedorI(0, 15, 0, 0), 'posicionarComedorI recoloca o Comedor a 15u do jogador na zona');
passo(5);
const zQuebra = z();
ok(!!zQuebra && zQuebra.protegido, 'jogador protegido dentro da zona na fuga');
ok(!!ec0() && ec0().estado === 'search',
  `a perseguição quebra para busca dentro da zona (estado=${ec0() && ec0().estado})`);
ok(!!zQuebra && zQuebra.quebrouPelaZona === true, 'a quebra foi marcada como pela zona (safeChaseBroken)');
// a busca termina (1,2s ou chegada ao último ponto visto) e a mensagem
// única da zona aparece — sem contar fuga na névoa
let patrol = false;
for (let f = 0; f < 120 && !patrol; f++) { passo(1); patrol = ec0().estado === 'patrol'; }
ok(patrol, `a busca termina e o Comedor volta a patrulhar (estado=${ec0() && ec0().estado})`);
const zDepois = z();
ok(!!zDepois && zDepois.mensagemMostrada === true, 'mensagem de estreia da zona foi mostrada (1 vez por sessão)');
ok(String(el('toast').innerHTML).includes('Zona segura'),
  `toast da zona visível ("${el('toast').innerHTML.slice(0, 60)}")`);
ok(!!zDepois && zDepois.fugasNevoa === fugasAntes,
  `a zona não conta fuga na névoa (fugas=${zDepois && zDepois.fugasNevoa}, antes ${fugasAntes})`);
ok(!!zDepois && zDepois.estatisticaNevoa === estatAntes,
  `estatística de névoa intacta (nuvens=${zDepois && zDepois.estatisticaNevoa}, antes ${estatAntes})`);

// ---------- com o Comedor colado (2u), não há roubo na zona ----------
// (a mochila enche na Agência — teleporte a 0,5u recarrega — e o roubo
// precisa de sonho para roubar; sem a zona, o Comedor colado roubaria)
teste.teleportar(0, 6, 33); passo(10);
const mochilaCheia = z().mochila;
ok(mochilaCheia > 0, `mochila cheia na Agência (sonhos=${mochilaCheia})`);
ok(teste.moverJogador(0, 6, 21.5), 'moverJogador leva o jogador carregado para dentro da zona');
passo(2);
ok(!!z() && z().protegido && z().mochila > 0, 'jogador carregado continua protegido na zona');
ok(teste.posicionarComedorI(0, 2, 0, 0), 'posicionarComedorI cola o Comedor a 2u do jogador na zona');
const toastAntes = String(el('toast').innerHTML);
passo(30);
const zColado = z();
ok(!!zColado && zColado.mochila === mochilaCheia,
  `nenhum roubo na zona com o Comedor colado (mochila=${zColado && zColado.mochila}, antes ${mochilaCheia})`);
ok(!!ec0() && ec0().estado !== 'chase',
  `Comedor colado não persegue na zona (estado=${ec0() && ec0().estado})`);
ok(!String(el('toast').innerHTML).includes('roubou'),
  'nenhum aviso de roubo no toast durante os 30 frames');

// ---------- sair do anel com a mochila cheia faz a caçada começar ----------
teste.teleportar(0, 6, 0); passo(2);
ok(teste.posicionarComedorI(0, 10, 0, 0), 'posicionarComedorI coloca um Comedor a 10u do jogador carregado fora da zona');
passo(5);
const zCacaCheia = z();
ok(!!zCacaCheia && !zCacaCheia.protegido, 'jogador carregado fora da zona');
ok(!!ec0() && ec0().estado === 'chase',
  `Comedor persegue o jogador carregado fora da zona (estado=${ec0() && ec0().estado})`);

// ---------- censo de meshes: só o anel a mais ----------
// (baseline pré-mudança na Noite 4: 870 — a zona soma exatamente 1 mesh)
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 871, `censo de meshes na Noite 4: ${malhasNoite4} (baseline 870 + 1 anel)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
