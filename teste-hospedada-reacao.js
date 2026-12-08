// teste-hospedada-reacao.js — verifica a 😖 REAÇÃO DO ENTREGADOR AO
// ROUBO na versão HOSPEDADA (artifact entregador-de-sonhos-3d): quando
// um Comedor rouba um sonho DE VERDADE, o entregador sente o golpe —
// braços caem, corpo afunda e achata (squash), tremor curto, sopro
// lilás ao redor dele e um "tum" grave sob as notas descendentes do
// som de roubo. É o espelho do 🎉 Gesto de alegria: flinch visual e
// sonoro, sem mudar regra, física, voo nem controle. A Bolha de Sonho
// bloqueando NÃO dispara reação nem som. Gesto e reação se cancelam:
// o último evento vence.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-reacao.js (sai com código 0 se tudo passar)
// Ganchos que a hospedada expõe: estadoPersonagens() (reacaoAtiva,
// reacaoRestante, reacaoDuracao, reacaoModeloZ, reacaoEscalaX,
// roubosSom — os braços e o afundar/achatar leem-se nos campos do
// gesto: gestoBracoZ fica NEGATIVO com os braços caídos), forcarReacaoRoubo(),
// forcarRoubo() (o roubo real de stealDream), definirBolha() e
// esvaziarMochila(). ATENÇÃO às divergências da hospedada: o sonho é
// 'juventude', o gatilho de perseguição é 16u, a Festa é #b78bff, são
// 12 postes, a câmera é 4,2 e as estatísticas são só da sessão.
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
// espera a reação acabar sozinha (poll de até 150 passos)
function esperarFimReacao() {
  for (let f = 0; f < 150; f++) { if (!teste.estadoPersonagens().reacaoAtiva) return true; passo(1); }
  return !teste.estadoPersonagens().reacaoAtiva;
}

// ---------- 😖 Reação do entregador ao roubo ----------
ok(!!teste && typeof teste.estadoPersonagens === 'function' && typeof teste.forcarReacaoRoubo === 'function'
  && typeof teste.forcarRoubo === 'function' && typeof teste.definirBolha === 'function',
  'ganchos estadoPersonagens/forcarReacaoRoubo/forcarRoubo/definirBolha expostos');
if (typeof teste.estadoPersonagens !== 'function' || typeof teste.forcarReacaoRoubo !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem a Reação ao roubo');
  process.exit(1);
}
// tabela de configuração: os valores exatos do espelho do gesto
ok(html.includes('var REACAO={duracao:1.0,bracoZ:-0.9,afundar:0.14,achatar:0.10,tremor:0.05,tremorHz:34};'),
  'tabela REACAO no código (1,0s · braço -0,9 · afundar 0,14 · achatar 0,10 · tremor 0,05 a 34 Hz)');
ok(html.includes('😖 Se um Comedor roubar seu sonho'), 'a ajuda do menu explica a reação ao roubo');
// repouso: sem reação antes de qualquer roubo, pose de voo intacta
teste.novaNoite(1);
passo(5);
const r0 = teste.estadoPersonagens();
ok(!!r0 && r0.reacaoAtiva === false && r0.reacaoDuracao === 1.0 && r0.reacaoRestante === 0,
  `sem reação em repouso (ativa=${r0 && r0.reacaoAtiva}, duracao=${r0 && r0.reacaoDuracao}, restante=${r0 && r0.reacaoRestante})`);
ok(!!r0 && r0.gestoBracoZ === 0 && r0.gestoModeloY === 0 && r0.gestoEscalaY === 1 && r0.reacaoModeloZ === 0 && r0.reacaoEscalaX === 1,
  `pose de voo intacta em repouso (bracoZ=${r0 && r0.gestoBracoZ}, modeloY=${r0 && r0.gestoModeloY}, escalaY=${r0 && r0.gestoEscalaY}, modeloZ=${r0 && r0.reacaoModeloZ}, escalaX=${r0 && r0.reacaoEscalaX})`);
// o censo de meshes antes da reação é a referência: o sopro lilás é
// Points do pool que já existe, não Mesh nova
const malhasAntesReacao = teste.estadoMalhas().total;
// reação forçada: dispara, conta o som e sente o golpe no auge
const somAntesForcada = r0.roubosSom;
ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo() dispara a reação');
const r1 = teste.estadoPersonagens();
ok(!!r1 && r1.reacaoAtiva === true && r1.reacaoDuracao === 1.0 && r1.reacaoRestante === 1.0,
  `reação ligada (ativa=${r1 && r1.reacaoAtiva}, restante=${r1 && r1.reacaoRestante})`);
