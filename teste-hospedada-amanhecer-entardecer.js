// teste-hospedada-amanhecer-entardecer.js — verifica o 🌅🌇 AMANHECER E
// ENTARDECER na versão HOSPEDADA (artifact entregador-de-sonhos-3d): o
// sol nasce ao entrar no dia (6s, laranja e grande, subindo do horizonte
// leste enquanto o céu desce da alvorada ao azul do dia) e se põe ao sair
// do dia (3,5s, descendo para o horizonte oeste, céu passando pelo
// entardecer antes da noite). O jogador voa durante os dois — são
// ambiente, não cinemática; a pausa e o modo foto congelam os dois.
// O 2º toque em COMEÇAR A NOITE não reinicia o pôr-do-sol, e sair para
// o menu no meio do pôr-do-sol mata o entardecer. 0 meshes novas.
// Uso: node teste-hospedada-amanhecer-entardecer.js (sai com código 0 se passar)
// Ganchos: estadoDia() devolve também sol {x,y,z,cor,escala}, nascerK0,
// entardecerAtivo e entardecerK.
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

// ---------- 🌅🌇 Amanhecer e entardecer ----------
// (o head acima é o mesmo dos harnesses da hospedada: stubs de DOM/WebGL,
// relógio falso, boot assíncrono; passo(n) anda n passos de 1/60 s —
// o nascer dura 6s = 360 passos e o pôr-do-sol 3,5s = 210 passos)
ok(!!teste && typeof teste.estadoDia === 'function' && typeof teste.novaNoite === 'function'
  && typeof teste.iniciarDia === 'function' && typeof teste.encerrarDia === 'function'
  && typeof teste.voltarMenu === 'function'
  && typeof teste.pausar === 'function' && typeof teste.retomar === 'function'
  && typeof teste.estadoMalhas === 'function' && typeof teste.estadoNoite === 'function'
  && typeof teste.entregarPrimeira === 'function' && typeof teste.estadoCelebracao === 'function',
  'ganchos estadoDia/dia/menu/pausa/malhas/noite/entrega expostos');
const d0 = teste.estadoDia();
if (!d0 || typeof d0.sol === 'undefined' || typeof d0.entardecerAtivo === 'undefined') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem o amanhecer/entardecer');
  process.exit(1);
}
// --- o código tem a config do amanhecer e do entardecer ---
ok(html.includes('nascerSeg:6'), 'config DIA.nascerSeg=6 no código');
ok(html.includes('porSolSeg:3.5'), 'config DIA.porSolSeg=3.5 no código');
ok(html.includes('solNascente:{x:135,y:12,z:-60}'), 'config DIA.solNascente no leste no código');
ok(html.includes('solPoente:{x:-135,y:12,z:-60}'), 'config DIA.solPoente no oeste no código');
ok(html.includes('solCorQuente:0xff8a3c'), 'config DIA.solCorQuente no código');
ok(html.includes('solEscalaHorizonte:1.35'), 'config DIA.solEscalaHorizonte=1.35 no código');
ok(html.includes('porSolFaseCeu:.55'), 'config DIA.porSolFaseCeu=.55 no código');
ok(html.includes('nuvemEntardecer:{cor:0xffb38a,opacidade:.85}'), 'config DIA.nuvemEntardecer no código');
ok(html.includes('SKY_DUSK') && html.includes('0x2a1b4a') && html.includes('0x6b2d4e') && html.includes('0xe86a3c'),
  'paleta SKY_DUSK no código (topo 0x2a1b4a · meio 0x6b2d4e · horizonte 0xe86a3c)');
