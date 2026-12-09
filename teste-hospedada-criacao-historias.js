// teste-hospedada-criacao-historias.js — verifica as RECEITAS POR
// HISTÓRIA ESPECÍFICA da ✨ CRIAÇÃO DE SONHOS na versão HOSPEDADA
// (artifact entregador-de-sonhos-3d), Fase 3 fatia 4: o livro cresce
// de 13 para 17 receitas — as 4 da fatia 3 (Morada nas Estrelas,
// Peixe Dourado da Lua, Caderno de Sonhos, Pipa até o Céu) mais as 4
// da fatia 4 (Passarinho Dourado/Lúcia, Carta na Garrafa/Tonho,
// Pedal até a Lua/Beto, Jardim na Xícara/Cida) — cada uma destravada
// só pela história completa (3 capítulos) DAQUELE morador
// (desbloqueioTipo 'historia' + desbloqueioMorador).
// Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL.
// Uso: node teste-hospedada-criacao-historias.js (sai com código 0 se passar)
// ATENÇÃO: a hospedada usa id 'juventude' (nome 'Jovem'), diferente dos
// arquivos ('jovem') — as receitas Caderno, Pipa e Pedal usam
// 'juventude' nos elementos aqui. O gatilho de perseguição é 16u e a
// Festa é #b78bff.
// ATUALIZADO 2026-12-08 (fatia 4) — a edição hospedada foi verificada
// pelo builder (node --check literal, 17 receitas, desbloqueios e
// Oficina); este harness atualizado AINDA NÃO foi rodado contra a
// hospedada neste ciclo — rodar na próxima verificação.
// Censo pré-edição (teste-hospedada-malhas.js): N1 total 839, N4 total
// 881 (< 900) — a melhoria é só DOM/CSS/JS, sem malhas novas.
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
    id, style: {}, textContent: '', className: '', children: [],
    clientWidth: 800, clientHeight: 600, disabled: false, value: '',
    classList: classListStub(),
    parentNode: null,
    // innerHTML com setter: no navegador, atribuir '' apaga os filhos
    // — sem isso os cartões da Oficina se acumulavam entre renders e
    // o texto antigo nunca sumia (a tranca do Acampamento aparecia
    // mesmo depois de desbloqueada). O get/set vive fora do literal
    // (defineProperty) para não conflitar com a forma do objeto.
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
  let _html = '';
  Object.defineProperty(el, 'innerHTML', {
    get: () => _html,
    set: v => { _html = String(v); if (v === '') el.children = []; },
  });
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
let total = 0;
function ok(cond, descricao) { total++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
const camadaFloat = () => global.document.getElementById('floatLayer');
function limparSorteios() { teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais(); }
function mirarCasa(alvo) { if (alvo) { teste.teleportar(alvo.x, 8, alvo.z - 15); passo(30); } }
function casaDoTipo(tipo) { return teste.estadoColisao().casas.find(c => c.ativo && c.sonho === tipo) || null; }
// A Oficina monta as linhas por innerHTML, mas os botões (CRIAR, a
// tranca, PRONTO ✓) são elementos com textContent — e o stub não
// serializa filhos dentro do innerHTML: o texto da seção é a soma de
// innerHTML + textContent de todos os nós, recursivamente
function textoOfiCri() {
  const el = elementos['ofiCriList'];
  if (!el) return '';
  let s = '';
  (function walk(n) {
    if (n.innerHTML) s += String(n.innerHTML) + ' ';
    if (n.children && n.children.length) n.children.forEach(walk);
    else if (n.textContent) s += String(n.textContent) + ' ';
  })(el);
  return s;
}
// nome → id na hospedada (o tipo Jovem tem id 'juventude' aqui)
const NOME_PARA_ID = { Voar: 'voar', Mar: 'mar', Praia: 'praia', Jovem: 'juventude', Festa: 'festa', Tesouro: 'tesouro', Aventura: 'aventura' };
// As bolinhas da mochila se leem no ÚLTIMO desenho: o refreshHUD
// redesenha a mochila quando a bagKey muda, mas o stub não limpa os
// filhos no innerHTML='' — os desenhos acumulam (cada um com bagCap()
// bolinhas). A mochila atual é o último grupo de 3 (cap inicial).
function dotsAtuais() {
  const el = elementos['bagDots'];
  if (!el || el.children.length < 3) return [];
  return el.children.slice(-3);
}
function idsNaMochila() {
  return dotsAtuais().map(d => {
    const t = String(d.title || '');
    if (t.indexOf('Férias Encantadas') >= 0) return 'ferias';
    if (t.indexOf('Expedição nas Nuvens') >= 0) return 'expedicao';
    if (t.indexOf('Baile da Juventude') >= 0) return 'baile';
    if (t.indexOf('Caça ao Tesouro') >= 0) return 'caca';
    if (t.indexOf('Mergulho nas Estrelas') >= 0) return 'mergulho';
    if (t.indexOf('Acampamento sob as Estrelas') >= 0) return 'acampamento';
    if (t.indexOf('Teatro dos Sonhos') >= 0) return 'teatro';
    if (t.indexOf('Jardim das Borboletas') >= 0) return 'jardim';
    const nome = t.replace(/^[★🔗💗 ]+/, '').trim();
    return NOME_PARA_ID[nome] || ('?' + t);
  }).filter(id => id && id !== '?');
}
function tipoEspecial() {
  const casas = (teste.estadoOrbes().casas || []);
  const esp = casas.find(c => c.especial);
  return esp ? esp.tipo : null;
}
// ganho da hospedada (completeDelivery): base 10 + 5 na 1ª metade +
// combo min(6, entregasFeitas*2); lua cheia ×1,5; Oficina Nv.1 ×1 /
// Nv.2 ×1,25 / Nv.3 ×1,5 (×2 se lapidado); criado multiplica tudo;
// nevoeiro +3. entregasFeitas = entregas já feitas nesta noite.
function ganhoEsperado(tipo, entregasFeitas, multCriado) {
  const noite = teste.estadoNoite();
  const of = teste.estadoOficina();
  const ev = teste.estadoEvento();
  const nv = (of.niveis && of.niveis[tipo]) || 1;
  const multNv = { 1: 1, 2: 1.25, 3: 1.5 }[nv] || 1;
  const multLap = of.lapidado === tipo ? 2 : 1;
  let base = 10 + 5 + Math.min(6, entregasFeitas * 2);
  if (noite.luaCheia) base = Math.round(base * 1.5);
  base = Math.round(base * multNv * multLap * (multCriado || 1));
  const nevoeiro = (ev.ativo && ev.tipo === 'nevoeiro') ? 3 : 0;
  return base + nevoeiro;
}

ok(!!teste && typeof teste.estadoCriacao === 'function' && typeof teste.criarSonho === 'function'
  && typeof teste.definirElementos === 'function' && typeof teste.definirPronto === 'function'
  && typeof teste.sonsCriacao === 'function' && typeof teste.estadoHistorias === 'function'
  && typeof teste.revelarHistoria === 'function' && typeof teste.zerarHistorias === 'function'
  && typeof teste.entregarPrimeira === 'function' && typeof teste.forcarPedidoEspecial === 'function',
  'ganchos expostos (estadoCriacao, criarSonho, definirElementos, definirPronto, sonsCriacao, estadoHistorias, revelarHistoria, zerarHistorias, entregarPrimeira, forcarPedidoEspecial)');

// ---------- fonte: as 8 receitas por história, com o morador certo ----------
// A hospedada usa 'juventude' no lugar de 'jovem' nos elementos do
// Caderno, da Pipa e do Pedal (o id do tipo Jovem aqui é 'juventude');
// os textos desc mantêm "Jovem + Tesouro" / "Voar + Jovem" /
// "Aventura + Jovem" como especificado.
ok(/\{id:'morada',nome:'Morada nas Estrelas',emoji:'🔭',elementos:\['voar','tesouro'\],mult:2,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:6,[\s\S]{0,200}desc:'Voar \+ Tesouro: a casa que Luna sonha numa estrela/.test(gameSrc),
  'fonte: Morada nas Estrelas = Voar+Tesouro, ×2, história da Luna (morador 6)');
ok(/\{id:'peixe',nome:'Peixe Dourado da Lua',emoji:'🐟',elementos:\['mar','tesouro'\],mult:2,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:5,[\s\S]{0,200}desc:'Mar \+ Tesouro: o peixe dourado que mora dentro da lua/.test(gameSrc),
  'fonte: Peixe Dourado da Lua = Mar+Tesouro, ×2, história do Seu Zé (morador 5)');
ok(/\{id:'caderno',nome:'Caderno de Sonhos',emoji:'📓',elementos:\['juventude','tesouro'\],mult:1\.75,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:2,[\s\S]{0,200}desc:'Jovem \+ Tesouro: 60 anos de sonhos anotados num caderno/.test(gameSrc),
  'fonte: Caderno de Sonhos = Juventude+Tesouro, ×1,75, história da Vovó Nina (morador 2)');
ok(/\{id:'pipa',nome:'Pipa até o Céu',emoji:'🪁',elementos:\['voar','juventude'\],mult:1\.75,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:7,[\s\S]{0,200}desc:'Voar \+ Jovem: a pipa que já tocou uma nuvem/.test(gameSrc),
  'fonte: Pipa até o Céu = Voar+Juventude, ×1,75, história do Theo (morador 7)');
// ✨ Fase 3, fatia 4 — as 4 receitas dos moradores restantes
ok(/\{id:'passarinho',nome:'Passarinho Dourado',emoji:'🐦',elementos:\['voar','praia'\],mult:1\.75,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:0,[\s\S]{0,200}desc:'Voar \+ Praia: o passarinho dourado que Lúcia alimenta/.test(gameSrc),
  'fonte: Passarinho Dourado = Voar+Praia, ×1,75, história da Lúcia (morador 0)');
ok(/\{id:'carta',nome:'Carta na Garrafa',emoji:'💌',elementos:\['mar','aventura'\],mult:2,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:1,[\s\S]{0,200}desc:'Mar \+ Aventura: a carta de amor que nunca chegou/.test(gameSrc),
  'fonte: Carta na Garrafa = Mar+Aventura, ×2, história do Tonho (morador 1)');
ok(/\{id:'pedal',nome:'Pedal até a Lua',emoji:'🚲',elementos:\['aventura','juventude'\],mult:2,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:3,[\s\S]{0,200}desc:'Aventura \+ Jovem: a bicicleta do Beto pedalando/.test(gameSrc),
  'fonte: Pedal até a Lua = Aventura+Juventude, ×2, história do Beto (morador 3)');
ok(/\{id:'xicara',nome:'Jardim na Xícara',emoji:'🌷',elementos:\['mar','festa'\],mult:1\.75,desbloqueio:3,desbloqueioTipo:'historia',desbloqueioMorador:4,[\s\S]{0,200}desc:'Mar \+ Festa: o jardim que cabe numa xícara/.test(gameSrc),
  'fonte: Jardim na Xícara = Mar+Festa, ×1,75, história da Cida (morador 4)');
ok(/if\(tipo==='historia'\)\{[\s\S]{0,200}porMorador\[rec\.desbloqueioMorador\][\s\S]{0,60}\.completo/.test(gameSrc),
  "fonte: o desbloqueio 'historia' lê o completo daquele morador (porMorador[desbloqueioMorador])");
ok(/COMPLETE A HISTÓRIA DE '\+\(mor\?mor\.curto:''\)\+' PARA DESBLOQUEAR'/.test(gameSrc),
  'fonte: a tranca diz o curto do morador (COMPLETE A HISTÓRIA DE {CURTO} PARA DESBLOQUEAR)');
ok(html.includes('8 receitas nascem da história de um morador')
  && html.includes('complete a história dele e crie o sonho dele!'),
  'a ajuda da criação conta as 8 receitas por história');
ok(html.includes('a história de cada morador destrava uma receita nova na Oficina!'),
  'a ajuda das histórias conta que as 8 destravam receita');

// ---------- estado: 17 receitas, 17 pares distintos ----------
const est0 = teste.estadoCriacao();
ok(!!est0 && est0.receitas.length === 17,
  `estado inicial: ${est0 && est0.receitas.length} receitas (esperado 17)`);
{
  const pares = est0.receitas.map(r => r.elementos.slice().sort().join('+'));
  ok(new Set(pares).size === 17, `as 17 receitas usam 17 pares distintos (${pares.join(', ')})`);
  const porId = id => est0.receitas.find(r => r.id === id);
  ok(porId('morada').desbloqueioTipo === 'historia' && porId('morada').requisito === 'COMPLETE A HISTÓRIA DE LUNA PARA DESBLOQUEAR' && porId('morada').desbloqueioMorador === 6,
    `requisito da Morada: "${porId('morada').requisito}" (morador 6)`);
  ok(porId('peixe').desbloqueioTipo === 'historia' && porId('peixe').requisito === 'COMPLETE A HISTÓRIA DE ZÉ PARA DESBLOQUEAR' && porId('peixe').desbloqueioMorador === 5,
    `requisito do Peixe: "${porId('peixe').requisito}" (morador 5)`);
  ok(porId('caderno').desbloqueioTipo === 'historia' && porId('caderno').requisito === 'COMPLETE A HISTÓRIA DE NINA PARA DESBLOQUEAR' && porId('caderno').desbloqueioMorador === 2,
    `requisito do Caderno: "${porId('caderno').requisito}" (morador 2)`);
  ok(porId('pipa').desbloqueioTipo === 'historia' && porId('pipa').requisito === 'COMPLETE A HISTÓRIA DE THEO PARA DESBLOQUEAR' && porId('pipa').desbloqueioMorador === 7,
    `requisito da Pipa: "${porId('pipa').requisito}" (morador 7)`);
  ok(porId('passarinho').desbloqueioTipo === 'historia' && porId('passarinho').requisito === 'COMPLETE A HISTÓRIA DE LÚCIA PARA DESBLOQUEAR' && porId('passarinho').desbloqueioMorador === 0,
    `requisito do Passarinho: "${porId('passarinho').requisito}" (morador 0)`);
  ok(porId('carta').desbloqueioTipo === 'historia' && porId('carta').requisito === 'COMPLETE A HISTÓRIA DE TONHO PARA DESBLOQUEAR' && porId('carta').desbloqueioMorador === 1,
    `requisito da Carta: "${porId('carta').requisito}" (morador 1)`);
  ok(porId('pedal').desbloqueioTipo === 'historia' && porId('pedal').requisito === 'COMPLETE A HISTÓRIA DE BETO PARA DESBLOQUEAR' && porId('pedal').desbloqueioMorador === 3,
    `requisito do Pedal: "${porId('pedal').requisito}" (morador 3)`);
  ok(porId('xicara').desbloqueioTipo === 'historia' && porId('xicara').requisito === 'COMPLETE A HISTÓRIA DE CIDA PARA DESBLOQUEAR' && porId('xicara').desbloqueioMorador === 4,
    `requisito da Xícara: "${porId('xicara').requisito}" (morador 4)`);
  ok(porId('morada').desbloqueada === false && porId('peixe').desbloqueada === false
    && porId('caderno').desbloqueada === false && porId('pipa').desbloqueada === false
    && porId('passarinho').desbloqueada === false && porId('carta').desbloqueada === false
    && porId('pedal').desbloqueada === false && porId('xicara').desbloqueada === false,
    'estado inicial: as 8 receitas por história trancadas');
  ok(porId('aurora').desbloqueioTipo === 'nivel' && porId('acampamento').desbloqueioTipo === 'historias'
    && porId('mergulho').desbloqueioTipo === 'criados',
    'as receitas antigas mantêm o tipo de desbloqueio');
}

// 🎯 missões pré-completas (12/12) antes dos cenários: as revelações de
// história e os crafts daqui completariam missões, e o XP delas levaria
// ao Nv.2 — o dia passaria a ter 4 essências e a 4ª vaza para a noite
// seguinte (+2 malhas por dia, censo sujo). O definirXp(0) zera o XP
// pago por elas e devolve o Nv.1 que os cenários e o censo pressupõem.
[['entregas', 5], ['tipo-voar', 3], ['especial', 1], ['segredo', 1],
 ['combo', 3], ['cadeia', 1], ['dourado', 1], ['rasante', 10],
 ['investida', 2], ['criado', 1], ['historia', 1], ['noiteLimpa', 2]]
.forEach(function(t) { teste.registrarMissaoTeste(t[0], t[1]); });
teste.definirXp(0);

// ---------- Oficina: as 8 trancas aparecem com o nome do morador ----------
teste.zerarHistorias();
teste.definirElementos({ voar: 0, mar: 0, praia: 0, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });
teste.definirPronto(null);
elementos['btnOficina'].click();
passo(2);
const txt0 = textoOfiCri();
ok(txt0.includes('Morada nas Estrelas') && txt0.includes('Peixe Dourado da Lua')
  && txt0.includes('Caderno de Sonhos') && txt0.includes('Pipa até o Céu')
  && txt0.includes('Passarinho Dourado') && txt0.includes('Carta na Garrafa')
  && txt0.includes('Pedal até a Lua') && txt0.includes('Jardim na Xícara'),
  'tela da Oficina mostra as 8 receitas por história');
ok(txt0.includes('COMPLETE A HISTÓRIA DE LUNA') && txt0.includes('COMPLETE A HISTÓRIA DE ZÉ')
  && txt0.includes('COMPLETE A HISTÓRIA DE NINA') && txt0.includes('COMPLETE A HISTÓRIA DE THEO')
  && txt0.includes('COMPLETE A HISTÓRIA DE LÚCIA') && txt0.includes('COMPLETE A HISTÓRIA DE TONHO')
  && txt0.includes('COMPLETE A HISTÓRIA DE BETO') && txt0.includes('COMPLETE A HISTÓRIA DE CIDA'),
  'as 8 receitas por história mostram a tranca com o nome do morador');

// ---------- craft atômico: trancada não cria nem consome ----------
function craftar(id) {
  teste.definirElementos({ voar: 1, mar: 1, praia: 1, juventude: 1, festa: 1, tesouro: 1, aventura: 1 });
  return teste.criarSonho(id);
}
ok(craftar('morada').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.voar === 1 && teste.estadoCriacao().elementos.tesouro === 1,
  'Morada trancada sem história não cria nem consome (voar e tesouro intactos)');
ok(craftar('peixe').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.mar === 1 && teste.estadoCriacao().elementos.tesouro === 1,
  'Peixe trancado sem história não cria nem consome (mar e tesouro intactos)');
ok(craftar('pedal').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.aventura === 1 && teste.estadoCriacao().elementos.juventude === 1,
  'Pedal trancado sem história não cria nem consome (aventura e juventude intactos)');

// ---------- 2 capítulos não bastam; a história de OUTRO morador não abre ----------
teste.revelarHistoria(6);
teste.revelarHistoria(6);
ok(teste.estadoHistorias().porMorador[6].descobertos === 2
  && teste.estadoCriacao().receitas.find(r => r.id === 'morada').desbloqueada === false,
  'com 2/3 capítulos da Luna, a Morada continua trancada');
const rL1 = teste.revelarHistoria(0);
const rL2 = teste.revelarHistoria(0);
const rL3 = teste.revelarHistoria(0);
ok(!!rL1 && !!rL2 && !!rL3 && rL3.completo && rL3.capitulo === 3
  && teste.estadoHistorias().completos === 1,
  `3 revelações completam a história da Lúcia (completos=${teste.estadoHistorias().completos})`);
// ✨ Fase 3, fatia 4 — a história da Lúcia destrava o Passarinho (e só ele)
ok(teste.estadoCriacao().receitas.find(r => r.id === 'passarinho').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'morada').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'peixe').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'caderno').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'pipa').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'carta').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'pedal').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === false,
  'com a história da Lúcia completa, só o Passarinho abre');
const somPass = teste.sonsCriacao();
const cPas = craftar('passarinho');
ok(!!cPas && cPas.ok === true && teste.estadoCriacao().pronto === 'passarinho'
  && teste.estadoCriacao().elementos.voar === 0 && teste.estadoCriacao().elementos.praia === 0,
  `criar Passarinho: consome 1 Voar + 1 Praia, pronto='passarinho'`);
ok(teste.sonsCriacao() === somPass + 1, 'o arpejo de criação tocou 1 vez para o Passarinho');
elementos['btnOficina'].click();
passo(2);
ok(textoOfiCri().includes('Passarinho Dourado pronto!')
  && !textoOfiCri().includes('COMPLETE A HISTÓRIA DE LÚCIA'),
  'a tranca da Lúcia some da tela e o Passarinho aparece como pronto');
teste.definirPronto(null);

// ---------- a história da Luna destrava só a Morada ----------
const rM3 = teste.revelarHistoria(6);
ok(!!rM3 && rM3.completo && rM3.capitulo === 3
  && teste.estadoCriacao().receitas.find(r => r.id === 'morada').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'peixe').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'caderno').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'pipa').desbloqueada === false,
  'com a história da Luna completa, só a Morada abre');
const somMorada = teste.sonsCriacao();
const cMor = craftar('morada');
ok(!!cMor && cMor.ok === true && teste.estadoCriacao().pronto === 'morada'
  && teste.estadoCriacao().elementos.voar === 0 && teste.estadoCriacao().elementos.tesouro === 0,
  `criar Morada: consome 1 Voar + 1 Tesouro, pronto='morada'`);
ok(teste.sonsCriacao() === somMorada + 1, 'o arpejo de criação tocou 1 vez para a Morada');
elementos['btnOficina'].click();
passo(2);
ok(textoOfiCri().includes('Morada nas Estrelas pronto!')
  && !textoOfiCri().includes('COMPLETE A HISTÓRIA DE LUNA'),
  'a tranca da Luna some da tela e a Morada aparece como pronta');
teste.definirPronto(null);

// ---------- Seu Zé, Vovó Nina e Theo, um por vez ----------
teste.revelarHistoria(5); teste.revelarHistoria(5);
const rZ3 = teste.revelarHistoria(5);
ok(!!rZ3 && rZ3.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'peixe').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'caderno').desbloqueada === false,
  'com a história do Seu Zé completa, o Peixe abre');
