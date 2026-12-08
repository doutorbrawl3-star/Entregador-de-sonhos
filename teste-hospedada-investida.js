// teste-hospedada-investida.js — verifica a 👹 INVESTIDA DO ALFA na
// versão HOSPEDADA (artifact entregador-de-sonhos-3d): o Alfa mira
// (0,8s, brilho roxo pulsante, olhos inflamados, corpo recuado, rugido
// grave) → investe a 26 u/s em linha reta travada para o ponto previsto
// do jogador → recupera o fôlego (1,2s), com recarga de 7s. Só investe
// como perseguidor direto (nunca interceptando na pinça). Desvio conta
// nas estatísticas, na noite e no resumo; roubo na investida encerra
// sem contar desvio; névoa cancela; Pó congela os relógios.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL. Uso:
// node teste-hospedada-investida.js (sai com código 0 se tudo passar)
// ATENÇÃO: na hospedada o gatilho de perseguição é 16u — as distâncias
// de perseguição deste harness usam 15u. E os relógios da investida são
// REGRESSIVOS (mirar começa em 0,8 e desce até 0; a recarga começa em 7
// e desce até 0) — diferente da versão de arquivos, que conta para cima.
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

// ---------- boot (async: o boot é fatiado com await ceder(), então o
// laço síncrono antigo nunca chegava ao fim — padrão dos harnesses novos)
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
function passo(n) { for (let i = 0; i < n; i++) teste.passo(1 / 60); }
function ev() { return teste.estadoEvento(); }
function alfa() { return ev().alfa; }
function ec(i) { return teste.estadoComedores().lista[i]; }
function alfaIdx() { const l = teste.estadoComedores().lista; for (let i = 0; i < l.length; i++) if (l[i].alfa) return i; return -1; }
function dist3(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
// espera até a investida virar `fase` (poll por fase, não por frames:
// a duração da investida varia com o quanto o jogador voou na mira).
// Com `dir`, o jogador continua voando para frente a 14 u/s durante a
// espera — sem isso ele para no ponto travado e o Alfa o alcança (roubo,
// não desvio)
function esperarFase(fase, max, dir) {
  for (let f = 0; f < (max || 200); f++) {
    if (dir) teste.definirVel(dir.x * 14, 0, dir.z * 14);
    passo(1);
    if (alfa() && alfa().investida === fase) return true;
  }
  return false;
}
// voa para frente por n frames, mantendo 14 u/s (definirVel decai com o
// arrasto, então é preciso reaplicar a cada frame — como segurar o W)
function voarFrente(n, dir) {
  for (let i = 0; i < n; i++) { teste.definirVel(dir.x * 14, 0, dir.z * 14); passo(1); }
}
// distância 3D de um ponto a um segmento (para o caminho de voo limpo)
function distPontoSegmento(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / (abx * abx + aby * aby + abz * abz || 1)));
  return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t), p.z - (a.z + abz * t));
}
// ponto limpo para o jogador: longe de correntes (XZ) e de nuvens (3D)
// — e fora da Zona Segura da Agência (a investida é cancelada dentro
// dela, como na névoa; o harness testa a investida em céu aberto)
function distZona(x, z) { return Math.hypot(x - 0, z - 32.5); }
function pontoLimpo() {
  const cands = [[0, 12, 0], [30, 12, 0], [-30, 12, 0], [0, 12, 30], [0, 12, -30], [30, 12, 30], [-30, 12, -30], [30, 12, -30], [-30, 12, 30]];
  const corr = teste.estadoCorrentes().lista.filter(c => c.ativo);
  const nuvens = teste.estadoNuvens();
  for (const [x, y, z] of cands) {
    const pertoCorr = corr.some(c => Math.hypot(c.x - x, c.z - z) < 10);
    const pertoNuv = nuvens.some(n => Math.hypot(n.x - x, n.y - y, n.z - z) < 10);
    if (distZona(x, z) < 14) continue;
    if (!pertoCorr && !pertoNuv) return { x, y, z };
  }
  return { x: 0, y: 12, z: 0 };
}
// direção de voo limpa (35u) a partir do ponto: sem corrente nem nuvem
// no caminho e dentro dos limites do bairro — e sem cruzar a Zona Segura
// (a investida é cancelada dentro dela, como na névoa)
function direcaoLimpa(p) {
  const dirs = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];
  const corr = teste.estadoCorrentes().lista.filter(c => c.ativo);
  const nuvens = teste.estadoNuvens();
  for (const d of dirs) {
    const fim = { x: p.x + d.x * 35, y: p.y, z: p.z + d.z * 35 };
    if (Math.abs(fim.x) > 60 || Math.abs(fim.z) > 40) continue;
    if (distPontoSegmento({ x: 0, y: 12, z: 32.5 }, p, fim) < 14) continue;
    const pertoCorr = corr.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 10 || distPontoSegmento({ x: c.x, y: 11, z: c.z }, p, fim) < 10);
    const pertoNuv = nuvens.some(n => distPontoSegmento(n, p, fim) < 10);
    if (!pertoCorr && !pertoNuv) return d;
  }
  return { x: 1, z: 0 };
}