ok(html.includes('se põe no oeste'), 'a ajuda do menu explica o nascer e o pôr-do-sol na linha do dia');
// --- censo Noite 4: 881 meshes (o teto é 900; o recurso não cria mesh) ---
teste.novaNoite(4); passo(5);
const censoN4 = teste.estadoMalhas().total;
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881, < 900)`);
// --- entrar no dia pelo caminho do jogador: Noite 1 → 3 entregas → resumo → VER O DIA ---
completarNoite(1);
function corG(hex) { return hex ? parseInt(hex.slice(3, 5), 16) : -1; }
const dNasce = entrarNoDia();
ok(!!dNasce && dNasce.nascerK0 > 0.85,
  `o nascer começa no alto da alvorada (nascerK0=${dNasce && dNasce.nascerK0}; a alvorada da festa deixa o kCeu em 0,9, não em 1)`);
ok(!!dNasce && !!dNasce.sol && dNasce.sol.x > 120 && dNasce.sol.y < 25,
  `o sol nasce baixo no leste (x=${dNasce && dNasce.sol && dNasce.sol.x.toFixed(1)}, y=${dNasce && dNasce.sol && dNasce.sol.y.toFixed(1)})`);
ok(!!dNasce && !!dNasce.sol && corG(dNasce.sol.cor) < 160,
  `o sol nascente é laranja (cor=${dNasce && dNasce.sol && dNasce.sol.cor}, g=${dNasce && dNasce.sol && corG(dNasce.sol.cor)})`);
ok(!!dNasce && !!dNasce.sol && dNasce.sol.escala > 50,
  `o sol nascente é maior (escala=${dNasce && dNasce.sol && dNasce.sol.escala.toFixed(1)}, base 42)`);
ok(!!dNasce && dNasce.solVisivel === true && dNasce.luaVisivel === false,
  `no nascer o sol aparece e a lua some (sol=${dNasce && dNasce.solVisivel}, lua=${dNasce && dNasce.luaVisivel})`);
// --- no meio do nascer (3s) o sol já subiu e o céu já clareou ---
passo(180);
const dMeio = teste.estadoDia();
ok(!!dMeio && dMeio.kCeu > 0.3 && dMeio.kCeu < 0.7,
  `no meio do nascer o céu está no meio do caminho (kCeu=${dMeio && dMeio.kCeu.toFixed(2)})`);
ok(!!dMeio && !!dMeio.sol && dMeio.sol.y > 50 && dMeio.sol.y < 100 && dMeio.sol.x > 90 && dMeio.sol.x < 125,
  `o sol já subiu no meio do nascer (x=${dMeio && dMeio.sol && dMeio.sol.x.toFixed(1)}, y=${dMeio && dMeio.sol && dMeio.sol.y.toFixed(1)})`);
// --- no fim do nascer (6s) o sol está no lugar dele e o céu é o do dia ---
passo(400);
const dDia = teste.estadoDia();
ok(!!dDia && dDia.kCeu === 0 && dDia.nascerK0 === 0,
  `no fim do nascer o céu assentou (kCeu=${dDia && dDia.kCeu}, nascerK0=${dDia && dDia.nascerK0})`);
ok(!!dDia && !!dDia.sol && Math.abs(dDia.sol.x - 80) < 1 && Math.abs(dDia.sol.y - 130) < 1 && Math.abs(dDia.sol.z + 60) < 1,
  `o sol chegou no lugar dele (x=${dDia && dDia.sol && dDia.sol.x.toFixed(1)}, y=${dDia && dDia.sol && dDia.sol.y.toFixed(1)}, z=${dDia && dDia.sol && dDia.sol.z.toFixed(1)})`);
ok(!!dDia && !!dDia.sol && dDia.sol.cor === '#ffd76a' && Math.abs(dDia.sol.escala - 42) < 1,
  `o sol voltou à cor e ao tamanho do dia (cor=${dDia && dDia.sol && dDia.sol.cor}, escala=${dDia && dDia.sol && dDia.sol.escala.toFixed(1)})`);
ok(!!dDia && dDia.ceu && dDia.ceu.topo === '#4f9fe0' && dDia.ceu.meio === '#8ec8f0' && dDia.ceu.horizonte === '#ffd9a0',
  `o céu do dia está assentado (topo=${dDia && dDia.ceu && dDia.ceu.topo}, meio=${dDia && dDia.ceu && dDia.ceu.meio}, horizonte=${dDia && dDia.ceu && dDia.ceu.horizonte})`);
// --- o pôr-do-sol: COMEÇAR A NOITE não corta mais — o sol desce em 3,5s ---
elementos['btnDiaNoite'].click();
passo(3);
const dPor0 = teste.estadoDia();
ok(!!dPor0 && dPor0.entardecerAtivo === true && dPor0.entardecerK > 0 && dPor0.entardecerK < 0.1,
  `o pôr-do-sol começou (entardecerAtivo=${dPor0 && dPor0.entardecerAtivo}, k=${dPor0 && dPor0.entardecerK.toFixed(3)})`);
ok(!!dPor0 && dPor0.barraDia === 'none', `a barra do dia some no pôr-do-sol (barraDia=${dPor0 && dPor0.barraDia})`);
ok(!!dPor0 && dPor0.emDia === true, 'o dia continua durante o pôr-do-sol (emDia=true)');
// --- no meio do pôr-do-sol (1,5s): sol descendo e laranja, céu no entardecer, estrelas ainda apagadas ---
passo(90);
const dPor = teste.estadoDia();
ok(!!dPor && !!dPor.sol && dPor.sol.y > 50 && dPor.sol.y < 125,
  `o sol está descendo (y=${dPor && dPor.sol && dPor.sol.y.toFixed(1)})`);
ok(!!dPor && !!dPor.sol && dPor.sol.cor !== '#ffd76a' && corG(dPor.sol.cor) > 110 && corG(dPor.sol.cor) < 200,
  `o sol do entardecer é laranja (cor=${dPor && dPor.sol && dPor.sol.cor}, g=${dPor && dPor.sol && corG(dPor.sol.cor)})`);
ok(!!dPor && !!dPor.sol && dPor.sol.escala > 42,
  `o sol do entardecer é maior (escala=${dPor && dPor.sol && dPor.sol.escala.toFixed(1)})`);
ok(!!dPor && dPor.ceu && corG(dPor.ceu.horizonte) > 100 && corG(dPor.ceu.horizonte) < 217,
  `o horizonte está no entardecer (horizonte=${dPor && dPor.ceu && dPor.ceu.horizonte}, g=${dPor && dPor.ceu && corG(dPor.ceu.horizonte)})`);
ok(!!dPor && dPor.estrelasA === 0 && dPor.estrelasB === 0,
  `na 1ª metade do pôr-do-sol as estrelas ainda não voltaram (A=${dPor && dPor.estrelasA}, B=${dPor && dPor.estrelasB})`);
ok(!!dPor && dPor.luzAmb > 0.8 && dPor.luzAmb < 1.1,
  `a luz ambiente está descendo (luzAmb=${dPor && dPor.luzAmb.toFixed(2)})`);
// a luz direcional desce de DIA.posSol (60,90,20) — a posição da luz
// no dia — e NÃO de DIA.solPos (80,130,-60), o sprite do sol: no meio
// do pôr-do-sol (k≈0,44) ela está em ~(16,6, 74,5, -1,3); se partisse
// do sprite estaria em ~(27,7, 96,8, -45,8)
ok(!!dPor && !!dPor.luzLua && Math.abs(dPor.luzLua.x - 16.6) < 2 && Math.abs(dPor.luzLua.y - 74.5) < 2 && Math.abs(dPor.luzLua.z + 1.3) < 2,
  `a luz do sol desce de posSol (x=${dPor && dPor.luzLua && dPor.luzLua.x.toFixed(1)}, y=${dPor && dPor.luzLua && dPor.luzLua.y.toFixed(1)}, z=${dPor && dPor.luzLua && dPor.luzLua.z.toFixed(1)} — esperado ~16,6/74,5/-1,3)`);
ok(!!dPor && !!dPor.luzLua && dPor.luzLua.cor !== '#fff2cc' && dPor.luzLua.cor !== '#cdd8ff' && dPor.luzLua.intensidade > 0.95 && dPor.luzLua.intensidade < 1.03,
  `a luz vai de sol para lua no meio do caminho (cor=${dPor && dPor.luzLua && dPor.luzLua.cor}, intensidade=${dPor && dPor.luzLua && dPor.luzLua.intensidade.toFixed(2)} — esperado ~0,99)`);
// --- o 2º toque em COMEÇAR A NOITE não reinicia o pôr-do-sol ---
elementos['btnDiaNoite'].click();
passo(150);
const dN2 = teste.estadoDia();
ok(!!dN2 && dN2.emDia === false && dN2.entardecerAtivo === false && dN2.entardecerK === 0,
  `a Noite 2 começou sem reiniciar o pôr-do-sol (emDia=${dN2 && dN2.emDia}, entardecerAtivo=${dN2 && dN2.entardecerAtivo})`);
ok(teste.estadoNoite().noite === 2, `a noite que começou é a 2 (noite=${teste.estadoNoite().noite})`);
ok(!!dN2 && dN2.solVisivel === false && dN2.luaVisivel === true,
  `na Noite 2 o sol some e a lua volta (sol=${dN2 && dN2.solVisivel}, lua=${dN2 && dN2.luaVisivel})`);
nuvensSao('#42548c', 0.82, 'na Noite 2');
ok(!!dN2 && dN2.ceu && dN2.ceu.topo === '#0b1030',
  `o céu da Noite 2 é o da noite (topo=${dN2 && dN2.ceu && dN2.ceu.topo})`);
ok(!!dN2 && dN2.luzLua && dN2.luzLua.cor === '#cdd8ff',
  `a luz da lua voltou à cor da noite (cor=${dN2 && dN2.luzLua && dN2.luzLua.cor})`);
// --- sair para o MENU no meio do pôr-do-sol mata o entardecer ---
completarNoite(2);
entrarNoDia();
elementos['btnDiaNoite'].click();
passo(20);
teste.pausar();
// na hospedada o MENU da pausa pede 2 toques: o 1º só arma, o 2º confirma
elementos['btnPauseMenu'].click();
elementos['btnPauseMenu'].click();
passo(5);
const dMenu = teste.estadoDia();
ok(!!dMenu && dMenu.emDia === false && dMenu.entardecerAtivo === false && dMenu.entardecerK === 0,
  `no menu o entardecer morreu (emDia=${dMenu && dMenu.emDia}, entardecerAtivo=${dMenu && dMenu.entardecerAtivo}, k=${dMenu && dMenu.entardecerK})`);
ok(!!dMenu && dMenu.jogando === false, 'o jogo voltou ao menu (jogando=false)');
// --- a pausa congela o pôr-do-sol e o retomar continua de onde parou ---
completarNoite(3);
entrarNoDia();
elementos['btnDiaNoite'].click();
passo(30);
const kPausa = teste.estadoDia().entardecerK;
teste.pausar();
passo(30);
ok(teste.estadoDia().entardecerK === kPausa,
  `na pausa o pôr-do-sol congela (k=${kPausa.toFixed(3)} -> ${teste.estadoDia().entardecerK.toFixed(3)})`);
teste.retomar(); passo(10);
ok(teste.estadoDia().entardecerK > kPausa,
  `ao retomar, o pôr-do-sol continua (k ${kPausa.toFixed(3)} -> ${teste.estadoDia().entardecerK.toFixed(3)})`);
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
ok(teste.estadoDia().emDia === false, 'o pôr-do-sol terminou e a Noite 4 começou (emDia=false)');
ok(teste.estadoNoite().noite === 4 && teste.estadoNoite().entregas === 8,
  `a noite que começou é a 4, com 8 entregas (noite=${teste.estadoNoite().noite}, entregas=${teste.estadoNoite().entregas})`);
// --- regressão: o censo de meshes não mudou no fim do ciclo ---
// (883 = 881 + 2: ao completar a Noite 1 o jogador sobe para o Nv.2
// (75 XP) e o dia passa a ter a 4ª essência da manhã — por design,
// Fase 4: cada essência são 2 meshes, núcleo + halo, criadas sob
// demanda na 1ª entrada no dia; o total não cresce com mais dias
// nem com os pores-do-sol; 883 < 900)
const censoFim = teste.estadoMalhas().total;
ok(censoFim === 883, `censo Noite 4 no fim: ${censoFim} meshes (esperado 883 = 881 + 2 da 4ª essência)`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);


})();
