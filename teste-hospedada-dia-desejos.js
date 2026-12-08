// teste-hospedada-dia-desejos.js — verifica 🕵️ DESEJOS DA MANHÃ
// (Evolução Definitiva, Fase 1, fatia 2) na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d): de dia os moradores estão acordados no
// jardim com um balão 💭 (estado + sonho que querem hoje à noite); voar
// perto revela o desejo, descobrir todos paga +5 ⭐, e a noite seguinte
// HONRA os desejos — cada um vira um Pedido Especial na casa dele, com
// o tipo desejado. Sem passar pelo dia, a noite sorteia os especiais
// como sempre. Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL. Uso:
// node teste-hospedada-dia-desejos.js (sai com código 0 se tudo passar)
// ATENÇÃO: a hospedada usa ids camelCase, diferentes dos arquivos:
// btnEndDay (VER O DIA), btnToShop (IR PARA A LOJA), diaChip, diaBarra,
// btnDiaNoite, btnDiaMenu, btnNextNight (COMEÇAR A NOITE na loja),
// scrMenu, btnContinue, hudCoins. O gatilho de perseguição é 16u e a
// Festa é #b78bff — nenhuma seção assume os valores dos arquivos.
// As casas se leem por global.houses (.active, .dream.id, .special,
// .golden, .lightning); os especiais, por global.houses, porque a
// hospedada não tem gancho estadoEspeciais. Censo pré-edição: N1 833,
// N4 875 (< 900).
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
function tecla(codigo) { (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, repeat: false, preventDefault() {} })); }
function esperarFimNoite() {
  // a festa da Noite 4 dura 4,5s (duracaoFinal) — o passo usa dt fixo
  // de 1/60, então 20×10 passos (4s) não bastam; espera por estado,
  // com guarda larga (60×10 = 10s simulados), e os 40 frames finais
  // deixam o resumo pousar nos valores exatos
  for (let i = 0; i < 60 && teste.estadoCelebracao().ativa; i++) passo(10);
  passo(40);
}
function malhas() {
  const m = teste.estadoMalhas ? teste.estadoMalhas() : teste.estadoMeshes();
  return m.total;
}

ok(!!teste && typeof teste.estadoDia === 'function', 'gancho estadoDia exposto na hospedada');
ok(typeof teste.iniciarDia === 'function' && typeof teste.encerrarDia === 'function',
  'ganchos iniciarDia/encerrarDia expostos na hospedada');
// a config do dia se lê no fonte minificado da hospedada
// (o DIA/VISUAL não é global acessível por const de topo no script
// único da hospedada; a tabela é var DIA={nascerSeg:6,...} e o céu
// é var SKY_DAY={top:0x4f9fe0,...})
ok(gameSrc.includes('nascerSeg:6') && gameSrc.includes('luzAmbExtra:.45') && gameSrc.includes('luzSol:1.1'),
  'config DIA no fonte (transição 2s, luz ambiente +0.45, sol 1.1)');
ok(gameSrc.includes('SKY_DAY') && gameSrc.includes('0x4f9fe0') && gameSrc.includes('0x8ec8f0') && gameSrc.includes('0xffd9a0'),
  'céu de dia no fonte (topo #4f9fe0, meio #8ec8f0, horizonte #ffd9a0)');
ok(html.includes('☀️ O dia:') && html.includes('COMEÇAR A NOITE'),
  'a ajuda do menu explica o dia');
ok(html.includes('id="btnEndDay"') && html.includes('id="diaBarra"') && html.includes('id="diaChip"'),
  'index.html com o botão do dia, a barra do dia e o chip do dia');

