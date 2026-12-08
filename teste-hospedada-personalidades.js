// teste-hospedada-personalidades.js — verifica as 👹 Personalidades dos
// Comedores na versão HOSPEDADA (artifact entregador-de-sonhos-3d).
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-personalidades.js (sai com código 0 se tudo passar)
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
    width: 132, height: 132,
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
/* cancelarResumoAnim cancela o rAF da contagem do resumo: sem este stub
   o fim de noite via festa da vitória quebra no harness (o passo da
   contagem já se protege com resumoAnim.ativo, então o no-op é seguro) */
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
ok(!!teste && typeof teste.estadoComedores === 'function', 'gancho estadoComedores exposto');
ok(typeof teste.definirPersonalidade === 'function', 'gancho definirPersonalidade exposto');
ok(typeof teste.posicionarComedorI === 'function', 'gancho posicionarComedorI exposto');
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function lista() { return teste.estadoComedores().lista; }
function jogador() { return teste.estadoEvento().jogador; }
function alfaIdx() { const l = lista(); for (let i = 0; i < l.length; i++) if (l[i].alfa) return i; return -1; }
function indicePersonalidade(p) { const l = lista(); for (let i = 0; i < l.length; i++) if (l[i].personalidade === p && !l[i].alfa) return i; return -1; }