ok(!!r1 && r1.roubosSom === somAntesForcada + 1,
  `o som de roubo contou +1 mesmo sem AudioContext (${somAntesForcada} -> ${r1 && r1.roubosSom})`);
let minBraco = 0, minModeloY = 0, minEscalaY = 1, maxEscalaX = 1, maxTremor = 0;
for (let f = 0; f < 40; f++) {
  passo(1);
  const r = teste.estadoPersonagens();
  if (r.gestoBracoZ < minBraco) minBraco = r.gestoBracoZ;
  if (r.gestoModeloY < minModeloY) minModeloY = r.gestoModeloY;
  if (r.gestoEscalaY < minEscalaY) minEscalaY = r.gestoEscalaY;
  if (r.reacaoEscalaX > maxEscalaX) maxEscalaX = r.reacaoEscalaX;
  if (Math.abs(r.reacaoModeloZ) > maxTremor) maxTremor = Math.abs(r.reacaoModeloZ);
}
ok(minBraco < -0.7, `braços caem no susto (mín=${minBraco.toFixed(2)} rad < -0,7)`);
ok(minModeloY < -0.1, `corpo afunda no susto (mín=${minModeloY.toFixed(3)}u < -0,1)`);
ok(minEscalaY < 0.95, `corpo achata no susto (mín=${minEscalaY.toFixed(3)} < 0,95)`);
ok(maxEscalaX > 1.02, `corpo alarga no squash (máx=${maxEscalaX.toFixed(3)} > 1,02)`);
ok(maxTremor > 0.02, `tremor lateral presente (máx=${maxTremor.toFixed(3)}u > 0,02)`);
// a reação acaba sozinha e a pose volta EXATAMENTE ao repouso
ok(esperarFimReacao(), 'reação acaba sozinha');
const r2 = teste.estadoPersonagens();
ok(!!r2 && r2.gestoBracoZ === 0 && r2.gestoModeloY === 0 && r2.gestoEscalaY === 1 && r2.reacaoModeloZ === 0 && r2.reacaoEscalaX === 1,
  `pose de volta ao repouso (bracoZ=${r2 && r2.gestoBracoZ}, modeloY=${r2 && r2.gestoModeloY}, escalaY=${r2 && r2.gestoEscalaY}, modeloZ=${r2 && r2.reacaoModeloZ}, escalaX=${r2 && r2.reacaoEscalaX})`);
// roubo REAL com sonho na mochila: enche a mochila na Agência, faz a
// festa começar e rouba pelo caminho de stealDream — a reação dispara,
// cancela o gesto e conta +1 som. (A Noite 1 não tem Comedores —
// enemies:0 — então os roubos de verdade moram na Noite 2.)
teste.novaNoite(2); passo(3);
teste.teleportar(0, 3, 30); passo(10);
const mochilaCheia = teste.estadoEvento().mochila;
ok(mochilaCheia > 0, `mochila cheia na Agência (mochila=${mochilaCheia})`);
ok(teste.forcarGesto(1), 'gesto de alegria começa antes do roubo');
const somAntesRoubo = teste.estadoPersonagens().roubosSom;
ok(teste.forcarRoubo(0), 'roubo real aconteceu (stealDream)');
const r3 = teste.estadoPersonagens();
ok(!!r3 && r3.reacaoAtiva === true, `roubo real disparou a reação (ativa=${r3 && r3.reacaoAtiva})`);
ok(!!r3 && r3.gestoAtivo === false, `o susto cancelou a festa (gestoAtivo=${r3 && r3.gestoAtivo})`);
ok(!!r3 && r3.roubosSom === somAntesRoubo + 1, `roubo real contou +1 som (${somAntesRoubo} -> ${r3 && r3.roubosSom})`);
ok(esperarFimReacao(), 'reação do roubo real acaba sozinha');
// roubo de mochila VAZIA: antes era silencioso — agora dispara a
// reação e o som igual (o som mora dentro de iniciarReacaoRoubo)
teste.novaNoite(2); passo(3);
teste.esvaziarMochila();
const somAntesVazio = teste.estadoPersonagens().roubosSom;
ok(teste.forcarRoubo(0), 'roubo de mochila vazia aconteceu');
const r4 = teste.estadoPersonagens();
ok(!!r4 && r4.reacaoAtiva === true, `roubo de mochila vazia disparou a reação (ativa=${r4 && r4.reacaoAtiva})`);
ok(!!r4 && r4.roubosSom === somAntesVazio + 1, `roubo de mochila vazia contou +1 som (${somAntesVazio} -> ${r4 && r4.roubosSom})`);
ok(esperarFimReacao(), 'reação do roubo vazio acaba sozinha');
// Bolha de Sonho bloqueando: NÃO dispara reação nem som — o bloqueio
// tem a festa própria dele (o estouro da bolha)
teste.novaNoite(2); passo(3);
ok(teste.definirBolha(1) === 1, 'Bolha com 1 carga para o teste');
const somAntesBolha = teste.estadoPersonagens().roubosSom;
ok(teste.forcarRoubo(0), 'roubo tentado contra a Bolha');
const r5 = teste.estadoPersonagens();
ok(!!r5 && r5.reacaoAtiva === false, `Bolha bloqueou a reação (ativa=${r5 && r5.reacaoAtiva})`);
ok(!!r5 && r5.roubosSom === somAntesBolha, `Bolha bloqueou o som (som=${r5 && r5.roubosSom} = ${somAntesBolha})`);
// prioridade: o último evento vence — festa cancela susto também
ok(teste.forcarReacaoRoubo(), 'susto forçado para o teste de prioridade');
passo(5);
ok(teste.forcarGesto(1), 'festa forçada por cima do susto');
const r6 = teste.estadoPersonagens();
ok(!!r6 && r6.reacaoAtiva === false && r6.gestoAtivo === true,
  `a festa cancelou o susto (reacao=${r6 && r6.reacaoAtiva}, gesto=${r6 && r6.gestoAtivo})`);