const cPei = craftar('peixe');
ok(!!cPei && cPei.ok === true && teste.estadoCriacao().pronto === 'peixe'
  && teste.estadoCriacao().elementos.mar === 0 && teste.estadoCriacao().elementos.tesouro === 0,
  `criar Peixe: consome 1 Mar + 1 Tesouro, pronto='peixe'`);
teste.definirPronto(null);
teste.revelarHistoria(2); teste.revelarHistoria(2);
const rN3 = teste.revelarHistoria(2);
ok(!!rN3 && rN3.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'caderno').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'pipa').desbloqueada === false,
  'com a história da Vovó Nina completa, o Caderno abre');
const cCad = craftar('caderno');
ok(!!cCad && cCad.ok === true && teste.estadoCriacao().pronto === 'caderno'
  && teste.estadoCriacao().elementos.juventude === 0 && teste.estadoCriacao().elementos.tesouro === 0,
  `criar Caderno: consome 1 Juventude + 1 Tesouro, pronto='caderno'`);
teste.definirPronto(null);
teste.revelarHistoria(7); teste.revelarHistoria(7);
const rT3 = teste.revelarHistoria(7);
ok(!!rT3 && rT3.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'pipa').desbloqueada === true,
  'com a história do Theo completa, a Pipa abre');