ok(!!teste && typeof teste.estadoEvento === 'function', 'gancho estadoEvento exposto');

// ---------- configuração estática ----------
ok(html.indexOf("var INVESTIDA_ALFA={mirar:0.8,velocidade:26,distMin:10,distMax:30,antecipacao:0.35,recuperar:1.2,recarga:7,duracaoMax:2.5,cor:'#b678ff',olhoEscala:1.6,olhoBrilho:4.0,brilhoAltura:3.2,recuo:0.3};") > 0,
  'INVESTIDA_ALFA confere (mirar 0,8s, vel 26 u/s, faixa 10–30u, antecipação 0,35s, recuperar 1,2s, recarga 7s, roxo #b678ff)');
ok(html.indexOf('👹 A investida do Alfa: ele para, brilha roxo e mira por um instante — depois dispara em linha reta, sem conseguir virar. Desvie para o lado e deixe ele passar direto!') > 0,
  'a ajuda do menu explica a investida do Alfa');
ok((html.match(/stInvestidas/g) || []).length >= 2 && html.indexOf('id="stInvestidas"') > 0,
  'card "Investidas desviadas" (stInvestidas) na tela de estatísticas e ligado no refresh');
ok(html.indexOf('G.evInvestidas') > 0 && html.indexOf('desviada') > 0,
  'o resumo do fim de noite/Infinita cita as investidas desviadas');

// ---------- cenário: Noite 2 com Alfa ----------
teste.novaNoite(2);
let p = pontoLimpo();
teste.teleportar(p.x, p.y, p.z);
ok(teste.forcarEvento('alfa'), 'forcarEvento(alfa) começa o evento');
passo(2);
const ia = alfaIdx();
ok(ia >= 0 && ev().comedores === 2, `(Alfa) com o Alfa, são 2 Comedores (índice ${ia})`);
ok(!!alfa() && alfa().escala === 1.35 && alfa().coroa === true, 'Alfa maior (escala 1,35) com coroa dourada');
const dir = direcaoLimpa(p);
// a recarga nasce pronta (0): segurar em 7s até o cenário estar montado,
// senão a investida começa sozinha antes de o teste ler os contadores
teste.definirInvestidaEspera(7);
// o Comedor normal fica longe, patrulhando — só o Alfa persegue
teste.posicionarComedorI(0, 60, 0, 0, 'patrol');
teste.limparFarejo(0);
// o Alfa atrás do jogador, a 12u (gatilho hospedado: 16u; dentro do
// raio de 15u do Pirilampo, para o aviso dele disparar ANTES da mira)
teste.posicionarComedorI(ia, -dir.x * 12, 0, -dir.z * 12);
passo(3);
ok(!!alfa() && alfa().estado === 'chase', `Alfa persegue o jogador a 12u (estado=${alfa() && alfa().estado})`);
ok(!!alfa() && alfa().interceptando === false, 'Alfa sozinho na caçada é o perseguidor direto');

