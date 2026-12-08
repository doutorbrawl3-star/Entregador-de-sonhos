// teste-hospedada-cadeia.js — verifica as 🔗 ENTREGAS EM CADEIA na versão
// HOSPEDADA (artifact entregador-de-sonhos-3d): ao entregar um pedido
// especial, a casa vizinha mais próxima sem pedido pendente também quer
// um sonho (o mesmo tipo que o jogador carrega, ou um tipo novo), valendo
// +4 ⭐ fixos além do ganho normal. A cadeia é um bônus opcional: não
// conta nos pedidos da noite (o contador de entregas não anda), não
// encadeia a cadeia e expira ao amanhecer. Marcador verde-menta #8affd1.
// Carrega o Three.js que o próprio artifact embarca (assets/three.min.js)
// + o script do jogo extraído do index.html, com stubs de DOM/WebGL.
// Uso: node teste-hospedada-cadeia.js (sai com código 0 se tudo passar)
// Ganchos novos que a hospedada precisa expor (mesmos nomes da versão de
// arquivos): estadoCadeias() e entregarCadeia(). O minimapa expõe as
// cadeias em minimapaUltimo().cadeias.
// ATENÇÃO: na hospedada o sonho é 'juventude' (não 'jovem'), o gatilho de
// perseguição é 16u, a Festa é #b78bff e o ganho inclui o bônus de combo
// (base 10 + 5 na 1ª metade + min(6, (combo-1)*2)) — o ganho esperado
// aqui é calculado com a fórmula da hospedada, não a dos arquivos.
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

