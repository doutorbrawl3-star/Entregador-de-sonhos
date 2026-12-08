// teste-hospedada-config-honesta.js — verifica as 3 correções de
// honestidade da interface na versão HOSPEDADA (artifact
// entregador-de-sonhos-3d), achadas no primeiro teste real no navegador
// (2026-12-07): (1) o chip de FPS não reaparecia depois de recarregar
// (o display só mudava no clique do botão); (2) o botão de sombras não
// mudava de rótulo com a qualidade automática em N2/N3 (parecia morto);
// (3) o resumo da noite fracassada dizia "das entregas feitas" com 0
// entregas. O harness reusa os stubs do teste de desempenho (o jogo
// hospedado vive dentro de startGame() — só __jogoTeste é exportado).
// Uso: node teste-hospedada-config-honesta.js (sai com código 0 se passar)
// teste-hospedada-desempenho.js — verifica o 📊 MEDIDOR DE FPS COM
// QUALIDADE AUTOMÁTICA na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// o jogo não media nada — nenhuma decisão de desempenho tinha dado real
// no celular do Isaac. Agora o loop mede o FPS numa janela de 1s e a
// qualidade cai em níveis quando fica baixo por 2 janelas seguidas, e só
// volta a subir depois de 8 janelas boas seguidas (histerese).
// O jogo hospedado vive dentro de startGame(): SAVE e as funções internas
// NÃO são globais (só COMBO e __jogoTeste são exportados) — o harness lê
// o estado pelos ganchos estadoDesempenho/alimentarDesempenho/
// definirQualidade/definirQualidadeAuto e pelo DOM do stub. O boot é
// assíncrono (cede o quadro entre as fases), por isso o laço vive numa
// IIFE async (o mesmo padrão do carregamento: o laço síncrono while(!boot)
// nunca deixa a microtask do await rodar e o boot trava para sempre).
// O relógio falso avança 16ms por chamada de performance.now() e o loop
// chama 2x por quadro, então o FPS "real" do teste é ~31 — dentro da
// faixa de espera (26–50), por isso os limiares são provados com o
// alimentador sintético (alimentarDesempenho), não com o relógio falso;
// o loop de verdade só prova que alimenta o medidor. A automática chega
// DESLIGADA no harness (o boot do teste desliga — o relógio falso não é
// um aparelho de verdade) e a seção liga de novo para os cenários.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-desempenho.js (sai com código 0 se passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
// o CSS do chip vive nos blocos <style>: junta todos
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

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
function elemStub(id) {
  const ouv = {};
  let _html = '';
  const el = {
    id, style: {}, textContent: '', className: '', children: [],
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
    addEventListener(ev, fn) { ((ouv[ev] = ouv[ev] || [])).push(fn); },
    removeEventListener() {},
    fire(ev, arg) { ((ouv[ev] || [])).forEach(fn => fn(arg || { preventDefault() {}, stopPropagation() {} })); },
    click() { this.fire('click'); },
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return _html; },
    set(v) { _html = v; el.children.length = 0; },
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
// dpr=2 (o stub nasce com 1 e tudo seria 1,0): a seção usa 2 para o teto
// de cada nível se ler no pixelRatio aplicado
global.devicePixelRatio = 2;
global.innerWidth = 800; global.innerHeight = 600;
global.addEventListener = (ev, fn) => { (docOuvintes[ev] = docOuvintes[ev] || []).push(fn); };
global.removeEventListener = () => {};

// ---------- requestAnimationFrame: fila drenada um quadro por vez ----------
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
  constructor() { this.domElement = elemStub('canvas'); this.shadowMap = {}; this._pr = 1; }
  setPixelRatio(v) { this._pr = v; } getPixelRatio() { return this._pr; }
  setSize() {} setClearColor() {}
  render() {}
}
global.THREE.WebGLRenderer = RendererFalso;
vm.runInThisContext(gameSrc, { filename: 'game.js' });

// ---------- boot: drena um quadro por vez até o carregamento ficar pronto ----------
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
const el = id => global.document.getElementById(id);


// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoDesempenho === 'function', 'gancho estadoDesempenho exposto');
ok(!!teste && typeof teste.alimentarDesempenho === 'function', 'gancho alimentarDesempenho exposto');
ok(!!teste && typeof teste.definirQualidade === 'function', 'gancho definirQualidade exposto');
ok(!!teste && typeof teste.definirQualidadeAuto === 'function', 'gancho definirQualidadeAuto exposto');
ok(!!teste && typeof teste.entregarPrimeira === 'function', 'gancho entregarPrimeira exposto');
ok(!!teste && typeof teste.forcarTempo === 'function', 'gancho forcarTempo exposto');
if (!teste || typeof teste.estadoDesempenho !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoDesempenho');
  process.exit(1);
}

// ---------- fonte: as 3 correções existem ----------
ok(/function rotuloSombras\(\)/.test(gameSrc) && /return 'DESLIGADAS'/.test(gameSrc)
  && /return sombrasEfetivas\(\)\?'LIGADAS':'PAUSADAS'/.test(gameSrc),
  'fonte: rotuloSombras() com os 3 estados (LIGADAS/PAUSADAS/DESLIGADAS)');
ok(/function atualizarBotaoSombras\(\)/.test(gameSrc)
  && /textContent=rotuloSombras\(\)/.test(gameSrc),
  'fonte: atualizarBotaoSombras() escreve o rótulo de 3 estados');
ok(/function atualizarChipFps\(\)/.test(gameSrc)
  && /mostrarFpsEnabled\(\)/.test(gameSrc)
  && /chip\.style\.display='inline-block'/.test(gameSrc),
  'fonte: atualizarChipFps() sincroniza o display a partir da configuração salva');
ok(/G\.delivered>0\?'das entregas feitas':'da noite'/.test(gameSrc),
  'fonte: a derrota escolhe "das entregas feitas" ou "da noite" por G.delivered');
ok(/totalNoiteF/.test(gameSrc), 'fonte: a derrota usa o total de ⭐ da noite (totalNoiteF)');

// ---------- o chip volta sozinho depois do "reload" ----------
// (o defeito ao vivo: mostrarFps LIGADO no save, chip escondido no HTML)
teste.definirQualidadeAuto(false);
ok(teste.estadoDesempenho().mostrarFps === false, 'Mostrar FPS começa DESLIGADO');
el('setShowFps').click();
ok(teste.estadoDesempenho().mostrarFps === true, 'clicar em Mostrar FPS liga o mostrador');
teste.definirQualidade(1);
teste.alimentarDesempenho(63, 16); // 1 janela a ~62 FPS com N1
const dChip = teste.estadoDesempenho();
ok(dChip.chip && dChip.chip.visivel === true && /^6[0-3] FPS · Q1$/.test(dChip.chip.texto),
  `chip mostra o FPS e o nível ("${dChip.chip ? dChip.chip.texto : 'sem chip'}")`);
el('hud-fps').style.display = 'none'; // o HTML recarregado nasce escondido
teste.alimentarDesempenho(63, 16); // 1 janela a ~62 FPS
const dReload = teste.estadoDesempenho();
ok(dReload.chip && dReload.chip.visivel === true && /^6[0-3] FPS/.test(dReload.chip.texto),
  `depois do "reload", 1 janela mostra o chip de novo ("${dReload.chip ? dReload.chip.texto : 'sem chip'}")`);
el('setShowFps').click();
ok(teste.estadoDesempenho().mostrarFps === false && teste.estadoDesempenho().chip.visivel === false,
  'desligar esconde o chip de novo');

// ---------- o botão de sombras tem 3 estados ----------
teste.definirQualidade(0);
if (el('setShadow').textContent !== 'LIGADAS') el('setShadow').click(); // preferência ON
ok(el('setShadow').textContent === 'LIGADAS', 'botão de sombras mostra LIGADAS em N0 (preferência ON)');
teste.definirQualidade(2);
ok(el('setShadow').textContent === 'PAUSADAS', 'em N2 o botão mostra PAUSADAS na hora (preferência ON, efetivo off)');
el('setShadow').click(); // preferência OFF
ok(el('setShadow').textContent === 'DESLIGADAS', 'clicar em N2 desliga a preferência e o rótulo muda (o botão responde)');
el('setShadow').click(); // preferência ON de novo
ok(el('setShadow').textContent === 'PAUSADAS', 'clicar de novo volta a PAUSADAS (preferência ON, efetivo off)');
teste.definirQualidade(0);
ok(el('setShadow').textContent === 'LIGADAS', 'de volta a N0, o botão mostra LIGADAS (preferência ON)');
el('setShadow').click(); // preferência OFF
ok(el('setShadow').textContent === 'DESLIGADAS', 'com a preferência OFF, em N0 o botão mostra DESLIGADAS');
el('setShadow').click(); // preferência ON (restaura)
ok(el('setShadow').textContent === 'LIGADAS', 'preferência restaurada para LIGADAS');

