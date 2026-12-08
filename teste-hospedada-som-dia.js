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

// ---------- ☀️ O dia tem som próprio ----------
// (o head acima é o mesmo dos harnesses da hospedada: stubs de DOM/WebGL,
// relógio falso, boot assíncrono; passo(n) anda n passos de 1/60 s)
ok(!!teste && typeof teste.estadoMusica === 'function' && typeof teste.acordeAgora === 'function'
  && typeof teste.definirMusicaNoite === 'function' && typeof teste.definirMusicaDia === 'function'
  && typeof teste.estadoAmbiente === 'function' && typeof teste.corujaAgora === 'function'
  && typeof teste.passaroAgora === 'function' && typeof teste.novaNoite === 'function'
  && typeof teste.iniciarDia === 'function' && typeof teste.encerrarDia === 'function'
  && typeof teste.voltarMenu === 'function' && typeof teste.pausar === 'function'
  && typeof teste.retomar === 'function' && typeof teste.definirSons === 'function'
  && typeof teste.definirMusica === 'function',
  'ganchos estadoMusica/acordeAgora/definirMusicaNoite/definirMusicaDia/estadoAmbiente/corujaAgora/passaroAgora/novaNoite/dia/menu/pausa/sons/musica expostos');
if (typeof teste.definirMusicaDia !== 'function' || typeof teste.passaroAgora !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem o som do dia');
  process.exit(1);
}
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
// --- o código tem o tema da manhã, os pássaros e a ajuda nova ---
ok(html.includes("dia:{nome:'Manhã no Bairro',raiz:261.63,intervalo:3800,volume:.04,brilho:false}"),
  'tabela MUSICA_NOITES no código com o tema do dia e os valores exatos');
ok(html.includes('PASSARO_MIN=8') && html.includes('PASSARO_MAX=25') && html.includes('PASSARO_VOL=.05')
  && html.includes('PASSARO_FREQ_MIN=2400') && html.includes('PASSARO_FREQ_MAX=3400'),
  'constantes do pássaro no código (8–25 s · vol 0,05 · 2400–3400 Hz)');
ok(html.includes('De manhã, os pássaros cantam e a música fica mais clara — e a coruja dorme.'),
  'a ajuda do menu explica os pássaros da manhã na linha do dia');
ok(html.includes('De manhã, a música fica mais clara, no tema da Manhã no Bairro.'),
  'a ajuda do menu explica o tema da manhã na linha da música');
