// teste-hospedada-camera-agencia.js — verifica a 🎥 CÂMERA RESPEITA A
// AGÊNCIA na versão HOSPEDADA (artifact entregador-de-sonhos-3d): o
// terceiro teste real no navegador (GitHub Pages, desktop 1920×1000,
// 00:52–00:56) jogou a Noite 1 e achou que o primeiro quadro de cada
// noite nascia quebrado — o letreiro "AGÊNCIA DOS SONHOS" preenchia a
// tela cortado nas bordas ("NCIA DOS SONHOS"): a câmera de perseguição
// assentava a ~9u do letreiro, na altura do telhado, colada no prédio
// — e o mesmo acontecia em toda volta para recarregar. Na versão de
// arquivos o defeito foi medido em ângulo: centro a 32° do olhar +
// raio angular de 36° = 68° (o quadro tem ~50° de meia-diagonal). A
// correção é a mesma nas duas versões: perto da Agência a câmera sobe
// 6u e recua 6u, com fator contínuo (1 colado, 0 a 18u) — o letreiro
// vira uma placa legível no canto da tela, a câmera fica acima do
// telhado e o voo longe da Agência não muda nada. Sem mesh, luz ou
// regra nova. Na hospedada a Agência vive em AGENCY_POS (0,0,32.5),
// o jogador nasce em (0,3.2,24) de frente para ela (heading 0) e o
// letreiro "AGÊNCIA" é um sprite de 8,6u de largura centrado em
// (0,10.6,41) — o nascimento hospedado já enquadrava o prédio de
// frente, então aqui a prova é o levantamento em si (proxAg/camY) e
// a câmera acima do telhado ao passar por trás do prédio. Carrega o
// Three.js que o próprio artifact embarca (assets/three.min.js) + o
// script do jogo extraído do index.html, com stubs de DOM/WebGL.
// 2026-12-08 (letreiro cortado): o recuo foi a 10 e o olhar do
// nascimento passou ao meio jogador↔Agência (igual aos arquivos) — o
// harness ganhou a medida HORIZONTAL do letreiro (sprite: pontas em
// centro ± 4,3u) no 1º quadro e assentado, com teto de 40°.
// Uso: node teste-hospedada-camera-agencia.js (sai com código 0 se passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
/* Prova de sensibilidade (CAM_AGENCIA_ANTIGO=1): zera a altura e o
   recuo no texto extraído, antes de carregar — o nascimento volta a
   nascer com a câmera na altura de sempre, sem o levantamento. O
   harness principal roda este mesmo arquivo como processo filho nesse
   modo e confere que a câmera nasce BAIXA — se o levantamento sumir
   do jogo, a prova quebra junto. */
let gameSrcFinal = gameSrc;
if (process.env.CAM_AGENCIA_ANTIGO) {
  gameSrcFinal = gameSrc.replace(
    'agenciaRaio:18,agenciaAltura:6,agenciaRecuo:10',
    'agenciaRaio:18,agenciaAltura:0,agenciaRecuo:0');
  if (gameSrcFinal === gameSrc) { console.log('FAIL  CAM_AGENCIA_ANTIGO: não achei a config da câmera no script'); process.exit(1); }
}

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
vm.runInThisContext(gameSrcFinal, { filename: 'game.js' });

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

/* Um frame de teste = 32ms (o passo direto do gancho). */
const DT = 0.032;
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt === undefined ? DT : dt); }

/* ---------- modo filho: prova de sensibilidade ----------
   Com CAM_AGENCIA_ANTIGO=1 o preâmbulo carregou o jogo com altura e
   recuo zerados: aqui só se mede a câmera no nascimento e imprime o
   resultado em JSON. */
if (process.env.CAM_AGENCIA_ANTIGO) {
  teste.novaNoite(1);
  passo(120);
  const vA = teste.estadoVoo();
  console.log('CAM_AGENCIA_ANTIGO_JSON ' + JSON.stringify({ proxAg: vA.proxAg, camY: vA.camY }));
  process.exit(0);
}

