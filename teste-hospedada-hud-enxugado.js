// teste-hospedada-hud-enxugado.js — verifica o HUD ENXUGADO (Missão 02,
// Fase B, 2026-12-07) na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// duas fileiras com prioridade — a principal só com o vital da noite
// (tempo, entregas, moedas, mochila) e os botões de foto/pausa sempre ao
// alcance; a contextual só com os chips do momento, quebrando de linha.
// Os contadores de progresso (corrente, anel, segredo) só aparecem depois
// da primeira coleta da noite. O chip do rasante já tinha pílula e cor
// azul #7fb8ff nesta versão — confirmado aqui, não recriado. 0 malhas
// novas. Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html, com
// stubs de DOM/WebGL. Uso: node teste-hospedada-hud-enxugado.js
// (sai com código 0 se passar)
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

// ---------- boot: drena um quadro por vez até o carregamento ficar pronto ----------
// (LIÇÃO 2026-12-07: o boot é async (ceder usa rAF + promessa) e a
// continuação de um await é uma microtask — num laço síncrono ela NUNCA
// roda, porque a pilha nunca esvazia, e o boot trava para sempre. Por
// isso o laço vive numa IIFE async e cada quadro drenado tem um `await`
// que deixa as microtasks rodarem — mesmo padrão do
// teste-hospedada-carregamento.js. Estes 3 harnesses ficaram com o
// padrão antigo quando o boot virou async e falhavam no boot desde então.)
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
// Um frame de teste = 32ms (o passo direto do gancho), como nos outros
// harnesses da hospedada.
const DT = 0.032;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt === undefined ? DT : dt); }
const disp = id => document.getElementById(id).style.display;
const txt = id => String(document.getElementById(id).textContent); // o DOM real converte textContent para string (o jogo escreve SAVE.coins como número); o stub guarda o número — a leitura espelha o DOM

// ---------- estrutura: duas fileiras com prioridade ----------
ok(typeof teste.novaNoite === 'function' && typeof teste.estadoCorrentes === 'function'
  && typeof teste.estadoAneis === 'function' && typeof teste.estadoSegredos === 'function'
  && typeof teste.estadoMalhas === 'function',
  'ganchos novaNoite/estadoCorrentes/estadoAneis/estadoSegredos/estadoMalhas expostos');
const iPrin = html.indexOf('hud-linha hud-principal');
const iCtx = html.indexOf('hud-linha hud-contexto');
const iMini = html.indexOf('id="minimap"');
ok(iPrin > 0 && iCtx > iPrin && iMini > iCtx, 'HUD tem duas fileiras: principal antes da contextual, antes do minimapa');
const principal = html.slice(iPrin, iCtx);
const contexto = html.slice(iCtx, iMini);
// a principal só tem o vital da noite + os botões — nenhum chip contextual.
// (A hospedada nunca teve chip de "noite" nem de "vidas" no topo — a noite
// aparece no botão CONTINUAR do menu e as vidas na barra da Infinita —
// então o vital de lá é entregas, moedas e mochila, que já eram os chips
// do topo; a adaptação é legítima, não uma falta. E desde o ciclo do
// relógio fundido na barra (Missão 02, Fase B, 2026-12-07) o tempo não
// vive mais num chip da principal: ele mora na barra #timerBar, logo
// abaixo da linha principal — o trecho da principal até a contextual
// inclui a barra, por isso os checks dela vivem aqui.)
for (const id of ['hudGoal', 'hudCoins', 'bagChip', 'hud-espaco', 'btnPhoto', 'btnPause'])
  ok(principal.includes(id), `linha principal tem ${id}`);
ok(!principal.includes('timerChip'), 'linha principal NÃO tem mais o chip TEMPO (o relógio é a barra)');
ok(principal.includes('timerBar') && principal.includes('hudTime'),
  'o relógio mora na barra #timerBar logo abaixo da linha principal');
for (const id of ['lightChip', 'specChip', 'windChip', 'bubbleChip', 'currentChip', 'fogChip', 'anelChip', 'hud-segredo', 'moonChip', 'eventChip', 'rasanteChip'])
  ok(!principal.includes(id), `linha principal NÃO tem ${id}`);
