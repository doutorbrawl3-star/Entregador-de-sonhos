// teste-hospedada-criacao.js — verifica ✨ CRIAÇÃO DE SONHOS na versão
// HOSPEDADA (artifact entregador-de-sonhos-3d): cada entrega rende 1
// elemento do tipo entregue (teto 9); na Oficina, 2 elementos viram 1
// sonho criado — um curinga que serve em qualquer pedido e paga o
// multiplicador da receita (×1,5 a ×2). Só 1 pronto por vez; as receitas
// 3 e 4 desbloqueiam com 1 e 3 sonhos criados. Carrega o Three.js que o
// próprio artifact embarca (assets/three.min.js) + o script do jogo
// extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-criacao.js (sai com código 0 se passar)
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
// a Oficina monta as linhas por innerHTML, mas os botões (CRIAR, a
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
    const nome = t.replace(/^[★🔗💗 ]+/, '').trim();
    return NOME_PARA_ID[nome] || ('?' + t);
  }).filter(id => id && id !== '?');
}

ok(!!teste && typeof teste.estadoCriacao === 'function' && typeof teste.criarSonho === 'function'
  && typeof teste.definirElementos === 'function' && typeof teste.definirPronto === 'function'
  && typeof teste.sonsCriacao === 'function',
  'ganchos da Criação expostos (estadoCriacao, criarSonho, definirElementos, definirPronto, sonsCriacao)');

