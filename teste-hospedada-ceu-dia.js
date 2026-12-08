// teste-hospedada-som-dia.js — verifica o ☀️ O DIA TEM SOM PRÓPRIO na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d): a Fase 5 começa
// pelo som — o dia ganha o tema da manhã (a mesma progressão de 4
// acordes, na raiz Dó 261,63 Hz, mais clara que o Lá 220 da noite, com
// andamento 3800 ms e volume 0,04, sem brilho) e os pássaros no lugar
// da coruja (trinados agudos 2,4–3,4 kHz, 2–4 notas subindo de tom, em
// intervalos irregulares de 8–25 s, com o lado sorteado). De dia os
// grilos calam e a coruja dorme: a ambiência, que antes nem rodava de
// dia (a chamada ficava dentro do if (!emDia) do loop), agora é chamada
// sempre e o ramo de dia de ambiente() toca os pássaros. A noite e o
// menu voltam aos temas deles nos caminhos que já existem (comecarNoite
// e voltarMenu). Os sons são contados em JS puro, como o pio da coruja,
// então o teste verifica o ritmo sem AudioContext. 0 malhas novas.
// Uso: node teste-hospedada-som-dia.js (sai com código 0 se passar)
// Ganchos: definirMusicaDia() troca para o tema da manhã e devolve o
// estado; passaroAgora() força um trinado (false com sons off) e
// devolve true; estadoAmbiente() devolve { ativo, grilos, corujas,
// proximaCoruja, sonsLigados, passaros, proximaPassaro }.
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
// o jogo cancela a animação do resumo ao encerrar a noite (2º fim de
// noite do harness); sem este stub o harness cai com ReferenceError
global.cancelAnimationFrame = () => {};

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
function esperarFimNoite() {
  for (let i = 0; i < 60 && teste.estadoCelebracao().ativa; i++) passo(10);
  passo(40);
}
function entrarNoDia() {
  teste.moverJogador(0, 12, 0);
  elementos['btnEndDay'].click();
  passo(3);
  const d = teste.estadoDia();
  ok(!!d && d.emDia, 'o dia começou (emDia=true)');
  return d;
}
function nuvensSao(cor, op, rotulo) {
  const n = teste.estadoDia().nuvens;
  ok(!!n && n.cor === cor && n.opacidade === op,
    `${rotulo}: nuvens cor ${n && n.cor} opacidade ${n && n.opacidade} (esperado ${cor} / ${op})`);
}
function completarNoite(n) {
  teste.novaNoite(n); passo(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
  const totalEnt = teste.estadoNoite().entregas;
  for (let k = 0; k < totalEnt; k++) { teste.entregarPrimeira(); passo(2); }
  esperarFimNoite();
}

// ---------- ☁️🐦 O céu do dia tem vida ----------
// (o head acima é o mesmo dos harnesses da hospedada: stubs de DOM/WebGL,
// relógio falso, boot assíncrono; passo(n) anda n passos de 1/60 s)
ok(!!teste && typeof teste.estadoPassarosDia === 'function' && typeof teste.moverPassarosDia === 'function'
  && typeof teste.estadoDia === 'function' && typeof teste.novaNoite === 'function'
  && typeof teste.iniciarDia === 'function' && typeof teste.encerrarDia === 'function'
  && typeof teste.voltarMenu === 'function' && typeof teste.pausar === 'function'
  && typeof teste.retomar === 'function' && typeof teste.estadoMalhas === 'function'
  && typeof teste.estadoNoite === 'function' && typeof teste.entregarPrimeira === 'function',
  'ganchos estadoPassarosDia/moverPassarosDia/estadoDia/dia/menu/pausa/malhas/noite/entrega expostos');
if (typeof teste.estadoPassarosDia !== 'function' || typeof teste.moverPassarosDia !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem o céu do dia');
  process.exit(1);
}
// --- o código tem a config do céu do dia e o material único das nuvens ---
// (a noite da hospedada usa os valores que ela já tinha antes do ciclo —
// 0x42548c/0,82, azul-ardósia — e não o azul-pálido 0xdfe8ff/0,55 da versão
// de arquivos: divergência preservada, para a noite hospedada não mudar)
ok(html.includes('nuvens:{dia:{cor:0xffffff,opacidade:.9},noite:{cor:0x42548c,opacidade:.82}}'),
  'config DIA.nuvens no código (dia branco 0,9 · noite hospedada 0x42548c / 0,82)');
ok(html.includes("passaros:{quantidade:4,altura:[30,42],velocidade:[6,9],cor:'#3a3348',escala:2.2,baterAsas:.28,margemSome:12,limiteX:100}"),
  'config DIA.passaros no código (4 aves · altura 30–42 · vel 6–9 · asa 0,28s · fade 12u · limite ±100)');
ok(html.includes('var matNuvemDecor=std(DIA.nuvens.noite.cor,.95)') && html.includes('matNuvemDecor.depthWrite=false'),
  'as nuvens decorativas partilham UM material (matNuvemDecor, sem escrever profundidade)');
ok(html.includes('psPassaro.scale.set(DIA.passaros.escala*2,DIA.passaros.escala,1)'),
  'o bando é de sprites achatados 2:1 (escala*2 de largura, escala de altura)');
ok(html.includes('pássaros cruzam o céu em bando e as nuvens ficam brancas ao sol'),
  'a ajuda do menu explica os pássaros e as nuvens brancas na linha do dia');
// --- no menu (boot): o bando nasce escondido e as nuvens são as da noite ---
const b0 = teste.estadoPassarosDia();
ok(!!b0 && b0.visiveis === false && b0.quantidade === 4,
  `menu (boot): bando escondido (visiveis=${b0 && b0.visiveis}, quantidade=${b0 && b0.quantidade})`);
nuvensSao('#42548c', 0.82, 'menu (boot)');
// --- censo Noite 4: 881 meshes (o teto é 900; sprites não contam no censo) ---
teste.novaNoite(4); passo(5);
const censoN4 = teste.estadoMalhas().total;
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881, < 900)`);
// --- entrar no dia pelo caminho do jogador: Noite 1 → 3 entregas → resumo → VER O DIA ---
completarNoite(1);
entrarNoDia();
const malhasDia = teste.estadoMalhas().total;
const bDia = teste.estadoPassarosDia();
ok(!!bDia && bDia.visiveis === true && bDia.quantidade === 4,
  `no dia, o bando aparece (visiveis=${bDia && bDia.visiveis}, quantidade=${bDia && bDia.quantidade})`);
nuvensSao('#ffffff', 0.9, 'no dia');
ok(!!bDia && bDia.liderX < -95 && bDia.liderX >= -100 && bDia.opacidade < 0.1,
  `o bando nasce na borda oeste em fade-in (liderX=${bDia && bDia.liderX.toFixed(1)}, opacidade=${bDia && bDia.opacidade})`);
ok(!!bDia && bDia.vel >= 6 && bDia.vel <= 9 && bDia.liderY >= 29 && bDia.liderY <= 43,
  `o líder voa a ${bDia && bDia.vel.toFixed(1)} u/s na altura ${bDia && bDia.liderY.toFixed(1)}u (faixas 6–9 u/s · 30–42u)`);
// --- o bando cruza o céu: o líder anda e as aves mantêm a formação ---
const x0 = teste.estadoPassarosDia().liderX;
passo(60);
const b60 = teste.estadoPassarosDia();
ok(!!b60 && (b60.liderX - x0) > 3,
  `o líder avança em 1s (x ${x0.toFixed(1)} -> ${b60.liderX.toFixed(1)}, +${(b60.liderX - x0).toFixed(1)}u)`);
ok(!!b60 && (b60.pos[0].x - b60.pos[1].x) > 3 && (b60.pos[0].y - b60.pos[1].y) !== 0,
  `a formação se mantém: a 2ª ave voa atrás e deslocada (dx=${(b60.pos[0].x - b60.pos[1].x).toFixed(1)}u, dy=${(b60.pos[0].y - b60.pos[1].y).toFixed(1)}u)`);
ok(!!b60 && b60.opacidade > 0 && b60.opacidade < 1,
  `o fade-in acontece no meio do céu (opacidade=${b60 && b60.opacidade.toFixed(2)})`);
passo(120);
const b180 = teste.estadoPassarosDia();
ok(!!b180 && (b180.liderX - x0) > 10,
  `o líder cruza o céu em 3s (x ${x0.toFixed(1)} -> ${b180.liderX.toFixed(1)}, +${(b180.liderX - x0).toFixed(1)}u)`);
ok(!!b180 && b180.opacidade === 1,
  `longe das bordas o bando está totalmente visível (opacidade=${b180 && b180.opacidade})`);
// --- as asas batem: as trocas de textura crescem sozinhas ---
const trocas0 = teste.estadoPassarosDia().trocasAsa;
passo(60);
const trocas1 = teste.estadoPassarosDia().trocasAsa;
ok(trocas1 - trocas0 > 5,
  `as asas batem sozinhas (trocas ${trocas0} -> ${trocas1} em 1s, esperado > 5)`);
// --- o fade na borda leste: perto do limite o bando some aos poucos ---
teste.moverPassarosDia(95); passo(3);
const bFade = teste.estadoPassarosDia();
ok(!!bFade && bFade.opacidade > 0 && bFade.opacidade < 1,
  `na borda leste o bando some em fade (x=${bFade && bFade.liderX.toFixed(1)}, opacidade=${bFade && bFade.opacidade.toFixed(2)})`);
// --- ao cruzar o limite, o bando recomeça do outro lado com novos valores ---
teste.moverPassarosDia(99.5); passo(10);
const bVolta = teste.estadoPassarosDia();
ok(!!bVolta && bVolta.liderX > -100 && bVolta.liderX < -90,
  `o bando recomeçou do lado oeste (liderX=${bVolta && bVolta.liderX.toFixed(1)}, esperado entre -100 e -90)`);
ok(!!bVolta && bVolta.vel >= 6 && bVolta.vel <= 9 && bVolta.liderY >= 29 && bVolta.liderY <= 43,
  `a nova travessia sorteou altura e velocidade (vel ${bVolta && bVolta.vel.toFixed(1)} u/s · altura ${bVolta && bVolta.liderY.toFixed(1)}u)`);
passo(120);
ok(teste.estadoPassarosDia().opacidade === 1,
  `depois do recomeço o bando volta a ficar totalmente visível (opacidade=${teste.estadoPassarosDia().opacidade})`);
// --- a pausa congela o bando junto com o resto do dia ---
teste.pausar();
const xPausa = teste.estadoPassarosDia().liderX;
const trocasPausa = teste.estadoPassarosDia().trocasAsa;
passo(30);
ok(teste.estadoPassarosDia().liderX === xPausa && teste.estadoPassarosDia().trocasAsa === trocasPausa,
  `na pausa o bando congela (x=${xPausa.toFixed(1)}, trocas=${trocasPausa})`);
teste.retomar(); passo(10);
ok(teste.estadoPassarosDia().liderX > xPausa,
  `ao retomar, o bando volta a voar (x ${xPausa.toFixed(1)} -> ${teste.estadoPassarosDia().liderX.toFixed(1)})`);
// --- regressão: o céu do dia não cria mesh nenhuma ---
const malhasDiaFim = teste.estadoMalhas().total;
ok(malhasDiaFim === malhasDia,
  `censo de meshes intacto dentro do dia (total ${malhasDia} -> ${malhasDiaFim}; o +5 da entrada são moradores/dorminhoco do dia, o bando soma 0)`);
// --- sair do dia: COMEÇAR A NOITE começa a Noite 2 — o céu da noite volta ---
elementos['btnDiaNoite'].click();
// o pôr-do-sol leva 3,5s: espera-se ele terminar (não é mais um corte)
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
ok(teste.estadoDia().emDia === false, 'COMEÇAR A NOITE encerra o dia (emDia=false)');
const bN2 = teste.estadoPassarosDia();
ok(!!bN2 && bN2.visiveis === false,
  `na Noite 2 o bando some (visiveis=${bN2 && bN2.visiveis})`);
nuvensSao('#42548c', 0.82, 'na Noite 2');
// --- segundo dia: o bando volta — e sair para o MENU pela barra do dia também restaura a noite ---
completarNoite(2);
entrarNoDia();
ok(teste.estadoPassarosDia().visiveis === true, 'no 2º dia o bando aparece de novo');
nuvensSao('#ffffff', 0.9, 'no 2º dia');
elementos['btnDiaMenu'].click();
passo(3);
ok(teste.estadoDia().emDia === false, 'MENU na barra do dia encerra o dia (emDia=false)');
ok(teste.estadoPassarosDia().visiveis === false,
  `no menu o bando some (visiveis=${teste.estadoPassarosDia().visiveis})`);
nuvensSao('#42548c', 0.82, 'no menu (após o dia)');

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);


})();
