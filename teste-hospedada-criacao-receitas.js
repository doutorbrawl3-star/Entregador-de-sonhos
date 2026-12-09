// teste-hospedada-criacao-receitas.js — verifica as RECEITAS NOVAS da
// ✨ CRIAÇÃO DE SONHOS na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d), Fase 3 fatia 2: o livro dobrou para 8
// receitas, com três jeitos de desbloquear — por sonhos criados (5 e 8),
// por entregas totais da sessão (25, o contador dos Títulos) e por
// histórias de moradores completas (1). A Fase 4 fatia 1 (2026-12-08)
// somou a 9ª receita (Aurora Boreal) e o 4º jeito de desbloquear —
// por nível de Entregador (Nv.3). Também prova que a cadeia
// nunca pede o sonho criado (o filtro já existia em tipoSonhoCadeia).
// Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL.
// Uso: node teste-hospedada-criacao-receitas.js (sai com código 0 se passar)
// ATENÇÃO: a hospedada usa id 'juventude' (nome 'Jovem'), diferente dos
// arquivos ('jovem') — o Baile já usava 'juventude' aqui, e o Jardim
// segue o mesmo id. O gatilho de perseguição é 16u e a Festa é #b78bff.
// A mochila se lê pelas bolinhas (bagDots: título da 1ª bolinha) e pela
// contagem de estadoGuiaMochila(); a mensagem da entrega, por
// estadoPreparacao().ultimaMsgEntrega.
// Censo pré-edição (teste-hospedada-malhas.js): N1 total 839, N4 total
// 881 (< 900) — a melhoria é só DOM/CSS/JS, sem malhas novas.
// ATENÇÃO: a hospedada usa id 'juventude' (nome 'Jovem'), diferente dos
// arquivos ('jovem') — a receita do Baile usa 'juventude' aqui. O gatilho
// de perseguição é 16u e a Festa é #b78bff. A mochila se lê pelas bolinhas
// (bagDots: título da 1ª bolinha) e pela contagem de estadoGuiaMochila();
// a mensagem da entrega, por estadoPreparacao().ultimaMsgEntrega.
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