// ---------- a derrota não mente sobre as ⭐ ----------
// (0 entregas: as ⭐ vieram de outras fontes — "da noite", não "das entregas feitas")
teste.novaNoite(1); passo(3);
teste.forcarTempo(0.05); passo(10);
const txt0 = el('overText').textContent;
ok(txt0.includes('da noite') && !txt0.includes('das entregas feitas'),
  `derrota com 0 entregas diz "da noite" ("${txt0}")`);
// com 1 entrega feita, o texto continua dizendo "das entregas feitas"
teste.novaNoite(1); passo(3);
teste.entregarPrimeira(); passo(2);
teste.forcarTempo(0.05); passo(10);
const txt1 = el('overText').textContent;
ok(txt1.includes('das entregas feitas'),
  `derrota com 1 entrega mantém "das entregas feitas" ("${txt1}")`);
// ---------- a derrota concorda em português ----------
// (4º teste real, 2026-12-08: "Você manteve as 1 ⭐" e "as 0 ⭐" estão
// errados — o artigo "as" só vale com 2+ ⭐; e "Faltaram 1 entregas"
// erra igual quando só falta uma. O texto exato é a prova.)
// 0 entregas, 0 ⭐: sem artigo, "da noite" — zera as moedas antes da
// noite para o total ser 0 de verdade (noiteStartCoins = 0)
teste.definirMoedas(0);
teste.novaNoite(1); passo(3);
teste.forcarTempo(0.05); passo(10);
const txt0g = el('overText').textContent;
const m0 = txt0g.match(/Você manteve (as )?(\d+) ⭐ da noite/);
ok(!!m0 && txt0g.startsWith('Faltaram 3 entregas. ') && txt0g.endsWith(' da noite. Tente de novo!')
  && ((+m0[2] <= 1 && !m0[1]) || (+m0[2] >= 2 && !!m0[1])),
  `derrota com ${m0 ? m0[2] : '?'} ⭐: artigo concorda com o número ("${txt0g}") — o total pode ser 2 se uma estrela dourada colecionável nasceu colada no ponto de partida e foi pega nos quadros da noite (posição aleatória, +2 moedas legítimas; a prova é a concordância, não o 0 exato, 2026-12-08)`);
// 0 entregas, 1 ⭐: as moedas sobem de 0 para 1 no meio da noite
teste.definirMoedas(0);
teste.novaNoite(1); passo(3);
teste.definirMoedas(1);
teste.forcarTempo(0.05); passo(10);
const txt1g = el('overText').textContent;
ok(txt1g === 'Faltaram 3 entregas. Você manteve 1 ⭐ da noite. Tente de novo!',
  `derrota com 1 ⭐ não leva artigo ("${txt1g}")`);
// 2 entregas, falta 1: "Faltou 1 entrega" no singular e "as N ⭐" com o
// artigo — o total exato varia (dourado/especial/desafio), então a prova
// é a forma: singular no começo, "as " antes do número, "das entregas
// feitas" no fim, sem "Faltaram 1"
teste.definirMoedas(0);
teste.novaNoite(1); passo(3);
teste.limparDourado(); teste.limparRelampago();
teste.entregarPrimeira(); passo(2);
teste.entregarPrimeira(); passo(2);
teste.forcarTempo(0.05); passo(10);
const txtF = el('overText').textContent;
ok(txtF.startsWith('Faltou 1 entrega. Você manteve as ') && txtF.endsWith(' ⭐ das entregas feitas. Tente de novo!') && !txtF.includes('Faltaram 1'),
  `derrota com 1 entrega faltando concorda nos dois números ("${txtF}")`);

// ---------- censo de meshes: 0 meshes novas ----------
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 881, `censo de meshes intacto na Noite 4: ${malhasNoite4} (baseline 876 + 1 anel da Zona Segura + 4 faixas do limite do voo, 2026-12-08)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

// ---------- restaura a qualidade total no fim ----------
teste.definirQualidade(0);
teste.definirQualidadeAuto(false);
ok(teste.estadoDesempenho().nivel === 0 && teste.estadoDesempenho().auto === false, 'harness termina com a qualidade total restaurada e a automática desligada');

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