ok(!!r6 && r6.reacaoEscalaX === 1 && r6.reacaoModeloZ === 0,
  `pose do susto restaurada pela festa (escalaX=${r6 && r6.reacaoEscalaX}, modeloZ=${r6 && r6.reacaoModeloZ})`);
// a pausa congela o relógio da reação (medida no loop real, como no
// teste do gesto: o passo direto chama o update por fora do loop)
let acabouGesto = false;
for (let f = 0; f < 150 && !acabouGesto; f++) { passo(1); if (!teste.estadoPersonagens().gestoAtivo) acabouGesto = true; }
ok(teste.forcarReacaoRoubo(), 'reação forçada para o teste de pausa');
const restanteAntesPausa = teste.estadoPersonagens().reacaoRestante;
teste.pausar(); bombearRAF(30);
const restantePausa = teste.estadoPersonagens().reacaoRestante;
ok(restantePausa === restanteAntesPausa, `reação congela na pausa (restante=${restantePausa} = ${restanteAntesPausa})`);
teste.retomar();
ok(esperarFimReacao(), 'reação termina depois de retomar');
// sons desligados: a reação continua VISUAL, mas o som não conta
teste.novaNoite(2); passo(3);
teste.definirSons(false);
const somAntesOff = teste.estadoPersonagens().roubosSom;
ok(teste.forcarRoubo(0), 'roubo com os sons desligados');
const r7 = teste.estadoPersonagens();
ok(!!r7 && r7.reacaoAtiva === true, `reação visual continua sem som (ativa=${r7 && r7.reacaoAtiva})`);
ok(!!r7 && r7.roubosSom === somAntesOff, `som desligado não contou (som=${r7 && r7.roubosSom} = ${somAntesOff})`);
teste.definirSons(true);
ok(esperarFimReacao(), 'reação sem som acaba sozinha');
// noite nova zera a reação e a pose
ok(teste.forcarReacaoRoubo(), 'reação forçada antes da noite nova');
ok(teste.estadoPersonagens().reacaoAtiva === true, 'reação ativa antes da noite nova');
teste.novaNoite(1); passo(3);
const r8 = teste.estadoPersonagens();
ok(!!r8 && r8.reacaoAtiva === false && r8.gestoBracoZ === 0 && r8.gestoModeloY === 0 && r8.reacaoModeloZ === 0 && r8.reacaoEscalaX === 1,
  `noite nova zerou a reação (ativa=${r8 && r8.reacaoAtiva}, bracoZ=${r8 && r8.gestoBracoZ}, modeloY=${r8 && r8.gestoModeloY}, modeloZ=${r8 && r8.reacaoModeloZ}, escalaX=${r8 && r8.reacaoEscalaX})`);
// o censo de meshes não se move: a reação não cria mesh nenhuma e o
// sopro lilás usa o pool de partículas que já existia
passo(90); // as partículas do último sopro expiram
const malhasDepoisReacao = teste.estadoMalhas().total;
ok(malhasDepoisReacao === malhasAntesReacao,
  `censo de meshes intacto (total ${malhasAntesReacao} -> ${malhasDepoisReacao}, 0 malhas novas)`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