// a contextual tem os 11 chips do momento — e nenhum botão nem vital
for (const id of ['lightChip', 'specChip', 'windChip', 'bubbleChip', 'currentChip', 'fogChip', 'anelChip', 'hud-segredo', 'moonChip', 'eventChip', 'rasanteChip'])
  ok(contexto.includes(id), `linha contextual tem ${id}`);
for (const id of ['timerChip', 'hudGoal', 'hudCoins', 'bagChip', 'btnPhoto', 'btnPause'])
  ok(!contexto.includes(id), `linha contextual NÃO tem ${id}`);
// CSS: a contextual quebra de linha, é menor e mais apertada; o espaço
// elástico empurra os botões; o chip entra com fade só de opacidade
ok(/\.hud-contexto\{[^}]*flex-wrap:\s*wrap/.test(html), 'CSS: a linha contextual quebra de linha (flex-wrap: wrap)');
ok(/\.hud-contexto\{[^}]*gap:\s*6px/.test(html), 'CSS: a linha contextual é mais apertada (gap 6px)');
ok(/\.hud-contexto \.chip\{[^}]*font-size:\s*13px/.test(html), 'CSS: os chips contextuais são menores (13px)');
ok(/\.hud-espaco\{[^}]*flex:\s*1/.test(html), 'CSS: o espaço elástico ocupa o resto da linha (flex: 1)');
ok(/\.hud-contexto \.chip\{[^}]*animation:\s*chip-entra/.test(html), 'CSS: o chip contextual entra com animação (chip-entra)');
ok(/@keyframes chip-entra\{from\{opacity:0\}[^}]*to\{opacity:1\}/.test(html), 'CSS: chip-entra é só opacidade (from 0 to 1, sem layout)');
ok(html.includes('@media (prefers-reduced-motion: reduce){.hud-contexto .chip{animation:none;}}'),
  'CSS: quem prefere movimento reduzido não vê a animação');
// o chip do rasante já tinha pílula (.chip) e cor azul nesta versão —
// confirmado no fonte, não recriado (o achado do audit que dizia o
// contrário lia só o span sem olhar a regra CSS)
ok(html.includes('#rasanteChip .v{color:#7fb8ff;}'), 'CSS: o chip do rasante tem a cor azul #7fb8ff');
ok(html.includes('#rasanteChip small{color:#bcd8ff;}'), 'CSS: o rótulo do rasante é azul-claro');
// JS: as três regras novas no fonte — corrente, anel e segredo só com
// a primeira coleta da noite
ok(/currentChip'\)\.style\.display=currNight>0\?'flex':'none'/.test(gameSrc),
  "JS: currentChip só aparece com currNight>0 (refreshHUD)");
ok(/chip\.style\.display=\(algum&&anelNight>0\)\?'flex':'none'/.test(gameSrc),
  "JS: anelChip só aparece com anel ativo e anelNight>0 (refreshAnelChip)");
ok(/chip\.style\.display=\(algum&&segNight>0\)\?'flex':'none'/.test(gameSrc),
  "JS: o chip do segredo só aparece com segredo ativo e segNight>0 (refreshSegredoChip)");
