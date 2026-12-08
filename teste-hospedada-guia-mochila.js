// teste-hospedada-guia-mochila.js — verifica a 🧳 GUIA DA MOCHILA VAZIA na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d): quando a mochila
// esvazia no meio da noite, o jogador precisa voltar à Agência — a seta já
// apontava para lá, mas nada dizia isso, e o teste real no navegador viu um
// jogador novo voar até as casas e apertar ENTREGAR 6 vezes sem nunca
// carregar sonhos. Agora a guia é proativa: com a mochila vazia, a linha
// #dica-guia mostra "🧳 Mochila vazia — siga a seta dourada até a Agência"
// em dourado pulsante, a seta-guia pulsa quando aponta a Agência e o
// minimapa desenha um anel dourado na Agência — sem regra nova, sem mesh.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-guia-mochila.js (sai com código 0 se passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
// o CSS da guia vive nos blocos <style>: junta todos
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
const el = id => global.document.getElementById(id);
// Um frame de teste = 32ms (o passo direto do gancho): os mesmos números
// de frames da seção do mergulho do teste de fumaça.
const DT = 0.032;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt === undefined ? DT : dt); }

// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoGuiaMochila === 'function', 'gancho estadoGuiaMochila exposto');
ok(!!teste && typeof teste.estadoMinimapa === 'function', 'gancho estadoMinimapa exposto');
ok(!!teste && typeof teste.esvaziarMochila === 'function', 'gancho esvaziarMochila exposto');
ok(!!teste && typeof teste.redefinirGuias === 'function' && typeof teste.esconderGuia === 'function' && typeof teste.estadoGuias === 'function',
  'ganchos redefinirGuias/esconderGuia/estadoGuias expostos');
ok(!!teste && typeof teste.pausar === 'function' && typeof teste.retomar === 'function',
  'ganchos pausar/retomar expostos');
ok(!!teste && typeof teste.novaNoite === 'function' && typeof teste.moverJogador === 'function' && typeof teste.teleportar === 'function',
  'ganchos novaNoite/moverJogador/teleportar expostos');
ok(!!teste && typeof teste.estadoMalhas === 'function', 'gancho estadoMalhas exposto');
if (!teste || typeof teste.estadoGuiaMochila !== 'function' || typeof teste.esvaziarMochila !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não expõe estadoGuiaMochila/esvaziarMochila');
  process.exit(1);
}

// ---------- fonte: a guia existe no código ----------
ok(/var GUIA_MOCHILA_TEXTO='🧳 Mochila vazia — siga a seta dourada até a Agência';/.test(gameSrc),
  'fonte: GUIA_MOCHILA_TEXTO com o texto exato da guia');
ok(/function atualizarGuiaMochila\(\)/.test(gameSrc) && /atualizarGuiaMochila\(\)/.test(gameSrc),
  'fonte: atualizarGuiaMochila() existe e é chamada no loop');
ok(/guiaMochila\.pulso=mochilaVaziaComPedidos\(\)&&guiaMochila\.alvoAgencia&&!\(evAtivo&&evTipo==='nevoeiro'\)/.test(gameSrc),
  'fonte: o pulso da seta só vale com a mochila vazia, seta na Agência e fora do nevoeiro');
ok(/1\+Math\.sin\(t\*4\)\*\.2/.test(gameSrc),
  'fonte: o pulso da seta é 1 + sin(t*4)*0,2');
ok(/#dica-guia\.mochila/.test(estilos) && /animation:guiaMochilaPulso/.test(estilos),
  'fonte: o CSS dourado e pulsante da guia (#dica-guia.mochila + guiaMochilaPulso)');
ok(/prefers-reduced-motion/.test(estilos) && /#dica-guia\.mochila\{animation:none;?\}/.test(estilos),
  'fonte: movimento reduzido zera a animação da guia');
ok(html.includes('Mochila vazia? A seta dourada aponta a Agência'),
  'ajuda do menu explica a guia da mochila vazia');