// ---------- config: 17 receitas, 17 pares distintos, 5 tipos de desbloqueio ----------
// A hospedada usa id 'juventude' (nome 'Jovem'), diferente dos arquivos
// ('jovem') — o Baile já usava 'juventude', e o Jardim segue o mesmo id.
ok(/\{id:'mergulho',nome:'Mergulho nas Estrelas',emoji:'🤿',elementos:\['mar','voar'\],mult:1\.75,desbloqueio:5,desbloqueioTipo:'criados'/.test(gameSrc),
  'fonte: Mergulho nas Estrelas = Mar+Voar, ×1,75, com 5 criados');
ok(/\{id:'acampamento',nome:'Acampamento sob as Estrelas',emoji:'🏕️',elementos:\['praia','aventura'\],mult:2,desbloqueio:1,desbloqueioTipo:'historias'/.test(gameSrc),
  'fonte: Acampamento sob as Estrelas = Praia+Aventura, ×2, com 1 história completa');
ok(/\{id:'teatro',nome:'Teatro dos Sonhos',emoji:'🎭',elementos:\['festa','tesouro'\],mult:2,desbloqueio:25,desbloqueioTipo:'entregas'/.test(gameSrc),
  'fonte: Teatro dos Sonhos = Festa+Tesouro, ×2, com 25 entregas');
ok(/\{id:'jardim',nome:'Jardim das Borboletas',emoji:'🦋',elementos:\['juventude','mar'\],mult:1\.5,desbloqueio:8,desbloqueioTipo:'criados'/.test(gameSrc),
  'fonte: Jardim das Borboletas = Juventude+Mar, ×1,5, com 8 criados (id juventude da hospedada)');
ok(/if\(tipo==='entregas'\)return Titulos\.entregasTotais\(SAVE\)>=rec\.desbloqueio;/.test(gameSrc)
  && /if\(tipo==='historias'\)return Historias\.estado\(SAVE\)\.completos>=rec\.desbloqueio;/.test(gameSrc),
  'fonte: o desbloqueio conta entregas totais (Títulos) ou histórias completas, por tipo');
ok(/!ehCriado\(G\.bag\[i\]\)/.test(gameSrc),
  'fonte: a cadeia pula os sonhos criados ao sortear o tipo (tipoSonhoCadeia)');
ok(html.includes('novas receitas desbloqueiam conforme você cria, entrega e completa histórias'),
  'a ajuda explica os três jeitos de desbloquear receitas novas');

const est0 = teste.estadoCriacao();
ok(!!est0 && est0.receitas.length === 17,
  `estado inicial: ${est0 && est0.receitas.length} receitas (esperado 17)`);
{
  const pares = est0.receitas.map(r => r.elementos.slice().sort().join('+'));
  ok(new Set(pares).size === 17, `as 17 receitas usam 17 pares distintos (${pares.join(', ')})`);
  const porId = id => est0.receitas.find(r => r.id === id);
  ok(porId('mergulho').desbloqueioTipo === 'criados' && porId('mergulho').requisito === 'CRIE 5 SONHOS PARA DESBLOQUEAR',
    `requisito do Mergulho: "${porId('mergulho').requisito}"`);
  ok(porId('acampamento').desbloqueioTipo === 'historias' && porId('acampamento').requisito === 'COMPLETE 1 HISTÓRIA PARA DESBLOQUEAR',
    `requisito do Acampamento: "${porId('acampamento').requisito}"`);
  ok(porId('teatro').desbloqueioTipo === 'entregas' && porId('teatro').requisito === 'FAÇA 25 ENTREGAS PARA DESBLOQUEAR',
    `requisito do Teatro: "${porId('teatro').requisito}"`);
  ok(porId('jardim').desbloqueioTipo === 'criados' && porId('jardim').requisito === 'CRIE 8 SONHOS PARA DESBLOQUEAR',
    `requisito do Jardim: "${porId('jardim').requisito}"`);
  // 9ª receita (2026-12-08): a Aurora Boreal é o 4º jeito de desbloquear —
  // por nível de Entregador, não por criar/entregar/história
  ok(/\{id:'aurora',nome:'Aurora Boreal',emoji:'🌌',elementos:\['voar','festa'\],mult:1\.75,desbloqueio:3,desbloqueioTipo:'nivel'/.test(gameSrc),
    'fonte: Aurora Boreal = Voar+Festa, ×1,75, com Nv.3 (desbloqueioTipo nivel)');
  ok(porId('aurora').desbloqueioTipo === 'nivel' && porId('aurora').requisito === 'ALCANCE O NÍVEL 3 PARA DESBLOQUEAR',
    `requisito da Aurora: "${porId('aurora').requisito}"`);
  ok(porId('mergulho').desbloqueada === false && porId('acampamento').desbloqueada === false
    && porId('teatro').desbloqueada === false && porId('jardim').desbloqueada === false
    && porId('aurora').desbloqueada === false,
    'estado inicial: as 5 receitas novas trancadas (0 criados, 0 entregas, 0 histórias, Nv.1)');
}

// 🎯 missões pré-completas (12/12) antes dos cenários: as entregas e
// criações daqui completariam missões, e o XP delas levaria ao Nv.2 —
// o dia passaria a ter 4 essências e a 4ª vaza para a noite seguinte
// (+2 malhas por dia, censo sujo). O definirXp(0) zera o XP pago por
// elas e devolve o Nv.1 que os cenários e o censo pressupõem.
[['entregas', 5], ['tipo-voar', 3], ['especial', 1], ['segredo', 1],
 ['combo', 3], ['cadeia', 1], ['dourado', 1], ['rasante', 10],
 ['investida', 2], ['criado', 1], ['historia', 1], ['noiteLimpa', 2]]
.forEach(function(t) { teste.registrarMissaoTeste(t[0], t[1]); });
teste.definirXp(0);
// ---------- Oficina: as 5 trancas aparecem antes de qualquer desbloqueio ----------
teste.definirElementos({ voar: 0, mar: 0, praia: 0, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });
teste.definirPronto(null);
elementos['btnOficina'].click();
passo(2);
const txt0 = textoOfiCri();
ok(txt0.includes('Mergulho nas Estrelas') && txt0.includes('Acampamento sob as Estrelas')
  && txt0.includes('Teatro dos Sonhos') && txt0.includes('Jardim das Borboletas')
  && txt0.includes('Aurora Boreal'),
  'tela da Oficina mostra as 5 receitas novas');
ok(txt0.includes('CRIE 5 SONHOS') && txt0.includes('CRIE 8 SONHOS')
  && txt0.includes('FAÇA 25 ENTREGAS') && txt0.includes('COMPLETE 1 HISTÓRIA')
  && txt0.includes('ALCANCE O NÍVEL 3'),
  'as 5 receitas novas mostram a tranca no idioma do desbloqueio');

// ---------- craft atômico: trancada não cria nem consome ----------
teste.definirElementos({ voar: 1, mar: 1, praia: 1, juventude: 1, festa: 1, tesouro: 1, aventura: 1 });
ok(teste.criarSonho('mergulho').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.mar === 1 && teste.estadoCriacao().elementos.voar === 1,
  'Mergulho trancado com 0 criados não cria nem consome (mar e voar intactos)');
ok(teste.criarSonho('teatro').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.festa === 1 && teste.estadoCriacao().elementos.tesouro === 1,
  'Teatro trancado com 0 entregas não cria nem consome (festa e tesouro intactos)');
ok(teste.criarSonho('acampamento').ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.praia === 1 && teste.estadoCriacao().elementos.aventura === 1,
  'Acampamento trancado sem história não cria nem consome (praia e aventura intactos)');
ok(teste.criarSonho('jardim').ok === false && teste.estadoCriacao().pronto === null,
  'Jardim trancado com 0 criados não cria nem consome');

// ---------- desbloqueio por criados: 5 abre o Mergulho, 8 abre o Jardim ----------
// Cada craft conta 1 criado; o pronto é limpo pelo gancho entre os
// crafts (só para exercitar o contador — o descarte não existe no jogo).
function craftar(id) {
  teste.definirElementos({ voar: 1, mar: 1, praia: 1, juventude: 1, festa: 1, tesouro: 1, aventura: 1 });
  const r = teste.criarSonho(id);
  return r;
}
ok(craftar('ferias').ok === true && teste.estadoCriacao().criados === 1, 'craft 1: Férias (criados=1)');
teste.definirPronto(null);
ok(craftar('expedicao').ok === true && teste.estadoCriacao().criados === 2, 'craft 2: Expedição (criados=2)');
teste.definirPronto(null);
ok(craftar('baile').ok === true && teste.estadoCriacao().criados === 3, 'craft 3: Baile (criados=3)');
teste.definirPronto(null);
ok(craftar('caca').ok === true && teste.estadoCriacao().criados === 4, 'craft 4: Caça (criados=4)');
ok(teste.estadoCriacao().receitas.find(r => r.id === 'mergulho').desbloqueada === false
  && teste.estadoCriacao().receitas.find(r => r.id === 'jardim').desbloqueada === false,
  'com 4 criados, Mergulho e Jardim continuam trancados');
teste.definirPronto(null);
ok(craftar('ferias').ok === true && teste.estadoCriacao().criados === 5, 'craft 5: Férias de novo (criados=5)');
ok(teste.estadoCriacao().receitas.find(r => r.id === 'mergulho').desbloqueada === true,
  'com 5 criados, Mergulho desbloqueia');
// o craft 5 deixou o pronto com 'ferias': limpar antes de criar o Mergulho
teste.definirPronto(null);
const somMerg = teste.sonsCriacao();
const cMerg = craftar('mergulho');
ok(!!cMerg && cMerg.ok === true && teste.estadoCriacao().pronto === 'mergulho'
  && teste.estadoCriacao().elementos.mar === 0 && teste.estadoCriacao().elementos.voar === 0
  && teste.estadoCriacao().criados === 6,
  `criar Mergulho: consome 1 Mar + 1 Voar, pronto='mergulho', criados=${teste.estadoCriacao().criados}`);
ok(teste.sonsCriacao() === somMerg + 1, 'o arpejo de criação tocou 1 vez para o Mergulho');
teste.definirPronto(null);
ok(craftar('ferias').ok === true && teste.estadoCriacao().criados === 7, 'craft 7: Férias (criados=7)');
ok(teste.estadoCriacao().receitas.find(r => r.id === 'jardim').desbloqueada === false,
  'com 7 criados, Jardim continua trancado');
teste.definirPronto(null);
ok(craftar('expedicao').ok === true && teste.estadoCriacao().criados === 8, 'craft 8: Expedição (criados=8)');
ok(teste.estadoCriacao().receitas.find(r => r.id === 'jardim').desbloqueada === true,
  'com 8 criados, Jardim desbloqueia');
// o craft 8 deixou o pronto com 'expedicao': limpar antes de criar o Jardim
teste.definirPronto(null);
const cJar = craftar('jardim');
ok(!!cJar && cJar.ok === true && teste.estadoCriacao().pronto === 'jardim'
  && teste.estadoCriacao().elementos.juventude === 0 && teste.estadoCriacao().elementos.mar === 0
  && teste.estadoCriacao().criados === 9,
  `criar Jardim: consome 1 Juventude + 1 Mar, pronto='jardim', criados=${teste.estadoCriacao().criados}`);
teste.definirPronto(null);

// ---------- desbloqueio por histórias: 1 completa abre o Acampamento ----------
teste.zerarHistorias();
ok(teste.estadoHistorias().completos === 0
  && teste.estadoCriacao().receitas.find(r => r.id === 'acampamento').desbloqueada === false,
  'sem história completa, Acampamento continua trancado');
const rH1 = teste.revelarHistoria(0);
const rH2 = teste.revelarHistoria(0);
const rH3 = teste.revelarHistoria(0);
ok(!!rH1 && !!rH2 && !!rH3 && rH3.completo && rH3.capitulo === 3
  && teste.estadoHistorias().completos === 1,
  `3 revelações completam a história do morador 0 (completos=${teste.estadoHistorias().completos})`);
ok(teste.estadoCriacao().receitas.find(r => r.id === 'acampamento').desbloqueada === true,
  'com 1 história completa, Acampamento desbloqueia');
const cAc = craftar('acampamento');
ok(!!cAc && cAc.ok === true && teste.estadoCriacao().pronto === 'acampamento'
  && teste.estadoCriacao().elementos.praia === 0 && teste.estadoCriacao().elementos.aventura === 0,
  `criar Acampamento: consome 1 Praia + 1 Aventura, pronto='acampamento'`);
elementos['btnOficina'].click();
passo(2);
ok(!textoOfiCri().includes('COMPLETE 1 HISTÓRIA'),
  'a tranca do Acampamento some da tela depois de completar a história');
teste.definirPronto(null);

// ---------- desbloqueio por entregas: 25 na sessão abrem o Teatro ----------
// A sessão começa zerada (nenhuma entrega foi feita neste harness) e o
// contador é o mesmo dos Títulos (SAVE.stats.entregas). O loop entrega
// com entregarPrimeira, que recarrega e entrega direto, sem depender
// de Comedor, joystick ou sorteio — e só conta entregas de verdade.
ok(teste.estadoCriacao().receitas.find(r => r.id === 'teatro').desbloqueada === false,
  'com 0 entregas na sessão, Teatro continua trancado');
let entregas = 0;
for (let n = 0; n < 12 && entregas < 25; n++) {
  teste.novaNoite(4);
  passo(3);
  limparSorteios();
  for (let k = 0; k < 10 && entregas < 25; k++) {
    const e = teste.entregarPrimeira();
    if (e && e.ganho > 0) entregas++;
    else break;
    passo(1);
  }
}
ok(entregas >= 25, `25 entregas na sessão feitas (${entregas})`);
ok(teste.estadoCriacao().receitas.find(r => r.id === 'teatro').desbloqueada === true,
  'com 25 entregas, Teatro desbloqueia');
const cTea = craftar('teatro');
ok(!!cTea && cTea.ok === true && teste.estadoCriacao().pronto === 'teatro'
  && teste.estadoCriacao().elementos.festa === 0 && teste.estadoCriacao().elementos.tesouro === 0,
  `criar Teatro: consome 1 Festa + 1 Tesouro, pronto='teatro'`);

// ---------- o Teatro entrega como curinga valendo ×2 ----------
// Noite 1 nova, sem dourado/relâmpago/especial: o Teatro entra primeiro
// na mochila e o 3º pedido (fora da mochila, cap 3) é o alvo do curinga.
// Os elementos são zerados antes, para a colheita da entrega contar 1.
teste.definirElementos({ voar: 0, mar: 0, praia: 0, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });
teste.novaNoite(1);
passo(5);
limparSorteios();
teste.moverJogador(0, 5, 32.5);
passo(5);
const dotsT = dotsAtuais();
ok(dotsT.length === 3 && String(dotsT[0].title || '') === '✨ 🎭 Teatro dos Sonhos',
  `1ª bolinha da mochila é o Teatro (título="${dotsT.length ? String(dotsT[0].title || '') : ''}")`);
const pedidosT = teste.pedidosAtuais();
const naMochilaT = idsNaMochila();
const tTea = pedidosT.find(id => naMochilaT.indexOf(id) < 0);
ok(!!tTea, `há um pedido fora da mochila para o Teatro (${JSON.stringify(pedidosT)} vs ${JSON.stringify(naMochilaT)})`);
const espTea = ganhoEsperado(tTea, 0, 2);
mirarCasa(casaDoTipo(tTea));
const popTeaAntes = camadaFloat().children.length;
const entTea = teste.entregarTipo(tTea);
ok(!!entTea && entTea.ganho === espTea,
  `entrega com o Teatro dos Sonhos: +${entTea && entTea.ganho} ⭐ (esperado ${espTea} = 15 × multNv × 2)`);
const popsTea = camadaFloat().children.slice(popTeaAntes);
ok(popsTea.some(c => (c.textContent || '') === `+${espTea} ⭐ ✨` && String(c.className || '').includes('criado')),
  `popup do Teatro é "+${espTea} ⭐ ✨" da classe criado`);
const msgTea = String((teste.estadoPreparacao() || {}).ultimaMsgEntrega || '');
ok(msgTea.includes('Teatro dos Sonhos') && msgTea.includes('×2'),
  `mensagem da entrega cita o Teatro dos Sonhos ("${msgTea}")`);
ok(teste.estadoCriacao().pronto === null, 'o Teatro some depois de entregue');
ok(teste.estadoCriacao().elementos[tTea] === 1,
  `a entrega do Teatro rendeu 1 elemento de ${tTea} (${teste.estadoCriacao().elementos[tTea]})`);

// ---------- a cadeia nunca pede o sonho criado ----------
// Com o Teatro pronto na mochila, entregar o especial cria a cadeia:
// o tipo dela tem que ser um tipo de verdade, nunca o criado. (Na
// hospedada o filtro já existia em tipoSonhoCadeia — aqui é a prova
// de comportamento, não só de fonte.)
const cTea2 = craftar('teatro');
ok(!!cTea2 && cTea2.ok === true && teste.estadoCriacao().pronto === 'teatro',
  'Teatro criado de novo para a prova da cadeia');
teste.novaNoite(1);
passo(5);
limparSorteios();
teste.moverJogador(0, 5, 32.5);
passo(5);
const dotsC = dotsAtuais();
ok(dotsC.length === 3 && String(dotsC[0].title || '') === '✨ 🎭 Teatro dos Sonhos',
  'a mochila carrega o Teatro primeiro na prova da cadeia');
ok(teste.forcarPedidoEspecial(), 'especial forçado na 1ª casa ativa');
const tipoEspC = tipoEspecial();
ok(!!tipoEspC, `o especial tem um tipo (${tipoEspC})`);
const entEspC = teste.entregarTipo(tipoEspC);
ok(!!entEspC && entEspC.ganho !== null && entEspC.entregue,
  `o especial entrega com o criado na mochila (ganho=${entEspC && entEspC.ganho})`);
ok(teste.estadoCriacao().pronto === 'teatro',
  'o Teatro continua pronto depois de entregar o especial (não foi o curinga dele)');
const cadC = teste.estadoCadeias();
const TIPOS_REAIS = ['voar', 'mar', 'praia', 'juventude', 'festa', 'tesouro', 'aventura'];
ok(!!cadC && cadC.quantidade === 1 && TIPOS_REAIS.indexOf((cadC.lista[0] || {}).tipo) >= 0
  && (cadC.lista[0] || {}).tipo !== 'teatro',
  `a cadeia pede um tipo de verdade (${(cadC.lista[0] || {}).tipo}), nunca o criado`);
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

