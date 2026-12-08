// teste-hospedada-dorminhoco-dia.js — verifica 😴 DORMINHOCO DIURNO
// (Evolução Definitiva, Fase 1, fatia 3) na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d): de dia um morador dorme e quer um sonho —
// o jogador carrega só o sonho dele na Agência e entrega na janela
// (+15 ⭐ fixos, sem combo nem lua), e o morador acorda e acena. Sem
// passar pelo dia, a noite não tem dorminhoco — e o sonho dele nunca
// vaza para a noite nem para o menu. Carrega o Three.js que o próprio
// artifact embarca (assets/three.min.js) + o script do jogo extraído
// do index.html, com stubs de DOM/WebGL. Uso:
// node teste-hospedada-dorminhoco-dia.js (sai com código 0 se tudo passar)
// ATENÇÃO: a hospedada usa ids camelCase, diferentes dos arquivos:
// btnEndDay (VER O DIA), btnToShop (IR PARA A LOJA), diaChip, diaBarra,
// btnDiaNoite, btnDiaMenu, btnNextNight (COMEÇAR A NOITE na loja),
// scrMenu, btnContinue, hudCoins, btnDeliver, promptBar. O gatilho de
// perseguição é 16u e a Festa é #b78bff — nenhuma seção assume os
// valores dos arquivos. O ponto da janela é (h.pos.x, 3.4, h.pos.z) e
// a Agência fica em AGENCY_POS (0, 0, 32.5). A mochila se lê por
// estadoGuiaMochila().mochila; as moedas, por hudCoins; o contador de
// dorminhocos, por estadoMoradores().dorminhocos. Censo pré-edição:
// N1 833, N4 875 (< 900) — o marcador do dorminhoco reutiliza o
// orbe/feixe/anel da casa, sem malhas novas.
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
ok(typeof teste.voarAteDorminhoco === 'function',
  'gancho voarAteDorminhoco exposto na hospedada');

// ---------- config do dorminhoco no fonte + HTML + CSS ----------
ok(gameSrc.includes('dorminhoco:{recompensa:15,raioEntrega:7,raioAviso:20,cor:0x7ab8ff'),
  'config DIA.dorminhoco no fonte (+15 ⭐, raio 7u, aviso 20u, cor 0x7ab8ff)');
ok(gameSrc.includes("corCss:'#7ab8ff'"), 'cor CSS do dorminhoco no fonte (#7ab8ff)');
ok(html.includes('😴 Dorminhoco diurno') && html.includes('id="stDorminhocos"'),
  'a ajuda do menu explica o dorminhoco e a tela de estatísticas tem o card dele');
ok(html.includes('.floatNum.dorminhoco') && html.includes('#btnDeliver.dorminhoco'),
  'o CSS tem o popup azul e o botão ENTREGAR azul do dorminhoco');
ok(gameSrc.includes('dorminhocos:0') && gameSrc.includes('if(st.dorminhocos===undefined)st.dorminhocos=0;'),
  'o contador de dorminhocos existe no freshStats e na migração de saves antigos');