// --- o menu nasce no tema de casa (Noite 1) ---
const m0 = teste.estadoMusica();
confereTema(m0, 1, 'menu (boot)');
// --- censo Noite 4: 881 meshes (o teto é 900; o censo já inclui as 6
// meshes da reserva de essências — 3 grupos escondidos desde o boot) ---
teste.novaNoite(4); passo(5);
const censoN4 = teste.estadoMalhas().total;
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881, < 900)`);
// --- o gancho direto: o tema do dia transpõe o loop para Dó ---
const mDia = teste.definirMusicaDia();
ok(!!mDia && mDia.noite === 'dia' && mDia.nome === 'Manhã no Bairro' && mDia.raiz === 261.63
  && mDia.intervalo === 3800 && mDia.volume === 0.04 && mDia.brilho === false && mDia.infinito === false,
  `definirMusicaDia(): tema da manhã no estado (noite "${mDia && mDia.noite}", raiz ${mDia && mDia.raiz} Hz, intervalo ${mDia && mDia.intervalo}ms, volume ${mDia && mDia.volume}, brilho ${mDia && mDia.brilho})`);
const espDia = transpor(PROGRESSAO[0], 261.63, false);
teste.acordeAgora();
const mDia2 = teste.estadoMusica();
ok(arrEq(mDia2.acordeAtual, espDia) && mDia2.acordeAtual.length === 3,
  `dia: o 1º acorde transpõe para Dó ([${mDia2.acordeAtual}] = [${espDia}], sem brilho)`);
ok(arrEq(mDia2.notasTensao, tensaoEsperada(261.63)),
  `dia: o pulso transpõe junto ([${mDia2.notasTensao}] = [${tensaoEsperada(261.63)}])`);
// --- entrar no dia pelo caminho do jogador: Noite 1 → 3 entregas → resumo → VER O DIA ---
teste.novaNoite(1); passo(5);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
const totalEnt = teste.estadoNoite().entregas;
for (let k = 0; k < totalEnt; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
entrarNoDia();
const malhasDia = teste.estadoMalhas().total;
const mDiaJogo = teste.estadoMusica();
ok(mDiaJogo.noite === 'dia' && mDiaJogo.nome === 'Manhã no Bairro' && mDiaJogo.raiz === 261.63,
  `ao entrar no dia, o tema vira o da manhã (noite "${mDiaJogo.noite}", "${mDiaJogo.nome}", raiz ${mDiaJogo.raiz} Hz)`);
const aDia0 = teste.estadoAmbiente();
ok(!!aDia0 && !aDia0.ativo && aDia0.grilos === 0 && aDia0.passaros === 0,
  `no dia, os grilos calam na hora (grilos=${aDia0 && aDia0.grilos}, passaros=${aDia0 && aDia0.passaros})`);
ok(!!aDia0 && aDia0.proximaPassaro > 0 && aDia0.proximaPassaro <= 8,
  `o 1º pássaro chega logo (próximo ${aDia0 && aDia0.proximaPassaro.toFixed(1)}s, esperado <= 8s)`);
// --- o relógio do pássaro anda com o voo: o 1º trinado chega sozinho em ~6 s ---
const corujasDia0 = teste.estadoAmbiente().corujas;
let trinados = 0;
for (let i = 0; i < 60 && trinados === 0; i++) { passo(10); trinados = teste.estadoAmbiente().passaros; }
ok(trinados === 1, `o 1º pássaro canta sozinho no dia (passaros=${trinados})`);
ok(teste.estadoAmbiente().corujas === corujasDia0 && teste.estadoAmbiente().grilos === 0,
  `e a coruja não pia de dia (corujas ${corujasDia0}, grilos ${teste.estadoAmbiente().grilos})`);
// --- forçar um trinado conta 1 e sorteia o próximo dentro da faixa ---
const passaros0 = teste.estadoAmbiente().passaros;
ok(teste.passaroAgora() === true && teste.estadoAmbiente().passaros === passaros0 + 1,
  `passaroAgora() trina uma vez (passaros ${passaros0} -> ${passaros0 + 1})`);
const passaroForcado = teste.estadoAmbiente().proximaPassaro;
ok(passaroForcado >= 8 && passaroForcado <= 25,
  `próximo trinado sorteado em ${passaroForcado && passaroForcado.toFixed(1)}s (faixa 8–25s)`);
// --- a pausa congela a manhã: os grilos continuam calados e o relógio do pássaro para ---
teste.pausar();
const aPausaDia = teste.estadoAmbiente();
ok(!!aPausaDia && !aPausaDia.ativo && aPausaDia.grilos === 0,
  `na pausa do dia os grilos continuam calados (grilos=${aPausaDia && aPausaDia.grilos})`);
const passaroPausa0 = teste.estadoAmbiente().proximaPassaro;
const passarosPausa0 = teste.estadoAmbiente().passaros;
passo(30);
ok(teste.estadoAmbiente().proximaPassaro === passaroPausa0 && teste.estadoAmbiente().passaros === passarosPausa0,
  `nenhum trinado na pausa do dia (próximo ${passaroPausa0 && passaroPausa0.toFixed(1)}s, passaros ${passarosPausa0})`);
teste.retomar(); passo(3);
const passaroVolta0 = teste.estadoAmbiente().proximaPassaro;
passo(60);
const passaroVolta1 = teste.estadoAmbiente().proximaPassaro;
ok(passaroVolta1 < passaroVolta0 && (passaroVolta0 - passaroVolta1) > 0.5 && (passaroVolta0 - passaroVolta1) < 1.5,
  `ao retomar o dia, o relógio do pássaro anda de novo (${passaroVolta0 && passaroVolta0.toFixed(1)}s -> ${passaroVolta1 && passaroVolta1.toFixed(1)}s em ~1s)`);
// --- sons desligados no dia: o trinado não conta e o relógio congela ---
ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons no dia');
passo(10);
const aOffDia = teste.estadoAmbiente();
ok(!!aOffDia && !aOffDia.ativo && aOffDia.grilos === 0 && !aOffDia.sonsLigados,
  `com sons off no dia, nada canta (grilos=${aOffDia && aOffDia.grilos})`);
const passarosOff0 = teste.estadoAmbiente().passaros;
const passaroOff0 = teste.estadoAmbiente().proximaPassaro;
ok(teste.passaroAgora() === false && teste.estadoAmbiente().passaros === passarosOff0,
  `com sons off, o trinado forçado não conta (passaros ${passarosOff0})`);
passo(30);
ok(teste.estadoAmbiente().proximaPassaro === passaroOff0,
  `com sons off, o relógio do pássaro congela (próximo ${passaroOff0 && passaroOff0.toFixed(1)}s)`);
ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo no dia');
const passarosOn0 = teste.estadoAmbiente().passaros;
ok(teste.passaroAgora() === true && teste.estadoAmbiente().passaros === passarosOn0 + 1,
  `ao ligar os sons, o trinado volta a contar (passaros ${passarosOn0} -> ${passarosOn0 + 1})`);
// --- sem música no dia, nem o acorde conta — mas o tema continua sendo o da manhã ---
ok(teste.definirMusica(false) === false, 'definirMusica(false) desliga a música no dia');
const acordesOffDia0 = teste.estadoMusica().acordes;
ok(teste.acordeAgora() === acordesOffDia0,
  `sem música no dia, sem acorde (acordes ${acordesOffDia0} -> ${teste.estadoMusica().acordes})`);
ok(teste.definirMusicaDia().noite === 'dia',
  'o tema do dia troca mesmo com a música off (só o estado muda)');
ok(teste.definirMusica(true) === true, 'definirMusica(true) liga a música de novo no dia');
ok(teste.acordeAgora() === acordesOffDia0 + 1,
  `a música volta no tema do dia (acordes ${acordesOffDia0} -> ${teste.estadoMusica().acordes})`);
// --- regressão: o som do dia não cria mesh nenhuma (o censo não muda
// dentro do dia — trocar de noite muda o censo por outro motivo: a
// piscina de Comedores cresce 14 malhas por Comedor novo a partir da
// Noite 2, comportamento que já existia antes do som do dia) ---
const malhasDiaFim = teste.estadoMalhas().total;
ok(malhasDiaFim === malhasDia,
  `censo de meshes intacto dentro do dia (total ${malhasDia} -> ${malhasDiaFim}, 0 malhas novas)`);
// --- sair do dia: COMEÇAR A NOITE começa a Noite 2 — tema de chuva, grilos de volta, coruja de volta ---
ok(teste.estadoMusica().noite === 'dia', 'o dia continua com o tema da manhã antes de sair');
elementos['btnDiaNoite'].click();
// o pôr-do-sol leva 3,5s: espera-se ele terminar (não é mais um corte)
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
const mN2 = teste.estadoMusica();
ok(mN2.noite === 2 && mN2.raiz === 196 && mN2.intervalo === 4600,
  `COMEÇAR A NOITE volta ao tema da Noite 2 (noite ${mN2.noite}, raiz ${mN2.raiz}, intervalo ${mN2.intervalo}ms)`);
const aN2 = teste.estadoAmbiente();
ok(!!aN2 && aN2.grilos === 0.006,
  `na Noite 2, os grilos voltam mais baixos na chuva (grilos=${aN2 && aN2.grilos}, esperado 0.006)`);
const corujasN2 = teste.estadoAmbiente().corujas;
ok(teste.corujaAgora(false) === true && teste.estadoAmbiente().corujas === corujasN2 + 1,
  `na Noite 2, a coruja volta a piar (corujas ${corujasN2} -> ${corujasN2 + 1})`);
// --- voltar ao menu volta ao tema de casa — o tema do dia não vaza para o menu ---
teste.voltarMenu(); passo(2);
const mMenuDia = teste.estadoMusica();
ok(mMenuDia.noite === 1 && mMenuDia.raiz === 220 && mMenuDia.nome === 'Primeira Noite',
  `menu: tema de casa (noite ${mMenuDia.noite}, raiz ${mMenuDia.raiz}, "${mMenuDia.nome}")`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
