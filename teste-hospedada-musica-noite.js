// teste-hospedada-musica-noite.js — verifica a 🎵 MÚSICA POR NOITE na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d): cada noite tem
// seu tema — a mesma progressão de 4 acordes (Lá menor, em 220 Hz),
// transposta para a raiz da noite, com andamento e volume próprios, e
// um sino agudo (a nota mais alta do acorde ×2, sine, 0,015) por cima
// só na lua cheia. O pulso grave da tensão (Lá 55 Hz / Mi 82,41 Hz na
// Noite 1) transpõe junto pela mesma razão raiz/220. A troca acontece
// no início de cada noite (startNight cobre a noite normal e as ondas
// da Infinita) e na volta ao menu o tema volta para a Noite 1 (o tema
// de casa); a noite recomeça do 1º acorde do tema novo. Com a música
// desligada, não há acorde nem contagem. A contagem e as notas são JS
// puro (contam sem AudioContext). 0 malhas novas, 0 luzes novas,
// nenhum arquivo de som. Carrega o Three.js que o próprio artifact
// embarca (assets/three.min.js) + o script do jogo extraído do
// index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-musica-noite.js (sai com código 0 se passar)
// Ganchos (mesmos nomes e formato da versão de arquivos): estadoMusica()
// devolvendo { noite, infinito, nome, raiz, intervalo, volume, brilho,
// acordes, acordeAtual, notasTensao }; acordeAgora() tocando um acorde
// e devolvendo quantos já tocaram; definirMusicaNoite(n, inf) trocando
// o tema direto (n fora de 1–4 trava em 1 ou 4) e devolvendo o estado.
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
function arrEq(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
// a progressão canônica (Lá menor em 220 Hz) e a transposição esperada
const PROGRESSAO = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 196, 246.9]];
function transpor(acorde, raiz, brilho) {
  const r = raiz / 220;
  const f = acorde.map(x => +(x * r).toFixed(2));
  if (brilho) f.push(+(acorde[2] * r * 2).toFixed(2));
  return f;
}
function tensaoEsperada(raiz) { const r = raiz / 220; return [+(55 * r).toFixed(2), +(82.41 * r).toFixed(2)]; }
const TEMAS = {
  1: { nome: 'Primeira Noite', raiz: 220, intervalo: 4000, volume: 0.045, brilho: false },
  2: { nome: 'Noite de Chuva', raiz: 196, intervalo: 4600, volume: 0.038, brilho: false },
  3: { nome: 'Noite de Vento', raiz: 246.94, intervalo: 3600, volume: 0.045, brilho: false },
  4: { nome: 'Noite de Lua Cheia', raiz: 220, intervalo: 3400, volume: 0.05, brilho: true },
  infinito: { nome: 'Noite Infinita', raiz: 174.61, intervalo: 3200, volume: 0.05, brilho: false },
};
function confereTema(estado, chave, rotulo) {
  const t = TEMAS[chave];
  ok(!!estado && estado.noite === chave && estado.nome === t.nome && estado.raiz === t.raiz
    && estado.intervalo === t.intervalo && estado.volume === t.volume && estado.brilho === t.brilho
    && estado.infinito === (chave === 'infinito'),
    `${rotulo}: tema "${t.nome}" (raiz ${t.raiz} Hz · ${t.intervalo} ms · vol ${t.volume} · brilho ${t.brilho})`);
  ok(!!estado && arrEq(estado.notasTensao, tensaoEsperada(t.raiz)),
    `${rotulo}: pulso da tensão transposto = [${estado && estado.notasTensao}] (esperado [${tensaoEsperada(t.raiz)}])`);
}

// ---------- 🎵 Música por noite ----------
ok(!!teste && typeof teste.estadoMusica === 'function' && typeof teste.acordeAgora === 'function'
  && typeof teste.definirMusicaNoite === 'function',
  'ganchos estadoMusica/acordeAgora/definirMusicaNoite expostos');
