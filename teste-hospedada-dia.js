// teste-hospedada-dia.js — verifica ☀️ O DIA NASCE (Evolução Definitiva,
// Fase 1, fatia 1) na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// depois de completar as Noites 1–3 da campanha, o resumo oferece
// "☀️ VER O DIA" e o bairro amanhece: céu diurno, sol, lua e estrelas
// escondidas, luz ambiente cheia, sem Comedores, sem pedidos, sem
// relógio e sem eventos — o jogador voa livre até tocar em
// "🌙 COMEÇAR A NOITE" (começa a próxima noite) ou "🏠 MENU". O dia
// não aparece na derrota nem depois da Noite 4, o fluxo da noite e o
// save não mudam, a pausa e o modo foto tratam o dia, Espaço/X são
// não-op nele. Carrega o Three.js que o próprio artifact embarca
// (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL. Uso:
// node teste-hospedada-dia.js (sai com código 0 se tudo passar)
// ATENÇÃO: a hospedada usa ids camelCase, diferentes dos arquivos:
// btnEndDay (VER O DIA), btnToShop (IR PARA A LOJA), diaChip, diaBarra,
// btnDiaNoite, btnDiaMenu, scrPause, pausaSub, btnPauseRetry, scrMenu,
// btnContinue, btnPhoto, timerBar, btnDeliver, hudNoite. O gatilho de
// perseguição é 16u e a Festa é #b78bff — nenhuma seção assume os
// valores dos arquivos. Censo pré-edição: N1 833, N4 875 (< 900).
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
  'config DIA no fonte (nascer 6s, luz ambiente +0.45, sol 1.1)');
ok(gameSrc.includes('SKY_DAY') && gameSrc.includes('0x4f9fe0') && gameSrc.includes('0x8ec8f0') && gameSrc.includes('0xffd9a0'),
  'céu de dia no fonte (topo #4f9fe0, meio #8ec8f0, horizonte #ffd9a0)');
ok(html.includes('☀️ O dia:') && html.includes('COMEÇAR A NOITE'),
  'a ajuda do menu explica o dia');
ok(html.includes('id="btnEndDay"') && html.includes('id="diaBarra"') && html.includes('id="diaChip"'),
  'index.html com o botão do dia, a barra do dia e o chip do dia');