// ---------- ganchos ----------
ok(!!teste && typeof teste.estadoVoo === 'function', 'gancho estadoVoo exposto');
ok(typeof teste.moverJogador === 'function' && typeof teste.definirRumo === 'function',
  'ganchos moverJogador/definirRumo expostos');
ok(typeof teste.novaNoite === 'function' && typeof teste.estadoMalhas === 'function',
  'ganchos novaNoite/estadoMalhas expostos');

// ---------- código-fonte: a mecânica existe ----------
ok(/AGENCY_POS=new THREE\.Vector3\(0,0,32\.5\)/.test(gameSrc),
  'AGENCY_POS é (0,0,32.5) — o prédio não mudou de lugar');
ok(/agenciaRaio:18,agenciaAltura:6,agenciaRecuo:10/.test(gameSrc),
  'config CAMERA.agencia: raio=18, altura=6, recuo=10');
ok(/var proxAg=0;/.test(gameSrc),
  'proxAg vive no escopo do jogo (não é variável do bloco da câmera)');
ok(/var distAg=Math\.hypot\(player\.position\.x-AGENCY_POS\.x,player\.position\.z-AGENCY_POS\.z\);\s*proxAg=Math\.max\(0,Math\.min\(1,1-distAg\/CAMERA\.agenciaRaio\)\);/.test(gameSrc),
  'o fator é a distância XZ à Agência (1 colado, 0 a 18u)');
ok(/var want=player\.position\.clone\(\)\.addScaledVector\(cF,-\(11\.5\+CAMERA\.agenciaRecuo\*proxAg\)\)\.add\(new THREE\.Vector3\(0,5\.4\+CAMERA\.agenciaAltura\*proxAg,0\)\);/.test(gameSrc),
  'o alvo da câmera sobe e recua com o fator (11,5+recuo atrás, 5,4+altura acima)');
ok(/var proxAg0=Math\.max\(0,Math\.min\(1,1-Math\.hypot\(player\.position\.x-AGENCY_POS\.x,player\.position\.z-AGENCY_POS\.z\)\/CAMERA\.agenciaRaio\)\);/.test(gameSrc)
  && /camPos\.set\(player\.position\.x,player\.position\.y\+5\.4\+CAMERA\.agenciaAltura\*proxAg0,player\.position\.z-11\.5-CAMERA\.agenciaRecuo\*proxAg0\);/.test(gameSrc),
  'startNight já nasce com o fator (camPos com o levantamento do nascimento)');
ok(/camX:camera\.position\.x,camZ:camera\.position\.z,proxAg:proxAg/.test(gameSrc)
  && /olhar:\{x:olharSuave\.x,y:olharSuave\.y,z:olharSuave\.z\}/.test(gameSrc),
  'estadoVoo expõe camX, camZ, proxAg e o ponto de olhar');
ok(/var dAg=player\.position\.distanceTo\(new THREE\.Vector3\(AGENCY_POS\.x,player\.position\.y,AGENCY_POS\.z\)\);/.test(gameSrc),
  'o dAg do recarregar continua intacto (não foi tocado)');