// ---------- helpers do dorminhoco ----------
const moedas = () => parseInt(String(elementos['hudCoins'].textContent), 10);
const mochila = () => teste.estadoGuiaMochila().mochila;
const dorminhocos = () => teste.estadoMoradores().dorminhocos || 0;
// os sonhos no fonte: id -> nome (a placa do dorminhoco escreve o nome
// em maiúsculo: '💤 LÚCIA · VOAR')
const nomeSonho = {};
[...gameSrc.matchAll(/\{id:'(voar|mar|praia|juventude|festa|tesouro|aventura)',name:'([^']+)'/g)]
  .forEach(m => { nomeSonho[m[1]] = m[2]; });
const entregarTudo = () => {
  const totalEnt = teste.estadoNoite().entregas;
  for (let k = 0; k < totalEnt; k++) { teste.entregarPrimeira(); passo(2); }
  esperarFimNoite();
};
// entra no dia pelo botão real, com o jogador longe de qualquer janela
// (a posição persiste do fim da noite — sem o teleporte a descoberta
// dos desejos dispararia sozinha nos primeiros frames)
function entrarNoDia() {
  teste.moverJogador(0, 12, 0);
  elementos['btnEndDay'].click();
  passo(3);
  const d = teste.estadoDia();
  ok(!!d && d.emDia, 'o dia começou (emDia=true)');
  return d;
}
// a Agência hospedada fica em AGENCY_POS (0, 0, 32.5); a recarga mede
// a distância horizontal (< 6.5u), então o teleporte a (0, 5, 32.5)
// põe o jogador dentro do raio
function voarAteAgencia() {
  teste.moverJogador(0, 5, 32.5);
  passo(3);
}

// ---------- cenário 1: Noite 1 → dia → entregar ao dorminhoco → Noite 2 ----------
teste.novaNoite(1);
passo(5);
const censoN1 = malhas();
console.log(`INFO  meshes na Noite 1 (pré-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839)`);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const dorAntes = dorminhocos();
const moedasAntesDor = moedas();
entrarNoDia();
const dd1 = teste.estadoDia();
ok(!!dd1 && !!dd1.dorminhoco, 'o dia sorteia um dorminhoco');
ok(!!dd1 && !!dd1.dorminhoco && dd1.dorminhoco.casa >= 0 && dd1.dorminhoco.casa < 8, 'a casa do dorminhoco é uma das 8');
const des1 = teste.estadoDesejosDia();
ok(!!dd1 && !!des1 && !!dd1.dorminhoco && !des1.lista.some(d => d.casa === dd1.dorminhoco.casa), 'o dorminhoco não é uma casa de desejo');
ok(!!dd1 && !!dd1.dorminhoco && !!dd1.dorminhoco.marcador, 'o marcador do dorminhoco existe (orbe visível)');
ok(!!dd1 && !!dd1.dorminhoco && !!dd1.dorminhoco.placa && dd1.dorminhoco.placa.includes('💤') && dd1.dorminhoco.placa.includes(dd1.dorminhoco.tipoNome.toUpperCase()), `a placa diz o sonho ("${dd1 && dd1.dorminhoco ? dd1.dorminhoco.placa : 'sem placa'}")`);
ok(!!dd1 && !!dd1.chipDia && dd1.chipDia.texto.includes('😴 dormindo'), `o chip do dia conta o dorminhoco ("${dd1 && dd1.chipDia ? dd1.chipDia.texto : 'sem chip'}")`);
const mm1 = teste.estadoMinimapa();
ok(!!mm1 && mm1.dorminhoco === true, 'o minimapa marca o dorminhoco (ponto azul)');
ok(!!dd1 && dd1.btnEntregar === 'none', 'ENTREGAR escondido longe da janela do dorminhoco');
ok(!!dd1 && dd1.marcadores === 1 && dd1.pedidos === 0, `o único marcador do dia é o do dorminhoco (marcadores=${dd1 && dd1.marcadores}, pedidos=${dd1 && dd1.pedidos})`);
const censoDia = malhas();
ok(censoDia < 900, `censo do dia com o dorminhoco: ${censoDia} (< 900) — o marcador reutiliza o orbe da casa`);
// perto da janela, sem o sonho: o botão aparece e a dica manda voltar à Agência
ok(teste.voarAteDorminhoco(), 'voarAteDorminhoco teleporta para a janela do dorminhoco');
passo(3);
const dd2 = teste.estadoDia();
ok(!!dd2 && dd2.btnEntregar === '', 'ENTREGAR aparece perto da janela do dorminhoco');
ok(!!dd2 && !!dd2.dicaEntregar && dd2.dicaEntregar.visivel && dd2.dicaEntregar.texto.includes('Falta o sonho de'), `a dica diz que falta o sonho ("${dd2 && dd2.dicaEntregar ? dd2.dicaEntregar.texto : 'sem dica'}")`);
// ENTREGAR sem o sonho não entrega, não paga e não acorda ninguém
elementos['btnDeliver'].click();
passo(2);
ok(moedas() === moedasAntesDor, 'ENTREGAR sem o sonho não paga nada');
ok(elementos['toast'].innerHTML.includes('Você não tem o sonho'), 'sem o sonho, a mensagem manda voltar à Agência');
ok(!!teste.estadoDia().dorminhoco && !teste.estadoDia().dorminhoco.entregue, 'o dorminhoco continua dormindo');
ok(dorminhocos() === dorAntes, 'nenhum dorminhoco contado antes da entrega');
// na Agência a mochila carrega SÓ o sonho do dorminhoco
voarAteAgencia();
ok(mochila() === 1, 'a recarga do dia carrega 1 sonho (só o do dorminhoco)');
// de volta à janela, com o sonho: a dica convida e o botão fica azul
teste.voarAteDorminhoco();
passo(3);
const dd3 = teste.estadoDia();
ok(!!dd3 && !!dd3.dicaEntregar && dd3.dicaEntregar.visivel && dd3.dicaEntregar.texto.includes('💤') && dd3.dicaEntregar.texto.includes('ENTREGAR'), `com o sonho, a dica convida ("${dd3 && dd3.dicaEntregar ? dd3.dicaEntregar.texto : 'sem dica'}")`);
ok(elementos['btnDeliver'].classList.contains('dorminhoco'), 'o botão ENTREGAR fica azul perto do dorminhoco');
// entregar pelo botão: +15 ⭐ exatos, mochila vazia, marcador some
const acenosAntesDor = teste.estadoMoradores().acenos || 0;
elementos['btnDeliver'].click();
passo(3);
const dd4 = teste.estadoDia();
ok(!!dd4 && !!dd4.dorminhoco && dd4.dorminhoco.entregue, 'o dorminhoco acordou (entregue=true)');
ok(!!dd4 && !dd4.dorminhoco.marcador, 'o marcador sumiu depois da entrega');
ok(!!dd4 && moedas() === moedasAntesDor + 15, `a entrega paga +15 ⭐ exatos (${moedasAntesDor} -> ${moedas()})`);
ok(elementos['toast'].innerHTML.includes('acordou descansado') && elementos['toast'].innerHTML.includes('+15 ⭐'),
  `a mensagem celebra o descanso ("${elementos['toast'].innerHTML}")`);
ok(!!dd4 && !!dd4.chipDia && dd4.chipDia.texto.includes('😴 entregue'), 'o chip do dia marca entregue');
ok(!!dd4 && dd4.btnEntregar === 'none', 'ENTREGAR some depois da entrega');
ok(mochila() === 0, 'a mochila esvazia depois da entrega');
ok(dorminhocos() === dorAntes + 1, 'a estatística soma 1 dorminhoco');
ok(teste.estadoMoradores().acenos === acenosAntesDor + 1, 'o morador acordou e acenou (acenos +1)');
// o Espaço depois da entrega é silencioso (nada para entregar)
const toastPos = elementos['toast'].innerHTML;
tecla('Space');
passo(2);
ok(elementos['toast'].innerHTML === toastPos || elementos['toast'].innerHTML.includes('Essência da manhã'), `o Espaço depois da entrega é silencioso (antes="${toastPos}" depois="${elementos['toast'].innerHTML}") — a única troca legítima é o toast de uma essência da manhã que nasceu perto e foi colhida nos 2 quadros (posição aleatória, 2026-12-08); o Espaço não entregou nada nem reclamou`);
// COMEÇAR A NOITE: a noite não herda o dorminhoco nem o sonho dele
elementos['btnDiaNoite'].click();
// o pôr-do-sol leva 3,5s: espera-se ele terminar (não é mais um corte)
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
const n2 = teste.estadoNoite();
ok(!!n2 && n2.noite === 2, 'COMEÇAR A NOITE começa a Noite 2');
ok(!!teste.estadoDia() && teste.estadoDia().dorminhoco === null, 'a noite não herda o dorminhoco');
ok(!!teste.estadoDia() && teste.estadoDia().btnEntregar === '', 'ENTREGAR de volta na noite');
ok(teste.estadoDesejosDia().noite === 2, 'os desejos da Noite 2 continuam lá (o dorminhoco não os tocou)');
entregarTudo();

// ---------- cenário 2: dia sem entregar → MENU → o sonho não vaza ----------
const d2a = teste.estadoDia();
ok(!!d2a && d2a.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 2 (botaoDia=${d2a && d2a.botaoDia})`);
entrarNoDia();
const dd5 = teste.estadoDia();
ok(!!dd5 && !!dd5.dorminhoco && !dd5.dorminhoco.entregue && !!dd5.dorminhoco.marcador, 'o segundo dia sorteia outro dorminhoco (com marcador)');
ok(!!dd5 && !!dd5.chipDia && dd5.chipDia.texto.includes('😴 dormindo'), 'o chip do segundo dia conta o dorminhoco');
voarAteAgencia();
ok(mochila() === 1, 'o segundo dia também carrega o sonho do dorminhoco');
elementos['btnDiaMenu'].click();
passo(3);
ok(mochila() === 0, 'sair do dia para o menu tira o sonho da mochila');
ok(!!teste.estadoDia() && teste.estadoDia().dorminhoco === null, 'o menu não guarda o dorminhoco');

// ---------- cenário 3: o aviso "chegue mais perto" a 12u da janela ----------
elementos['btnContinue'].click();
passo(5);
const n3 = teste.estadoNoite();
ok(!!n3 && n3.noite === 3, 'CONTINUAR abre a Noite 3');
entregarTudo();
entrarNoDia();
const dd6 = teste.estadoDia();
ok(!!dd6 && !!dd6.dorminhoco, 'o terceiro dia tem dorminhoco');
if (dd6 && dd6.dorminhoco && dd6.dorminhoco.janela) {
  const j = dd6.dorminhoco.janela;
  // 12u da janela, na direção da frente da casa: fora do raio 7u,
  // dentro do aviso 20u — o Espaço avisa, não entrega
  teste.moverJogador(j.x + j.frente.x * 12, j.y, j.z + j.frente.z * 12);
  passo(2);
  tecla('Space');
  passo(2);
  ok(elementos['toast'].innerHTML.includes('Chegue mais perto da janela'), 'a 12u, o Espaço avisa para chegar mais perto');
  ok(!!teste.estadoDia().dorminhoco && !teste.estadoDia().dorminhoco.entregue, 'a 12u, nada é entregue');
} else {
  ok(false, 'o terceiro dia tem dorminhoco com janela (para o teste de 12u)');
}
// os standalones não existem na hospedada — o código dela é o fonte
// estado limpo no fim da seção: o menu, sem temporizador pendente
teste.voltarMenu();
passo(3);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