// ---------- começo natural + aviso + visuais da mira ----------
const malhasAntes = teste.estadoJardins().malhasCena;
const mirarSomAntes = ev().alfaMirarSom;
const invEstAntes = ev().investidasEstatisticas;
teste.definirInvestidaEspera(0); // recarga pronta: a mira começa sozinha
ok(esperarFase('mirar', 15), 'Alfa mira sozinho (investida=mirar) com a recarga pronta');
const evMirar = ev();
ok(elementos['toast'] && elementos['toast'].innerHTML.includes('vai investir'),
  'aviso da primeira investida ("vai investir")');
ok(!!evMirar.alfa && evMirar.alfa.investidaBrilho > 0, `brilho roxo da mira visível (opacidade=${evMirar.alfa && evMirar.alfa.investidaBrilho.toFixed(2)})`);
ok(!!evMirar.alfa && evMirar.alfa.investidaOlho === 1.6, `olhos mais inflamados na mira (escala=${evMirar.alfa && evMirar.alfa.investidaOlho})`);
ok(!!evMirar && evMirar.alfaMirarSom === mirarSomAntes + 1, `rugido grave da mira tocou (sons=${evMirar && evMirar.alfaMirarSom})`);
// na mira o Alfa paira: quase não sai do lugar em 10 frames — e o corpo
// recua (o recuo soma +0,3 ao rotation.z do rig a cada frame da mira)
const posMirar1 = { x: alfa().x, y: alfa().y, z: alfa().z };
passo(10);
const evMirar2 = ev();
const dMirar = Math.hypot(evMirar2.alfa.x - posMirar1.x, evMirar2.alfa.y - posMirar1.y, evMirar2.alfa.z - posMirar1.z);
ok(dMirar < 1, `Alfa paira na mira (moveu ${dMirar.toFixed(2)}u em 10 frames)`);
ok(!!evMirar2.alfa && evMirar2.alfa.investidaRotZ > 0.1, `corpo recua na mira (rotZ=${evMirar2.alfa && evMirar2.alfa.investidaRotZ.toFixed(2)})`);
const malhasDepois = teste.estadoJardins().malhasCena;
ok(malhasDepois === malhasAntes, `(0 malhas) o brilho é sprite: malhas visíveis não mudam (${malhasAntes} → ${malhasDepois})`);

// ---------- investida: ponto travado, velocidade, desvio ----------
// o jogador voa para frente durante a mira e a carga: o ponto travado
// fica para trás e o Alfa passa direto
voarFrente(60, dir);
ok(!!alfa() && (alfa().investida === 'investir' || alfa().investida === 'recuperar'),
  `Alfa investe (investida=${alfa() && alfa().investida})`);
// espera a investida de verdade (a mira pode ainda estar correndo)
let faseInv = alfa().investida;
for (let f = 0; f < 60 && faseInv !== 'investir'; f++) { voarFrente(1, dir); faseInv = alfa().investida; }
ok(faseInv === 'investir', `Alfa investindo (investida=${faseInv})`);
const alvo1 = alfa().investidaAlvo;
const distAlvo1 = dist3({ x: alfa().x, y: alfa().y, z: alfa().z }, alvo1);
voarFrente(10, dir);
// a velocidade do Alfa sobe em rampa (12,7 → 26 u/s): mede o fecho e a
// velocidade instantânea depois da rampa (30 frames de investida)
voarFrente(20, dir);
const velCarga = alfa().vel;
const alvo2 = alfa().investidaAlvo;
const distAlvo2 = dist3({ x: alfa().x, y: alfa().y, z: alfa().z }, alvo2);
ok(!!alvo1 && !!alvo2 && alvo1.x === alvo2.x && alvo1.y === alvo2.y && alvo1.z === alvo2.z,
  'a mira não muda no meio da investida (direção travada)');
