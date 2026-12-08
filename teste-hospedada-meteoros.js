// teste-hospedada-meteoros.js — verifica a ☄️ Chuva de Meteoros (4º Evento
// Noturno Imprevisível) na versão HOSPEDADA (artifact entregador-de-sonhos-3d).
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL — o canvas do
// minimapa usa um contexto 2D GRAVADOR para conferir os pontinhos laranja.
// Uso: node teste-hospedada-meteoros.js (sai com código 0 se tudo passar)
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
/* contexto 2D do minimapa que GRAVA cada fill() com o fillStyle e o arco */
const mapaFills = [];
function ctxMapaStub() {
  const state = { fillStyle: '', strokeStyle: '', arc: null };
  const gradiente = { addColorStop() {} };
  return new Proxy({}, {
    get: (t, k) => {
      if (k === 'fillStyle') return state.fillStyle;
      if (k === 'strokeStyle') return state.strokeStyle;
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => gradiente;
      if (k === 'arc') return (x, y, r) => { state.arc = { x, y, r }; };
      if (k === 'fill') return () => { mapaFills.push({ estilo: state.fillStyle, arc: state.arc }); };
      return (...a) => {};
    },
    set: (t, k, v) => { if (k === 'fillStyle') state.fillStyle = v; if (k === 'strokeStyle') state.strokeStyle = v; return true; },
  });
}
const ctxMapa = ctxMapaStub();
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
    width: 132, height: 132,
    classList: classListStub(),
    parentNode: null,
    appendChild(c) { this.children.push(c); if (c) c.parentNode = this; return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); },
    remove() {},
    setAttribute() {}, getAttribute: () => null,
    querySelector: () => null, querySelectorAll: () => [],
    getContext: () => (id === 'minimap' ? ctxMapa : ctx2dStub()),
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
(async () => {
let tentativas = 0;
while (!global.__gameBooted && tentativas++ < 300) { bombearRAF(1); await Promise.resolve(); }
if (!global.__gameBooted) { console.log('FAIL  jogo não iniciou (boot)'); process.exit(1); }
bombearRAF(3);

// ---------- verificações ----------
const falhas = [];
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
ok(!!teste && typeof teste.estadoEvento === 'function', 'gancho estadoEvento exposto');
ok(typeof teste.voarAteFragmentoMeteoro === 'function', 'gancho voarAteFragmentoMeteoro exposto');
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function naRua(f) { return (Math.abs(f.z) <= 5 && Math.abs(f.x) <= 60) || (Math.abs(f.x) <= 5 && Math.abs(f.z) <= 40); }

// ---------- código-fonte: o 4º evento existe e as divergências ficam ----------
ok(/var EVENTO_TIPOS=\['chuva','alfa','nevoeiro','meteoros','luaVermelha','semLua'\]/.test(gameSrc), 'sorteio com 6 tipos: chuva, alfa, nevoeiro, meteoros, luaVermelha, semLua');
ok(/EVENTO_TEMPO=\{chuva:25,alfa:35,nevoeiro:30,meteoros:25,luaVermelha:30,semLua:30\}/.test(gameSrc), 'Chuva de Meteoros dura 25s na tabela de tempos');
ok(html.includes('Chuva de Estrelas, Comedor Alfa, Nevoeiro Espesso, Chuva de Meteoros, Lua Vermelha ou Noite sem Lua'), 'a ajuda do menu lista os 6 eventos');
ok(html.includes('☄️ Na Chuva de Meteoros'), 'a ajuda do menu explica a Chuva de Meteoros (+3 ⭐)');
ok(html.includes('.floatNum.meteoro'), "CSS do popup laranja '.meteoro' existe");
ok(gameSrc.includes("name==='metqueda'") && gameSrc.includes('523.3') && gameSrc.includes('392'), 'som de queda: sino descendente 523,3→392 Hz');
ok(gameSrc.includes("name==='metcoleta'") && gameSrc.includes('[1174.7,1568,2093]'), 'som de coleta: acorde [1174,7, 1568, 2093]');
ok(gameSrc.includes("'juventude'") && gameSrc.includes('#b78bff'), 'divergências preservadas (juventude · cor da Festa)');

// ---------- Noite 1 sem evento · Noite 2 com sorteio de 5 tipos ----------
teste.novaNoite(1); passo(3);
let ev = teste.estadoEvento();
ok(ev.agendado === false && ev.sorteado === null, 'Noite 1: nenhum evento agendado');
teste.novaNoite(2); passo(2);
ev = teste.estadoEvento();
ok(ev.agendado === true && ['chuva', 'alfa', 'nevoeiro', 'meteoros', 'luaVermelha', 'semLua'].includes(ev.sorteado),
  `Noite 2: evento agendado e sorteado entre os 6 tipos (sorteado=${ev.sorteado})`);

// ---------- gatilho no meio da noite: força 'meteoros' e o chip acende ----------
teste.sortearEvento('meteoros');
teste.definirTempoRestante(ev.duracao * 0.5);
passo(1);
ev = teste.estadoEvento();
ok(ev.ativo === true && ev.tipo === 'meteoros', 'o gatilho (55% restantes) abre a Chuva de Meteoros');
ok(ev.chip === 'flex' && ev.chipTexto.startsWith('☄️ Meteoros'), `chip do HUD: "${ev.chipTexto}" (não mostra Nevoeiro)`);

// ---------- 40 rastros visíveis, centrados no jogador e CAINDO ----------
ok(ev.metRastrosVis === true && ev.metRastrosN === 40, `40 rastros visíveis (${ev.metRastrosN})`);
ok(Math.abs(ev.metLinhasPos.x - ev.jogador.x) < 1e-6 && Math.abs(ev.metLinhasPos.z - ev.jogador.z) < 1e-6,
  'o LineSegments dos rastros está centrado no jogador');
const yAntes = ev.metRastros.map(s => s.y);
passo(1, 0.05);
const yDepois = teste.estadoEvento().metRastros.map(s => s.y);
let cairam = 0; for (let i = 0; i < 40; i++) if (yDepois[i] < yAntes[i] - 0.5) cairam++;
ok(cairam >= 30, `os rastros caem na diagonal (${cairam}/40 desceram num passo)`);

// ---------- primeiro fragmento JÁ no chão, na rua, longe da Agência ----------
// A 1ª queda é imediata, mas a altura de nascimento do fragmento é
// sorteada — esperar até 0,5s (10 passos de 0,05s) pelo pouso, em vez de
// exigir que ele já esteja no chão no 1º passo (flaky: 1 falha em ~14
// rodadas da suíte, 2026-12-08). O 2º fragmento só cai segundos depois,
// então o poll não muda o "1 fragmento".
let esperaQueda = 0;
while (teste.estadoEvento().metFragmentos.length === 0 && esperaQueda++ < 10) passo(1, 0.05);
ev = teste.estadoEvento();
ok(ev.metFragmentos.length === 1, `a 1ª queda é imediata: ${ev.metFragmentos.length} fragmento no chão na abertura`);
const f0 = ev.metFragmentos[0];
ok(f0 && f0.y === 0.8, `fragmento a y=0,8 (y=${f0 && f0.y})`);
ok(f0 && naRua(f0), `fragmento caiu numa rua (x=${f0 && f0.x.toFixed(1)}, z=${f0 && f0.z.toFixed(1)})`);
ok(f0 && Math.hypot(f0.x - 0, f0.z - 32.5) >= 10, 'fragmento a ≥10u da Agência');
ok(f0 && f0.corNucleo === '#ffd27a', `núcleo dourado #ffd27a (${f0 && f0.corNucleo})`);
ok(ev.metSons.queda === 1, `o sino de queda tocou na abertura (quedas=${ev.metSons.queda})`);

// ---------- minimapa: pontinho laranja do fragmento ----------
const fillsAntes = mapaFills.length;
passo(1);
const novos = mapaFills.slice(fillsAntes);
const S = 66 / 74;
const pontoMapa = novos.find(f => f.estilo === '#ff9a3c' && f.arc && Math.abs(f.arc.r - 2.8) < 0.01 &&
  Math.abs(f.arc.x - (66 + f0.x * S)) < 0.6 && Math.abs(f.arc.y - (66 + f0.z * S)) < 0.6);
ok(!!pontoMapa, 'o minimapa desenha o fragmento como pontinho laranja #ff9a3c na posição certa');

// ---------- coleta: +3 ⭐ exatos e som de coleta ----------
const moedasAntes = teste.moedas();
ok(teste.voarAteFragmentoMeteoro() === true, 'voarAteFragmentoMeteoro leva o jogador ao fragmento');
passo(1);
ev = teste.estadoEvento();
ok(teste.moedas() === moedasAntes + 3, `coleta paga +3 ⭐ exatos (${moedasAntes} → ${teste.moedas()})`);
ok(ev.metPegos === 1 && ev.metFragmentos.length === 0, 'fragmento some do chão e conta 1 pego');
ok(ev.metSons.coleta === 1, `o acorde de coleta tocou (coletas=${ev.metSons.coleta})`);

// ---------- popup laranja '+3 ⭐' de classe 'meteoro' ----------
// (a câmera precisa assentar atrás do jogador: com ela viajando após o
// teleporte, o floatScore descarta o popup que nasce atrás da câmera —
// por isso esta fase coleta até um popup 'meteoro' aparecer na camada)
passo(30);
const camada = global.document.getElementById('floatLayer');
let popup = null, guardaPop = 0;
while (!popup && guardaPop++ < 60) {
  if (teste.estadoEvento().metFragmentos.length) teste.voarAteFragmentoMeteoro();
  passo(1, 0.25);
  popup = camada.children.find(c => (c.className || '').includes('meteoro')) || null;
}
ok(!!popup && popup.textContent === '+3 ⭐',
  `popup laranja '+3 ⭐' de classe 'meteoro' nasceu (${popup ? popup.className : 'nenhum'})`);

// ---------- teto de 5 fragmentos + orçamento de malhas (Noite 3) ----------
teste.novaNoite(3); passo(2);
const malhasBase = teste.estadoLuzSonho().malhas;
teste.forcarEvento('meteoros');
let maxFrag = 0, estourou = false;
for (let i = 0; i < 96; i++) {
  teste.teleportar(0, 30, 0);
  passo(1, 0.25);
  const n = teste.estadoEvento().metFragmentos.length;
  if (n > 5) estourou = true;
  if (n > maxFrag) maxFrag = n;
}
ev = teste.estadoEvento();
ok(!estourou && maxFrag === 5, `quedas a cada 4s enchem até o teto de 5, nunca mais (máx=${maxFrag})`);
const frags5 = ev.metFragmentos;
let distOk = frags5.length === 5;
for (let i = 0; i < frags5.length; i++) {
  if (frags5[i].y !== 0.8 || !naRua(frags5[i])) distOk = false;
  if (Math.hypot(frags5[i].x, frags5[i].z - 32.5) < 10) distOk = false;
  for (let j = i + 1; j < frags5.length; j++)
    if (Math.hypot(frags5[i].x - frags5[j].x, frags5[i].z - frags5[j].z) < 6) distOk = false;
}
ok(distOk, 'os 5 fragmentos: y=0,8, nas ruas, ≥10u da Agência e ≥6u entre si');
const malhas = teste.estadoLuzSonho().malhas;
ok(ev.metMalhas === 5 && ev.metLinhasEhMalha === false,
  `pegada exata do evento: 5 malhas de fragmentos (1 por fragmento) e rastros fora da conta (metMalhas=${ev.metMalhas})`);
ok(malhas - malhasBase <= 10, `a cena cresce no máximo o permitido pelo evento (${malhasBase} → ${malhas})`);

// ---------- fim natural: fragmentos e rastros somem, chip apaga ----------
let guarda = 0;
while (teste.estadoEvento().ativo && guarda++ < 40) passo(1, 0.25);
ev = teste.estadoEvento();
ok(ev.ativo === false && ev.metFragmentos.length === 0 && ev.metRastrosVis === false && ev.chip === 'none',
  'fim natural do evento limpa fragmentos e rastros e apaga o chip');

// ---------- sons desligados: nem queda nem coleta contam (Noite 4) ----------
teste.novaNoite(4); passo(2);
teste.definirSons(false);
const sonsAntes = teste.estadoEvento().metSons;
teste.forcarEvento('meteoros');
let evOff = teste.estadoEvento();
ok(evOff.metFragmentos.length === 1 && evOff.metSons.queda === sonsAntes.queda,
  'com sons desligados a queda acontece, mas o sino não conta');
const moedasOff = teste.moedas();
teste.voarAteFragmentoMeteoro(); passo(1);
evOff = teste.estadoEvento();
ok(teste.moedas() === moedasOff + 3 && evOff.metSons.coleta === sonsAntes.coleta,
  'com sons desligados a coleta paga +3 ⭐, mas o acorde não conta');
teste.definirSons(true);

// ---------- pausa e modo foto congelam TUDO ----------
const congela = () => { const e = teste.estadoEvento(); return JSON.stringify({ t: e.t, r: e.metRastros, f: e.metFragmentos }); };
const antesPausa = congela();
teste.pausar(); bombearRAF(30);
ok(congela() === antesPausa, 'na PAUSA o relógio, os rastros e os fragmentos congelam');
teste.retomar();
teste.entrarFoto(); bombearRAF(20);
ok(congela() === antesPausa, 'no MODO FOTO o relógio, os rastros e os fragmentos congelam');
teste.sairFoto();

// ---------- resumo do fim de noite conta os meteoros ----------
teste.fimDeNoite(true);
const resumo = teste.resumoNoiteHTML();
ok(resumo.includes('☄️ Chuva de Meteoros') && resumo.includes('1 pego') && resumo.includes('(+3 ⭐)'),
  'o resumo da noite mostra "☄️ Chuva de Meteoros: 1 pego (+3 ⭐)"');

// ---------- Noite Infinita: onda 1 sem evento, onda 2 com; +3 nos pontos ----------
teste.iniciarInfinito(); passo(2);
ev = teste.estadoEvento();
ok(ev.agendado === false, 'Infinita, onda 1: nenhum evento agendado');
teste.irParaOndaInfinita(2); passo(2);
ev = teste.estadoEvento();
ok(ev.agendado === true, 'Infinita, onda 2: evento agendado');
const moedasInf = teste.moedas();
teste.forcarEvento('meteoros');
teste.voarAteFragmentoMeteoro(); passo(1);
ok(teste.moedas() === moedasInf + 3, 'na Infinita o fragmento soma +3 nos pontos da corrida (moedas da corrida)');
teste.fimInfinito();
const resumoInf = teste.resumoInfinitoHTML();
ok(resumoInf.includes('☄️ Chuva de Meteoros') && resumoInf.includes('1 pego'),
  'o resumo da Infinita também conta os meteoros');

// ---------- regressão rápida: os eventos antigos continuam ----------
teste.novaNoite(2); passo(2);
teste.forcarEvento('chuva'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'chuva' && ev.miniEstrelas.length >= 1 && ev.chipTexto.startsWith('🌠 Chuva'),
  `Chuva de Estrelas segue viva (chip "${ev.chipTexto}", ${ev.miniEstrelas.length} estrelinha(s))`);
teste.novaNoite(3); passo(2);
teste.forcarEvento('nevoeiro'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'nevoeiro' && ev.chipTexto.startsWith('🌫️ Nevoeiro') && ev.nevoaPerto === 10,
  `Nevoeiro Espesso segue vivo (chip "${ev.chipTexto}", névoa perto=${ev.nevoaPerto})`);
teste.novaNoite(1); passo(1);
ev = teste.estadoEvento();
ok(ev.ativo === false && ev.chip === 'none' && ev.metRastrosVis === false, 'noite nova encerra qualquer evento e esconde rastros');

// ---------- resultado ----------
console.log('');
if (falhas.length) { console.log(`RESULTADO: ${falhas.length} FALHA(S)`); falhas.forEach(f => console.log(' - ' + f)); process.exit(1); }
console.log('RESULTADO: TUDO PASSOU');
process.exit(0);

})();
