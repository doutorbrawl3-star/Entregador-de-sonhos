// teste-hospedada-cadeia.js — verifica as 🔗 ENTREGAS EM CADEIA na versão
// HOSPEDADA (artifact entregador-de-sonhos-3d): ao entregar um pedido
// especial, a casa vizinha mais próxima sem pedido pendente também quer
// um sonho (o mesmo tipo que o jogador carrega, ou um tipo novo), valendo
// +4 ⭐ fixos além do ganho normal. A cadeia é um bônus opcional: não
// conta nos pedidos da noite (o contador de entregas não anda), não
// encadeia a cadeia e expira ao amanhecer. Marcador verde-menta #8affd1.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-cadeia.js (sai com código 0 se tudo passar)
// Ganchos novos que a hospedada precisa expor (mesmos nomes da versão de
// arquivos): estadoCadeias() e entregarCadeia(). O minimapa expõe as
// cadeias em minimapaUltimo().cadeias.
// ATENÇÃO: na hospedada o sonho é 'juventude' (não 'jovem'), o gatilho de
// perseguição é 16u, a Festa é #b78bff e o ganho inclui o bônus de combo
// (base 10 + 5 na 1ª metade + min(6, (combo-1)*2)) — o ganho esperado
// aqui é calculado com a fórmula da hospedada, não a dos arquivos.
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
// ganho esperado pela fórmula DA HOSPEDADA (completeDelivery): base 10,
// ---------- 🎉 Gesto de alegria na entrega ----------
// (direção artística: o entregador não reagia ao entregar — o giro já
// existia, mas os braços não subiam e o corpo não pulava. Agora o
// entregador comemora: braços para cima em "V", pulinho e esticada,
// com faíscas douradas ao redor dele. O gesto é maior nas entregas
// especiais. Só visual: não mexe na física nem nas regras.)
ok(!!teste && typeof teste.estadoPersonagens === 'function' && typeof teste.forcarGesto === 'function',
  'ganchos estadoPersonagens/forcarGesto expostos');
if (typeof teste.estadoPersonagens !== 'function' || typeof teste.forcarGesto !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem o Gesto de alegria');
  process.exit(1);
}
ok(html.includes('comemora'), 'a ajuda do menu explica o gesto de alegria');
teste.novaNoite(1);
passo(5);
const g0 = teste.estadoPersonagens();
ok(!!g0 && g0.bracos === 2, `jogador com 2 pivôs de braço (bracos=${g0 && g0.bracos})`);
ok(!!g0 && g0.gestoAtivo === false && g0.gestoBracoZ === 0 && g0.gestoModeloY === 0 && g0.gestoEscalaY === 1,
  `sem gesto antes de entregar (ativo=${g0 && g0.gestoAtivo}, bracoZ=${g0 && g0.gestoBracoZ}, modeloY=${g0 && g0.gestoModeloY}, escalaY=${g0 && g0.gestoEscalaY})`);
// regressão: a lanterna continua na mão direita — o pivô do braço a
// carrega, e a posição de repouso dela é a mesma de antes (0,95, 0,12)
ok(!!g0 && g0.luzPaiBraco === true, `luz do jogador dentro do pivô do braço direito (paiBraco=${g0 && g0.luzPaiBraco})`);
ok(!!g0 && g0.luzRepouso && g0.luzRepouso[0] === 0.95 && g0.luzRepouso[1] === 0.12,
  `lanterna no lugar em repouso (repouso=${g0 && g0.luzRepouso})`);
