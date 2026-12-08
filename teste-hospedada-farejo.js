// teste-hospedada-farejo.js — verifica o 🔥 Farejo de Segredos do
// Pirilampo na versão HOSPEDADA (artifact entregador-de-sonhos-3d).
// Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL. Uso:
// node teste-hospedada-farejo.js (sai com código 0 se tudo passar)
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
function dist3(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
const perto = (a, b, tol) => Math.abs(a - b) <= tol;

ok(!!teste && typeof teste.estadoPirilampo === 'function', 'gancho estadoPirilampo exposto');
ok(/var FAREJO=\{raio:30,haloBase:\.18,haloBaseTopo:\.40,haloFreq:3,haloFreqTopo:12,\s*luzMax:1,asaMult:1\.6,msgApos:5,sinoNotas:\[1174\.7,1568\],sinoVol:\.05\}/.test(gameSrc),
  'tabela FAREJO no código com os valores do pedido (raio 30 · halo 0,18→0,40 · freq 3→12 · luzMax 1 · asas 1,6x · msgApos 5 · sino 1174,7/1568)');
ok(html.includes('fareja segredos'), 'a ajuda do menu explica o farejo do Pirilampo');
ok(gameSrc.includes('🔥 O Pirilampo farejou algo por aqui... explore o bairro!'), 'a mensagem do farejo está no código, com o texto exato do pedido');

// ---------- noite 1 (sem Comedores): nasce calmo, sem segredos sem farejo ----------
teste.novaNoite(1);
teste.passoComum(1 / 60); // updateCommon (quem liga a visibilidade do Pirilampo) sem rodar o voo
passo(2);
teste.limparSegredos();
passo(1);
let ep = teste.estadoPirilampo();
const sinosBase = ep.sinos; // um segredo aleatório da noite pode ter tocado o sino nos passos iniciais
ok(ep.ligado === true && ep.visivel === true, 'Pirilampo ligado e visível na noite');
ok(ep.farejo === false && ep.prox === 0, 'sem segredos no céu, sem farejo');
ok(ep.luz === 0.55, `sem farejo a luz fica no padrão 0,55 (luz=${ep.luz})`);
ok(ep.cfg.raio === 30 && ep.cfg.luzMax === 1 && ep.cfg.asaMult === 1.6 && ep.cfg.msgApos === 5 &&
   ep.cfg.haloBase === 0.18 && ep.cfg.haloBaseTopo === 0.40 && ep.cfg.haloFreq === 3 && ep.cfg.haloFreqTopo === 12 &&
   ep.cfg.sinoNotas[0] === 1174.7 && ep.cfg.sinoNotas[1] === 1568,
  'tabela FAREJO exposta confere (raio 30 · halo 0,18→0,40 · freq 3→12 · luzMax 1,0 · asas 1,6x · msgApos 5 · notas do sino)');

// ---------- malhas visíveis em jogo abaixo de 900 (medido na noite 1, estado limpo) ----------
ok(teste.estadoJardins().malhasCena < 900, `malhas visíveis em jogo: ${teste.estadoJardins().malhasCena} (< 900)`);

// ---------- entrada no raio: segredo a 20u, prox = 1 − d/30, sino toca, mensagem NÃO (antes dos 5s) ----------
teste.forcarSegredo(20, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.farejo === true, 'farejo ligado com um segredo a ~20u');
ok(ep.distSegredo !== null && perto(ep.distSegredo, 20, 1.5), `distância ao segredo ≈ 20u (dist=${ep.distSegredo && ep.distSegredo.toFixed(2)})`);
ok(perto(ep.prox, 1 - ep.distSegredo / 30, 1e-9), `proximidade = 1 − d/30 (prox=${ep.prox.toFixed(3)})`);
const luzLonge = ep.luz;
ok(perto(luzLonge, 0.55 + 0.45 * ep.prox, 0.02), `luz cresce com a proximidade (luz=${luzLonge.toFixed(3)} a prox=${ep.prox.toFixed(3)})`);
ok(ep.asaMult > 1 && ep.asaMult <= 1.6, `asinhas aceleradas no farejo (mult=${ep.asaMult.toFixed(2)})`);
ok(ep.sinos === sinosBase + 1, `o sino tocou 1x na entrada no raio (sinos=${ep.sinos})`);
const sinosEntrada = ep.sinos;
ok(ep.msgVezes === 0, 'a mensagem NÃO aparece antes dos 5s iniciais da noite (a abertura não é engolida)');
ok(ep.avisados === 1, 'o segredo entrou para a lista de avisados da noite');

// ---------- ele continua orbitando o jogador (NÃO voa até o segredo) ----------
passo(90);
ep = teste.estadoPirilampo();
const dPiriJog = dist3(ep.pos, ep.jogador);
const dPiriSeg = dist3(ep.pos, ep.segredo);
ok(dPiriJog < 5, `o Pirilampo continua colado na órbita do jogador (dist=${dPiriJog.toFixed(2)}u, órbita=2,2)`);
ok(dPiriSeg > 10, `o Pirilampo NÃO voa até o segredo (dist ao segredo=${dPiriSeg.toFixed(2)}u)`);
ok(ep.farejo === true && ep.sinos === sinosEntrada, 'continuar dentro do raio não toca o sino de novo');

// ---------- mais perto (5u): a luz é mais forte que a 20u ----------
teste.forcarSegredo(5, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.farejo === true && perto(ep.distSegredo, 5, 1.2), `segredo a ~5u (dist=${ep.distSegredo && ep.distSegredo.toFixed(2)})`);
ok(ep.luz > luzLonge, `luz mais forte perto (5u: ${ep.luz.toFixed(3)}) que longe (20u: ${luzLonge.toFixed(3)})`);
ok(perto(ep.luz, 0.55 + 0.45 * ep.prox, 0.02), 'luz a 5u segue a fórmula 0,55 + 0,45·prox');
ok(ep.sinos === sinosEntrada + 1, `segredo novo (o forcarSegredo renasce outro) = sino novo (sinos=${ep.sinos})`);

// ---------- sair do raio desarma o farejo e a luz volta a 0,55 ----------
teste.teleportar(-50, 10, -30);
passo(2);
ep = teste.estadoPirilampo();
ok(ep.farejo === false && ep.prox === 0, 'longe do segredo (>30u) o farejo desarma');
ok(ep.luz === 0.55, `a luz volta a 0,55 ao desarmar (luz=${ep.luz})`);

// ---------- coletar o segredo apaga o farejo ----------
teste.forcarSegredo(2, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
const es = teste.estadoSegredos();
ok(es.coletados === 1 && es.ativos === 0, `o segredo foi coletado (coletados=${es.coletados})`);
ok(ep.farejo === false && ep.distSegredo === null, 'coletar o segredo apaga o farejo');

// ---------- com os sons desligados o sino não conta (mas o farejo visual continua) ----------
teste.definirSons(false);
const sinosAntesOff = teste.estadoPirilampo().sinos;
teste.forcarSegredo(20, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.farejo === true, 'com sons desligados o farejo visual continua');
ok(ep.sinos === sinosAntesOff, `com sons desligados o sino não conta (sinos=${ep.sinos})`);
teste.definirSons(true);

// ---------- com o Pirilampo desligado nas Configurações, sem farejo ----------
teste.definirPirilampo(false);
passo(2);
ep = teste.estadoPirilampo();
ok(ep.ligado === false && ep.farejo === false, 'com o Pirilampo desligado, sem farejo');
teste.definirPirilampo(true);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.farejo === true, 'ao religar o Pirilampo o farejo volta (o segredo continua a 20u)');

// ---------- a mensagem: só depois dos 5s e uma só vez por sessão ----------
ok(ep.msgVezes === 0, 'a mensagem ainda não apareceu (a noite harness está antes dos 5s de voo)');
teste.definirTempoRestante(60); // noite 1 tem 120s → decorridos 60s > 5s
teste.limparSegredos();
teste.forcarSegredo(20, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.msgVezes === 1, 'depois dos 5s, a 1ª entrada nova mostra a mensagem');
ok(document.getElementById('toast').innerHTML.includes('O Pirilampo farejou algo por aqui'),
  'o texto da mensagem do farejo apareceu no toast');
const sinosAntesMsg2 = ep.sinos;
teste.limparSegredos();
teste.forcarSegredo(15, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.msgVezes === 1, `a mensagem é uma só vez por sessão (msgVezes=${ep.msgVezes})`);
ok(ep.sinos === sinosAntesMsg2 + 1, 'o sino continua tocando nas entradas seguintes (só a mensagem é única)');

// ---------- noite 2 (1 Comedor): o alerta de perigo passa por cima do farejo ----------
teste.novaNoite(2);
teste.posicionarComedor(150, 0, 0); // estaciona o Comedor longe antes de qualquer passo
teste.limparSegredos();
teste.forcarSegredo(20, 0, 0);
passo(1);
ep = teste.estadoPirilampo();
ok(ep.farejo === true && ep.alerta === false, 'noite 2: farejo ligado com o Comedor longe');
const sinosAntesAlerta = ep.sinos;
teste.posicionarComedor(-8, 0, 0); // Comedor a 8u: dentro do raio de alerta (26u)
passo(1);
ep = teste.estadoPirilampo();
ok(ep.alerta === true && ep.farejo === false, 'com um Comedor perto, o alerta passa por cima do farejo');
ok(ep.cor === '#ff5e3a', `em alerta o Pirilampo fica vermelho-laranja (cor=${ep.cor})`);
teste.posicionarComedor(150, 0, 0);
passo(3);
ep = teste.estadoPirilampo();
ok(ep.alerta === false && ep.farejo === true, 'o perigo se afastou: o farejo volta');
ok(ep.sinos === sinosAntesAlerta, 'voltar ao mesmo segredo depois do alerta NÃO repete o sino (1x por segredo por noite)');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