// ---------- helpers dos desejos ----------
const moedas = () => parseInt(String(elementos['hudCoins'].textContent), 10);
// os sonhos no fonte: id -> nome (a placa do especial escreve o nome
// em maiúsculo: '💗 Ana · VOAR'). A hospedada não expõe houses (o
// script roda dentro de um fechamento), então os especiais se leem
// pelas placas: especial '💗 ', dourado '★ ', relâmpago '⚡ '
const nomeSonho = {};
[...gameSrc.matchAll(/\{id:'(voar|mar|praia|juventude|festa|tesouro|aventura)',name:'([^']+)'/g)]
  .forEach(m => { nomeSonho[m[1]] = m[2]; });
const placas = () => teste.estadoPlacas();
const especiais = () => placas().filter(p => p.texto && p.texto.startsWith('💗 '));
// a casa desejada virou especial com o tipo desejado (o prefixo '💗 '
// já prova que não é dourada '★ ' nem relâmpago '⚡ ')
const honraDesejo = d => {
  const p = especiais().find(s => s.casa === d.casa);
  return !!p && p.texto.includes('· ' + (nomeSonho[d.tipo] || '').toUpperCase());
};
const entregarTudo = () => {
  const total = teste.estadoNoite().entregas;
  for (let k = 0; k < total; k++) { teste.entregarPrimeira(); passo(2); }
  esperarFimNoite();
};
// entra no dia pelo botão real, com o jogador longe de qualquer jardim
// (a posição persiste do fim da noite — sem o teleporte a descoberta
// dispararia sozinha nos primeiros frames)
function entrarNoDia() {
  teste.moverJogador(0, 12, 0);
  // o dia mede o desenho de Nv.1 (3 essências — e as malhas delas
  // persistem nas noites seguintes): as entregas da noite pagaram XP e
  // o desafio do dia pode ter completado (+25) — fixar Nv.1 antes de entrar
  teste.definirNivel(1);
  elementos['btnEndDay'].click();
  passo(3);
  const d = teste.estadoDia();
  ok(!!d && d.emDia, 'o dia começou (emDia=true)');
  return d;
}

ok(typeof teste.estadoDesejosDia === 'function' && typeof teste.estadoMoradoresDia === 'function',
  'ganchos estadoDesejosDia/estadoMoradoresDia expostos na hospedada');
ok(gameSrc.includes('raioDescoberta:10') && gameSrc.includes('bonusTodos:5'),
  'config DESEJOS no fonte (raio 10u, bônus +5 ⭐)');
ok(gameSrc.includes("animado") && gameSrc.includes("cansado") && gameSrc.includes("preocupado"),
  'os 3 estados de humor no fonte (animado/cansado/preocupado)');
ok(gameSrc.includes("SONHO_EMOJI={voar:'🪽',mar:'🌊',praia:'🏖️',festa:'🎉',tesouro:'💎',juventude:'🌱',aventura:'🗺️'}"),
  'emoji de cada tipo de sonho no fonte (7 tipos)');
ok(html.includes('🕵️ Desejos da manhã:'), 'a ajuda do menu explica os desejos da manhã');
ok(html.includes('id="btnEndDay"'), 'o botão VER O DIA existe na hospedada');

// ---------- cenário 1: Noite 1 → dia → Noite 2 honra o desejo ----------
// histórias completas antes (3 capítulos × 8 moradores): descobrir um
// desejo no dia revela um capítulo, e uma história completando no meio
// pagaria +10 ⭐ e sujaria o check exato de moedas do cenário 2 — falha
// intermitente pré-existente (a recompensa é da história, não de missão);
// o definirXp(0) zera o XP pago pelas revelações e mantém o Nv.1
for (let mi = 0; mi < 8; mi++) { teste.revelarHistoria(mi); teste.revelarHistoria(mi); teste.revelarHistoria(mi); }
teste.definirXp(0);
teste.novaNoite(1);
passo(5);
const censoN1 = malhas();
console.log(`INFO  meshes na Noite 1 (pré-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839)`);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const d0 = teste.estadoDia();
ok(!!d0 && d0.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 1 (botaoDia=${d0 && d0.botaoDia})`);
entrarNoDia();
const des1 = teste.estadoDesejosDia();
ok(!!des1 && des1.noite === 2, `os desejos são da Noite 2 (noite=${des1 && des1.noite})`);
ok(!!des1 && des1.total === 1, `a Noite 2 tem 1 desejo (total=${des1 && des1.total})`);
ok(!!des1 && des1.descobertos === 0 && !des1.bonusPago,
  `nenhum desejo descoberto ao entrar (descobertos=${des1 && des1.descobertos}, bonusPago=${des1 && des1.bonusPago})`);
const mor1 = teste.estadoMoradoresDia();
ok(!!mor1 && mor1.quantidade === 1, `1 morador acordado no jardim (quantidade=${mor1 && mor1.quantidade})`);
ok(!!mor1 && mor1.moradores[0] && mor1.moradores[0].casa === des1.lista[0].casa,
  `o morador está no jardim da casa desejada (casa=${mor1 && mor1.moradores[0] && mor1.moradores[0].casa})`);
const distCentro = mor1.moradores.map(m => Math.hypot(m.x, m.z));
console.log(`INFO  distância do centro (0,0) aos moradores: ${distCentro.map(v => v.toFixed(1)).join(', ')}u`);
ok(distCentro.every(v => v > 10), `o centro do bairro está fora do raio de descoberta (${distCentro.map(v => v.toFixed(1)).join(', ')}u > 10u)`);
const d1 = teste.estadoDia();
ok(!!d1 && d1.chipDia && d1.chipDia.texto.includes('0/1 desejos'),
  `chip do dia conta 0/1 desejos ("${d1 && d1.chipDia && d1.chipDia.texto}")`);
const censoDia = malhas();
ok(censoDia < 900, `censo do dia com 1 morador: ${censoDia} (< 900)`);
const moedasAntes = moedas();
console.log(`INFO  moedas antes da descoberta: ${moedasAntes}`);
// voa até o morador: a descoberta é por proximidade horizontal ≤ 10u
teste.moverJogador(mor1.moradores[0].x, 12, mor1.moradores[0].z);
passo(3);
const des1b = teste.estadoDesejosDia();
ok(!!des1b && des1b.descobertos === 1, `o desejo foi revelado ao chegar perto (descobertos=${des1b && des1b.descobertos})`);
ok(!!des1b && des1b.bonusPago, 'descobrir todos os desejos pagou o bônus (bonusPago=true)');
ok(moedas() === moedasAntes + 5, `+5 ⭐ pagos na hora (${moedasAntes} -> ${moedas()})`);
// o toast escreve em innerHTML, não em textContent
ok(elementos['toast'].innerHTML.includes('quer um sonho de ' + nomeSonho[des1.lista[0].tipo] + ' hoje à noite!'),
  `a mensagem de descoberta nomeia o sonho certo ("${elementos['toast'].innerHTML}")`);
const d1b = teste.estadoDia();
ok(!!d1b && d1b.chipDia && d1b.chipDia.texto.includes('1/1 desejos'),
  `chip do dia conta 1/1 desejos ("${d1b && d1b.chipDia && d1b.chipDia.texto}")`);
// ficar no jardim não paga de novo
passo(30);
ok(moedas() === moedasAntes + 5, `o bônus não paga duas vezes (${moedas()})`);
// a noite honra o desejo: a casa desejada vira Pedido Especial do tipo
const desejo1 = des1.lista[0];
elementos['btnDiaNoite'].click();
// o pôr-do-sol leva 3,5s: espera-se ele terminar (não é mais um corte)
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
const n2 = teste.estadoNoite();
ok(!!n2 && n2.noite === 2, `a Noite 2 começou (noite=${n2 && n2.noite})`);
ok(teste.estadoMoradoresDia().quantidade === 0, 'os moradores do dia sumiram na noite');
const esp2 = especiais();
ok(esp2.length === 1, `a Noite 2 tem exatamente 1 especial (total=${esp2.length})`);
ok(honraDesejo(desejo1),
  `o especial é a casa desejada, com o tipo desejado (placa="${(esp2.find(s => s.casa === desejo1.casa) || {}).texto}", esperado casa ${desejo1.casa} · ${nomeSonho[desejo1.tipo].toUpperCase()})`);
ok(placas().find(p => p.casa === desejo1.casa).texto.startsWith('💗 '),
  'a placa da casa desejada é de especial (💗), não dourada (★) nem relâmpago (⚡)');
ok(n2.entregas === 5, `a Noite 2 tem 5 entregas (entregas=${n2 && n2.entregas})`);
entregarTudo();

// ---------- cenário 2: Noite 2 → dia (2 desejos) → descobre só 1 → MENU → CONTINUAR Noite 3 ----------
const d2a = teste.estadoDia();
ok(!!d2a && d2a.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 2 (botaoDia=${d2a && d2a.botaoDia})`);
entrarNoDia();
const des2 = teste.estadoDesejosDia();
ok(!!des2 && des2.noite === 3, `os desejos são da Noite 3 (noite=${des2 && des2.noite})`);
ok(!!des2 && des2.total === 2, `a Noite 3 tem 2 desejos (total=${des2 && des2.total})`);
ok(!!des2 && des2.lista[0].tipo !== des2.lista[1].tipo, `os 2 desejos têm tipos distintos (${des2 && des2.lista.map(d => d.tipo).join(' × ')})`);
ok(!!des2 && des2.lista[0].casa !== des2.lista[1].casa, `os 2 desejos são de casas distintas (casas ${des2 && des2.lista.map(d => d.casa).join(' e ')})`);
const mor2 = teste.estadoMoradoresDia();
ok(!!mor2 && mor2.quantidade === 2, `2 moradores acordados no jardim (quantidade=${mor2 && mor2.quantidade})`);
const d2b = teste.estadoDia();
ok(!!d2b && d2b.chipDia && d2b.chipDia.texto.includes('0/2 desejos'),
  `chip do dia conta 0/2 desejos ("${d2b && d2b.chipDia && d2b.chipDia.texto}")`);
const moedasAntes2 = moedas();
teste.moverJogador(mor2.moradores[0].x, 12, mor2.moradores[0].z);
passo(3);
const des2b = teste.estadoDesejosDia();
ok(!!des2b && des2b.descobertos === 1, `só 1 dos 2 desejos foi revelado (descobertos=${des2b && des2b.descobertos})`);
ok(!!des2b && !des2b.bonusPago, 'sem bônus quando falta desejo para descobrir');
ok(moedas() === moedasAntes2, `sem bônus, as moedas não mudam (${moedasAntes2} -> ${moedas()})`);
// sair do dia pelo MENU mantém os desejos (inclusive o não descoberto)
teste.moverJogador(0, 12, 0);
passo(3);
elementos['btnDiaMenu'].click();
passo(3);
ok(teste.estadoMoradoresDia().quantidade === 0, 'sair do dia pelo MENU remove os moradores');
const des2c = teste.estadoDesejosDia();
ok(!!des2c && des2c.noite === 3 && des2c.total === 2 && des2c.descobertos === 1,
  `os desejos sobrevivem ao menu (noite=${des2c && des2c.noite}, total=${des2c && des2c.total}, descobertos=${des2c && des2c.descobertos})`);
elementos['btnContinue'].click();
passo(5);
const n3 = teste.estadoNoite();
ok(!!n3 && n3.noite === 3, `a Noite 3 começou pelo CONTINUAR (noite=${n3 && n3.noite})`);
const esp3 = especiais();
ok(esp3.length === 2, `a Noite 3 tem exatamente 2 especiais (total=${esp3.length})`);
const honrados = des2.lista.every(d => honraDesejo(d));
ok(honrados, `os 2 desejos viraram os 2 especiais, com os tipos desejados (${esp3.map(s => 'casa ' + s.casa + ': ' + s.texto).join(' | ')})`);
ok(n3.entregas === 6, `a Noite 3 tem 6 entregas (entregas=${n3 && n3.entregas})`);
entregarTudo();

// ---------- cenário 3: pular o dia → Noite 4 sorteia os especiais como sempre ----------
const d3a = teste.estadoDia();
ok(!!d3a && d3a.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 3 (botaoDia=${d3a && d3a.botaoDia})`);
elementos['btnToShop'].click();
passo(3);
// o censo da Noite 4 mede o desenho de Nv.1 (3 segredos): as entregas
// desta seção já pagaram XP demais (Nv.5 esconde 4 segredos, +2 malhas)
// — fixar Nv.1 antes da noite começar (os segredos nascem no início dela)
teste.definirNivel(1);
elementos['btnNextNight'].click();
passo(5);
const n4 = teste.estadoNoite();
ok(!!n4 && n4.noite === 4, `a Noite 4 começou pela loja, sem passar pelo dia (noite=${n4 && n4.noite})`);
const esp4 = especiais();
ok(esp4.length === 2, `a Noite 4 tem 2 especiais sorteados (total=${esp4.length})`);
const des4 = teste.estadoDesejosDia();
ok(!!des4 && des4.noite === 3, `sem passar pelo dia, os desejos continuam amarrados à Noite 3 (noite=${des4 && des4.noite}) — a Noite 4 não os aplicou`);
ok(n4.entregas === 8, `a Noite 4 tem 8 entregas (entregas=${n4 && n4.entregas})`);
entregarTudo();
const dF = teste.estadoDia();
ok(!!dF && dF.botaoDia === 'none', `depois da Noite 4 o botão do dia não aparece (botaoDia=${dF && dF.botaoDia})`);
const censoN4 = malhas();
console.log(`INFO  meshes na Noite 4 (pré-edição: 881): ${censoN4}`);
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881)`);
ok(censoN4 < 900, `meshes na cena com os desejos: ${censoN4} (< 900)`);
// estado limpo no fim da seção: o menu, sem temporizador pendente
teste.voltarMenu();
passo(3);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