// ---------- cenário 1: Noite 1 → dia → Noite 2 ----------
teste.novaNoite(1);
passo(5);
const censoN1 = malhas();
console.log(`INFO  meshes na Noite 1 (pré-edição: 839): ${censoN1}`);
ok(censoN1 === 839, `censo Noite 1: ${censoN1} meshes (esperado 839)`);
// o Pó na hospedada é contado direto: definirPo(n) põe n usos em
// G.powder (nos arquivos, definirPo(2) é o NÍVEL 2, que dá 1 uso —
// divergência de gancho, não do jogo). 1 uso basta para o teste do X.
const usosPoAntes = teste.definirPo(1);
ok(usosPoAntes === 1, `Pó com 1 uso para o teste do dia (usos=${usosPoAntes})`);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const d0 = teste.estadoDia();
ok(!!d0 && d0.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 1 (botaoDia=${d0 && d0.botaoDia})`);
ok(!!d0 && elementos['btnToShop'].textContent === 'IR PARA A LOJA',
  'o botão normal (IR PARA A LOJA) continua lá — o dia não o substitui');
ok(!!d0 && d0.saveNoite === 2, `o save já avançou para a Noite 2 (saveNoite=${d0 && d0.saveNoite})`);
// entra no dia pelo botão real (o caminho do jogador, não o gancho)
// o dia mede o desenho de Nv.1 (3 essências — e as malhas delas
// persistem nas noites seguintes): as entregas da noite pagaram XP e o
// desafio do dia pode ter completado (+25) — fixar Nv.1 antes de entrar
teste.definirNivel(1);
elementos['btnEndDay'].click();
passo(3);
// 😴 o botão ENTREGAR existe no dia para o dorminhoco: o jogador
// termina a noite na última janela entregue, que pode ser a casa
// dele — o check de "escondido" só vale longe da janela, então o
// jogador vai para o canto oposto à casa dele antes de medir
const d1j = teste.estadoDia().dorminhoco;
const cantoD1 = d1j && d1j.janela && d1j.janela.frente.x > 0 ? [-60, -40] : [60, 40];
teste.moverJogador(cantoD1[0], 12, cantoD1[1]);
passo(2);
const d1 = teste.estadoDia();
ok(!!d1 && d1.emDia, 'o dia começou (emDia=true)');
ok(!!d1 && d1.jogando, 'o dia é jogável (jogando=true)');
ok(!!d1 && d1.solVisivel, 'o sol acendeu no dia');
ok(!!d1 && !d1.luaVisivel && !d1.haloVisivel, 'a lua e o halo se esconderam no dia');
ok(!!d1 && d1.estrelasA === 0 && d1.estrelasB === 0, 'as estrelas apagaram no dia');
ok(!!d1 && d1.comedores === 0, 'sem Comedores no dia');
ok(!!d1 && d1.pedidos === 0 && d1.marcadores === (d1.dorminhoco ? 1 : 0), `sem pedidos no dia — o único marcador é o do dorminhoco (marcadores=${d1 && d1.marcadores})`);
ok(!!d1 && d1.chipDia && d1.chipDia.visivel && d1.chipDia.texto.includes('Dia'), `chip do dia visível ("${d1 && d1.chipDia && d1.chipDia.texto}")`);
ok(!!d1 && d1.barraDia === 'flex', 'barra do dia visível (COMEÇAR A NOITE / MENU)');
ok(!!d1 && d1.tempoBar === 'none', 'barra de tempo escondida no dia');
ok(!!d1 && d1.btnEntregar === 'none', 'botão ENTREGAR escondido no dia');
ok(!!d1 && d1.hudNoite === '☀️ Dia', `HUD mostra ☀️ Dia (hudNoite="${d1 && d1.hudNoite}")`);
ok(!!d1 && d1.anelVisivel === false, 'anel da zona segura escondido no dia');
ok(!!d1 && d1.setaVisivel === false, 'seta-guia escondida no dia');
// o dia não soma meshes: o sol é um sprite (0 meshes) e os Comedores
// e os marcadores saíram — o censo do dia fica dentro do teto
const censoDia = malhas();
ok(censoDia < 900, `censo do dia: total ${censoDia} (< 900)`);
// o céu de dia: kCeu desce de ~1 (alvorada da festa) para 0 em 6s
// (DIA.nascerSeg) — o sol nasce junto no mesmo ritmo
passo(400);
const d2 = teste.estadoDia();
ok(!!d2 && d2.kCeu === 0, `o céu terminou de amanhecer (kCeu=${d2 && d2.kCeu})`);
ok(!!d2 && d2.ceu && d2.ceu.topo === '#4f9fe0' && d2.ceu.meio === '#8ec8f0' && d2.ceu.horizonte === '#ffd9a0',
  `céu de dia: topo ${d2 && d2.ceu && d2.ceu.topo}, meio ${d2 && d2.ceu && d2.ceu.meio}, horizonte ${d2 && d2.ceu && d2.ceu.horizonte} (esperado #4f9fe0/#8ec8f0/#ffd9a0)`);
ok(!!d2 && d2.luzAmb === 1.1, `luz ambiente cheia no dia (luzAmb=${d2 && d2.luzAmb})`);
ok(!!d2 && d2.luzLua && d2.luzLua.cor === '#fff2cc' && d2.luzLua.intensidade === 1.1,
  `a luz da lua virou sol no dia (cor=${d2 && d2.luzLua && d2.luzLua.cor}, intensidade=${d2 && d2.luzLua && d2.luzLua.intensidade})`);
// o dia soma no máximo 6 meshes: até 2 moradores dos Desejos da
// manhã (3 meshes cada — corpo, cabeça, cabelo; o balão é sprite, 0
// meshes). O censo do dia fica abaixo do da noite que o gerou + 6
const censoDia2 = malhas();
ok(censoDia2 <= censoN1 + 6, `o dia soma no máximo os moradores dos desejos (${censoDia2} <= Noite 1 ${censoN1} + 6)`);
// o cronômetro não anda no dia (o dia não tem prazo)
const tempoAntes = d2.tempoRestante;
passo(60);
const d3 = teste.estadoDia();
ok(!!d3 && d3.tempoRestante === tempoAntes, `cronômetro parado no dia (${tempoAntes} -> ${d3 && d3.tempoRestante})`);
// o voo livre funciona no dia: o jogador voa com o joystick, acima dos telhados
// (na hospedada a posição sai de estadoVoo().jogador — estadoJogador
// só devolve visibilidade/modo, não a posição)
teste.moverJogador(0, 12, 0);
teste.definirRumo(Math.PI / 2);
teste.definirJoy(0, -1);
const jAntes = teste.estadoVoo().jogador;
passo(30);
const jDepois = teste.estadoVoo().jogador;
ok(!!jDepois && !!jAntes && jDepois.x > jAntes.x + 3, `o voo livre funciona no dia (x ${jAntes && jAntes.x.toFixed(1)} -> ${jDepois && jDepois.x.toFixed(1)})`);
teste.definirJoy(0, 0);
// o Espaço não entrega no dia (não há casa nem sonho) e o X não gasta
// o Pó (não há Comedor para congelar) — os dois são não-op no dia
tecla('Space');
passo(2);
const dEsp = teste.estadoDia();
ok(!!dEsp && dEsp.pedidos === 0 && dEsp.emDia, 'Espaço não entrega no dia (sem pedidos, ainda no dia)');
tecla('KeyX');
passo(2);
ok(!!teste.estadoPo() && teste.estadoPo().usos === usosPoAntes,
  `X não gasta o Pó no dia (usos=${teste.estadoPo() && teste.estadoPo().usos}, esperado ${usosPoAntes})`);
// a pausa no dia não tem noite para reiniciar: o botão some e o
// subtítulo fala do dia (a tecla P é o mesmo par do botão). As telas
// da hospedada abrem/fecham pela classe 'show', não por style.display.
tecla('KeyP');
passo(2);
ok(elementos['scrPause'].classList.contains('show'), 'a pausa abre no dia (tecla P)');
ok(elementos['btnPauseRetry'].style.display === 'none', 'REINICIAR some na pausa do dia');
ok(elementos['pausaSub'].textContent.includes('O dia está te esperando'),
  `subtítulo da pausa fala do dia ("${elementos['pausaSub'].textContent}")`);
tecla('KeyP');
passo(2);
ok(!elementos['scrPause'].classList.contains('show'), 'a pausa fecha no dia (tecla P de novo)');
ok(elementos['btnPauseRetry'].style.display === '', 'REINICIAR volta ao retomar do dia');
// o modo foto esconde a barra do dia e a devolve ao sair
elementos['btnPhoto'].click();
passo(2);
ok(elementos['diaBarra'].style.display === 'none', 'o modo foto esconde a barra do dia');
(docOuvintes.pointerdown || []).forEach(fn => fn({}));
passo(2);
ok(elementos['diaBarra'].style.display === 'flex', 'o modo foto devolve a barra do dia ao sair');
// sair do dia para a noite: COMEÇAR A NOITE começa a Noite 2 —
// o pôr-do-sol leva 3,5s, então espera-se ele terminar (não é mais
// um corte instantâneo)
elementos['btnDiaNoite'].click();
for (let i = 0; i < 400 && teste.estadoDia().emDia; i++) passo(10);
const n2 = teste.estadoNoite();
ok(!!n2 && n2.noite === 2, `COMEÇAR A NOITE começa a Noite 2 (noite=${n2 && n2.noite})`);
const d4 = teste.estadoDia();
ok(!!d4 && !d4.emDia, 'o dia terminou (emDia=false)');
ok(!!d4 && d4.solVisivel === false, 'o sol se pôs na Noite 2');
ok(!!d4 && d4.luaVisivel && d4.haloVisivel, 'a lua e o halo voltaram na Noite 2');
ok(!!d4 && d4.tempoBar === '', 'barra de tempo de volta na noite');
ok(!!d4 && d4.btnEntregar === '', 'botão ENTREGAR de volta na noite');
ok(!!d4 && d4.chipDia && !d4.chipDia.visivel, 'chip do dia sumiu na noite');
ok(!!d4 && d4.barraDia === 'none', 'barra do dia sumiu na noite');
ok(!!d4 && d4.anelVisivel === true, 'anel da zona segura de volta na noite');
// a lua da hospedada é #cdd8ff (DirectionalLight base, linha 2833 do
// fonte hospedado) — divergência pré-existente dos arquivos (#bdd7ff),
// preservada pela edição do dia, não causada por ela
ok(!!d4 && d4.luzLua && d4.luzLua.cor === '#cdd8ff', `a luz da lua voltou azul (cor=${d4 && d4.luzLua && d4.luzLua.cor})`);

// ---------- cenário 2: Noite 2 → dia → MENU → CONTINUAR na Noite 3 ----------
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const d5 = teste.estadoDia();
ok(!!d5 && d5.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 2 (botaoDia=${d5 && d5.botaoDia})`);
// mesmo fix do dia 1: 3 essências, não 4 (ver acima)
teste.definirNivel(1);
elementos['btnEndDay'].click();
passo(3);
ok(!!teste.estadoDia() && teste.estadoDia().emDia, 'o dia começou depois da Noite 2');
// a Noite 2 tem 1 Comedor (a Noite 1 não tem nenhum — o check de lá
// é vácuo): aqui o dia prova que remove os Comedores da noite
ok(!!teste.estadoDia() && teste.estadoDia().comedores === 0, 'sem Comedores no dia depois da Noite 2 (o dia remove o Comedor da noite)');
elementos['btnDiaMenu'].click();
passo(3);
const dM = teste.estadoDia();
ok(!!dM && !dM.emDia, 'sair do dia para o menu termina o dia');
ok(!!dM && dM.solVisivel === false, 'o sol se pôs ao sair para o menu');
ok(!!dM && dM.luaVisivel, 'a lua voltou no menu');
ok(!!dM && dM.ceu && dM.ceu.topo === '#0b1030', `o céu do menu é o da noite (topo=${dM && dM.ceu && dM.ceu.topo})`);
ok(!!dM && dM.saveNoite === 3, `o save guardou a Noite 3 (saveNoite=${dM && dM.saveNoite})`);
ok(elementos['scrMenu'].classList.contains('show'), 'o menu apareceu ao sair do dia');
// o CONTINUAR continua a campanha na Noite 3 (o dia não tocou no save)
elementos['btnContinue'].click();
passo(5);
ok(!!teste.estadoNoite() && teste.estadoNoite().noite === 3, `CONTINUAR começa a Noite 3 (noite=${teste.estadoNoite() && teste.estadoNoite().noite})`);

// ---------- cenário 3: na derrota não há dia; depois da Noite 4 também não ----------
teste.novaNoite(1);
passo(3);
teste.forcarTempo(0.05);
passo(10);
const dD = teste.estadoDia();
ok(!!dD && dD.botaoDia === 'none', `na derrota o botão do dia não aparece (botaoDia=${dD && dD.botaoDia})`);
// o texto "TENTAR DE NOVO" é HTML estático (o stub não lê o HTML):
// prova-se a derrota pela tela de game over visível
ok(!!teste.estadoJogador() && teste.estadoJogador().derrotaVisivel, 'na derrota a tela de game over aparece');
// censo Noite 4: o dia não mudou o teto — e o nível também não pode:
// as entregas desta seção já pagaram XP demais (Nv.5 esconde 4 segredos,
// +2 malhas) — fixar Nv.1 antes da noite do censo (os segredos nascem
// no início dela, e as 8 entregas não mudam a contagem depois)
teste.definirNivel(1);
teste.novaNoite(4);
passo(5);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
for (let k = 0; k < 8; k++) { teste.entregarPrimeira(); passo(2); }
esperarFimNoite();
const dF = teste.estadoDia();
ok(!!dF && dF.botaoDia === 'none', `depois da Noite 4 o botão do dia não aparece (botaoDia=${dF && dF.botaoDia})`);
ok(elementos['btnToShop'].textContent === 'VER FIM DO JOGO', 'depois da Noite 4 o botão é VER FIM DO JOGO');
// censo Noite 4: o dia não mudou o teto
const censoN4 = malhas();
console.log(`INFO  meshes na Noite 4 (pré-edição: 881): ${censoN4}`);
ok(censoN4 === 881, `censo Noite 4: ${censoN4} meshes (esperado 881)`);
ok(censoN4 < 900, `meshes na cena com o dia: ${censoN4} (< 900)`);
// estado limpo no fim da seção: o menu, sem temporizador pendente
teste.voltarMenu();
passo(3);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