ok(alfa().investida === 'investir' && velCarga > 20, `investida é o dobro da perseguição (vel ${velCarga.toFixed(1)} u/s, perseguição ~12,7 u/s)`);
ok(distAlvo1 - distAlvo2 > 6.5, `investida fecha a distância rápido (dist ao alvo ${distAlvo1.toFixed(1)} -> ${distAlvo2.toFixed(1)} em 30 frames, ~26 u/s)`);
// fim da investida sem roubo: o jogador voou para longe do ponto travado
// e o desvio conta na noite e nas estatísticas (o jogador continua
// voando durante a espera, senão o Alfa o alcança no ponto travado)
const invNoiteAntes = ev().investidasNoite;
ok(esperarFase('recuperar', 150, dir), 'Alfa recupera o fôlego (investida=recuperar)');
const evRec = ev();
ok(!!evRec && evRec.investidasNoite === invNoiteAntes + 1, `desvio conta na noite (investidas ${invNoiteAntes} -> ${evRec.investidasNoite})`);
ok(!!evRec && evRec.investidasEstatisticas === invEstAntes + 1, `desvio conta nas estatísticas (${invEstAntes} -> ${evRec.investidasEstatisticas})`);
// recuperação: volta a 'nenhuma' com a recarga cheia (7s, regressiva),
// sem investir de novo na hora
ok(esperarFase('nenhuma', 100), 'investida termina (investida=nenhuma)');
const evFimInv = ev();
ok(!!evFimInv.alfa && evFimInv.alfa.investidaEspera > 6, `recarga recomeça cheia (espera=${evFimInv.alfa && evFimInv.alfa.investidaEspera.toFixed(2)}s de 7s)`);
passo(10);
ok(alfa().investida === 'nenhuma', 'sem investida imediata (recarga de 7s)');

// ---------- aviso uma só vez por evento ----------
avancarTempo(4000); // o toast do aviso some (3s)
ok(elementos['toast'].style.display === 'none', 'o toast do aviso some depois de 3s');
ok(teste.forcarInvestida(), 'força a mira de novo no mesmo evento');
ok(esperarFase('mirar', 5), 'segunda mira começa');
ok(elementos['toast'].style.display === 'none', 'aviso da investida uma só vez por evento (sem 2º toast)');

// ---------- roubo no meio da investida: acaba sem contar desvio ----------
// o jogador fica parado no ponto limpo (sem corrente por perto para
// levantá-lo) e o Alfa é colado nele durante a investida
p = pontoLimpo();
teste.teleportar(p.x, p.y, p.z);
ok(esperarFase('investir', 60), 'Alfa investindo antes do roubo');
const invNoiteRoubo = ev().investidasNoite;
teste.posicionarComedorI(ia, 2, 0, 0); // Alfa a 2u do jogador
passo(3);
const evRoubo = ev();
ok(!!evRoubo.alfa && evRoubo.alfa.roubou === true, 'Alfa roubou na investida');
ok(!!evRoubo.alfa && evRoubo.alfa.investida === 'recuperar', 'roubo encerra a investida (investida=recuperar)');
ok(!!evRoubo && evRoubo.investidasNoite === invNoiteRoubo, `roubo não conta desvio (investidas=${evRoubo.investidasNoite})`);

// ---------- névoa cancela a investida ----------
ok(teste.forcarInvestida(), 'força a mira para a névoa');
ok(esperarFase('mirar', 5), 'Alfa mirando antes da névoa');
const nuvens = teste.estadoNuvens();
ok(nuvens.length > 0, `há nuvens de névoa no céu (${nuvens.length})`);
if (nuvens.length > 0) {
  teste.teleportar(nuvens[0].x, nuvens[0].y, nuvens[0].z); // jogador some na nuvem
  passo(3);
  ok(alfa().investida === 'nenhuma', 'névoa cancela a investida (investida=nenhuma)');
}

// ---------- Pó do Sono congela o relógio da investida ----------
p = pontoLimpo();
teste.teleportar(p.x, p.y, p.z);
teste.posicionarComedorI(ia, -dir.x * 15, 0, -dir.z * 15);
ok(teste.forcarInvestida(), 'força a mira para o Pó');
ok(esperarFase('mirar', 5), 'Alfa mirando antes do Pó');
const tempoAntesPo = alfa().investidaTempo;
teste.definirPo(1);
teste.usarPo();
passo(60); // 1s de Pó (congela por 3s)
ok(alfa().investidaTempo === tempoAntesPo, `Pó congela o relógio da mira (tempo ${tempoAntesPo.toFixed(3)} -> ${alfa().investidaTempo.toFixed(3)} em 60 frames)`);
passo(130); // o Pó acaba (3s) e a mira continua
const faseAposPo = alfa().investida;
ok(faseAposPo === 'investir' || faseAposPo === 'recuperar' || alfa().investidaTempo < tempoAntesPo,
  `depois do Pó, a investida continua (investida=${faseAposPo}, tempo=${alfa().investidaTempo.toFixed(2)})`);

