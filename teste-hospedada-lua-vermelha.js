// teste-hospedada-lua-vermelha.js — verifica a 🌕 Lua Vermelha (5º Evento
// Noturno Imprevisível) na versão HOSPEDADA (artifact entregador-de-sonhos-3d).
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-lua-vermelha.js (sai com código 0 se tudo passar)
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
(async () => {
let tentativas = 0;
while (!global.__gameBooted && tentativas++ < 300) { bombearRAF(1); await Promise.resolve(); }
if (!global.__gameBooted) { console.log('FAIL  jogo não iniciou (boot)'); process.exit(1); }
bombearRAF(3);

// ---------- verificações ----------
const falhas = [];
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
const teste = global.__jogoTeste;
ok(!!teste && typeof teste.estadoEvento === 'function', 'gancho estadoEvento exposto');
ok(typeof teste.posicionarComedorI === 'function', 'gancho posicionarComedorI exposto');
ok(typeof teste.estadoComedores === 'function', 'gancho estadoComedores exposto');
ok(typeof teste.entregarPrimeira === 'function', 'gancho entregarPrimeira exposto');
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function hexParaRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function corPerto(a, b, tol) { const A = hexParaRgb(a), B = hexParaRgb(b); return A.every((v, i) => Math.abs(v - B[i]) <= (tol || 1)); }
/* o céu que o jogador deveria ver agora: a paleta-base da noite
   interpolada para a alvorada pelo tanto de noite que já passou
   (o updatePlaying faz p=1-tempoRestante/duracao, pe=p^1.4, dk=pe*0.9).
   O lerp é feito com o próprio THREE do artifact — o THREE interpola
   no espaço linear (ColorManagement) e o getHexString converte de
   volta para sRGB, então interpolar os bytes na mão dá outro número. */
function ceuEsperado(base, ev) {
  const p = 1 - ev.tempoRestante / ev.duracao, dk = Math.pow(p, 1.4) * 0.9;
  const out = {};
  for (const k of ['top', 'mid', 'hor']) {
    out[k] = '#' + new THREE.Color(base[k]).lerp(new THREE.Color({ top: '#7a4a5e', mid: '#a86a58', hor: '#cf7a52' }[k]), dk).getHexString();
  }
  return out;
}
const CEU_NOITE = { top: '#0b1030', mid: '#14264a', hor: '#3a2a4a' };
const CEU_CHEIA = { top: '#141c48', mid: '#1d3260', hor: '#4a3550' };
const CEU_LV = { top: '#140a24', mid: '#3a1626', hor: '#7a2a30' };
function distHorizontal(e, j) { return Math.hypot(e.x - j.x, e.z - j.z); }
/* o céu é recalculado um quadro POR VEZ: no quadro em que o evento abre
   (ou expira), o céu ainda mostra a paleta anterior — só o quadro
   seguinte pinta (ou restaura) o domo. E um clarão de trovão (noites
   com chuva) clareia o céu por 0,9s, mais no horizonte que no topo.
   Por isso, antes de ler o céu: avança um quadro e espera o clarão
   apagar (o próximo só vem 25–60s depois, então a leitura é limpa). */
function esperarCeuLimpo() {
  passo(1);
  let g = 0;
  while (teste.estadoTrovao().nivel > 0 && g++ < 120) passo(1);
}

// ---------- código-fonte: o 5º evento existe e as divergências ficam ----------
ok(/var EVENTO_TIPOS=\['chuva','alfa','nevoeiro','meteoros','luaVermelha','semLua'\]/.test(gameSrc), 'sorteio com 6 tipos: chuva, alfa, nevoeiro, meteoros, luaVermelha, semLua');
ok(/EVENTO_TEMPO=\{chuva:25,alfa:35,nevoeiro:30,meteoros:25,luaVermelha:30,semLua:30\}/.test(gameSrc), 'Lua Vermelha dura 30s na tabela de tempos');
ok(/LUA_VERMELHA=\{duracao:30,velComedor:1\.3,multGanho:1\.5,luaCor:0xff6a4a,haloCor:0xff5a3c,luzCor:0xff9a80\}/.test(gameSrc), 'LUA_VERMELHA: 30s · Comedores ×1,3 · ganho ×1,5 · lua #ff6a4a · halo #ff5a3c · luz #ff9a80');
ok(/SKY_LV=\{top:new THREE\.Color\(0x140a24\),mid:new THREE\.Color\(0x3a1626\),hor:new THREE\.Color\(0x7a2a30\)\}/.test(gameSrc), 'paleta do céu vermelho: topo #140a24 · meio #3a1626 · horizonte #7a2a30 (o zênite continua índigo)');
ok((gameSrc.match(/\*lvVelF/g) || []).length === 9, `o fator da Lua Vermelha multiplica as 9 velocidades dos Comedores (pinça, patrulha ×2, perseguição ×3, busca ×2, flanco ×1 — o 9º uso é o flanco do Volúvel, do ciclo das Personalidades, que veio depois deste harness) — ${(gameSrc.match(/\*lvVelF/g) || []).length} usos`);
ok(gameSrc.includes("name==='gongo'") && gameSrc.includes('tone(98,0,1.2') && gameSrc.includes('tone(73.4,.15,1.2'), 'gongo grave: 98→73,4 Hz, cauda de 1,2s');
ok(html.includes('Chuva de Estrelas, Comedor Alfa, Nevoeiro Espesso, Chuva de Meteoros, Lua Vermelha ou Noite sem Lua'), 'a ajuda do menu lista os 6 eventos');
ok(html.includes('exceto a Lua Vermelha, que avisa na hora'), 'a ajuda anuncia a exceção da regra de ouro (a Lua Vermelha avisa)');
ok(html.includes('🌕 Lua Vermelha: a lua sangra por 30s'), 'a ajuda do menu explica a Lua Vermelha (30s, +50%, esconda-se)');
ok(gameSrc.includes("'juventude'") && gameSrc.includes('#b78bff'), 'divergências preservadas (juventude · cor da Festa)');

// ---------- Noite 1 sem evento · Noite 2 com sorteio de 6 tipos ----------
teste.novaNoite(1); passo(3);
let ev = teste.estadoEvento();
ok(ev.agendado === false && ev.sorteado === null, 'Noite 1: nenhum evento agendado');
teste.novaNoite(2); passo(2);
ev = teste.estadoEvento();
ok(ev.agendado === true && ['chuva', 'alfa', 'nevoeiro', 'meteoros', 'luaVermelha', 'semLua'].includes(ev.sorteado),
  `Noite 2: evento agendado e sorteado entre os 6 tipos (sorteado=${ev.sorteado})`);

// ---------- gatilho natural: força 'luaVermelha' e o anúncio diz risco E recompensa ----------
teste.sortearEvento('luaVermelha');
teste.definirTempoRestante(ev.duracao * 0.5);
passo(1);
ev = teste.estadoEvento();
ok(ev.ativo === true && ev.tipo === 'luaVermelha', 'o gatilho (55% restantes) abre a Lua Vermelha');
const toast = global.document.getElementById('toast').innerHTML;
ok(toast.includes('🌕') && toast.includes('Lua Vermelha') && toast.includes('mais rápido') && toast.includes('+50%'),
  `o anúncio diz o risco E a recompensa ("${toast.replace(/<[^>]+>/g, '')}")`);

// ---------- céu vermelho, lua/halo/luz vermelhos, chip com segundos ----------
// (o gatilho dispara com metade da noite já passada, então a alvorada já
// clareou o vermelho — compara-se com o lerp esperado, não com a paleta pura)
esperarCeuLimpo();
ev = teste.estadoEvento();
const espLV = ceuEsperado(CEU_LV, ev);
ok(corPerto(ev.ceuTopo, espLV.top) && corPerto(ev.ceuMeio, espLV.mid) && corPerto(ev.ceuHorizonte, espLV.hor),
  `céu vermelho no meio da noite (topo ${ev.ceuTopo} ≈ ${espLV.top} · meio ${ev.ceuMeio} ≈ ${espLV.mid} · horizonte ${ev.ceuHorizonte} ≈ ${espLV.hor})`);
ok(ev.nevoaCor === ev.ceuHorizonte, `a névoa segue o horizonte vermelho (névoa ${ev.nevoaCor})`);
ok(ev.luaCor === '#ff6a4a' && ev.luaHaloCor === '#ff5a3c' && ev.luzLuaCor === '#ff9a80',
  `lua #ff6a4a, halo #ff5a3c e luz da lua #ff9a80 (lua ${ev.luaCor} · halo ${ev.luaHaloCor} · luz ${ev.luzLuaCor})`);
ok(ev.velComedorMult === 1.3, `multiplicador de velocidade dos Comedores é 1,3 durante o evento (${ev.velComedorMult})`);
ok(ev.chip === 'flex' && ev.chipTexto.startsWith('🌕 Lua Vermelha'), `chip do HUD: "${ev.chipTexto}"`);
const segChip = parseInt((ev.chipTexto.match(/(\d+)s$/) || [])[1] || '0', 10);
ok(segChip >= 28 && segChip <= 30, `o chip mostra os segundos restantes (${segChip}s)`);

// ---------- 0 meshes novas: a lua sangra sem criar nada na cena ----------
teste.novaNoite(2); passo(3);
const malhasBase = teste.estadoLuzSonho().malhas;
teste.forcarEvento('luaVermelha'); passo(3);
const malhasLV = teste.estadoLuzSonho().malhas;
ok(malhasLV === malhasBase, `0 meshes novas com a Lua Vermelha (${malhasBase} → ${malhasLV})`);

// ---------- velocidade RELATIVA dos Comedores: mesma cena, com e sem o evento ----------
// (a perseguição real daqui é 8,4 u/s — não 10,6 dos arquivos — e a
// velocidade tem rampa suave (lerp), então mede-se a distância fechada
// em 60 frames, na horizontal, para o balanço vertical não poluir)
function medirFechamento(comLua) {
  teste.novaNoite(2); passo(2);
  teste.limparNuvens();
  teste.teleportar(0, 8, 0);
  teste.posicionarComedorI(0, 15, 0, 0, 'chase');
  if (comLua) teste.forcarEvento('luaVermelha');
  passo(1);
  let c0 = teste.estadoComedores().lista[0];
  const j0 = teste.estadoEvento().jogador;
  const d0 = distHorizontal(c0, j0);
  passo(60);
  let c1 = teste.estadoComedores().lista[0];
  const j1 = teste.estadoEvento().jogador;
  const d1 = distHorizontal(c1, j1);
  return { d0, d1, fechado: d0 - d1, estado: c1.estado };
}
const semLV = medirFechamento(false);
ok(semLV.estado === 'chase', `sem o evento o Comedor fica em perseguição durante a medida (estado=${semLV.estado})`);
const comLV = medirFechamento(true);
ok(comLV.estado === 'chase', `com o evento o Comedor fica em perseguição durante a medida (estado=${comLV.estado})`);
const razao = comLV.fechado / semLV.fechado;
ok(razao >= 1.15 && razao <= 1.45,
  `Comedores 30% mais rápidos: fecharam ${semLV.fechado.toFixed(2)}u sem o evento e ${comLV.fechado.toFixed(2)}u com ele (razão ${razao.toFixed(2)}, esperada 1,15–1,45)`);

// ---------- entrega +50% exata: 15 → 23 ⭐, com contadores e popup ----------
// (as duas entregas são as PRIMEIRAS de noites frescas: a 2ª entrega da
// noite teria +2 de combo e poluiria a conta; a câmera assenta 30 frames
// antes de entregar, para o popup não nascer atrás dela)
function noiteDeEntrega(comLua) {
  teste.novaNoite(2); passo(30);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
  // a casa que o entregarPrimeira vai escolher é a primeira ativa com
  // pedido na ordem do bairro — voa para 15u ao NORTE dela (o jogador
  // nasce olhando para o sul, +z, em direção à Agência: a casa precisa
  // estar ao sul dele para o popup nascer na frente da câmera — o popup
  // nasce NA CASA, não no jogador; entregar à distância, com a casa
  // atrás da câmera, descarta o popup)
  const casas = teste.estadoColisao().casas;
  const alvo = casas.find(c => c.ativo && c.sonho);
  if (alvo) { teste.teleportar(alvo.x, 8, alvo.z - 15); passo(30); }
  if (comLua) teste.forcarEvento('luaVermelha');
  passo(1);
  const antes = teste.moedas();
  const r = teste.entregarPrimeira();
  return { ganho: r.ganho, entregue: r.entregue, antes, depois: teste.moedas() };
}
const controle = noiteDeEntrega(false);
ok(controle.entregue === true && controle.ganho === 15 && controle.depois === controle.antes + 15,
  `entrega de controle na Noite 2: 15 ⭐ (${controle.antes} → ${controle.depois})`);
const comLua = noiteDeEntrega(true);
ok(comLua.entregue === true && comLua.ganho === 23 && comLua.depois === comLua.antes + 23,
  `entrega na Lua Vermelha: 15 → 23 ⭐ (+50% exatos, ${comLua.antes} → ${comLua.depois})`);
ev = teste.estadoEvento();
ok(ev.lvEntregas === 1 && ev.lvBonus === 8, `contadores da noite: 1 entrega e +8 ⭐ de bônus (entregas=${ev.lvEntregas}, bônus=${ev.lvBonus})`);
const camada = global.document.getElementById('floatLayer');
const popup = camada.children.find(c => (c.textContent || '') === '+23 ⭐') || null;
ok(!!popup, `popup '+23 ⭐' nasceu na camada de números flutuantes (${popup ? 'achado' : 'nenhum'})`);

// ---------- gongo: +1 na abertura; com sons off, não conta (mas o evento paga) ----------
const gongoAntes = teste.estadoEvento().lvSom;
teste.novaNoite(2); passo(2);
teste.forcarEvento('luaVermelha');
ok(teste.estadoEvento().lvSom === gongoAntes + 1, `o gongo tocou na abertura da Lua Vermelha (gongos=${teste.estadoEvento().lvSom})`);
teste.novaNoite(2); passo(2);
teste.definirSons(false);
const gongoOff = teste.estadoEvento().lvSom;
teste.forcarEvento('luaVermelha');
ev = teste.estadoEvento();
ok(ev.ativo === true && ev.lvSom === gongoOff, 'com sons desligados o evento abre, mas o gongo não conta');
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
const moedasOff = teste.moedas();
const rOff = teste.entregarPrimeira();
/* o ganho PURO é 23 ⭐; o saldo pode subir mais que isso (o bônus de
   título entra no saldo por outro caminho na mesma entrega — o gancho
   devolve o ganho puro justamente por isso) */
ok(rOff.ganho === 23 && teste.moedas() >= moedasOff + 23,
  `com sons desligados a entrega na Lua Vermelha paga +23 ⭐ puros (ganho=${rOff.ganho}, saldo ${moedasOff} → ${teste.moedas()})`);
teste.definirSons(true);

// ---------- pausa e modo foto congelam o relógio, o céu e a lua ----------
teste.novaNoite(2); passo(2);
teste.forcarEvento('luaVermelha'); passo(1);
const congela = () => { const e = teste.estadoEvento(); return JSON.stringify({ t: e.t, topo: e.ceuTopo, lua: e.luaCor, chip: e.chipTexto }); };
const antesPausa = congela();
teste.pausar(); bombearRAF(30);
ok(congela() === antesPausa, 'na PAUSA o relógio da Lua Vermelha, o céu e a lua congelam');
teste.retomar();
teste.entrarFoto(); bombearRAF(20);
ok(congela() === antesPausa, 'no MODO FOTO o relógio da Lua Vermelha, o céu e a lua congelam');
teste.sairFoto();

// ---------- fim natural (30s): restaura céu, lua, halo, luz e apaga o chip ----------
let guarda = 0;
while (teste.estadoEvento().ativo && guarda++ < 70) passo(1, 0.5);
esperarCeuLimpo();
ev = teste.estadoEvento();
const espNoite = ceuEsperado(CEU_NOITE, ev);
ok(ev.ativo === false && ev.chip === 'none' && ev.velComedorMult === 1,
  `a Lua Vermelha expirou sozinha (ativo=${ev.ativo}, chip=${ev.chip}, mult=${ev.velComedorMult})`);
ok(corPerto(ev.ceuTopo, espNoite.top) && corPerto(ev.ceuMeio, espNoite.mid) && corPerto(ev.ceuHorizonte, espNoite.hor),
  `o céu voltou ao da noite (topo ${ev.ceuTopo} ≈ ${espNoite.top} · meio ${ev.ceuMeio} ≈ ${espNoite.mid} · horizonte ${ev.ceuHorizonte} ≈ ${espNoite.hor})`);
ok(ev.luaCor === '#ffffff' && ev.luaHaloCor === '#ffd166' && ev.luzLuaCor === '#cdd8ff',
  `lua branca, halo dourado e luz azul de volta (lua ${ev.luaCor} · halo ${ev.luaHaloCor} · luz ${ev.luzLuaCor})`);

// ---------- Noite 4: lua cheia + Lua Vermelha — o vermelho passa por cima ----------
teste.novaNoite(4); passo(30);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
const mCheia = teste.moedas();
const rCheia = teste.entregarPrimeira();
/* o ganho PURO é 23 ⭐; o saldo pode subir mais que isso (o bônus de
   título entra no saldo por outro caminho na mesma entrega — o gancho
   devolve o ganho puro justamente por isso, como na seção de sons) */
ok(rCheia.ganho === 23 && teste.moedas() >= mCheia + 23,
  `regressão da lua cheia: sem Lua Vermelha a entrega da Noite 4 vale 23 ⭐ (15 × 1,5, ${mCheia} → ${teste.moedas()})`);
teste.novaNoite(4); passo(2);
teste.forcarEvento('luaVermelha'); passo(2);
esperarCeuLimpo();
ev = teste.estadoEvento();
const espLV4 = ceuEsperado(CEU_LV, ev);
ok(corPerto(ev.ceuTopo, espLV4.top) && corPerto(ev.ceuHorizonte, espLV4.hor),
  `na Noite 4 o céu vermelho passa por cima da lua cheia (topo ${ev.ceuTopo} ≈ ${espLV4.top} · horizonte ${ev.ceuHorizonte} ≈ ${espLV4.hor})`);
ok(ev.luaCor === '#ff6a4a' && Math.abs(ev.luaEscala - 1.6) < 0.01,
  `a lua sangra mas continua grande: cor ${ev.luaCor}, escala ${ev.luaEscala} (lua cheia)`);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
const m45 = teste.moedas();
const r45 = teste.entregarPrimeira();
ok(r45.ganho === 35 && teste.moedas() >= m45 + 35,
  `lua cheia E Lua Vermelha: 15 × 1,5 = 23, +50% = 35 ⭐ (${m45} → ${teste.moedas()})`);
ev = teste.estadoEvento();
ok(ev.lvEntregas === 1 && ev.lvBonus === 12, `contadores na Noite 4: 1 entrega e +12 ⭐ de bônus (entregas=${ev.lvEntregas}, bônus=${ev.lvBonus})`);
guarda = 0;
while (teste.estadoEvento().ativo && guarda++ < 70) passo(1, 0.5);
esperarCeuLimpo();
ev = teste.estadoEvento();
const espCheia = ceuEsperado(CEU_CHEIA, ev);
ok(ev.ativo === false && ev.luaCor === '#ffffff' && Math.abs(ev.luaEscala - 1.6) < 0.01,
  `o fim do evento não tira a lua cheia: lua branca de novo, escala ${ev.luaEscala}`);
ok(corPerto(ev.ceuTopo, espCheia.top) && corPerto(ev.ceuHorizonte, espCheia.hor),
  `o céu voltou ao da lua cheia (topo ${ev.ceuTopo} ≈ ${espCheia.top} · horizonte ${ev.ceuHorizonte} ≈ ${espCheia.hor})`);

// ---------- resumo do fim de noite conta a Lua Vermelha ----------
teste.novaNoite(2); passo(30);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
teste.forcarEvento('luaVermelha'); passo(1);
teste.entregarPrimeira();
teste.fimDeNoite(true);
const resumo = teste.resumoNoiteHTML();
ok(resumo.includes('🌕 Lua Vermelha') && resumo.includes('1 entrega') && resumo.includes('(+8 ⭐)'),
  'o resumo da noite mostra "🌕 Lua Vermelha: 1 entrega (+8 ⭐)"');
ev = teste.estadoEvento();
ok(ev.ativo === false && ev.chip === 'none' && ev.luaCor === '#ffffff',
  'o fim de noite encerra a Lua Vermelha e restaura a lua (ativo=false, chip apagado, lua branca)');
teste.novaNoite(3); passo(2);
ev = teste.estadoEvento();
ok(ev.ativo === false && corPerto(ev.ceuTopo, ceuEsperado(CEU_NOITE, ev).top),
  'na noite seguinte o céu já nasce normal (a lua vermelha não vaza para a próxima noite)');

// ---------- Noite Infinita: onda 1 sem evento, onda 2 com; +23 nos pontos ----------
teste.iniciarInfinito(); passo(2);
ev = teste.estadoEvento();
ok(ev.agendado === false, 'Infinita, onda 1: nenhum evento agendado');
teste.irParaOndaInfinita(2); passo(30);
ev = teste.estadoEvento();
ok(ev.agendado === true, 'Infinita, onda 2: evento agendado');
// 🧰 Endurecido 2026-12-08 (flake ~1/5: o evento sorteado da onda 2
// podia já estar ativo na entrega do controle — Lua Vermelha paga 23,
// Nevoeiro 18 — e o controle esperava 15; o ganho 30 visto 2/10 vezes
// pelo builder é a mesma família: entrega sob evento sorteado. O
// controle agora espera o evento terminar antes de medir: o evento é
// sorteado (o check acima prova), mas a entrega é medida sem evento
// ativo — se ele ainda não começou, a entrega é imediata e nada muda;
// se já começou, a espera de até 35s cobre os 30s dele sem sair da
// onda (a onda dura 120s). Depois da espera, os bônus são limpos de
// novo e o estado do evento vai na mensagem, para um reaparecimento
// ser diagnosticável em vez de misterioso.
let guardaOnda2 = 0;
while (teste.estadoEvento().ativo && guardaOnda2++ < 70) passo(1, 0.5);
ev = teste.estadoEvento();
ok(ev.ativo === false, `Infinita, onda 2: nenhum evento ativo no controle (sorteado=${ev.sorteado})`);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
const ptsInf = teste.moedas();
const rInf = teste.entregarPrimeira();
ok(rInf.ganho === 15 && teste.moedas() === ptsInf + 15,
  `controle na Infinita, onda 2: entrega normal vale 15 pontos (${ptsInf} → ${teste.moedas()}, evento sorteado=${ev.sorteado})`);
teste.irParaOndaInfinita(3); passo(30);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
teste.forcarEvento('luaVermelha'); passo(1);
const ptsLV = teste.moedas();
const rLV = teste.entregarPrimeira();
ok(rLV.ganho === 23 && teste.moedas() === ptsLV + 23,
  `na Infinita a entrega na Lua Vermelha soma +23 nos pontos da corrida (${ptsLV} → ${teste.moedas()})`);
teste.fimInfinito();
const resumoInf = teste.resumoInfinitoHTML();
ok(resumoInf.includes('🌕 Lua Vermelha') && resumoInf.includes('1 entrega') && resumoInf.includes('(+8 ⭐)'),
  'o resumo da Infinita também conta a Lua Vermelha ("1 entrega (+8 ⭐)")');

// ---------- regressão rápida: os 4 eventos antigos continuam ----------
teste.novaNoite(2); passo(2);
teste.forcarEvento('chuva'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'chuva' && ev.miniEstrelas.length >= 1 && ev.chipTexto.startsWith('🌠 Chuva'),
  `Chuva de Estrelas segue viva (chip "${ev.chipTexto}", ${ev.miniEstrelas.length} estrelinha(s))`);
teste.novaNoite(2); passo(2);
teste.forcarEvento('alfa'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'alfa' && ev.chipTexto.startsWith('👹 Alfa'),
  `Comedor Alfa segue vivo (chip "${ev.chipTexto}")`);
teste.novaNoite(3); passo(2);
teste.forcarEvento('nevoeiro'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'nevoeiro' && ev.chipTexto.startsWith('🌫️ Nevoeiro') && ev.nevoaPerto === 10,
  `Nevoeiro Espesso segue vivo (chip "${ev.chipTexto}", névoa perto=${ev.nevoaPerto})`);
teste.novaNoite(2); passo(2);
teste.forcarEvento('meteoros'); passo(1);
ev = teste.estadoEvento();
ok(ev.tipo === 'meteoros' && ev.chipTexto.startsWith('☄️ Meteoros') && ev.metFragmentos.length === 1,
  `Chuva de Meteoros segue viva (chip "${ev.chipTexto}", ${ev.metFragmentos.length} fragmento)`);
teste.novaNoite(1); passo(1);
ev = teste.estadoEvento();
ok(ev.ativo === false && ev.chip === 'none' && ev.metRastrosVis === false, 'noite nova encerra qualquer evento e esconde rastros');

// ---------- resultado ----------
console.log('');
if (falhas.length) { console.log(`RESULTADO: ${falhas.length} FALHA(S)`); falhas.forEach(f => console.log(' - ' + f)); process.exit(1); }
console.log('RESULTADO: TUDO PASSOU');
process.exit(0);

})();
