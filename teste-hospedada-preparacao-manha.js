// teste-hospedada-preparacao-manha.js — verifica 🌅 PREPARAÇÃO DA MANHÃ
// (Evolução Definitiva, Fase 1, fatia 4) na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d): de dia, 3 essências douradas flutuam baixas
// e cada uma paga +2 ⭐; com as 3, a Oficina aberta pelo dia deixa
// preparar 1 tipo de sonho (grátis) e toda entrega dele na noite
// seguinte paga ×1,25 (15 → 19 no Nv.1), com o bônus no resumo e
// expiração no fim daquela noite. Carrega o Three.js que o próprio
// artifact embarca (assets/three.min.js) + o script do jogo extraído
// do index.html, com stubs de DOM/WebGL. Uso:
// node teste-hospedada-preparacao-manha.js (sai com código 0 se tudo passar)
// ATENÇÃO: a hospedada usa ids camelCase, diferentes dos arquivos:
// btnEndDay (VER O DIA), btnDiaNoite (COMEÇAR A NOITE), btnDiaMenu,
// btnDiaOficina (🧪 OFICINA), diaChip, diaBarra, btnContinue, hudCoins,
// btnDeliver, toast, floatLayer, endStats, ofiPrepSec/ofiPrepList. O
// gatilho de perseguição é 16u e o sonho é "juventude" — nenhuma seção
// assume os valores dos arquivos. A Agência fica em (0, 0, 32.5).
// Censo pós-edição: N1 839, N4 881 (833/875 + 6 = 3 essências × 2 malhas,
// criadas no boot e contadas pelo traverse mesmo invisíveis; teto 900).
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
global.Date.now = () => tempoFake;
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
let seqEl = 0;
function elemStub(id) {
  const el = {
    id, _ch: id + '#' + (++seqEl), style: {}, textContent: '', innerHTML: '', className: '', children: [],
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
    // ouvintes POR ELEMENTO (não por id): botões criados via
    // createElement('button') teriam todos o mesmo id e o clique de um
    // dispararia os handlers de todos — no navegador cada botão tem os
    // seus. A chave única por objeto espelha isso.
    addEventListener(ev, fn) { ((ouvintes[this._ch] = ouvintes[this._ch] || {})[ev] = (ouvintes[this._ch][ev] || [])).push(fn); },
    removeEventListener() {},
    fire(ev, arg) { ((ouvintes[this._ch] || {})[ev] || []).forEach(fn => fn(arg || { preventDefault() {}, stopPropagation() {} })); },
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
function tecla(codigo) { (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, repeat: false, preventDefault() {} })); }
function esperarFimNoite() {
  for (let i = 0; i < 60 && teste.estadoCelebracao().ativa; i++) passo(10);
  passo(40);
}
function malhas() {
  const m = teste.estadoMalhas ? teste.estadoMalhas() : teste.estadoMeshes();
  return m.total;
}
const camadaFloat = () => global.document.getElementById('floatLayer');
function limparSorteios() { teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais(); }
function mirarCasa(alvo) { if (alvo) { teste.teleportar(alvo.x, 8, alvo.z - 15); passo(30); } }
function casaDoTipo(tipo) { return teste.estadoColisao().casas.find(c => c.ativo && c.sonho === tipo) || null; }
const moedas = () => parseInt(String(elementos['hudCoins'].textContent), 10);
const entregarTudo = () => {
  const totalEnt = teste.estadoNoite().entregas;
  for (let k = 0; k < totalEnt; k++) { teste.entregarPrimeira(); passo(2); }
  esperarFimNoite();
};
function entrarNoDia() {
  teste.moverJogador(0, 12, 0);
  elementos['btnEndDay'].click();
  passo(3);
  const d = teste.estadoDia();
  ok(!!d && d.emDia, 'o dia começou (emDia=true)');
  return d;
}
// os sonhos no fonte: id -> nome (a linha da Oficina escreve o nome:
// '<div class="nm" ...>Voar</div>')
const nomeSonho = {};
[...gameSrc.matchAll(/\{id:'(voar|mar|praia|juventude|festa|tesouro|aventura)',name:'([^']+)'/g)]
  .forEach(m => { nomeSonho[m[1]] = m[2]; });
// o botão PREPARAR da linha do sonho id (o nome vive no innerHTML da
// linha; o botão é filho dela, com textContent PREPARAR/★ PREPARADO)
function botaoPrep(id) {
  const nome = nomeSonho[id];
  let achado = null;
  const andar = el => {
    if (!el || achado) return;
    if (el.textContent === 'PREPARAR' || el.textContent === '★ PREPARADO') {
      const p = el.parentNode;
      if (p && String(p.innerHTML || '').includes('>' + nome + '<')) achado = el;
    }
    (el.children || []).forEach(andar);
  };
  andar(elementos['ofiPrepList']);
  return achado;
}
function textosPrep() {
  const out = [];
  const andar = el => {
    if (!el) return;
    if (el.textContent) out.push(String(el.textContent));
    (el.children || []).forEach(andar);
  };
  andar(elementos['ofiPrepList']);
  return out;
}

ok(!!teste && typeof teste.estadoEssencias === 'function' && typeof teste.voarAteEssencia === 'function'
  && typeof teste.estadoPreparacao === 'function' && typeof teste.prepararSonho === 'function'
  && typeof teste.abrirOficinaDia === 'function' && typeof teste.voltarAoDia === 'function',
  'ganchos da preparação expostos (estadoEssencias, voarAteEssencia, estadoPreparacao, prepararSonho, abrirOficinaDia, voltarAoDia)');
if (!teste || typeof teste.estadoEssencias !== 'function' || typeof teste.prepararSonho !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe os ganchos da preparação');
  process.exit(1);
}

// ---------- config e fontes ----------
ok(/essencias:\{qtd:3,recompensa:2,raioColeta:3,raioIma:6,altBaseMin:2\.8,altBaseMax:3\.7,balanco:\.3\}/.test(gameSrc),
  'fonte: DIA.essencias (3 essências, +2 ⭐, coleta 3u, ímã 6u, altura 2,8–3,7u)');
ok(/var PREP_MULT=1\.25;/.test(gameSrc), 'fonte: PREP_MULT=1.25');
ok(!/✦/.test(html), 'sem o glifo ✦ em lugar nenhum (vira retângulo vazio no Chrome desktop)');
ok(html.includes('id="btnDiaOficina"') && html.includes('🧪 OFICINA'),
  'o HTML tem o botão 🧪 OFICINA na barra do dia');
ok(html.includes('★ Preparação da manhã') && html.includes('id="ofiPrepSec"') && html.includes('id="ofiPrepList"'),
  'o HTML tem a seção de preparação na Oficina');
ok(html.includes('id="stEssencias"') && html.includes('Essências da manhã'),
  'as estatísticas têm o card das essências');
ok(html.includes('Preparação da manhã') && html.includes('essências douradas'),
  'a ajuda do menu explica a preparação');
ok(/@keyframes entra-tela\{from\{opacity:\.35;/.test(html) && /@keyframes entra-filho\{from\{opacity:\.35;/.test(html),
  'as animações de entrada das telas partem de opacidade 0,35 (menu nunca invisível ao toque)');
ok(gameSrc.includes("id:'juventude'") && /dist<16/.test(gameSrc),
  'divergências preservadas: sonho "juventude" e perseguição a 16u');
ok(html.includes('.shopItem.prepEq'),
  'o CSS tem o destaque dourado do tipo preparado');

// ---------- cenário 1: o dia nasce com 3 essências ----------
// o dia mede o desenho de Nv.1 (3 essências): as 3 entregas pagam 30 XP
// e o desafio diário natural de hoje pode completar no meio (+25 XP) e
// cruzar o Nv.2 — fixar Nv.1 e um desafio inalcançável antes da noite
// 🎯 missões pré-completas (12/12): as entregas completariam missões
// (combo +20, tipo-voar +15...) e o XP delas cruzaria o Nv.2 junto —
// o definirNivel(1) abaixo zera o XP pago por elas
[['entregas', 5], ['tipo-voar', 3], ['especial', 1], ['segredo', 1],
 ['combo', 3], ['cadeia', 1], ['dourado', 1], ['rasante', 10],
 ['investida', 2], ['criado', 1], ['historia', 1], ['noiteLimpa', 2]]
.forEach(function(t) { teste.registrarMissaoTeste(t[0], t[1]); });
teste.forcarDesafio('deliver15');
teste.definirNivel(1);
teste.novaNoite(1);
passo(5);
const censoN1 = malhas();
console.log(`INFO  meshes na Noite 1 (pós-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839 = 833 + 6 essências)`);
limparSorteios();
for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const moedasAntesDia = moedas();
entrarNoDia();
const es1 = teste.estadoEssencias();
ok(!!es1 && es1.total === 3 && es1.coletadas === 0,
  `o dia nasce com 3 essências (total=${es1 && es1.total}, coletadas=${es1 && es1.coletadas})`);
ok(!!es1 && es1.essencias.every(e => e.visivel && !e.coletada && e.malhas === 2),
  'as 3 essências estão visíveis, com 2 malhas cada (núcleo + halo)');
ok(!!es1 && es1.essencias.every(e => e.baseY >= 2.8 && e.baseY <= 3.7),
  `as essências nascem baixas (baseY ${es1 ? es1.essencias.map(e => e.baseY.toFixed(1)).join(', ') : '?'}, esperado 2,8–3,7u)`);
ok(!!es1 && es1.essencias.every(e => Math.abs(e.y - e.baseY) <= 0.35),
  'o balanço nunca tira a essência da altura baixa (|y − baseY| ≤ 0,35u)');
ok(!!es1 && es1.essencias.every((a, i) => es1.essencias.every((b, j) => i >= j || Math.hypot(a.x - b.x, a.z - b.z) >= 13.9)),
  'as essências nascem longe umas das outras (≥ 14u na horizontal)');
ok(!!es1 && es1.essencias.every(e => Math.hypot(e.x - 0, e.y - 12, e.z - 0) > 6),
  'nenhuma essência nasce no raio do ímã do jogador (nada coletado de brinde)');
const dd1 = teste.estadoDia();
ok(!!dd1 && !!dd1.chipDia && dd1.chipDia.texto.includes('★ 0/3 essências'),
  `o chip do dia conta as essências ("${dd1 && dd1.chipDia ? dd1.chipDia.texto : 'sem chip'}")`);
ok(malhas() < 900, `censo do dia com as essências: ${malhas()} (< 900)`);
// Oficina travada com 0/3: o gancho recusa e a seção mostra o aviso
ok(teste.prepararSonho('voar') === false, 'com 0/3 essências não dá para preparar');
ok(teste.abrirOficinaDia(), 'abrirOficinaDia abre a Oficina pelo caminho do botão do dia');
passo(2);
const pr0 = teste.estadoPreparacao();
ok(!!pr0 && pr0.destravada === false && pr0.oficinaDoDia === true && pr0.preparado === null,
  'a Oficina do dia abre travada (destravada=false, oficinaDoDia=true, sem preparado)');
ok(!!pr0 && pr0.secaoVisivel === true && textosPrep().some(t => t.includes('Colete as 3 essências')),
  'a seção mostra o aviso para coletar as essências');
ok(!!pr0 && pr0.rotuloVoltar && pr0.rotuloVoltar.includes('DIA'),
  `o voltar da Oficina do dia é VOLTAR AO DIA ("${pr0 && pr0.rotuloVoltar}")`);
ok(!!teste.estadoDia() && teste.estadoDia().jogando === false && teste.estadoDia().barraDia === 'none',
  'a Oficina do dia congela o dia (jogando=false, barra do dia escondida)');
// o congelamento segura as essências no lugar
const posCongeladas = teste.estadoEssencias().essencias.map(e => [e.x, e.y, e.z].join(','));
passo(10);
const posDepois = teste.estadoEssencias().essencias.map(e => [e.x, e.y, e.z].join(','));
ok(JSON.stringify(posCongeladas) === JSON.stringify(posDepois), 'com a Oficina aberta as essências não se mexem (dia congelado)');
ok(teste.voltarAoDia(), 'voltarAoDia volta ao dia pelo caminho do botão');
passo(2);
ok(!!teste.estadoDia() && teste.estadoDia().jogando === true && teste.estadoDia().barraDia === 'flex',
  'de volta ao dia o voo descongela (jogando=true, barra do dia de volta)');

// ---------- cenário 2: coletar as 3 essências ----------
const moedasAntesCol = moedas();
let extraDesejos = 0;
for (let i = 0; i < 3; i++) {
  const desAntes = teste.estadoDesejosDia();
  ok(teste.voarAteEssencia(i), `voarAteEssencia(${i}) teleporta para a essência`);
  passo(3);
  const esi = teste.estadoEssencias();
  const desDepois = teste.estadoDesejosDia();
  // o teleporte pode revelar um desejo no caminho (+5 só quando TODOS
  // os desejos do dia são descobertos — o bônus é do dia, não da essência)
  if (!desAntes.bonusPago && desDepois.bonusPago) extraDesejos += 5;
  ok(!!esi && esi.coletadas === i + 1, `essência ${i + 1}/3 coletada (coletadas=${esi && esi.coletadas})`);
  ok(moedas() === moedasAntesCol + 2 * (i + 1) + extraDesejos,
    `cada essência paga +2 ⭐ exatos (${moedasAntesCol} -> ${moedas()}, esperado +${2 * (i + 1)}${extraDesejos ? ` +${extraDesejos} de desejos` : ''})`);
  ok(!!esi && esi.estatistica === i + 1, `a estatística soma a essência (estatistica=${esi && esi.estatistica})`);
  const ddi = teste.estadoDia();
  ok(!!ddi && !!ddi.chipDia && ddi.chipDia.texto.includes(`★ ${i + 1}/3 essências`),
    `o chip marca ${i + 1}/3 essências`);
}
ok(elementos['toast'].innerHTML.includes('Todas as 3 essências'),
  `a 3ª essência avisa para preparar um sonho ("${elementos['toast'].innerHTML.slice(0, 80)}…")`);
ok(teste.voarAteEssencia(0) === false, 'essência coletada não volta (sem respawn no mesmo dia)');
passo(5);
ok(teste.estadoEssencias().coletadas === 3 && teste.estadoEssencias().total === 3,
  'sem respawn no mesmo dia (3 é o dia inteiro)');
const prDest = teste.estadoPreparacao();
ok(!!prDest && prDest.destravada === true, 'com 3/3 a preparação destrava');

// ---------- cenário 3: preparar Voar para a Noite 2 (pelo botão real) ----------
ok(teste.abrirOficinaDia(), 'a Oficina reabre pelo dia para preparar');
passo(2);
const botoesPrep = textosPrep().filter(t => t === 'PREPARAR');
ok(botoesPrep.length === 7, `com 3/3 a Oficina mostra 7 botões PREPARAR (${botoesPrep.length} encontrados)`);
const bVoar = botaoPrep('voar');
ok(!!bVoar, 'o botão PREPARAR da linha de Voar existe');
bVoar.click();
passo(2);
const pr1 = teste.estadoPreparacao();
ok(!!pr1 && !!pr1.preparado && pr1.preparado.tipo === 'voar' && pr1.preparado.noite === 2,
  `o clique em PREPARAR prepara Voar para a Noite 2 (noite=${pr1 && pr1.preparado && pr1.preparado.noite})`);
ok(!!pr1 && !!teste.estadoDia().chipDia && teste.estadoDia().chipDia.texto.includes('★ Voar preparado'),
  `o chip do dia marca o preparado ("${teste.estadoDia().chipDia.texto}")`);
ok(elementos['toast'].innerHTML.includes('★ Sonho de Voar preparado!'),
  `o aviso confirma o sonho preparado ("${elementos['toast'].innerHTML.slice(0, 80)}…")`);
// um segundo preparado no mesmo dia é recusado (gancho e botão real)
ok(teste.prepararSonho('mar') === false, 'um segundo preparado no mesmo dia é recusado (gancho)');
const bMar = botaoPrep('mar');
ok(!!bMar, 'o botão PREPARAR da linha de Mar existe');
bMar.click();
passo(2);
ok(elementos['toast'].innerHTML.includes('Você já preparou um sonho para esta noite!'),
  'o clique num segundo PREPARAR avisa que já há um preparado');
ok(!!teste.estadoPreparacao().preparado && teste.estadoPreparacao().preparado.tipo === 'voar',
  'o preparado continua sendo Voar depois da recusa');
// o clique re-renderizou a Oficina: o tipo preparado trava o botão dele
const textosDepois = textosPrep();
ok(textosDepois.some(t => t.includes('★ PREPARADO')),
  'a Oficina re-renderizada marca o tipo preparado');
ok(textosDepois.filter(t => t === 'PREPARAR').length === 6,
  `só 6 botões PREPARAR restam (o de Voar virou ★ PREPARADO)`);
const botaoVoar = botaoPrep('voar');
ok(!!botaoVoar && botaoVoar.textContent === '★ PREPARADO' && botaoVoar.disabled === true,
  'o botão do tipo preparado fica desabilitado');
ok(teste.voltarAoDia(), 'voltar ao dia depois de preparar');

// ---------- cenário 4: a Noite 2 honra o preparado (+25% exato) ----------
elementos['btnDiaNoite'].click();
// o pôr-do-sol leva 3,5s: espera-se ele terminar (não é mais um corte)
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
const n2 = teste.estadoNoite();
ok(!!n2 && n2.noite === 2, 'COMEÇAR A NOITE começa a Noite 2');
const prN2 = teste.estadoPreparacao();
ok(!!prN2 && prN2.ativoNoite === 'voar' && prN2.bonusNoite === 0,
  `o preparado ativa na Noite 2 (ativoNoite=${prN2 && prN2.ativoNoite}, bonusNoite=0)`);
limparSorteios();
const alvoPrep = teste.forcarPedido('voar');
ok(!!alvoPrep, 'pedido de Voar forçado para a entrega preparada');
const nivelVoar = teste.estadoOficina().niveis['voar'] || 1;
const multOf = [0, 1, 1.25, 1.5][nivelVoar];
const ganhoSemPrep = Math.round(15 * multOf);
const ganhoPrepEsperado = Math.round(ganhoSemPrep * 1.25);
mirarCasa(casaDoTipo('voar'));
const popAntesPrep = camadaFloat().children.length;
const entPrep = teste.entregarTipo('voar');
ok(!!entPrep && entPrep.ganho === ganhoPrepEsperado,
  `entrega preparada Nv.${nivelVoar} na 1ª metade: +${entPrep && entPrep.ganho} ⭐ (esperado ${ganhoPrepEsperado} = ${ganhoSemPrep} × 1,25)`);
ok(!!entPrep && entPrep.msg.includes('★ Sonho Preparado! (+25%)'),
  `a mensagem da entrega anuncia o Sonho Preparado ("${entPrep && entPrep.msg.slice(0, 90)}…")`);
ok(camadaFloat().children.slice(popAntesPrep).some(c => (c.textContent || '') === `+${ganhoPrepEsperado} ⭐ ★`),
  `o popup da preparada é "+${ganhoPrepEsperado} ⭐ ★"`);
const prPos = teste.estadoPreparacao();
ok(!!prPos && prPos.bonusNoite === ganhoPrepEsperado - ganhoSemPrep,
  `o bônus do preparado soma no contador da noite (+${prPos && prPos.bonusNoite} ⭐, esperado ${ganhoPrepEsperado - ganhoSemPrep})`);
entregarTudo();
const bonusFinal = teste.estadoPreparacao().bonusNoite;
const resumoHtml = elementos['endStats'] ? elementos['endStats'].innerHTML : '';
ok(resumoHtml.includes(`★ Sonho preparado (+${bonusFinal} ⭐)`),
  `o resumo do fim de noite conta o preparado ("${resumoHtml.slice(0, 140)}…")`);
ok(teste.estadoPreparacao().preparado === null, 'o preparado expira no fim da noite');

// ---------- cenário 5: na Noite 3, sem preparar, não há bônus ----------
teste.novaNoite(3);
passo(5);
limparSorteios();
const alvoVelho = teste.forcarPedido('voar');
ok(!!alvoVelho, 'pedido de Voar forçado na Noite 3');
const entVelha = teste.entregarTipo('voar');
ok(!!entVelha && entVelha.ganho === ganhoSemPrep,
  `sem preparar, a entrega paga o valor normal (+${entVelha && entVelha.ganho} ⭐, esperado ${ganhoSemPrep} sem ×1,25)`);
ok(!!entVelha && !entVelha.msg.includes('Sonho Preparado'),
  'sem preparar, a mensagem não anuncia Sonho Preparado');
ok(teste.estadoPreparacao().bonusNoite === 0, 'sem preparar, o contador do bônus fica em 0');
// estado limpo no fim: o menu, sem temporizador pendente
teste.voltarMenu();
passo(3);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