// ---------- o fator esperado, da posição REAL do jogador ----------
const AG = { x: 0, z: 32.5 };
const proxAgEsperado = () => {
  const v = teste.estadoVoo();
  if (!v || !v.jogador) return null;
  const d = Math.hypot(v.jogador.x - AG.x, v.jogador.z - AG.z);
  return Math.max(0, Math.min(1, 1 - d / 18));
};
const camYEsperado = () => {
  const v = teste.estadoVoo();
  if (!v || !v.jogador) return null;
  return v.jogador.y + 5.4 + 6 * v.proxAg;
};
// o letreiro "AGÊNCIA" medido em ângulo: centro (0,10.6,41) + raio
// angular (metade da largura, 4,3u) tem que caber no quadro
const anguloLetreiro = () => {
  const v = teste.estadoVoo();
  if (!v || !v.olhar || v.camX === undefined) return null;
  const cam = new global.THREE.Vector3(v.camX, v.camY, v.camZ);
  const olhar = new global.THREE.Vector3(v.olhar.x - cam.x, v.olhar.y - cam.y, v.olhar.z - cam.z).normalize();
  const centro = new global.THREE.Vector3(0, 10.6, 41);
  const d = centro.clone().sub(cam);
  const dist = d.length();
  const centroGraus = global.THREE.MathUtils.radToDeg(Math.acos(global.THREE.MathUtils.clamp(d.normalize().dot(olhar), -1, 1)));
  const raioGraus = global.THREE.MathUtils.radToDeg(Math.atan(4.3 / dist));
  return { centro: centroGraus, raio: raioGraus, soma: centroGraus + raioGraus, dist };
};
// o letreiro medido na HORIZONTAL, separado da vertical (2026-12-08,
// letreiro cortado): o letreiro é um sprite — as pontas ficam em centro
// ± 4,3u ao longo do "direita da tela". Na hospedada ele nasce bem à
// frente (centro a ~0° de azimute), então a prova aqui é o teto de 40°
// (meio-H 46,8° em 1920×1000, 44,6° em 1280×720) e a câmera de
// nascimento ser o alvo do loop, igual à versão de arquivos.
const anguloLetreiroHorizontal = () => {
  const v = teste.estadoVoo();
  if (!v || !v.jogador || v.camX === undefined) return null;
  const cam = new global.THREE.Vector3(v.camX, v.camY, v.camZ);
  const olhar = new global.THREE.Vector3(v.olhar.x - cam.x, v.olhar.y - cam.y, v.olhar.z - cam.z).normalize();
  const direita = new global.THREE.Vector3().crossVectors(olhar, new global.THREE.Vector3(0, 1, 0)).normalize();
  const centro = new global.THREE.Vector3(0, 10.6, 41);
  const azimute = p => {
    const d = p.clone().sub(cam); d.y = 0; d.normalize();
    const o = olhar.clone(); o.y = 0; o.normalize();
    const s = new global.THREE.Vector3().crossVectors(o, d).y;
    return global.THREE.MathUtils.radToDeg(Math.atan2(s, global.THREE.MathUtils.clamp(o.dot(d), -1, 1)));
  };
  const pontas = [-1, 1].map(s => azimute(centro.clone().addScaledVector(direita, s * 4.3)));
  const elev = p => {
    const d = p.clone().sub(cam);
    return global.THREE.MathUtils.radToDeg(Math.asin(global.THREE.MathUtils.clamp(d.normalize().y, -1, 1)))
      - global.THREE.MathUtils.radToDeg(Math.asin(global.THREE.MathUtils.clamp(olhar.y, -1, 1)));
  };
  return {
    centro: azimute(centro),
    oeste: Math.max(Math.abs(pontas[0]), Math.abs(pontas[1])), pontas,
    topo: elev(new global.THREE.Vector3(0, 10.6 + 1.6, 41)), centroElev: elev(centro),
  };
};

// ---------- nascimento: a câmera já nasce levantada ----------
const malhasBase = (() => { teste.novaNoite(1); passo(3, 1 / 60); return teste.estadoMalhas().total; })();
teste.novaNoite(1);
// 1º quadro (antes de qualquer passo do loop): a câmera já nasce no
// alvo do loop e o olhar no meio jogador↔Agência — sem deslize
const v0 = teste.estadoVoo();
const prox0 = proxAgEsperado();
const cF0x = Math.sin(v0.rumo), cF0z = Math.cos(v0.rumo);
const camAlvo0 = {
  x: v0.jogador.x - cF0x * (11.5 + 10 * prox0),
  y: v0.jogador.y + 5.4 + 6 * prox0,
  z: v0.jogador.z - cF0z * (11.5 + 10 * prox0),
};
ok(!!v0 && Math.abs(v0.camX - camAlvo0.x) < 0.5 && Math.abs(v0.camY - camAlvo0.y) < 0.5 && Math.abs(v0.camZ - camAlvo0.z) < 0.5,
  `no 1º quadro a câmera já nasce no alvo do loop (cam=(${v0 && v0.camX && v0.camX.toFixed(2)}, ${v0 && v0.camY && v0.camY.toFixed(2)}, ${v0 && v0.camZ && v0.camZ.toFixed(2)}) ≈ alvo (${camAlvo0.x.toFixed(2)}, ${camAlvo0.y.toFixed(2)}, ${camAlvo0.z.toFixed(2)}))`);