ok(/\{id:'juventude',name:'Jovem'/.test(gameSrc), "divergência preservada: id do tipo Jovem é 'juventude'");
ok(/id:'festa',name:'Festa',color:0xb78bff/.test(gameSrc), 'divergência preservada: cor do tipo Festa é #b78bff');
ok(/dist<16\)\{e\.state='chase'/.test(gameSrc), 'divergência preservada: gatilho da perseguição dos Comedores é 16u');
ok(/kCamXZ=1-Math\.exp\(-dt\*4\.2\)/.test(gameSrc), 'divergência preservada: taxa X/Z da câmera é 4,2');
ok(teste.estadoPostes().total === 12, `divergência preservada: 12 postes no bairro (${teste.estadoPostes().total})`);

// ---------- a noite começa com a mochila vazia (por desenho na hospedada):
// startNight zera G.bag e o jogador nasce a 6,5u da Agência (a borda
// exata do raio <6,5u de recarga) — ele precisa voar até a Agência para
// carregar. Por isso a guia já nasce acesa: é o primeiro sinal da noite.
teste.novaNoite(1); passo(3);
const g0 = teste.estadoGuiaMochila();
ok(!!g0, 'gancho estadoGuiaMochila devolve estado');
ok(!!g0 && g0.visivel === true && g0.mochila === 0,
  `a noite começa com a mochila vazia e a guia acesa (visivel=${g0 && g0.visivel}, mochila=${g0 && g0.mochila})`);
ok(!!g0 && g0.alvoAgencia === true && g0.pulso === true,
  `no começo da noite a seta aponta a Agência e pulsa (alvoAgencia=${g0 && g0.alvoAgencia}, pulso=${g0 && g0.pulso})`);
const m0 = teste.estadoMinimapa();
ok(!!m0 && m0.anelAgencia === true, `no começo da noite o mapa marca a Agência (anelAgencia=${m0 && m0.anelAgencia})`);

// ---------- mochila vazia no meio da noite: a guia aparece, com o texto e o pulso ----------
// (longe da Agência primeiro, senão a recarga automática encheria a
// mochila de novo no quadro seguinte — a Agência fica em (0,0,40))
teste.moverJogador(0, 10, 0);
passo(3);
ok(teste.esvaziarMochila() === 0, 'esvaziarMochila esvazia a mochila');
passo(3);
const gVazia = teste.estadoGuiaMochila();
ok(!!gVazia && gVazia.visivel === true && gVazia.texto === '🧳 Mochila vazia — siga a seta dourada até a Agência' && gVazia.pulso === true && gVazia.mochila === 0,
  `com a mochila vazia a guia aparece ("${gVazia && gVazia.texto}", pulso=${gVazia && gVazia.pulso})`);
ok(!!gVazia && gVazia.alvoAgencia === true,
  `com a mochila vazia a seta aponta a Agência (alvoAgencia=${gVazia && gVazia.alvoAgencia})`);
ok(el('dica-guia').classList.contains('mochila'),
  'a linha da guia ganha a classe dourada (mochila)');
// a seta pulsa: a escala oscila com o seno
const escalasGuia = [];
for (let s = 0; s < 5; s++) { escalasGuia.push(teste.estadoGuiaMochila().escalaSeta); passo(8); }
ok(Math.max(...escalasGuia) - Math.min(...escalasGuia) > 0.05
  && Math.min(...escalasGuia) >= 0.79 && Math.max(...escalasGuia) <= 1.21,
  `a seta pulsa apontando a Agência (escalas ${escalasGuia.map(v => v && v.toFixed(2)).join(', ')})`);
// o minimapa desenha o anel dourado na Agência com a mochila vazia
const mVazia = teste.estadoMinimapa();
ok(!!mVazia && mVazia.anelAgencia === true, `com a mochila vazia o mapa marca a Agência (anelAgencia=${mVazia && mVazia.anelAgencia})`);

// ---------- a guia de sistema tem prioridade: o mergulho rouba a linha e a mochila volta ----------
teste.redefinirGuias();
passo(3);
const gAposReset = teste.estadoGuiaMochila();
ok(!!gAposReset && gAposReset.visivel === true && gAposReset.texto === '🧳 Mochila vazia — siga a seta dourada até a Agência',
  `depois de redefinir as guias a mochila volta ("${gAposReset && gAposReset.texto}")`);
// caminho do mergulho limpo (uma corrente levantaria o jogador e um
// segredo acenderia o farejo do Pirilampo no meio das medidas)
teste.limparCorrentes(); teste.limparSegredos(); teste.limparFragmentos();
teste.moverJogador(-40, 18, 0);
teste.definirRumo(Math.PI / 2);
teste.definirJoy(0, -1);
teste.segurarBotaoVoo('baixo');
passo(40);
teste.soltarBotaoVoo('baixo');
const gGuia = teste.estadoGuias();
const gDurante = teste.estadoGuiaMochila();
ok(!!gGuia && gGuia.guias.mergulho === true && String(gGuia.texto).includes('Mergulho'),
  `o mergulho mostra a guia de sistema ("${gGuia && gGuia.texto}")`);
ok(!!gDurante && gDurante.visivel === false && gDurante.texto !== '🧳 Mochila vazia — siga a seta dourada até a Agência',
  `a guia de sistema ocupa a linha (texto="${gDurante && gDurante.texto}")`);
// (a seta continua apontando a Agência e pulsando por baixo da guia de
// sistema — o pulso é da seta, não da linha; igual na versão de arquivos)
teste.esconderGuia();
passo(3);
const gVolta = teste.estadoGuiaMochila();
ok(!!gVolta && gVolta.visivel === true && gVolta.texto === '🧳 Mochila vazia — siga a seta dourada até a Agência' && gVolta.pulso === true,
  `sem a guia de sistema, a mochila volta ("${gVolta && gVolta.texto}")`);

// ---------- voltar à Agência recarrega e apaga tudo: guia, pulso da seta e anel ----------
teste.definirJoy(0, 0);
teste.teleportar(0, 6, 33); // 0,5u de AGENCY_POS (0,0,32.5), dentro do raio 6,5u de recarga
passo(10);
const gCheia = teste.estadoGuiaMochila();
ok(!!gCheia && gCheia.visivel === false && gCheia.mochila > 0,
  `recarregando na Agência a guia some (visivel=${gCheia && gCheia.visivel}, mochila=${gCheia && gCheia.mochila})`);
ok(!!gCheia && gCheia.alvoAgencia === false && gCheia.escalaSeta === 1,
  `recarregando, a seta volta para uma casa sem pulso (alvoAgencia=${gCheia && gCheia.alvoAgencia}, escala=${gCheia && gCheia.escalaSeta})`);
const mCheia = teste.estadoMinimapa();
ok(!!mCheia && mCheia.anelAgencia === false, `recarregando, o anel some do mapa (anelAgencia=${mCheia && mCheia.anelAgencia})`);

// ---------- a pausa congela a seta (a escala para no mesmo valor) e a guia fica ----------
// (o gancho passo() chama updatePlaying direto, sem o portão de modo —
// para provar o congelamento de verdade, o teste usa o loop real)
teste.moverJogador(0, 10, 0);
passo(3);
teste.esvaziarMochila();
passo(3);
const gVazia2 = teste.estadoGuiaMochila();
ok(!!gVazia2 && gVazia2.visivel === true, 'com a mochila vazia de novo a guia volta para o teste da pausa');
const escAntes = teste.estadoGuiaMochila().escalaSeta;
ok(teste.pausar() === 'paused', 'pausar() põe o jogo em pausa');
bombearRAF(30);
const gPausa = teste.estadoGuiaMochila();
ok(!!gPausa && gPausa.escalaSeta === escAntes && gPausa.visivel === true,
  `na pausa a seta congela (escala ${escAntes} -> ${gPausa && gPausa.escalaSeta}, guia ${gPausa && gPausa.visivel})`);
teste.retomar();
bombearRAF(3);

// ---------- voltar ao menu apaga a guia (a linha some junto com o HUD) ----------
// (🔔 o MENU da pausa pede confirmação: o 1º toque só arma, o 2º sai)
teste.pausar();
elementos['btnPauseMenu'].click();
elementos['btnPauseMenu'].click();
bombearRAF(3);
ok(el('dica-guia').style.display === 'none', `no menu a linha da guia some (display=${el('dica-guia').style.display})`);
// a noite nova nasce com a mochila vazia de novo — e a guia acesa junto
teste.novaNoite(1);
passo(3);
const gNova = teste.estadoGuiaMochila();
ok(!!gNova && gNova.visivel === true && gNova.mochila === 0,
  `na noite nova a guia volta acesa (visivel=${gNova && gNova.visivel}, mochila=${gNova && gNova.mochila})`);

// ---------- no nevoeiro a seta fica com o nevoeiro: o pulso da guia desliga ----------
teste.novaNoite(2); passo(2);
teste.moverJogador(0, 10, 0);
passo(3);
teste.esvaziarMochila();
passo(3);
// 🔧 Flake do nevoeiro (2026-12-08, mecanismo confirmado por DIAG): o
// Comedor da Noite 2 patrulha até o jogador parado e a 1ª caçada dispara
// a guia de sistema "Um Comedor te viu!", que tem prioridade sobre a
// guia da mochila — a linha some e o check falha ~1 vez em 4. O jogo
// está certo; o teste é que não isolava a medição: estaciona o Comedor
// longe e o congela (não há mais caçada) e esconde a guia de sistema que
// já tenha disparado (mesmo padrão da seção do mergulho — ela só mostra
// uma vez por save, então não volta).
teste.posicionarComedor(150, 0, 0);
teste.congelarComedor(0, 30);
teste.esconderGuia();
teste.forcarEvento('nevoeiro'); passo(1);
const gNev = teste.estadoGuiaMochila();
const evNev = teste.estadoEvento();
ok(!!evNev && evNev.tipo === 'nevoeiro', `nevoeiro forçado (tipo=${evNev && evNev.tipo})`);
ok(!!gNev && gNev.visivel === true && gNev.pulso === false,
  `no nevoeiro a guia continua, mas o pulso dela desliga (visivel=${gNev && gNev.visivel}, pulso=${gNev && gNev.pulso})`);
const escalasNev = [];
for (let s = 0; s < 5; s++) { escalasNev.push(teste.estadoGuiaMochila().escalaSeta); passo(8); }
ok(Math.max(...escalasNev) - Math.min(...escalasNev) > 0.05
  && Math.min(...escalasNev) >= 0.84 && Math.max(...escalasNev) <= 1.16,
  `no nevoeiro a seta pulsa no ritmo dele (escalas ${escalasNev.map(v => v && v.toFixed(2)).join(', ')})`);

// ---------- censo de meshes: 0 meshes novas ----------
teste.novaNoite(4); passo(5);
const malhasNoite4 = teste.estadoMalhas().total;
ok(malhasNoite4 === 871, `censo de meshes intacto na Noite 4: ${malhasNoite4} (baseline 870 + 1 anel da Zona Segura, 2026-12-08)`);
ok(malhasNoite4 < 900, `Noite 4 abaixo do teto de 900 malhas (${malhasNoite4})`);

// ---------- regressões ----------
teste.novaNoite(1); passo(3);
const malhasN1 = teste.estadoMalhas().total;
ok(malhasN1 < 900, `Noite 1 abaixo do teto de 900 malhas (${malhasN1})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