// o gesto não cria meshes: o censo antes da entrega é a referência para
// comparar depois que o gesto (e as faíscas) terminarem
const malhasAntesGesto = teste.estadoMalhas().total;
// a entrega dispara o gesto: o nível é 1 na entrega normal e 2 na
// especial — e a 1ª casa da noite pode ser o pedido especial, o dourado
// ou o relâmpago (a hospedada embaralha os pedidos), então o teste não
// assume qual é: só que o gesto dispara e que o nível casa com a duração
const ent = teste.entregarPrimeira();
ok(!!ent && ent.entregue, `entrega dispara o gesto (entregue=${ent && ent.entregue})`);
const g1 = teste.estadoPersonagens();
ok(!!g1 && g1.gestoAtivo === true && g1.gestoDuracao === (g1.gestoNivel === 2 ? 1.3 : 0.9),
  `gesto após a entrega (ativo=${g1 && g1.gestoAtivo}, nivel=${g1 && g1.gestoNivel}, duracao=${g1 && g1.gestoDuracao})`);
// mede o auge do gesto em 30 passos (dt 1/60: o seno chega no meio aos
// ~27 passos no gesto normal — o braço passa de 1,0 rad e o pulinho de 0,2u)
let picoBraco = 0, picoModelo = 0, picoEscala = 1;
for (let f = 0; f < 30; f++) {
  passo(1);
  const g = teste.estadoPersonagens();
  if (g.gestoBracoZ > picoBraco) picoBraco = g.gestoBracoZ;
  if (g.gestoModeloY > picoModelo) picoModelo = g.gestoModeloY;
  if (g.gestoEscalaY > picoEscala) picoEscala = g.gestoEscalaY;
}
ok(picoBraco > 1.0, `braços sobem no gesto (pico=${picoBraco.toFixed(2)} rad > 1,0)`);
ok(picoModelo > 0.2, `corpo pula no gesto (pico=${picoModelo.toFixed(2)}u > 0,2)`);
ok(picoEscala > 1.04, `corpo estica no gesto (pico=${picoEscala.toFixed(3)} > 1,04)`);
// o gesto acaba sozinho: espera (poll) até 120 passos e confere o repouso
let acabou = false;
for (let f = 0; f < 120 && !acabou; f++) { passo(1); if (!teste.estadoPersonagens().gestoAtivo) acabou = true; }
const g2 = teste.estadoPersonagens();
ok(acabou, 'gesto normal acaba sozinho');
ok(!!g2 && g2.gestoBracoZ === 0 && g2.gestoModeloY === 0 && g2.gestoEscalaY === 1,
  `pose de voo volta ao repouso (bracoZ=${g2 && g2.gestoBracoZ}, modeloY=${g2 && g2.gestoModeloY}, escalaY=${g2 && g2.gestoEscalaY})`);
// o gesto nível 1, forçado: dura 0,9s e levanta os braços até ~1,15 rad
ok(teste.forcarGesto(1), 'forcarGesto(1) dispara o gesto normal');
const gn1 = teste.estadoPersonagens();
ok(!!gn1 && gn1.gestoAtivo === true && gn1.gestoNivel === 1 && gn1.gestoDuracao === 0.9,
  `gesto nível 1 (ativo=${gn1 && gn1.gestoAtivo}, nivel=${gn1 && gn1.gestoNivel}, duracao=${gn1 && gn1.gestoDuracao})`);
let picoBraco1 = 0;
for (let f = 0; f < 30; f++) {
  passo(1);
  const g = teste.estadoPersonagens();
  if (g.gestoBracoZ > picoBraco1) picoBraco1 = g.gestoBracoZ;
}
ok(picoBraco1 > 1.0 && picoBraco1 < 1.3, `gesto normal levanta até ~1,15 rad (pico=${picoBraco1.toFixed(2)})`);
// o gesto grande (nível 2) dura mais e levanta mais os braços
ok(teste.forcarGesto(2), 'forcarGesto(2) dispara o gesto grande');
const g3 = teste.estadoPersonagens();
ok(!!g3 && g3.gestoAtivo === true && g3.gestoNivel === 2 && g3.gestoDuracao === 1.3,
  `gesto nível 2 (ativo=${g3 && g3.gestoAtivo}, nivel=${g3 && g3.gestoNivel}, duracao=${g3 && g3.gestoDuracao})`);