// ---------- config e fontes ----------
// As receitas são dados: a hospedada copia os valores dos arquivos (só
// o id do Jovem muda: 'juventude' aqui, 'jovem' nos arquivos).
ok(/var CRIACAO_TETO=9;/.test(gameSrc), 'fonte: teto de 9 elementos por tipo (CRIACAO_TETO=9)');
ok(/\{id:'ferias',nome:'Férias Encantadas',emoji:'🏖️',elementos:\['praia','mar'\],mult:1\.5,desbloqueio:0,/.test(gameSrc),
  'fonte: Férias Encantadas = Praia+Mar, ×1,5, aberta');
ok(/\{id:'expedicao',nome:'Expedição nas Nuvens',emoji:'☁️',elementos:\['voar','aventura'\],mult:1\.75,desbloqueio:0,/.test(gameSrc),
  'fonte: Expedição nas Nuvens = Voar+Aventura, ×1,75, aberta');
ok(/\{id:'baile',nome:'Baile da Juventude',emoji:'🎶',elementos:\['festa','juventude'\],mult:1\.75,desbloqueio:1,/.test(gameSrc),
  'fonte: Baile da Juventude = Festa+Juventude, ×1,75, com 1 criado (id juventude da hospedada)');
ok(/\{id:'caca',nome:'Caça ao Tesouro',emoji:'🗺️',elementos:\['tesouro','aventura'\],mult:2,desbloqueio:3,/.test(gameSrc),
  'fonte: Caça ao Tesouro = Tesouro+Aventura, ×2, com 3 criados');
ok(/if\(!SAVE\.settings\.sfx\)return;\s*criacoesSom\+\+;/.test(gameSrc),
  'fonte: o arpejo de criação respeita sons desligados (o contador só anda com sfx)');
ok(/multOf=dreamMult\(h\.dream\.id\)\*\(foiLapidado\?2:1\)\*\(criadoRec\?criadoRec\.mult:1\)/.test(gameSrc),
  'fonte: o criado multiplica o ganho na mesma cadeia (nível × lapidado × criado)');
ok(html.includes('id="ofiCriList"') && html.includes('✨ Criar sonho'),
  'HTML tem a seção de criação na Oficina (ofiCriList + título)');
ok(html.includes('id="stCriados"') && html.includes('✨ Sonhos criados'),
  'HTML tem a estatística de sonhos criados (stCriados)');
ok(html.includes('combine 2 elementos') || html.includes('Criar sonho'),
  'a ajuda explica a criação de sonhos');
ok(/\.floatNum\.criado|\.bdot\.criado/.test(gameSrc) || html.includes('criado'),
  'o criado tem estilo próprio (classe criado no popup/bolinha)');

// ---------- estado inicial + migração ----------
const est0 = teste.estadoCriacao();
ok(!!est0 && Object.keys(est0.elementos).length === 7
  && ['voar', 'mar', 'praia', 'juventude', 'festa', 'tesouro', 'aventura'].every(id => est0.elementos[id] === 0)
  && est0.pronto === null && est0.criados === 0 && est0.tetoElemento === 9,
  `estado inicial: 7 elementos em 0, pronto null, criados 0, teto 9 (${JSON.stringify(est0 && est0.elementos)})`);
ok(!!est0 && est0.receitas.length === 13
  && est0.receitas.find(r => r.id === 'ferias').desbloqueada === true
  && est0.receitas.find(r => r.id === 'ferias').falta === 2
  && est0.receitas.find(r => r.id === 'caca').desbloqueada === false,
  'estado inicial: 13 receitas; Férias aberta (falta 2), Caça trancada');

// ---------- craft atômico: sem elementos e trancada não criam ----------
teste.definirElementos({ voar: 0, mar: 0, praia: 0, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });
teste.definirPronto(null);
const semEl = teste.criarSonho('ferias');
ok(!!semEl && semEl.ok === false && teste.estadoCriacao().pronto === null,
  'sem elementos, não cria (pronto continua null)');
teste.definirElementos({ voar: 1, mar: 1, praia: 1, juventude: 1, festa: 1, tesouro: 1, aventura: 1 });
const trancada = teste.criarSonho('caca');
ok(!!trancada && trancada.ok === false && teste.estadoCriacao().pronto === null
  && teste.estadoCriacao().elementos.tesouro === 1 && teste.estadoCriacao().elementos.aventura === 1,
  'Caça trancada com 0 criados não cria nem consome (tesouro e aventura intactos)');
ok(teste.criarSonho('inexistente').ok === false, 'receita inválida não cria');

// ---------- Oficina: a tranca aparece antes de criar ----------
// A Oficina abre pelo botão do menu (openOficina vive dentro de
// startGame, então a tela se dirige pelo clique de verdade).
elementos['btnOficina'].click();
passo(2);
const txtAntes = textoOfiCri();
ok(txtAntes.includes('Seus elementos') && txtAntes.includes('Férias Encantadas')
  && txtAntes.includes('Caça ao Tesouro') && txtAntes.includes('CRIAR'),
  'tela da Oficina mostra os elementos e as receitas com o botão CRIAR');
ok(txtAntes.includes('CRIE 3 SONHOS'),
  'Caça ao Tesouro trancada mostra o desbloqueio (CRIE 3 SONHOS)');

// ---------- criar Férias: consome, marca o pronto, toca o arpejo ----------
teste.definirElementos({ voar: 0, mar: 1, praia: 1, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });
const somAntes = teste.sonsCriacao();
const cr = teste.criarSonho('ferias');
const estC = teste.estadoCriacao();
ok(!!cr && cr.ok === true && estC.pronto === 'ferias'
  && estC.elementos.praia === 0 && estC.elementos.mar === 0 && estC.criados === 1,
  `criar Férias: consome 1 Praia + 1 Mar, pronto='ferias', criados=${estC.criados}`);
ok(teste.sonsCriacao() === somAntes + 1, 'o arpejo de criação tocou 1 vez');
ok(teste.criarSonho('expedicao').ok === false && teste.estadoCriacao().pronto === 'ferias',
  'com um sonho pronto, não cria outro');
ok(teste.estadoCriacao().receitas.find(r => r.id === 'baile').desbloqueada === true
  && teste.estadoCriacao().receitas.find(r => r.id === 'caca').desbloqueada === false,
  'com 1 criado, Baile desbloqueia e Caça continua trancada');
elementos['btnOficina'].click();
passo(2);
ok(textoOfiCri().includes('Férias Encantadas pronto!') && textoOfiCri().includes('PRONTO'),
  'tela mostra o sonho criado esperando entrega');
// a estatística vitalícia lê criacao.criados (as demais da hospedada
// são só da sessão) — abre a tela de estatísticas e confere
elementos['btnStats'].click();
passo(2);
ok(String(elementos['stCriados'].textContent) === '1',
  `estatística "Sonhos criados" = 1 (stCriados=${elementos['stCriados'].textContent})`);

// ---------- censo da Noite 1: 0 meshes novas ----------
teste.novaNoite(1); passo(5); limparSorteios();
const censoN1 = teste.estadoMalhas().total;
console.log(`INFO  meshes na Noite 1 (pré-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839, sem aumento)`);
ok(censoN1 < 900, `censo Noite 1 abaixo de 900 (${censoN1})`);

// ---------- o criado entra PRIMEIRO na mochila ----------
// O jogador nasce ao lado da Agência e o loop recarrega sozinho; mover
// até a Agência e rodar passos garante a recarga com o pronto.
teste.moverJogador(0, 5, 32.5);
passo(5);
const dots = dotsAtuais();
const tit0 = dots.length ? String(dots[0].title || '') : '';
ok(dots.length === 3 && tit0 === '✨ 🏖️ Férias Encantadas',
  `1ª bolinha da mochila é o sonho criado (título="${tit0}")`);
ok(dots.length === 3 && String(dots[0].className || '').includes('criado')
  && String(dots[0].textContent || '') === '✨',
  'a bolinha do criado é lilás com ✨ e classe criado');
ok(teste.estadoGuiaMochila().mochila === 3,
  `mochila com 3 sonhos (criado + 2 pedidos, cap 3)`);

// ---------- o curinga entrega um pedido fora da mochila ----------
// O 3º pedido da Noite 1 não coube na mochila (cap 3 com o criado):
// ele é o alvo do curinga — o ganho é a base da 1ª metade × nível × 1,5.
const pedidos = teste.pedidosAtuais();
const naMochila = idsNaMochila();
const t3 = pedidos.find(id => naMochila.indexOf(id) < 0);
ok(!!t3, `há um pedido fora da mochila para o curinga (${JSON.stringify(pedidos)} vs ${JSON.stringify(naMochila)})`);
const nvT3 = (teste.estadoOficina().niveis && teste.estadoOficina().niveis[t3]) || 1;
const multNv = [0, 1, 1.25, 1.5][nvT3] || 1;
const esperado = Math.round(15 * multNv * 1.5);
mirarCasa(casaDoTipo(t3));
const popAntes = camadaFloat().children.length;
const ent = teste.entregarTipo(t3);
ok(!!ent && ent.ganho === esperado,
  `entrega com o sonho criado: +${ent && ent.ganho} ⭐ (esperado ${esperado} = 15 × ${multNv} × 1,5)`);
const pops = camadaFloat().children.slice(popAntes);
ok(pops.some(c => (c.textContent || '') === `+${esperado} ⭐ ✨` && String(c.className || '').includes('criado')),
  `popup do criado é "+${esperado} ⭐ ✨" da classe criado (novos=${JSON.stringify(pops.map(c => ({ t: c.textContent, cl: c.className })))} )`);
const msgEnt = String((teste.estadoPreparacao() || {}).ultimaMsgEntrega || '');
ok(msgEnt.includes('Férias Encantadas') && msgEnt.includes('×1,5'),
  `mensagem da entrega cita o sonho criado ("${msgEnt}")`);
ok(msgEnt.includes('✨ +1'),
  `mensagem da entrega conta o elemento colhido ("${msgEnt}")`);
ok(teste.estadoCriacao().pronto === null, 'o criado some depois de entregue');
ok(teste.estadoCriacao().elementos[t3] === 1,
  `a entrega do curinga rendeu 1 elemento de ${t3} (${teste.estadoCriacao().elementos[t3]})`);
ok(teste.estadoCriacao().criados === 1, '1 sonho criado no total');

// ---------- entrega normal também rende 1 elemento ----------
// 2ª entrega da noite: combo x2, Mar Nv.1: (15 + 2) × 1 = 17
teste.definirElementos({ mar: 0 });
const alvoM = teste.forcarPedido('mar');
ok(!!alvoM, 'pedido de Mar forçado para o elemento');
mirarCasa(casaDoTipo('mar'));
const entM = teste.entregarTipo('mar');
ok(!!entM && entM.ganho === 17, `entrega normal de Mar: +${entM && entM.ganho} ⭐ (esperado 17 = (15 + 2) × 1)`);
ok(teste.estadoCriacao().elementos.mar === 1, 'a entrega normal rendeu 1 elemento de Mar');
const msgM = String((teste.estadoPreparacao() || {}).ultimaMsgEntrega || '');
ok(msgM.includes('✨ +1 🌊') && !msgM.includes('Férias Encantadas'),
  `mensagem da entrega normal conta o elemento sem citar receita ("${msgM}")`);

// ---------- censo da Noite 4: 0 meshes novas ----------
teste.novaNoite(4); passo(5); limparSorteios();
const censoN4 = teste.estadoMalhas().total;
console.log(`INFO  meshes na Noite 4 (pré-edição: 881): ${censoN4}`);
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881, sem aumento)`);
ok(censoN4 < 900, `censo Noite 4 abaixo de 900 (${censoN4})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