const cPip = craftar('pipa');
ok(!!cPip && cPip.ok === true && teste.estadoCriacao().pronto === 'pipa'
  && teste.estadoCriacao().elementos.voar === 0 && teste.estadoCriacao().elementos.juventude === 0,
  `criar Pipa: consome 1 Voar + 1 Juventude, pronto='pipa'`);
teste.definirPronto(null);

// ---------- Tonho, Beto e Cida, um por vez (fatia 4) ----------
teste.revelarHistoria(1); teste.revelarHistoria(1);
const rT13 = teste.revelarHistoria(1);
ok(!!rT13 && rT13.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'carta').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'pedal').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === false,
  'com a história do Tonho completa, a Carta abre');
const cCar = craftar('carta');
ok(!!cCar && cCar.ok === true && teste.estadoCriacao().pronto === 'carta'
  && teste.estadoCriacao().elementos.mar === 0 && teste.estadoCriacao().elementos.aventura === 0,
  `criar Carta: consome 1 Mar + 1 Aventura, pronto='carta'`);
teste.definirPronto(null);
teste.revelarHistoria(3); teste.revelarHistoria(3);
const rB3 = teste.revelarHistoria(3);
ok(!!rB3 && rB3.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'pedal').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === false,
  'com a história do Beto completa, o Pedal abre');