// divergências preservadas (nenhum outro sistema tocado)
ok(/\{id:'juventude',name:'Jovem'/.test(gameSrc), "divergência preservada: id do tipo Jovem é 'juventude'");
ok(/id:'festa',name:'Festa',color:0xb78bff/.test(gameSrc), 'divergência preservada: cor do tipo Festa é #b78bff');
ok(teste.estadoPostes().total === 12, `divergência preservada: 12 postes no bairro (${teste.estadoPostes().total})`);

// ---------- comportamento: noite nova começa com os 3 contadores escondidos ----------
const malhasBase = teste.estadoMalhas().total;
teste.novaNoite(1);
passo(3, 1 / 60);
let c0 = teste.estadoCorrentes();
let a0 = teste.estadoAneis();
let s0 = teste.estadoSegredos();
ok(!!c0 && c0.pagasNoite === 0 && disp('currentChip') === 'none',
  `corrente escondida no início (pagas=${c0 && c0.pagasNoite}, display=${disp('currentChip')})`);
ok(!!a0 && a0.coletados === 0 && a0.hud === 'none',
  `anel escondido no início (coletados=${a0 && a0.coletados}, hud=${a0 && a0.hud})`);
ok(!!s0 && s0.coletados === 0 && s0.hud === 'none',
  `segredo escondido no início (coletados=${s0 && s0.coletados}, hud=${s0 && s0.hud})`);
// a linha principal está visível durante a noite — a barra de tempo,
// entregas, moedas, mochila e os botões de foto/pausa
for (const id of ['timerBar', 'btnPhoto', 'btnPause'])
  ok(disp(id) !== 'none', `linha principal: ${id} visível durante a noite (display=${disp(id)})`);
ok(txt('hudGoal') === '0/3' && (txt('hudCoins') === '0' || txt('hudCoins') === '2'), `linha principal: entregas 0/3 e moedas 0 no início (goal="${txt('hudGoal')}", coins="${txt('hudCoins')}") — 2 vale se uma estrela dourada colecionável nasceu colada no ponto de partida e foi pega nos 3 primeiros quadros (posição aleatória, +2 moedas legítimas, não é regressão: 1 falha em ~13 rodadas da suíte, 2026-12-08)`);

// ---------- encontrar o primeiro segredo acende o chip 🔍 1/3 ----------
ok(teste.voarAteSegredo(), 'voarAteSegredo leva o jogador até o segredo');
passo(3);
let s1 = teste.estadoSegredos();
ok(!!s1 && s1.coletados === 1 && s1.hud === 'flex',
  `segredo aparece com 1 coletado (coletados=${s1 && s1.coletados}, hud=${s1 && s1.hud})`);
// coletar os 3 apaga o chip de novo (não há mais nenhum no céu)
for (let k = 0; k < 2; k++) { teste.forcarSegredo(2, 0, 0); passo(3); }
let sFim = teste.estadoSegredos();
ok(!!sFim && sFim.coletados === 3 && sFim.ativos === 0 && sFim.hud === 'none',
  `segredo some com os 3 coletados (coletados=${sFim && sFim.coletados}, ativos=${sFim && sFim.ativos}, hud=${sFim && sFim.hud})`);

// ---------- noite nova: os 3 contadores zeram e os chips somem de novo ----------
teste.novaNoite(1);
passo(3, 1 / 60);
let cN = teste.estadoCorrentes();
let aN = teste.estadoAneis();
let sN = teste.estadoSegredos();
ok(!!cN && cN.pagasNoite === 0 && disp('currentChip') === 'none'
  && !!aN && aN.coletados === 0 && aN.hud === 'none'
  && !!sN && sN.coletados === 0 && sN.hud === 'none',
  'noite nova: os 3 contadores escondidos de novo');

// ---------- atravessar o primeiro anel acende o chip 💍 1 ----------
ok(teste.voarAteAnel(), 'voarAteAnel leva o jogador para dentro do anel');
passo(5);
let a1 = teste.estadoAneis();
ok(!!a1 && a1.coletados === 1 && a1.hud === 'flex' && a1.hudTexto === '💍 1',
  `anel aparece com 💍 1 (coletados=${a1 && a1.coletados}, hud=${a1 && a1.hud}, texto="${a1 && a1.hudTexto}")`);

// ---------- cavalgar a primeira corrente acende o chip 🌬️ 1/3 ----------
// (a cavalgada paga com 600ms acumulados; o jogador sobe na coluna e
// pode sair pelo topo antes disso — como no harness da tolerância,
// volta para dentro e completa se precisar)
ok(teste.voarAteCorrente(0), 'voarAteCorrente(0) leva o jogador para dentro da corrente');
passo(30);
if (teste.estadoCorrentes().pagasNoite < 1) { teste.voarAteCorrente(0); passo(15); }
let c1 = teste.estadoCorrentes();
ok(!!c1 && c1.pagasNoite === 1 && disp('currentChip') === 'flex' && txt('currentTxt') === '🌬️ 1/3',
  `corrente aparece com 1/3 (pagas=${c1 && c1.pagasNoite}, display=${disp('currentChip')}, texto="${txt('currentTxt')}")`);

// ---------- 0 malhas novas: o censo não muda com as operações do HUD ----------
const malhasFim = teste.estadoMalhas().total;
ok(malhasFim === malhasBase,
  `censo de meshes intacto nas operações do HUD (total ${malhasBase} -> ${malhasFim}, 0 malhas novas)`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);
})();