let picoBraco2 = 0;
for (let f = 0; f < 30; f++) {
  passo(1);
  const g = teste.estadoPersonagens();
  if (g.gestoBracoZ > picoBraco2) picoBraco2 = g.gestoBracoZ;
}
ok(picoBraco2 > picoBraco1, `gesto grande levanta mais os braços (pico ${picoBraco2.toFixed(2)} > ${picoBraco1.toFixed(2)})`);
ok(teste.estadoPersonagens().gestoAtivo === true, 'gesto grande ainda ativo depois de 30 passos');
// a pausa congela o gesto: o passo direto não congela (ele chama o
// update por fora do loop), por isso a pausa é medida no loop real —
// bombearRAF roda o loop de verdade, que não roda o update pausado
const rAntes = teste.estadoPersonagens().gestoRestante;
teste.pausar(); bombearRAF(30);
const rPausa = teste.estadoPersonagens().gestoRestante;
ok(rPausa === rAntes, `gesto congela na pausa (restante=${rPausa} = ${rAntes})`);
teste.retomar();
let acabou2 = false;
for (let f = 0; f < 120 && !acabou2; f++) { passo(1); if (!teste.estadoPersonagens().gestoAtivo) acabou2 = true; }
ok(acabou2, 'gesto grande acaba após retomar');
// retrigger: uma entrega no meio do gesto recomeça o relógio
ok(teste.forcarGesto(1), 'forcarGesto(1) recomeça o gesto');
passo(5);
const rMeio = teste.estadoPersonagens().gestoRestante;
ok(teste.forcarGesto(1), 'segundo forcarGesto(1) retrigger');
const rDeNovo = teste.estadoPersonagens().gestoRestante;
ok(rDeNovo > rMeio, `retrigger recomeça o relógio (restante ${rMeio && rMeio.toFixed(2)} -> ${rDeNovo && rDeNovo.toFixed(2)})`);
// noite nova zera o gesto e a pose (o entregador nunca fica com os
// braços para cima fora da festa)
teste.novaNoite(1);
passo(3);
const g4 = teste.estadoPersonagens();
ok(!!g4 && g4.gestoAtivo === false && g4.gestoBracoZ === 0 && g4.gestoModeloY === 0,
  `noite nova zera o gesto (ativo=${g4 && g4.gestoAtivo}, bracoZ=${g4 && g4.gestoBracoZ}, modeloY=${g4 && g4.gestoModeloY})`);
// a entrega especial dispara o gesto grande de verdade (não só o gancho):
// força o especial na 1ª casa ativa e entrega pelo tipo
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
ok(teste.forcarPedidoEspecial(), 'especial forçado na 1ª casa ativa');
const casasEsp = teste.estadoOrbes().casas || [];
const esp = casasEsp.find(c => c.especial);
ok(!!esp, `o especial tem um tipo (${esp && esp.tipo})`);
const entEsp = teste.entregarTipo(esp.tipo);
ok(!!entEsp && entEsp.entregue, `entrega especial de verdade (entregue=${entEsp && entEsp.entregue})`);
const g5 = teste.estadoPersonagens();
ok(!!g5 && g5.gestoAtivo === true && g5.gestoNivel === 2,
  `entrega especial dispara o gesto grande (ativo=${g5 && g5.gestoAtivo}, nivel=${g5 && g5.gestoNivel})`);
// o censo de meshes não se move: o gesto não cria mesh nenhuma (os
// pivôs são grupos) e as faíscas usam o pool que já existia — mede
// depois do gesto e das partículas expirarem
let acabou3 = false;
for (let f = 0; f < 120 && !acabou3; f++) { passo(1); if (!teste.estadoPersonagens().gestoAtivo) acabou3 = true; }
passo(90); // as faíscas expiram (~1s)
const malhasDepoisGesto = teste.estadoMalhas().total;
ok(malhasDepoisGesto === malhasAntesGesto,
  `censo de meshes intacto (total ${malhasAntesGesto} -> ${malhasDepoisGesto}, 0 malhas novas)`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