const cPed = craftar('pedal');
ok(!!cPed && cPed.ok === true && teste.estadoCriacao().pronto === 'pedal'
  && teste.estadoCriacao().elementos.aventura === 0 && teste.estadoCriacao().elementos.juventude === 0,
  `criar Pedal: consome 1 Aventura + 1 Juventude, pronto='pedal'`);
teste.definirPronto(null);
teste.revelarHistoria(4); teste.revelarHistoria(4);
const rC3 = teste.revelarHistoria(4);
ok(!!rC3 && rC3.completo
  && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === true,
  'com a história da Cida completa, a Xícara abre');
const cXic = craftar('xicara');
ok(!!cXic && cXic.ok === true && teste.estadoCriacao().pronto === 'xicara'
  && teste.estadoCriacao().elementos.mar === 0 && teste.estadoCriacao().elementos.festa === 0,
  `criar Xícara: consome 1 Mar + 1 Festa, pronto='xicara'`);
teste.definirPronto(null);

// ---------- censo: 0 meshes novas ----------
teste.novaNoite(1); passo(5); limparSorteios();
const censoN1 = teste.estadoMalhas().total;
console.log(`INFO  meshes na Noite 1 (pré-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839, sem aumento)`);
ok(censoN1 < 900, `censo Noite 1 abaixo de 900 (${censoN1})`);
teste.novaNoite(4); passo(5); limparSorteios();
const censoN4 = teste.estadoMalhas().total;
console.log(`INFO  meshes na Noite 4 (pré-edição: 881): ${censoN4}`);
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881, sem aumento)`);
ok(censoN4 < 900, `censo Noite 4 abaixo de 900 (${censoN4})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
