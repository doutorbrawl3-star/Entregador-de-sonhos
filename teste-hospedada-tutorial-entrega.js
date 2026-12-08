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

// ---------- fonte: a correção existe no código ----------
// (o mesmo padrão dos outros harnesses: o regex lê o script extraído)
ok(/\{texto:'➡️ Siga a seta dourada até a casa do pedido',minSeg:0,maxSeg:999\}/.test(gameSrc),
  'fonte: passo 3 do tutorial sem prazo curto (maxSeg 999, como o passo 4)');
ok(/else if\(passo===3\)cumpriu=houses\.some\(function\(h\)\{return h\.active&&!h\.done&&!h\.pending&&/.test(gameSrc),
  'fonte: passo 3 avança pelo critério de nearestActiveHouse (casa ativa, sem entregar)');
ok(/player\.position\.distanceTo\(new THREE\.Vector3\(h\.pos\.x,3\.4,h\.pos\.z\)\)<=6/.test(gameSrc),
  'fonte: o raio do passo 3 é o da entrega (≤6u do ponto da janela)');
ok(/Chegue mais perto da janela para entregar!/.test(gameSrc),
  'fonte: o aviso "Chegue mais perto da janela" existe no código');
ok(/pedidoPerto\)\{toast\('🪟 Chegue mais perto da janela para entregar!',1800\);sfx\('error'\);/.test(gameSrc),
  'fonte: o aviso sai no toast de 1800ms com o som de erro');
ok(/\{id:'juventude',name:'Jovem'/.test(gameSrc), "divergência preservada: id do tipo Jovem é 'juventude'");
ok(/id:'festa',name:'Festa',color:0xb78bff/.test(gameSrc), 'divergência preservada: cor do tipo Festa é #b78bff');
ok(/dist<16\)\{e\.state='chase'/.test(gameSrc), 'divergência preservada: gatilho da perseguição dos Comedores é 16u');

// ---------- ganchos ----------
ok(!!teste && typeof teste.novaNoite === 'function' && typeof teste.moverJogador === 'function' && typeof teste.teleportar === 'function',
  'ganchos novaNoite/moverJogador/teleportar expostos');
ok(!!teste && typeof teste.estadoNoite === 'function' && typeof teste.estadoCelebracao === 'function' && typeof teste.entregarPrimeira === 'function',
  'ganchos estadoNoite/estadoCelebracao/entregarPrimeira expostos');
ok(!!teste && typeof teste.redefinirJogadorNovo === 'function' && typeof teste.limparCorrentes === 'function',
  'ganchos redefinirJogadorNovo/limparCorrentes expostos');
if (!teste || typeof teste.novaNoite !== 'function' || typeof teste.moverJogador !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe novaNoite/moverJogador');
  process.exit(1);
}

// ---------- Noite 1 de jogador novo: o tutorial começa no passo 0 ----------
teste.redefinirJogadorNovo();
teste.novaNoite(1); passo(3);
ok(String(el('dica-voo').textContent).includes('joystick'),
  `tutorial começa no passo 0 (dica="${el('dica-voo').textContent}")`);
ok(el('dica-voo').style.display === 'block', 'a dica do tutorial está visível');

// ---------- varredura: acha uma casa com pedido (a 5u, fora do raio de
// entrega não há sinal — a 5u o promptBar acende; a mochila ainda está
// vazia, então a varredura não avança o tutorial além do passo 1) ----------
const CASAS = [[-45, -24], [-15, -24], [15, -24], [45, -24], [-45, 24], [-15, 24], [15, 24], [45, 24]];
let alvo = null;
for (const [hx, hz] of CASAS) {
  teste.moverJogador(hx, 3.4, hz + 5); passo(3);
  if (el('promptBar').style.display === 'block') { alvo = [hx, hz]; break; }
}
ok(!!alvo, `varredura achou uma casa com pedido em (${alvo && alvo[0]}, ${alvo && alvo[1]})`);

// ---------- carrega na Agência e leva o tutorial ao passo 3 ----------
// (a Agência fica em (0,0,32.5); o teleporte a 6u recarrega a mochila;
// o passo 2 tem minSeg 3s, então ~100 frames para o passo 3 aparecer)
teste.teleportar(0, 6, 33); passo(10);
passo(100);
ok(String(el('dica-voo').textContent).includes('seta'),
  `tutorial chegou ao passo 3 (dica="${el('dica-voo').textContent}")`);

// ---------- a 10u da janela, nem 10s avançam o passo 3 ----------
// (sem correntes no caminho: uma corrente empurraria o jogador e a
// medida perderia o sentido — o mesmo cuidado da seção do mergulho)
teste.limparCorrentes();
teste.moverJogador(alvo[0], 3.4, alvo[1] + 10); passo(340);
ok(String(el('dica-voo').textContent).includes('seta'),
  `a 10u o passo 3 NÃO avança nem após 10s (dica="${el('dica-voo').textContent}")`);
ok(el('promptBar').style.display === 'none',
  'a 10u a dica ENTREGAR não aparece (fora do raio de 6u)');

// ---------- ENTREGAR a 10u avisa e não entrega ----------
const entAntes = teste.estadoNoite().entregues;
el('btnDeliver').click(); passo(2);
ok(String(el('toast').innerHTML).includes('Chegue mais perto'),
  `ENTREGAR a 10u avisa para chegar mais perto ("${el('toast').innerHTML}")`);
ok(teste.estadoNoite().entregues === entAntes,
  `ENTREGAR a 10u não entrega (entregues=${teste.estadoNoite().entregues})`);

// ---------- na janela o passo vira o 4 e a entrega acontece ----------
// (a entrega voa num projétil até a janela e só conta na chegada —
// esperar a chegada em vez de 3 frames fixos, senão o contador ainda
// está em 0 e o teste mede o projétil, não a entrega)
avancarTempo(2500); // some o aviso antes de medir de novo
teste.moverJogador(alvo[0], 3.4, alvo[1] + 5); passo(3);
ok(String(el('dica-voo').textContent).includes('ENTREGAR'),
  `na janela a dica vira ENTREGAR (dica="${el('dica-voo').textContent}")`);
ok(el('promptBar').style.display === 'block', 'na janela a dica ENTREGAR aparece');
el('btnDeliver').click();
let chegou = false;
for (let f = 0; f < 20 && !chegou; f++) { passo(6); chegou = teste.estadoNoite().entregues === entAntes + 1; }
ok(chegou, `na janela o ENTREGAR entrega (entregues=${teste.estadoNoite().entregues})`);

// ---------- longe de qualquer casa, o botão fica em silêncio ----------
// (o centro do mapa fica a ~29u da janela mais próxima — fora dos 20u
// do aviso; sem esse silêncio, apertar no meio do céu viraria spam.
// O toast é um canal compartilhado — anúncios da noite podem mostrá-lo
// com outro texto — então o que se prova é que o aviso "Chegue mais
// perto" não aparece: limpa-se o toast antes e lê-se depois do toque.)
avancarTempo(3000);
ok(!String(el('toast').innerHTML).includes('Chegue mais perto'), 'o aviso sumiu antes do teste do silêncio');
teste.moverJogador(0, 10, 0); passo(3);
el('btnDeliver').click(); passo(2);
ok(!String(el('toast').innerHTML).includes('Chegue mais perto'),
  'longe de qualquer casa o ENTREGAR não avisa nada');

// ---------- festa: o botão não entrega nem avisa (regressão) ----------
// (o gancho hospedado chama o campo de 'ativa', não 'celebrando'; a
// festa dura 2,2s na cena — medir DENTRO dela, antes do resumo abrir)
teste.entregarPrimeira(); passo(2);
teste.entregarPrimeira(); passo(2);
let festaAtiva = false;
for (let f = 0; f < 10 && !festaAtiva; f++) { passo(2); festaAtiva = !!(teste.estadoCelebracao() && teste.estadoCelebracao().ativa); }
const cel = teste.estadoCelebracao();
ok(!!cel && cel.ativa, 'a festa começa após a 3ª entrega');
const entFesta = teste.estadoNoite().entregues;
avancarTempo(3000);
el('btnDeliver').click(); passo(2);
ok(teste.estadoNoite().entregues === entFesta,
  `ENTREGAR na festa não soma entrega (entregues=${teste.estadoNoite().entregues})`);
ok(!String(el('toast').innerHTML).includes('Chegue mais perto'), 'ENTREGAR na festa não avisa nada');

// ---------- censo de meshes: 0 meshes novas ----------
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 871, `censo de meshes intacto na Noite 4: ${malhasNoite4} (baseline 870 + 1 anel da Zona Segura, 2026-12-08)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