// ---------- código-fonte: config, cores, divergências ----------
ok(/PERSONALIDADES=\{\s*ordem:\['cacador','emboscador','voluvel','timido'\]/.test(gameSrc), 'PERSONALIDADES.ordem = cacador, emboscador, voluvel, timido');
ok(gameSrc.includes("cacador:{nome:'Caçador',corOlho:0xff2233,corChifre:0x8a7fd0}"), 'Caçador: olhos #ff2233 · chifres #8a7fd0');
ok(gameSrc.includes("emboscador:{nome:'Emboscador',corOlho:0xff9a3d,corChifre:0xff9a3d}"), 'Emboscador: olhos/chifres #ff9a3d');
ok(gameSrc.includes("voluvel:{nome:'Volúvel',corOlho:0x4ad8ff,corChifre:0x4ad8ff,flancoDist:20}"), 'Volúvel: olhos/chifres #4ad8ff · flanco 20u');
ok(gameSrc.includes("timido:{nome:'Tímido',corOlho:0xffd94a,corChifre:0xffd94a,medoDist:10,medoDuracao:3,medoRecarga:4}"), 'Tímido: olhos/chifres #ffd94a · medo 10u/3s/recarga 4s');
ok(!gameSrc.includes('ehLiderCaca'), 'o papel por índice (ehLiderCaca) não existe mais');
ok(gameSrc.includes("'juventude'") && gameSrc.includes('#b78bff'), 'divergências preservadas (juventude · cor da Festa)');
ok(gameSrc.includes('dist<16'), 'gatilho de perseguição da hospedada continua 16u');
ok(html.includes('Cada Comedor caça do seu jeito'), 'a ajuda do menu explica as 4 personalidades');

// ---------- ordem por noite: N2 Caçador · N3 +Emboscador · N4 +Volúvel · Infinita +Tímido ----------
teste.novaNoite(2); passo(2);
let L = lista();
ok(L.length === 1 && L[0].personalidade === 'cacador' && L[0].olhoCor === '#ff2233',
  `Noite 2: 1 Comedor, Caçador de olhos vermelhos (n=${L.length} · ${L[0] && L[0].personalidade} · ${L[0] && L[0].olhoCor})`);
teste.novaNoite(3); passo(2);
L = lista();
ok(L.length === 2 && L[1].personalidade === 'emboscador' && L[1].olhoCor === '#ff9a3d',
  `Noite 3: o 2º é o Emboscador laranja (n=${L.length} · ${L[1] && L[1].personalidade} · ${L[1] && L[1].olhoCor})`);
teste.novaNoite(4); passo(2);
L = lista();
ok(L.length === 3 && L[2].personalidade === 'voluvel' && L[2].olhoCor === '#4ad8ff',
  `Noite 4: o 3º é o Volúvel azul (n=${L.length} · ${L[2] && L[2].personalidade} · ${L[2] && L[2].olhoCor})`);
teste.iniciarInfinito(); passo(2);
teste.irParaOndaInfinita(2); passo(2);
L = lista();
ok(L.length === 4 && L[3].personalidade === 'timido' && L[3].olhoCor === '#ffd94a',
  `Infinita onda 2: o 4º é o Tímido amarelo (n=${L.length} · ${L[3] && L[3].personalidade} · ${L[3] && L[3].olhoCor})`);
teste.irParaOndaInfinita(3); passo(2);
L = lista();
ok(L.length === 5 && L[4].personalidade === 'cacador' && L[4].olhoCor === '#ff2233',
  `Infinita onda 3: o 5º é o 2º Caçador (n=${L.length} · ${L[4] && L[4].personalidade} · ${L[4] && L[4].olhoCor})`);

// ---------- Emboscador sozinho intercepta: ponto previsto à frente ----------
// (definirVel decai com o arrasto, então é preciso reaplicar a cada frame)
teste.novaNoite(2); passo(2);
teste.limparNuvens();
ok(teste.definirPersonalidade(0, 'emboscador') === true, 'definirPersonalidade(0, emboscador) aceita');
ok(teste.definirPersonalidade(0, 'fantasma') === false && teste.definirPersonalidade(9, 'timido') === false,
  'definirPersonalidade rejeita id inválido e índice inexistente');
teste.teleportar(0, 8, 0);
teste.posicionarComedorI(0, 15, 0, 0, 'chase');
for (let f = 0; f < 5; f++) { teste.definirVel(8, 0, 0); passo(1); }
let e0 = lista()[0];
let j = jogador();
ok(e0.personalidade === 'emboscador' && e0.olhoCor === '#ff9a3d',
  `trocar a personalidade recolore os olhos (${e0.personalidade} · ${e0.olhoCor})`);
ok(e0.estado === 'chase' && e0.interceptando === true && e0.pincaSinal === true,
  `Emboscador sozinho intercepta com "!" (estado=${e0.estado} · interceptando=${e0.interceptando} · pinca=${e0.pincaSinal})`);
const avanco = e0.previsto.x - j.x;
ok(avanco >= 4 && avanco <= 9.5,
  `ponto previsto à frente do jogador (avanço=${avanco.toFixed(2)}u · jogador x=${j.x.toFixed(2)} · previsto x=${e0.previsto.x.toFixed(2)})`);

// ---------- Volúvel flanqueia pelo outro lado do Caçador ----------
teste.novaNoite(3); passo(2);
teste.limparNuvens();
ok(teste.definirPersonalidade(1, 'voluvel') === true, 'definirPersonalidade(1, voluvel) aceita');
teste.teleportar(0, 8, 0);
teste.posicionarComedorI(0, -15, 0, 0, 'chase'); // Caçador à esquerda
teste.posicionarComedorI(1, 15, 0, 0, 'chase');  // Volúvel à direita
passo(3);
let v = lista()[1];
ok(v.estado === 'chase' && v.interceptando === true && v.pincaSinal === true,
  `Volúvel flanqueia com "!" (estado=${v.estado} · interceptando=${v.interceptando} · pinca=${v.pincaSinal})`);
ok(v.previsto.x >= 15 && v.previsto.x <= 25 && Math.abs(v.previsto.z) <= 5,
  `o flanco é o espelho do Caçador: previsto ≈ +20u (x=${v.previsto.x.toFixed(2)} · z=${v.previsto.z.toFixed(2)})`);
const vx0 = v.x;
passo(60);
v = lista()[1];
ok(v.x > vx0 + 3, `o Volúvel voa para +x, em direção ao flanco (x ${vx0.toFixed(2)} → ${v.x.toFixed(2)})`);
// sem Caçador caçando, o Volúvel corta o caminho como o Emboscador
teste.novaNoite(2); passo(2);
teste.limparNuvens();
ok(teste.definirPersonalidade(0, 'voluvel') === true, 'definirPersonalidade(0, voluvel) aceita');
teste.teleportar(0, 8, 0);
teste.posicionarComedorI(0, 15, 0, 0, 'chase');
for (let f = 0; f < 5; f++) { teste.definirVel(8, 0, 0); passo(1); }
v = lista()[0];
j = jogador();
ok(v.estado === 'chase' && v.interceptando === true && v.pincaSinal === true,
  `sem Caçador, o Volúvel intercepta como o Emboscador (interceptando=${v.interceptando} · pinca=${v.pincaSinal})`);
ok(v.previsto.x - j.x >= 4 && v.previsto.x - j.x <= 9.5,
  `sem Caçador, o ponto previsto fica à frente (avanço=${(v.previsto.x - j.x).toFixed(2)}u)`);

// ---------- Tímido: medo, fuga, recarga ----------
// (o roubo faz o Comedor recuar 2,2s e patrulhar — por isso, antes de
// medir o 2º medo, o cenário o traz de volta para 8u em perseguição,
// no mesmo padrão do teste de arquivos; e as nuvens são limpas de novo
// antes do 2º medo, para nenhuma nuvem esconder o jogador no meio)
teste.novaNoite(2); passo(2);
teste.limparNuvens();
ok(teste.definirPersonalidade(0, 'timido') === true, 'definirPersonalidade(0, timido) aceita');
teste.teleportar(0, 8, 0);
teste.posicionarComedorI(0, 8, 0, 0, 'chase'); // 8u — dentro do medo (10u)
passo(3);
let tm = lista()[0];
ok(tm.estado === 'chase' && tm.medo === true && tm.interceptando === false,
  `a menos de 10u o Tímido se assusta (estado=${tm.estado} · medo=${tm.medo} · interceptando=${tm.interceptando})`);
const dMedo0 = tm.dist;
passo(60);
tm = lista()[0];
ok(tm.medo === true && tm.dist > dMedo0 + 3,
  `fugindo, a distância cresce (${dMedo0.toFixed(2)}u → ${tm.dist.toFixed(2)}u em 1s)`);
// o medo acaba sozinho (3s)
let fimMedo = -1;
for (let f = 0; f < 240; f++) { passo(1); if (lista()[0].medo === false) { fimMedo = f; break; } }
ok(fimMedo >= 0, `o medo acaba sozinho depois de 3s (acabou ${fimMedo >= 0 ? fimMedo + ' frames' : 'nunca'} depois da medida da fuga)`);
// na recarga (4s depois do fim do medo) ele chega a <10u sem se assustar:
// volta para 14u e espera até perto do fim da recarga (o relógio do jogo
// anda ~32ms por frame no harness — 2 chamadas de performance.now() por
// frame — então a recarga de 4s depois do medo de 3s acaba ~125 frames
// depois do fim do medo; o roubo no meio não importa, o cenário traz o
// Comedor de volta antes de medir o 2º medo)
teste.posicionarComedorI(0, 14, 0, 0, 'chase');
let cruzouEm = -1, cruzouSemMedo = false;
for (let f = 0; f < 100; f++) {
  passo(1);
  const c = lista()[0];
  if (cruzouEm < 0 && c.dist < 10) { cruzouEm = f; cruzouSemMedo = c.medo === false; }
}
ok(cruzouEm >= 0 && cruzouSemMedo,
  `na recarga ele chega a <10u sem medo (cruzou no frame ${cruzouEm}, medo=${cruzouSemMedo ? 'false' : 'TRUE'})`);
// ~0,8s antes da recarga acabar, traz de volta para 8u em perseguição:
// sem tempo de roubar (e recuar) antes do fim da recarga
teste.limparNuvens();
teste.posicionarComedorI(0, 8, 0, 0, 'chase');
let medoDeNovo = -1;
for (let f = 0; f < 120; f++) { passo(1); if (lista()[0].medo === true) { medoDeNovo = f; break; } }
ok(medoDeNovo >= 0, `depois da recarga (4s) o medo dispara de novo a menos de 10u (disparou ${medoDeNovo >= 0 ? medoDeNovo + ' frames' : 'nunca'} depois de voltar para 8u)`);

// ---------- Alfa é Caçador: vai direto sempre, nunca intercepta ----------
teste.novaNoite(3); passo(2);
teste.limparNuvens();
ok(teste.forcarEvento('alfa'), 'forcarEvento(alfa) começa o evento do Alfa');
passo(2);
const ia = alfaIdx();
ok(ia >= 0, `o Alfa nasceu (índice ${ia})`);
if (ia >= 0) {
  const al = lista()[ia];
  ok(al.personalidade === 'cacador' && al.olhoCor === '#ff2233',
    `o Alfa é Caçador de olhos vermelhos (${al.personalidade} · ${al.olhoCor})`);
  const ie = indicePersonalidade('emboscador');
  teste.teleportar(0, 8, 0);
  teste.posicionarComedorI(ia, -15, 0, 0, 'chase');
  if (ie >= 0) teste.posicionarComedorI(ie, 15, 0, 0, 'chase');
  passo(3);
  const al2 = lista()[ia];
  ok(al2.estado === 'chase' && al2.interceptando === false && al2.pincaSinal === false,
    `o Alfa caça direto, sem "!" (estado=${al2.estado} · interceptando=${al2.interceptando} · pinca=${al2.pincaSinal})`);
  if (ie >= 0) {
    const e2 = lista()[ie];
    ok(e2.estado === 'chase' && e2.interceptando === true && e2.pincaSinal === true,
      `com o Alfa caçando, o Emboscador continua interceptando com "!" (interceptando=${e2.interceptando} · pinca=${e2.pincaSinal})`);
  } else {
    ok(false, 'não achei o Emboscador para o teste do Alfa');
  }
}

// ---------- regressão: a pinça continua (Caçador direto, Emboscador intercepta) ----------
teste.novaNoite(3); passo(2);
teste.limparNuvens();
teste.teleportar(0, 8, 0);
teste.posicionarComedorI(0, -15, 0, 0, 'chase');
teste.posicionarComedorI(1, 15, 0, 0, 'chase');
passo(3);
const p0 = lista()[0], p1 = lista()[1];
ok(p0.personalidade === 'cacador' && p0.estado === 'chase' && p0.interceptando === false && p0.pincaSinal === false,
  `regressão: o Caçador vai direto sem "!" (interceptando=${p0.interceptando} · pinca=${p0.pincaSinal})`);
ok(p1.personalidade === 'emboscador' && p1.estado === 'chase' && p1.interceptando === true && p1.pincaSinal === true,
  `regressão: o Emboscador intercepta com "!" (interceptando=${p1.interceptando} · pinca=${p1.pincaSinal})`);

// ---------- 0 meshes novas: as personalidades só recolorem ----------
teste.novaNoite(4); passo(3);
const malhas = teste.estadoLuzSonho().malhas;
ok(malhas < 900, `censo de meshes na Noite 4: ${malhas} (< 900)`);

// ---------- resultado ----------
console.log('');
if (falhas.length) { console.log(`RESULTADO: ${falhas.length} FALHA(S)`); falhas.forEach(f => console.log(' - ' + f)); process.exit(1); }
console.log('RESULTADO: TUDO PASSOU');
process.exit(0);

})();