if (typeof teste.estadoMusica !== 'function' || typeof teste.acordeAgora !== 'function'
  || typeof teste.definirMusicaNoite !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem a Música por noite');
  process.exit(1);
}
ok(html.includes("1:{nome:'Primeira Noite',raiz:220,intervalo:4000,volume:.045,brilho:false}")
  && html.includes("2:{nome:'Noite de Chuva',raiz:196,intervalo:4600,volume:.038,brilho:false}")
  && html.includes("3:{nome:'Noite de Vento',raiz:246.94,intervalo:3600,volume:.045,brilho:false}")
  && html.includes("4:{nome:'Noite de Lua Cheia',raiz:220,intervalo:3400,volume:.05,brilho:true}")
  && html.includes("infinito:{nome:'Noite Infinita',raiz:174.61,intervalo:3200,volume:.05,brilho:false}"),
  'tabela MUSICA_NOITES no código com os 5 temas e os valores exatos');
ok(html.includes('🎵 Cada noite tem sua música: a Noite 1 é calma, a de chuva é mais lenta e grave, a de lua cheia brilha mais alto — e a Noite Infinita empurra sem parar! A abertura da noite apresenta o tema dela.'),
  'a ajuda do menu explica a música de cada noite');
ok(html.includes('— a música desta noite!'), 'a abertura da noite apresenta o tema (frase no código)');

// --- o menu nasce no tema de casa (Noite 1), pulso exato [55, 82.41] ---
const m0 = teste.estadoMusica();
confereTema(m0, 1, 'menu (boot)');
ok(!!m0 && arrEq(m0.notasTensao, [55, 82.41]),
  `na Noite 1 o pulso é EXATAMENTE Lá/Mi [55, 82.41] (veio [${m0 && m0.notasTensao}])`);
const malhasBase = teste.estadoMalhas().total;

// --- a progressão anda os 4 acordes e volta ao 1º (Noite 1, sem transpor) ---
const cont0 = m0.acordes;
ok(teste.acordeAgora() === cont0 + 1, 'acordeAgora devolve quantos acordes já tocaram (+1)');
ok(arrEq(teste.estadoMusica().acordeAtual, [220, 261.6, 329.6]),
  `1º acorde da Noite 1 = [220, 261.6, 329.6] (veio [${teste.estadoMusica().acordeAtual}])`);
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, PROGRESSAO[1]), '2º acorde da progressão [174.6, 220, 261.6]');
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, PROGRESSAO[2]), '3º acorde da progressão [196, 246.9, 293.7]');
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, PROGRESSAO[3]), '4º acorde da progressão [164.8, 196, 246.9]');
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, PROGRESSAO[0]), 'depois do 4º, o loop volta ao 1º acorde');

// --- tabela completa pelo gancho direto ---
[1, 2, 3, 4].forEach(n => confereTema(teste.definirMusicaNoite(n, false), n, `definirMusicaNoite(${n})`));
confereTema(teste.definirMusicaNoite(0, true), 'infinito', 'definirMusicaNoite(0, true)');

// --- travas do gancho direto ---
ok(teste.definirMusicaNoite(0, false).noite === 1, 'definirMusicaNoite(0) trava na Noite 1');
ok(teste.definirMusicaNoite(-3, false).noite === 1, 'definirMusicaNoite(-3) trava na Noite 1');
ok(teste.definirMusicaNoite(9, false).noite === 4, 'definirMusicaNoite(9) trava na Noite 4');
const travInf = teste.definirMusicaNoite(2, true);
ok(travInf.noite === 'infinito' && travInf.infinito === true, 'definirMusicaNoite(2, true) vai para a Infinita');

// --- trocar de tema recomeça a progressão do 1º acorde ---
teste.definirMusicaNoite(2, false);
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, transpor(PROGRESSAO[0], 196, false)),
  `Noite 2: o 1º acorde transpõe para Sol ([${teste.estadoMusica().acordeAtual}] = [196, 233.07, 293.65])`);
teste.acordeAgora(); // anda para o 2º acorde da Noite 2
teste.definirMusicaNoite(3, false);
teste.acordeAgora();
ok(arrEq(teste.estadoMusica().acordeAtual, transpor(PROGRESSAO[0], 246.94, false)),
  `troca para a Noite 3 recomeça do 1º acorde transposto ([${teste.estadoMusica().acordeAtual}]), não do 2º`);

// --- lua cheia: o sino é a 4ª nota (a mais alta ×2), 659,2 Hz na Noite 4 ---
teste.definirMusicaNoite(4, false);
teste.acordeAgora();
const acLua = teste.estadoMusica().acordeAtual;
ok(Array.isArray(acLua) && acLua.length === 4 && acLua[3] === 659.2,
  `lua cheia: acorde com sino de 4ª nota = 659.2 Hz ([${acLua}])`);