// ---------- pinça: interceptador não investe; direto, investe ----------
teste.novaNoite(2);
p = pontoLimpo();
teste.teleportar(p.x, p.y, p.z);
teste.forcarEvento('alfa');
passo(2);
const ia2 = alfaIdx();
ok(ia2 >= 0, 'Alfa novo para a pinça');
const dir2 = direcaoLimpa(p);
teste.posicionarComedorI(0, dir2.x * 15, 0, dir2.z * 15, 'patrol');
teste.posicionarComedorI(ia2, -dir2.x * 15, 0, -dir2.z * 15);
teste.limparFarejo(0);
passo(3);
ok(ec(0).estado === 'chase' && ec(ia2).estado === 'chase', '(pinça) os dois perseguem');
ok(ec(ia2).interceptando === true, '(pinça) o Alfa intercepta (não é o perseguidor direto)');
teste.definirInvestidaEspera(0);
passo(5);
ok(alfa().investida === 'nenhuma', 'interceptador não investe (investida=nenhuma)');
teste.posicionarComedorI(0, 60, 0, 0); // o 1º desiste: o Alfa vira o direto
passo(3);
ok(ec(ia2).interceptando === false, '(pinça) o Alfa vira o perseguidor direto');
ok(esperarFase('mirar', 15), 'Alfa direto investe (investida=mirar)');

// ---------- sons desligados: a investida acontece sem som ----------
const mirarSomOff = ev().alfaMirarSom;
const invSomOff = ev().alfaInvestidaSom;
teste.definirSons(false);
ok(teste.forcarInvestida(), 'força a mira com sons desligados');
ok(esperarFase('investir', 60), 'investida sem som acontece (investida=investir)');
const evSomOff = ev();
ok(evSomOff.alfaMirarSom === mirarSomOff && evSomOff.alfaInvestidaSom === invSomOff,
  `sons desligados: nenhum som da investida contou (mirar ${mirarSomOff} -> ${evSomOff.alfaMirarSom}, investida ${invSomOff} -> ${evSomOff.alfaInvestidaSom})`);
teste.definirSons(true);

// ---------- Noite Infinita: a investida funciona na corrida ----------
teste.iniciarInfinito();
teste.irParaOndaInfinita(2);
p = pontoLimpo();
teste.teleportar(p.x, p.y, p.z);
teste.forcarEvento('alfa');
passo(2);
const iaInf = alfaIdx();
ok(iaInf >= 0, 'Alfa na onda 2 da Infinita');
const dirInf = direcaoLimpa(p);
for (let i = 0; i < teste.estadoComedores().lista.length; i++) {
  if (i !== iaInf) { teste.posicionarComedorI(i, 60, 0, 0, 'patrol'); teste.limparFarejo(i); }
}
teste.posicionarComedorI(iaInf, -dirInf.x * 15, 0, -dirInf.z * 15);
const invInfAntes = ev().investidasNoite;
ok(teste.forcarInvestida(), 'força a mira na Infinita');
ok(esperarFase('mirar', 5), 'Alfa mira na Infinita');
voarFrente(60, dirInf);
let faseInf = alfa().investida;
for (let f = 0; f < 60 && faseInf !== 'investir'; f++) { voarFrente(1, dirInf); faseInf = alfa().investida; }
ok(faseInf === 'investir' || faseInf === 'recuperar', `Alfa investe na Infinita (investida=${faseInf})`);
ok(esperarFase('recuperar', 150, dirInf), 'Alfa recupera na Infinita');
ok(ev().investidasNoite === invInfAntes + 1, `desvio na Infinita conta na noite (investidas ${invInfAntes} -> ${ev().investidasNoite})`);

// ---------- resumo ----------
console.log(`\nTESTE HOSPEDADA INVESTIDA: ${falhas.length === 0 ? 'OK' : 'FALHOU'} (${total - falhas.length}/${total} verificações)`);
if (falhas.length) { console.log('Falhas:'); falhas.forEach(f => console.log(' - ' + f)); process.exit(1); }

})();