const olhar0 = {
  x: (v0.jogador.x + Math.sin(v0.rumo) * 5 + AG.x) / 2,
  y: v0.jogador.y + 1,
  z: (v0.jogador.z + Math.cos(v0.rumo) * 5 + AG.z) / 2,
};
ok(!!v0 && Math.abs(v0.olhar.x - olhar0.x) < 0.6 && Math.abs(v0.olhar.y - olhar0.y) < 0.6 && Math.abs(v0.olhar.z - olhar0.z) < 0.6,
  `no 1º quadro o olhar nasce no meio jogador↔Agência (olhar=(${v0 && v0.olhar.x.toFixed(2)}, ${v0 && v0.olhar.y.toFixed(2)}, ${v0 && v0.olhar.z.toFixed(2)}) ≈ meio (${olhar0.x.toFixed(2)}, ${olhar0.y.toFixed(2)}, ${olhar0.z.toFixed(2)}))`);
const h0 = anguloLetreiroHorizontal();
ok(!!h0 && h0.oeste < 40, `no 1º quadro a ponta do letreiro cabe na horizontal (pior ponta=${h0 && h0.oeste.toFixed(1)}° < 40°; centro ${h0 && h0.centro.toFixed(1)}°)`);
ok(!!h0 && Math.abs(h0.topo) < 29 && Math.abs(h0.centroElev) < 29, `no 1º quadro o letreiro cabe na vertical (topo ${h0 && h0.topo.toFixed(1)}°, centro ${h0 && h0.centroElev.toFixed(1)}° < 29°)`);
passo(120);
const vNasc = teste.estadoVoo();
ok(!!vNasc && Math.abs(vNasc.proxAg - proxAgEsperado()) < 0.05,
  `no nascimento proxAg segue a distância (proxAg=${vNasc && vNasc.proxAg && vNasc.proxAg.toFixed(3)}, esperado ${proxAgEsperado() && proxAgEsperado().toFixed(3)})`);
ok(!!vNasc && Math.abs(vNasc.camY - camYEsperado()) < 0.9,
  `câmera levantada no nascimento (camY=${vNasc && vNasc.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)})`);
const aNasc = anguloLetreiro();
ok(!!aNasc && aNasc.soma < 50,
  `letreiro cabe no quadro no nascimento (centro=${aNasc && aNasc.centro.toFixed(1)}° + raio=${aNasc && aNasc.raio.toFixed(1)}° = ${aNasc && aNasc.soma.toFixed(1)}° < 50°)`);
const hNasc = anguloLetreiroHorizontal();
ok(!!hNasc && hNasc.oeste < 40, `letreiro cabe na horizontal assentado (pior ponta=${hNasc && hNasc.oeste.toFixed(1)}° < 40°)`);
ok(!!hNasc && Math.abs(hNasc.topo) < 29, `letreiro cabe na vertical assentado (topo ${hNasc && hNasc.topo.toFixed(1)}° < 29°)`);

// ---------- longe da Agência o voo não muda ----------
teste.moverJogador(40, 3, 0);
passo(120);
const vLonge = teste.estadoVoo();
ok(!!vLonge && vLonge.proxAg === 0 && proxAgEsperado() === 0,
  `longe da Agência proxAg=0 (proxAg=${vLonge && vLonge.proxAg})`);
ok(!!vLonge && Math.abs(vLonge.camY - camYEsperado()) < 2.0,
  `longe da Agência a câmera fica na altura de sempre (camY=${vLonge && vLonge.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)}) — tolerância 2.0 (era 0.9): o jogador pode ainda estar subindo depois de uma corrente aleatória e a câmera atrasa atrás de um alvo em movimento; o sinal do levantamento é 6u, então 2.0 continua guardando (1 falha em ~13 rodadas da suíte, 2026-12-08)`);