ok(arrEq(acLua.slice(0, 3), PROGRESSAO[0]), 'lua cheia: as 3 notas do acorde continuam as da progressão');
teste.definirMusicaNoite(1, false);
teste.acordeAgora();
ok(teste.estadoMusica().acordeAtual.length === 3, 'fora da lua cheia, o acorde volta a ter 3 notas (sem sino)');

// --- tema por noite de verdade: novaNoite troca o tema sozinho ---
teste.novaNoite(1);
ok(document.getElementById('toast').innerHTML.includes('🎵 Primeira Noite — a música desta noite!'),
  'abertura da Noite 1 anuncia "🎵 Primeira Noite — a música desta noite!"');
passo(3);
confereTema(teste.estadoMusica(), 1, 'novaNoite(1)');
teste.novaNoite(2);
/* o toast é lido na hora: passos depois, o aviso do Pirilampo pode
   trocar a mensagem (um Comedor perto já na largada) */
ok(document.getElementById('toast').innerHTML.includes('🎵 Noite de Chuva — a música desta noite!'),
  'abertura da Noite 2 anuncia "🎵 Noite de Chuva — a música desta noite!"');
passo(3);
confereTema(teste.estadoMusica(), 2, 'novaNoite(2)');
teste.novaNoite(3); passo(3);
confereTema(teste.estadoMusica(), 3, 'novaNoite(3)');
teste.novaNoite(4); passo(3);
confereTema(teste.estadoMusica(), 4, 'novaNoite(4)');

// --- Noite Infinita: a corrida e cada onda ficam no tema infinito ---
teste.iniciarInfinito(); passo(3);
confereTema(teste.estadoMusica(), 'infinito', 'iniciarInfinito()');
teste.irParaOndaInfinita(2); passo(3);
confereTema(teste.estadoMusica(), 'infinito', 'onda 2 da Infinita');

// --- volta ao menu: o tema volta para a Noite 1 (o tema de casa) ---
teste.voltarMenu(); passo(2);
const mMenu = teste.estadoMusica();
ok(mMenu.noite === 1 && mMenu.infinito === false && mMenu.nome === 'Primeira Noite',
  `voltar ao menu restaura o tema de casa (noite=${mMenu.noite}, nome="${mMenu.nome}")`);

// --- música desligada: sem acorde, sem contagem, sem pulso ---
teste.definirMusica(false);
const contOff = teste.estadoMusica().acordes;
ok(teste.acordeAgora() === contOff, 'com a música desligada, acordeAgora não conta acorde');
ok(teste.estadoMusica().acordes === contOff, 'com a música desligada, o contador fica parado');
ok(teste.estadoTensao().musica === false, 'com a música desligada, a camada de tensão obedece (musica=false)');
teste.definirMusica(true);
ok(teste.acordeAgora() === contOff + 1, 'música ligada de novo: o acorde volta a contar');
ok(teste.estadoTensao().musica === true, 'música ligada de novo: a tensão volta a obedecer à música');

// --- a música reativa continua intacta (níveis e ritmo de sempre) ---
const tens = teste.estadoTensao();
ok(!!tens && tens.niveis[1].intervalo === 1.1 && tens.niveis[1].vol === 0.05
  && tens.niveis[2].intervalo === 0.55 && tens.niveis[2].vol === 0.09,
  'regressão: os níveis da tensão (1,1s/0,05 · 0,55s/0,09) não mudaram');

// --- 0 malhas novas: o censo não muda com as operações de música ---
// (o censo é medido em volta SÓ das operações do tema — trocar de
// noite muda o censo por outro motivo: a piscina de Comedores cresce
// 14 malhas por Comedor novo a partir da Noite 2, comportamento que já
// existia antes da música por noite)
const malhasAntesMusica = teste.estadoMalhas().total;
[1, 2, 3, 4].forEach(n => { teste.definirMusicaNoite(n, false); teste.acordeAgora(); });
teste.definirMusicaNoite(0, true); teste.acordeAgora();
teste.definirMusica(false); teste.definirMusica(true);
teste.definirMusicaNoite(1, false);
const malhasFim = teste.estadoMalhas().total;
ok(malhasFim === malhasAntesMusica,
  `censo de meshes intacto nas operações de música (total ${malhasAntesMusica} -> ${malhasFim}, 0 malhas novas)`);


console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