(async () => {
// ---------- boot ----------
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
// ganho esperado pela fórmula DA HOSPEDADA (completeDelivery): base 10,
// +5 na 1ª metade da noite, + min(6, (combo-1)*2) de combo; lua cheia
// ×1,5 (arredondado); Oficina Nv.1 ×1 / Nv.2 ×1,25 / Nv.3 ×1,5 (e ×2 se
// lapidado); por cima, o bônus fixo (especial +8, cadeia +4) e +3 se o
// evento nevoeiro estiver ativo. entregasFeitas = entregas já feitas
// nesta noite (o combo da entrega que vem é entregasFeitas + 1).
function ganhoEsperado(tipo, entregasFeitas, bonusFixo) {
  const noite = teste.estadoNoite();
  const of = teste.estadoOficina();
  const ev = teste.estadoEvento();
  const nv = (of.niveis && of.niveis[tipo]) || 1;
  const multNv = { 1: 1, 2: 1.25, 3: 1.5 }[nv] || 1;
  const multLap = of.lapidado === tipo ? 2 : 1;
  const primeiraMetade = 15; // no começo da noite timeLeft = duration
  const comboBonus = Math.min(6, entregasFeitas * 2);
  let base = 10 + 5 + comboBonus;
  if (noite.luaCheia) base = Math.round(base * 1.5);
  base = Math.round(base * multNv * multLap);
  const nevoeiro = (ev.ativo && ev.tipo === 'nevoeiro') ? 3 : 0;
  return base + bonusFixo + nevoeiro;
}
function tipoEspecial() {
  const casas = (teste.estadoOrbes().casas || []);
  const esp = casas.find(c => c.especial);
  return esp ? esp.tipo : null;
}
// Noite 1 limpa, com o especial forçado na 1ª casa ativa, pronta para
// entregar o especial como 1ª entrega (combo 1, sem bônus de combo).
function noite1ComEspecial() {
  teste.novaNoite(1);
  passo(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
  ok(teste.forcarPedidoEspecial(), 'especial forçado na 1ª casa ativa');
  return tipoEspecial();
}

ok(!!teste && typeof teste.estadoCadeias === 'function' && typeof teste.entregarCadeia === 'function',
  'ganchos estadoCadeias/entregarCadeia expostos');
if (typeof teste.estadoCadeias !== 'function' || typeof teste.entregarCadeia !== 'function') {
  console.log('\nHOUVE FALHAS — a hospedada ainda não tem as Entregas em cadeia');
  process.exit(1);
}
ok(html.includes('Entregas em cadeia'), 'a ajuda do menu explica as entregas em cadeia');
ok(!!teste && (teste.estadoEstatisticas().cadeias === 0 || teste.estadoEstatisticas().cadeias === undefined),
  `estatística de cadeias começa zerada (cadeias=${teste.estadoEstatisticas().cadeias})`);

// ---------- Noite 1: entregar o especial cria a cadeia ----------
const tipoEsp = noite1ComEspecial();
ok(!!tipoEsp, `o especial tem um tipo (${tipoEsp})`);
const orbesAntes = teste.estadoOrbes().casas.length;
ok(orbesAntes === 3, `Noite 1 tem 3 casas com sonho antes da entrega (orbes=${orbesAntes})`);
const somAntes = teste.estadoCadeias().som;
// o esperado é calculado ANTES da entrega: o lapidado é consumido nela
const espEsperado = ganhoEsperado(tipoEsp, 0, 8);
const malhasAntesCadeia = teste.estadoMalhas().total;
const entEsp = teste.entregarTipo(tipoEsp);
ok(!!entEsp && entEsp.entregue && entEsp.ganho === espEsperado,
  `entrega do especial vale o esperado antes da cadeia (ganho=${entEsp && entEsp.ganho}, esperado ${espEsperado})`);
const cad1 = teste.estadoCadeias();
ok(!!cad1 && cad1.quantidade === 1 && cad1.restantes === 1,
  `entregar o especial cria 1 cadeia (quantidade=${cad1 && cad1.quantidade}, restantes=${cad1 && cad1.restantes})`);
ok(!!cad1 && !!cad1.lista[0].morador && !!cad1.lista[0].tipo,
  `a cadeia tem morador e tipo (${cad1 && cad1.lista[0].morador} quer ${cad1 && cad1.lista[0].tipo})`);
// a hospedada EMBARALHA as casas com pedido a cada noite (não são as
// casas 0-2 como nos arquivos): a prova de que a cadeia não roubou um
// pedido é que uma 4ª casa ganhou sonho — eram 3, agora são 4
ok(teste.estadoOrbes().casas.length === orbesAntes + 1,
  `a cadeia nasce numa casa sem pedido (casas com sonho ${orbesAntes} → ${teste.estadoOrbes().casas.length})`);
ok(!!cad1 && cad1.lista[0].marcadorMenta, 'marcador da cadeia é verde-menta (orbe #8affd1)');
// a placa mostra o NOME do sonho, não o id — na hospedada o id é
// 'juventude' e o nome é 'Jovem' (nos arquivos os dois são 'jovem')
const nomePlaca = cad1.lista[0].tipo === 'juventude' ? 'JOVEM' : cad1.lista[0].tipo.toUpperCase();
ok(!!cad1 && String(cad1.lista[0].placa).includes('🔗') && String(cad1.lista[0].placa).includes(cad1.lista[0].curto)
  && String(cad1.lista[0].placa).includes(nomePlaca),
  `placa da cadeia mostra o morador e o sonho ("${cad1 && cad1.lista[0].placa}")`);
ok(!!cad1 && !cad1.lista[0].dourado && !cad1.lista[0].relampago && !cad1.lista[0].especial,
  'a cadeia nunca é dourada, relâmpago nem especial ao mesmo tempo');
ok(!!cad1 && cad1.som === somAntes + 1, `o sino da cadeia tocou 1x (som=${cad1 && cad1.som}, antes ${somAntes})`);
ok(String(entEsp.msg).includes('🔗') && String(entEsp.msg).includes(cad1.lista[0].morador),
  `a entrega do especial anuncia a cadeia na mensagem (msg="${entEsp && entEsp.msg}")`);
passo(3); // o minimapa só redesenha no loop
ok(teste.minimapaUltimo().cadeias === 1, `minimapa marca 1 cadeia (cadeias=${teste.minimapaUltimo().cadeias})`);
// entregar a cadeia: ganho normal + 4, sem tocar no contador de entregas
const tipoCad = cad1.lista[0].tipo;
const cadEsperado = ganhoEsperado(tipoCad, 1, 4);
// o contador de entregas é o "N/M" antes do sufixo de combo (" · 🔥 x2")
function entregasHud() { return String(elementos['hudGoal'].textContent).split(' · ')[0]; }
const hudAntes = entregasHud();
const totalAntes = teste.estadoCadeias().total;
const entCad = teste.entregarCadeia();
ok(!!entCad && entCad.ganho === cadEsperado,
  `entrega em cadeia vale ganho normal + 4 (ganho=${entCad && entCad.ganho}, esperado ${cadEsperado})`);
ok(!!entCad && entCad.cadeiaEntregue, 'casa da cadeia marcada como entregue');
ok(!!entCad && entCad.restantesAntes === entCad.restantesDepois,
  `a cadeia não mexe nos pedidos restantes (antes=${entCad && entCad.restantesAntes}, depois=${entCad && entCad.restantesDepois})`);
ok(entregasHud() === hudAntes,
  `o contador de entregas não anda com a cadeia (hudGoal="${entregasHud()}", antes "${hudAntes}")`);
ok(!!entCad && entCad.cadeias === totalAntes + 1, `estatística conta 1 cadeia (cadeias=${entCad && entCad.cadeias})`);
ok(teste.estadoCadeias().entreguesNoite === 1 && teste.estadoCadeias().bonusNoite === 4,
  `contadores da noite: 1 cadeia e +4 ⭐ (entreguesNoite=${teste.estadoCadeias().entreguesNoite}, bonusNoite=${teste.estadoCadeias().bonusNoite})`);
ok(String(entCad.msg).includes('Entrega em cadeia') && String(entCad.msg).includes('+4 ⭐'),
  `mensagem da cadeia conta o bônus (msg="${entCad && entCad.msg}")`);
passo(3);
ok(teste.minimapaUltimo().cadeias === 0, 'minimapa não marca mais a cadeia entregue');
// regressão: a cadeia não cria mesh — mesma noite, antes da entrega do
// especial e depois da entrega da cadeia, com tempo para os efeitos
// transitórios (bursts, morador, popup) expirarem
passo(200); avancarTempo(3000); passo(3);
const malhasDepoisCadeia = teste.estadoMalhas().total;
ok(malhasDepoisCadeia === malhasAntesCadeia,
  `nenhuma mesh nova com a cadeia (total ${malhasAntesCadeia} → ${malhasDepoisCadeia})`);
ok(malhasDepoisCadeia < 900, `meshes na cena com as cadeias: ${malhasDepoisCadeia} (< 900)`);

// ---------- entregarPrimeira pula a cadeia ----------
const tipoEsp2 = noite1ComEspecial();
teste.entregarTipo(tipoEsp2);
ok(teste.estadoCadeias().quantidade === 1, 'cadeia criada de novo para o teste do pulo');
const hudAposEsp = entregasHud();
teste.entregarPrimeira();
passo(2);
ok(teste.estadoCadeias().quantidade === 1 && teste.estadoCadeias().restantes === 1,
  'entregarPrimeira não entrega a cadeia (ela continua pendente)');
ok(entregasHud() !== hudAposEsp,
  `entregarPrimeira entregou um pedido normal (hudGoal="${entregasHud()}", antes "${hudAposEsp}")`);

// ---------- sem sons, o sino da cadeia não toca ----------
const tipoEsp3 = noite1ComEspecial();
teste.definirSons(false);
const somAntesMudo = teste.estadoCadeias().som;
teste.entregarTipo(tipoEsp3);
ok(teste.estadoCadeias().quantidade === 1 && teste.estadoCadeias().som === somAntesMudo,
  `sem sons, a cadeia aparece mas o sino não toca (som=${teste.estadoCadeias().som}, antes ${somAntesMudo})`);
teste.definirSons(true);

// ---------- o especial que fecha a noite não cria cadeia ----------
teste.novaNoite(1);
passo(5);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
teste.entregarPrimeira(); passo(2);
teste.entregarPrimeira(); passo(2);
teste.forcarPedidoEspecial();
const tipoUltimo = tipoEspecial();
const entUltimo = teste.entregarTipo(tipoUltimo);
ok(!!entUltimo && entUltimo.entregue, 'o último especial da noite foi entregue');
ok(teste.estadoCadeias().quantidade === 0, 'o especial que fecha a noite não cria cadeia');
/* 🎉 desde o ciclo da Celebração, a última entrega da campanha não abre
   o resumo na hora: a festa da vitória roda 2,2s na cena e só então o
   resumo abre — por isso avança-se o tempo virtual E os quadros da festa */
avancarTempo(800); passo(150);
ok(teste.estadoNoite().modo === 'end', `a noite terminou com os 3 pedidos (modo=${teste.estadoNoite().modo})`);

// ---------- Noite 4: sem vizinho livre no começo ----------
teste.novaNoite(4);
passo(5);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
teste.forcarPedidoEspecial();
teste.entregarTipo(tipoEspecial());
ok(teste.estadoCadeias().quantidade === 0, 'sem vizinho livre, o especial não cria cadeia (Noite 4 no começo)');
teste.entregarPrimeira(); passo(2);
teste.forcarPedidoEspecial();
teste.entregarTipo(tipoEspecial());
const cad4 = teste.estadoCadeias();
ok(!!cad4 && cad4.quantidade === 1, 'com uma casa entregue, o segundo especial cria a cadeia');
// as casas com pedido são embaralhadas a cada noite: a prova de que a
// cadeia não comeu um pedido é que há 6 casas ativas (5 pedidos + a
// cadeia), não 5 — e a guarda de criarCadeia só aceita casa sem pedido
// pendente (uma casa já entregue pode receber a cadeia)
ok(teste.pedidosAtuais().length === 6,
  `a cadeia é uma 6ª casa ativa, sem roubar pedido (ativas=${teste.pedidosAtuais().length}, esperado 6 = 5 pedidos + 1 cadeia)`);

// ---------- fim de noite com cadeia entregue: o resumo cita as cadeias ----------
const tipoEsp4 = noite1ComEspecial();
teste.entregarTipo(tipoEsp4);
teste.entregarCadeia();
teste.entregarPrimeira(); passo(2);
teste.entregarPrimeira(); passo(2);
/* 🎉 a festa da vitória dura 2,2s na cena antes do resumo (ver acima) */
avancarTempo(800); passo(150);
ok(teste.estadoNoite().modo === 'end', 'a noite terminou com a cadeia entregue');
const resumo = teste.resumoNoiteHTML();
ok(String(resumo).includes('🔗') && String(resumo).includes('cadeia'),
  `resumo do fim de noite cita as cadeias ("${String(resumo).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 200)}")`);
ok(teste.estadoEstatisticas().cadeias >= 1, `total de cadeias no save cresceu (cadeias=${teste.estadoEstatisticas().cadeias})`);

// ---------- Noite Infinita: a cadeia paga e a onda fecha ----------
teste.iniciarInfinito();
passo(5);
teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais();
teste.entregarPrimeira(); passo(2); // 1 casa entregue, vizinho livre
teste.forcarPedidoEspecial();
const tipoEspInf = tipoEspecial();
const entEspInf = teste.entregarTipo(tipoEspInf);
ok(!!entEspInf && entEspInf.entregue, 'especial entregue na onda da Infinita');
const cadInf = teste.estadoCadeias();
ok(!!cadInf && cadInf.quantidade === 1, 'a cadeia nasce na onda da Infinita');
const moedasAntesInf = teste.estadoOficina().moedas;
const entCadInf = teste.entregarCadeia();
ok(!!entCadInf && entCadInf.ganho > 4,
  `a cadeia paga na Infinita (ganho=${entCadInf && entCadInf.ganho})`);
// o ganho da entrega é puro (sem Álbum/Títulos); as moedas podem trazer
// +50 a mais se esta entrega completou o Álbum (7 tipos)
const deltaMoedasInf = teste.estadoOficina().moedas - moedasAntesInf;
ok(deltaMoedasInf >= entCadInf.ganho && deltaMoedasInf <= entCadInf.ganho + 90,
  `as moedas da corrida somam o ganho da cadeia (moedas +${deltaMoedasInf}, ganho ${entCadInf.ganho}) — o extra legítimo é o bônus que coincide com a entrega: desafio do dia (15/25/40) e/ou Álbum (+50); o teto ganho+90 cobre um desafio + Álbum. Antes o check aceitava só ganho ou ganho+50 e falhou 1 vez com +15 (o desafio Fácil completou justo na cadeia, alvo sorteado, 2026-12-08)`);
for (let k = 0; k < 6; k++) { teste.entregarPrimeira(); passo(2); }
avancarTempo(800); passo(3); // a onda nova é agendada 700ms depois
ok(teste.estadoNoite().onda === 2, `a onda fecha depois da cadeia (onda=${teste.estadoNoite().onda})`);

console.log(`\n${total} verificações · ${falhas.length} falha(s)`);
console.log(falhas.length ? 'HOUVE FALHAS' : 'TUDO PASSOU');
process.exit(falhas.length ? 1 : 0);

})();