// ---------- no meio do caminho o fator é proporcional ----------
teste.moverJogador(0, 3, 23.5);
passo(120);
const vMeio = teste.estadoVoo();
ok(!!vMeio && Math.abs(vMeio.proxAg - proxAgEsperado()) < 0.05,
  `a 9u da Agência o fator segue a distância (proxAg=${vMeio && vMeio.proxAg && vMeio.proxAg.toFixed(3)}, esperado ${proxAgEsperado() && proxAgEsperado().toFixed(3)})`);
ok(!!vMeio && Math.abs(vMeio.camY - camYEsperado()) < 0.9,
  `a 9u a câmera sobe junto (camY=${vMeio && vMeio.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)})`);

// ---------- passando por trás do prédio: a câmera fica acima do telhado ----------
// o jogador voa para o sul (rumo π, de costas para a Agência): sem o
// levantamento a câmera iria para (0, 8,6, 41,5) — dentro do prédio, na
// altura do telhado (cumeeira ~10,1u, esfera luminosa até 12,45u)
teste.moverJogador(0, 3, 30);
teste.definirRumo(Math.PI);
passo(90);
const vTras = teste.estadoVoo();
ok(!!vTras && vTras.camY > 12.5,
  `passando por trás do prédio a câmera fica acima do telhado (camY=${vTras && vTras.camY.toFixed(2)} > 12,5)`);

// ---------- sem pulo: teleportar de longe para a porta da Agência ----------
teste.moverJogador(40, 3, 0);
passo(120);
let camYAntes = teste.estadoVoo().camY, maiorPasso = 0;
teste.moverJogador(0, 3.2, 24);
for (let i = 0; i < 30; i++) {
  passo(1);
  const y = teste.estadoVoo().camY;
  maiorPasso = Math.max(maiorPasso, Math.abs(y - camYAntes));
  camYAntes = y;
}
ok(maiorPasso < 1.0, `a câmera chega sem pulo (maior passo por quadro=${maiorPasso.toFixed(2)}u < 1,0u)`);

// ---------- a contagem de malhas não subiu ----------
teste.novaNoite(1);
passo(3, 1 / 60);
const malhasDepois = teste.estadoMalhas().total;
console.log(`censo de meshes: noite 1 antes=${malhasBase} · depois=${malhasDepois}`);
ok(malhasDepois === malhasBase, `malhas da cena iguais antes/depois (${malhasBase} → ${malhasDepois})`);

// ---------- prova de sensibilidade: sem o levantamento, o nascimento nasce baixo ----------
const { execFileSync } = require('child_process');
let sensOk = false;
try {
  const saida = execFileSync(process.execPath, [__filename], {
    env: Object.assign({}, process.env, { CAM_AGENCIA_ANTIGO: '1' }), encoding: 'utf-8', timeout: 120000,
  });
  const m = saida.match(/CAM_AGENCIA_ANTIGO_JSON (\{.*\})/);
  const antigo = m && JSON.parse(m[1]);
  console.log(`sensibilidade (altura/recuo zerados): nascimento camY=${antigo && antigo.camY} (proxAg=${antigo && antigo.proxAg}) — contra ~11,77 com a correção`);
  sensOk = !!antigo && antigo.camY < 9.5 && vNasc.camY > 11;
} catch (e) { console.log('sensibilidade: filho falhou:', (e.message || '').slice(0, 200)); }
ok(sensOk, 'prova de sensibilidade: sem altura/recuo o nascimento nasce baixo (camY < 9,5), com a correção nasce levantado (> 11)');

console.log(falhas.length === 0 ? '\nHARNESS CÂMERA-AGÊNCIA (hospedada): OK' : `\nHARNESS CÂMERA-AGÊNCIA (hospedada): ${falhas.length} FALHA(S)`);
process.exit(falhas.length === 0 ? 0 : 1);

})();
