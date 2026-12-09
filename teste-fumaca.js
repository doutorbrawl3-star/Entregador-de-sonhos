// teste-fumaca.js — teste de fumaça do jogo no Node, sem navegador.
// Carrega o Three.js r128 real e os 4 arquivos JS do jogo com stubs de
// DOM/WebGL, dispara o boot, começa a Noite 1 e roda alguns frames,
// verificando se a cena foi construída sem erros (casas detalhadas,
// jogador com asas de penas, marcadores) e sem posições NaN.
// Uso: node teste-fumaca.js   (sai com código 0 se tudo passar)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const BASE = __dirname;
// relógio falso: cada chamada de performance.now() avança 16 ms, para o
// teste do vento ter dt determinístico (o Clock do Three usa performance.now)
let tempoFake = 100000;
global.performance = { now: () => (tempoFake += 16) };
// Date.now falso, no mesmo relógio: o acaoNoToque usa Date.now() na
// guarda de 500ms entre pointerdown e click — com o relógio real, o
// intervalo entre o pointerdown da Fase D e o primeiro click do
// dorminhoco ficava em 510–770ms e o teste falhava quando a máquina
// corria mais rápido (a guarda engolia o click). Com o tempo falso a
// guarda vira determinística: o click da soltura (2 frames depois)
// continua ignorado e os clicks de seções depois passam sempre.
global.Date.now = () => tempoFake;
// diário de mensagens: a linha única de #msg é escrita por vários
// sistemas (fuga na névoa, aviso do Pirilampo, poste apagado...) e um
// aviso pode cobrir o anterior 1 frame depois — o teste registra cada
// escrita com o tempo falso, para verificar avisos transitórios sem
// depender de ler a tela no frame exato (flake da névoa, 2026-12-07)
const diarioMsg = [];
const THREE = require('./vendor/three-r128.min.js');
global.THREE = THREE;

// ---------- stubs de navegador ----------
const ouvintes = {}; // id -> { evento: [fn] }
function elemStub(id) {
  const el = {
    id, style: {}, textContent: '', innerHTML: '', className: '', children: [],
    clientWidth: 800, clientHeight: 600,
    // 🧳 Guia da mochila vazia: o jogo usa classList na linha da guia —
    // o stub espelha a API real (add/remove/contains/toggle)
    classList: (() => { const s = new Set(); return {
      add: (...c) => c.forEach(x => s.add(x)),
      remove: (...c) => c.forEach(x => s.delete(x)),
      toggle: (c, f) => { if (f === undefined) s.has(c) ? s.delete(c) : s.add(c); else f ? s.add(c) : s.delete(c); },
      contains: c => s.has(c),
    }; })(),
    appendChild(c) { this.children.push(c); }, removeChild() {}, setAttribute() {},
    querySelectorAll() { return []; },
    getContext: () => ctx2dStub(),
    // 🎯 Joystick flutuante: a zona mede a metade esquerda abaixo do HUD
    // (tela do stub: 800x600 — zona 400x480 a partir de y=120); a base
    // mede 100x100 como os outros elementos, então o raio é 50.
    getBoundingClientRect: () => (id === 'joy-zona' ? { left: 0, top: 120, width: 400, height: 480 } : { left: 0, top: 0, width: 100, height: 100 }),
    addEventListener(ev, fn) { (ouvintes[id] = ouvintes[id] || {})[ev] = ((ouvintes[id] || {})[ev] || []).concat(fn); },
    removeEventListener() {},
    click() { ((ouvintes[id] || {}).click || []).forEach(fn => fn({ preventDefault() {} })); },
    // 👆 disparar: o stub só tinha click(); o pointerdown (ação no
    // toque, Missão 02 Fase D) precisa do mesmo caminho para o teste
    // simular o dedo pousando no botão, sem soltar
    disparar(ev) { ((ouvintes[id] || {})[ev] || []).forEach(fn => fn({ preventDefault() {} })); },
  };
  if (id === 'msg') {
    // o texto da mensagem passa pelo diário (ver o comentário acima):
    // a leitura continua igual, mas cada escrita fica registrada
    let _texto = '';
    Object.defineProperty(el, 'textContent', {
      get: () => _texto,
      set: v => { _texto = v; diarioMsg.push({ t: tempoFake, texto: String(v) }); },
    });
  }
  // innerHTML: no navegador, zerar o innerHTML remove os filhos — o
  // stub precisa do mesmo comportamento, senão appendChild acumula
  // filhos que já foram "apagados" (o resumo animado recria as 3
  // estrelas a cada noite e contaria 3, 6, 9... filhos)
  let _html = '';
  Object.defineProperty(el, 'innerHTML', {
    get: () => _html,
    set: v => { _html = String(v); if (v === '') el.children = []; },
  });
  return el;
}
function ctx2dStub() {
  // qualquer método vira noop; gradientes devolvem um objeto com
  // addColorStop (o jogo desenha a lua e o halo com gradiente radial) e
  // qualquer propriedade pode ser escrita
  const gradiente = { addColorStop() {} };
  return new Proxy({}, {
    get: (t, k) => (k === 'measureText' ? () => ({ width: 10 })
      : (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') ? () => gradiente
      : (...a) => {}),
    set: () => true,
  });
}
const elementos = {};
const docOuvintes = {};
global.document = {
  getElementById: id => (elementos[id] = elementos[id] || elemStub(id)),
  createElement: tag => elemStub(tag),
  addEventListener: (ev, fn) => { (docOuvintes[ev] = docOuvintes[ev] || []).push(fn); },
};
global.window = global;
global.navigator = { vibrate() {} };
global.devicePixelRatio = 1;
global.localStorage = { _m: new Map(), getItem(k) { return this._m.get(k) || null; }, setItem(k, v) { this._m.set(k, v); }, removeItem(k) { this._m.delete(k); } };
global.addEventListener = (ev, fn) => { (docOuvintes[ev] = docOuvintes[ev] || []).push(fn); };

// ---------- WebGLRenderer falso: só captura a cena do render() ----------
let ultimaCena = null, ultimaCamera = null, framesRenderizados = 0;
class RendererFalso {
  constructor() { this.domElement = elemStub('canvas'); this.shadowMap = {}; this._pr = 1; }
  setPixelRatio(v) { this._pr = v; } getPixelRatio() { return this._pr; } setSize() {} render(cena, camera) { ultimaCena = cena; ultimaCamera = camera; framesRenderizados++; }
}
THREE.WebGLRenderer = RendererFalso;

// ---------- requestAnimationFrame: roda N frames sob demanda ----------
let filaRAF = [];
global.requestAnimationFrame = fn => { filaRAF.push(fn); return filaRAF.length; };
function rodarFrames(n) {
  for (let i = 0; i < n; i++) {
    const fns = filaRAF; filaRAF = [];
    fns.forEach(fn => fn());
  }
}

// ---------- carrega os arquivos do jogo na ordem ----------
for (const nome of ['sonhos', 'save', 'desafio', 'album', 'historias', 'titulos', 'nivel', 'missoes', 'oficina', 'criacao', 'loja', 'jogo']) {
  vm.runInThisContext(fs.readFileSync(path.join(BASE, 'js', `${nome}.js`), 'utf-8'), { filename: `${nome}.js` });
}

// ---------- boot: dispara DOMContentLoaded ----------
(docOuvintes.DOMContentLoaded || []).forEach(fn => fn());

// ---------- o boot agora é assíncrono (Missão 02, Fase F, 2026-12-07):
// ---------- a tela de carregamento fatia o boot em passos com
// ---------- requestAnimationFrame — o resto do teste roda dentro desta
// ---------- IIFE assíncrona, que drena a fila de rAF um quadro por vez
// ---------- (deixando as continuações do boot rodarem) até o jogo
// ---------- avisar que terminou. Antes o boot era síncrono e o teste
// ---------- seguia direto daqui. ----------
(async () => {
  // 🌙 Tela de carregamento real: espera o boot terminar antes de clicar
  // em JOGAR — sem o estadoCarregamento o jogo antigo nunca avisa, e o
  // teste falha aqui em vez de quebrar 900 checks depois.
  const estadoCarreg = () => (global.__jogoTeste && __jogoTeste.estadoCarregamento)
    ? __jogoTeste.estadoCarregamento() : { pronto: false, pct: 0, rotulo: '', passos: [] };
  let esperaBoot = 0;
  while (!estadoCarreg().pronto && esperaBoot < 100) { rodarFrames(1); await Promise.resolve(); esperaBoot++; }
  rodarFrames(3);

// ---------- começa a Noite 1 (botão JOGAR) ----------
elementos['btn-jogar'].click();
rodarFrames(8);

// 📊 Desempenho: a qualidade automática nasce LIGADA no jogo de
// verdade, mas o teste desliga logo após o boot — o relógio falso
// avança 16ms por chamada de performance.now() e as seções pesadas
// fazem o loop "rodar" a ~21 FPS, o que degradaria o nível sem motivo
// (e esconderia o vento, que some sem sombras efetivas). O medidor
// continua medindo; só a decisão fica desligada — a seção do medidor
// liga de novo para os cenários dela e desliga no fim.
// (o `const teste` só nasce lá embaixo, na seção da chuva — aqui o
// gancho é lido direto do global.)
global.__jogoTeste.definirQualidadeAuto(false);

// ---------- verificações ----------
const falhas = [];
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }

// ---------- 🌙 Tela de carregamento real (Missão 02, Fase F) ----------
// O boot terminou antes do JOGAR (a espera acima): a barra chegou a 100%
// com o rótulo "Pronto!", a tela de carga sumiu e o menu apareceu. O
// getElementById (e não elementos[]) cria o stub se ele não existir, para
// o check falhar limpo em vez de quebrar quando o recurso não existe.
const carreg = estadoCarreg();
ok(esperaBoot < 100, `boot terminou (${esperaBoot} passos de rAF)`);
ok(carreg.pronto, 'boot avisou que terminou (estadoCarregamento.pronto)');
ok(carreg.pct === 100, `barra chegou a 100% (pct=${carreg.pct})`);
ok(carreg.rotulo === 'Pronto!', `rótulo final é "Pronto!" (rotulo="${carreg.rotulo}")`);
ok(document.getElementById('tela-carregamento').style.display === 'none', 'tela de carregamento sumiu no fim do boot');
ok(carreg.menuAoFim === 'flex', `menu apareceu no fim do boot (menuAoFim="${carreg.menuAoFim}")`);
ok(document.getElementById('carreg-fill').style.width === '100%', `barra com 100% de largura (width="${document.getElementById('carreg-fill').style.width}")`);
ok(document.getElementById('carreg-pct').textContent === '100%', `porcentagem escrita é 100% (pct="${document.getElementById('carreg-pct').textContent}")`);
const passosCarreg = carreg.passos;
ok(passosCarreg.length >= 8, `passos do carregamento: ${passosCarreg.length} (>= 8)`);
ok(passosCarreg[0] && passosCarreg[0].pct === 5, `1º passo é o save, 5% (pct=${passosCarreg[0] && passosCarreg[0].pct})`);
ok(passosCarreg.length > 0 && passosCarreg[passosCarreg.length - 1].pct === 100, 'último passo é 100%');
ok(passosCarreg.every((p, i) => i === 0 || p.pct >= passosCarreg[i - 1].pct), 'porcentagem nunca volta (monotônica)');
ok(new Set(passosCarreg.map(p => p.rotulo)).size === passosCarreg.length, 'cada passo tem seu rótulo (sem repetir)');
ok(passosCarreg.every(p => typeof p.rotulo === 'string' && p.rotulo.length > 3), 'todos os rótulos são texto legível');
// a mudança viaja nos standalones
const stC = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
const stOffC = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
ok(stC.includes('tela-carregamento') && stC.includes('passoCarregamento'), 'standalone.html com a tela de carregamento');
ok(stOffC.includes('tela-carregamento') && stOffC.includes('passoCarregamento'), 'standalone-offline.html com a tela de carregamento');

ok(framesRenderizados >= 10, `frames renderizados (${framesRenderizados} >= 10)`);
ok(!!ultimaCena, 'cena capturada no render()');

let totalMeshes = 0, totalLuzes = 0, asasPena = 0, grupos = 0, semNaN = true, casas = [];
ultimaCena.traverse(o => {
  if (o.isMesh) {
    totalMeshes++;
    if (o.geometry && o.geometry.type === 'ShapeGeometry') asasPena++;
    const p = o.geometry && o.geometry.attributes && o.geometry.attributes.position;
    if (p) for (let i = 0; i < p.array.length; i++) if (!Number.isFinite(p.array[i])) semNaN = false;
  }
  if (o.isLight) totalLuzes++;
  if (o.isGroup) grupos++;
  if (!Number.isFinite(o.position.x) || !Number.isFinite(o.position.y) || !Number.isFinite(o.position.z)) semNaN = false;
});
// casas: grupos com muitos filhos (base + beiral + telhado + varanda + janelas...)
ultimaCena.children.forEach(c => { if (c.isGroup && c.children.length >= 30) casas.push(c); });

ok(totalMeshes > 350, `meshes na cena: ${totalMeshes} (> 350, casas detalhadas)`);
ok(casas.length === 8, `casas detalhadas encontradas: ${casas.length} (esperado 8)`);
ok(casas.every(c => c.children.length >= 40), `filhos por casa: ${casas.map(c => c.children.length).join(', ')} (>= 40 cada)`);
ok(asasPena === 2, `asas com penas (ShapeGeometry): ${asasPena} (esperado 2)`);
ok(totalLuzes >= 5, `luzes na cena: ${totalLuzes} (lua + ambiente + lanterninha + marcadores >= 5)`);
ok(semNaN, 'nenhuma posição ou vértice com NaN/Infinity');
ok(!!ultimaCamera && ultimaCamera.position.length() > 0, 'câmera posicionada');

// ---------- tipo de sonho novo: Aventura (laranja) ----------
const aventura = SONHOS.find(s => s.id === 'aventura');
ok(SONHOS.length === 7, `tipos de sonho: ${SONHOS.length} (esperado 7)`);
ok(!!aventura, 'tipo Aventura existe em SONHOS');
ok(!!aventura && aventura.nome === 'Aventura', `nome do tipo novo: ${aventura && aventura.nome} (esperado Aventura)`);
ok(!!aventura && aventura.cor === '#ff6a1a', `cor da Aventura: ${aventura && aventura.cor} (esperado #ff6a1a, laranja)`);
ok(new Set(SONHOS.map(s => s.cor)).size === SONHOS.length, 'todos os tipos de sonho têm cores distintas');

// ---------- 🏠 Casas com identidade: cada casa tem arquétipo próprio ----------
// (direção artística: telhado, varanda, jardim e chaminé variam por casa,
// amarrados ao morador — o jogador reconhece cada casa de longe, sem ler nada)
ok(!!CASAS && CASAS.length === 8, `CASAS: ${CASAS && CASAS.length} arquétipos (esperado 8)`);
const telhadosValidos = ['piramide', 'duas-aguas', 'inclinado', 'plano', 'torre'];
const varandasValidas = ['padrao', 'corrida', 'sacada', 'toldo'];
const jardinsValidos = ['flores', 'pedras', 'arbusto', 'lanterna', 'cerca'];
const chaminesValidas = ['esquerda', 'direita', 'dupla', 'nenhuma'];
ok(CASAS.every(c => telhadosValidos.includes(c.telhado)), 'todos os telhados são tipos válidos');
ok(CASAS.every(c => varandasValidas.includes(c.varanda)), 'todas as varandas são tipos válidos');
ok(CASAS.every(c => jardinsValidos.includes(c.jardim)), 'todos os jardins são tipos válidos');
ok(CASAS.every(c => chaminesValidas.includes(c.chamine)), 'todas as chaminés são tipos válidos');
ok(new Set(CASAS.map(c => `${c.telhado}/${c.varanda}/${c.jardim}/${c.chamine}`)).size === 8,
  'as 8 casas têm combinações diferentes (nenhuma casa é cópia de outra)');
ok(new Set(CASAS.map(c => c.telhado)).size === 5, `5 tipos de telhado em uso (${[...new Set(CASAS.map(c => c.telhado))].join(', ')})`);
ok(new Set(CASAS.map(c => c.varanda)).size === 4, '4 tipos de varanda em uso');
ok(new Set(CASAS.map(c => c.jardim)).size === 5, '5 tipos de jardim em uso');
ok(new Set(CASAS.map(c => c.chamine)).size === 4, '4 variantes de chaminé em uso');

// ---------- chuva: Noite 2 tem chuva leve, Noite 1 não ----------
const teste = global.__jogoTeste;
ok(!!teste, 'gancho de teste (__jogoTeste) exposto');
// 🌅 esperar o fim da noite: a última entrega abre a festa da vitória
// (2,2s) e só então o resumo aparece — as seções que completam a noite
// e leem o resumo (ou o estado pós-noite) esperam a festa acabar aqui.
// A espera é por estado (a festa termina), não por frames fixos, para
// não depender do relógio falso; os 40 frames finais deixam a contagem
// do resumo pousar no valor exato.
function esperarFimNoite() {
  for (let i = 0; i < 20 && teste.estadoCelebracao().celebrando; i++) rodarFrames(10);
  rodarFrames(40);
}
// 🌇 esperar o pôr-do-sol: o COMEÇAR A NOITE põe o sol (3,5s) e só então
// a noite começa — a espera é por estado (emDia=false), não por frames
// fixos, para não depender do relógio falso; os 10 frames finais deixam
// a noite assentar (HUD, marcadores, especiais).
function esperarEntardecer() {
  for (let i = 0; i < 20 && teste.estadoDia().emDia; i++) rodarFrames(10);
  rodarFrames(10);
}
// o estado do jogo espelha a tabela (nada de casa com arquétipo trocado)
const ec = teste.estadoCasas();
ok(ec.length === 8, `estadoCasas: ${ec.length} casas (esperado 8)`);
ok(ec.every((c, i) => c.telhado === CASAS[i].telhado && c.varanda === CASAS[i].varanda && c.jardim === CASAS[i].jardim && c.chamine === CASAS[i].chamine),
  'estadoCasas espelha a tabela CASAS em todas as 8 casas');
ok(ec.every(c => c.morador), 'toda casa com identidade continua tendo seu morador');
ok(ec.every(c => c.filhos >= 40), `filhos por casa com identidade: ${ec.map(c => c.filhos).join(', ')} (>= 40 cada)`);
ok(totalMeshes < 900, `meshes na cena com as casas novas: ${totalMeshes} (< 900, sem estourar o celular)`);

// ---------- 🔍 Orçamento de meshes: censo padronizado por noite ----------
// (censo 2026-12-07: antes da fusão, a Noite 4 chegava a 910–914 malhas
// no total e a hospedada media 921 VISÍVEIS na Noite 3 — o teto de 900
// foi furado sem ninguém perceber porque o teste só media o total em
// estados leves, e o total varia com a noite: os sistemas da noite —
// correntes, anéis, névoas, fragmentos, segredos e Comedores — somam
// ~190 malhas entre a Noite 1 e a Noite 4. O censo mede total E
// visíveis no início de cada noite, sempre no mesmo estado: logo após
// novaNoite + 5 frames, antes de qualquer entrega ou coleta. A Noite
// Infinita não entra aqui porque medir a onda 1 desbloquearia a
// Infinita antes da seção dela — o censo descartável mediu 769 no
// total / 722 visíveis na onda 1, dentro do teto.)
if (teste) {
  const medirNoite = (n) => { teste.novaNoite(n); rodarFrames(5); return teste.estadoMeshes(); };
  const censo = {};
  [1, 2, 3, 4].forEach(n => { censo[n] = medirNoite(n); });
  [1, 2, 3, 4].forEach(n => {
    const c = censo[n];
    ok(!!c && c.total < 900, `censo Noite ${n}: total ${c && c.total} (< 900)`);
    ok(!!c && c.visiveis < 900, `censo Noite ${n}: visíveis ${c && c.visiveis} (< 900, draw calls)`);
  });
  // a fusão da geometria estática está no lugar: 1 malha por sistema
  // fundido (troncos, copas, postes, faixas, calçadas) e 9 nuvens
  const f1 = censo[1].fundidos;
  ok(!!f1 && f1.troncos === 1 && f1.copas === 1 && f1.postes === 1 && f1.faixas === 1 && f1.calcadas === 1 && f1.nuvem === 9,
    `malhas fundidas: troncos=${f1 && f1.troncos}, copas=${f1 && f1.copas}, postes=${f1 && f1.postes}, faixas=${f1 && f1.faixas}, calçadas=${f1 && f1.calcadas}, nuvens=${f1 && f1.nuvem} (esperado 1/1/1/1/1/9)`);
  // as casas não foram tocadas pela fusão: continuam as 470 malhas de antes
  ok(censo[1].casas >= 460 && censo[1].casas <= 480, `casas intactas no censo: ${censo[1].casas} malhas (faixa 460–480)`);
  // árvores e postes continuam contando como antes (2 malhas fundidas
  // nas árvores; 1 poste fundido + 1 lâmpada e 1 poça por poste)
  ok(censo[1].arvores === 2, `árvores fundidas: ${censo[1].arvores} malhas (esperado 2)`);
  ok(censo[1].postes === 33, `postes no censo: ${censo[1].postes} (1 fundido + 16 lâmpadas + 16 poças)`);
  // a Noite 4 é a mais pesada da campanha (mais Comedores e mais
  // sistemas no céu) e continua abaixo do teto com folga
  ok(censo[4].total >= censo[1].total, `a Noite 4 é a mais pesada: ${censo[4].total} vs Noite 1 ${censo[1].total}`);
  // volta para a Noite 1: as seções seguintes esperam começar nela
  teste.novaNoite(1);
  rodarFrames(3);
}
// regressão: as janelas com variação de vida continuam 20 acesas / 6 mornas / 6 apagadas
const ceuCasas = teste.estadoCeu();
ok(ceuCasas.janelas.acesa === 20 && ceuCasas.janelas.morna === 6 && ceuCasas.janelas.apagada === 6,
  `janelas: ${ceuCasas.janelas.acesa} acesas / ${ceuCasas.janelas.morna} mornas / ${ceuCasas.janelas.apagada} apagadas (esperado 20/6/6)`);

// ---------- 🌕 Lua que atravessa o céu: o céu vira o relógio da noite ----------
// (a lua nasce no leste, sobe até o meio da noite e se põe no oeste — o
// progresso é 1 − tempoRestante/cfg.tempo, o mesmo do relógio do HUD.
// Pesquisa: Minecraft — a lua nasce no leste e atravessa o céu para o
// oeste conforme a noite passa, e o jogador lê o tempo nela.)
if (teste) {
  const arco = VISUAL.lua.arco;
  ok(!!arco && arco.x === 135 && arco.yBase === 18 && arco.yTopo === 96 && arco.z === -110,
    `arco da lua: x=${arco && arco.x}, yBase=${arco && arco.yBase}, yTopo=${arco && arco.yTopo}, z=${arco && arco.z} (esperado 135/18/96/-110)`);
  const pertoLua = (a, b, tol) => a !== null && a !== undefined && Math.abs(a - b) <= tol;
  const luaPosTxt = c => c && c.luaPos ? `(${c.luaPos.x.toFixed(1)}, ${c.luaPos.y.toFixed(1)}, ${c.luaPos.z.toFixed(1)})` : 'sem lua';
  // noite começando (tempo cheio): a lua nasce no leste, baixa
  teste.novaNoite(1);
  teste.forcarTempo(120);
  rodarFrames(3);
  let ceuLua = teste.estadoCeu();
  ok(!!ceuLua.luaPos && pertoLua(ceuLua.luaPos.x, 135, 2) && pertoLua(ceuLua.luaPos.y, 18, 2) && pertoLua(ceuLua.luaPos.z, -110, 0.01),
    `lua nascendo no leste: ${luaPosTxt(ceuLua)} (esperado ~135/18/-110)`);
  ok(ceuLua.luaProgresso !== null && ceuLua.luaProgresso < 0.01,
    `progresso da lua no início: ${ceuLua.luaProgresso} (esperado ~0)`);
  // meio da noite: a lua está no alto do céu, no meio do arco (e dentro do domo de 190u)
  teste.forcarTempo(60);
  rodarFrames(3);
  ceuLua = teste.estadoCeu();
  ok(!!ceuLua.luaPos && pertoLua(ceuLua.luaPos.x, 0, 3) && pertoLua(ceuLua.luaPos.y, 96, 3) && pertoLua(ceuLua.luaPos.z, -110, 0.01),
    `lua no alto no meio da noite: ${luaPosTxt(ceuLua)} (esperado ~0/96/-110)`);
  ok(!!ceuLua.luaPos && Math.hypot(ceuLua.luaPos.x, ceuLua.luaPos.y, ceuLua.luaPos.z) < 190,
    `lua dentro do domo no meio da noite (dist ${ceuLua.luaPos && Math.hypot(ceuLua.luaPos.x, ceuLua.luaPos.y, ceuLua.luaPos.z).toFixed(1)} < 190)`);
  ok(ceuLua.luaProgresso !== null && Math.abs(ceuLua.luaProgresso - 0.5) < 0.01,
    `progresso da lua no meio: ${ceuLua.luaProgresso} (esperado ~0,5)`);
  // fim da noite: a lua se põe no oeste, baixa de novo
  teste.forcarTempo(1);
  rodarFrames(3);
  ceuLua = teste.estadoCeu();
  ok(!!ceuLua.luaPos && pertoLua(ceuLua.luaPos.x, -135, 3) && pertoLua(ceuLua.luaPos.y, 20, 3) && pertoLua(ceuLua.luaPos.z, -110, 0.01),
    `lua se pondo no oeste: ${luaPosTxt(ceuLua)} (esperado ~-135/20/-110)`);
  ok(ceuLua.luaProgresso !== null && ceuLua.luaProgresso > 0.99,
    `progresso da lua no fim: ${ceuLua.luaProgresso} (esperado ~1)`);
  // o halo viaja junto com a lua (a mesma posição, nos 3 momentos)
  ok(!!ceuLua.luaHaloPos && !!ceuLua.luaPos && Math.hypot(ceuLua.luaHaloPos.x - ceuLua.luaPos.x, ceuLua.luaHaloPos.y - ceuLua.luaPos.y, ceuLua.luaHaloPos.z - ceuLua.luaPos.z) < 0.01,
    `halo junto com a lua no poente (dist ${ceuLua.luaHaloPos && ceuLua.luaPos && Math.hypot(ceuLua.luaHaloPos.x - ceuLua.luaPos.x, ceuLua.luaHaloPos.y - ceuLua.luaPos.y, ceuLua.luaHaloPos.z - ceuLua.luaPos.z).toFixed(3)})`);
  // a lua se move entre frames (não é estática): 30 frames depois o x caiu
  teste.forcarTempo(100);
  rodarFrames(3);
  const xAntes = teste.estadoCeu().luaPos.x;
  rodarFrames(30);
  const xDepois = teste.estadoCeu().luaPos.x;
  ok(xDepois < xAntes - 0.5, `lua andando para o oeste (x ${xAntes.toFixed(1)} -> ${xDepois.toFixed(1)})`);
  // congela na pausa (o relógio congela, a lua congela junto)
  teste.forcarTempo(60);
  rodarFrames(3);
  const pausaLua = teste.estadoCeu().luaPos;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const pausaLuaDepois = teste.estadoCeu().luaPos;
  ok(!!pausaLua && !!pausaLuaDepois && pausaLua.x === pausaLuaDepois.x && pausaLua.y === pausaLuaDepois.y && pausaLua.z === pausaLuaDepois.z,
    `lua congelada na pausa (${pausaLua && pausaLua.x.toFixed(1)} -> ${pausaLuaDepois && pausaLuaDepois.x.toFixed(1)})`);
  elementos['btn-pausa-continuar'].onclick();
  // noite nova recomeça o arco no leste
  teste.novaNoite(1);
  rodarFrames(3);
  ceuLua = teste.estadoCeu();
  ok(!!ceuLua.luaPos && pertoLua(ceuLua.luaPos.x, 135, 2) && pertoLua(ceuLua.luaPos.y, 18, 2),
    `lua de volta ao leste na noite nova: ${luaPosTxt(ceuLua)} (esperado ~135/18/-110)`);
  // a lua cheia cresce sem travar o arco (Noite 4: escala 1,6 E lua no alto)
  // — a Noite 4 dura 140s, então o meio da noite é com 70s restantes.
  teste.novaNoite(4);
  teste.forcarTempo(70);
  rodarFrames(3);
  const luaCheiaLua = teste.estadoLuaCheia();
  ceuLua = teste.estadoCeu();
  ok(!!luaCheiaLua && luaCheiaLua.ativa && luaCheiaLua.escalaLua === 1.6,
    `lua cheia na Noite 4 (ativa=${luaCheiaLua && luaCheiaLua.ativa}, escala=${luaCheiaLua && luaCheiaLua.escalaLua})`);
  ok(!!ceuLua.luaPos && pertoLua(ceuLua.luaPos.y, 96, 3),
    `lua cheia atravessando o céu (y=${ceuLua.luaPos && ceuLua.luaPos.y.toFixed(1)}, esperado ~96)`);
  // volta para a Noite 1: as seções seguintes esperam começar nela
  teste.novaNoite(1);
  rodarFrames(3);
}
if (teste) {
  teste.novaNoite(2);
  rodarFrames(5);
  const ch2 = teste.estadoChuva();
  ok(!!ch2 && ch2.ativa, `chuva ativa na Noite 2 (ativa=${ch2 && ch2.ativa})`);
  ok(!!ch2 && ch2.gotas >= 400, `gotas de chuva: ${ch2 && ch2.gotas} (>= 400)`);
  ok(!!ch2 && ch2.pocas >= 5, `poças visíveis na Noite 2: ${ch2 && ch2.pocas} (>= 5)`);
  ok(!!ch2 && ch2.ruaRugosidade < 0.5, `asfalto molhado na Noite 2 (rugosidade=${ch2 && ch2.ruaRugosidade} < 0.5)`);
  // pingos caem de verdade (a posição Y de um pingo alto diminui entre
  // frames — um pingo alto não chega ao chão em 3 frames, então não
  // reinicia no topo e a comparação não dá falso negativo)
  const antes = ultimaCena.children.find(o => o.type === 'LineSegments');
  const arrAntes = antes ? antes.geometry.attributes.position.array : null;
  let idxPingo = -1;
  if (arrAntes) for (let i = 0; i < arrAntes.length / 6; i++) if (arrAntes[i * 6 + 1] > 10) { idxPingo = i * 6 + 1; break; }
  const yAntes = idxPingo >= 0 ? arrAntes[idxPingo] : null;
  rodarFrames(3);
  const yDepois = idxPingo >= 0 ? antes.geometry.attributes.position.array[idxPingo] : null;
  ok(yAntes !== null && yDepois !== null && yDepois < yAntes, `pingos caindo (y ${yAntes} -> ${yDepois})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const ch1 = teste.estadoChuva();
  ok(!!ch1 && !ch1.ativa, `sem chuva na Noite 1 (ativa=${ch1 && ch1.ativa})`);
  ok(!!ch1 && ch1.pocas === 0, `sem poças na Noite 1 (poças=${ch1 && ch1.pocas})`);
  ok(!!ch1 && ch1.ruaRugosidade >= 0.9, `asfalto seco na Noite 1 (rugosidade=${ch1 && ch1.ruaRugosidade} >= 0.9)`);
}

// ---------- 💧 Reflexos na rua molhada: a luz dos postes no asfalto ----------
// (a rua molhada "empresta" a luz da lâmpada: um risco quente no chão sob
// cada poste, só com chuva — sem SSR nem espelho de verdade, que o celular
// do Isaac não aguenta. O reflexo morre junto com a lâmpada apagada.)
if (teste) {
  ok(!!REFLEXOS && REFLEXOS.cor === '#ffb45c' && REFLEXOS.comprimento === 12 && REFLEXOS.largura === 1.6,
    `REFLEXOS: cor=${REFLEXOS && REFLEXOS.cor}, ${REFLEXOS && REFLEXOS.comprimento}x${REFLEXOS && REFLEXOS.largura}u (esperado #ffb45c, 12x1.6)`);
  // Noite 2 (chuva 0,6): os 16 reflexos acendem com a chuva, na medida dela.
  // O Comedor da noite patrulha e apagaria um poste no meio da medição
  // (como o teste dos postes já provou) — ele fica estacionado longe das
  // ruas e congelado pelo Pó, para a medida ler só a chuva, não a patrulha.
  teste.novaNoite(2);
  teste.moverComedorPara(0, 60, 10, -40);
  teste.definirAlvoPatrulha(60, 10, -40);
  teste.definirPo(9);
  elementos['btn-po'].click();
  rodarFrames(60);
  const rf2 = teste.estadoReflexos();
  ok(!!rf2 && rf2.qtd === 16, `16 reflexos, um por poste (qtd=${rf2 && rf2.qtd})`);
  ok(!!rf2 && rf2.chuva === 0.6, `reflexos leem a chuva da noite (chuva=${rf2 && rf2.chuva})`);
  ok(!!rf2 && rf2.visiveis === 16, `todos visíveis com chuva (visiveis=${rf2 && rf2.visiveis})`);
  ok(!!rf2 && rf2.opacidades.every(o => o > 0.12 && o < 0.24),
    `opacidade na medida da chuva 0,6 (0,30 x 0,6 = 0,18 ± tremor: ${rf2 && rf2.opacidades.map(o => o.toFixed(2)).join(', ')})`);
  // Noite 3 (chuva 1,0): mais chuva, reflexo mais forte — os 2 Comedores
  // estacionados longe de novo, para a patrulha não apagar nada no meio
  teste.novaNoite(3);
  teste.moverComedorPara(0, 60, 10, -40);
  teste.moverComedorPara(1, -60, 10, 40);
  teste.definirAlvoPatrulha(60, 10, -40);
  elementos['btn-po'].click();
  rodarFrames(60);
  const rf3 = teste.estadoReflexos();
  ok(!!rf3 && rf3.opacidades.every(o => o > 0.24 && o < 0.36),
    `opacidade maior com chuva cheia (0,30 x 1,0: ${rf3 && rf3.opacidades.map(o => o.toFixed(2)).join(', ')})`);
  // o reflexo mora no chão, alongado ao longo da rua (eixo X, como os postes)
  ok(!!rf3 && rf3.altura === REFLEXOS.altura && rf3.comprimento === 12,
    `reflexo no chão (y=${rf3 && rf3.altura}), alongado na rua (${rf3 && rf3.comprimento}u)`);
  // o reflexo morre junto com a lâmpada: apaga o poste 0 e o reflexo some
  teste.apagarPosteTeste(0);
  rodarFrames(90);
  const rfAp = teste.estadoReflexos();
  ok(!!rfAp && rfAp.opacidades[0] < 0.02, `reflexo do poste apagado some (op=${rfAp && rfAp.opacidades[0].toFixed(3)})`);
  ok(!!rfAp && rfAp.visiveis === 15, `só o reflexo do poste apagado some (visiveis=${rfAp && rfAp.visiveis})`);
  ok(!!rfAp && rfAp.opacidades.slice(1).every(o => o > 0.2), 'os outros 15 reflexos continuam acesos');
  // reacender pelo caminho real do jogo (voar até o poste) traz o reflexo de volta
  teste.voarAtePoste(0);
  rodarFrames(90);
  const rfRe = teste.estadoReflexos();
  ok(!!rfRe && rfRe.opacidades[0] > 0.2, `reflexo volta ao reacender (op=${rfRe && rfRe.opacidades[0].toFixed(2)})`);
  // a pausa congela o tremor: a opacidade não muda parado
  const opPausa = teste.estadoReflexos().opacidades[1];
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const rfPausa = teste.estadoReflexos();
  ok(!!rfPausa && rfPausa.opacidades[1] === opPausa, `reflexo congelado na pausa (op=${rfPausa && rfPausa.opacidades[1].toFixed(3)})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(5);
  // Noite 1 (sem chuva): rua seca, sem reflexo
  teste.novaNoite(1);
  rodarFrames(60);
  const rf1 = teste.estadoReflexos();
  ok(!!rf1 && rf1.visiveis === 0 && rf1.opacidades.every(o => o < 0.02),
    `sem chuva, sem reflexo (visiveis=${rf1 && rf1.visiveis})`);
  // menu: os reflexos não ficam na rua do menu
  teste.voltarMenu();
  rodarFrames(3);
  const rfMenu = teste.estadoReflexos();
  ok(!!rfMenu && rfMenu.visiveis === 0, `reflexos escondidos no menu (visiveis=${rfMenu && rfMenu.visiveis})`);
}

// ---------- 🪟 Janelas que escurecem com o perigo: a luz do bairro lê a caçada ----------
// (quando um Comedor caça, as janelas acesas das casas perto dele escurecem — os
// moradores se escondem — e voltam quando a caçada passa. A casa do pedido atual e
// a do morador acenando ficam acesas, e a Agência nunca escurece. Sem mesh, luz
// ou som novo: só o brilho das janelas, por casa.)
ok(!!JANELAS_PERIGO && JANELAS_PERIGO.raio === 14 && JANELAS_PERIGO.fator === 0.25 && JANELAS_PERIGO.fade === 3,
  `JANELAS_PERIGO: raio=${JANELAS_PERIGO && JANELAS_PERIGO.raio} fator=${JANELAS_PERIGO && JANELAS_PERIGO.fator} fade=${JANELAS_PERIGO && JANELAS_PERIGO.fade} (esperado 14/0.25/3)`);
if (teste) {
  teste.novaNoite(2); // 1 Comedor, 5 pedidos em 8 casas
  rodarFrames(5);
  teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
  const jp0 = teste.estadoJanelasPerigo();
  ok(!!jp0 && jp0.casas.length === 8, `8 casas com janelas (casas=${jp0 && jp0.casas.length})`);
  ok(!!jp0 && jp0.perseguindo === 0, `sem caçada, sem Comedor perseguindo (perseguindo=${jp0 && jp0.perseguindo})`);
  ok(!!jp0 && jp0.casas.every(c => c.nivel === 1), 'sem perigo, todas as janelas acesas (nivel 1)');
  ok(!!jp0 && jp0.casas.every(c => Math.abs(c.acesa - 1.1) < 0.001 && Math.abs(c.morna - 0.45) < 0.001),
    'brilho base das janelas intacto (acesa 1.1, morna 0.45)');
  // casa sem pedido (para escurecer) e casa com pedido (isenta) — a Noite 2
  // tem 5 pedidos em 8 casas, então as duas existem
  // 🛡️ Zona Segura (2026-12-08): a caçada desta seção precisa acontecer
  // fora do anel da Agência — a frente da casa 0 fica a 7,6u do ponto de
  // recarga, dentro da zona, e o Comedor não caçaria lá. Por isso as
  // casas do teste são as que têm a frente fora da zona (só a casa 0
  // fica de fora; a frente é c.z ± 8, o lado da rua).
  const agJp = teste.posAgencia();
  const raioJp = teste.estadoZona().raio;
  const frenteForaZona = c => { const fz = c.z < 0 ? c.z + 8 : c.z - 8; return !agJp || Math.hypot(c.x - agJp.x, fz - agJp.z) > raioJp; };
  const idxSem = jp0.casas.findIndex(c => !c.pedido && frenteForaZona(c));
  const idxCom = jp0.casas.findIndex(c => c.pedido && frenteForaZona(c));
  ok(idxSem >= 0 && idxCom >= 0, `há casa sem pedido (${idxSem}) e com pedido (${idxCom}) na Noite 2`);
  const casaSem = jp0.casas[idxSem];
  const frenteSem = casaSem.z < 0 ? 8 : -8; // a rua fica no z=0
  // jogador na frente da casa sem pedido, Comedor a ~7u do centro dela
  teste.moverJogador(casaSem.x, 5, casaSem.z + frenteSem);
  teste.moverComedorPara(0, casaSem.x + 5, 8, casaSem.z + 5);
  rodarFrames(2);
  const jpCaca = teste.estadoJanelasPerigo();
  ok(!!jpCaca && jpCaca.perseguindo === 1, `Comedor perto caça (perseguindo=${jpCaca && jpCaca.perseguindo})`);
  // o fade leva ~1s (fade 3/s): depois de 60 frames a casa escureceu
  rodarFrames(60);
  const jpEsc = teste.estadoJanelasPerigo();
  ok(!!jpEsc && jpEsc.casas[idxSem].nivel > 0.2 && jpEsc.casas[idxSem].nivel < 0.4,
    `casa perto da caçada escurece (nivel=${jpEsc && jpEsc.casas[idxSem].nivel.toFixed(2)}, esperado ~0.25)`);
  ok(!!jpEsc && Math.abs(jpEsc.casas[idxSem].acesa - 1.1 * jpEsc.casas[idxSem].nivel) < 0.01,
    `acesa segue o nível (acesa=${jpEsc && jpEsc.casas[idxSem].acesa.toFixed(2)})`);
  ok(!!jpEsc && Math.abs(jpEsc.casas[idxSem].morna - 0.45 * jpEsc.casas[idxSem].nivel) < 0.01,
    `morna segue o nível (morna=${jpEsc && jpEsc.casas[idxSem].morna.toFixed(2)})`);
  // a casa mais longe continua acesa — a escuridão é local, não o bairro todo
  let idxLonge = 0, dLonge = -1;
  jpEsc.casas.forEach((c, i) => { const d = Math.hypot(c.x - casaSem.x, c.z - casaSem.z); if (d > dLonge) { dLonge = d; idxLonge = i; } });
  ok(!!jpEsc && jpEsc.casas[idxLonge].nivel > 0.99,
    `casa longe da caçada continua acesa (nivel=${jpEsc && jpEsc.casas[idxLonge].nivel.toFixed(2)}, a ${dLonge.toFixed(0)}u)`);
  // a caçada acabou: o Comedor vai para longe e a casa volta a acender
  teste.moverComedorPara(0, 60, 10, 40);
  rodarFrames(10);
  const jpMeio = teste.estadoJanelasPerigo();
  ok(!!jpMeio && jpMeio.casas[idxSem].nivel > 0.3 && jpMeio.casas[idxSem].nivel < 0.95,
    `a casa volta a acender aos poucos (nivel=${jpMeio && jpMeio.casas[idxSem].nivel.toFixed(2)} no meio do fade)`);
  // a pausa congela o fade no meio do caminho
  const nivelPausa = jpMeio.casas[idxSem].nivel;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const jpPausa = teste.estadoJanelasPerigo();
  ok(!!jpPausa && jpPausa.casas[idxSem].nivel === nivelPausa,
    `fade congelado na pausa (nivel=${jpPausa && jpPausa.casas[idxSem].nivel.toFixed(2)})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(60);
  const jpVolta = teste.estadoJanelasPerigo();
  ok(!!jpVolta && jpVolta.casas[idxSem].nivel > 0.99, `casa acesa de novo sem perigo (nivel=${jpVolta && jpVolta.casas[idxSem].nivel.toFixed(2)})`);
  // a casa do pedido atual NÃO escurece com a caçada ao lado
  const casaCom = teste.estadoJanelasPerigo().casas[idxCom];
  const frenteCom = casaCom.z < 0 ? 8 : -8;
  teste.moverJogador(casaCom.x, 5, casaCom.z + frenteCom);
  teste.moverComedorPara(0, casaCom.x + 5, 8, casaCom.z + 5);
  rodarFrames(2);
  ok(teste.estadoJanelasPerigo().perseguindo === 1, 'Comedor caça ao lado da casa do pedido');
  rodarFrames(60);
  const jpAlvo = teste.estadoJanelasPerigo();
  ok(!!jpAlvo && jpAlvo.casas[idxCom].nivel === 1 && jpAlvo.casas[idxCom].pedido,
    `casa do pedido fica acesa na caçada (nivel=${jpAlvo && jpAlvo.casas[idxCom].nivel}, pedido=${jpAlvo && jpAlvo.casas[idxCom].pedido})`);
  // o morador acenando também isenta: força o aceno numa casa sem pedido
  // e traz a caçada para o lado dela (o aceno dura 2,8s — 45 frames cabem)
  teste.limparMoradores();
  teste.mostrarMoradorTeste(idxSem, false);
  rodarFrames(2);
  ok(teste.estadoMorador().ativo && teste.estadoMorador().casa === idxSem, 'morador acenando na casa sem pedido');
  teste.moverJogador(casaSem.x, 5, casaSem.z + frenteSem);
  teste.moverComedorPara(0, casaSem.x + 5, 8, casaSem.z + 5);
  rodarFrames(2);
  ok(teste.estadoJanelasPerigo().perseguindo === 1, 'Comedor caça ao lado da casa do morador');
  rodarFrames(45);
  const jpMor = teste.estadoJanelasPerigo();
  ok(!!jpMor && jpMor.casas[idxSem].nivel === 1 && jpMor.casas[idxSem].acenando,
    `casa do morador acenando fica acesa (nivel=${jpMor && jpMor.casas[idxSem].nivel}, acenando=${jpMor && jpMor.casas[idxSem].acenando})`);
  // menu: o bairro do menu está todo aceso
  teste.voltarMenu();
  rodarFrames(3);
  const jpMenu = teste.estadoJanelasPerigo();
  ok(!!jpMenu && jpMenu.casas.every(c => c.nivel === 1), 'janelas acesas no menu');
  // regressão: meshes continuam abaixo do teto (só materiais mudaram)
  let meshesJp = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesJp++; });
  ok(meshesJp < 900, `meshes na cena com as janelas do perigo: ${meshesJp} (< 900)`);
}

// ---------- 🏠 O bairro acorda com as entregas: a casa entregue fica acesa ----------
// (cada entrega deixa a casa com as janelas mais quentes e uma poça de luz
// no jardim — o progresso da noite se lê no mundo, sem HUD e sem texto:
// no fim da noite, o bairro inteiro está acordado. A cadeia reabre a
// casa (o brilho apaga até a entrega da cadeia) e o perigo continua
// valendo por cima (a casa acordada também escurece na caçada). A noite
// nova e o menu zeram o acordar de todas as casas.)
ok(!!BAIRRO_ACORDA && BAIRRO_ACORDA.brilho === 1.5 && BAIRRO_ACORDA.pocaRaio === 3.4 && BAIRRO_ACORDA.pocaOp === 0.14 && BAIRRO_ACORDA.fade === 3,
  `BAIRRO_ACORDA: brilho=${BAIRRO_ACORDA && BAIRRO_ACORDA.brilho} pocaRaio=${BAIRRO_ACORDA && BAIRRO_ACORDA.pocaRaio} pocaOp=${BAIRRO_ACORDA && BAIRRO_ACORDA.pocaOp} fade=${BAIRRO_ACORDA && BAIRRO_ACORDA.fade} (esperado 1.5/3.4/0.14/3)`);
if (teste) {
  // Noite 1: 3 pedidos nas casas 0-2, sem Comedor — o acordar se mede sem perigo
  teste.novaNoite(1);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const ba0 = teste.estadoJanelasPerigo();
  ok(!!ba0 && ba0.brilhoAcordar === 1.5 && ba0.pocaOpMax === 0.14, 'gancho expõe a tabela do acordar (brilho 1.5, poça 0.14)');
  ok(!!ba0 && ba0.casas.every(c => c.acordar === 0 && c.pocaOp === 0 && c.pocaVisivel === false && !c.entregue),
    'noite nova: nenhuma casa acordada, nenhuma poça acesa');
  ok(!!ba0 && ba0.casas.every(c => Math.abs(c.acesa - 1.1) < 0.001 && Math.abs(c.morna - 0.45) < 0.001),
    'brilho base intacto antes da primeira entrega (acesa 1.1, morna 0.45)');
  // entregar a 1ª casa (a casa 0): o acordar sobe aos poucos (fade, não um pulo)
  const entBa1 = teste.entregarPrimeira();
  ok(!!entBa1 && entBa1.entregue, '1ª entrega feita');
  const idxBa = teste.estadoJanelasPerigo().casas.findIndex(c => c.entregue);
  ok(idxBa === 0, `a 1ª entrega é a casa 0 (indice=${idxBa})`);
  rodarFrames(10);
  const baMeio = teste.estadoJanelasPerigo();
  ok(!!baMeio && baMeio.casas[0].acordar > 0.3 && baMeio.casas[0].acordar < 0.95,
    `o acordar sobe aos poucos (acordar=${baMeio && baMeio.casas[0].acordar.toFixed(2)} no meio do fade)`);
  // a pausa congela o fade no meio do caminho
  const acordarPausa = baMeio.casas[0].acordar;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const baPausa = teste.estadoJanelasPerigo();
  ok(!!baPausa && baPausa.casas[0].acordar === acordarPausa,
    `fade do acordar congelado na pausa (acordar=${baPausa && baPausa.casas[0].acordar.toFixed(2)})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(60);
  const baCheia = teste.estadoJanelasPerigo();
  ok(!!baCheia && baCheia.casas[0].acordar === 1, `casa entregue acorda por completo (acordar=${baCheia && baCheia.casas[0].acordar})`);
  ok(!!baCheia && Math.abs(baCheia.casas[0].acesa - 1.1 * 1.5) < 0.01 && Math.abs(baCheia.casas[0].morna - 0.45 * 1.5) < 0.01,
    `janelas da casa entregue 1,5x mais quentes (acesa=${baCheia && baCheia.casas[0].acesa.toFixed(2)}, morna=${baCheia && baCheia.casas[0].morna.toFixed(2)})`);
  ok(!!baCheia && Math.abs(baCheia.casas[0].pocaOp - 0.14) < 0.005 && baCheia.casas[0].pocaVisivel,
    `poça de luz acesa no jardim (pocaOp=${baCheia && baCheia.casas[0].pocaOp.toFixed(2)})`);
  // as outras casas continuam apagadas — o acordar é por casa
  ok(!!baCheia && baCheia.casas.slice(1).every(c => c.acordar === 0 && c.pocaOp === 0 && !c.pocaVisivel),
    'só a casa entregue acordou — as outras continuam apagadas');
  // 🔗 a cadeia reabre a casa: o especial da casa 1 cria a cadeia na
  // vizinha livre mais próxima — a casa 0 (30u, empate com a 3 e menor
  // índice, pois o < estrito do tentarCadeia favorece a primeira)
  const espBa = teste.forcarEspecial();
  ok(!!espBa, 'especial forçado para a cadeia');
  const entEspBa = teste.entregarEspecial();
  ok(!!entEspBa, 'especial entregue, a cadeia nasceu');
  const cadBa = teste.estadoCadeias();
  ok(!!cadBa && cadBa.lista.length === 1 && cadBa.lista[0].indice === 0,
    `a cadeia reabre a casa entregue (indice=${cadBa && cadBa.lista[0] && cadBa.lista[0].indice}, esperado 0)`);
  // o brilho apaga: a casa tem pedido pendente de novo (a cadeia)
  rodarFrames(60);
  const baReaberta = teste.estadoJanelasPerigo();
  ok(!!baReaberta && baReaberta.casas[0].acordar === 0 && !baReaberta.casas[0].entregue,
    `casa reaberta apaga o brilho (acordar=${baReaberta && baReaberta.casas[0].acordar})`);
  ok(!!baReaberta && baReaberta.casas[0].pocaOp === 0 && !baReaberta.casas[0].pocaVisivel,
    'poça da casa reaberta apaga junto');
  ok(!!baReaberta && Math.abs(baReaberta.casas[0].acesa - 1.1) < 0.01,
    `janelas da casa reaberta voltam ao brilho base (acesa=${baReaberta && baReaberta.casas[0].acesa.toFixed(2)})`);
  // entregar a cadeia: a casa acorda de novo
  const entCadBa = teste.entregarCadeia();
  ok(!!entCadBa, 'cadeia entregue');
  rodarFrames(60);
  const baDeNovo = teste.estadoJanelasPerigo();
  ok(!!baDeNovo && baDeNovo.casas[0].acordar === 1 && baDeNovo.casas[0].entregue,
    `entregar a cadeia acorda a casa de novo (acordar=${baDeNovo && baDeNovo.casas[0].acordar})`);
  // a ajuda do menu explica o bairro que acorda
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('O bairro acorda com você'),
    'a ajuda do menu explica que o bairro acorda com as entregas');
  // 🪟 o perigo vale por cima do acordar: Noite 2 tem 1 Comedor
  teste.novaNoite(2);
  rodarFrames(5);
  teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  // o Pó congela o Comedor por 3s: a entrega e o fade se medem sem caçada
  teste.definirPo(9);
  elementos['btn-po'].click();
  const entBa2 = teste.entregarPrimeira();
  ok(!!entBa2 && entBa2.entregue, 'entrega na Noite 2 feita');
  // 🛡️ Zona Segura (2026-12-08): a caçada ao lado da casa acordada
  // precisa acontecer fora do anel — a frente da casa 0 fica a 7,6u da
  // Agência, dentro da zona. Se a casa entregue foi a 0, entrega-se a
  // próxima casa com pedido, até a casa acordada da caçada ficar fora
  // da zona (só a casa 0 tem a frente dentro dela; a Noite 2 tem 5
  // pedidos, então sempre há outra casa para entregar).
  const agBa = teste.posAgencia();
  const raioBa = teste.estadoZona().raio;
  const frenteForaZonaBa = idx => { const c = teste.estadoJanelasPerigo().casas[idx]; const fz = c.z < 0 ? c.z + 8 : c.z - 8; return !agBa || Math.hypot(c.x - agBa.x, fz - agBa.z) > raioBa; };
  let idxBa2 = teste.estadoJanelasPerigo().casas.findIndex(c => c.entregue);
  while (idxBa2 >= 0 && !frenteForaZonaBa(idxBa2)) {
    if (!teste.entregarPrimeira()) break;
    const entreguesBa = teste.estadoJanelasPerigo().casas.map((c, i) => (c.entregue ? i : -1)).filter(i => i >= 0);
    idxBa2 = entreguesBa[entreguesBa.length - 1];
  }
  rodarFrames(60);
  const ba2 = teste.estadoJanelasPerigo();
  ok(!!ba2 && ba2.casas[idxBa2].acordar === 1 && Math.abs(ba2.casas[idxBa2].acesa - 1.65) < 0.01,
    `casa entregue na Noite 2 acesa (acordar=${ba2 && ba2.casas[idxBa2].acordar}, acesa=${ba2 && ba2.casas[idxBa2].acesa.toFixed(2)})`);
  // o Pó acabou (3s): o Comedor caça ao lado da casa acordada
  rodarFrames(40);
  const casaBa2 = ba2.casas[idxBa2];
  const frenteBa2 = casaBa2.z < 0 ? 8 : -8;
  teste.moverJogador(casaBa2.x, 5, casaBa2.z + frenteBa2);
  teste.moverComedorPara(0, casaBa2.x + 5, 8, casaBa2.z + 5);
  rodarFrames(2);
  const baCaca = teste.estadoJanelasPerigo();
  ok(!!baCaca && baCaca.perseguindo === 1, `Comedor caça ao lado da casa acordada (perseguindo=${baCaca && baCaca.perseguindo})`);
  rodarFrames(60);
  const baEscura = teste.estadoJanelasPerigo();
  ok(!!baEscura && Math.abs(baEscura.casas[idxBa2].acesa - 1.65 * 0.25) < 0.02,
    `casa acordada também escurece na caçada (acesa=${baEscura && baEscura.casas[idxBa2].acesa.toFixed(2)}, esperado ~0,41)`);
  ok(!!baEscura && Math.abs(baEscura.casas[idxBa2].pocaOp - 0.14 * 0.25) < 0.01,
    `a poça escurece junto na caçada (pocaOp=${baEscura && baEscura.casas[idxBa2].pocaOp.toFixed(3)}, esperado ~0,035)`);
  // a caçada passou: a casa volta ao brilho quente de acordada
  teste.moverComedorPara(0, 60, 10, 40);
  rodarFrames(90);
  const baQuente = teste.estadoJanelasPerigo();
  ok(!!baQuente && baQuente.casas[idxBa2].nivel > 0.99 && Math.abs(baQuente.casas[idxBa2].acesa - 1.65) < 0.01,
    `casa acordada volta ao brilho quente (acesa=${baQuente && baQuente.casas[idxBa2].acesa.toFixed(2)})`);
  // menu: o bairro do menu está todo aceso e nenhuma casa acordada
  teste.voltarMenu();
  rodarFrames(3);
  const baMenu = teste.estadoJanelasPerigo();
  ok(!!baMenu && baMenu.casas.every(c => c.acordar === 0 && c.pocaOp === 0 && !c.pocaVisivel && Math.abs(c.acesa - 1.1) < 0.001),
    'no menu, nenhuma casa acordada e as janelas no brilho base');
  // noite nova: o acordar zera em todas as casas
  teste.novaNoite(2);
  rodarFrames(5);
  const baNova = teste.estadoJanelasPerigo();
  ok(!!baNova && baNova.casas.every(c => c.acordar === 0 && c.pocaOp === 0),
    'noite nova começa com o bairro todo apagado');
  // regressão: as 8 poças somam 8 malhas e o teto continua valendo
  let meshesBa = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesBa++; });
  ok(meshesBa < 900, `meshes na cena com o bairro que acorda: ${meshesBa} (< 900)`);
}

// ---------- Noite 4: bairro maior, 8 entregas, 3 Comedores e vento ----------
if (teste) {
  teste.novaNoite(4);
  rodarFrames(5);
  const n4 = teste.estadoNoite();
  ok(!!n4 && n4.casas === 8, `Noite 4: casas no bairro: ${n4 && n4.casas} (esperado 8)`);
  ok(!!n4 && n4.entregas === 8, `Noite 4: entregas: ${n4 && n4.entregas} (esperado 8)`);
  ok(!!n4 && n4.marcadores === 8, `Noite 4: marcadores de pedido: ${n4 && n4.marcadores} (esperado 8)`);
  ok(!!n4 && n4.comedores === 3, `Noite 4: Comedores: ${n4 && n4.comedores} (esperado 3)`);
  // Noite 4 tem 8 entregas com 7 tipos: todos os tipos aparecem, incluindo Aventura
  ok(!!n4 && n4.pedidos.length === 8, `Noite 4: pedidos nas casas: ${n4 && n4.pedidos.length} (esperado 8)`);
  ok(!!n4 && new Set(n4.pedidos).size === 7, `Noite 4: tipos distintos pedidos: ${n4 && new Set(n4.pedidos).size} (esperado 7)`);
  ok(!!n4 && n4.pedidos.includes('aventura'), `Noite 4: pedido de Aventura presente (${n4 && n4.pedidos.join(', ')})`);
  ok(!!n4 && n4.vento > 0, `Noite 4: vento ativo (força=${n4 && n4.vento})`);
  // o vento empurra o voo: sem tocar em nada, o jogador deriva para o leste (+x)
  const xAntes = n4.jogadorX;
  rodarFrames(60);
  const xDepois = teste.estadoNoite().jogadorX;
  ok(xAntes !== null && xDepois !== null && xDepois > xAntes + 1,
    `vento empurra o jogador (x ${xAntes} -> ${xDepois}, esperado +1 ou mais)`);
  // o indicador de vento aparece no HUD na Noite 4
  ok(elementos['hud-vento'].style.display === 'inline',
    `indicador de vento visível no HUD (display=${elementos['hud-vento'].style.display})`);
  teste.novaNoite(1);
  rodarFrames(3);
  ok(elementos['hud-vento'].style.display === 'none',
    `indicador de vento some na Noite 1 (display=${elementos['hud-vento'].style.display})`);
}

// ---------- Lanterna Lunar: novo item da loja ----------
ok(!!LOJA.lanterna, 'Lanterna Lunar existe na LOJA');
ok(!!LOJA.lanterna && LOJA.lanterna.max === 3, `Lanterna Lunar: max=${LOJA.lanterna && LOJA.lanterna.max} (esperado 3)`);
ok(!!LOJA.lanterna && LOJA.lanterna.custos.join(',') === '35,75', `Lanterna Lunar: custos=${LOJA.lanterna && LOJA.lanterna.custos.join(',')} (esperado 35,75)`);
ok(!!LOJA.lanterna && LOJA.lanterna.valor(1) === 13 && LOJA.lanterna.valor(2) === 20 && LOJA.lanterna.valor(3) === 28,
  `Lanterna Lunar: raios=${LOJA.lanterna && [1, 2, 3].map(n => LOJA.lanterna.valor(n)).join(',')} (esperado 13,20,28)`);
ok(!!LOJA.lanterna && LOJA.lanterna.revela(1) === 0 && LOJA.lanterna.revela(2) === 26 && LOJA.lanterna.revela(3) === 80,
  `Lanterna Lunar: alcances de revelação=${LOJA.lanterna && [1, 2, 3].map(n => LOJA.lanterna.revela(n)).join(',')} (esperado 0,26,80)`);
ok(Save.padrao().niveis.lanterna === 1, `save padrão tem lanterna Nv.1 (niveis.lanterna=${Save.padrao().niveis.lanterna})`);
if (teste) {
  teste.novaNoite(2); // 1 Comedor
  rodarFrames(5);
  const l1 = teste.estadoNoite();
  ok(!!l1 && l1.raioLuz === 13, `Nv.1: raio da luz do jogador=${l1 && l1.raioLuz} (esperado 13)`);
  ok(!!l1 && l1.sinaisVisiveis === 0, `Nv.1: nenhum sinal sobre Comedor (sinais=${l1 && l1.sinaisVisiveis})`);
  teste.definirLanterna(2);
  rodarFrames(5);
  const l2 = teste.estadoNoite();
  ok(!!l2 && l2.raioLuz === 20, `Nv.2: raio da luz do jogador=${l2 && l2.raioLuz} (esperado 20)`);
  ok(!!l2 && l2.sinaisVisiveis === 0, `Nv.2: Comedor longe (68u) ainda sem sinal (sinais=${l2 && l2.sinaisVisiveis})`);
  teste.definirLanterna(3);
  rodarFrames(5);
  const l3 = teste.estadoNoite();
  ok(!!l3 && l3.raioLuz === 28, `Nv.3: raio da luz do jogador=${l3 && l3.raioLuz} (esperado 28)`);
  ok(!!l3 && l3.sinaisVisiveis === 1, `Nv.3: sinal vermelho sobre o Comedor (sinais=${l3 && l3.sinaisVisiveis}, esperado 1)`);
  teste.definirLanterna(1);
  rodarFrames(5);
  const l1b = teste.estadoNoite();
  ok(!!l1b && l1b.raioLuz === 13, `de volta ao Nv.1: raio da luz=${l1b && l1b.raioLuz} (esperado 13)`);
  ok(!!l1b && l1b.sinaisVisiveis === 0, `de volta ao Nv.1: sinal some (sinais=${l1b && l1b.sinaisVisiveis})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Sonho dourado raro: brilha no bairro e vale o triplo ----------
ok(!!DOURADO, 'config DOURADO existe em sonhos.js');
ok(!!DOURADO && DOURADO.multiplicador === 3, `DOURADO: multiplicador=${DOURADO && DOURADO.multiplicador} (esperado 3)`);
ok(!!DOURADO && DOURADO.cor === '#ffd700', `DOURADO: cor=${DOURADO && DOURADO.cor} (esperado #ffd700, ouro)`);
if (teste) {
  teste.novaNoite(2); // 5 entregas, tipos únicos
  rodarFrames(5);
  const d0 = teste.estadoNoite();
  ok(!!d0 && d0.dourado <= 1, `no máximo 1 sonho dourado por noite (dourado=${d0 && d0.dourado})`);
  const casaDourada = teste.forcarDourado();
  rodarFrames(5);
  const d1 = teste.estadoDourado();
  ok(!!casaDourada, 'forcarDourado escolheu uma casa com pedido');
  ok(!!d1 && d1.presente, `sonho dourado presente após forçar (presente=${d1 && d1.presente})`);
  ok(!!d1 && d1.marcador, `marcador dourado criado (marcador=${d1 && d1.marcador})`);
  ok(!!d1 && d1.orbeDourado, `orbe dourado: cor ouro + brilho forte (orbeDourado=${d1 && d1.orbeDourado})`);
  ok(!!d1 && d1.faiscas, `faíscas douradas orbitando o marcador (faiscas=${d1 && d1.faiscas})`);
  const n2 = teste.estadoNoite();
  ok(!!n2 && n2.dourado === 1, `estadoNoite conta 1 marcador dourado (dourado=${n2 && n2.dourado})`);
  // forçar de novo não cria um segundo dourado
  teste.forcarDourado();
  rodarFrames(3);
  ok(teste.estadoNoite().dourado === 1, `forçar 2x não duplica o dourado (dourado=${teste.estadoNoite().dourado})`);
  // entrega: o sonho dourado vale o triplo (15 na 1ª metade da noite x3 = 45)
  const entrega = teste.entregarDourada();
  ok(!!entrega && entrega.ganho === 45, `entrega dourada vale o triplo (ganho=${entrega && entrega.ganho}, esperado 45)`);
  ok(!!entrega && entrega.douradoEntregue, `casa dourada marcada como entregue (douradoEntregue=${entrega && entrega.douradoEntregue})`);
  ok(!!entrega && entrega.hudComDourado, `HUD da mochila mostra o ★ do sonho dourado (hudComDourado=${entrega && entrega.hudComDourado})`);
  rodarFrames(3);
  const d2 = teste.estadoNoite();
  ok(!!d2 && d2.dourado === 0, `marcador dourado some após a entrega (dourado=${d2 && d2.dourado})`);
  ok(!teste.estadoDourado().presente, `sem dourado pendente após a entrega (presente=${teste.estadoDourado().presente})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Entrega Relâmpago: pedido com cronômetro que vale +5 ⭐ ----------
ok(!!RELAMPAGO, 'config RELAMPAGO existe em sonhos.js');
ok(!!RELAMPAGO && RELAMPAGO.tempo === 20, `RELAMPAGO: tempo=${RELAMPAGO && RELAMPAGO.tempo}s (esperado 20)`);
ok(!!RELAMPAGO && RELAMPAGO.bonus === 5, `RELAMPAGO: bonus=${RELAMPAGO && RELAMPAGO.bonus} ⭐ (esperado 5)`);
ok(!!RELAMPAGO && RELAMPAGO.chance > 0 && RELAMPAGO.chance < 1, `RELAMPAGO: chance=${RELAMPAGO && RELAMPAGO.chance} (entre 0 e 1)`);
ok(!!RELAMPAGO && RELAMPAGO.cor === '#ff5e3a', `RELAMPAGO: cor=${RELAMPAGO && RELAMPAGO.cor} (esperado #ff5e3a)`);
ok(Save.padrao().estatisticas.relampagos === 0, `save padrão: relâmpagos zerado (relampagos=${Save.padrao().estatisticas.relampagos})`);
if (teste) {
  teste.zerarEstatisticas();
  teste.novaNoite(2); // 5 entregas, tipos únicos
  rodarFrames(5);
  const nR = teste.estadoNoite();
  ok(!!nR && nR.relampago <= 1, `no máximo 1 pedido relâmpago por noite (relampago=${nR && nR.relampago})`);
  const casaRelampago = teste.forcarRelampago();
  rodarFrames(3);
  const r1 = teste.estadoRelampago();
  ok(!!casaRelampago, 'forcarRelampago escolheu uma casa com pedido');
  ok(!!r1 && r1.presente, `pedido relâmpago presente após forçar (presente=${r1 && r1.presente})`);
  ok(!!r1 && r1.marcador, `marcador relâmpago criado (marcador=${r1 && r1.marcador})`);
  ok(!!r1 && r1.marcadorRelampago, `marcador relâmpago: cor vermelho-laranja (marcadorRelampago=${r1 && r1.marcadorRelampago})`);
  ok(!!r1 && r1.restanteInteiro === 20, `cronômetro começa em 20s (restante=${r1 && r1.restanteInteiro})`);
  ok(!!r1 && r1.hud === 'inline' && String(r1.hudTexto).includes('⚡'), `chip ⚡ no HUD (display=${r1 && r1.hud}, texto=${r1 && r1.hudTexto})`);
  // o cronômetro anda com o jogo rodando
  rodarFrames(60);
  const r1b = teste.estadoRelampago();
  ok(!!r1b && r1b.restante < 20, `cronômetro diminui com o tempo (restante=${r1b && r1b.restante})`);
  // a pausa congela o cronômetro (btn-pausa usa .onclick, não click)
  const restPausa = teste.estadoRelampago().restante;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const rP = teste.estadoRelampago();
  ok(!!rP && Math.abs(rP.restante - restPausa) < 0.001, `relâmpago congelado na pausa (restante ${restPausa} -> ${rP && rP.restante})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.estadoRelampago().presente, 'relâmpago continua após retomar');
  // entrega a tempo: 15 na 1ª metade da noite + 5 de bônus = 20
  const entregaR = teste.entregarRelampago();
  ok(!!entregaR && entregaR.ganho === 20, `entrega relâmpago vale +5 de bônus (ganho=${entregaR && entregaR.ganho}, esperado 20)`);
  ok(!!entregaR && entregaR.relampagoEntregue, `casa relâmpago marcada como entregue (relampagoEntregue=${entregaR && entregaR.relampagoEntregue})`);
  ok(!!entregaR && entregaR.relampagos === 1, `estatística conta 1 relâmpago (relampagos=${entregaR && entregaR.relampagos})`);
  ok(String(elementos['msg'].textContent).includes('RELÂMPAGO'), `mensagem da entrega relâmpago (msg=${elementos['msg'].textContent})`);
  rodarFrames(3);
  ok(!teste.estadoRelampago().presente, `sem relâmpago pendente após a entrega (presente=${teste.estadoRelampago().presente})`);
  ok(elementos['hud-relampago'].style.display === 'none', `chip some após a entrega (display=${elementos['hud-relampago'].style.display})`);
  // expiração: o tempo acaba e o pedido volta ao normal, sem punição.
  // A mensagem "esfriou" pode ser coberta por um roubo de Comedor nos
  // frames seguintes (o jogador fica parado no bairro), então ela é
  // procurada frame a frame em vez de lida só no fim.
  teste.forcarRelampago();
  rodarFrames(2);
  teste.definirRelampagoRestante(1);
  let viuEsfriou = false;
  for (let k = 0; k < 120; k++) { rodarFrames(1); if (String(elementos['msg'].textContent).includes('esfriou')) viuEsfriou = true; }
  const r2 = teste.estadoRelampago();
  ok(!!r2 && !r2.presente, `relâmpago expira sozinho (presente=${r2 && r2.presente})`);
  ok(teste.estadoNoite().relampago === 0, `marcador volta ao normal após expirar (relampago=${teste.estadoNoite().relampago})`);
  ok(elementos['hud-relampago'].style.display === 'none', `chip some após expirar (display=${elementos['hud-relampago'].style.display})`);
  ok(viuEsfriou, 'mensagem de expiração sem punição ("esfriou" apareceu durante os frames)');
  // depois de expirar não há mais relâmpago para entregar
  ok(teste.entregarRelampago() === null, 'sem relâmpago para entregar após expirar');
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Estatísticas: combo, entregas, estrelas e tela no menu ----------
ok(!!Save.padrao().estatisticas, 'save padrão tem estatísticas');
ok(!!Save.padrao().estatisticas && Save.padrao().estatisticas.entregas === 0 && Save.padrao().estatisticas.melhorCombo === 0,
  `save padrão: estatísticas zeradas (entregas=${Save.padrao().estatisticas.entregas}, melhorCombo=${Save.padrao().estatisticas.melhorCombo})`);
if (teste) {
  teste.zerarEstatisticas();
  teste.novaNoite(2); // 5 entregas, 1 Comedor
  rodarFrames(5);
  const e0 = teste.estadoEstatisticas();
  ok(!!e0 && e0.entregas === 0 && e0.melhorCombo === 0 && e0.noites === 0 && e0.roubos === 0,
    `estatísticas zeradas no início (entregas=${e0 && e0.entregas}, melhorCombo=${e0 && e0.melhorCombo})`);
  // 2 entregas seguidas: combo x2 aparece no HUD
  const g1 = teste.entregarPrimeira();
  rodarFrames(2);
  const g2 = teste.entregarPrimeira();
  rodarFrames(2);
  const e2 = teste.estadoEstatisticas();
  ok(!!g1 && g1.entregue && !!g2 && g2.entregue, '2 entregas seguidas feitas no teste');
  ok(!!e2 && e2.entregas === 2, `entregas totais: ${e2 && e2.entregas} (esperado 2)`);
  ok(!!e2 && e2.comboAtual === 2 && e2.melhorCombo === 2, `combo x2 após 2 entregas (comboAtual=${e2 && e2.comboAtual}, melhor=${e2 && e2.melhorCombo})`);
  ok(elementos['hud-combo'].style.display === 'inline' && elementos['hud-combo'].textContent === '🔥 x2',
    `HUD mostra o combo (display=${elementos['hud-combo'].style.display}, texto=${elementos['hud-combo'].textContent})`);
  // roubo do Comedor: combo zera, melhor fica, roubos conta 1
  ok(teste.simularRoubo() === true, 'roubo simulado pelo Comedor');
  rodarFrames(2);
  const eR = teste.estadoEstatisticas();
  ok(!!eR && eR.comboAtual === 0, `combo zerado após o roubo (comboAtual=${eR && eR.comboAtual})`);
  ok(!!eR && eR.melhorCombo === 2, `melhor combo mantido após o roubo (melhor=${eR && eR.melhorCombo})`);
  ok(!!eR && eR.roubos === 1, `roubos contados: ${eR && eR.roubos} (esperado 1)`);
  ok(!!eR && eR.entregas === 2, `entregas não mudam com o roubo (entregas=${eR && eR.entregas})`);
  ok(elementos['hud-combo'].style.display === 'none', `HUD esconde o combo zerado (display=${elementos['hud-combo'].style.display})`);
  // entrega as 3 restantes: combo volta a 3 (melhor novo) e a noite fecha
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  const g5 = teste.entregarPrimeira();
  // 🌅 a última entrega abre a festa da vitória (2,2s) e só então o
  // resumo animado aparece — 120 frames cobrem a festa (~69) e a
  // contagem do total (~24), com folga
  rodarFrames(120);
  const eF = teste.estadoEstatisticas();
  ok(!!g5 && g5.entregue, '5ª entrega feita — noite completa');
  ok(!!eF && eF.entregas === 5, `entregas totais: ${eF && eF.entregas} (esperado 5)`);
  ok(!!eF && eF.melhorCombo === 3, `melhor combo: ${eF && eF.melhorCombo} (esperado 3)`);
  ok(!!eF && eF.noites === 1, `noites completas: ${eF && eF.noites} (esperado 1)`);
  ok(!!eF && eF.estrelas === 3, `estrelas pegas: ${eF && eF.estrelas} (esperado 3)`);
  ok(elementos['tela-fim-noite'].style.display === 'flex', `tela de fim de noite após a última entrega (display=${elementos['tela-fim-noite'].style.display})`);
  // tela de estatísticas no menu mostra os números certos
  elementos['btn-estatisticas'].click();
  ok(elementos['tela-estatisticas'].style.display === 'flex', `tela de estatísticas abre (display=${elementos['tela-estatisticas'].style.display})`);
  ok(String(elementos['estat-entregas'].textContent) === '5', `estat-entregas: ${elementos['estat-entregas'].textContent} (esperado 5)`);
  ok(String(elementos['estat-combo'].textContent) === 'x3', `estat-combo: ${elementos['estat-combo'].textContent} (esperado x3)`);
  ok(String(elementos['estat-estrelas'].textContent) === '3 / 12', `estat-estrelas: ${elementos['estat-estrelas'].textContent} (esperado 3 / 12)`);
  ok(String(elementos['estat-noites'].textContent) === '1', `estat-noites: ${elementos['estat-noites'].textContent} (esperado 1)`);
  ok(String(elementos['estat-dourados'].textContent) === String(eF.dourados), `estat-dourados: ${elementos['estat-dourados'].textContent} (esperado ${eF.dourados})`);
  ok(String(elementos['estat-roubos'].textContent) === '1', `estat-roubos: ${elementos['estat-roubos'].textContent} (esperado 1)`);
  elementos['btn-estatisticas-voltar'].click();
  ok(elementos['tela-inicial'].style.display === 'flex', `voltar leva ao menu (display=${elementos['tela-inicial'].style.display})`);
}

// ---------- Números flutuantes "+N ⭐" e som que sobe com o combo ----------
if (teste) {
  teste.zerarEstatisticas();
  teste.novaNoite(2); // 5 entregas, 1 Comedor (o roubo precisa dele)
  rodarFrames(5);
  // noite sem dourado nem relâmpago nem especial sorteados: ganhos
  // determinísticos (15) e popups sem classe de bônus
  teste.limparDourado();
  teste.limparRelampago();
  teste.limparEspecial();
  ok(teste.estadoNoite().dourado === 0 && teste.estadoNoite().relampago === 0,
    'noite limpa para o teste do popup (sem dourado nem relâmpago sorteados)');
  // 1ª entrega: +15 ⭐ (10 + 5 da 1ª metade da noite), som no tom base.
  // Um fragmento coletado no caminho também mostra popup ("+1 ⭐") e
  // pode ser o último — a entrega é procurada entre os popups novos.
  const popAntes1 = teste.estadoPopup().ativos;
  const q1 = teste.entregarPrimeira();
  rodarFrames(2);
  const pq1 = teste.estadoPopup();
  ok(!!q1 && q1.ganho === 15, `1ª entrega vale 15 ⭐ (ganho=${q1 && q1.ganho})`);
  ok(!!pq1 && pq1.lista.slice(popAntes1).some(p => p.texto === '+15 ⭐' && p.classe === ''),
    `popup "+15 ⭐" sem classe na 1ª entrega (novos=${JSON.stringify(pq1 && pq1.lista.slice(popAntes1))})`);
  ok(!!pq1 && pq1.ativos >= 1, `popup ativo após a entrega (ativos=${pq1 && pq1.ativos})`);
  ok(!!pq1 && pq1.ultimo && pq1.ultimo.x >= 5 && pq1.ultimo.x <= 95 && pq1.ultimo.y >= 8 && pq1.ultimo.y <= 92,
    `popup dentro da tela (x=${pq1 && pq1.ultimo && pq1.ultimo.x}, y=${pq1 && pq1.ultimo && pq1.ultimo.y})`);
  ok(!!pq1 && Math.abs(pq1.fatorSom - 1) < 0.001, `som no tom base na 1ª entrega (fator=${pq1 && pq1.fatorSom})`);
  // 2ª entrega seguida: combo x2 — o som sobe 1 semitom, o popup mostra
  // o combo e o ganho soma +2 ⭐ de combo (15 + 2 = 17)
  const popAntes2 = teste.estadoPopup().ativos;
  const q2 = teste.entregarPrimeira();
  rodarFrames(2);
  const pq2 = teste.estadoPopup();
  ok(!!q2 && q2.ganho === 17, `2ª entrega vale 17 ⭐ (ganho=${q2 && q2.ganho}, esperado 15 + 2 de combo)`);
  ok(!!pq2 && Math.abs(pq2.fatorSom - Math.pow(2, 1 / 12)) < 0.001,
    `som sobe 1 semitom no combo x2 (fator=${pq2 && pq2.fatorSom}, esperado ${Math.pow(2, 1 / 12).toFixed(4)})`);
  ok(!!pq2 && pq2.lista.slice(popAntes2).some(p => p.texto === '+17 ⭐ 🔥 x2 (+2 ⭐)' && p.classe === 'combo'),
    `popup "+17 ⭐ 🔥 x2 (+2 ⭐)" de combo na 2ª entrega (novos=${JSON.stringify(pq2 && pq2.lista.slice(popAntes2))})`);
  ok(!!pq2 && pq2.ativos >= 2, `2 popups ativos após 2 entregas (ativos=${pq2 && pq2.ativos})`);
  // roubo zera o combo: a próxima entrega volta ao tom base
  ok(teste.simularRoubo() === true, 'roubo simulado para zerar o combo');
  rodarFrames(2);
  const popAntes3 = teste.estadoPopup().ativos;
  const q3 = teste.entregarPrimeira();
  rodarFrames(2);
  const pq3 = teste.estadoPopup();
  ok(!!q3 && q3.ganho === 15, `3ª entrega vale 15 ⭐ (ganho=${q3 && q3.ganho})`);
  ok(!!pq3 && Math.abs(pq3.fatorSom - 1) < 0.001, `som volta ao tom base após o roubo (fator=${pq3 && pq3.fatorSom})`);
  ok(!!pq3 && pq3.lista.slice(popAntes3).some(p => p.texto === '+15 ⭐' && p.classe === ''),
    `popup "+15 ⭐" sem combo após o roubo (novos=${JSON.stringify(pq3 && pq3.lista.slice(popAntes3))})`);
  // dourado: popup maior e dourado com o valor triplo (45)
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarDourado();
  rodarFrames(2);
  const popAntesD = teste.estadoPopup().ativos;
  const qD = teste.entregarDourada();
  rodarFrames(2);
  const pqD = teste.estadoPopup();
  ok(!!qD && qD.ganho === 45, `entrega dourada vale 45 ⭐ (ganho=${qD && qD.ganho})`);
  ok(!!pqD && pqD.lista.slice(popAntesD).some(p => p.texto === '+45 ⭐' && p.classe === 'dourado'),
    `popup dourado "+45 ⭐" (novos=${JSON.stringify(pqD && pqD.lista.slice(popAntesD))})`);
  // relâmpago: popup laranja com o bônus somado (20)
  teste.novaNoite(2);
  rodarFrames(3);
  teste.forcarRelampago();
  rodarFrames(2);
  const popAntesR = teste.estadoPopup().ativos;
  const qR = teste.entregarRelampago();
  rodarFrames(2);
  const pqR = teste.estadoPopup();
  ok(!!qR && qR.ganho === 20, `entrega relâmpago vale 20 ⭐ (ganho=${qR && qR.ganho})`);
  ok(!!pqR && pqR.lista.slice(popAntesR).some(p => p.texto === '+20 ⭐' && p.classe === 'relampago'),
    `popup relâmpago "+20 ⭐" (novos=${JSON.stringify(pqR && pqR.lista.slice(popAntesR))})`);
  // estrela cadente: a coleta também mostra o número flutuando
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarEstrela();
  teste.voarAteEstrela();
  rodarFrames(3);
  const pqE = teste.estadoPopup();
  ok(!!pqE && pqE.ultimo && pqE.ultimo.texto === '+10 ⭐', `popup da estrela "+10 ⭐" (texto=${pqE && pqE.ultimo && pqE.ultimo.texto})`);
  ok(!!pqE && pqE.ultimo && pqE.ultimo.classe === 'estrela', `popup da estrela tem classe estrela (classe=${pqE && pqE.ultimo && pqE.ultimo.classe})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🔥 Combo paga ⭐: encadear entregas sem roubo vale ⭐ ----------
// (antes, o combo só aparecia no HUD (🔥 xN), no popup, no som que sobe
// e nas estatísticas — mas não pagava nada: a 2ª entrega valia os mesmos
// 15 ⭐ da 1ª e o popup "+15 ⭐ 🔥 x2" prometia uma recompensa que não
// existia. A versão hospedada já pagava (base + min(6, (combo-1)×2));
// nos arquivos as duas versões divergiam na economia. Agora o bônus
// entra na base da entrega normal, antes dos multiplicadores: a 2ª +2, a 3ª
// +4, da 4ª em diante +6 — e o resumo da noite conta o combo. O dourado
// é a exceção: vale o triplo fixo da base sem combo (45/30) e não soma
// o bônus (ordem confirmada na fonte hospedada em 2026-12-07).
ok(!!COMBO && COMBO.porNivel === 2 && COMBO.teto === 6,
  `COMBO: +${COMBO && COMBO.porNivel} ⭐ por nível, teto +${COMBO && COMBO.teto} (esperado 2 e 6)`);
if (teste) {
  // sequência limpa na Noite 2 (5 entregas): 15, 17, 19, 21, 21 — o teto
  // segura o bônus em +6 da 4ª entrega em diante
  teste.zerarEstatisticas();
  teste.novaNoite(2);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const ganhosCombo = [];
  for (let k = 0; k < 5; k++) { const g = teste.entregarPrimeira(); ganhosCombo.push(g && g.ganho); rodarFrames(2); }
  ok(JSON.stringify(ganhosCombo) === JSON.stringify([15, 17, 19, 21, 21]),
    `sequência do combo: 15, 17, 19, 21, 21 (ganhos=${JSON.stringify(ganhosCombo)})`);
  // o resumo da noite conta o combo: melhor x5 e +18 ⭐ de bônus (0+2+4+6+6)
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  const rCombo = teste.estadoResumo();
  ok(!!rCombo && rCombo.comboBonus === 18 && rCombo.melhorCombo === 5,
    `resumo conta o combo (bonus=${rCombo && rCombo.comboBonus}, melhor=${rCombo && rCombo.melhorCombo}, esperado 18 e 5)`);
  ok(!!rCombo && String(rCombo.detalhe).includes('🔥 combo x5 (+18 ⭐)'),
    `detalhe do resumo cita o combo ("${rCombo && String(rCombo.detalhe).slice(0, 80)}...")`);
  // dourado com combo: o dourado NÃO soma o bônus — vale o triplo fixo
  // da base sem combo (45 na 1ª metade), como na hospedada
  // (completeDelivery, confirmado na fonte em 2026-12-07): a 2ª entrega
  // dourada vale 45, não (15 + 2) × 3 = 51
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const gC1 = teste.entregarPrimeira();
  ok(!!gC1 && gC1.ganho === 15, `1ª entrega antes do dourado vale 15 ⭐ (ganho=${gC1 && gC1.ganho})`);
  const popAntesDourado = teste.estadoPopup().ativos;
  teste.forcarDourado();
  rodarFrames(2);
  const gCD = teste.entregarDourada();
  ok(!!gCD && gCD.ganho === 45, `dourado na 2ª entrega vale 45 ⭐ (ganho=${gCD && gCD.ganho}, esperado triplo fixo 3 × 15, sem bônus de combo)`);
  const pqCD = teste.estadoPopup();
  ok(!!pqCD && pqCD.lista.slice(popAntesDourado).some(p => p.texto === '+45 ⭐ 🔥 x2' && p.classe === 'dourado'),
    `popup dourado sem bônus de combo "+45 ⭐ 🔥 x2" (novos=${JSON.stringify(pqCD && pqCD.lista.slice(popAntesDourado))})`);
  const rAposDourado = teste.estadoResumo();
  ok(!!rAposDourado && rAposDourado.comboBonus === 0 && rAposDourado.melhorCombo === 2,
    `o dourado não soma no bônus da noite (comboBonus=${rAposDourado && rAposDourado.comboBonus}, melhorCombo=${rAposDourado && rAposDourado.melhorCombo}, esperado 0 e 2)`);
  // o combo sobrevive ao dourado: a 3ª entrega (normal) vale 15 + 4 = 19
  const gC3apos = teste.entregarPrimeira();
  ok(!!gC3apos && gC3apos.ganho === 19, `3ª entrega após o dourado vale 19 ⭐ (ganho=${gC3apos && gC3apos.ganho}, esperado 15 + 4 de combo)`);
  const rAposNormal = teste.estadoResumo();
  ok(!!rAposNormal && rAposNormal.comboBonus === 4 && rAposNormal.melhorCombo === 3,
    `o bônus volta na entrega normal após o dourado (comboBonus=${rAposNormal && rAposNormal.comboBonus}, melhorCombo=${rAposNormal && rAposNormal.melhorCombo}, esperado 4 e 3)`);
  // o roubo zera o combo e ele se reconstrói: 15 na 1ª depois do roubo, 17 na 2ª
  teste.novaNoite(2);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2);
  const gC2 = teste.entregarPrimeira();
  ok(!!gC2 && gC2.ganho === 17, `2ª entrega seguida vale 17 ⭐ antes do roubo (ganho=${gC2 && gC2.ganho})`);
  ok(teste.simularRoubo() === true, 'roubo simulado para zerar o combo');
  rodarFrames(2);
  const gC3 = teste.entregarPrimeira();
  ok(!!gC3 && gC3.ganho === 15, `1ª entrega após o roubo volta a 15 ⭐ (ganho=${gC3 && gC3.ganho})`);
  const gC4 = teste.entregarPrimeira();
  ok(!!gC4 && gC4.ganho === 17, `o combo se reconstrói: 2ª após o roubo vale 17 ⭐ (ganho=${gC4 && gC4.ganho})`);
  // noite nova zera o combo: a 1ª entrega da noite seguinte vale 15 ⭐
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const gCN = teste.entregarPrimeira();
  ok(!!gCN && gCN.ganho === 15, `1ª entrega da noite nova vale 15 ⭐ (ganho=${gCN && gCN.ganho})`);
  // a ajuda do menu explica que o combo paga; os standalones carregam a regra
  const htmlCombo = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlCombo.includes('🔥 Combo:') && htmlCombo.includes('+2 ⭐'),
    'a ajuda do menu explica que o combo paga (+2 ⭐ por nível)');
  const stCombo = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffCombo = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stCombo.includes('porNivel: 2') && stCombo.includes('comboBonusNoite'),
    'standalone.html com o combo pagando');
  ok(stOffCombo.includes('porNivel: 2') && stOffCombo.includes('comboBonusNoite'),
    'standalone-offline.html com o combo pagando');
  // 🔥 Combo mostra o valor real: o bônus entra na base e é
  // multiplicado junto (lua cheia, Oficina, lapidado, Lua Vermelha) —
  // o popup e o resumo mostravam o valor BRUTO (+2/+4/+6) e o jogador
  // não via o que o combo pagou de verdade. Agora o número é a
  // diferença real: ganho com o bônus menos ganho sem ele, refazendo a
  // cadeia de multiplicadores (os bônus fixos cancelam na diferença).
  // lua cheia (Noite 4): 1ª 23, 2ª 26 — o combo pagou +3, não +2
  teste.novaNoite(4);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const gLC1 = teste.entregarPrimeira();
  ok(!!gLC1 && gLC1.ganho === 23, `lua cheia: 1ª entrega vale 23 ⭐ (ganho=${gLC1 && gLC1.ganho}, esperado 15 × 1,5)`);
  const popAntesLC = teste.estadoPopup().ativos;
  const gLC2 = teste.entregarPrimeira();
  rodarFrames(2);
  const pqLC = teste.estadoPopup();
  ok(!!gLC2 && gLC2.ganho === 26, `lua cheia: 2ª entrega vale 26 ⭐ (ganho=${gLC2 && gLC2.ganho}, esperado (15 + 2) × 1,5)`);
  ok(!!pqLC && pqLC.lista.slice(popAntesLC).some(p => p.texto === '+26 ⭐ 🔥 x2 (+3 ⭐)' && p.classe === 'combo'),
    `popup em lua cheia mostra o valor real "+26 ⭐ 🔥 x2 (+3 ⭐)" (novos=${JSON.stringify(pqLC && pqLC.lista.slice(popAntesLC))})`);
  const rLC = teste.estadoResumo();
  ok(!!rLC && rLC.comboBonus === 3 && rLC.melhorCombo === 2,
    `resumo em lua cheia conta +3 de combo (comboBonus=${rLC && rLC.comboBonus}, melhor=${rLC && rLC.melhorCombo}, esperado 3 e 2)`);
  // a ajuda explica que o número é o valor real (multiplicado junto)
  ok(htmlCombo.includes('o número que aparece é o que o combo pagou de verdade'),
    'a ajuda do menu explica que o combo mostra o valor real');
}

// ---------- Modo foto: esconde a interface e congela o jogo ----------
if (teste) {
  teste.novaNoite(1);
  rodarFrames(3);
  const f0 = teste.estadoFoto();
  ok(!!f0 && !f0.ativo, `modo foto desligado no início (ativo=${f0 && f0.ativo})`);
  ok(!!f0 && f0.hud === 'flex' && f0.controles === 'block',
    `interface visível antes do modo foto (hud=${f0 && f0.hud}, controles=${f0 && f0.controles})`);
  // botão 📷 no HUD entra no modo foto
  elementos['btn-foto'].click();
  rodarFrames(2);
  const f1 = teste.estadoFoto();
  ok(!!f1 && f1.ativo, `botão 📷 entra no modo foto (ativo=${f1 && f1.ativo})`);
  ok(!!f1 && f1.hud === 'none' && f1.controles === 'none' && f1.msg === 'none',
    `interface some no modo foto (hud=${f1 && f1.hud}, controles=${f1 && f1.controles}, msg=${f1 && f1.msg})`);
  ok(!!f1 && f1.dicaFoto === 'block', `dica de saída aparece (dicaFoto=${f1 && f1.dicaFoto})`);
  ok(!!f1 && f1.pausado, `jogo congelado no modo foto (pausado=${f1 && f1.pausado})`);
  // o tempo da noite não corre enquanto a foto está ativa
  const tAntes = f1.tempo;
  rodarFrames(30);
  const f1b = teste.estadoFoto();
  ok(!!f1b && f1b.tempo === tAntes, `tempo congelado no modo foto (tempo=${f1b && f1b.tempo}, antes=${tAntes})`);
  // toque na tela sai do modo foto e a interface volta
  elementos['gl'].click();
  rodarFrames(2);
  const f2 = teste.estadoFoto();
  ok(!!f2 && !f2.ativo && !f2.pausado, `toque na tela sai do modo foto (ativo=${f2 && f2.ativo}, pausado=${f2 && f2.pausado})`);
  ok(!!f2 && f2.hud === 'flex' && f2.controles === 'block' && f2.dicaFoto === 'none',
    `interface volta após sair (hud=${f2 && f2.hud}, controles=${f2 && f2.controles}, dicaFoto=${f2 && f2.dicaFoto})`);
  // tecla C entra e sai do modo foto
  const tecla = codigo => (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, preventDefault() {} }));
  tecla('KeyC');
  rodarFrames(2);
  ok(teste.estadoFoto().ativo, 'tecla C entra no modo foto');
  tecla('KeyC');
  rodarFrames(2);
  ok(!teste.estadoFoto().ativo, 'tecla C sai do modo foto');
  // Esc sai do modo foto
  tecla('KeyC');
  rodarFrames(2);
  tecla('Escape');
  rodarFrames(2);
  ok(!teste.estadoFoto().ativo, 'Esc sai do modo foto');
}

// ---------- Noite Infinita: desbloqueio, ondas, vidas e recorde ----------
ok(!!INFINITO, 'config INFINITO existe em sonhos.js');
ok(!!INFINITO && INFINITO.vidas === 3, `INFINITO: vidas=${INFINITO && INFINITO.vidas} (esperado 3)`);
ok(!!INFINITO && INFINITO.comedoresBase === 3 && INFINITO.comedoresMax === 5,
  `INFINITO: Comedores ${INFINITO && INFINITO.comedoresBase} -> ${INFINITO && INFINITO.comedoresMax} por onda`);
ok(!!INFINITO && INFINITO.velBase === 88 && INFINITO.velPorOnda === 6,
  `INFINITO: velocidade 88 + 6/onda (velBase=${INFINITO && INFINITO.velBase}, velPorOnda=${INFINITO && INFINITO.velPorOnda})`);
ok(Save.padrao().infinitoDesbloqueado === false, `save padrão: Noite Infinita bloqueada (infinitoDesbloqueado=${Save.padrao().infinitoDesbloqueado})`);
ok(Save.padrao().estatisticas.melhorInfinito === 0, `save padrão: melhor infinita = 0 (melhorInfinito=${Save.padrao().estatisticas.melhorInfinito})`);
if (teste) {
  // desbloqueio: completar a Noite 4 libera a Noite Infinita
  teste.novaNoite(4);
  rodarFrames(5);
  ok(teste.estadoInfinito().desbloqueado === false, `antes da Noite 4: Infinita bloqueada (desbloqueado=${teste.estadoInfinito().desbloqueado})`);
  for (let k = 0; k < 8; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(teste.estadoInfinito().desbloqueado === true, 'completar a Noite 4 desbloqueia a Noite Infinita');
  ok(String(elementos['fim-detalhe'].textContent).includes('Noite Infinita'),
    `tela de fim avisa o desbloqueio (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  // 🔥 Combo paga ⭐ — onda nova da Infinita zera o combo: este bloco
  // vive aqui (e não na seção do combo) porque o gancho iniciarInfinito
  // desbloqueia a Infinita no save, e o check acima precisa dela
  // bloqueada antes da Noite 4. 2 entregas na onda 1 (15, 17), pular
  // para a onda 2 e a 1ª entrega lá vale 15 ⭐ de novo.
  teste.iniciarInfinito();
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const gI1 = teste.entregarPrimeira();
  const gI2 = teste.entregarPrimeira();
  ok(!!gI1 && gI1.ganho === 15 && !!gI2 && gI2.ganho === 17,
    `Infinita onda 1: 15 e 17 ⭐ (ganhos=${gI1 && gI1.ganho}, ${gI2 && gI2.ganho})`);
  teste.irParaOndaInfinita(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const gI3 = teste.entregarPrimeira();
  ok(!!gI3 && gI3.ganho === 15, `1ª entrega da onda 2 vale 15 ⭐ (ganho=${gI3 && gI3.ganho})`);
  // começa a corrida: onda 1, 3 vidas, 0 pontos, HUD com onda e corações
  teste.iniciarInfinito();
  rodarFrames(5);
  const i0 = teste.estadoInfinito();
  ok(!!i0 && i0.ativo && i0.onda === 1 && i0.vidas === 3 && i0.pontos === 0 && i0.entregas === 0 && i0.jogando,
    `corrida começa: onda=${i0 && i0.onda}, vidas=${i0 && i0.vidas}, pontos=${i0 && i0.pontos}, jogando=${i0 && i0.jogando}`);
  const nI = teste.estadoNoite();
  ok(!!nI && nI.infinito && nI.entregas === 8 && nI.comedores === 3 && nI.vento > 0,
    `onda 1: 8 entregas, 3 Comedores, vento (entregas=${nI && nI.entregas}, comedores=${nI && nI.comedores}, vento=${nI && nI.vento})`);
  ok(String(elementos['hud-noite'].textContent) === '∞ Onda 1', `HUD mostra a onda (hud-noite=${elementos['hud-noite'].textContent})`);
  ok(elementos['hud-vidas'].style.display === 'inline' && String(elementos['hud-vidas'].textContent) === '❤❤❤',
    `HUD mostra 3 corações (display=${elementos['hud-vidas'].style.display}, texto=${elementos['hud-vidas'].textContent})`);
  // completa a onda 1 (8 entregas de 15 na 1ª metade + bônus 10 = 130 pontos)
  for (let k = 0; k < 8; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  rodarFrames(3);
  const i1 = teste.estadoInfinito();
  ok(!!i1 && i1.onda === 2 && i1.jogando && i1.entregas === 8,
    `onda 2 começa após fechar a onda 1 (onda=${i1 && i1.onda}, entregas=${i1 && i1.entregas})`);
  ok(!!i1 && i1.pontos >= 130, `pontos acumulam na corrida (pontos=${i1 && i1.pontos}, esperado >= 130)`);
  const nI2 = teste.estadoNoite();
  ok(!!nI2 && nI2.comedores === 4, `onda 2: 4 Comedores (comedores=${nI2 && nI2.comedores}, esperado 4)`);
  ok(String(elementos['hud-noite'].textContent) === '∞ Onda 2', `HUD mostra a onda 2 (hud-noite=${elementos['hud-noite'].textContent})`);
  // 1 roubo tira 1 ❤; 3 roubos encerram a corrida e salvam o recorde
  teste.simularRoubo(); rodarFrames(2);
  const i2 = teste.estadoInfinito();
  ok(!!i2 && i2.vidas === 2 && i2.jogando, `1 roubo: 2 vidas e a corrida continua (vidas=${i2 && i2.vidas})`);
  ok(String(elementos['hud-vidas'].textContent) === '❤❤🖤', `HUD mostra 2 corações (hud-vidas=${elementos['hud-vidas'].textContent})`);
  teste.simularRoubo(); rodarFrames(2);
  teste.simularRoubo(); rodarFrames(3);
  const i3 = teste.estadoInfinito();
  ok(!!i3 && i3.vidas === 0 && !i3.jogando, `3 roubos encerram a corrida (vidas=${i3 && i3.vidas}, jogando=${i3 && i3.jogando})`);
  ok(!!i3 && i3.melhor === i1.pontos, `recorde salvo (melhor=${i3 && i3.melhor}, pontos da corrida=${i1 && i1.pontos})`);
  ok(elementos['tela-fim-noite'].style.display === 'flex', `tela de fim da corrida aparece (display=${elementos['tela-fim-noite'].style.display})`);
  ok(String(elementos['fim-titulo'].textContent).includes('3 vezes'), `título do fim por roubos (fim-titulo=${elementos['fim-titulo'].textContent})`);
  ok(String(elementos['fim-detalhe'].textContent).includes('NOVO RECORDE'), `detalhe anuncia o recorde (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(elementos['btn-fim-menu'].style.display === 'block', `botão MENU aparece no fim da corrida (display=${elementos['btn-fim-menu'].style.display})`);
  // estatísticas mostram o recorde da Noite Infinita
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-infinito'].textContent) === `${i3.melhor} ⭐`,
    `estat-infinito: ${elementos['estat-infinito'].textContent} (esperado ${i3.melhor} ⭐)`);
  elementos['btn-estatisticas-voltar'].click();
  // "DE NOVO" recomeça a corrida na onda 1, com 3 vidas e 0 pontos
  elementos['btn-fim-acao'].click();
  rodarFrames(3);
  const i4 = teste.estadoInfinito();
  ok(!!i4 && i4.ativo && i4.onda === 1 && i4.vidas === 3 && i4.pontos === 0 && i4.jogando,
    `DE NOVO recomeça a corrida (onda=${i4 && i4.onda}, vidas=${i4 && i4.vidas}, pontos=${i4 && i4.pontos})`);
  // o sol nascer no meio de uma onda também encerra a corrida
  teste.forcarTempo(0.05);
  rodarFrames(5);
  const i5 = teste.estadoInfinito();
  ok(!!i5 && !i5.jogando, `amanhecer encerra a corrida (jogando=${i5 && i5.jogando})`);
  ok(String(elementos['fim-titulo'].textContent).includes('sol nasceu'), `título do fim por tempo (fim-titulo=${elementos['fim-titulo'].textContent})`);
  ok(elementos['tela-fim-noite'].style.display === 'flex', `tela de fim por tempo aparece (display=${elementos['tela-fim-noite'].style.display})`);
  // o recorde menor não apaga o recorde maior
  ok(!!i5 && i5.melhor === i1.pontos, `recorde mantido após corrida curta (melhor=${i5 && i5.melhor}, esperado ${i1.pontos})`);
}

// ---------- Bolha de Sonho: novo item da loja que bloqueia roubos ----------
ok(!!LOJA.bolha, 'Bolha de Sonho existe na LOJA');
ok(!!LOJA.bolha && LOJA.bolha.max === 3, `Bolha de Sonho: max=${LOJA.bolha && LOJA.bolha.max} (esperado 3)`);
ok(!!LOJA.bolha && LOJA.bolha.custos.join(',') === '40,80', `Bolha de Sonho: custos=${LOJA.bolha && LOJA.bolha.custos.join(',')} (esperado 40,80)`);
ok(!!LOJA.bolha && LOJA.bolha.valor(1) === 0 && LOJA.bolha.valor(2) === 1 && LOJA.bolha.valor(3) === 2,
  `Bolha de Sonho: cargas por noite=${LOJA.bolha && [1, 2, 3].map(n => LOJA.bolha.valor(n)).join(',')} (esperado 0,1,2)`);
ok(!!LOJA.bolha && LOJA.bolha.desc(1).includes('Sem bolha') && LOJA.bolha.desc(2).includes('1 roubo') && LOJA.bolha.desc(3).includes('2 roubos'),
  `Bolha de Sonho: descrições por nível (desc1=${LOJA.bolha && LOJA.bolha.desc(1)})`);
ok(Save.padrao().niveis.bolha === 1, `save padrão tem bolha Nv.1 (niveis.bolha=${Save.padrao().niveis.bolha})`);
if (teste) {
  teste.novaNoite(2); // 5 entregas, 1 Comedor
  rodarFrames(5);
  const b0 = teste.estadoBolha();
  ok(!!b0 && b0.nivel === 1 && b0.restantes === 0 && !b0.visivel,
    `Nv.1: sem bolha na noite (restantes=${b0 && b0.restantes}, visivel=${b0 && b0.visivel})`);
  ok(!!b0 && b0.hud === 'none', `Nv.1: chip da bolha escondido no HUD (hud=${b0 && b0.hud})`);
  // Nv.2: 1 carga — bolha 3D visível e chip 🫧 x1 no HUD
  teste.definirBolha(2);
  rodarFrames(3);
  const b1 = teste.estadoBolha();
  ok(!!b1 && b1.restantes === 1 && b1.visivel,
    `Nv.2: 1 carga e bolha visível (restantes=${b1 && b1.restantes}, visivel=${b1 && b1.visivel})`);
  ok(!!b1 && b1.hud === 'inline' && b1.hudTexto === '🫧 x1',
    `Nv.2: HUD mostra 🫧 x1 (hud=${b1 && b1.hud}, texto=${b1 && b1.hudTexto})`);
  // 2 entregas: mochila com 2 sonhos e combo x2
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  const bAntes = teste.estadoBolha();
  const eAntes = teste.estadoEstatisticas();
  ok(!!bAntes && bAntes.mochila === 2, `mochila com 2 sonhos antes do roubo (mochila=${bAntes && bAntes.mochila})`);
  ok(!!eAntes && eAntes.comboAtual === 2, `combo x2 antes do roubo (comboAtual=${eAntes && eAntes.comboAtual})`);
  // roubo com bolha: nada é roubado, combo fica, roubos não contam
  ok(teste.simularRoubo() === true, 'roubo simulado com a bolha ativa');
  rodarFrames(2);
  const bBloq = teste.estadoBolha();
  const eBloq = teste.estadoEstatisticas();
  ok(!!bBloq && bBloq.restantes === 0 && !bBloq.visivel,
    `bolha estourou: 0 cargas e bolha some (restantes=${bBloq && bBloq.restantes}, visivel=${bBloq && bBloq.visivel})`);
  ok(!!bBloq && bBloq.hud === 'none', `chip da bolha some após estourar (hud=${bBloq && bBloq.hud})`);
  ok(!!bBloq && bBloq.mochila === 2, `sonho protegido: mochila continua com 2 (mochila=${bBloq && bBloq.mochila})`);
  ok(!!eBloq && eBloq.comboAtual === 2, `combo mantido após o bloqueio (comboAtual=${eBloq && eBloq.comboAtual})`);
  ok(!!eBloq && eBloq.roubos === eAntes.roubos, `roubo bloqueado não conta nas estatísticas (roubos=${eBloq && eBloq.roubos}, antes=${eAntes.roubos})`);
  // sem bolha, o roubo de verdade rouba o sonho e zera o combo
  ok(teste.simularRoubo() === true, 'roubo simulado sem bolha');
  rodarFrames(2);
  const bReal = teste.estadoBolha();
  const eReal = teste.estadoEstatisticas();
  ok(!!bReal && bReal.mochila === 1, `roubo real: mochila cai para 1 (mochila=${bReal && bReal.mochila})`);
  ok(!!eReal && eReal.comboAtual === 0, `roubo real zera o combo (comboAtual=${eReal && eReal.comboAtual})`);
  ok(!!eReal && eReal.roubos === eAntes.roubos + 1, `roubo real conta 1 (roubos=${eReal && eReal.roubos}, antes=${eAntes.roubos})`);
  // Nv.3: 2 cargas — e as cargas recarregam a cada noite nova
  teste.definirBolha(3);
  rodarFrames(2);
  const b3 = teste.estadoBolha();
  ok(!!b3 && b3.restantes === 2 && b3.visivel && b3.hudTexto === '🫧 x2',
    `Nv.3: 2 cargas (restantes=${b3 && b3.restantes}, hudTexto=${b3 && b3.hudTexto})`);
  teste.novaNoite(2);
  rodarFrames(3);
  const b3n = teste.estadoBolha();
  ok(!!b3n && b3n.restantes === 2 && b3n.visivel,
    `noite nova recarrega as 2 cargas (restantes=${b3n && b3n.restantes}, visivel=${b3n && b3n.visivel})`);
  // Noite Infinita: a bolha bloqueia o roubo sem perder ❤
  teste.iniciarInfinito();
  rodarFrames(5);
  teste.definirBolha(2);
  rodarFrames(2);
  const iB0 = teste.estadoInfinito();
  ok(!!iB0 && iB0.vidas === 3, `Infinita com bolha: 3 vidas antes do roubo (vidas=${iB0 && iB0.vidas})`);
  ok(teste.simularRoubo() === true, 'roubo simulado na Infinita com a bolha');
  rodarFrames(2);
  const iB1 = teste.estadoInfinito();
  const bInf = teste.estadoBolha();
  ok(!!iB1 && iB1.vidas === 3 && iB1.jogando,
    `bolha protege na Infinita: 3 vidas e a corrida continua (vidas=${iB1 && iB1.vidas}, jogando=${iB1 && iB1.jogando})`);
  ok(!!bInf && bInf.restantes === 0, `carga da bolha gasta na Infinita (restantes=${bInf && bInf.restantes})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(!teste.estadoInfinito().jogando, 'corrida da Infinita encerrada ao amanhecer (limpeza do teste)');
  teste.definirBolha(1); // volta ao Nv.1 para os testes seguintes
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Desafio Diário: sorteio por data, progresso, recompensa e sequência ----------
ok(!!Desafio, 'módulo Desafio existe (desafio.js)');
ok(!!Desafio && Desafio.RECOMPENSA === 25, `desafio: recompensa=${Desafio && Desafio.RECOMPENSA} ⭐ (esperado 25)`);
ok(!!Desafio && Desafio.lista.length === 8, `desafios no pool: ${Desafio && Desafio.lista.length} (esperado 8)`);
ok(!!Desafio && new Set(Desafio.lista.map(d => d.id)).size === 8, 'ids dos desafios únicos');
ok(!!Desafio && Desafio.lista.every(d => d.meta > 0 && d.texto), 'todos os desafios têm meta e texto');
ok(Save.padrao().desafio === null, `save padrão: sem desafio (desafio=${Save.padrao().desafio})`);
if (teste) {
  // "hoje" fixo em 2026-12-06: o teste usa datas fixas (o "dia seguinte"
  // é 2026-12-07) e a data real da máquina depende do fuso — depois das
  // 21h em São Paulo já é 2026-12-07 em UTC, e o "amanhã" do teste
  // colidiria com o "hoje" real (o desafio de 2026-12-07 já chegaria
  // concluído). Com a data simulada, o teste é determinístico em
  // qualquer fuso; no fim da seção a data real volta (simularData(null)).
  teste.simularData(new Date(2026, 11, 6));
  // sorteio determinístico: a mesma data sempre dá o mesmo desafio
  const s1 = Desafio.escolher('2026-12-06', 'normal', false, false);
  const s2 = Desafio.escolher('2026-12-06', 'normal', false, false);
  ok(s1.id === s2.id, `mesma data sorteia o mesmo desafio (${s1.id})`);
  ok(s1.id !== 'onda-1', `sem Infinita, o desafio de onda não aparece (sorteado=${s1.id})`);
  // dias diferentes sorteiam desafios diferentes (o desafio muda todo dia)
  const outros = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'].map(d => Desafio.escolher(d, 'normal', false, false).id);
  ok(new Set(outros).size >= 2, `dias diferentes variam o desafio (${outros.join(', ')})`);
  // cartão no menu: mostra o desafio de hoje com o progresso 0/5
  teste.forcarDesafio('entregas-5');
  teste.mostrarDesafioMenu();
  ok(elementos['desafio-dia'].style.display === 'block',
    `cartão do desafio visível no menu (display=${elementos['desafio-dia'].style.display})`);
  ok(String(elementos['desafio-dia'].innerHTML).includes('Entregue 5 sonhos'),
    `cartão mostra o texto do desafio (innerHTML=${elementos['desafio-dia'].innerHTML})`);
  ok(String(elementos['desafio-dia'].innerHTML).includes('0/5'),
    `cartão mostra o progresso 0/5 (innerHTML=${elementos['desafio-dia'].innerHTML})`);
  // desafio de moedas: 4 entregas (15+17+19+21, com o combo) somam 72, acima da meta de 50
  teste.forcarDesafio('moedas-50');
  teste.novaNoite(2);
  rodarFrames(5);
  for (let k = 0; k < 4; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  const dMoedas = teste.estadoDesafio();
  ok(!!dMoedas && dMoedas.feito === true, `desafio de moedas concluído após 4 entregas (feito=${dMoedas && dMoedas.feito})`);
  ok(!!dMoedas && dMoedas.progresso >= 50, `progresso de moedas: ${dMoedas && dMoedas.progresso} (esperado >= 50)`);
  // desafio de combo: 3 entregas seguidas sem roubo chegam ao combo x3
  teste.forcarDesafio('combo-3');
  teste.novaNoite(2);
  rodarFrames(5);
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  const dCombo = teste.estadoDesafio();
  ok(!!dCombo && dCombo.feito === true, `desafio de combo concluído com x3 (feito=${dCombo && dCombo.feito})`);
  // desafio de noite limpa: Noite 1 não tem Comedor, então fecha sem roubos
  teste.forcarDesafio('noite-limpa');
  teste.novaNoite(1);
  rodarFrames(5);
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  const dLimpa = teste.estadoDesafio();
  ok(!!dLimpa && dLimpa.feito === true, `desafio de noite limpa concluído (feito=${dLimpa && dLimpa.feito})`);
  ok(String(elementos['fim-detalhe'].textContent).includes('Desafio do dia concluído'),
    `tela de fim de noite anuncia o desafio (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  // desafio de entregas: 5 entregas valem os ganhos + 20 de bônus da
  // noite (que já vem dentro do ganho da última entrega) + 25 do
  // desafio; a sequência começa em 1
  teste.forcarDesafio('entregas-5');
  teste.novaNoite(2);
  rodarFrames(5);
  const moedasAntes = teste.moedas();
  const titAntesDes = teste.estadoTitulos();
  const albumAntesDes = teste.estadoAlbum();
  let ganhos = 0;
  for (let k = 0; k < 5; k++) { const g = teste.entregarPrimeira(); ganhos += (g && g.ganho) || 0; rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  const dEnt = teste.estadoDesafio();
  const moedasDepois = teste.moedas();
  const titDepoisDes = teste.estadoTitulos();
  const albumDepoisDes = teste.estadoAlbum();
  ok(!!dEnt && dEnt.feito === true, `desafio de entregas concluído (feito=${dEnt && dEnt.feito})`);
  ok(!!dEnt && dEnt.sequencia === 1, `sequência começa em 1 dia (sequencia=${dEnt && dEnt.sequencia})`);
  // ganhos das entregas + 25 do desafio + 20 do bônus de completar a
  // noite (o fim da noite agora é esperado de verdade, então o bônus
  // de 20 ⭐ já está nas moedas — antes ele ficava de fora porque o
  // fim era lido antes da festa da vitória). Um título pode subir no
  // meio da sequência (o bônus dele entra nas moedas, mas não nos
  // ganhos das entregas) e o álbum pode fechar (também +50 ⭐, uma só
  // vez) — os dois são pagamentos legítimos e entram na conta, para a
  // checagem não depender de quantas entregas as seções anteriores
  // fizeram na sessão (o ciclo do combo real soma 2 entregas na Noite 4
  // antes daqui e empurra o título de 50 entregas para dentro da janela).
  let bonusExtraDes = 0;
  for (let k = titAntesDes.tituloSalvo + 1; k <= titDepoisDes.tituloSalvo; k++) bonusExtraDes += TITULOS[k].bonus;
  if (!albumAntesDes.recompensaPaga && albumDepoisDes.recompensaPaga) bonusExtraDes += Album.RECOMPENSA;
  ok(moedasDepois - moedasAntes === ganhos + 25 + 20 + bonusExtraDes,
    `moedas: +${moedasDepois - moedasAntes} (ganhos ${ganhos} + 25 do desafio + 20 da noite${bonusExtraDes ? ` + ${bonusExtraDes} de título/álbum` : ''})`);
  ok(String(elementos['fim-detalhe'].textContent).includes('Desafio do dia concluído'),
    `tela de fim de noite anuncia o desafio de entregas (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  // sequência: no dia seguinte o desafio é outro, a sequência continua
  // (ontem foi concluído) e, ao concluir de novo, vai para 2
  teste.simularData(new Date(2026, 11, 7));
  const dAmanha = teste.estadoDesafio();
  ok(!!dAmanha && dAmanha.data === '2026-12-07' && dAmanha.feito === false && dAmanha.progresso === 0,
    `dia seguinte: novo desafio (data=${dAmanha && dAmanha.data}, feito=${dAmanha && dAmanha.feito}, progresso=${dAmanha && dAmanha.progresso})`);
  ok(!!dAmanha && dAmanha.sequencia === 1, `sequência mantida no dia seguinte (sequencia=${dAmanha && dAmanha.sequencia})`);
  teste.forcarDesafio('entregas-5', true); // mantém a sequência
  teste.novaNoite(2);
  rodarFrames(5);
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  rodarFrames(3);
  const dSeq2 = teste.estadoDesafio();
  ok(!!dSeq2 && dSeq2.feito === true && dSeq2.sequencia === 2,
    `2 dias seguidos: sequência 2 (feito=${dSeq2 && dSeq2.feito}, sequencia=${dSeq2 && dSeq2.sequencia})`);
  // pular um dia zera a sequência (sem punição além disso: nada é perdido)
  teste.simularData(new Date(2026, 11, 9));
  const dPulo = teste.estadoDesafio();
  ok(!!dPulo && dPulo.data === '2026-12-09' && dPulo.feito === false && dPulo.sequencia === 0,
    `dia pulado: sequência zerada (data=${dPulo && dPulo.data}, sequencia=${dPulo && dPulo.sequencia})`);
  // cartão do menu mostra o desafio concluído quando ele já foi feito
  teste.forcarDesafio('entregas-5');
  teste.novaNoite(2);
  rodarFrames(5);
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  rodarFrames(3);
  teste.mostrarDesafioMenu();
  ok(String(elementos['desafio-dia'].innerHTML).includes('concluído'),
    `cartão mostra o desafio concluído (innerHTML=${elementos['desafio-dia'].innerHTML})`);
  // 🎯 Dificuldade do Desafio Diário: 3 níveis com recompensas 15/25/40,
  // pools próprios sorteados por data + nível, filtro de Pó e trava.
  // (a data simulada volta para 2026-12-06: a seção anterior terminou em
  // 2026-12-09 e a checagem de migração usa o desafio de 2026-12-06)
  teste.simularData(new Date(2026, 11, 6));
  ok(!!Desafio.NIVEIS && Desafio.NIVEIS.facil.recompensa === 15 && Desafio.NIVEIS.normal.recompensa === 25 && Desafio.NIVEIS.dificil.recompensa === 40,
    `níveis: Fácil ${Desafio.NIVEIS.facil.recompensa} / Normal ${Desafio.NIVEIS.normal.recompensa} / Difícil ${Desafio.NIVEIS.dificil.recompensa} ⭐ (esperado 15/25/40)`);
  ok(!!Desafio.POOLS && Desafio.POOLS.facil.length === 4 && Desafio.POOLS.normal.length === 8 && Desafio.POOLS.dificil.length === 7,
    `pools: Fácil ${Desafio.POOLS.facil.length} / Normal ${Desafio.POOLS.normal.length} / Difícil ${Desafio.POOLS.dificil.length} (esperado 4/8/7)`);
  ok(new Set(Desafio.todos.map(d => d.id)).size === 19, `ids únicos nos 3 pools: ${new Set(Desafio.todos.map(d => d.id)).size} (esperado 19)`);
  ok(Desafio.todos.every(d => d.meta > 0 && d.texto), 'todos os desafios dos 3 pools têm meta e texto');
  // sorteio determinístico por nível: a mesma data + nível dá o mesmo desafio
  const sf1 = Desafio.escolher('2026-12-06', 'facil', false, false);
  const sf2 = Desafio.escolher('2026-12-06', 'facil', false, false);
  ok(sf1.id === sf2.id, `mesma data + nível sorteia o mesmo desafio Fácil (${sf1.id})`);
  const sd1 = Desafio.escolher('2026-12-06', 'dificil', false, false);
  const sd2 = Desafio.escolher('2026-12-06', 'dificil', false, false);
  ok(sd1.id === sd2.id, `mesma data + nível sorteia o mesmo desafio Difícil (${sd1.id})`);
  // filtro de Pó: sem usos, nenhum desafio de Pó entra no sorteio (o
  // 'po-2' era impossível para quem tinha Pó Nv.1, com 0 usos); com usos,
  // ele pode cair — e em 30 dias sorteados sem Pó, nenhum aparece
  ok(Desafio.disponiveis('normal', false, false).every(d => d.tipo !== 'po'),
    `sem Pó, o pool Normal não tem desafio de Pó (${Desafio.disponiveis('normal', false, false).map(d => d.id).join(', ')})`);
  ok(Desafio.disponiveis('normal', false, true).some(d => d.tipo === 'po'),
    'com Pó, o pool Normal tem o desafio de Pó');
  ok(Desafio.disponiveis('facil', false, false).every(d => d.tipo !== 'po') && Desafio.disponiveis('dificil', false, false).every(d => d.tipo !== 'po'),
    'sem Pó, os pools Fácil e Difícil também não têm desafio de Pó');
  let poSorteado = false;
  for (let dia = 1; dia <= 30; dia++) {
    const dataPo = `2026-12-${String(dia).padStart(2, '0')}`;
    for (const nivel of ['facil', 'normal', 'dificil']) {
      if (Desafio.escolher(dataPo, nivel, false, false).tipo === 'po') poSorteado = true;
    }
  }
  ok(!poSorteado, '30 dias sorteados sem Pó: nenhum desafio de Pó em nenhum nível');
  // cartão no menu: mostra as 3 opções com as recompensas antes da escolha
  teste.forcarDesafio('entregas-5');
  teste.mostrarDesafioMenu();
  const cardNiveis = String(elementos['desafio-dia'].innerHTML);
  ok(cardNiveis.includes('Fácil') && cardNiveis.includes('15 ⭐'), 'cartão mostra a opção Fácil com 15 ⭐');
  ok(cardNiveis.includes('Normal') && cardNiveis.includes('25 ⭐'), 'cartão mostra a opção Normal com 25 ⭐');
  ok(cardNiveis.includes('Difícil') && cardNiveis.includes('40 ⭐'), 'cartão mostra a opção Difícil com 40 ⭐');
  ok(cardNiveis.includes('ESCOLHA O NÍVEL'), `cartão convida a escolher o nível (innerHTML=${cardNiveis})`);
  // escolher o nível: o Difícil troca o desafio do dia e a recompensa;
  // o sorteio do nível é estável (voltar ao Difícil dá o mesmo desafio)
  const trocou = teste.escolherDificuldadeDesafio('dificil');
  ok(!!trocou && trocou.dificuldade === 'dificil' && trocou.recompensa === 40,
    `troca para Difícil: dificuldade=${trocou && trocou.dificuldade}, recompensa=${trocou && trocou.recompensa} (esperado dificil/40)`);
  ok(!!trocou && Desafio.POOLS.dificil.some(d => d.id === trocou.id),
    `o desafio Difícil vive no pool Difícil (${trocou && trocou.id})`);
  const idDificil = trocou && trocou.id;
  const dDif = teste.estadoDesafio();
  ok(!!dDif && dDif.dificuldade === 'dificil' && dDif.recompensa === 40 && dDif.progresso === 0,
    `estado após a troca: ${dDif && dDif.dificuldade}/${dDif && dDif.recompensa} ⭐, progresso ${dDif && dDif.progresso}`);
  teste.escolherDificuldadeDesafio('normal');
  const deVolta = teste.escolherDificuldadeDesafio('dificil');
  ok(!!deVolta && deVolta.id === idDificil, `o sorteio do nível é estável: voltar ao Difícil dá o mesmo desafio (${deVolta && deVolta.id})`);
  // as opções do dia: 3 níveis, cada um com recompensa, texto e meta; a
  // opção atual é o desafio guardado no save (não um sorteio novo)
  const opcs = teste.opcoesDesafio();
  ok(Array.isArray(opcs) && opcs.length === 3 && opcs.map(o => o.nivel).join(',') === 'facil,normal,dificil',
    `opções do dia: 3 níveis (${opcs.map(o => o.nivel).join(', ')})`);
  ok(opcs.every(o => o.recompensa === Desafio.NIVEIS[o.nivel].recompensa && o.texto && o.meta > 0),
    'cada opção tem a recompensa, o texto e a meta do seu nível');
  const opcDif = opcs.find(o => o.nivel === 'dificil');
  ok(!!opcDif && opcDif.atual === true && opcDif.id === idDificil,
    `a opção atual é o desafio guardado (Difícil ${opcDif && opcDif.id})`);
  teste.mostrarDesafioMenu();
  ok(String(elementos['desafio-dia'].innerHTML).includes('Nível Difícil'),
    'cartão mostra o nível Difícil escolhido (linha da recompensa)');
  // trava: com progresso, a troca de nível não vale mais
  teste.forcarDesafio('entregas-3'); // Fácil, 3 entregas
  teste.novaNoite(2);
  rodarFrames(5);
  teste.entregarPrimeira(); rodarFrames(2);
  const dProg = teste.estadoDesafio();
  ok(!!dProg && dProg.progresso === 1, `progresso 1/3 no Fácil (progresso=${dProg && dProg.progresso})`);
  const travou = teste.escolherDificuldadeDesafio('normal');
  ok(travou === null, `com progresso, a troca não vale (retorno=${travou})`);
  const dTravado = teste.estadoDesafio();
  ok(!!dTravado && dTravado.dificuldade === 'facil', `o nível continua Fácil (dificuldade=${dTravado && dTravado.dificuldade})`);
  // o cartão travado não mostra mais as opções (só o desafio escolhido)
  teste.mostrarDesafioMenu();
  ok(!String(elementos['desafio-dia'].innerHTML).includes('ESCOLHA O NÍVEL'),
    'cartão travado não oferece mais a troca de nível');
  // recompensa Fácil: as 2 entregas que faltam pagam +15 ⭐ (não 25)
  const moedasAntesF = teste.moedas();
  const titAntesF = teste.estadoTitulos();
  const albumAntesF = teste.estadoAlbum();
  let ganhosF = 0;
  for (let k = 0; k < 2; k++) { const g = teste.entregarPrimeira(); ganhosF += (g && g.ganho) || 0; rodarFrames(2); }
  const dFacil = teste.estadoDesafio();
  const moedasDepoisF = teste.moedas();
  const titDepoisF = teste.estadoTitulos();
  const albumDepoisF = teste.estadoAlbum();
  ok(!!dFacil && dFacil.feito === true && dFacil.recompensa === 15, `desafio Fácil concluído com 15 ⭐ (feito=${dFacil && dFacil.feito}, recompensa=${dFacil && dFacil.recompensa})`);
  let bonusExtraF = 0;
  for (let k = titAntesF.tituloSalvo + 1; k <= titDepoisF.tituloSalvo; k++) bonusExtraF += TITULOS[k].bonus;
  if (!albumAntesF.recompensaPaga && albumDepoisF.recompensaPaga) bonusExtraF += Album.RECOMPENSA;
  ok(moedasDepoisF - moedasAntesF === ganhosF + 15 + bonusExtraF,
    `moedas Fácil: +${moedasDepoisF - moedasAntesF} (ganhos ${ganhosF} + 15 do desafio${bonusExtraF ? ` + ${bonusExtraF} de título/álbum` : ''})`);
  // recompensa Difícil: combo x4 numa noite paga +40 ⭐
  teste.forcarDesafio('combo-4');
  teste.novaNoite(2);
  rodarFrames(5);
  const moedasAntesD = teste.moedas();
  const titAntesD = teste.estadoTitulos();
  const albumAntesD = teste.estadoAlbum();
  let ganhosD = 0;
  for (let k = 0; k < 4; k++) { const g = teste.entregarPrimeira(); ganhosD += (g && g.ganho) || 0; rodarFrames(2); }
  const dDificil = teste.estadoDesafio();
  const moedasDepoisD = teste.moedas();
  const titDepoisD = teste.estadoTitulos();
  const albumDepoisD = teste.estadoAlbum();
  ok(!!dDificil && dDificil.feito === true && dDificil.recompensa === 40, `desafio Difícil concluído com 40 ⭐ (feito=${dDificil && dDificil.feito}, recompensa=${dDificil && dDificil.recompensa})`);
  let bonusExtraD = 0;
  for (let k = titAntesD.tituloSalvo + 1; k <= titDepoisD.tituloSalvo; k++) bonusExtraD += TITULOS[k].bonus;
  if (!albumAntesD.recompensaPaga && albumDepoisD.recompensaPaga) bonusExtraD += Album.RECOMPENSA;
  ok(moedasDepoisD - moedasAntesD === ganhosD + 40 + bonusExtraD,
    `moedas Difícil: +${moedasDepoisD - moedasAntesD} (ganhos ${ganhosD} + 40 do desafio${bonusExtraD ? ` + ${bonusExtraD} de título/álbum` : ''})`);
  // migração: um desafio guardado antes dos níveis (sem dificuldade nem
  // recompensa) vale como Normal/25 ⭐, sem mudar o desafio nem o progresso
  const salvoAntigo = { moedas: 0, niveis: { po: 1 }, infinitoDesbloqueado: false, desafio: { data: '2026-12-06', id: 'entregas-5', tipo: 'entregas', meta: 5, texto: 'Entregue 5 sonhos', progresso: 2, feito: false, sequencia: 3, baseMoedas: 0 } };
  const dMigrado = Desafio.estado(salvoAntigo);
  ok(!!dMigrado && dMigrado.dificuldade === 'normal' && dMigrado.recompensa === 25 && dMigrado.id === 'entregas-5' && dMigrado.progresso === 2 && dMigrado.sequencia === 3,
    `migração: Normal/25 ⭐, desafio e progresso preservados (dificuldade=${dMigrado && dMigrado.dificuldade}, recompensa=${dMigrado && dMigrado.recompensa}, progresso=${dMigrado && dMigrado.progresso})`);
  teste.simularData(null); // volta a data real
}

// ---------- Estrela Cadente: surpresa no céu que vale +10 ⭐ ----------
ok(!!ESTRELA_CADENTE, 'config ESTRELA_CADENTE existe em sonhos.js');
ok(!!ESTRELA_CADENTE && ESTRELA_CADENTE.recompensa === 10, `ESTRELA_CADENTE: recompensa=${ESTRELA_CADENTE && ESTRELA_CADENTE.recompensa} ⭐ (esperado 10)`);
ok(!!ESTRELA_CADENTE && ESTRELA_CADENTE.raioColeta === 4.5, `ESTRELA_CADENTE: raio de coleta=${ESTRELA_CADENTE && ESTRELA_CADENTE.raioColeta} (esperado 4.5)`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const s0 = teste.estadoEstrela();
  ok(!!s0 && !s0.ativa && s0.coletadas === 0, `no início da noite não há estrela (ativa=${s0 && s0.ativa}, coletadas=${s0 && s0.coletadas})`);
  ok(!!s0 && s0.proximaEm > 0, `próxima estrela agendada (proximaEm=${s0 && s0.proximaEm}ms)`);
  // forçar o nascimento: estrela visível no céu, com cabeça e rastro
  ok(teste.forcarEstrela(), 'forcarEstrela cria a estrela');
  rodarFrames(2);
  const s1 = teste.estadoEstrela();
  ok(!!s1 && s1.ativa && s1.visivel, `estrela ativa e visível (ativa=${s1 && s1.ativa}, visivel=${s1 && s1.visivel})`);
  ok(!!s1 && s1.cabeca && s1.cabeca.y >= 18 && s1.cabeca.y <= 26, `estrela no céu, ao alcance do voo (y=${s1 && s1.cabeca && s1.cabeca.y})`);
  // a estrela cruza o céu de verdade (a cabeça se move entre frames)
  const xAntes = s1.cabeca.x;
  rodarFrames(30);
  const s1b = teste.estadoEstrela();
  ok(!!s1b && s1b.ativa && Math.abs(s1b.cabeca.x - xAntes) > 5, `estrela se move pelo céu (x ${xAntes} -> ${s1b && s1b.cabeca.x})`);
  // coleta: voar até a cabeça dá +10 ⭐ e a estrela some — sem segredos
  // no caminho (um segredo nascido por acaso perto da estrela seria
  // coletado junto e a conta fecharia +15 em vez de +10: o jogo estaria
  // certo, o teste é que mede só a estrela)
  teste.limparSegredos();
  const moedasAntes = s1b.moedas;
  ok(teste.voarAteEstrela(), 'voarAteEstrela leva o jogador até a estrela');
  rodarFrames(2);
  const s2 = teste.estadoEstrela();
  ok(!!s2 && !s2.ativa, `estrela some após a coleta (ativa=${s2 && s2.ativa})`);
  ok(!!s2 && s2.coletadas === 1, `1 estrela coletada na noite (coletadas=${s2 && s2.coletadas})`);
  ok(!!s2 && s2.moedas === moedasAntes + 10, `coleta vale +10 ⭐ (moedas ${moedasAntes} -> ${s2 && s2.moedas})`);
  ok(String(elementos['msg'].textContent).includes('Estrela cadente'), `mensagem da coleta (msg=${elementos['msg'].textContent})`);
  // a próxima estrela fica agendada depois da coleta
  ok(!!s2 && s2.proximaEm > 0, `próxima estrela agendada após a coleta (proximaEm=${s2 && s2.proximaEm}ms)`);
  // sem coletar, a estrela atravessa o bairro e some sozinha
  teste.forcarEstrela();
  rodarFrames(2);
  ok(teste.estadoEstrela().ativa, 'segunda estrela nasce');
  rodarFrames(400);
  const s3 = teste.estadoEstrela();
  ok(!!s3 && !s3.ativa, `estrela some sozinha após cruzar o céu (ativa=${s3 && s3.ativa})`);
  // a estrela congela com o jogo pausado (btn-pausa usa .onclick, não click)
  teste.forcarEstrela();
  rodarFrames(2);
  const xPausa = teste.estadoEstrela().cabeca.x;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const sP = teste.estadoEstrela();
  ok(!!sP && sP.ativa && sP.cabeca.x === xPausa, `estrela congelada na pausa (x ${xPausa} -> ${sP && sP.cabeca.x})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.estadoEstrela().ativa, 'estrela continua após retomar');
  // noite nova reseta o contador de estrelas coletadas
  teste.novaNoite(1);
  rodarFrames(3);
  const s4 = teste.estadoEstrela();
  ok(!!s4 && !s4.ativa && s4.coletadas === 0, `noite nova: sem estrela e contador zerado (coletadas=${s4 && s4.coletadas})`);
  // Noite Infinita: a estrela também soma nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntes = teste.estadoInfinito().pontos;
  teste.forcarEstrela();
  rodarFrames(2);
  teste.voarAteEstrela();
  rodarFrames(2);
  const iE = teste.estadoInfinito();
  ok(!!iE && iE.pontos === pAntes + 10, `estrela na Infinita soma +10 nos pontos (pontos ${pAntes} -> ${iE && iE.pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(!teste.estadoEstrela().ativa, 'estrela some no fim da corrida infinita');
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Asas de Sonho: coleção de asas na loja ----------
// dados: 5 asas, preços crescentes, ids únicos, só a Arco-íris gira de cor
ok(Array.isArray(ASAS) && ASAS.length === 5, `asas na coleção: ${ASAS && ASAS.length} (esperado 5)`);
ok(!!ASAS && ASAS.map(a => a.id).join(',') === 'padrao,dourada,fogo,arcoiris,lua',
  `ids das asas: ${ASAS && ASAS.map(a => a.id).join(',')}`);
ok(!!ASAS && ASAS[0].preco === 0, `asa padrão é grátis (preco=${ASAS && ASAS[0].preco})`);
ok(!!ASAS && ASAS.slice(1).map(a => a.preco).join(',') === '60,100,150,220',
  `preços das asas: ${ASAS && ASAS.slice(1).map(a => a.preco).join(',')} (esperado 60,100,150,220)`);
ok(!!ASAS && ASAS.filter(a => a.arcoiris).length === 1 && ASAS[3].arcoiris === true,
  'só a Arco-íris tem arcoiris=true');
ok(!!ASAS && ASAS.every(a => /^#[0-9a-f]{6}$/.test(a.cor) && /^#[0-9a-f]{6}$/.test(a.emissiva)),
  'todas as asas têm cor e emissiva hex válidas');
// save padrão e saves antigos (sem o campo asas) ganham a padrão
ok(Array.isArray(Save.padrao().asas.compradas) && Save.padrao().asas.compradas.join(',') === 'padrao'
  && Save.padrao().asas.equipada === 'padrao',
  `save padrão: padrão comprada e equipada (asas=${JSON.stringify(Save.padrao().asas)})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 50,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.asas.compradas.join(',') === 'padrao' && antigo.asas.equipada === 'padrao',
    `save antigo sem asas ganha a padrão (asas=${JSON.stringify(antigo && antigo.asas)})`);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 50,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2,
    asas: { compradas: ['dourada'], equipada: 'inexistente' } }));
  const quebrado = Save.load();
  ok(!!quebrado && quebrado.asas.compradas.join(',') === 'padrao,dourada' && quebrado.asas.equipada === 'padrao',
    `save com asa equipada inválida volta para a padrão (asas=${JSON.stringify(quebrado && quebrado.asas)})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const a0 = teste.estadoAsas();
  ok(!!a0 && a0.compradas.join(',') === 'padrao' && a0.equipada === 'padrao' && a0.total === 5,
    `coleção começa só com a padrão (compradas=${a0 && a0.compradas}, equipada=${a0 && a0.equipada})`);
  ok(!!a0 && a0.corAsa === '#ffffff', `asa padrão é branca no 3D (corAsa=${a0 && a0.corAsa})`);
  // sem moedas, a compra falha e a coleção não muda
  teste.darMoedas(-teste.moedas());
  ok(teste.comprarAsa('dourada') === false, 'comprar sem ⭐ falha');
  ok(teste.estadoAsas().compradas.join(',') === 'padrao', 'coleção intacta após compra sem ⭐');
  // com 200 ⭐: a Dourada (60) é comprada, equipada na hora e a asa 3D fica dourada
  teste.darMoedas(200);
  ok(teste.comprarAsa('dourada') === true, 'comprar a Dourada com ⭐ funciona');
  const a1 = teste.estadoAsas();
  ok(!!a1 && a1.compradas.join(',') === 'padrao,dourada' && a1.equipada === 'dourada',
    `Dourada na coleção e equipada (compradas=${a1 && a1.compradas}, equipada=${a1 && a1.equipada})`);
  ok(!!a1 && a1.moedas === 140, `Dourada custou 60 ⭐ (moedas=${a1 && a1.moedas}, esperado 140)`);
  ok(!!a1 && a1.corAsa === '#ffd700', `asa 3D fica dourada (corAsa=${a1 && a1.corAsa})`);
  // comprar de novo não cobra duas vezes
  ok(teste.comprarAsa('dourada') === false, 'comprar asa que já tem falha');
  ok(teste.estadoAsas().moedas === 140, 'sem cobrança dupla na recompra');
  // equipar asa que não tem falha; equipar a padrão volta o branco
  ok(teste.equiparAsa('lua') === false, 'equipar asa não comprada falha');
  ok(teste.equiparAsa('padrao') === true, 'equipar a padrão funciona');
  ok(teste.estadoAsas().corAsa === '#ffffff', `asa volta a ser branca (corAsa=${teste.estadoAsas().corAsa})`);
  // Arco-íris (150): compra com 140 + 10 e o matiz gira no voo
  teste.darMoedas(10);
  ok(teste.comprarAsa('arcoiris') === true, 'comprar a Arco-íris funciona');
  const hAntes = teste.estadoAsas().matizAsa;
  rodarFrames(60);
  const hDepois = teste.estadoAsas().matizAsa;
  ok(hAntes !== null && hDepois !== null && Math.abs(hDepois - hAntes) > 0.01,
    `Arco-íris gira de cor no voo (matiz ${hAntes} -> ${hDepois})`);
  // noite nova mantém a coleção e a asa equipada
  teste.novaNoite(1);
  rodarFrames(5);
  const a2 = teste.estadoAsas();
  ok(!!a2 && a2.equipada === 'arcoiris' && a2.compradas.length === 3,
    `noite nova mantém a coleção (equipada=${a2 && a2.equipada}, asas=${a2 && a2.compradas.length})`);
  // loja: a seção de asas renderiza as 5 asas, com preço e coleção
  const fakeSave = { moedas: 200,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2,
    asas: { compradas: ['padrao'], equipada: 'padrao' },
    rastros: { comprados: ['padrao'], equipado: 'padrao' } };
  // a lista é recriada a cada abrir (innerHTML='' limpa os filhos, como
  // no navegador): depois de abrir, são exatamente os 5 cards
  Loja.abrir(fakeSave, () => {});
  ok(String(elementos['loja-colecao'].textContent).includes('1/5'),
    `coleção mostrada na loja: ${elementos['loja-colecao'].textContent}`);
  ok(elementos['loja-asas'].children.length === 5,
    `5 cards de asas renderizados (${elementos['loja-asas'].children.length})`);
  const cardsAsas = elementos['loja-asas'].children.slice();
  ok(cardsAsas.every((c, i) => String(c.innerHTML).includes(ASAS[i].nome)),
    'cada card mostra o nome da asa');
  ok(String(cardsAsas[1].innerHTML).includes('COMPRAR · 60 ⭐'), 'Dourada à venda por 60 ⭐');
  ok(String(cardsAsas[4].innerHTML).includes('disabled'), 'Lua indisponível com 200 ⭐ (preço 220)');
  ok(String(cardsAsas[0].innerHTML).includes('EQUIPADA ✓') && String(cardsAsas[0].className).includes('equipada'),
    'asa padrão marcada como equipada');
  Loja.fechar();
}

// ---------- Rastros de Sonho: coleção de rastros na loja ----------
// dados: 5 rastros, preços crescentes, ids únicos, só o Arco-íris gira de cor
ok(Array.isArray(RASTROS) && RASTROS.length === 5, `rastros na coleção: ${RASTROS && RASTROS.length} (esperado 5)`);
ok(!!RASTROS && RASTROS.map(r => r.id).join(',') === 'padrao,dourado,ciano,arcoiris,fogofatuo',
  `ids dos rastros: ${RASTROS && RASTROS.map(r => r.id).join(',')}`);
ok(!!RASTROS && RASTROS[0].preco === 0, `rastro padrão é grátis (preco=${RASTROS && RASTROS[0].preco})`);
ok(!!RASTROS && RASTROS.slice(1).map(r => r.preco).join(',') === '50,90,140,200',
  `preços dos rastros: ${RASTROS && RASTROS.slice(1).map(r => r.preco).join(',')} (esperado 50,90,140,200)`);
ok(!!RASTROS && RASTROS.filter(r => r.arcoiris).length === 1 && RASTROS[3].arcoiris === true,
  'só o Arco-íris tem arcoiris=true');
ok(!!RASTROS && RASTROS.every(r => /^#[0-9a-f]{6}$/.test(r.cor)),
  'todos os rastros têm cor hex válida');
ok(!!RASTRO && RASTRO.intervalo === 0.06 && RASTRO.maxPuffs === 24,
  `config do rastro: intervalo=${RASTRO && RASTRO.intervalo}s, teto=${RASTRO && RASTRO.maxPuffs} puffs`);
// save padrão e saves antigos (sem o campo rastros) ganham o padrão
ok(Array.isArray(Save.padrao().rastros.comprados) && Save.padrao().rastros.comprados.join(',') === 'padrao'
  && Save.padrao().rastros.equipado === 'padrao',
  `save padrão: padrão comprado e equipado (rastros=${JSON.stringify(Save.padrao().rastros)})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 50,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.rastros.comprados.join(',') === 'padrao' && antigo.rastros.equipado === 'padrao',
    `save antigo sem rastros ganha o padrão (rastros=${JSON.stringify(antigo && antigo.rastros)})`);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 50,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2,
    rastros: { comprados: ['dourado'], equipado: 'inexistente' } }));
  const quebrado = Save.load();
  ok(!!quebrado && quebrado.rastros.comprados.join(',') === 'padrao,dourado' && quebrado.rastros.equipado === 'padrao',
    `save com rastro equipado inválido volta para o padrão (rastros=${JSON.stringify(quebrado && quebrado.rastros)})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  teste.novaNoite(1);
  rodarFrames(10);
  const r0 = teste.estadoRastros();
  ok(!!r0 && r0.comprados.join(',') === 'padrao' && r0.equipado === 'padrao' && r0.total === 5,
    `coleção começa só com o padrão (comprados=${r0 && r0.comprados}, equipado=${r0 && r0.equipado})`);
  ok(!!r0 && r0.puffs >= 1, `rastro solta poeira voando (puffs=${r0 && r0.puffs})`);
  ok(!!r0 && r0.corUltima === '#ffffff', `rastro padrão é branco (corUltima=${r0 && r0.corUltima})`);
  // sem moedas, a compra falha e a coleção não muda
  teste.darMoedas(-teste.moedas());
  ok(teste.comprarRastro('dourado') === false, 'comprar rastro sem ⭐ falha');
  ok(teste.estadoRastros().comprados.join(',') === 'padrao', 'coleção intacta após compra sem ⭐');
  // com 200 ⭐: o Dourado (50) é comprado, equipado na hora e o rastro fica dourado
  teste.darMoedas(200);
  ok(teste.comprarRastro('dourado') === true, 'comprar o Dourado com ⭐ funciona');
  rodarFrames(10);
  const r1 = teste.estadoRastros();
  ok(!!r1 && r1.comprados.join(',') === 'padrao,dourado' && r1.equipado === 'dourado',
    `Dourado na coleção e equipado (comprados=${r1 && r1.comprados}, equipado=${r1 && r1.equipado})`);
  ok(!!r1 && r1.moedas === 150, `Dourado custou 50 ⭐ (moedas=${r1 && r1.moedas}, esperado 150)`);
  ok(!!r1 && r1.corUltima === '#ffd700', `rastro fica dourado no voo (corUltima=${r1 && r1.corUltima})`);
  // comprar de novo não cobra duas vezes
  ok(teste.comprarRastro('dourado') === false, 'comprar rastro que já tem falha');
  ok(teste.estadoRastros().moedas === 150, 'sem cobrança dupla na recompra');
  // equipar rastro que não tem falha; equipar o padrão volta o branco
  ok(teste.equiparRastro('fogofatuo') === false, 'equipar rastro não comprado falha');
  ok(teste.equiparRastro('padrao') === true, 'equipar o padrão funciona');
  rodarFrames(10);
  ok(teste.estadoRastros().corUltima === '#ffffff', `rastro volta a ser branco (corUltima=${teste.estadoRastros().corUltima})`);
  // Arco-íris (140): compra com 150 e a cor gira no voo
  ok(teste.comprarRastro('arcoiris') === true, 'comprar o Arco-íris funciona');
  rodarFrames(10);
  const corAntes = teste.estadoRastros().corUltima;
  rodarFrames(60);
  const corDepois = teste.estadoRastros().corUltima;
  ok(corAntes !== null && corDepois !== null && corAntes !== corDepois,
    `Arco-íris gira de cor no voo (${corAntes} -> ${corDepois})`);
  // a pausa congela o rastro: nenhum puff novo nasce pausado
  const puffsAntes = teste.estadoRastros().puffs;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const puffsPausa = teste.estadoRastros().puffs;
  ok(puffsPausa <= puffsAntes, `rastro congelado na pausa (puffs ${puffsAntes} -> ${puffsPausa})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(10);
  ok(teste.estadoRastros().puffs >= 1, `rastro volta a soltar poeira após retomar (puffs=${teste.estadoRastros().puffs})`);
  // noite nova mantém a coleção e o rastro equipado
  teste.novaNoite(1);
  rodarFrames(5);
  const r2 = teste.estadoRastros();
  ok(!!r2 && r2.equipado === 'arcoiris' && r2.comprados.length === 3,
    `noite nova mantém a coleção (equipado=${r2 && r2.equipado}, rastros=${r2 && r2.comprados.length})`);
  // loja: a seção de rastros renderiza os 5 rastros, com preço e coleção
  const fakeSaveR = { moedas: 150,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2,
    asas: { compradas: ['padrao'], equipada: 'padrao' },
    rastros: { comprados: ['padrao'], equipado: 'padrao' } };
  Loja.abrir(fakeSaveR, () => {});
  ok(String(elementos['loja-colecao-rastros'].textContent).includes('1/5'),
    `coleção de rastros mostrada na loja: ${elementos['loja-colecao-rastros'].textContent}`);
  ok(elementos['loja-rastros'].children.length === 5,
    `5 cards de rastros renderizados (${elementos['loja-rastros'].children.length})`);
  const cardsRastros = elementos['loja-rastros'].children.slice();
  ok(cardsRastros.every((c, i) => String(c.innerHTML).includes(RASTROS[i].nome)),
    'cada card mostra o nome do rastro');
  ok(String(cardsRastros[1].innerHTML).includes('COMPRAR · 50 ⭐'), 'Dourado à venda por 50 ⭐');
  ok(String(cardsRastros[4].innerHTML).includes('disabled'), 'Fogo-fátuo indisponível com 150 ⭐ (preço 200)');
  ok(String(cardsRastros[0].innerHTML).includes('EQUIPADO ✓') && String(cardsRastros[0].className).includes('equipada'),
    'rastro padrão marcado como equipado');
  Loja.fechar();
}

// ---------- Álbum de Sonhos: coleção dos 7 tipos, recompensa única de +50 ⭐ ----------
ok(!!Album, 'módulo Album existe (album.js)');
ok(!!Album && Album.RECOMPENSA === 50, `álbum: recompensa=${Album && Album.RECOMPENSA} ⭐ (esperado 50)`);
{
  // save padrão nasce com o álbum vazio e a recompensa por pagar
  const pad = Save.padrao();
  ok(Array.isArray(pad.album.tipos) && pad.album.tipos.length === 0 && pad.album.recompensa === false,
    `save padrão: álbum vazio (tipos=${JSON.stringify(pad.album.tipos)}, recompensa=${pad.album.recompensa})`);
  // save antigo sem álbum: a migração completa com o álbum vazio
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 5, noite: 2 }));
  const antigo = Save.load();
  ok(Array.isArray(antigo.album.tipos) && antigo.album.tipos.length === 0 && antigo.album.recompensa === false && antigo.moedas === 5,
    `migração: save antigo ganha álbum vazio sem perder moedas (moedas=${antigo.moedas})`);
  // registrar num save avulso: os 7 tipos, um a um — só o 7º paga +50 ⭐
  const s = Save.padrao();
  let pagos = 0, r;
  SONHOS.forEach((tipo, i) => {
    r = Album.registrar(s, tipo.id);
    if (i < 6) ok(r.novo === true && r.recompensa === 0 && r.completo === false,
      `álbum: ${tipo.nome} entra (${i + 1}/7) sem recompensa`);
    else ok(r.novo === true && r.completo === true && r.recompensa === 50,
      `álbum: ${tipo.nome} fecha os 7/7 e paga +50 ⭐`);
    pagos += r.recompensa;
  });
  ok(pagos === 50 && s.moedas === 50, `recompensa total paga uma vez: ${pagos} ⭐ (moedas=${s.moedas})`);
  ok(Album.estado(s).coletados === 7 && Album.estado(s).faltam.length === 0,
    `estado: 7/7 coletados, nada faltando`);
  // tipo repetido não conta de novo e nunca paga duas vezes
  const antes = s.moedas;
  const rep = Album.registrar(s, 'voar');
  ok(rep.novo === false && rep.recompensa === 0 && s.moedas === antes,
    `tipo repetido não paga de novo (moedas=${s.moedas})`);
  ok(Album.registrar(s, 'inexistente').novo === false, 'tipo inválido não entra no álbum');
  // cartão no menu: completa o álbum no save do jogo e mostra 7/7 e a recompensa
  if (teste) {
    SONHOS.forEach(t => teste.registrarAlbum(t.id));
    const a = teste.estadoAlbum();
    ok(a.completo === true && a.coletados === 7 && a.recompensaPaga === true,
      `álbum do jogo completo: ${a.coletados}/7, recompensa paga=${a.recompensaPaga}`);
    teste.mostrarAlbumMenu();
    ok(elementos['album-menu'].style.display === 'block',
      `cartão do álbum visível no menu (display=${elementos['album-menu'].style.display})`);
    ok(String(elementos['album-menu'].innerHTML).includes('ÁLBUM DE SONHOS'),
      'cartão mostra o título do álbum');
    ok(String(elementos['album-menu'].innerHTML).includes('+50 ⭐'),
      'cartão mostra a recompensa de +50 ⭐');
    ok(SONHOS.every(t => String(elementos['album-menu'].innerHTML).includes(t.nome)),
      'cartão mostra os 7 tipos de sonho');
    // entregar de verdade registra o tipo: zera o álbum, noite nova e
    // entrega o 1º pedido — o tipo entra no álbum e a mensagem avisa
    teste.zerarAlbum();
    teste.novaNoite(1);
    rodarFrames(5);
    const tipoPrimeiro = teste.estadoNoite().pedidos[0];
    const ent = teste.entregarPrimeira();
    ok(!!ent && ent.entregue === true, `entrega de verdade na Noite 1 (ganho=${ent && ent.ganho} ⭐)`);
    ok(teste.estadoAlbum().tipos.includes(tipoPrimeiro),
      `entrega registra o tipo no álbum (${tipoPrimeiro})`);
    ok(String(elementos['msg'].textContent).includes('Álbum'),
      `mensagem da entrega cita o álbum (${elementos['msg'].textContent})`);
  }
}

// ---------- Minimapa: bairro visto de cima no HUD ----------
// configuração: o bairro cabe inteiro no círculo (voo até x=±68, z=±46)
ok(!!MINIMAPA && MINIMAPA.tamanho === 132, `minimapa: tamanho ${MINIMAPA && MINIMAPA.tamanho} (esperado 132)`);
ok(!!MINIMAPA && MINIMAPA.metadeX >= 68 && MINIMAPA.metadeZ >= 46,
  `minimapa cobre o bairro inteiro (metadeX=${MINIMAPA && MINIMAPA.metadeX} >= 68, metadeZ=${MINIMAPA && MINIMAPA.metadeZ} >= 46)`);
// save padrão e migração: o minimapa nasce ligado
ok(Save.padrao().config.minimapa === true, 'save padrão: minimapa ligado');
localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, config: { musica: false } }));
const antigoMapa = Save.load();
ok(antigoMapa.config.minimapa === true && antigoMapa.moedas === 7 && antigoMapa.config.musica === false,
  `migração: save antigo sem minimapa ganha minimapa ligado sem perder nada (moedas=${antigoMapa.moedas}, musica=${antigoMapa.config.musica})`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  // 🔗 sem especial na noite, a entrega não pode criar cadeia (a cadeia
  // também é um pedido pendente no mapa, e a contagem abaixo espera 2)
  teste.limparEspecial();
  const mm = teste.estadoMinimapa();
  ok(mm.canvas === true, 'canvas do minimapa existe no HUD');
  ok(mm.config === true, 'minimapa ligado na configuração');
  ok(mm.display !== 'none', `minimapa visível durante a noite (display=${mm.display})`);
  ok(mm.desenhado === true, 'minimapa desenhado durante a noite');
  ok(mm.casas === 8, `minimapa mostra as 8 casas (casas=${mm.casas})`);
  ok(mm.pedidos === 3, `minimapa mostra os 3 pedidos pendentes da Noite 1 (pedidos=${mm.pedidos})`);
  // o jogador está dentro do círculo (centro 66,66, raio 66) e perto da Agência
  const distCentro = Math.hypot(mm.jogador.x - 66, mm.jogador.y - 66);
  ok(mm.jogador && distCentro <= 66, `seta do jogador dentro do círculo (x=${mm.jogador && mm.jogador.x}, y=${mm.jogador && mm.jogador.y}, dist=${distCentro.toFixed(1)} <= 66)`);
  // a seta acompanha o jogador: entregar o 1º pedido teleporta o
  // jogador para a janela de uma casa — a seta tem que mudar de lugar
  const antes = { x: mm.jogador.x, y: mm.jogador.y };
  teste.entregarPrimeira();
  rodarFrames(3);
  const mm2 = teste.estadoMinimapa();
  const mudou = Math.abs(mm2.jogador.x - antes.x) > 2 || Math.abs(mm2.jogador.y - antes.y) > 2;
  ok(mudou, `seta do jogador se move com o jogador (antes ${antes.x},${antes.y} → depois ${mm2.jogador.x},${mm2.jogador.y})`);
  ok(mm2.pedidos === 2, `entrega tira um pedido do mapa (pedidos=${mm2.pedidos}, esperado 2)`);
  // dourado e relâmpago ganham destaque no mapa (halo e pulso)
  teste.forcarDourado();
  teste.forcarRelampago();
  rodarFrames(3);
  const mm3 = teste.estadoMinimapa();
  ok(mm3.dourado === true, 'casa dourada marcada no minimapa');
  ok(mm3.relampago === true, 'casa relâmpago marcada no minimapa');
  // Comedores: sem lanterna não aparecem; com Lanterna Nv.3 (alcance
  // 80 = bairro todo), o pontinho vermelho aparece no mapa
  teste.novaNoite(2);
  teste.definirLanterna(1);
  rodarFrames(5);
  const mmSem = teste.estadoMinimapa();
  ok(mmSem.comedores === 0, `sem lanterna, nenhum Comedor no mapa (comedores=${mmSem.comedores})`);
  teste.definirLanterna(3);
  rodarFrames(5);
  const mmCom = teste.estadoMinimapa();
  ok(mmCom.comedores === 1, `com Lanterna Nv.3, o Comedor aparece no mapa (comedores=${mmCom.comedores})`);
  teste.definirLanterna(1); // volta ao nível padrão
  // estrela cadente ativa aparece como ponto dourado no mapa
  teste.forcarEstrela();
  rodarFrames(3);
  ok(teste.estadoMinimapa().estrela === true, 'estrela cadente ativa aparece no minimapa');
  // modo foto: o minimapa some junto com o resto do HUD
  teste.alternarFoto();
  rodarFrames(3);
  const mmFoto = teste.estadoMinimapa();
  ok(mmFoto.desenhado === false, 'modo foto: minimapa não é desenhado');
  teste.alternarFoto(); // sai do modo foto
  rodarFrames(3);
  ok(teste.estadoMinimapa().desenhado === true, 'sair do modo foto: minimapa volta a ser desenhado');
  // configuração: desligar esconde o canvas, ligar mostra de novo
  elementos['cfg-minimapa'].click();
  rodarFrames(3);
  const mmOff = teste.estadoMinimapa();
  ok(mmOff.config === false && mmOff.display === 'none' && mmOff.desenhado === false,
    `minimapa desligado some (config=${mmOff.config}, display=${mmOff.display}, desenhado=${mmOff.desenhado})`);
  ok(elementos['cfg-minimapa'].textContent === 'DESLIGADO', `botão de configuração mostra DESLIGADO (${elementos['cfg-minimapa'].textContent})`);
  elementos['cfg-minimapa'].click();
  rodarFrames(3);
  const mmOn = teste.estadoMinimapa();
  ok(mmOn.config === true && mmOn.display !== 'none' && mmOn.desenhado === true,
    `minimapa ligado volta (config=${mmOn.config}, display=${mmOn.display}, desenhado=${mmOn.desenhado})`);
}

// ---------- Fragmentos de Sonho + Ímã de Sonhos: colecionáveis no céu ----------
// dados: 8 fragmentos por noite, +1 ⭐ cada, coleta a 3u; o ímã da loja
// atrai a 7u (Nv.2) e 12u (Nv.3), por 45 e 90 ⭐
ok(!!FRAGMENTOS, 'config FRAGMENTOS existe em sonhos.js');
ok(!!FRAGMENTOS && FRAGMENTOS.quantidade === 8, `FRAGMENTOS: quantidade=${FRAGMENTOS && FRAGMENTOS.quantidade} (esperado 8)`);
ok(!!FRAGMENTOS && FRAGMENTOS.recompensa === 1, `FRAGMENTOS: recompensa=${FRAGMENTOS && FRAGMENTOS.recompensa} ⭐ (esperado 1)`);
ok(!!FRAGMENTOS && FRAGMENTOS.raioColeta === 3, `FRAGMENTOS: raio de coleta=${FRAGMENTOS && FRAGMENTOS.raioColeta} (esperado 3)`);
ok(!!FRAGMENTOS && FRAGMENTOS.respawn.join(',') === '6000,10000', `FRAGMENTOS: respawn=${FRAGMENTOS && FRAGMENTOS.respawn}ms (esperado 6000,10000)`);
ok(!!LOJA.ima, 'item Ímã de Sonhos existe na loja');
ok(!!LOJA.ima && LOJA.ima.max === 3 && LOJA.ima.custos.join(',') === '45,90',
  `Ímã de Sonhos: max=${LOJA.ima && LOJA.ima.max}, custos=${LOJA.ima && LOJA.ima.custos} (esperado 3, 45,90)`);
ok(!!LOJA.ima && LOJA.ima.valor(1) === 3 && LOJA.ima.valor(2) === 7 && LOJA.ima.valor(3) === 12,
  `raio do ímã por nível: ${LOJA.ima && [1, 2, 3].map(n => LOJA.ima.valor(n)).join(',')} (esperado 3,7,12)`);
// save padrão e saves antigos (sem o ímã e sem a estatística) ganham os valores padrão
ok(Save.padrao().niveis.ima === 1, `save padrão tem ímã Nv.1 (niveis.ima=${Save.padrao().niveis.ima})`);
ok(Save.padrao().estatisticas.fragmentos === 0, `save padrão: fragmentos zerados (fragmentos=${Save.padrao().estatisticas.fragmentos})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 33,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.niveis.ima === 1 && antigo.estatisticas.fragmentos === 0 && antigo.moedas === 33,
    `migração: save antigo ganha ímã Nv.1 e fragmentos zerados sem perder moedas (moedas=${antigo && antigo.moedas})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  // a noite começa com 8 fragmentos no céu, todos ao alcance do voo
  teste.novaNoite(1);
  rodarFrames(5);
  const f0 = teste.estadoFragmentos();
  ok(!!f0 && f0.ativos === 8, `noite começa com 8 fragmentos (ativos=${f0 && f0.ativos})`);
  ok(!!f0 && f0.coletados === 0 && f0.nivelIma === 1 && f0.raioIma === 3,
    `íman Nv.1: só coleta a 3u (nivelIma=${f0 && f0.nivelIma}, raioIma=${f0 && f0.raioIma})`);
  ok(!!f0 && f0.posicoes.every(p => Math.abs(p.x) <= 60 && Math.abs(p.z) <= 40 && p.y >= 4.5 && p.y <= 18.5),
    `fragmentos dentro dos limites do voo e ao alcance (y 5–18, com o balanço de ±0,5)`);
  // os fragmentos nascem longe das correntes e dos anéis — sem coleta
  // dupla sem querer ao cavalgar a corrente ou atravessar um anel
  const correntesFrag = teste.estadoCorrentes().posicoes;
  const aneisFrag = teste.estadoAneis().posicoes;
  ok(!!f0 && f0.posicoes.every(p => correntesFrag.every(c => Math.hypot(p.x - c.x, p.z - c.z) > 7)),
    `fragmentos longe das correntes (sem coleta na cavalgada)`);
  ok(!!f0 && f0.posicoes.every(p => aneisFrag.every(a => Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z) > 5)),
    `fragmentos longe dos anéis (sem coleta dupla)`);
  // os fragmentos nascem longe das janelas de entrega — sem coleta
  // grátis ao voar para entregar (a conta de moedas do desafio fechava
  // 1 ⭐ acima do esperado por causa de um fragmento na janela)
  ok(!!f0 && f0.posicoes.every(p => f0.janelas.every(j => Math.hypot(p.x - j.x, p.z - j.z) > 8)),
    `fragmentos longe das janelas (sem coleta grátis na entrega)`);
  // o minimapa mostra os 8 fragmentos como pontinhos ciano
  ok(teste.estadoMinimapa().fragmentos === 8, `minimapa mostra os 8 fragmentos (fragmentos=${teste.estadoMinimapa().fragmentos})`);
  // coleta: voar até o fragmento dá +1 ⭐, mostra o popup e ele some
  const moedasAntes = f0.moedas;
  ok(teste.voarAteFragmento(), 'voarAteFragmento leva o jogador até o fragmento');
  rodarFrames(2);
  const f1 = teste.estadoFragmentos();
  ok(!!f1 && f1.coletados === 1, `1 fragmento coletado na noite (coletados=${f1 && f1.coletados})`);
  ok(!!f1 && f1.moedas === moedasAntes + 1, `coleta vale +1 ⭐ (moedas ${moedasAntes} -> ${f1 && f1.moedas})`);
  ok(!!f1 && f1.ativos === 7, `um fragmento some ao ser coletado (ativos=${f1 && f1.ativos})`);
  ok(!!f1 && f1.proximoEm > 0, `novo fragmento agendado após a coleta (proximoEm=${f1 && f1.proximoEm}ms)`);
  ok(!!f1 && f1.totalEstatisticas >= 1, `estatística de fragmentos soma (total=${f1 && f1.totalEstatisticas})`);
  const pqF = teste.estadoPopup();
  ok(!!pqF && pqF.ultimo && pqF.ultimo.texto === '+1 ⭐', `popup do fragmento \"+1 ⭐\" (texto=${pqF && pqF.ultimo && pqF.ultimo.texto})`);
  ok(!!pqF && pqF.ultimo && pqF.ultimo.classe === 'fragmento', `popup do fragmento tem classe fragmento (classe=${pqF && pqF.ultimo && pqF.ultimo.classe})`);
  // o fragmento coletado renasce em outro lugar do céu (6–10s depois)
  rodarFrames(800);
  const fR = teste.estadoFragmentos();
  ok(!!fR && fR.ativos === 8, `fragmento renasce e o céu volta a ter 8 (ativos=${fR && fR.ativos})`);
  // o tom do sino sobe um semitom por coleta rápida seguida (e volta
  // ao tom base quando a sequência esfria — a coleta anterior foi há
  // mais de 800ms, então esta 2ª coleta recomeça no tom base)
  teste.forcarFragmento(0, 0, 0);
  rodarFrames(2);
  const f2 = teste.estadoFragmentos();
  ok(!!f2 && f2.coletados === 2, `2ª coleta após o intervalo (coletados=${f2 && f2.coletados})`);
  ok(!!f2 && Math.abs(f2.fatorSom - 1) < 0.001,
    `tom volta ao tom base após a sequência esfriar (fator=${f2 && f2.fatorSom})`);
  teste.forcarFragmento(0, 0, 0);
  rodarFrames(2);
  const f2b = teste.estadoFragmentos();
  ok(!!f2b && f2b.coletados === 3, `3ª coleta rápida (coletados=${f2b && f2b.coletados})`);
  ok(!!f2b && Math.abs(f2b.fatorSom - Math.pow(2, 1 / 12)) < 0.001,
    `som sobe 1 semitom na coleta rápida seguinte (fator=${f2b && f2b.fatorSom}, esperado ${Math.pow(2, 1 / 12).toFixed(4)})`);
  teste.forcarFragmento(0, 0, 0);
  rodarFrames(2);
  const f3 = teste.estadoFragmentos();
  ok(!!f3 && f3.coletados === 4, `4ª coleta rápida (coletados=${f3 && f3.coletados})`);
  ok(!!f3 && Math.abs(f3.fatorSom - Math.pow(2, 2 / 12)) < 0.001,
    `som sobe 2 semitons na 2ª coleta rápida seguida (fator=${f3 && f3.fatorSom}, esperado ${Math.pow(2, 2 / 12).toFixed(4)})`);
  // ímã Nv.1 não atrai: o fragmento a 8u fica onde está
  teste.definirIma(1);
  teste.forcarFragmento(8, 0, 0);
  rodarFrames(2);
  const dAntes1 = Math.hypot(teste.estadoFragmentos().primeiro.x - teste.estadoFragmentos().jogador.x,
    teste.estadoFragmentos().primeiro.y - teste.estadoFragmentos().jogador.y,
    teste.estadoFragmentos().primeiro.z - teste.estadoFragmentos().jogador.z);
  rodarFrames(10);
  const fN1 = teste.estadoFragmentos();
  const dDepois1 = Math.hypot(fN1.primeiro.x - fN1.jogador.x, fN1.primeiro.y - fN1.jogador.y, fN1.primeiro.z - fN1.jogador.z);
  ok(Math.abs(dDepois1 - dAntes1) < 1.5, `sem ímã, o fragmento não é atraído (dist ${dAntes1.toFixed(1)} -> ${dDepois1.toFixed(1)})`);
  // ímã Nv.3 atrai: o fragmento a 8u voa até o jogador e é coletado sozinho
  teste.definirIma(3);
  ok(teste.estadoFragmentos().raioIma === 12, `íma Nv.3 atrai a 12u (raioIma=${teste.estadoFragmentos().raioIma})`);
  teste.forcarFragmento(8, 0, 0);
  rodarFrames(2);
  const cAntes = teste.estadoFragmentos().coletados;
  const dAntes3 = Math.hypot(teste.estadoFragmentos().primeiro.x - teste.estadoFragmentos().jogador.x,
    teste.estadoFragmentos().primeiro.y - teste.estadoFragmentos().jogador.y,
    teste.estadoFragmentos().primeiro.z - teste.estadoFragmentos().jogador.z);
  rodarFrames(4); // poucos frames: o fragmento se aproxima, mas ainda não foi coletado
  const fN3 = teste.estadoFragmentos();
  const dDepois3 = Math.hypot(fN3.primeiro.x - fN3.jogador.x, fN3.primeiro.y - fN3.jogador.y, fN3.primeiro.z - fN3.jogador.z);
  ok(dDepois3 < dAntes3 - 1, `com ímã, o fragmento se aproxima sozinho (dist ${dAntes3.toFixed(1)} -> ${dDepois3.toFixed(1)})`);
  rodarFrames(60);
  const fN3b = teste.estadoFragmentos();
  ok(!!fN3b && fN3b.coletados >= cAntes + 1, `ímã coleta o fragmento sem voar até ele (coletados ${cAntes} -> ${fN3b && fN3b.coletados})`);
  // o fragmento congela com o jogo pausado (o ímã também para)
  teste.forcarFragmento(8, 0, 0);
  rodarFrames(2);
  const pPausa = teste.estadoFragmentos().primeiro;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const fP = teste.estadoFragmentos();
  ok(!!fP && fP.primeiro && fP.primeiro.x === pPausa.x && fP.primeiro.y === pPausa.y && fP.primeiro.z === pPausa.z,
    `fragmento congelado na pausa (pos ${pPausa.x.toFixed(1)},${pPausa.y.toFixed(1)},${pPausa.z.toFixed(1)} -> ${fP.primeiro.x.toFixed(1)},${fP.primeiro.y.toFixed(1)},${fP.primeiro.z.toFixed(1)})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.estadoFragmentos().ativos >= 1, 'fragmento continua após retomar');
  // loja: o card do Ímã de Sonhos aparece com o preço do Nv.2
  const fakeSaveIma = { moedas: 200,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2,
    asas: { compradas: ['padrao'], equipada: 'padrao' },
    rastros: { comprados: ['padrao'], equipado: 'padrao' } };
  // a lista é recriada a cada abrir: os cards são todos os filhos
  Loja.abrir(fakeSaveIma, () => {});
  const cardsIma = elementos['loja-itens'].children.slice();
  ok(cardsIma.some(c => String(c.innerHTML).includes('Ímã de Sonhos')),
    'card do Ímã de Sonhos aparece na loja');
  ok(cardsIma.some(c => String(c.innerHTML).includes('COMPRAR · 45 ⭐')),
    'Ímã Nv.2 à venda por 45 ⭐');
  Loja.fechar();
  // ---------- 🛒 Próxima compra na loja ----------
  // (Missão 02, Fase E — progressão, categoria E: a loja mostra preços
  // e saldo, mas não diz qual é o próximo objetivo — o jogador junta ⭐
  // sem saber para quê. O banner nomeia a compra mais barata que falta
  // e o que falta para ela; o card dela ganha a borda dourada e a tag
  // ⭐ PRÓXIMA. Pesquisa: punchev.com — "show progress before you ask
  // players to pay", "show locked rewards instead of hiding them — the
  // lock becomes a goal".)
  ok(typeof Loja.proximaCompra === 'function', 'Loja.proximaCompra exposta para o teste');
  // (sensibilidade: sem a função, o pc() devolve null e os checks de
  // comportamento falham um a um — sem derrubar o resto do teste)
  const pc = () => (typeof Loja.proximaCompra === 'function' ? Loja.proximaCompra() : null);
  // (o banner só existe no stub quando o render o toca — sem a função,
  // o getElementById cria o elemento vazio e os checks falham sem quebrar)
  const bannerProxima = () => document.getElementById('loja-proxima');
  {
    // save novo: tudo Nv.1, só os padrões comprados, 0 ⭐ — a mais barata
    // que falta é a Asa Veloz Nv.2 (25 ⭐; mochila 30, lanterna 35, Pó 40)
    const fakeSaveP = { moedas: 0,
      niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2,
      asas: { compradas: ['padrao'], equipada: 'padrao' },
      rastros: { comprados: ['padrao'], equipado: 'padrao' } };
    Loja.abrir(fakeSaveP, () => {});
    const pc0 = pc();
    ok(!!pc0 && pc0.tipo === 'upgrade' && pc0.chave === 'asa' && pc0.nome === 'Asa Veloz Nv.2'
      && pc0.preco === 25 && pc0.falta === 25 && pc0.pode === false,
      `próxima compra no save novo: ${pc0 && pc0.nome} ${pc0 && pc0.preco} ⭐ (falta ${pc0 && pc0.falta})`);
    ok(String(bannerProxima().textContent).includes('Asa Veloz')
      && String(bannerProxima().textContent).includes('faltam 25 ⭐'),
      `banner da próxima compra: ${bannerProxima().textContent}`);
    const cardsP = elementos['loja-itens'].children.slice();
    const marcadas = cardsP.filter(c => String(c.className).includes('proxima'));
    ok(marcadas.length === 1, `só 1 card marcado como próxima (${marcadas.length})`);
    ok(marcadas.length === 1 && String(marcadas[0].innerHTML).includes('Asa Veloz')
      && String(marcadas[0].innerHTML).includes('⭐ PRÓXIMA'),
      'o card marcado é o da Asa Veloz, com a tag ⭐ PRÓXIMA');
    ok(elementos['loja-asas'].children.every(c => !String(c.className).includes('proxima'))
      && elementos['loja-rastros'].children.every(c => !String(c.className).includes('proxima')),
      'nenhum card de asa ou rastro marcado quando a próxima é melhoria');
    // com 25 ⭐ a compra cabe no bolso: o banner vira "pode comprar agora"
    fakeSaveP.moedas = 25;
    Loja.abrir(fakeSaveP, () => {});
    const pc1 = pc();
    ok(!!pc1 && pc1.pode === true && pc1.falta === 0,
      `com 25 ⭐ a próxima cabe no bolso (pode=${pc1 && pc1.pode}, falta=${pc1 && pc1.falta})`);
    ok(String(bannerProxima().textContent).includes('pode comprar agora'),
      `banner com a compra ao alcance: ${bannerProxima().textContent}`);
    ok(String(bannerProxima().className).includes('pode'), 'banner dourado quando pode comprar');
    // Asa Nv.2 comprada (25 ⭐, sobram 0): a próxima passa a ser a Mochila Nv.2 (30 ⭐)
    fakeSaveP.moedas = 0; fakeSaveP.niveis.asa = 2;
    Loja.abrir(fakeSaveP, () => {});
    const pc2 = pc();
    ok(!!pc2 && pc2.chave === 'mochila' && pc2.preco === 30 && pc2.falta === 30,
      `depois da Asa Nv.2, a próxima é a Mochila Nv.2 (30 ⭐, falta ${pc2 && pc2.falta})`);
    // empate de preço (Pó e Bolha, 40 ⭐ no Nv.2): vale a ordem da loja — o Pó vem antes
    const fakeSaveE = { moedas: 0,
      niveis: { mochila: 3, asa: 3, po: 1, lanterna: 3, bolha: 1, ima: 3 }, noite: 2,
      asas: { compradas: ['padrao', 'dourada', 'fogo', 'arcoiris', 'lua'], equipada: 'padrao' },
      rastros: { comprados: ['padrao', 'dourado', 'ciano', 'arcoiris', 'fogofatuo'], equipado: 'padrao' } };
    Loja.abrir(fakeSaveE, () => {});
    const pc3 = pc();
    ok(!!pc3 && pc3.chave === 'po' && pc3.preco === 40,
      `empate Pó/Bolha (40 ⭐): vale o Pó, primeiro na ordem da loja (${pc3 && pc3.nome})`);
    // asa como próxima: melhorias no máximo, rastros completos, só falta a Dourada (60 ⭐)
    const fakeSaveA = { moedas: 10,
      niveis: { mochila: 3, asa: 3, po: 3, lanterna: 3, bolha: 3, ima: 3 }, noite: 2,
      asas: { compradas: ['padrao'], equipada: 'padrao' },
      rastros: { comprados: ['padrao', 'dourado', 'ciano', 'arcoiris', 'fogofatuo'], equipado: 'padrao' } };
    Loja.abrir(fakeSaveA, () => {});
    const pc4 = pc();
    ok(!!pc4 && pc4.tipo === 'asa' && pc4.id === 'dourada' && pc4.preco === 60 && pc4.falta === 50,
      `próxima pode ser uma asa: ${pc4 && pc4.nome} 60 ⭐ (falta ${pc4 && pc4.falta})`);
    const cardsA = elementos['loja-asas'].children.slice();
    const marcadasA = cardsA.filter(c => String(c.className).includes('proxima'));
    ok(marcadasA.length === 1 && String(marcadasA[0].innerHTML).includes('Asas Douradas'),
      'o card da asa Dourada é o marcado');
    // tudo comprado: sem próxima, banner de conclusão
    const fakeSaveT = { moedas: 999,
      niveis: { mochila: 3, asa: 3, po: 3, lanterna: 3, bolha: 3, ima: 3 }, noite: 2,
      asas: { compradas: ['padrao', 'dourada', 'fogo', 'arcoiris', 'lua'], equipada: 'lua' },
      rastros: { comprados: ['padrao', 'dourado', 'ciano', 'arcoiris', 'fogofatuo'], equipado: 'fogofatuo' } };
    Loja.abrir(fakeSaveT, () => {});
    ok(pc() === null, 'tudo comprado: sem próxima compra');
    ok(String(bannerProxima().textContent).includes('Tudo comprado'),
      `banner de tudo comprado: ${bannerProxima().textContent}`);
    ok(elementos['loja-itens'].children.every(c => !String(c.className).includes('proxima'))
      && elementos['loja-asas'].children.every(c => !String(c.className).includes('proxima'))
      && elementos['loja-rastros'].children.every(c => !String(c.className).includes('proxima')),
      'nenhum card marcado quando tudo está comprado');
    Loja.fechar();
  }
  // estrutura: o banner existe na tela da loja
  ok(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8').includes('id="loja-proxima"'),
    'index.html tem o banner #loja-proxima na loja');
  // compra do ímã: 45 ⭐ pelo Nv.2, 90 ⭐ pelo Nv.3; sem ⭐ falha
  teste.darMoedas(-teste.moedas());
  teste.definirIma(1);
  ok(teste.comprarIma() === false, 'comprar ímã sem ⭐ falha');
  teste.darMoedas(200);
  ok(teste.comprarIma() === true, 'comprar o ímã Nv.2 com ⭐ funciona');
  const i1 = teste.estadoFragmentos();
  ok(!!i1 && i1.nivelIma === 2 && i1.raioIma === 7 && i1.moedas === 155,
    `ímã Nv.2 custou 45 ⭐ e atrai a 7u (nivel=${i1 && i1.nivelIma}, raio=${i1 && i1.raioIma}, moedas=${i1 && i1.moedas})`);
  ok(teste.comprarIma() === true, 'comprar o ímã Nv.3 funciona');
  const i2 = teste.estadoFragmentos();
  ok(!!i2 && i2.nivelIma === 3 && i2.raioIma === 12 && i2.moedas === 65,
    `ímã Nv.3 custou 90 ⭐ e atrai a 12u (nivel=${i2 && i2.nivelIma}, raio=${i2 && i2.raioIma}, moedas=${i2 && i2.moedas})`);
  ok(teste.comprarIma() === false, 'comprar ímã no nível máximo falha');
  teste.definirIma(1); // volta ao nível padrão
  // resumo do fim de noite conta os fragmentos; a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.voarAteFragmento();
  rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('✨ 1 fragmento'),
    `resumo conta o fragmento da noite (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(teste.estadoFragmentos().ativos === 0, `fragmentos somem no fim da noite (ativos=${teste.estadoFragmentos().ativos})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const fNovo = teste.estadoFragmentos();
  ok(!!fNovo && fNovo.ativos === 8 && fNovo.coletados === 0,
    `noite nova: 8 fragmentos e contador zerado (ativos=${fNovo && fNovo.ativos}, coletados=${fNovo && fNovo.coletados})`);
  // Noite Infinita: o fragmento também soma nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntes = teste.estadoInfinito().pontos;
  teste.voarAteFragmento();
  rodarFrames(2);
  const iF = teste.estadoInfinito();
  ok(!!iF && iF.pontos === pAntes + 1, `fragmento na Infinita soma +1 nos pontos (pontos ${pAntes} -> ${iF && iF.pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoFragmentos().ativos === 0, 'fragmentos somem no fim da corrida infinita');
  teste.novaNoite(1);
  rodarFrames(3);
  // estatísticas: a tela do menu mostra os fragmentos coletados
  const totalFrag = teste.estadoFragmentos().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-fragmentos'].textContent) === String(totalFrag),
    `estat-fragmentos: ${elementos['estat-fragmentos'].textContent} (esperado ${totalFrag})`);
  elementos['btn-estatisticas-voltar'].click();
}

// ---------- Correntes de Sonho: ar dourado que levanta e recarrega o turbo ----------
// dados: 3 correntes por noite, +2 ⭐ na primeira vez em cada uma, raio 5u,
// coluna y 2–20, empurrão de 26 u/s² e recarga do turbo em 1,2s (fora: 4s)
ok(!!CORRENTES, 'config CORRENTES existe em sonhos.js');
ok(!!CORRENTES && CORRENTES.quantidade === 3, `CORRENTES: quantidade=${CORRENTES && CORRENTES.quantidade} (esperado 3)`);
ok(!!CORRENTES && CORRENTES.recompensa === 2, `CORRENTES: recompensa=${CORRENTES && CORRENTES.recompensa} ⭐ (esperado 2)`);
ok(!!CORRENTES && CORRENTES.raio === 5, `CORRENTES: raio=${CORRENTES && CORRENTES.raio} (esperado 5)`);
ok(!!CORRENTES && CORRENTES.altura.join(',') === '2,20', `CORRENTES: altura=${CORRENTES && CORRENTES.altura} (esperado 2,20)`);
ok(!!CORRENTES && CORRENTES.elevacao === 26, `CORRENTES: elevação=${CORRENTES && CORRENTES.elevacao} u/s² (esperado 26)`);
ok(!!CORRENTES && CORRENTES.recargaTurbo === 1.2, `CORRENTES: recarga do turbo=${CORRENTES && CORRENTES.recargaTurbo}s (esperado 1,2)`);
ok(!!CORRENTES && CORRENTES.dwell === 600, `CORRENTES: dwell=${CORRENTES && CORRENTES.dwell}ms para pagar (esperado 600)`);
ok(!!CORRENTES && CORRENTES.deriva && CORRENTES.deriva.raioMax === 4 && CORRENTES.deriva.periodo === 50,
  `CORRENTES.deriva: raioMax=${CORRENTES && CORRENTES.deriva && CORRENTES.deriva.raioMax}u, período=${CORRENTES && CORRENTES.deriva && CORRENTES.deriva.periodo}s (esperado 4/50)`);
ok(Save.padrao().estatisticas.correntes === 0, `save padrão: correntes zeradas (correntes=${Save.padrao().estatisticas.correntes})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 41,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.estatisticas.correntes === 0 && antigo.moedas === 41,
    `migração: save antigo ganha correntes zeradas sem perder moedas (moedas=${antigo && antigo.moedas})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  // a noite começa com 3 correntes no céu, espalhadas e ao alcance do voo
  teste.novaNoite(1);
  rodarFrames(5);
  const c0 = teste.estadoCorrentes();
  ok(!!c0 && c0.ativas === 3, `noite começa com 3 correntes (ativas=${c0 && c0.ativas})`);
  ok(!!c0 && c0.aproveitadas === 0, `nenhuma corrente aproveitada no início (aproveitadas=${c0 && c0.aproveitadas})`);
  // as âncoras nascem dentro dos limites do céu (x ±55, z ±38) e a
  // coluna vaga até 4u ao redor dela — a posição viva fica dentro de
  // ±59/±42, ainda dentro do voo (±68/±46), nunca fora do bairro.
  ok(!!c0 && c0.posicoes.every(p => Math.abs(p.centroX) <= 55 && Math.abs(p.centroZ) <= 38),
    `correntes: âncoras dentro dos limites do céu (x ±55, z ±38)`);
  ok(!!c0 && c0.posicoes.every(p => Math.abs(p.x) <= 55 + CORRENTES.deriva.raioMax && Math.abs(p.z) <= 38 + CORRENTES.deriva.raioMax),
    `correntes: a coluna vaga sem sair do céu (x ±59, z ±42)`);
  ok(!!c0 && c0.posicoes.every((p, i) => c0.posicoes.every((q, j) => i >= j || Math.hypot(p.x - q.x, p.z - q.z) > 10)),
    `correntes espalhadas umas das outras (sem duas coladas)`);
  // as correntes nascem longe dos fragmentos — cavalgar a corrente não
  // coleta um fragmento sem querer (a recompensa exata é +2 ⭐)
  const fragCorr = teste.estadoFragmentos().posicoes;
  ok(!!c0 && c0.posicoes.every(p => fragCorr.every(f => Math.hypot(p.x - f.x, p.z - f.z) > 7)),
    `correntes longe dos fragmentos (sem coleta na cavalgada)`);
  // o minimapa mostra as 3 correntes como pontinhos dourados e o HUD
  // NÃO mostra o chip em 0/3 — o contador só aparece depois da
  // primeira cavalgada (HUD enxugado, Missão 02 Fase B: o "🌬️ 0/3"
  // permanente era ruído no começo da noite)
  ok(teste.estadoMinimapa().correntes === 3, `minimapa mostra as 3 correntes (correntes=${teste.estadoMinimapa().correntes})`);
  ok(!!c0 && c0.hud === 'none',
    `chip da corrente escondido com 0 aproveitadas (hud=${c0 && c0.hud})`);
  // 🌬️ Correntes à deriva (2026-12-07): cada corrente vaga devagar ao
  // redor da âncora (órbita de até 4u, uma volta em ~50s) — o céu muda
  // de noite para noite e cavalgar vira pilotagem ativa, não ponto
  // parado. A órbita é validada no nascimento (céu livre) e o ângulo
  // integra dt, então a pausa congela e a noite nova não dá salto.
  const cD0 = teste.estadoCorrentes();
  ok(!!cD0 && cD0.posicoes.every(p => p.derivaRaio >= 0 && p.derivaRaio <= CORRENTES.deriva.raioMax),
    `deriva: raio da órbita entre 0 e ${CORRENTES.deriva.raioMax}u (raios=${cD0 && cD0.posicoes.map(p => p.derivaRaio).join(',')})`);
  ok(!!cD0 && cD0.posicoes.every(p => p.derivaPeriodo >= 45 && p.derivaPeriodo <= 55),
    `deriva: período de uma volta entre 45 e 55s (períodos=${cD0 && cD0.posicoes.map(p => p.derivaPeriodo && p.derivaPeriodo.toFixed(1)).join(',')})`);
  ok(!!cD0 && cD0.posicoes.every(p => Math.abs(p.centroX) <= 55 && Math.abs(p.centroZ) <= 38),
    `deriva: âncoras dentro dos limites do céu (x ±55, z ±38)`);
  // a fórmula da órbita: com raio 4 e ângulo 0, a corrente está a 4u
  // da âncora no eixo X; com ângulo π/2, a 4u no eixo Z — 1 frame
  // basta para a posição refletir o ângulo, porque ele integra dt
  // (o avanço de 1 frame é ~0,004 rad, ~0,02u — dentro da tolerância).
  ok(teste.forcarDeriva(0, 4, 0), 'deriva: forcarDeriva fixa raio 4 e ângulo 0 na 1ª corrente');
  rodarFrames(1);
  const cD1 = teste.estadoCorrentes().posicoes[0];
  ok(!!cD1 && Math.abs(cD1.x - (cD1.centroX + 4)) < 0.05 && Math.abs(cD1.z - cD1.centroZ) < 0.05,
    `deriva: ângulo 0 põe a corrente a +4u em X da âncora (x=${cD1 && cD1.x.toFixed(2)}, centroX=${cD1 && cD1.centroX.toFixed(2)})`);
  ok(teste.forcarDeriva(0, 4, Math.PI / 2), 'deriva: forcarDeriva fixa ângulo π/2 na 1ª corrente');
  rodarFrames(1);
  const cD2 = teste.estadoCorrentes().posicoes[0];
  ok(!!cD2 && Math.abs(cD2.z - (cD2.centroZ + 4)) < 0.05 && Math.abs(cD2.x - cD2.centroX) < 0.05,
    `deriva: ângulo π/2 põe a corrente a +4u em Z da âncora (z=${cD2 && cD2.z.toFixed(2)}, centroZ=${cD2 && cD2.centroZ.toFixed(2)})`);
  // a deriva natural move a corrente com o tempo: em 120 frames
  // (~3,8s) ela anda mais de 0,5u ao longo da órbita, sem sair dela
  // (a distância à âncora nunca passa do raio).
  const cD3a = teste.estadoCorrentes().posicoes[0];
  rodarFrames(120);
  const cD3b = teste.estadoCorrentes().posicoes[0];
  ok(!!cD3a && !!cD3b && Math.hypot(cD3b.x - cD3a.x, cD3b.z - cD3a.z) > 0.5,
    `deriva: a corrente se move sozinha com o tempo (deslocamento ${cD3a && cD3b ? Math.hypot(cD3b.x - cD3a.x, cD3b.z - cD3a.z).toFixed(2) : '?'}u em 120 frames)`);
  ok(!!cD3b && Math.hypot(cD3b.x - cD3b.centroX, cD3b.z - cD3b.centroZ) <= cD3b.derivaRaio + 0.01,
    `deriva: a corrente nunca sai da órbita (distância à âncora ${cD3b ? Math.hypot(cD3b.x - cD3b.centroX, cD3b.z - cD3b.centroZ).toFixed(2) : '?'}u, raio ${cD3b && cD3b.derivaRaio})`);
  // o minimapa acompanha: o pontinho dourado é a posição viva da
  // corrente, não a âncora.
  const mD = teste.desenharMinimapa();
  ok(!!mD && mD.correntesPos && mD.correntesPos.length === 3
    && Math.abs(mD.correntesPos[0].x - cD3b.x) < 0.11 && Math.abs(mD.correntesPos[0].z - cD3b.z) < 0.11,
    `deriva: o minimapa mostra a corrente onde ela está (mapa=${mD && mD.correntesPos && JSON.stringify(mD.correntesPos[0])}, real=${cD3b && cD3b.x.toFixed(1)},${cD3b && cD3b.z.toFixed(1)})`);
  // a deriva congela na pausa e volta ao retomar (o ângulo integra o
  // dt do jogo, e atualizarCorrentes nem roda com o jogo pausado).
  const cDP = teste.estadoCorrentes().posicoes[0];
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const cDP2 = teste.estadoCorrentes().posicoes[0];
  ok(!!cDP && !!cDP2 && cDP2.x === cDP.x && cDP2.z === cDP.z,
    `deriva: a corrente não vaga na pausa (x ${cDP && cDP.x.toFixed(2)} -> ${cDP2 && cDP2.x.toFixed(2)})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(60);
  const cDP3 = teste.estadoCorrentes().posicoes[0];
  ok(!!cDP3 && Math.hypot(cDP3.x - cDP2.x, cDP3.z - cDP2.z) > 0.2,
    `deriva: a corrente volta a vagar ao retomar (deslocamento ${cDP2 && cDP3 ? Math.hypot(cDP3.x - cDP2.x, cDP3.z - cDP2.z).toFixed(2) : '?'}u em 60 frames)`);
  // noite nova: as correntes voltam com órbitas sorteadas de novo e
  // os contadores zerados, para o resto da seção medir do zero.
  teste.novaNoite(1);
  rodarFrames(3);
  // entrar na corrente: depois de cavalgar 0,6s dentro dela, +2 ⭐,
  // popup dourado e o chip vira 1/3 (só 2 frames não pagam — um
  // teletransporte que caia na coluna não é uma cavalgada)
  const moedasAntes = c0.moedas;
  ok(teste.voarAteCorrente(), 'voarAteCorrente leva o jogador para dentro da corrente');
  rodarFrames(2);
  const cPre = teste.estadoCorrentes();
  ok(!!cPre && cPre.aproveitadas === 0, `2 frames dentro não pagam ainda (aproveitadas=${cPre && cPre.aproveitadas})`);
  rodarFrames(40);
  const c1 = teste.estadoCorrentes();
  ok(!!c1 && c1.dentro, 'jogador dentro da corrente após voar até ela');
  ok(!!c1 && c1.aproveitadas === 1, `1 corrente aproveitada na noite (aproveitadas=${c1 && c1.aproveitadas})`);
  ok(!!c1 && c1.moedas === moedasAntes + 2, `corrente vale +2 ⭐ (moedas ${moedasAntes} -> ${c1 && c1.moedas})`);
  ok(!!c1 && c1.totalEstatisticas >= 1, `estatística de correntes soma (total=${c1 && c1.totalEstatisticas})`);
  const pqC = teste.estadoPopup();
  ok(!!pqC && pqC.ultimo && pqC.ultimo.texto === '+2 ⭐', `popup da corrente \"+2 ⭐\" (texto=${pqC && pqC.ultimo && pqC.ultimo.texto})`);
  ok(!!pqC && pqC.ultimo && pqC.ultimo.classe === 'corrente', `popup da corrente tem classe corrente (classe=${pqC && pqC.ultimo && pqC.ultimo.classe})`);
  ok(!!c1 && c1.hud === 'inline' && c1.hudTexto === '🌬️ 1/3', `chip do HUD aparece com 1/3 (hud=${c1 && c1.hud}, texto=${c1 && c1.hudTexto})`);
  // a corrente empurra o jogador para cima sem tocar em nada, e ficar
  // dentro da mesma corrente não paga de novo
  ok(teste.forcarCorrente(), 'forcarCorrente cria uma corrente nova no jogador');
  const yAntes = teste.estadoCorrentes().jogador.y;
  rodarFrames(30);
  const cL = teste.estadoCorrentes();
  ok(!!cL && cL.jogador.y > yAntes + 1, `corrente empurra para cima (y ${yAntes.toFixed(1)} -> ${cL && cL.jogador.y.toFixed(1)})`);
  ok(!!cL && cL.jogador.y <= 20, `a subida para no teto do voo (y=${cL && cL.jogador.y.toFixed(1)}, teto 20)`);
  ok(!!cL && cL.aproveitadas === 2, `a corrente nova pagou uma vez (aproveitadas=${cL && cL.aproveitadas})`);
  rodarFrames(30);
  const cL2 = teste.estadoCorrentes();
  ok(!!cL2 && cL2.aproveitadas === 2, `ficar na mesma corrente não paga de novo (aproveitadas=${cL2 && cL2.aproveitadas})`);
  // o turbo recarrega bem mais rápido dentro da corrente (1,2s) que fora (4s):
  // com o mesmo número de frames, o ganho dentro é mais de 2x o ganho fora
  teste.definirStamina(0.2);
  rodarFrames(20);
  const cS = teste.estadoCorrentes();
  const ganhoDentro = cS.stamina - 0.2;
  ok(!!cS && ganhoDentro > 0.2, `turbo recarrega dentro da corrente (ganho=${ganhoDentro.toFixed(2)} em 20 frames)`);
  teste.limparCorrentes();
  teste.definirStamina(0.2);
  rodarFrames(20);
  const cS2 = teste.estadoCorrentes();
  const ganhoFora = cS2.stamina - 0.2;
  ok(!!cS2 && ganhoDentro > ganhoFora * 2,
    `dentro da corrente o turbo recarrega mais de 2x mais rápido (ganho dentro ${ganhoDentro.toFixed(2)} vs fora ${ganhoFora.toFixed(2)})`);
  // a corrente congela com o jogo pausado (o jogador não sobe e a
  // recompensa não é paga enquanto parado) e volta ao retomar
  ok(teste.forcarCorrente(), 'forcarCorrente cria a corrente do teste de pausa');
  const yPausa = teste.estadoCorrentes().jogador.y;
  const apPausa = teste.estadoCorrentes().aproveitadas;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const cP = teste.estadoCorrentes();
  ok(!!cP && cP.jogador.y === yPausa, `jogador congelado na pausa (y ${yPausa} -> ${cP && cP.jogador.y})`);
  ok(!!cP && cP.aproveitadas === apPausa, `recompensa congelada na pausa (aproveitadas=${cP && cP.aproveitadas})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(40);
  const cP2 = teste.estadoCorrentes();
  ok(!!cP2 && cP2.jogador.y > yPausa, `corrente volta a empurrar após retomar (y ${yPausa} -> ${cP2 && cP2.jogador.y.toFixed(1)})`);
  ok(!!cP2 && cP2.aproveitadas === apPausa + 1, `recompensa paga após retomar (aproveitadas ${apPausa} -> ${cP2 && cP2.aproveitadas})`);
  // resumo do fim de noite conta as correntes; a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.voarAteCorrente();
  rodarFrames(40);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🌬️') && String(elementos['fim-detalhe'].textContent).includes('corrente'),
    `resumo conta as correntes da noite (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(teste.estadoCorrentes().ativas === 0, `correntes somem no fim da noite (ativas=${teste.estadoCorrentes().ativas})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const cNovo = teste.estadoCorrentes();
  ok(!!cNovo && cNovo.ativas === 3 && cNovo.aproveitadas === 0,
    `noite nova: 3 correntes e contador zerado (ativas=${cNovo && cNovo.ativas}, aproveitadas=${cNovo && cNovo.aproveitadas})`);
  // Noite Infinita: a corrente também soma +2 nos pontos da corrida.
  // Um Comedor pode roubar o jogador no meio da cavalgada e o empurrão
  // do roubo (6u) tira ele da coluna — o teste volta para dentro a cada
  // trecho (a tolerância da corrente preserva o progresso) e mede o
  // salto de +2 no trecho em que a cavalgada paga, para nenhum outro
  // ganho no caminho poluir a conta (flake ~1/30, 2026-12-07: o roubo
  // no frame ~14 zerava o relógio e o jogador parado nunca voltava).
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntes = teste.estadoInfinito().pontos;
  teste.voarAteCorrente();
  let saltoCorrente = null;
  for (let t = 0; t < 40 && saltoCorrente === null; t++) {
    const p0 = teste.estadoInfinito().pontos;
    const a0 = teste.estadoCorrentes().aproveitadas;
    rodarFrames(5);
    if (teste.estadoCorrentes().aproveitadas > a0) saltoCorrente = teste.estadoInfinito().pontos - p0;
    else if (!teste.estadoCorrentes().dentro) teste.voarAteCorrente();
  }
  ok(saltoCorrente === 2, `corrente na Infinita soma +2 nos pontos (salto ${saltoCorrente}, pontos ${pAntes} -> ${teste.estadoInfinito().pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoCorrentes().ativas === 0, 'correntes somem no fim da corrida infinita');
  teste.novaNoite(1);
  rodarFrames(3);
  // estatísticas: a tela do menu mostra as correntes aproveitadas
  const totalCorr = teste.estadoCorrentes().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-correntes'].textContent) === String(totalCorr),
    `estat-correntes: ${elementos['estat-correntes'].textContent} (esperado ${totalCorr})`);
  elementos['btn-estatisticas-voltar'].click();
  // Tolerância da cavalgada ("coyote time" da corrente, 2026-12-07):
  // sair da coluna por pouco tempo não zera o progresso — voltar em
  // até 1,5s mantém o que já foi cavalgado; passar disso, recomeça do
  // zero. O relógio do teste vale 32ms por frame (16ms por chamada de
  // performance.now, 2 chamadas por frame), então 10 frames = 320ms
  // dentro e 20 frames fora = 640ms (< 1500ms de tolerância), 60
  // frames fora = 1920ms (> 1500ms).
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.forcarCorrente(), 'tolerância: forcarCorrente cria a corrente do teste');
  rodarFrames(10); // 320ms dentro (< 600ms de dwell): ainda não pagou
  const apTol0 = teste.estadoCorrentes().aproveitadas;
  ok(!!teste.estadoCorrentes().dentro, 'tolerância: jogador dentro da coluna antes da saída');
  ok(teste.estadoCorrentes().aproveitadas === apTol0, `tolerância: nada pago antes do dwell (aproveitadas=${apTol0})`);
  const cTol = teste.estadoCorrentes().primeira;
  teste.moverJogador(cTol.x + 20, 10, cTol.z); // sai da coluna
  rodarFrames(20); // 640ms fora (< tolerância): o progresso sobrevive
  ok(!teste.estadoCorrentes().dentro, 'tolerância: jogador fora da coluna durante a ausência');
  ok(teste.estadoCorrentes().aproveitadas === apTol0, 'tolerância: nada pago enquanto fora da coluna');
  teste.moverJogador(cTol.x, 10, cTol.z); // volta para dentro
  rodarFrames(10); // +320ms dentro = 640ms acumulados >= 600ms: paga
  ok(teste.estadoCorrentes().aproveitadas === apTol0 + 1, `tolerância: voltou dentro de 1,5s e pagou sem recomeçar (aproveitadas=${teste.estadoCorrentes().aproveitadas}, esperado ${apTol0 + 1})`);
  // segunda corrente: sair por mais que a tolerância zera o progresso
  ok(teste.forcarCorrente(), 'tolerância: forcarCorrente cria a 2ª corrente do teste');
  rodarFrames(10); // 320ms dentro
  const apTol1 = teste.estadoCorrentes().aproveitadas;
  const cTol2 = teste.estadoCorrentes().primeira;
  teste.moverJogador(cTol2.x + 20, 10, cTol2.z);
  rodarFrames(60); // 1920ms fora (> tolerância): o progresso zera
  teste.moverJogador(cTol2.x, 10, cTol2.z);
  rodarFrames(10); // só 320ms dentro depois do zero: não basta
  ok(teste.estadoCorrentes().aproveitadas === apTol1, `tolerância: fora além de 1,5s, 10 frames não pagam (aproveitadas=${teste.estadoCorrentes().aproveitadas})`);
  rodarFrames(10); // +320ms = 640ms acumulados depois do zero: paga
  ok(teste.estadoCorrentes().aproveitadas === apTol1 + 1, `tolerância: depois do zero, 20 frames dentro pagam de novo (aproveitadas=${teste.estadoCorrentes().aproveitadas}, esperado ${apTol1 + 1})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🛫 Voo Rasante: voar baixo e rápido paga ⭐ ----------
// ideia da pesquisa de acrobacia e voo baixo (Altitude0: "Acrobatic
// points: the game will reward players that can fly daringly: low
// flying, knife edge, rolls, loops, dives"; Wing Breakers: medalha por
// "Fly under 15 meters for 25 seconds"; Sky Drop: abrir o paraquedas
// mais baixo paga cada vez mais — quanto mais perto do chão, maior o
// prêmio; Peregrine: Apex Stoop: mergulhos com a velocidade valendo
// até 2,5x, com o aviso claro do que pagou). A lição comum: o risco
// tem que se ler (baixo + rápido, com chip mostrando o tempo) e o
// prêmio tem que ter teto — sem teto, a rua aberta vira fazenda. O
// relógio do teste vale 32ms por frame, então 2s de dwell são ~63
// frames; os cenários esperam por fase (poll) em vez de contar frames.
// O Comedor da noite é estacionado longe da rua em cada cenário, para
// um roubo natural no meio do voo não poluir a medição (o roubo é
// testado à parte, com simularRoubo).
ok(!!RASANTE, 'config RASANTE existe em sonhos.js');
ok(!!RASANTE && RASANTE.alturaMax === 3.5 && RASANTE.alturaSai === 4.0,
  `RASANTE: alturaMax=${RASANTE && RASANTE.alturaMax}u, alturaSai=${RASANTE && RASANTE.alturaSai}u (esperado 3,5/4,0 — histerese)`);
ok(!!RASANTE && RASANTE.velMin === 12 && RASANTE.velSai === 10.5,
  `RASANTE: velMin=${RASANTE && RASANTE.velMin} u/s, velSai=${RASANTE && RASANTE.velSai} u/s (esperado 12/10,5)`);
ok(!!RASANTE && RASANTE.dwell === 2000 && RASANTE.recompensa === 1 && RASANTE.tetoNoite === 10,
  `RASANTE: dwell=${RASANTE && RASANTE.dwell}ms, recompensa=${RASANTE && RASANTE.recompensa} ⭐, teto=${RASANTE && RASANTE.tetoNoite} ⭐/noite (esperado 2000/1/10)`);
ok(Save.padrao().estatisticas.rasantes === 0, `save padrão: rasantes zerados (rasantes=${Save.padrao().estatisticas.rasantes})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 41,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.estatisticas.rasantes === 0 && antigo.moedas === 41,
    `migração: save antigo ganha rasantes zerados sem perder moedas (moedas=${antigo && antigo.moedas})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  // o censo conta os segredos da noite (Nv.5 esconde 4, não 3): fixar
  // Nv.1 para o censo valer 758/686 como no desenho original
  teste.definirNivel(1);
  // o rasante não soma nenhuma malha (só chip, popup e som): o censo
  // da Noite 1 continua 754/682 — 745 do ciclo dos reflexos + 8 poças
  // do bairro que acorda (escondidas, por isso os visíveis não mudam)
  // + 1 anel dourado da zona segura da Agência (2026-12-08) — e 4
  // faixas da borda do bairro a partir do ciclo do limite do voo
  // (2026-12-08): 758/686, as 4 a mais são as faixas, todas visíveis.
  teste.novaNoite(1);
  rodarFrames(5);
  const cenR = teste.estadoMeshes();
  ok(!!cenR && cenR.total === 758 && cenR.visiveis === 686,
    `censo Noite 1 intacto com o rasante (total=${cenR && cenR.total}, visíveis=${cenR && cenR.visiveis}, esperado 758/686)`);
  // a noite começa fora do rasante, com o chip escondido e os
  // contadores zerados
  const r0 = teste.estadoRasante();
  ok(!!r0 && r0.emRasante === false, 'fora do rasante no início da noite');
  ok(!!r0 && r0.rasantesNoite === 0 && r0.ganhosNoite === 0,
    `contadores zerados no início (rasantes=${r0 && r0.rasantesNoite}, ganhos=${r0 && r0.ganhosNoite})`);
  ok(!!r0 && r0.hud === 'none', `chip do rasante escondido no início (hud=${r0 && r0.hud})`);
  // voar rasante: rua principal (z=0, sem árvores nem casas), y=3,
  // rumo +x, joystick para frente — o cruzeiro (13,5 u/s) passa dos
  // 12 u/s sem turbo, e o Comedor é estacionado longe da rua. As
  // correntes são limpas antes do voo (uma coluna no caminho levantaria
  // o jogador para fora do rasante — o mesmo flake do teste da
  // colisão) e os segredos também (voar perto de um acenderia o farejo
  // do Pirilampo e consumiria a mensagem única por sessão que a seção
  // do farejo verifica depois). Os fragmentos também: um fragmento a
  // y=5 fica a 1,5u do voo a y=3 — dentro do raio de coleta de 3u — e
  // a coleta pagaria +1 ⭐ junto com o rasante, poluindo a conta (o
  // mesmo flake que o ciclo da festa já tinha endurecido no cenário
  // do teto; o respawn é de 6–10s e a janela do teste é ~5s, então
  // nada renasce dentro dela).
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.limparFragmentos();
  teste.limparAneis(); // um anel a y=5 fica a 2u do voo a y=3 — dentro
  // do raio de coleta (3,2u) — e pagaria +2 ⭐ junto com o rasante,
  // poluindo a conta (mesma família "coleta no caminho" dos fragmentos;
  // o respawn é de 8–12s e a janela do teste é ~5s, então nada renasce
  // dentro dela)
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  let pagouEm = -1, chipVisto = null, msMax = 0;
  for (let f = 0; f < 150 && pagouEm < 0; f++) {
    rodarFrames(1);
    const r = teste.estadoRasante();
    if (r.emRasante && !chipVisto) chipVisto = { hud: r.hud, texto: r.hudTexto };
    if (r.rasanteMs > msMax) msMax = r.rasanteMs;
    if (r.rasantesNoite > 0) pagouEm = f;
  }
  const r1 = teste.estadoRasante();
  ok(pagouEm >= 0, `rasante paga em até 150 frames (pagou no frame ${pagouEm})`);
  ok(!!r1 && r1.rasantesNoite === 1, `1 rasante pago na noite (rasantes=${r1 && r1.rasantesNoite})`);
  ok(!!r1 && r1.moedas === r0.moedas + 1, `rasante vale +1 ⭐ (moedas ${r0.moedas} -> ${r1 && r1.moedas})`);
  ok(!!r1 && r1.ganhosNoite === 1, `teto da noite conta o ganho (ganhos=${r1 && r1.ganhosNoite})`);
  ok(!!r1 && r1.totalEstatisticas >= 1, `estatística de rasantes soma (total=${r1 && r1.totalEstatisticas})`);
  ok(msMax > 1000, `o relógio acumulou mais de 1s antes de pagar (msMax=${msMax})`);
  ok(!!chipVisto && chipVisto.hud === 'inline' && /^🛫 \d/.test(chipVisto.texto),
    `chip do rasante visível durante o voo (texto=${chipVisto && chipVisto.texto})`);
  const pqR = teste.estadoPopup();
  ok(!!pqR && pqR.ultimo && pqR.ultimo.texto === '+1 ⭐ 🛫', `popup do rasante \"+1 ⭐ 🛫\" (texto=${pqR && pqR.ultimo && pqR.ultimo.texto})`);
  ok(!!pqR && pqR.ultimo && pqR.ultimo.classe === 'rasante', `popup do rasante tem classe rasante (classe=${pqR && pqR.ultimo && pqR.ultimo.classe})`);
  ok(!!r1 && r1.sonsRasante >= 1, `som do rasante tocou (sons=${r1 && r1.sonsRasante})`);
  ok(diarioMsg.some(m => m.texto.includes('Voo rasante!')), 'mensagem do primeiro rasante apareceu');
  teste.definirJoy(0, 0);
  // devagar não entra no rasante, mesmo baixo: 8 u/s não chegam aos 12
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  for (let f = 0; f < 70; f++) { teste.definirVel(8, 0, 0); rodarFrames(1); }
  const rLento = teste.estadoRasante();
  ok(!!rLento && rLento.emRasante === false && rLento.rasantesNoite === 0,
    `devagar (8 u/s) não entra no rasante (vel=${rLento && rLento.velHorizontal.toFixed(1)})`);
  // alto não entra no rasante, mesmo rápido: y=10 está acima dos telhados
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 10, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(70);
  const rAlto = teste.estadoRasante();
  ok(!!rAlto && rAlto.velHorizontal >= 12, `o jogador estava rápido no teste do alto (vel=${rAlto && rAlto.velHorizontal.toFixed(1)} u/s)`);
  ok(!!rAlto && rAlto.emRasante === false && rAlto.rasantesNoite === 0,
    `alto (y=10) não entra no rasante mesmo rápido (y=${rAlto && rAlto.jogador.y.toFixed(1)})`);
  teste.definirJoy(0, 0);
  // histerese: subir um pouco (3,6u) não quebra o rasante — só acima
  // de 4,0u. O teletransporte zera a velocidade, então a volta ao voo
  // usa definirVel a cada frame (o arrasto deixa 10,9 u/s medidos, que
  // passam do velSai de 10,5 — o estado continua). 3,6u (não 3,8u):
  // a flutuação idle integra o seno e pode levar o jogador até +0,32u
  // acima da altura do teletransporte conforme a fase — a 3,8u ela
  // cruzaria os 4,0u e o rasante sairia por desenho, não por defeito
  // (a deriva deste ciclo só mudou a fase do bob ao somar ~212 frames
  // antes desta seção; o jogo está certo e o teste media no limite).
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(60); // ~1,3s de rasante acumulado
  const rH0 = teste.estadoRasante();
  ok(!!rH0 && rH0.emRasante && rH0.rasanteMs > 900, `rasante acumulado antes da subida (ms=${rH0 && rH0.rasanteMs})`);
  const xH = rH0.jogador.x;
  teste.moverJogador(xH, 3.6, 0);
  teste.definirJoy(0, 0);
  let pagouHist = false;
  for (let f = 0; f < 40 && !pagouHist; f++) {
    teste.definirVel(13, 0, 0);
    rodarFrames(1);
    if (teste.estadoRasante().rasantesNoite > 0) pagouHist = true;
  }
  ok(pagouHist, 'a 3,6u o rasante continua e paga sem recomeçar (se tivesse zerado, precisaria de 63 frames)');
  // sair do rasante (subir acima de 4,0u) zera o relógio
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(50); // ~1s de rasante, sem pagar ainda
  const rS0 = teste.estadoRasante();
  ok(!!rS0 && rS0.emRasante && rS0.rasanteMs > 800 && rS0.rasantesNoite === 0,
    `relógio parcial antes da saída (ms=${rS0 && rS0.rasanteMs})`);
  teste.moverJogador(rS0.jogador.x, 5, 0);
  rodarFrames(3);
  const rS1 = teste.estadoRasante();
  ok(!!rS1 && rS1.emRasante === false && rS1.rasanteMs === 0,
    `subir para y=5 zera o relógio (ms=${rS1 && rS1.rasanteMs})`);
  teste.definirJoy(0, 0);
  // raspão na parede quebra o rasante em andamento: o cenário é o
  // mesmo do teste da colisão (voar para a casa a z=-24) — o relógio
  // parcial (~550ms + o caminho até a parede) não chega aos 2000ms
  // antes do impacto, então nada paga no caminho
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(35);
  const rR0 = teste.estadoRasante();
  ok(!!rR0 && rR0.emRasante && rR0.rasanteMs > 300 && rR0.rasantesNoite === 0,
    `relógio parcial antes do raspão (ms=${rR0 && rR0.rasanteMs})`);
  const raspAntes = teste.estadoColisao().raspoesNoite;
  teste.definirJoy(0, 0);
  teste.moverJogador(-30, 3, -24);
  let bateu = false;
  for (let f = 0; f < 40 && !bateu; f++) {
    teste.definirVel(13, 0, 0);
    rodarFrames(1);
    if (teste.estadoColisao().raspoesNoite > raspAntes) bateu = true;
  }
  ok(bateu, 'o jogador raspou a parede da casa no teste');
  const rR1 = teste.estadoRasante();
  ok(!!rR1 && rR1.rasanteMs === 0 && rR1.emRasante === false,
    `raspão zera o relógio do rasante (ms=${rR1 && rR1.rasanteMs})`);
  // roubo de Comedor quebra o rasante em andamento — na hora, sem
  // esperar o empurrão (o gancho simula o roubo de verdade). É na Noite
  // 2 porque a Noite 1 não tem Comedor (comedores: 0).
  teste.novaNoite(2);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(35);
  const rRo0 = teste.estadoRasante();
  ok(!!rRo0 && rRo0.emRasante && rRo0.rasanteMs > 300,
    `relógio parcial antes do roubo (ms=${rRo0 && rRo0.rasanteMs})`);
  ok(teste.simularRoubo(), 'simularRoubo aplica o roubo de verdade');
  const rRo1 = teste.estadoRasante();
  ok(!!rRo1 && rRo1.rasanteMs === 0 && rRo1.emRasante === false,
    `roubo zera o relógio do rasante na hora (ms=${rRo1 && rRo1.rasanteMs})`);
  teste.definirJoy(0, 0);
  // pausa congela o relógio do rasante (não soma nem paga parado) e
  // volta a pagar ao retomar
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(50);
  const rP0 = teste.estadoRasante();
  ok(!!rP0 && rP0.emRasante && rP0.rasanteMs > 800,
    `relógio parcial antes da pausa (ms=${rP0 && rP0.rasanteMs})`);
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const rP1 = teste.estadoRasante();
  ok(!!rP1 && rP1.rasanteMs === rP0.rasanteMs && rP1.rasantesNoite === rP0.rasantesNoite,
    `relógio congelado na pausa (ms ${rP0.rasanteMs} -> ${rP1.rasanteMs})`);
  elementos['btn-pausa-continuar'].onclick();
  let pagouPausa = false;
  for (let f = 0; f < 60 && !pagouPausa; f++) {
    rodarFrames(1);
    if (teste.estadoRasante().rasantesNoite > rP0.rasantesNoite) pagouPausa = true;
  }
  ok(pagouPausa, 'rasante volta a pagar após retomar da pausa');
  teste.definirJoy(0, 0);
  // teto da noite: +10 ⭐ no máximo — a rua aberta não vira fazenda.
  // O gancho deixa o teto a 1 ⭐; o 10º paga e avisa, e o 11º não paga.
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.definirRasanteGanhos(9) === 9, 'definirRasanteGanhos deixa o teto a 1 ⭐');
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.limparFragmentos(); // sem fragmento no caminho do voo (pagaria +1 ⭐ junto e sujaria a conta de moedas do teto)
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  let pagouTeto = false;
  for (let f = 0; f < 150 && !pagouTeto; f++) {
    rodarFrames(1);
    if (teste.estadoRasante().rasantesNoite > 0) pagouTeto = true;
  }
  ok(pagouTeto, 'o 10º ⭐ do teto paga');
  const rT1 = teste.estadoRasante();
  ok(!!rT1 && rT1.ganhosNoite === 10, `teto da noite atingido (ganhos=${rT1 && rT1.ganhosNoite})`);
  ok(diarioMsg.some(m => m.texto.includes('máximo da noite')), 'aviso do teto da noite aparece');
  const rasTeto = rT1.rasantesNoite;
  let viuMax = false;
  for (let f = 0; f < 100; f++) {
    rodarFrames(1);
    const r = teste.estadoRasante();
    if (r.emRasante && r.hudTexto === '🛫 MAX') viuMax = true;
  }
  const rT2 = teste.estadoRasante();
  // o teto se prova no contador do próprio rasante, não nas moedas:
  // as moedas são um proxy poluído — um fragmento ou anel no caminho
  // do voo paga junto (+1/+2 ⭐) e a igualdade das moedas falhava ~1
  // vez em 7 rodadas sem o rasante ter pago nada (o jogo estava certo
  // e o teste media errado: rasantesNoite já não se mexia).
  ok(!!rT2 && rT2.ganhosNoite === 10 && rT2.rasantesNoite === rasTeto,
    `depois do teto, o rasante não soma (ganhos=${rT2 && rT2.ganhosNoite}, rasantes=${rT2 && rT2.rasantesNoite}, antes ${rasTeto})`);
  ok(viuMax, 'chip mostra MAX no teto da noite');
  teste.definirJoy(0, 0);
  // resumo do fim de noite conta os rasantes; a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  let pagouResumo = false;
  for (let f = 0; f < 150 && !pagouResumo; f++) {
    rodarFrames(1);
    if (teste.estadoRasante().rasantesNoite > 0) pagouResumo = true;
  }
  ok(pagouResumo, 'rasante do resumo pagou');
  teste.definirJoy(0, 0);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🛫') && String(elementos['fim-detalhe'].textContent).includes('rasante'),
    `resumo conta os rasantes da noite (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  teste.novaNoite(1);
  rodarFrames(3);
  // estatísticas: a tela do menu mostra os rasantes pagos
  const totalRas = teste.estadoRasante().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-rasantes'].textContent) === String(totalRas),
    `estat-rasantes: ${elementos['estat-rasantes'].textContent} (esperado ${totalRas})`);
  elementos['btn-estatisticas-voltar'].click();
  // chip some no menu e a noite nova zera os contadores
  teste.voltarMenu();
  ok(teste.estadoRasante().hud === 'none', 'chip do rasante some no menu');
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.estadoRasante().rasantesNoite === 0 && teste.estadoRasante().ganhosNoite === 0,
    'noite nova zera os contadores do rasante');
  // Noite Infinita: o rasante soma +1 nos pontos da corrida, e o teto
  // é por corrida — passar de onda não zera o que já foi ganho
  teste.iniciarInfinito();
  rodarFrames(5);
  teste.moverComedorPara(0, 60, 10, 40);
  teste.moverComedorPara(1, -60, 10, -40);
  teste.limparCorrentes();
  teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  let saltoRas = null;
  for (let f = 0; f < 150 && saltoRas === null; f++) {
    const p0 = teste.estadoInfinito().pontos;
    const a0 = teste.estadoRasante().rasantesNoite;
    rodarFrames(1);
    if (teste.estadoRasante().rasantesNoite > a0) saltoRas = teste.estadoInfinito().pontos - p0;
  }
  ok(saltoRas === 1, `rasante na Infinita soma +1 nos pontos (salto ${saltoRas})`);
  teste.definirJoy(0, 0);
  teste.definirRasanteGanhos(10);
  teste.irParaOndaInfinita(2);
  rodarFrames(3);
  ok(teste.estadoRasante().ganhosNoite === 10,
    `teto do rasante não zera entre ondas (ganhos=${teste.estadoRasante().ganhosNoite})`);
  ok(teste.estadoRasante().rasantesNoite === 0, 'o contador da onda zera (resumo por onda)');
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoRasante().hud === 'none', 'chip do rasante some no fim da corrida');
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Pirilampo, o vaga-lume companheiro: orbita, vigia e avisa ----------
// ideia da pesquisa de companheiros de voo (Flock: criaturas que seguem
// o jogador numa trilha atrás dele; Pastel Glider: "wingmen" em formação).
if (teste) {
  // save padrão e migração: o vaga-lume nasce ligado, sem perder o save antigo
  ok(Save.padrao().config.vagalume === true, `save padrão: vaga-lume ligado (vagalume=${Save.padrao().config.vagalume})`);
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 41, config: { musica: false } }));
  const antigoVag = Save.load();
  ok(!!antigoVag && antigoVag.config.vagalume === true && antigoVag.moedas === 41,
    `migração: save antigo ganha vaga-lume ligado sem perder moedas (moedas=${antigoVag && antigoVag.moedas}, vagalume=${antigoVag && antigoVag.config.vagalume})`);
  // a noite começa com o Pirilampo visível e calmo (Noite 1 não tem Comedores)
  teste.novaNoite(1);
  rodarFrames(3);
  const v0 = teste.estadoVagalume();
  ok(!!v0 && v0.visivel, `Pirilampo visível no começo da noite (visivel=${v0 && v0.visivel})`);
  ok(!!v0 && !v0.alerta && v0.comedores === 0, `calmo na Noite 1, sem Comedores (alerta=${v0 && v0.alerta}, comedores=${v0 && v0.comedores})`);
  ok(!!v0 && v0.corCorpo === '#a8ff6a', `cor verde-dourada calmo (cor=${v0 && v0.corCorpo})`);
  // segue o jogador com atraso: teletransporta o jogador e o Pirilampo alcança ele
  teste.moverJogador(30, 10, -20);
  rodarFrames(120);
  const vSeg = teste.estadoVagalume();
  const distSeg = vSeg ? Math.hypot(vSeg.x - vSeg.jogador.x, vSeg.y - vSeg.jogador.y, vSeg.z - vSeg.jogador.z) : 999;
  ok(!!vSeg && distSeg < 4, `vagalume segue o jogador (dist=${distSeg.toFixed(2)}u, órbita 2,2u)`);
  // alerta: na Noite 2, um Comedor a 15u deixa o Pirilampo vermelho e avisa
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.moverComedorPerto(15), 'moverComedorPerto coloca um Comedor a 15u do jogador');
  rodarFrames(5);
  const vAl = teste.estadoVagalume();
  ok(!!vAl && vAl.alerta, `Pirilampo em alerta com Comedor perto (alerta=${vAl && vAl.alerta}, dist=${vAl && vAl.distComedor && vAl.distComedor.toFixed(1)}u)`);
  ok(!!vAl && vAl.corCorpo === '#ff5e3a', `corpo vermelho em alerta (cor=${vAl && vAl.corCorpo})`);
  ok(String(elementos['msg'].textContent).includes('Pirilampo'),
    `aviso do Pirilampo na mensagem (msg=${elementos['msg'].textContent})`);
  // o perigo se afasta: o alerta rearma e a cor volta ao verde
  teste.moverComedorPerto(60);
  rodarFrames(10);
  const vCalmo = teste.estadoVagalume();
  ok(!!vCalmo && !vCalmo.alerta && vCalmo.corCorpo === '#a8ff6a',
    `alerta desarma quando o Comedor se afasta (alerta=${vCalmo && vCalmo.alerta}, cor=${vCalmo && vCalmo.corCorpo})`);
  // congela no modo foto (o tempo da noite já congela; o Pirilampo congela junto)
  teste.novaNoite(1);
  rodarFrames(3);
  teste.alternarFoto();
  rodarFrames(2);
  const vFoto = teste.estadoVagalume();
  rodarFrames(30);
  const vFoto2 = teste.estadoVagalume();
  ok(!!vFoto && !!vFoto2 && vFoto.x === vFoto2.x && vFoto.y === vFoto2.y && vFoto.z === vFoto2.z,
    `Pirilampo congelado no modo foto (pos=${vFoto && vFoto.x.toFixed(1)},${vFoto && vFoto.y.toFixed(1)},${vFoto && vFoto.z.toFixed(1)})`);
  teste.alternarFoto();
  rodarFrames(2);
  // desligar nas configurações esconde o Pirilampo; ligar mostra de novo
  ok(teste.definirVagalume(false) === false, 'definirVagalume(false) desliga');
  rodarFrames(3);
  ok(teste.estadoVagalume().visivel === false, `Pirilampo some com a opção desligada (visivel=${teste.estadoVagalume().visivel})`);
  ok(teste.definirVagalume(true) === true, 'definirVagalume(true) liga');
  rodarFrames(3);
  ok(teste.estadoVagalume().visivel === true, `Pirilampo volta com a opção ligada (visivel=${teste.estadoVagalume().visivel})`);
  // some no menu e aparece também na Noite Infinita
  teste.voltarMenu();
  rodarFrames(3);
  ok(teste.estadoVagalume().visivel === false, `Pirilampo some no menu (visivel=${teste.estadoVagalume().visivel})`);
  // de quebra: voltar ao menu não pode quebrar (atualizarMenu vivia só
  // dentro do boot e voltarMenu não a enxergava — ReferenceError)
  ok(String(elementos['menu-status'].textContent).includes('Progresso'),
    `voltar ao menu atualiza o status sem erro (menu-status=${elementos['menu-status'].textContent})`);
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoVagalume().visivel === true, `Pirilampo voa também na Noite Infinita (visivel=${teste.estadoVagalume().visivel})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🔥 Pirilampo fareja segredos: o companheiro sente um segredo por perto ----------
// ideia Média do MUSE 2.0 (2026-12-06): o Pirilampo ganha um segundo
// trabalho — sentir segredos. Não aponta direção (isso mataria o
// mistério, como dois ciclos já decidiram): é "quente/frio" sem texto —
// o halo pulsa mais rápido e forte, a luz cresce e as asinhas batem mais
// rápido quanto mais perto do segredo, e o aviso (som + mensagem) toca
// uma só vez por segredo por noite. Pesquisa: companheiros como guias
// diegéticos (gdp3) e a dica opcional do Indiana Jones (só quando pedem).
if (teste) {
  ok(!!VAGALUME.farejo && VAGALUME.farejo.raio === 30,
    `config VAGALUME.farejo: raio 30u (raio=${VAGALUME.farejo && VAGALUME.farejo.raio})`);
  teste.novaNoite(1);
  rodarFrames(3);
  // sem segredo por perto: calmo, sem farejo, luz normal — limpa os 3
  // segredos da noite, porque um deles pode ter nascido a menos de 30u
  teste.limparSegredos();
  rodarFrames(3);
  const f0 = teste.estadoVagalume();
  ok(!!f0 && !f0.farejo, `sem segredo por perto, sem farejo (farejo=${f0 && f0.farejo})`);
  ok(!!f0 && Math.abs(f0.luzInt - 0.55) < 0.01, `luz normal sem farejo (luz=${f0 && f0.luzInt})`);
  // a mensagem de texto do farejo só aparece depois dos 5s iniciais da
  // noite (a abertura dura 4,2s): espera a noite andar antes de farejar
  // — o relógio falso do teste avança em ritmo variável, então a espera
  // é pelo tempo medido (tempoNoite), não por um número fixo de frames
  for (let k = 0; k < 40 && teste.estadoVagalume().tempoNoite < 6; k++) rodarFrames(20);
  // segredo a 20u: o Pirilampo fica animado — luz mais forte que o calmo
  ok(teste.forcarSegredo(20, 0, 0), 'forcarSegredo coloca um segredo a 20u do jogador');
  rodarFrames(3);
  const f1 = teste.estadoVagalume();
  ok(!!f1 && f1.farejo && Math.abs(f1.farejoDist - 20) < 1,
    `segredo a 20u: farejo ligado (farejo=${f1 && f1.farejo}, dist=${f1 && f1.farejoDist && f1.farejoDist.toFixed(1)}u)`);
  ok(!!f1 && f1.farejoProx > 0.3 && f1.farejoProx < 0.4,
    `proximidade 1 - d/30 (prox=${f1 && f1.farejoProx && f1.farejoProx.toFixed(2)}, esperado ~0,33)`);
  ok(!!f1 && f1.luzInt > 0.55 && f1.luzInt < 0.8,
    `luz mais forte no farejo (luz=${f1 && f1.luzInt && f1.luzInt.toFixed(2)}, calmo 0,55)`);
  // o aviso (som + mensagem) toca uma só vez por segredo por noite.
  // A mensagem de texto é tutorial e aparece uma só vez por SESSÃO:
  // se uma seção anterior já a consumiu (um segredo natural a menos
  // de 30u do jogador com a noite já andando — ~1 em 8 rodadas), ela
  // não reaparece aqui e a #msg mostra a última mensagem escrita
  // ("Mochila carregada na Agência!", do início da noite — o msg()
  // só apaga a opacidade, o texto fica). O diário prova que a mensagem
  // existe e dispara quando o Pirilampo fareja; o sino (por segredo
  // por noite, não por sessão) prova que o gatilho funcionou NESTA
  // seção. Mesmo padrão do diário usado na névoa e na investida.
  ok(diarioMsg.some(m => m.texto.includes('farejou')),
    `mensagem do farejo apareceu na sessão (última msg="${elementos['msg'].textContent}")`);
  const avisos1 = teste.estadoVagalume().farejoAvisos;
  ok(avisos1 >= 1, `som do farejo tocou (avisos=${avisos1})`);
  rodarFrames(60);
  ok(teste.estadoVagalume().farejoAvisos === avisos1,
    `aviso não repete para o mesmo segredo (avisos=${teste.estadoVagalume().farejoAvisos})`);
  // mais perto = mais forte: segredo a 5u brilha mais que a 20u
  ok(teste.forcarSegredo(5, 0, 0), 'forcarSegredo coloca um segredo a 5u do jogador');
  rodarFrames(3);
  const f2 = teste.estadoVagalume();
  ok(!!f2 && f2.farejoProx > 0.8,
    `mais perto, mais forte (prox=${f2 && f2.farejoProx && f2.farejoProx.toFixed(2)}, esperado ~0,83)`);
  ok(!!f2 && f2.luzInt > f1.luzInt,
    `luz mais forte a 5u que a 20u (luz ${f2 && f2.luzInt && f2.luzInt.toFixed(2)} > ${f1.luzInt.toFixed(2)})`);
  // o Pirilampo NÃO voa até o segredo: ele continua orbitando o jogador
  // (não aponta direção — o mistério continua)
  const dOrb = f2 ? Math.hypot(f2.x - f2.jogador.x, f2.y - f2.jogador.y, f2.z - f2.jogador.z) : 999;
  ok(!!f2 && dOrb < 4, `Pirilampo não voa até o segredo, orbita o jogador (dist=${dOrb.toFixed(2)}u)`);
  // longe do segredo: o farejo desarma e a luz volta ao normal
  teste.moverJogador(60, 10, 40);
  rodarFrames(120);
  const f3 = teste.estadoVagalume();
  ok(!!f3 && !f3.farejo, `longe do segredo, sem farejo (farejo=${f3 && f3.farejo})`);
  ok(!!f3 && Math.abs(f3.luzInt - 0.55) < 0.01, `luz volta ao normal longe do segredo (luz=${f3 && f3.luzInt})`);
  // coletar o segredo apaga o farejo (5u: dentro do farejo, fora do
  // raio de coleta de 3,5u — a 2u o segredo seria coletado antes da leitura)
  teste.forcarSegredo(5, 0, 0);
  rodarFrames(3);
  ok(teste.estadoVagalume().farejo, 'farejo ligado com segredo a 5u');
  teste.voarAteSegredo();
  rodarFrames(3);
  ok(!teste.estadoVagalume().farejo, 'coletar o segredo apaga o farejo');
  // o alerta de perigo passa por cima do farejo
  teste.novaNoite(2);
  rodarFrames(3);
  teste.forcarSegredo(20, 0, 0);
  rodarFrames(3);
  ok(teste.estadoVagalume().farejo, 'farejo ligado antes do Comedor chegar');
  ok(teste.moverComedorPerto(15), 'moverComedorPerto coloca um Comedor a 15u');
  rodarFrames(5);
  const f4 = teste.estadoVagalume();
  ok(!!f4 && f4.alerta && !f4.farejo,
    `alerta passa por cima do farejo (alerta=${f4 && f4.alerta}, farejo=${f4 && f4.farejo})`);
  ok(!!f4 && f4.corCorpo === '#ff5e3a', `corpo vermelho em alerta, não animado (cor=${f4 && f4.corCorpo})`);
  // sons desligados: o sino do farejo não conta (a mensagem de texto é
  // tutorial e aparece uma só vez por sessão — já apareceu no 1º farejo
  // deste teste, então ela NÃO pode reaparecer aqui)
  teste.moverComedorPerto(60);
  rodarFrames(10);
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  const avisosOff0 = teste.estadoVagalume().farejoAvisos;
  teste.forcarSegredo(20, 0, 0); // segredo novo = aviso novo, mas sem som
  rodarFrames(3);
  ok(teste.estadoVagalume().farejoAvisos === avisosOff0,
    `farejo sem som com sons desligados (avisos=${teste.estadoVagalume().farejoAvisos})`);
  ok(!String(elementos['msg'].textContent).includes('farejou'),
    'mensagem do farejo não repete (uma só vez por sessão)');
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // Pirilampo desligado: sem farejo
  ok(teste.definirVagalume(false) === false, 'definirVagalume(false) desliga');
  rodarFrames(3);
  ok(teste.estadoVagalume().farejo === false, 'sem farejo com o Pirilampo desligado');
  ok(teste.definirVagalume(true) === true, 'definirVagalume(true) liga');
  rodarFrames(3);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🧚 Pirilampo comemora junto: o companheiro comemora a entrega ----------
// ideia dos candidatos do HISTORICO.md (2026-12-07): a entrega é o melhor
// momento do jogo e só o jogador comemorava (gesto) — o companheiro, o
// único amigo dele, ficava na órbita preguiçosa. Agora o Pirilampo dá
// uma volta rápida ao redor do jogador, com as asinhas mais rápidas, o
// halo mais forte e um chilro alegre — mesma duração e mesmo nível do
// gesto, para os dois comemorarem em sincronia. Pesquisa: juice como
// empatia (sparkanvil.org — "every action gets a reaction"); o gesto
// compartilhado na vitória (Mario & Luigi high-five, papai.org.br);
// um estado por momento, com volta ao repouso e cancelamento na
// interrupção (charmotion.app).
if (teste) {
  ok(!!VAGALUME.comemora && VAGALUME.comemora.duracao === 0.9 && VAGALUME.comemora.duracaoGrande === 1.3,
    `config VAGALUME.comemora: 0,9s/1,3s (duracao=${VAGALUME.comemora && VAGALUME.comemora.duracao}, grande=${VAGALUME.comemora && VAGALUME.comemora.duracaoGrande})`);
  ok(!!VAGALUME.comemora && VAGALUME.comemora.voltas === 1 && VAGALUME.comemora.voltasGrande === 1.5,
    `config VAGALUME.comemora: 1 volta / 1,5 na grande (voltas=${VAGALUME.comemora && VAGALUME.comemora.voltas}, grande=${VAGALUME.comemora && VAGALUME.comemora.voltasGrande})`);
  teste.novaNoite(1);
  rodarFrames(3);
  // sem segredo por perto: o farejo não mistura com a festa (a luz e o
  // halo do farejo usariam os mesmos canais da festa)
  teste.limparSegredos();
  rodarFrames(3);
  // deixa o Pirilampo assentar na órbita antes de medir a calma: na
  // noite nova ele nasce ao lado do jogador, mas o alvo da órbita usa
  // o ângulo acumulado das noites anteriores — o lerp atravessa o
  // círculo e o ângulo gira rápido na convergência (o jogo está certo,
  // a medida é que precisa do estado assentado, como o farejo já faz
  // ao afastar o alvo da patrulha antes de medir o nariz)
  rodarFrames(90);
  // mede o quanto o Pirilampo girou ao redor do jogador em N frames
  // (ângulo acumulado, sem o salto do atan2 ao cruzar ±π) e o maior
  // raio da órbita no período — o relógio falso dá ~32ms por frame,
  // então 20 frames são ~0,64s: a órbita calma (0,9 rad/s) gira ~0,6
  // rad e a festa (~7 rad/s) gira ~4,5 rad. O raio é o guarda da
  // abertura da órbita: o alvo da festa gira a ~7 rad/s e, com a taxa
  // de interpolação antiga (10), a posição ficava para trás e o raio
  // não passava de ~2,8u — com taxa 20 ele chega a ~3,2u (alvo 3,4u)
  function giroAcumulado(n) {
    let total = 0, ant = null, raioMax = 0;
    for (let f = 0; f < n; f++) {
      rodarFrames(1);
      const v = teste.estadoVagalume();
      const r = Math.hypot(v.x - v.jogador.x, v.z - v.jogador.z);
      if (r > raioMax) raioMax = r;
      const a = Math.atan2(v.z - v.jogador.z, v.x - v.jogador.x);
      if (ant !== null) {
        let d = a - ant;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        total += Math.abs(d);
      }
      ant = a;
    }
    return { giro: total, raioMax };
  }
  const giroCalmo = giroAcumulado(20);
  ok(giroCalmo.giro < 1.5, `órbita calma é lenta (giro=${giroCalmo.giro.toFixed(2)} rad em 20 frames)`);
  ok(giroCalmo.raioMax < 2.5, `órbita calma é fechada (raio máx=${giroCalmo.raioMax.toFixed(2)}u < 2,5 — alvo 2,2u)`);
  const c0 = teste.estadoVagalume();
  ok(!!c0 && !c0.comemora, `sem festa antes de entregar (comemora=${c0 && c0.comemora})`);
  ok(!!c0 && c0.haloOp >= 0.1 && c0.haloOp <= 0.26, `halo calmo antes da festa (halo=${c0 && c0.haloOp && c0.haloOp.toFixed(2)})`);
  // a festa normal: ativa, nível 1, 0,9s, chilro +1, halo mais forte e luz no máximo
  const somAntes = teste.estadoVagalume().comemoracoesSom;
  ok(teste.forcarComemoracao(1), 'forcarComemoracao(1) dispara a festa normal');
  rodarFrames(3);
  const c1 = teste.estadoVagalume();
  ok(!!c1 && c1.comemora === true && c1.comemoraNivel === 1 && c1.comemoraDuracao === 0.9,
    `festa nível 1 (ativo=${c1 && c1.comemora}, nivel=${c1 && c1.comemoraNivel}, duracao=${c1 && c1.comemoraDuracao})`);
  ok(!!c1 && c1.comemoracoesSom === somAntes + 1, `chilro da festa tocou (sons=${c1 && c1.comemoracoesSom})`);
  ok(!!c1 && c1.haloOp > 0.3, `halo mais forte na festa (halo=${c1 && c1.haloOp && c1.haloOp.toFixed(2)} > 0,3)`);
  ok(!!c1 && Math.abs(c1.luzInt - 1.0) < 0.01, `luz no máximo na festa (luz=${c1 && c1.luzInt})`);
  const giroFesta = giroAcumulado(20);
  ok(giroFesta.giro > 3, `festa gira rápido ao redor do jogador (giro=${giroFesta.giro.toFixed(2)} rad em 20 frames)`);
  ok(giroFesta.raioMax > 3.0, `órbita abre na festa (raio máx=${giroFesta.raioMax.toFixed(2)}u > 3,0 — alvo 3,4u, calmo 2,2u)`);
  // retrigger: uma entrega no meio da festa recomeça o relógio (a festa
  // nova vale mais que o resto da antiga — mesmo padrão do gesto)
  const rMeio = teste.estadoVagalume().comemoraRestante;
  ok(teste.forcarComemoracao(1), 'segundo forcarComemoracao(1) retrigger');
  const rDeNovo = teste.estadoVagalume().comemoraRestante;
  ok(rDeNovo > rMeio, `retrigger recomeça o relógio (restante ${rMeio && rMeio.toFixed(2)} -> ${rDeNovo && rDeNovo.toFixed(2)})`);
  // a festa acaba sozinha e o Pirilampo volta ao calmo (halo e luz de volta)
  let acabou = false;
  for (let f = 0; f < 80 && !acabou; f++) { rodarFrames(1); if (!teste.estadoVagalume().comemora) acabou = true; }
  ok(acabou, 'festa normal acaba sozinha');
  const c2 = teste.estadoVagalume();
  ok(!!c2 && c2.haloOp >= 0.1 && c2.haloOp <= 0.26, `halo volta ao calmo (halo=${c2 && c2.haloOp && c2.haloOp.toFixed(2)})`);
  ok(!!c2 && Math.abs(c2.luzInt - 0.55) < 0.01, `luz volta ao normal (luz=${c2 && c2.luzInt})`);
  // a festa grande (nível 2) dura mais e gira rápido também
  ok(teste.forcarComemoracao(2), 'forcarComemoracao(2) dispara a festa grande');
  const c3 = teste.estadoVagalume();
  ok(!!c3 && c3.comemora === true && c3.comemoraNivel === 2 && c3.comemoraDuracao === 1.3,
    `festa nível 2 (ativo=${c3 && c3.comemora}, nivel=${c3 && c3.comemoraNivel}, duracao=${c3 && c3.comemoraDuracao})`);
  const giroGrande = giroAcumulado(20);
  ok(giroGrande.giro > 3, `festa grande também gira rápido (giro=${giroGrande.giro.toFixed(2)} rad em 20 frames)`);
  ok(giroGrande.raioMax > 3.0, `órbita abre na festa grande (raio máx=${giroGrande.raioMax.toFixed(2)}u > 3,0 — alvo 3,4u)`);
  let acabouG = false;
  for (let f = 0; f < 80 && !acabouG; f++) { rodarFrames(1); if (!teste.estadoVagalume().comemora) acabouG = true; }
  ok(acabouG, 'festa grande acaba sozinha');
  // a pausa congela a festa: o relógio não anda pausado e volta ao retomar
  ok(teste.forcarComemoracao(1), 'forcarComemoracao(1) para o teste de pausa');
  const rPausaAntes = teste.estadoVagalume().comemoraRestante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const rPausa = teste.estadoVagalume().comemoraRestante;
  ok(rPausa === rPausaAntes, `festa congela na pausa (restante=${rPausa} = ${rPausaAntes})`);
  elementos['btn-pausa-continuar'].onclick();
  let acabouP = false;
  for (let f = 0; f < 80 && !acabouP; f++) { rodarFrames(1); if (!teste.estadoVagalume().comemora) acabouP = true; }
  ok(acabouP, 'festa acaba após retomar');
  // a entrega de verdade dispara a festa (não só o gancho)
  const somEntrega0 = teste.estadoVagalume().comemoracoesSom;
  const ent = teste.entregarPrimeira();
  ok(!!ent && ent.ganho > 0, `entrega de verdade (ganho=${ent && ent.ganho})`);
  const c4 = teste.estadoVagalume();
  ok(!!c4 && c4.comemora === true, `entrega de verdade dispara a festa (comemora=${c4 && c4.comemora})`);
  ok(!!c4 && c4.comemoracoesSom === somEntrega0 + 1, `chilro tocou na entrega (sons=${c4 && c4.comemoracoesSom})`);
  // o alerta de perigo cancela a festa na hora (o perigo passa por cima da alegria)
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.moverComedorPerto(60), 'Comedor longe antes da festa');
  rodarFrames(3);
  ok(teste.forcarComemoracao(1), 'festa começa sem perigo por perto');
  ok(teste.moverComedorPerto(15), 'Comedor chega a 15u no meio da festa');
  rodarFrames(5);
  const a1 = teste.estadoVagalume();
  ok(!!a1 && !a1.comemora && a1.alerta, `alerta cancela a festa (comemora=${a1 && a1.comemora}, alerta=${a1 && a1.alerta})`);
  ok(!!a1 && a1.corCorpo === '#ff5e3a', `corpo vermelho em alerta, não em festa (cor=${a1 && a1.corCorpo})`);
  // o roubo cancela a festa (o susto vale mais que a alegria)
  teste.moverComedorPerto(60);
  rodarFrames(10);
  ok(teste.forcarComemoracao(1), 'festa começa de novo');
  ok(teste.simularRoubo() === true, 'simularRoubo rouba de verdade');
  const r1 = teste.estadoVagalume();
  const p1 = teste.estadoPersonagens();
  ok(!!r1 && !r1.comemora, `roubo cancela a festa (comemora=${r1 && r1.comemora})`);
  ok(!!p1 && p1.reacaoAtiva === true, 'reação ao roubo dispara junto');
  // sons desligados: a festa visual acontece, mas o chilro não conta
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  const somOff0 = teste.estadoVagalume().comemoracoesSom;
  ok(teste.forcarComemoracao(1), 'festa com sons desligados');
  ok(teste.estadoVagalume().comemoracoesSom === somOff0,
    `festa sem chilro com sons desligados (sons=${teste.estadoVagalume().comemoracoesSom})`);
  ok(teste.estadoVagalume().comemora === true, 'a festa visual acontece mesmo sem som');
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // Pirilampo desligado: sem festa e sem chilro (o chilro é a voz dele)
  let acabouS = false;
  for (let f = 0; f < 80 && !acabouS; f++) { rodarFrames(1); if (!teste.estadoVagalume().comemora) acabouS = true; }
  ok(acabouS, 'festa sem som acaba sozinha antes do teste do Pirilampo desligado');
  ok(teste.definirVagalume(false) === false, 'definirVagalume(false) desliga');
  rodarFrames(3);
  const somVag0 = teste.estadoVagalume().comemoracoesSom;
  ok(teste.forcarComemoracao(1) === false, 'sem festa com o Pirilampo desligado');
  ok(teste.estadoVagalume().comemoracoesSom === somVag0,
    `sem chilro com o Pirilampo desligado (sons=${teste.estadoVagalume().comemoracoesSom})`);
  ok(teste.definirVagalume(true) === true, 'definirVagalume(true) liga');
  rodarFrames(3);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Nuvens de Névoa: esconderijo que quebra a perseguição ----------
// dados: 3 nuvens por noite, raio 6u, centro a y 10–14, o perseguidor
// perde o rastro após 1,2s sem ver o jogador (ou ao chegar onde viu ele
// pela última vez)
ok(!!NUVENS, 'config NUVENS existe em sonhos.js');
ok(!!NUVENS && NUVENS.quantidade === 3, `NUVENS: quantidade=${NUVENS && NUVENS.quantidade} (esperado 3)`);
ok(!!NUVENS && NUVENS.raio === 6, `NUVENS: raio=${NUVENS && NUVENS.raio} (esperado 6)`);
ok(!!NUVENS && NUVENS.altura.join(',') === '10,14', `NUVENS: altura=${NUVENS && NUVENS.altura} (esperado 10,14)`);
ok(!!NUVENS && NUVENS.perderRastroEm === 1200, `NUVENS: perderRastroEm=${NUVENS && NUVENS.perderRastroEm}ms (esperado 1200)`);
ok(Save.padrao().estatisticas.nuvens === 0, `save padrão: fugas na névoa zeradas (nuvens=${Save.padrao().estatisticas.nuvens})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 41,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.estatisticas.nuvens === 0 && antigo.moedas === 41,
    `migração: save antigo ganha fugas na névoa zeradas sem perder moedas (moedas=${antigo && antigo.moedas})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  // a noite começa com 3 nuvens no céu, espalhadas e ao alcance do voo
  teste.novaNoite(1);
  rodarFrames(5);
  const n0 = teste.estadoNuvens();
  ok(!!n0 && n0.ativas === 3, `noite começa com 3 nuvens (ativas=${n0 && n0.ativas})`);
  ok(!!n0 && n0.fugas === 0, `nenhuma fuga na névoa no início (fugas=${n0 && n0.fugas})`);
  ok(!!n0 && n0.posicoes.every(p => Math.abs(p.x) <= 55 && Math.abs(p.z) <= 38 && p.y >= 10 && p.y <= 14),
    `nuvens dentro dos limites do céu (x ±55, z ±38, y 10–14)`);
  ok(!!n0 && n0.posicoes.every((p, i) => n0.posicoes.every((q, j) => i >= j || Math.hypot(p.x - q.x, p.z - q.z) > 10)),
    `nuvens espalhadas umas das outras (sem duas coladas)`);
  // as nuvens nunca nascem em cima de uma corrente: a coluna empurraria
  // o jogador para fora do esconderijo (a nuvem tem raio 6 e a coluna 5)
  const correntesNuv = teste.estadoCorrentes().posicoes;
  ok(!!n0 && n0.posicoes.every(p => correntesNuv.every(c => Math.hypot(p.x - c.x, p.z - c.z) > 11)),
    `nuvens longe das correntes (o esconderijo não fica na coluna)`);
  // o minimapa mostra as 3 nuvens como pontinhos brancos e o chip some fora da nuvem
  ok(teste.estadoMinimapa().nuvens === 3, `minimapa mostra as 3 nuvens (nuvens=${teste.estadoMinimapa().nuvens})`);
  ok(!!n0 && n0.hud === 'none', `chip escondido fora da nuvem (hud=${n0 && n0.hud})`);
  // entrar na nuvem: o jogador fica escondido e o chip aparece
  ok(teste.voarAteNuvem(), 'voarAteNuvem leva o jogador para dentro da nuvem');
  rodarFrames(3);
  const n1 = teste.estadoNuvens();
  ok(!!n1 && n1.dentro, 'jogador dentro da nuvem após voar até ela');
  ok(!!n1 && n1.hud === 'inline', `chip "☁️ Escondido" aparece dentro da nuvem (hud=${n1 && n1.hud})`);
  // perseguição quebrada: na Noite 2, um Comedor a 10u persegue; dentro
  // da nuvem ele perde o rastro, volta a patrulhar e a fuga conta
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // (o nascimento fica dentro do anel) — a caçada desta seção precisa
  // começar fora da zona, então o jogador sai dela antes de atrair o Comedor
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da caçada');
  ok(teste.moverComedorPerto(10), 'moverComedorPerto coloca um Comedor a 10u do jogador');
  rodarFrames(5);
  const nCaca = teste.estadoNuvens();
  ok(!!nCaca && nCaca.comedores.length === 1 && nCaca.comedores[0].perseguindo,
    `Comedor persegue antes da nuvem (perseguindo=${nCaca && nCaca.comedores[0] && nCaca.comedores[0].perseguindo})`);
  ok(teste.voarAteNuvem(), 'voarAteNuvem leva o jogador para a nuvem com o Comedor atrás');
  // a mensagem da fuga vive na linha única de #msg, que vários sistemas
  // escrevem — o aviso do Pirilampo (quando o Comedor volta para dentro
  // de 26u) ou o aviso do poste apagado (na 1ª vez da noite) podem
  // cobrir a mensagem 1 frame depois de ela aparecer, e o teste lia a
  // tela a cada 2 frames e perdia (flake ~1/25, reproduzido em
  // 2026-12-07: a fuga contou, mas a mensagem nunca foi vista na tela).
  // Por isso a checagem usa o diário de mensagens — tudo que foi escrito
  // na linha fica registrado, mesmo coberto no frame seguinte.
  const diarioAntes = diarioMsg.length;
  for (let k = 0; k < 40; k++) rodarFrames(2);
  const viuFuga = diarioMsg.slice(diarioAntes).some(m => m.texto.includes('névoa'));
  const n2 = teste.estadoNuvens();
  ok(!!n2 && n2.comedores.length === 1 && !n2.comedores[0].perseguindo,
    `Comedor perde o rastro dentro da nuvem (perseguindo=${n2 && n2.comedores[0] && n2.comedores[0].perseguindo})`);
  ok(!!n2 && n2.fugas === 1, `1 fuga na névoa contada (fugas=${n2 && n2.fugas})`);
  ok(!!n2 && n2.totalEstatisticas >= 1, `estatística de fugas soma (total=${n2 && n2.totalEstatisticas})`);
  ok(viuFuga, `mensagem da fuga na névoa apareceu durante a perseguição`);
  // escondido, um Comedor em patrulha não começa perseguição mesmo perto
  ok(teste.moverComedorPerto(10), 'moverComedorPerto traz o Comedor para perto da nuvem');
  rodarFrames(10);
  const n3 = teste.estadoNuvens();
  ok(!!n3 && n3.comedores.length === 1 && !n3.comedores[0].perseguindo,
    `patrulha não persegue o jogador escondido (perseguindo=${n3 && n3.comedores[0] && n3.comedores[0].perseguindo})`);
  ok(!!n3 && n3.fugas === 1, `ficar escondido não conta outra fuga (fugas=${n3 && n3.fugas})`);
  // sair da nuvem: o Comedor volta a enxergar e a perseguição recomeça.
  // O teletransporte pode cair dentro de OUTRA nuvem (são 3 no céu, raio
  // 6u) — aí o jogador continuaria escondido e a perseguição não voltaria
  // por pura coincidência de posição; por isso o teste afasta o jogador
  // até sair de qualquer nuvem antes de verificar (o teste falhava 1 vez
  // em ~20 rodadas por causa disso)
  const posComedor = teste.estadoNuvens().comedores[0];
  teste.moverJogador(posComedor.x + 10, posComedor.y, posComedor.z);
  rodarFrames(2);
  // 🛡️ a saída da nuvem também precisa sair da zona segura: com a
  // mochila vazia, dentro da zona a perseguição não recomeça (a saída
  // da nuvem já foi verificada pelo `dentro` acima — aqui o que se
  // verifica é a reaquisição, que pede céu aberto; o desvio de +12u
  // por iteração sai da zona em até 3 passos, e o Comedor volta para
  // 10u logo depois, então a posição final não importa)
  for (let t = 0; t < 6 && (teste.estadoNuvens().dentro || teste.estadoZona().protegida); t++) {
    const jj = teste.estadoVoo().jogador;
    teste.moverJogador(jj.x + 12, jj.y, jj.z);
    rodarFrames(2);
  }
  // cada desvio de +12u afasta o jogador do Comedor — com 1 desvio ele
  // já fica a 22u, fora do gatilho de perseguição de 20u, e a perseguição
  // não recomeça mesmo com o jogador visível (flake ~1/30, reproduzido
  // em 2026-12-07: a saída da nuvem passou, mas a perseguição não
  // voltou). O jogo está certo — o teste é que afastou o jogador
  // demais: depois de sair da nuvem, o teste traz o Comedor de volta
  // para 10u, para verificar a reaquisição em si (a saída da nuvem já
  // foi verificada pelo `dentro` acima).
  teste.moverComedorPerto(10);
  rodarFrames(3);
  const n4 = teste.estadoNuvens();
  ok(!!n4 && !n4.dentro, 'jogador fora da nuvem após sair dela');
  ok(!!n4 && n4.comedores.length === 1 && n4.comedores[0].perseguindo,
    `perseguição recomeça fora da nuvem (perseguindo=${n4 && n4.comedores[0] && n4.comedores[0].perseguindo})`);
  // a nuvem congela com o jogo pausado (o rastro não se perde parado) e volta ao retomar
  ok(teste.voarAteNuvem(), 'voarAteNuvem leva o jogador para a nuvem do teste de pausa');
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const nP = teste.estadoNuvens();
  ok(!!nP && nP.comedores.length === 1 && nP.comedores[0].perseguindo,
    `perseguição congelada na pausa (perseguindo=${nP && nP.comedores[0] && nP.comedores[0].perseguindo})`);
  ok(!!nP && nP.fugas === 1, `fuga congelada na pausa (fugas=${nP && nP.fugas})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(80);
  const nP2 = teste.estadoNuvens();
  ok(!!nP2 && nP2.comedores.length === 1 && !nP2.comedores[0].perseguindo,
    `rastro perdido após retomar (perseguindo=${nP2 && nP2.comedores[0] && nP2.comedores[0].perseguindo})`);
  ok(!!nP2 && nP2.fugas === 2, `segunda fuga contada após retomar (fugas=${nP2 && nP2.fugas})`);
  // resumo do fim de noite conta as fugas na névoa; a noite nova zera o contador
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('☁️') && String(elementos['fim-detalhe'].textContent).includes('névoa'),
    `resumo conta as fugas na névoa (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(teste.estadoNuvens().ativas === 0, `nuvens somem no fim da noite (ativas=${teste.estadoNuvens().ativas})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const nNovo = teste.estadoNuvens();
  ok(!!nNovo && nNovo.ativas === 3 && nNovo.fugas === 0,
    `noite nova: 3 nuvens e contador zerado (ativas=${nNovo && nNovo.ativas}, fugas=${nNovo && nNovo.fugas})`);
  // estatísticas: a tela do menu mostra as fugas na névoa
  const totalNuv = teste.estadoNuvens().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-nuvens'].textContent) === String(totalNuv),
    `estat-nuvens: ${elementos['estat-nuvens'].textContent} (esperado ${totalNuv})`);
  elementos['btn-estatisticas-voltar'].click();
  // Noite Infinita: as nuvens também nascem lá e somem no fim da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoNuvens().ativas === 3, `Infinita começa com 3 nuvens (ativas=${teste.estadoNuvens().ativas})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoNuvens().ativas === 0, 'nuvens somem no fim da corrida infinita');
  // some no menu
  teste.novaNoite(1);
  rodarFrames(3);
  teste.voltarMenu();
  rodarFrames(3);
  ok(teste.estadoNuvens().ativas === 0, `nuvens somem no menu (ativas=${teste.estadoNuvens().ativas})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🛡️ Zona Segura da Agência (Missão 02, Fase F, 2026-12-08) ----------
// Perto da Agência (raio 12u do ponto de recarga), os Comedores não
// caçam — a Agência é o centro de cada viagem e o jogador precisa
// recarregar sem um Comedor acampado na porta. Sem condição de mochila:
// o recarregamento é automático por proximidade (a mochila enche no 1º
// frame dentro de 7,5u), então "mochila vazia na Agência" dura zero
// frames no jogo de verdade — o amortecedor contra acampamento é o
// relógio da noite (que nunca para) e não haver nada para ganhar parado
// lá. A regra é a mesma da névoa (sem visão = sem caçada), mas sem
// contar fuga na névoa.
ok(!!ZONA_SEGURA, 'config ZONA_SEGURA existe em sonhos.js');
ok(!!ZONA_SEGURA && ZONA_SEGURA.raio === 12, `ZONA_SEGURA: raio=${ZONA_SEGURA && ZONA_SEGURA.raio} (esperado 12, cobre a recarga 7,5u e o nascimento 5,7u)`);
ok(!!ZONA_SEGURA && ZONA_SEGURA.cor === '#ffc93c' && ZONA_SEGURA.opacidadeCalma === 0.55 && ZONA_SEGURA.opacidadeProtegida === 0.75 && ZONA_SEGURA.pulso === 0.12,
  `ZONA_SEGURA: anel dourado vivo (cor=${ZONA_SEGURA && ZONA_SEGURA.cor}, calmo=${ZONA_SEGURA && ZONA_SEGURA.opacidadeCalma}, protegido=${ZONA_SEGURA && ZONA_SEGURA.opacidadeProtegida}, pulso=${ZONA_SEGURA && ZONA_SEGURA.pulso})`);
if (teste) {
  // a noite começa protegida: o jogador nasce a 5,7u da Agência — o
  // nascimento é um refúgio, não uma emboscada (a mochila já enche
  // sozinha no 1º frame, e a proteção não depende dela)
  teste.novaNoite(1);
  rodarFrames(5);
  const z0 = teste.estadoZona();
  ok(!!z0 && z0.protegida, `noite começa protegida no nascimento (protegida=${z0 && z0.protegida}, dist=${z0 && z0.distAgencia && z0.distAgencia.toFixed(1)}u, mochila=${z0 && z0.mochila})`);
  ok(!!z0 && z0.hud === 'inline', `chip "🛡️ Zona segura" aparece no nascimento (hud=${z0 && z0.hud})`);
  ok(!!z0 && z0.anel && Math.abs(z0.anel.x - (-52)) < 0.01 && Math.abs(z0.anel.z - (-13)) < 0.01, `anel dourado no ponto de recarga (x=${z0 && z0.anel && z0.anel.x}, z=${z0 && z0.anel && z0.anel.z})`);
  ok(!!z0 && z0.anel && z0.anel.opacidade >= 0.63 && z0.anel.opacidade <= 0.87, `anel pulsa mais forte protegido (opacidade=${z0 && z0.anel && z0.anel.opacidade.toFixed(2)}, faixa 0,63–0,87)`);
  ok(!!z0 && z0.anel && z0.anel.cor === 'ffc93c', `anel dourado saturado (cor=#${z0 && z0.anel && z0.anel.cor}, esperado #ffc93c)`);
  ok(!!z0 && z0.anel && z0.anel.aditivo === true, 'anel usa blending aditivo (soma luz ao chão escuro, não vira cinza)');
  // fora da zona, o anel volta ao brilho calmo e o chip some
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona');
  rodarFrames(3);
  const zFora = teste.estadoZona();
  ok(!!zFora && !zFora.protegida, `fora da zona, sem proteção (dist=${zFora && zFora.distAgencia && zFora.distAgencia.toFixed(1)}u)`);
  ok(!!zFora && zFora.hud === 'none', `chip some fora da zona (hud=${zFora && zFora.hud})`);
  ok(!!zFora && zFora.anel && Math.abs(zFora.anel.opacidade - 0.55) < 0.02, `anel calmo fora da zona (opacidade=${zFora && zFora.anel && zFora.anel.opacidade.toFixed(2)}, esperado 0,55)`);
  ok(!!zFora && zFora.anel && zFora.anel.cor === 'ffc93c' && zFora.anel.aditivo === true, 'anel calmo continua dourado e aditivo fora da zona');
  // na Noite 2, um Comedor a 10u NÃO persegue o jogador protegido no
  // nascimento — o nascimento é seguro mesmo com o perigo por perto
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.moverComedorPerto(10), 'moverComedorPerto coloca um Comedor a 10u do nascimento');
  rodarFrames(5);
  const zNasc = teste.estadoZona();
  ok(!!zNasc && zNasc.comedores.length === 1 && !zNasc.comedores[0].perseguindo,
    `Comedor não persegue o jogador protegido no nascimento (perseguindo=${zNasc && zNasc.comedores[0] && zNasc.comedores[0].perseguindo})`);
  // fora da zona, a caçada começa como antes — a proteção é do lugar:
  // fora do anel, com ou sem sonhos na mochila, a caçada começa (o
  // jogador já sai do nascimento com a mochila cheia, pelo recarregamento
  // automático, então este também é o caso "carregado fora da zona")
  ok(teste.sairDaZona(), 'sairDaZona para começar a caçada fora dela');
  rodarFrames(2);
  ok(teste.moverComedorPerto(10), 'moverComedorPerto coloca um Comedor a 10u fora da zona');
  rodarFrames(5);
  const zCaca = teste.estadoZona();
  ok(!!zCaca && zCaca.comedores.length === 1 && zCaca.comedores[0].perseguindo,
    `Comedor persegue fora da zona, de mochila cheia (perseguindo=${zCaca && zCaca.comedores[0] && zCaca.comedores[0].perseguindo})`);
  // fugir para a zona quebra a perseguição: o Comedor perde o rastro
  // (sem contar fuga na névoa — não foi névoa) e a mensagem de estreia
  // da zona aparece no diário. O jogador entra na zona COM o Comedor a
  // 19u (ainda a perseguir): teleportar para o centro da Agência, 30u
  // longe, pararia a caçada por distância — a perseguição é por raio
  // (dist < 20u) e pararia com ou sem zona. A 19u, sem a zona a caçada
  // continua (o Comedor chega ao jogador só no frame ~48); com a zona,
  // o rastro se perde em 1,2s (~38 frames) — o check aos 42 frames pega
  // a janela entre os dois (prova de sensibilidade 2026-12-08).
  const diarioAntes = diarioMsg.length;
  ok(teste.moverJogador(-41, 6, -13), 'moverJogador leva o jogador para dentro da zona (11u da Agência)');
  ok(teste.moverComedorPerto(19), 'moverComedorPerto recoloca o Comedor a 19u do jogador na zona');
  rodarFrames(42);
  const zQuebra = teste.estadoZona();
  ok(!!zQuebra && zQuebra.comedores.length === 1 && !zQuebra.comedores[0].perseguindo,
    `Comedor perde o rastro dentro da zona (perseguindo=${zQuebra && zQuebra.comedores[0] && zQuebra.comedores[0].perseguindo})`);
  ok(!!zQuebra && zQuebra.avisada, 'mensagem de estreia da zona tocou ao quebrar a perseguição');
  ok(diarioMsg.slice(diarioAntes).some(m => m.texto.includes('Zona segura')),
    'diário registra a mensagem da zona segura');
  // a fuga é da zona, não da Bolha: o Comedor perde o rastro voando
  // até onde viu o jogador pela última vez (fora da zona) — ele nem
  // chega perto do jogador, então a Bolha não pode ter estourado aqui
  ok(!diarioMsg.slice(diarioAntes).some(m => m.texto.includes('Bolha')),
    'a fuga não gastou a Bolha (o Comedor nem chegou perto do jogador)');
  ok(teste.estadoNuvens().fugas === 0, `a zona não conta fuga na névoa (fugas=${teste.estadoNuvens().fugas})`);
  // protegido e com o Comedor colado (2u), não há roubo — nem o susto
  // da mochila vazia: a zona é refúgio de verdade (o Comedor é
  // recolocado a cada 5 frames, porque em patrulha ele se afasta)
  const diarioRoubo = diarioMsg.length;
  for (let i = 0; i < 6; i++) { teste.moverComedorPerto(2); rodarFrames(5); }
  ok(!diarioMsg.slice(diarioRoubo).some(m => m.texto.includes('roubou') || m.texto.includes('mochila estava vazia')),
    'nenhum roubo na zona com o Comedor colado (o diário não registra roubo)');
  const zColado = teste.estadoZona();
  ok(!!zColado && zColado.comedores.length === 1 && !zColado.comedores[0].perseguindo,
    `Comedor colado não persegue na zona (perseguindo=${zColado && zColado.comedores[0] && zColado.comedores[0].perseguindo})`);
  // com a mochila cheia, a proteção continua valendo dentro da zona —
  // o refúgio é do lugar, não da mochila (a mochila enche sozinha ao
  // chegar na Agência, então exigir mochila vazia não protegeria ninguém)
  ok(teste.carregarMochila() > 0, 'carregarMochila confirma a mochila cheia na Agência');
  rodarFrames(2);
  const zCheia = teste.estadoZona();
  ok(!!zCheia && zCheia.protegida && zCheia.mochila > 0, `mochila cheia continua protegida na Agência (mochila=${zCheia && zCheia.mochila})`);
  ok(!!zCheia && zCheia.hud === 'inline', `chip fica aceso com a mochila cheia (hud=${zCheia && zCheia.hud})`);
  // mas basta sair do anel com a mochila cheia para a caçada começar —
  // a proteção acaba na borda, não no carregamento
  ok(teste.sairDaZona(), 'sairDaZona com a mochila cheia');
  rodarFrames(2);
  ok(teste.moverComedorPerto(10), 'moverComedorPerto coloca um Comedor a 10u do jogador carregado fora da zona');
  rodarFrames(5);
  const zCacaCheia = teste.estadoZona();
  ok(!!zCacaCheia && zCacaCheia.comedores.length === 1 && zCacaCheia.comedores[0].perseguindo,
    `Comedor persegue o jogador carregado fora da zona (perseguindo=${zCacaCheia && zCacaCheia.comedores[0] && zCacaCheia.comedores[0].perseguindo})`);
  // fugir para a zona com a mochila cheia também quebra a perseguição
  // (a fuga para a base é o uso real da zona — e a mensagem de estreia
  // não se repete: uma só vez por sessão). Como na primeira fuga, o
  // jogador entra na zona com o Comedor a 19u — só a zona pode quebrar
  // a caçada daqui; o check é aos 42 frames, na mesma janela.
  ok(teste.moverJogador(-41, 6, -13), 'moverJogador leva o jogador carregado para dentro da zona');
  ok(teste.moverComedorPerto(19), 'moverComedorPerto recoloca o Comedor a 19u do jogador carregado na zona');
  rodarFrames(42);
  const zQuebra2 = teste.estadoZona();
  ok(!!zQuebra2 && zQuebra2.comedores.length === 1 && !zQuebra2.comedores[0].perseguindo,
    `segunda perseguição também se quebra na zona, de mochila cheia (perseguindo=${zQuebra2 && zQuebra2.comedores[0] && zQuebra2.comedores[0].perseguindo})`);
  // a noite nova volta a nascer protegida (o estado da zona é por noite)
  teste.novaNoite(1);
  rodarFrames(3);
  const zNova = teste.estadoZona();
  ok(!!zNova && zNova.protegida, 'noite nova: nascimento protegido de novo');
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🌆 Limite do voo: a borda do bairro se lê no mundo (Missão 02, Fase F, 2026-12-08) ----------
// O jogador voava até o vazio lilás sem barreira, aviso ou retorno — o
// clamp existe (x ±68, z ±46) mas é invisível, e o 4º teste real viu o
// jogador parar no nada sem entender por quê. Agora o retângulo do clamp
// tem uma borda luminosa no chão (4 faixas aditivas âmbar, no mesmo
// idioma do anel da zona segura), que brilha mais perto da borda, e o
// clamp avisa uma vez por aproximação quando segura o jogador.
ok(!!LIMITE_VOO, 'config LIMITE_VOO existe em sonhos.js');
ok(!!LIMITE_VOO && LIMITE_VOO.cor === '#ffb45c' && LIMITE_VOO.largura === 1.2 && LIMITE_VOO.opacidadeBase === 0.30 && LIMITE_VOO.opacidadePerto === 0.65 && LIMITE_VOO.raioProximidade === 10 && LIMITE_VOO.avisoRearme === 6,
  `LIMITE_VOO: cor=${LIMITE_VOO && LIMITE_VOO.cor}, largura=${LIMITE_VOO && LIMITE_VOO.largura}, base=${LIMITE_VOO && LIMITE_VOO.opacidadeBase}, perto=${LIMITE_VOO && LIMITE_VOO.opacidadePerto}, raio=${LIMITE_VOO && LIMITE_VOO.raioProximidade}, rearme=${LIMITE_VOO && LIMITE_VOO.avisoRearme}`);
ok(!!LIMITE_VOO && typeof LIMITE_VOO.msg === 'string' && LIMITE_VOO.msg.includes('bairro termina aqui'),
  `LIMITE_VOO: o aviso diz que o bairro termina aqui (msg=${LIMITE_VOO && LIMITE_VOO.msg})`);
if (teste) {
  // a contagem do aviso usa o diário de mensagens (a linha única de #msg
  // é reescrita por vários sistemas — o diário registra cada escrita).
  // O diário E o contador de sons são globais na sessão (seções
  // anteriores já podem ter encostado na borda), então tudo aqui mede o
  // DELTA a partir do início desta seção, nunca o zero absoluto — o
  // mesmo padrão da seção do farejo.
  const diarioAntesLimite = diarioMsg.length;
  const contarAvisosLimite = () => diarioMsg.slice(diarioAntesLimite).filter(m => m.texto.includes('bairro termina aqui')).length;
  const avisosAntesLimite = teste.estadoLimite().avisos;
  // a noite começa longe de todas as bordas: as 4 faixas nascem discretas
  teste.novaNoite(1);
  rodarFrames(5);
  const l0 = teste.estadoLimite();
  ok(!!l0 && l0.x === 68 && l0.z === 46, `limites do voo: x=±${l0 && l0.x}, z=±${l0 && l0.z} (esperado 68/46)`);
  ok(!!l0 && l0.bordas.length === 4, `4 faixas na borda (bordas=${l0 && l0.bordas.length})`);
  ok(!!l0 && l0.bordas.map(b => b.lado).sort().join(',') === 'leste,norte,oeste,sul',
    `as 4 faixas cobrem os 4 lados (lados=${l0 && l0.bordas.map(b => b.lado).sort().join(',')})`);
  ok(!!l0 && l0.bordas.length === 4 && l0.bordas.every(b => b.cor === 'ffb45c' && b.aditivo === true),
    'faixas âmbar e aditivas (o mesmo idioma do anel da zona segura)');
  ok(!!l0 && l0.bordas.length === 4 && l0.bordas.every(b => Math.abs(b.opacidade - 0.30) < 0.01),
    `faixas discretas longe da borda (opacidades=${l0 && l0.bordas.map(b => b.opacidade.toFixed(2)).join('/')}, esperado 0,30)`);
  const norte0 = l0.bordas.find(b => b.lado === 'norte');
  const sul0 = l0.bordas.find(b => b.lado === 'sul');
  const leste0 = l0.bordas.find(b => b.lado === 'leste');
  const oeste0 = l0.bordas.find(b => b.lado === 'oeste');
  ok(!!norte0 && Math.abs(norte0.z - 46) < 0.01 && Math.abs(norte0.x) < 0.01, `faixa norte em z=+46 (x=${norte0 && norte0.x}, z=${norte0 && norte0.z})`);
  ok(!!sul0 && Math.abs(sul0.z + 46) < 0.01 && Math.abs(sul0.x) < 0.01, `faixa sul em z=−46 (x=${sul0 && sul0.x}, z=${sul0 && sul0.z})`);
  ok(!!leste0 && Math.abs(leste0.x - 68) < 0.01 && Math.abs(leste0.z) < 0.01, `faixa leste em x=+68 (x=${leste0 && leste0.x}, z=${leste0 && leste0.z})`);
  ok(!!oeste0 && Math.abs(oeste0.x + 68) < 0.01 && Math.abs(oeste0.z) < 0.01, `faixa oeste em x=−68 (x=${oeste0 && oeste0.x}, z=${oeste0 && oeste0.z})`);
  // perto da borda norte, SÓ a faixa norte brilha — a opacidade segue a
  // proximidade medida (0,30 + 0,35 × (1 − dist/10)), como a Luz do Sonho
  ok(teste.moverJogador(0, 5, 40), 'moverJogador leva o jogador para perto da borda norte');
  rodarFrames(3);
  const lPerto = teste.estadoLimite();
  const nPerto = lPerto.bordas.find(b => b.lado === 'norte');
  ok(!!nPerto && nPerto.distancia > 0 && nPerto.distancia < 10,
    `jogador a ${nPerto && nPerto.distancia.toFixed(1)}u da borda norte (dentro do raio de proximidade 10u)`);
  const espPerto = nPerto ? 0.30 + 0.35 * (1 - nPerto.distancia / 10) : null;
  ok(!!nPerto && espPerto !== null && Math.abs(nPerto.opacidade - espPerto) < 0.02,
    `faixa norte brilha perto (opacidade=${nPerto && nPerto.opacidade.toFixed(2)}, esperado ${espPerto !== null ? espPerto.toFixed(2) : '?' } a ${nPerto && nPerto.distancia.toFixed(1)}u)`);
  ok(!!lPerto && lPerto.bordas.filter(b => b.lado !== 'norte').length === 3 && lPerto.bordas.filter(b => b.lado !== 'norte').every(b => Math.abs(b.opacidade - 0.30) < 0.01),
    'as outras 3 faixas continuam discretas (só a borda perto brilha)');
  // a pausa congela as faixas no brilho que tinham
  elementos['btn-pausa'].onclick();
  rodarFrames(5);
  const lPausa = teste.estadoLimite();
  const nPausa = lPausa && lPausa.bordas.find(b => b.lado === 'norte');
  ok(!!nPausa && !!nPerto && Math.abs(nPausa.opacidade - nPerto.opacidade) < 0.01,
    `pausa congela o brilho da borda (opacidade=${nPausa && nPausa.opacidade.toFixed(2)}, esperado ${nPerto && nPerto.opacidade.toFixed(2)})`);
  // na pausa, nem o teletransporte além da borda avisa — o mundo está congelado
  ok(teste.voarAteLimite('norte'), 'voarAteLimite teleporta além da borda norte mesmo pausado');
  rodarFrames(3);
  ok(contarAvisosLimite() === 0, 'nenhum aviso de borda na pausa (o mundo está congelado)');
  elementos['btn-pausa-continuar'].onclick();
  // ao retomar, o clamp segura na borda e o aviso toca uma vez
  rodarFrames(2);
  const lEncosta = teste.estadoLimite();
  ok(!!lEncosta && lEncosta.noLimite, `clamp segura na borda ao retomar (noLimite=${lEncosta && lEncosta.noLimite}, dist=${lEncosta && lEncosta.distMaisPerto})`);
  ok(!!lEncosta && Math.abs(lEncosta.distMaisPerto) < 0.01, `jogador parado exatamente na borda (dist=${lEncosta && lEncosta.distMaisPerto})`);
  ok(contarAvisosLimite() === 1, `aviso "O bairro termina aqui" tocou 1 vez (diário=${contarAvisosLimite()})`);
  ok(!!lEncosta && lEncosta.avisos - avisosAntesLimite === 1, `som do aviso contou 1 vez (avisos=${lEncosta && lEncosta.avisos}, delta=${lEncosta && lEncosta.avisos - avisosAntesLimite})`);
  ok(!!lEncosta && lEncosta.avisado, 'avisado=true depois do aviso');
  // parado na borda, o aviso NÃO se repete (uma vez por aproximação)
  rodarFrames(10);
  ok(contarAvisosLimite() === 1, `aviso não se repete parado na borda (diário=${contarAvisosLimite()})`);
  ok(teste.estadoLimite().avisos - avisosAntesLimite === 1, `som não se repete parado na borda (avisos=${teste.estadoLimite().avisos}, delta=${teste.estadoLimite().avisos - avisosAntesLimite})`);
  // afastar 6u+ rearma: a próxima aproximação avisa de novo
  ok(teste.moverJogador(0, 5, 30), 'moverJogador afasta o jogador 16u da borda');
  rodarFrames(3);
  ok(!teste.estadoLimite().avisado, 'afastar 16u rearma o aviso (avisado=false)');
  ok(teste.voarAteLimite('norte'), 'voarAteLimite de novo para o norte');
  rodarFrames(2);
  ok(contarAvisosLimite() === 2, `segunda aproximação avisa de novo (diário=${contarAvisosLimite()})`);
  ok(teste.estadoLimite().avisos - avisosAntesLimite === 2, `segundo aviso contou no som (avisos=${teste.estadoLimite().avisos}, delta=${teste.estadoLimite().avisos - avisosAntesLimite})`);
  // com sons desligados, o aviso continua visual, mas o som não conta
  ok(teste.moverJogador(0, 5, 30), 'afasta para rearmar com sons desligados');
  rodarFrames(3);
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  ok(teste.voarAteLimite('sul'), 'voarAteLimite para o sul com sons desligados');
  rodarFrames(2);
  ok(contarAvisosLimite() === 3, `aviso visual continua com sons desligados (diário=${contarAvisosLimite()})`);
  ok(teste.estadoLimite().avisos - avisosAntesLimite === 2, `som não conta com sons desligados (avisos=${teste.estadoLimite().avisos}, delta=${teste.estadoLimite().avisos - avisosAntesLimite})`);
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // o clamp segura nas outras duas bordas (o aviso não toca aqui: o
  // teletransporte direto para além da borda não passa 6u por dentro,
  // então não rearma — o check é só o clamp segurando)
  ok(teste.voarAteLimite('leste'), 'voarAteLimite para o leste');
  rodarFrames(2);
  const lLeste = teste.estadoLimite();
  ok(!!lLeste && lLeste.noLimite && Math.abs(lLeste.distMaisPerto) < 0.01, `clamp segura no leste (dist=${lLeste && lLeste.distMaisPerto})`);
  ok(teste.voarAteLimite('oeste'), 'voarAteLimite para o oeste');
  rodarFrames(2);
  const lOeste = teste.estadoLimite();
  ok(!!lOeste && lOeste.noLimite && Math.abs(lOeste.distMaisPerto) < 0.01, `clamp segura no oeste (dist=${lOeste && lOeste.distMaisPerto})`);
  // censo: as 4 faixas somam 4 meshes e a Noite 4 continua abaixo do teto
  teste.novaNoite(4);
  rodarFrames(5);
  const censoLim = teste.estadoMeshes();
  ok(!!censoLim && censoLim.total < 900, `censo Noite 4 com as 4 faixas: total ${censoLim && censoLim.total} (< 900)`);
  ok(!!censoLim && censoLim.visiveis < 900, `censo Noite 4 com as 4 faixas: visíveis ${censoLim && censoLim.visiveis} (< 900)`);
  // a ajuda do menu explica a borda
  ok(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8').includes('borda dourada'),
    'a ajuda do menu explica a borda dourada do bairro');
  // a mudança viaja nos standalones
  const stL = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffL = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stL.includes('LIMITE_VOO') && stL.includes('criarLimiteVoo'), 'standalone.html com a borda do limite do voo');
  ok(stOffL.includes('LIMITE_VOO') && stOffL.includes('criarLimiteVoo'), 'standalone-offline.html com a borda do limite do voo');
  // volta para a Noite 1: as seções seguintes esperam começar nela
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- 🪟 Placa na janela: o rótulo marca a casa certa (Missão 02, Fase F, 2026-12-08) ----------
// O rótulo flutuava sobre o telhado (altura + 6,3u) e, visto de lado,
// aparecia por cima da casa vizinha — o jogador voava até a casa que o
// rótulo parecia marcar e a entrega não valia (achado do 4º teste real).
// Agora a placa mora na fachada, 1,6u acima da janela de entrega e 0,6u
// à frente dela, e não balança com o orbe: o orbe e o anel continuam no
// alto, marcando a casa de longe e por trás.
ok(!!PLACA, 'config PLACA existe em sonhos.js');
ok(!!PLACA && PLACA.acimaJanela === 1.6 && PLACA.afastamento === 0.6,
  `PLACA: acimaJanela=${PLACA && PLACA.acimaJanela}, afastamento=${PLACA && PLACA.afastamento} (esperado 1,6/0,6)`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const pl0 = teste.estadoPlacas();
  ok(!!pl0 && pl0.length === 3, `Noite 1 tem 3 placas (placas=${pl0 && pl0.length})`);
  // a placa está na fachada da casa certa: mesmo x da janela, 1,6u acima
  // dela e 0,6u à frente (fora da parede, fora do beiral)
  ok(!!pl0 && pl0.every(p => p.placa && Math.abs(p.placa.x - p.janela.x) < 0.01),
    'toda placa está no x da janela da casa dela');
  ok(!!pl0 && pl0.every(p => p.placa && Math.abs(p.placa.y - (p.janela.y + 1.6)) < 0.05),
    `toda placa está 1,6u acima da janela (ys=${pl0 && pl0.map(p => p.placa && p.placa.y.toFixed(2)).join('/')})`);
  ok(!!pl0 && pl0.every(p => p.placa && Math.abs(p.placa.z - (p.janela.z + p.frente * 0.6)) < 0.05),
    `toda placa está 0,6u à frente da janela (zs=${pl0 && pl0.map(p => p.placa && p.placa.z.toFixed(2)).join('/')})`);
  // a placa está ABAIXO do telhado: ela nunca mais flutua no céu sobre
  // a casa vizinha — o topo da casa é o limite de cima dela
  ok(!!pl0 && pl0.every(p => p.placa && p.placa.y < p.topo),
    `toda placa está abaixo do telhado da casa dela (placa/topo=${pl0 && pl0.map(p => `${p.placa && p.placa.y.toFixed(1)}/${p.topo.toFixed(1)}`).join(' ')})`);
  // ... e dentro da coluna da casa: no x, dentro da largura dela, e na
  // frente da fachada — de qualquer ângulo, a placa tem a casa dela
  // como fundo, nunca o céu sobre a vizinha
  ok(!!pl0 && pl0.every(p => p.placa && Math.abs(p.placa.x - p.janela.x) <= p.largura / 2),
    'toda placa está dentro da largura da casa dela');
  ok(!!pl0 && pl0.every(p => p.placa && Math.abs(p.placa.z - (p.janela.z - p.frente * 4.6)) > 4.0),
    'toda placa está fora da parede da frente (além da fachada, não dentro da casa)');
  // a placa NÃO balança com o orbe: ao longo de 60 frames o grupo sobe
  // e desce e a placa continua no mesmo y do mundo
  const ysAntesPlaca = pl0.map(p => p.placa.y);
  let grupoMin = Infinity, grupoMax = -Infinity;
  for (let f = 0; f < 60; f++) {
    rodarFrames(1);
    teste.estadoPlacas().forEach(q => { grupoMin = Math.min(grupoMin, q.grupoY); grupoMax = Math.max(grupoMax, q.grupoY); });
  }
  const pl1 = teste.estadoPlacas();
  ok(!!pl1 && pl1.every((p, i) => p.placa && Math.abs(p.placa.y - ysAntesPlaca[i]) < 0.01),
    `a placa fica parada no mundo (ys=${pl1 && pl1.map(p => p.placa && p.placa.y.toFixed(2)).join('/')})`);
  ok(grupoMax - grupoMin > 0.1,
    `o grupo balançou de verdade no mesmo trecho (grupo ${grupoMin.toFixed(2)}–${grupoMax.toFixed(2)}) — a placa não acompanhou`);
  // o texto da placa não mudou: o nome do sonho continua nela
  ok(!!pl1 && pl1.every(p => typeof p.texto === 'string' && p.texto.length > 0),
    `toda placa continua com o nome do sonho (textos=${pl1 && pl1.map(p => p.texto).join(' | ')})`);
  // censo: 0 meshes novas — a placa só mudou de lugar
  const censoPlaca = teste.estadoMeshes();
  ok(!!censoPlaca && censoPlaca.total < 900, `censo Noite 1 com as placas na janela: total ${censoPlaca && censoPlaca.total} (< 900)`);
  // a mudança viaja nos standalones
  const stP = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffP = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stP.includes('PLACA') && stP.includes('placaLocalY'), 'standalone.html com a placa na janela');
  ok(stOffP.includes('PLACA') && stOffP.includes('placaLocalY'), 'standalone-offline.html com a placa na janela');
  // a ajuda do menu explica onde fica a placa
  ok(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8').includes('placa com o nome do sonho fica na fachada'),
    'a ajuda do menu explica que a placa fica na fachada, acima da janela');
  // volta para a Noite 1: as seções seguintes esperam começar nela
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Noite de Lua Cheia: Noite 4 e ondas múltiplas de 4 ----------
ok(!!LUA_CHEIA, 'config LUA_CHEIA existe em sonhos.js');
ok(!!LUA_CHEIA && LUA_CHEIA.bonus === 1.5, `LUA_CHEIA: bonus=${LUA_CHEIA && LUA_CHEIA.bonus} (esperado 1.5, entregas +50%)`);
ok(!!LUA_CHEIA && LUA_CHEIA.velComedor === 1.1, `LUA_CHEIA: velComedor=${LUA_CHEIA && LUA_CHEIA.velComedor} (esperado 1.1, Comedores 10% mais rápidos)`);
ok(!!LUA_CHEIA && LUA_CHEIA.aCadaOnda === 4, `LUA_CHEIA: aCadaOnda=${LUA_CHEIA && LUA_CHEIA.aCadaOnda} (esperado 4)`);
ok(!!LUA_CHEIA && LUA_CHEIA.escalaLua === 1.6, `LUA_CHEIA: escalaLua=${LUA_CHEIA && LUA_CHEIA.escalaLua} (esperado 1.6)`);
ok(!!LUA_CHEIA && LUA_CHEIA.luzLua === 1.25, `LUA_CHEIA: luzLua=${LUA_CHEIA && LUA_CHEIA.luzLua} (esperado 1.25)`);
ok(Save.padrao().estatisticas.luasCheias === 0, `save padrão: luas cheias zeradas (luasCheias=${Save.padrao().estatisticas.luasCheias})`);
if (teste) {
  teste.zerarEstatisticas();
  // Noite 2 (1 Comedor, sem lua cheia): linha de base da velocidade
  teste.novaNoite(2);
  rodarFrames(5);
  const lua2 = teste.estadoLuaCheia();
  ok(!!lua2 && !lua2.ativa, `Noite 2: sem lua cheia (ativa=${lua2 && lua2.ativa})`);
  ok(!!lua2 && lua2.escalaLua === 1, `Noite 2: lua tamanho normal (escalaLua=${lua2 && lua2.escalaLua})`);
  ok(!!lua2 && Math.abs(lua2.luzLua - 0.6) < 0.001, `Noite 2: luz da lua fraca com chuva (luzLua=${lua2 && lua2.luzLua}, esperado 0.6 — a chuva enfraquece a lua)`);
  ok(!!lua2 && lua2.hud === 'none', `Noite 2: chip 🌕 escondido (display=${lua2 && lua2.hud})`);
  ok(!!lua2 && Math.abs(lua2.velPerseguicao - 10.6) < 0.01, `Noite 2: velocidade de perseguição normal (velPerseguicao=${lua2 && lua2.velPerseguicao}, esperado 10.6)`);
  // o Comedor persegue o jogador: mede o deslocamento horizontal em 20 frames
  const medirPerseguicao = () => {
    // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no
    // nascimento (mochila vazia na Agência) — a perseguição que se mede
    // aqui precisa começar fora da zona (a medição é do deslocamento do
    // Comedor, que não depende de onde o jogador está)
    teste.sairDaZona();
    teste.moverComedorPerto(15);
    rodarFrames(2);
    const a = teste.estadoNuvens().comedores[0];
    rodarFrames(20);
    const b = teste.estadoNuvens().comedores[0];
    return Math.hypot(b.x - a.x, b.z - a.z);
  };
  const dNormal = medirPerseguicao();
  ok(dNormal > 3, `Comedor persegue na noite normal (deslocamento=${dNormal.toFixed(2)}u em 20 frames)`);
  // Noite 4: lua cheia — a mensagem de abertura avisa na hora (antes
  // dos frames, porque o recarregamento da mochila reescreve o balão)
  teste.novaNoite(4);
  ok(String(teste.estadoLuaCheia().msg).includes('Lua Cheia'),
    `abertura da Noite 4 avisa a lua cheia (msg=${teste.estadoLuaCheia().msg})`);
  rodarFrames(5);
  const lua4 = teste.estadoLuaCheia();
  ok(!!lua4 && lua4.ativa, `Noite 4: lua cheia ativa (ativa=${lua4 && lua4.ativa})`);
  ok(!!lua4 && lua4.escalaLua === 1.6, `Noite 4: lua maior no céu (escalaLua=${lua4 && lua4.escalaLua}, esperado 1.6)`);
  ok(!!lua4 && Math.abs(lua4.luzLua - 0.75) < 0.001, `Noite 4: luz da lua mais forte mesmo com chuva (luzLua=${lua4 && lua4.luzLua}, esperado 0.75 = 0.6 x 1.25)`);
  ok(!!lua4 && lua4.ceu === '#141c48', `Noite 4: céu mais claro (ceu=${lua4 && lua4.ceu}, esperado #141c48)`);
  ok(!!lua4 && lua4.hud === 'inline', `Noite 4: chip 🌕 visível no HUD (display=${lua4 && lua4.hud})`);
  ok(!!lua4 && Math.abs(lua4.velPerseguicao - 11.66) < 0.01, `Noite 4: perseguição 10% mais rápida (velPerseguicao=${lua4 && lua4.velPerseguicao}, esperado 11.66)`);
  ok(!!lua4 && Math.abs(lua4.velPatrulha - 6.05) < 0.01, `Noite 4: patrulha 10% mais rápida (velPatrulha=${lua4 && lua4.velPatrulha}, esperado 6.05)`);
  ok(!!teste.estadoNoite().luaCheia, `estadoNoite marca luaCheia na Noite 4 (luaCheia=${teste.estadoNoite().luaCheia})`);
  // o Comedor cobre mais chão na lua cheia (mesmos 20 frames, mesma distância inicial)
  const dLua = medirPerseguicao();
  ok(dLua > dNormal * 1.05, `Comedor mais rápido na lua cheia (deslocamento=${dLua.toFixed(2)}u vs ${dNormal.toFixed(2)}u normal, esperado +5% ou mais)`);
  // entrega na lua cheia vale 50% a mais (15 na 1ª metade da noite x1.5 = 22.5 -> 23)
  teste.limparDourado();
  teste.limparRelampago();
  teste.limparEspecial();
  const entLua = teste.entregarPrimeira();
  ok(!!entLua && entLua.ganho === 23, `entrega na lua cheia vale +50% (ganho=${entLua && entLua.ganho}, esperado 23)`);
  // completar a Noite 4: resumo marca a lua cheia e a estatística conta 1
  for (let k = 0; k < 7; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('Lua Cheia'),
    `resumo do fim de noite marca a lua cheia (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(teste.estadoEstatisticas().luasCheias === 1,
    `estatísticas: 1 noite de lua cheia (luasCheias=${teste.estadoEstatisticas().luasCheias})`);
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-luas'].textContent) === '1',
    `estat-luas: ${elementos['estat-luas'].textContent} (esperado 1)`);
  elementos['btn-estatisticas-voltar'].click();
  // Noite Infinita: onda 1 sem lua cheia, onda 4 com lua cheia
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(!teste.estadoLuaCheia().ativa, `onda 1 da Infinita: sem lua cheia (ativa=${teste.estadoLuaCheia().ativa})`);
  ok(teste.irParaOndaInfinita(4), 'irParaOndaInfinita(4) pula para a onda 4');
  rodarFrames(5);
  const luaO4 = teste.estadoLuaCheia();
  ok(!!luaO4 && luaO4.ativa, `onda 4 da Infinita: lua cheia (ativa=${luaO4 && luaO4.ativa})`);
  ok(!!luaO4 && luaO4.escalaLua === 1.6, `onda 4: lua maior no céu (escalaLua=${luaO4 && luaO4.escalaLua})`);
  ok(!!luaO4 && luaO4.hud === 'inline', `onda 4: chip 🌕 visível no HUD (display=${luaO4 && luaO4.hud})`);
  // completar a onda 4 conta mais uma lua cheia nas estatísticas
  for (let k = 0; k < 8; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  ok(teste.estadoEstatisticas().luasCheias === 2,
    `onda 4 completa: 2 luas cheias no total (luasCheias=${teste.estadoEstatisticas().luasCheias})`);
  // fim da corrida e volta ao menu: a lua volta ao normal
  teste.forcarTempo(0.05);
  rodarFrames(5);
  teste.voltarMenu();
  rodarFrames(3);
  const luaMenu = teste.estadoLuaCheia();
  ok(!!luaMenu && !luaMenu.ativa, `menu: sem lua cheia (ativa=${luaMenu && luaMenu.ativa})`);
  ok(!!luaMenu && luaMenu.escalaLua === 1, `menu: lua volta ao tamanho normal (escalaLua=${luaMenu && luaMenu.escalaLua})`);
  ok(!!luaMenu && Math.abs(luaMenu.luzLua - 0.85) < 0.001, `menu: luz da lua volta ao normal (luzLua=${luaMenu && luaMenu.luzLua})`);
  ok(!!luaMenu && luaMenu.hud === 'none', `menu: chip 🌕 escondido (display=${luaMenu && luaMenu.hud})`);
  teste.novaNoite(1);
  rodarFrames(3);
}

// ---------- Anéis de Sonho: atravessar paga ⭐, enche o turbo e emenda cadeia ----------
// ideia da pesquisa de anéis de velocidade e precisão no voo (PolyGuild
// Adventurers: "Speed Rings: glide challenges and speed rings to grant
// temporary boosts and reward precision flying"; Cloudpost Pilot: anéis
// de lanterna no céu para atravessar voando).
ok(!!ANEIS, 'config ANEIS existe em sonhos.js');
ok(!!ANEIS && ANEIS.quantidade === 4, `ANEIS: quantidade=${ANEIS && ANEIS.quantidade} (esperado 4)`);
ok(!!ANEIS && ANEIS.recompensa === 2, `ANEIS: recompensa=${ANEIS && ANEIS.recompensa} ⭐ (esperado 2)`);
ok(!!ANEIS && ANEIS.raio === 3.2, `ANEIS: raio=${ANEIS && ANEIS.raio} (esperado 3,2)`);
ok(!!ANEIS && ANEIS.altura.join(',') === '5,18', `ANEIS: altura=${ANEIS && ANEIS.altura} (esperado 5,18)`);
ok(!!ANEIS && ANEIS.cadeiaJanela === 8000, `ANEIS: janela da cadeia=${ANEIS && ANEIS.cadeiaJanela}ms (esperado 8000)`);
ok(!!ANEIS && ANEIS.bonusCadeia === 1, `ANEIS: bônus por nível de cadeia=${ANEIS && ANEIS.bonusCadeia} ⭐ (esperado 1)`);
ok(!!ANEIS && ANEIS.maxCadeia === 5, `ANEIS: teto da cadeia=${ANEIS && ANEIS.maxCadeia} (esperado 5)`);
ok(!!ANEIS && ANEIS.respawn.join(',') === '8000,12000', `ANEIS: respawn=${ANEIS && ANEIS.respawn}ms (esperado 8000,12000)`);
ok(Save.padrao().estatisticas.aneis === 0, `save padrão: anéis zerados (aneis=${Save.padrao().estatisticas.aneis})`);
{
  const chaveSave = 'entregadorSonhosSaveV2';
  const brutoAtual = localStorage.getItem(chaveSave);
  localStorage.setItem(chaveSave, JSON.stringify({ moedas: 41,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, noite: 2 }));
  const antigo = Save.load();
  ok(!!antigo && antigo.estatisticas.aneis === 0 && antigo.moedas === 41,
    `migração: save antigo ganha anéis zerados sem perder moedas (moedas=${antigo && antigo.moedas})`);
  if (brutoAtual === null) localStorage.removeItem(chaveSave);
  else localStorage.setItem(chaveSave, brutoAtual);
}
if (teste) {
  // a noite começa com 4 anéis no céu, espalhados e ao alcance do voo
  teste.novaNoite(1);
  rodarFrames(5);
  const a0 = teste.estadoAneis();
  ok(!!a0 && a0.ativos === 4, `noite começa com 4 anéis (ativos=${a0 && a0.ativos})`);
  ok(!!a0 && a0.coletados === 0, `nenhum anel coletado no início (coletados=${a0 && a0.coletados})`);
  ok(!!a0 && a0.cadeia === 0, `sem cadeia no início (cadeia=${a0 && a0.cadeia})`);
  // o balanço de ±0,6u no y pode levar o centro do anel um fio para
  // fora da faixa 5–18 em que ele nasce — a faixa do teste cobre isso
  ok(!!a0 && a0.posicoes.every(p => Math.abs(p.x) <= 55 && Math.abs(p.z) <= 38 && p.y >= 4 && p.y <= 19),
    `anéis dentro dos limites do céu (x ±55, z ±38, y 5–18 + balanço)`);
  ok(!!a0 && a0.posicoes.every((p, i) => a0.posicoes.every((q, j) => i >= j || Math.hypot(p.x - q.x, p.z - q.z) > 10)),
    `anéis espalhados uns dos outros (sem dois colados)`);
  // os anéis nascem longe dos outros elementos do céu — cada alvo é
  // uma decisão de rota separada, sem coleta dupla sem querer
  const fragPos = teste.estadoFragmentos().posicoes;
  const corrPos = teste.estadoCorrentes().posicoes;
  const nuvPos = teste.estadoNuvens().posicoes;
  ok(!!a0 && a0.posicoes.every(p => fragPos.every(f => Math.hypot(p.x - f.x, p.y - f.y, p.z - f.z) > 5)),
    `anéis longe dos fragmentos (sem coleta dupla)`);
  ok(!!a0 && a0.posicoes.every(p => corrPos.every(c => Math.hypot(p.x - c.x, p.z - c.z) > 7)),
    `anéis longe das correntes (sem coleta no meio da cavalgada)`);
  ok(!!a0 && a0.posicoes.every(p => nuvPos.every(n => Math.hypot(p.x - n.x, p.z - n.z) > 8)),
    `anéis longe das nuvens (sem coleta ao se esconder)`);
  // o minimapa mostra os 4 anéis como argolinhas douradas e o HUD NÃO
  // mostra o chip em 💍 0 — o contador só aparece depois do primeiro
  // anel atravessado (HUD enxugado, Missão 02 Fase B)
  ok(teste.estadoMinimapa().aneis === 4, `minimapa mostra os 4 anéis (aneis=${teste.estadoMinimapa().aneis})`);
  ok(!!a0 && a0.hud === 'none',
    `chip do anel escondido com 0 coletados (hud=${a0 && a0.hud})`);
  // atravessar um anel: +2 ⭐, popup dourado, turbo cheio e chip vira 💍 1
  teste.definirStamina(0.2);
  const moedasAntes = teste.estadoAneis().moedas;
  ok(teste.voarAteAnel(), 'voarAteAnel leva o jogador para dentro do anel');
  rodarFrames(5);
  const a1 = teste.estadoAneis();
  ok(!!a1 && a1.coletados === 1, `1 anel atravessado na noite (coletados=${a1 && a1.coletados})`);
  ok(!!a1 && a1.moedas === moedasAntes + 2, `anel vale +2 ⭐ (moedas ${moedasAntes} -> ${a1 && a1.moedas})`);
  ok(!!a1 && a1.totalEstatisticas >= 1, `estatística de anéis soma (total=${a1 && a1.totalEstatisticas})`);
  ok(!!a1 && a1.stamina === 1, `anel enche o turbo na hora (stamina=${a1 && a1.stamina})`);
  const pqA = teste.estadoPopup();
  ok(!!pqA && pqA.ultimo && pqA.ultimo.texto === '+2 ⭐', `popup do anel "+2 ⭐" (texto=${pqA && pqA.ultimo && pqA.ultimo.texto})`);
  ok(!!pqA && pqA.ultimo && pqA.ultimo.classe === 'anel', `popup do anel tem classe anel (classe=${pqA && pqA.ultimo && pqA.ultimo.classe})`);
  ok(String(elementos['msg'].textContent).includes('Anel de sonho') && String(elementos['msg'].textContent).includes('turbo cheio'),
    `mensagem do anel fala do turbo cheio (msg=${elementos['msg'].textContent})`);
  ok(!!a1 && a1.hud === 'inline' && a1.hudTexto === '💍 1', `chip do HUD aparece com 💍 1 (hud=${a1 && a1.hud}, texto=${a1 && a1.hudTexto})`);
  // o anel coletado some e outro renasce em outro lugar do céu após 8–12s
  ok(!!a1 && a1.ativos === 3, `anel some ao ser atravessado (ativos=${a1 && a1.ativos})`);
  ok(!!a1 && a1.proximoEm >= 7000 && a1.proximoEm <= 12000,
    `próximo anel nasce em 8–12s (proximoEm=${a1 && a1.proximoEm}ms)`);
  for (let k = 0; k < 800 && teste.estadoAneis().ativos < 4; k += 10) rodarFrames(10);
  ok(teste.estadoAneis().ativos === 4, `anel renasceu no céu (ativos=${teste.estadoAneis().ativos})`);
  // cadeia: atravessar um anel e logo outro emenda a cadeia — o 2º paga
  // +3 ⭐, mostra 🔗x2 e o som sobe um semitom (a espera do renascimento
  // esfriou a cadeia anterior, então este é um x1 fresco e o próximo é x2)
  const moedasB = teste.estadoAneis().moedas;
  ok(teste.voarAteAnel(), 'voarAteAnel leva ao anel da cadeia nova');
  rodarFrames(5);
  const aB = teste.estadoAneis();
  ok(!!aB && aB.cadeia === 1, `cadeia nova começa em x1 (cadeia=${aB && aB.cadeia})`);
  ok(!!aB && aB.moedas === moedasB + 2, `1º anel da cadeia nova paga +2 ⭐ (moedas ${moedasB} -> ${aB && aB.moedas})`);
  const moedasC = teste.estadoAneis().moedas;
  ok(teste.voarAteAnel(), 'voarAteAnel leva ao 2º anel da cadeia');
  rodarFrames(5);
  const a2 = teste.estadoAneis();
  ok(!!a2 && a2.cadeia === 2, `cadeia x2 após o 2º anel (cadeia=${a2 && a2.cadeia})`);
  ok(!!a2 && a2.moedas === moedasC + 3, `cadeia x2 paga +3 ⭐ (moedas ${moedasC} -> ${a2 && a2.moedas})`);
  ok(!!a2 && a2.hudTexto === '💍 3 · 🔗x2', `chip mostra a cadeia (texto=${a2 && a2.hudTexto})`);
  ok(!!a2 && a2.fatorSom > 1, `som sobe de tom na cadeia (fator=${a2 && a2.fatorSom})`);
  ok(String(elementos['msg'].textContent).includes('cadeia x2'),
    `mensagem mostra a cadeia x2 (msg=${elementos['msg'].textContent})`);
  // a cadeia tem teto em x5: mais 4 anéis emendados pagam +4, +5, +6 e +6
  const moedasTeto = teste.estadoAneis().moedas;
  for (let k = 0; k < 4; k++) { teste.forcarAnel(); rodarFrames(5); }
  const aT = teste.estadoAneis();
  ok(!!aT && aT.cadeia === 5, `cadeia para em x5 (cadeia=${aT && aT.cadeia})`);
  ok(!!aT && aT.moedas === moedasTeto + 21, `teto da cadeia: +4+5+6+6 ⭐ (moedas ${moedasTeto} -> ${aT && aT.moedas})`);
  // a cadeia esfria: 8s sem atravessar nenhum anel e o próximo paga +2 de novo
  for (let k = 0; k < 600 && teste.estadoAneis().cadeia !== 0; k += 10) rodarFrames(10);
  const aF = teste.estadoAneis();
  ok(!!aF && aF.cadeia === 0, `cadeia esfria após 8s sem anel (cadeia=${aF && aF.cadeia})`);
  ok(!!aF && aF.hudTexto === `💍 ${aF.coletados}`, `chip volta a mostrar só a contagem (texto=${aF && aF.hudTexto})`);
  const moedasF = aF.moedas;
  ok(teste.forcarAnel(), 'forcarAnel cria o anel da cadeia nova');
  rodarFrames(5);
  const aN = teste.estadoAneis();
  ok(!!aN && aN.cadeia === 1, `cadeia nova começa em x1 (cadeia=${aN && aN.cadeia})`);
  ok(!!aN && aN.moedas === moedasF + 2, `cadeia nova paga +2 ⭐ de novo (moedas ${moedasF} -> ${aN && aN.moedas})`);
  // o anel congela com o jogo pausado (não é coletado parado) e volta ao retomar
  ok(teste.forcarAnel(), 'forcarAnel cria o anel do teste de pausa');
  const apPausa = teste.estadoAneis().coletados;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const aP = teste.estadoAneis();
  ok(!!aP && aP.coletados === apPausa, `anel congelado na pausa (coletados=${aP && aP.coletados})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(5);
  const aP2 = teste.estadoAneis();
  ok(!!aP2 && aP2.coletados === apPausa + 1, `anel coletado após retomar (coletados ${apPausa} -> ${aP2 && aP2.coletados})`);
  // resumo do fim de noite conta os anéis; a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.voarAteAnel();
  rodarFrames(5);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('💍') && String(elementos['fim-detalhe'].textContent).includes('anel'),
    `resumo conta os anéis da noite (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  ok(teste.estadoAneis().ativos === 0, `anéis somem no fim da noite (ativos=${teste.estadoAneis().ativos})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const aNovo = teste.estadoAneis();
  ok(!!aNovo && aNovo.ativos === 4 && aNovo.coletados === 0 && aNovo.cadeia === 0,
    `noite nova: 4 anéis e contadores zerados (ativos=${aNovo && aNovo.ativos}, coletados=${aNovo && aNovo.coletados}, cadeia=${aNovo && aNovo.cadeia})`);
  // Noite Infinita: o anel também soma +2 nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntes = teste.estadoInfinito().pontos;
  teste.voarAteAnel();
  rodarFrames(5);
  const iA = teste.estadoInfinito();
  ok(!!iA && iA.pontos === pAntes + 2, `anel na Infinita soma +2 nos pontos (pontos ${pAntes} -> ${iA && iA.pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoAneis().ativos === 0, 'anéis somem no fim da corrida infinita');
  teste.novaNoite(1);
  rodarFrames(3);
  // estatísticas: a tela do menu mostra os anéis atravessados
  const totalAneis = teste.estadoAneis().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-aneis'].textContent) === String(totalAneis),
    `estat-aneis: ${elementos['estat-aneis'].textContent} (esperado ${totalAneis})`);
  elementos['btn-estatisticas-voltar'].click();
}

// ---------- 🛫 Sistema de voo e pilotagem em horizontal ----------
// Física com resposta imediata e freio, joystick com zona morta, câmera
// que olha para onde o jogador vai com FOV por velocidade e orientação,
// e tutorial vivo na Noite 1 (só para quem nunca completou uma noite).
if (teste) {
  // configuração de voo (js/sonhos.js): os valores do ajuste fino
  ok(!!VOO, 'config VOO existe');
  ok(VOO.aceleracao === 40, `VOO.aceleracao: ${VOO.aceleracao} (esperado 40 — resposta imediata)`);
  ok(VOO.arrastoFreio === 5.5, `VOO.arrastoFreio: ${VOO.arrastoFreio} (esperado 5.5 — soltar é frear)`);
  ok(VOO.vertical === 1.0, `VOO.vertical: ${VOO.vertical} (esperado 1.0 — subir com a mesma força)`);
  ok(VOO.zonaMortaJoy === 0.12, `VOO.zonaMortaJoy: ${VOO.zonaMortaJoy} (esperado 0.12)`);
  ok(VOO.fovRetrato === 76 && VOO.fovPaisagem === 58, `VOO FOV retrato/paisagem: ${VOO.fovRetrato}/${VOO.fovPaisagem} (esperado 76/58)`);
  ok(Array.isArray(TUTORIAL_VOO) && TUTORIAL_VOO.length === 5, `passos do tutorial: ${TUTORIAL_VOO && TUTORIAL_VOO.length} (esperado 5)`);

  // zona morta pura: tremor do dedo parado some; o resto é reescalado
  const zm0 = teste.zonaMorta(0.05, 0);
  ok(zm0[0] === 0 && zm0[1] === 0, `zona morta some com tremor (0.05,0) -> (${zm0})`);
  const zm1 = teste.zonaMorta(1, 0);
  ok(Math.abs(zm1[0] - 1) < 0.001 && zm1[1] === 0, `empurrar até o fim continua 100% (1,0) -> (${zm1})`);
  const zm2 = teste.zonaMorta(0.5, 0);
  ok(Math.abs(zm2[0] - 0.4318) < 0.01, `meio curso reescalado (0.5,0) -> x=${zm2[0].toFixed(3)} (esperado ~0.432)`);
  const zm3 = teste.zonaMorta(0, -0.3);
  ok(Math.abs(zm3[1] + 0.2045) < 0.01, `zona morta vale para trás também (0,-0.3) -> y=${zm3[1].toFixed(3)} (esperado ~-0.205)`);

  // noite nova para os testes de voo (o jogador começa parado na Agência).
  // As correntes são limpas: uma corrente no caminho empurraria o jogador
  // para cima e poluía as medidas de freio, FOV e subida/descida (o voo
  // passa a 13 u/s e uma coluna tem raio 5 — sem limpar, 1 rodada em ~10
  // falhava por pura coincidência de posição)
  teste.novaNoite(1);
  teste.limparCorrentes();
  rodarFrames(5);
  const vParado = teste.estadoVoo();
  ok(!!vParado && vParado.vel < 0.5, `jogador começa parado (vel=${vParado && vParado.vel.toFixed(2)})`);
  ok(!!vParado && vParado.fovBase === 58, `FOV base em paisagem (800x600): ${vParado && vParado.fovBase} (esperado 58)`);
  ok(!!vParado && Math.abs(vParado.fov - 58) < 1, `FOV começa em 58 (fov=${vParado && vParado.fov.toFixed(1)})`);

  // resposta imediata: joystick para frente acelera rápido de verdade
  teste.definirJoy(0, -1);
  rodarFrames(10);
  const vAcel = teste.estadoVoo();
  ok(!!vAcel && vAcel.vel > 4, `voo responde rápido (vel após 10 frames=${vAcel && vAcel.vel.toFixed(1)} > 4)`);
  ok(!!vAcel && Math.hypot(vAcel.jogador.x - vParado.jogador.x, vAcel.jogador.z - vParado.jogador.z) > 0.5,
    `jogador se moveu para frente (deslocamento=${vAcel && Math.hypot(vAcel.jogador.x - vParado.jogador.x, vAcel.jogador.z - vParado.jogador.z).toFixed(2)} > 0.5)`);
  // velocidade máxima mantida (o ajuste não mudou o equilíbrio do jogo)
  rodarFrames(30);
  const vMax = teste.estadoVoo();
  ok(!!vMax && vMax.vel <= 13.6, `velocidade máxima respeitada (vel=${vMax && vMax.vel.toFixed(1)} <= 13.6)`);
  // FOV abre com a velocidade (sensação de velocidade, sem enjoo)
  ok(!!vMax && vMax.fov > 62, `FOV abre em velocidade (fov=${vMax && vMax.fov.toFixed(1)} > 62)`);
  // freio: soltar o joystick para rápido (não desliza para longe)
  const vAntesFreio = teste.estadoVoo().vel;
  teste.definirJoy(0, 0);
  rodarFrames(20);
  const vFreio = teste.estadoVoo();
  ok(!!vFreio && vFreio.vel < 1.0, `freio ao soltar (vel ${vAntesFreio.toFixed(1)} -> ${vFreio && vFreio.vel.toFixed(2)} < 1.0 em 20 frames)`);
  // FOV volta ao normal quando o jogador para
  rodarFrames(60);
  const vFovVolta = teste.estadoVoo();
  ok(!!vFovVolta && vFovVolta.fov < 60, `FOV volta ao parar (fov=${vFovVolta && vFovVolta.fov.toFixed(1)} < 60)`);

  // ---------- 🖐️ Multi-toque no joystick (Missão 02, Fase D) ----------
  // O joystick pertence ao dedo que começou a pilotar: soltar o TURBO
  // (ou o PÓ) com o outro polegar não pode zerar a direção — antes,
  // QUALQUER touchend na janela chamava fimJoy() e o avião parava de
  // virar até o jogador tocar de novo na base. Os eventos são os mesmos
  // que o jogo ouve (touchstart na base, touchmove/touchend/touchcancel
  // na janela). Com o joystick flutuante o centro é o ponto do toque
  // (travado na zona do stub: x 50..350, y 170..550), então o centro
  // desta seção é (200,300) e 44px para a direita é dx=1.
  const disparar = (tabela, ev, evento) => (tabela[ev] || []).forEach(fn => fn(evento));
  const toque = (id, x, y) => ({ identifier: id, clientX: x, clientY: y });
  const centroJoy = { x: 200, y: 300 };
  const iniciarJoy = id => disparar(ouvintes['joy-base'], 'touchstart', { changedTouches: [toque(id, centroJoy.x, centroJoy.y)], touches: [toque(id, centroJoy.x, centroJoy.y)] });
  const moverJoy = (id, x, y) => disparar(docOuvintes, 'touchmove', { changedTouches: [toque(id, x, y)], cancelable: true, preventDefault() {} });
  const soltarJoy = (id, tipo) => disparar(docOuvintes, tipo || 'touchend', { changedTouches: [toque(id, 0, 0)] });
  teste.novaNoite(1);
  teste.limparCorrentes();
  rodarFrames(3);
  // o 1º dedo pilota para a direita (dx=1) e o 2º dedo levanta: a direção continua
  iniciarJoy(7);
  moverJoy(7, centroJoy.x + 44, centroJoy.y);
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `joystick responde ao 1º dedo (joyDx=${teste.estadoVoo().joyDx.toFixed(2)}, esperado 1)`);
  soltarJoy(8); // o 2º dedo (ex.: soltou o TURBO) — não é o piloto
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `soltar o 2º dedo não mata o joystick (joyDx=${teste.estadoVoo().joyDx.toFixed(2)}, esperado 1)`);
  // o 2º dedo na base não rouba o joystick: o movimento dele é ignorado
  disparar(ouvintes['joy-base'], 'touchstart', { changedTouches: [toque(9, centroJoy.x, centroJoy.y)], touches: [toque(7, centroJoy.x, centroJoy.y), toque(9, centroJoy.x, centroJoy.y)] });
  moverJoy(9, centroJoy.x, centroJoy.y - 44);
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01 && Math.abs(teste.estadoVoo().joyDy) < 0.01,
    `movimento do 2º dedo é ignorado (joyDx=${teste.estadoVoo().joyDx.toFixed(2)}, joyDy=${teste.estadoVoo().joyDy.toFixed(2)})`);
  soltarJoy(9); // o 2º dedo levanta — o piloto continua
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `soltar o 2º dedo depois do roubo não mata o joystick (joyDx=${teste.estadoVoo().joyDx.toFixed(2)})`);
  // o piloto continua mandando depois de tudo isso
  moverJoy(7, centroJoy.x, centroJoy.y - 44);
  ok(Math.abs(teste.estadoVoo().joyDy + 1) < 0.01, `o piloto continua no controle (joyDy=${teste.estadoVoo().joyDy.toFixed(2)}, esperado -1)`);
  // touchcancel do outro dedo não solta; touchcancel do piloto solta
  soltarJoy(8, 'touchcancel');
  ok(Math.abs(teste.estadoVoo().joyDy + 1) < 0.01, `touchcancel do outro dedo não solta (joyDy=${teste.estadoVoo().joyDy.toFixed(2)})`);
  soltarJoy(7, 'touchcancel');
  ok(teste.estadoVoo().joyDx === 0 && teste.estadoVoo().joyDy === 0, `touchcancel do piloto solta o joystick (joyDx=${teste.estadoVoo().joyDx}, joyDy=${teste.estadoVoo().joyDy})`);
  // touchend normal do piloto também solta (e o knob volta ao centro)
  iniciarJoy(7);
  moverJoy(7, centroJoy.x + 44, centroJoy.y);
  soltarJoy(7);
  ok(teste.estadoVoo().joyDx === 0 && teste.estadoVoo().joyDy === 0, `touchend do piloto solta o joystick (joyDx=${teste.estadoVoo().joyDx}, joyDy=${teste.estadoVoo().joyDy})`);
  ok(!String(elementos['joy-knob'].style.transform).includes('32px'), `knob volta ao centro ao soltar (transform=${elementos['joy-knob'].style.transform})`);
  // o joystick volta a funcionar na próxima pegada (nada fica preso)
  iniciarJoy(7);
  moverJoy(7, centroJoy.x + 44, centroJoy.y);
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `joystick funciona na pegada seguinte (joyDx=${teste.estadoVoo().joyDx.toFixed(2)})`);
  soltarJoy(7);
  teste.definirJoy(0, 0);

  // ---------- 🎯 Joystick flutuante (Missão 02, Fase D) ----------
  // A base aparece onde o polegar pousa na metade esquerda, em vez de
  // exigir acertar os 124px fixos: o primeiro contato lê zero (o centro
  // É o toque), a base fica onde o polegar a deixou e o próximo toque
  // noutro lugar a move de novo. A zona do stub é a metade esquerda
  // abaixo do HUD (x 0..400, y 120..600) e a base mede 100x100 (raio
  // 50), então o centro trava em x 50..350 e y 170..550.
  const htmlJoy = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssJoy = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(htmlJoy.includes('id="joy-zona"'), 'index.html tem a zona do joystick flutuante (#joy-zona)');
  ok(cssJoy.includes('#joy-zona') && cssJoy.includes('width: 50%') && cssJoy.includes('top: 120px'),
    'style.css: #joy-zona com metade esquerda abaixo do HUD (width 50%, top 120px)');
  ok(cssJoy.includes('#joy-zona') && cssJoy.includes('pointer-events: auto'),
    'style.css: a zona recebe o toque (pointer-events auto)');
  ok(String(TUTORIAL_VOO[0].texto).includes('metade esquerda'),
    `tutorial ensina o flutuante (texto="${TUTORIAL_VOO[0].texto}")`);
  ok(htmlJoy.includes('joystick flutuante'),
    'ajuda do menu ensina o joystick flutuante');
  const iniciarZona = (id, x, y) => disparar(ouvintes['joy-zona'], 'touchstart', { changedTouches: [toque(id, x, y)], touches: [toque(id, x, y)] });
  teste.novaNoite(1);
  teste.limparCorrentes();
  rodarFrames(3);
  // o toque na zona acende o joystick com o centro no ponto do toque
  // e o primeiro contato lê zero — sem tranco ao pousar o dedo
  iniciarZona(7, 300, 400);
  const jFlut = teste.estadoJoy();
  ok(!!jFlut && jFlut.ativo && jFlut.cx === 300 && jFlut.cy === 400,
    `base aparece no toque (cx=${jFlut && jFlut.cx}, cy=${jFlut && jFlut.cy}, esperado 300/400)`);
  ok(!!jFlut && jFlut.dx === 0 && jFlut.dy === 0,
    `primeiro contato lê zero (dx=${jFlut && jFlut.dx}, dy=${jFlut && jFlut.dy})`);
  ok(elementos['joy-base'].style.left === '250px' && elementos['joy-base'].style.top === '350px',
    `base desenhada no toque (left=${elementos['joy-base'].style.left}, top=${elementos['joy-base'].style.top}, esperado 250px/350px)`);
  // arrastar 44px para a direita é dx=1 — e o avião voa de verdade
  moverJoy(7, 344, 400);
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `arrastar para a direita é dx=1 (joyDx=${teste.estadoVoo().joyDx.toFixed(2)})`);
  const velAntes = teste.estadoVoo().vel;
  rodarFrames(10);
  ok(teste.estadoVoo().vel > velAntes + 1, `o avião acelera pelo joystick flutuante (vel ${velAntes.toFixed(1)} -> ${teste.estadoVoo().vel.toFixed(1)})`);
  // voltar ao centro zera; soltar solta — e a base FICA onde estava
  moverJoy(7, 300, 400);
  ok(Math.abs(teste.estadoVoo().joyDx) < 0.01 && Math.abs(teste.estadoVoo().joyDy) < 0.01,
    `voltar ao centro zera (dx=${teste.estadoVoo().joyDx.toFixed(2)}, dy=${teste.estadoVoo().joyDy.toFixed(2)})`);
  soltarJoy(7);
  ok(teste.estadoVoo().joyDx === 0 && teste.estadoVoo().joyDy === 0, 'soltar o piloto zera a direção');
  ok(elementos['joy-base'].style.left === '250px' && elementos['joy-base'].style.top === '350px',
    `a base fica onde o polegar a deixou (left=${elementos['joy-base'].style.left})`);
  // o próximo toque noutro lugar move a base de novo
  iniciarZona(8, 200, 300);
  const jFlut2 = teste.estadoJoy();
  ok(!!jFlut2 && jFlut2.cx === 200 && jFlut2.cy === 300,
    `novo toque move a base (cx=${jFlut2 && jFlut2.cx}, cy=${jFlut2 && jFlut2.cy}, esperado 200/300)`);
  ok(elementos['joy-base'].style.left === '150px' && elementos['joy-base'].style.top === '250px',
    `base redesenhada no novo toque (left=${elementos['joy-base'].style.left}, top=${elementos['joy-base'].style.top})`);
  soltarJoy(8);
  // um toque direto na base também flutua (o centro vira o toque)
  disparar(ouvintes['joy-base'], 'touchstart', { changedTouches: [toque(7, 210, 310)], touches: [toque(7, 210, 310)] });
  const jBase = teste.estadoJoy();
  ok(!!jBase && jBase.ativo && jBase.cx === 210 && jBase.cy === 310,
    `toque na base também flutua (cx=${jBase && jBase.cx}, cy=${jBase && jBase.cy}, esperado 210/310)`);
  // o 2º dedo na zona não rouba o joystick nem move o centro
  disparar(ouvintes['joy-zona'], 'touchstart', { changedTouches: [toque(9, 150, 500)], touches: [toque(7, 210, 310), toque(9, 150, 500)] });
  const jRoubo = teste.estadoJoy();
  ok(!!jRoubo && jRoubo.cx === 210 && jRoubo.cy === 310,
    `2º dedo na zona não move o centro (cx=${jRoubo && jRoubo.cx}, cy=${jRoubo && jRoubo.cy})`);
  moverJoy(9, 150, 456);
  ok(Math.abs(teste.estadoVoo().joyDx) < 0.01 && Math.abs(teste.estadoVoo().joyDy) < 0.01,
    `movimento do 2º dedo é ignorado (dx=${teste.estadoVoo().joyDx.toFixed(2)}, dy=${teste.estadoVoo().joyDy.toFixed(2)})`);
  soltarJoy(9);
  ok(teste.estadoJoy().ativo, 'soltar o 2º dedo não solta o piloto');
  moverJoy(7, 254, 310);
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `o piloto continua no controle (joyDx=${teste.estadoVoo().joyDx.toFixed(2)})`);
  soltarJoy(7);
  // as bordas travam o centro dentro da zona: a base nunca sai da tela
  iniciarZona(7, 10, 400);
  ok(teste.estadoJoy().cx === 50, `toque na beirada esquerda trava o centro no raio (cx=${teste.estadoJoy().cx}, esperado 50)`);
  soltarJoy(7);
  iniciarZona(7, 390, 400);
  ok(teste.estadoJoy().cx === 350, `toque na beirada direita trava o centro (cx=${teste.estadoJoy().cx}, esperado 350)`);
  soltarJoy(7);
  iniciarZona(7, 200, 130);
  ok(teste.estadoJoy().cy === 170, `toque no topo da zona trava o centro abaixo do HUD (cy=${teste.estadoJoy().cy}, esperado 170)`);
  soltarJoy(7);
  iniciarZona(7, 200, 590);
  ok(teste.estadoJoy().cy === 550, `toque embaixo trava o centro (cy=${teste.estadoJoy().cy}, esperado 550)`);
  soltarJoy(7);
  // o mouse também flutua: clicar na zona pilota, soltar solta
  disparar(ouvintes['joy-zona'], 'mousedown', { clientX: 300, clientY: 400 });
  const jMouse = teste.estadoJoy();
  ok(!!jMouse && jMouse.ativo && jMouse.cx === 300 && jMouse.cy === 400,
    `mouse na zona pilota (cx=${jMouse && jMouse.cx}, cy=${jMouse && jMouse.cy})`);
  disparar(docOuvintes, 'mousemove', { clientX: 344, clientY: 400 });
  ok(Math.abs(teste.estadoVoo().joyDx - 1) < 0.01, `mouse arrastando é dx=1 (joyDx=${teste.estadoVoo().joyDx.toFixed(2)})`);
  disparar(docOuvintes, 'mouseup', {});
  ok(!teste.estadoJoy().ativo && teste.estadoVoo().joyDx === 0, 'mouseup solta o joystick');
  teste.definirJoy(0, 0);
  // o voo de verdade da seção acelerou o jogador: frear até parar, para
  // a próxima seção (vento parado) medir o repouso, não o embalo
  rodarFrames(60);

  // ---------- 💨 Vento e velocidade visíveis: o ar passa conforme a velocidade ----------
  // (física/game feel: voar rápido tem que PARECER rápido — antes só o FOV mudava)
  const wParado = teste.estadoVento();
  ok(!!wParado, 'gancho estadoVento exposto');
  ok(!!wParado && wParado.tracos === VENTO.qtd, `traços de vento no pool: ${wParado && wParado.tracos} (esperado ${VENTO.qtd})`);
  ok(!!wParado && wParado.visivel === false, 'vento invisível com o jogador parado');
  ok(!!wParado && wParado.opacidade === 0, 'opacidade do vento é 0 parado');
  // parado, a velocidade residual do freio é < 1 u/s — o vento fica
  // praticamente mudo (o ganho é velocidade × 0,004, então < 0,005)
  ok(!!wParado && wParado.ventoSonoro < 0.005, `som do vento parado: ${wParado && wParado.ventoSonoro.toFixed(4)} (< 0.005)`);
  // acelerar: os traços aparecem, o som do vento cresce e a opacidade sobe
  teste.definirJoy(0, -1);
  rodarFrames(40);
  const wVoo = teste.estadoVento();
  ok(!!wVoo && wVoo.visivel === true, 'vento visível voando rápido');
  ok(!!wVoo && wVoo.opacidade > 0.1, `opacidade do vento em velocidade: ${wVoo && wVoo.opacidade.toFixed(2)} (> 0.1)`);
  ok(!!wVoo && wVoo.opacidade <= VENTO.opacidadeMax + 0.001, `opacidade respeita o teto sutil (${wVoo && wVoo.opacidade.toFixed(2)} <= ${VENTO.opacidadeMax})`);
  ok(!!wVoo && wVoo.ventoSonoro > 0.03, `som do vento cresce com a velocidade: ${wVoo && wVoo.ventoSonoro.toFixed(3)} (> 0.03)`);
  // os traços correm para trás: a projeção do traço 0 no rumo diminui —
  // ou ele reciclou (renasceu à frente e a projeção saltou de negativa
  // para positiva). O limiar antigo (proj > 20) era frágil: o renascimento
  // cai a 22–26u à frente e o traço deriva 0,43u por frame para trás,
  // então um renascimento no início da janela de 10 frames já está
  // abaixo de 20u na leitura (flake 2026-12-07: proj -8,9 -> 19,4). O
  // sinal certo da reciclagem é o salto de trás para frente — sem ela,
  // a projeção só diminui, nunca cruza o zero para cima.
  const projAntes = teste.estadoVento().proj0;
  rodarFrames(10);
  const projDepois = teste.estadoVento().proj0;
  ok(projAntes !== null && projDepois !== null && (projDepois < projAntes || (projAntes < 0 && projDepois > 0)),
    `traço corre para trás (proj ${projAntes && projAntes.toFixed(1)} -> ${projDepois && projDepois.toFixed(1)})`);
  // turbo: o vento fica mais forte (opacidade maior, traços mais compridos)
  const opCruzeiro = teste.estadoVento().opacidade;
  const compCruzeiro = teste.estadoVento().comp0;
  teste.segurarBotaoVoo('turbo');
  rodarFrames(30);
  const wTurbo = teste.estadoVento();
  ok(!!wTurbo && wTurbo.opacidade > opCruzeiro, `turbo deixa o vento mais forte (op ${opCruzeiro.toFixed(2)} -> ${wTurbo && wTurbo.opacidade.toFixed(2)})`);
  ok(!!wTurbo && wTurbo.comp0 > compCruzeiro, `traços esticam no turbo (comp ${compCruzeiro.toFixed(2)} -> ${wTurbo && wTurbo.comp0.toFixed(2)})`);
  teste.soltarBotaoVoo('turbo');
  // freio: soltar o joystick some com o vento (o ar para junto)
  teste.definirJoy(0, 0);
  rodarFrames(40);
  const wFreio = teste.estadoVento();
  ok(!!wFreio && wFreio.visivel === false, 'vento some ao parar');
  ok(!!wFreio && wFreio.ventoSonoro < 0.005, `som do vento some ao parar (${wFreio && wFreio.ventoSonoro.toFixed(3)} < 0.005)`);
  // pausa: o vento some da tela e o som cala (não fica soprando na pausa)
  teste.definirJoy(0, -1);
  rodarFrames(40);
  ok(teste.estadoVento().visivel === true, 'vento visível antes da pausa');
  elementos['btn-pausa'].onclick();
  rodarFrames(3);
  const wPausa = teste.estadoVento();
  ok(!!wPausa && wPausa.visivel === false, 'vento some na pausa');
  ok(!!wPausa && wPausa.ventoSonoro === 0, 'som do vento cala na pausa');
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  ok(teste.estadoVento().visivel === true, 'vento volta ao retomar o voo');
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // sons desligados: o vento cala mesmo voando rápido (e volta ao ligar)
  teste.definirJoy(0, -1);
  rodarFrames(40);
  elementos['cfg-sons'].click();
  rodarFrames(5);
  const wSemSom = teste.estadoVento();
  ok(!!wSemSom && wSemSom.ventoSonoro === 0, 'som do vento respeita sons desligados');
  ok(!!wSemSom && wSemSom.visivel === true, 'só o som cala — o vento visual continua com sons off');
  elementos['cfg-sons'].click();
  rodarFrames(5);
  ok(teste.estadoVento().ventoSonoro > 0.03, 'som do vento volta com os sons ligados');
  // baixo desempenho (sombras desligadas): o vento some, mesmo voando rápido
  elementos['cfg-sombras'].click();
  rodarFrames(5);
  const wBaixo = teste.estadoVento();
  ok(!!wBaixo && wBaixo.visivel === false, 'vento some com sombras desligadas (baixo desempenho)');
  elementos['cfg-sombras'].click();
  rodarFrames(5);
  ok(teste.estadoVento().visivel === true, 'vento volta com as sombras ligadas');
  teste.definirJoy(0, 0);
  rodarFrames(40);

  // subir/descer: o botão ▲ sobe de verdade e o nariz aponta para cima
  const yAntes = teste.estadoVoo().jogador.y;
  teste.segurarBotaoVoo('cima');
  rodarFrames(20);
  const vSubir = teste.estadoVoo();
  ok(!!vSubir && vSubir.jogador.y > yAntes + 0.5, `botão ▲ sobe (y ${yAntes.toFixed(1)} -> ${vSubir && vSubir.jogador.y.toFixed(1)})`);
  ok(!!vSubir && vSubir.velY > 1, `subindo com velocidade vertical (velY=${vSubir && vSubir.velY.toFixed(1)} > 1)`);
  ok(!!vSubir && vSubir.pitch < -0.05, `nariz para cima ao subir (pitch=${vSubir && vSubir.pitch.toFixed(2)} < -0.05)`);
  teste.soltarBotaoVoo('cima');
  // o botão ▼ desce e o nariz aponta para baixo
  const yAntesDescer = teste.estadoVoo().jogador.y;
  teste.segurarBotaoVoo('baixo');
  rodarFrames(20);
  const vDescer = teste.estadoVoo();
  ok(!!vDescer && vDescer.jogador.y < yAntesDescer - 0.5, `botão ▼ desce (y ${yAntesDescer.toFixed(1)} -> ${vDescer && vDescer.jogador.y.toFixed(1)})`);
  ok(!!vDescer && vDescer.pitch > 0.1, `nariz para baixo ao descer (pitch=${vDescer && vDescer.pitch.toFixed(2)} > 0.1)`);
  teste.soltarBotaoVoo('baixo');
  // teclado também voa (W = para frente, R = subir)
  teste.segurarTecla('KeyW');
  rodarFrames(10);
  const vTecla = teste.estadoVoo();
  ok(!!vTecla && vTecla.vel > 2, `tecla W voa para frente (vel=${vTecla && vTecla.vel.toFixed(1)} > 2)`);
  teste.soltarTecla('KeyW');
  rodarFrames(30);

  // inclinação (banking): virar inclina o corpo; voar reto volta a zero
  teste.definirJoy(1, 0); // para o lado: rumo muda 90°
  rodarFrames(10);
  const vBanco = teste.estadoVoo();
  ok(!!vBanco && Math.abs(vBanco.banco) > 0.2, `corpo inclina na curva (banco=${vBanco && vBanco.banco.toFixed(2)}, |.| > 0.2)`);
  teste.definirJoy(0, -1); // volta a voar reto
  rodarFrames(40);
  const vReto = teste.estadoVoo();
  ok(!!vReto && Math.abs(vReto.banco) < 0.15, `corpo volta a zero voando reto (banco=${vReto && vReto.banco.toFixed(2)}, |.| < 0.15)`);
  teste.definirJoy(0, 0);
  rodarFrames(30);

  // ---------- 🕊️ Mergulho: descer em picada troca altura por velocidade ----------
  // (física/game feel: altura e velocidade são um orçamento só — o voo
  // ganha uma dimensão nova sem botão novo, sem ⭐ e sem regra nova; o
  // mergulho se sente pelo vento, pelo FOV e pelo som do vento, que já
  // escalam com a velocidade, mais o "fiu" ao engatar)
  ok(!!MERGULHO, 'config MERGULHO existe em sonhos.js');
  ok(!!MERGULHO && MERGULHO.velYMin === -4 && MERGULHO.gravidade === 10 && MERGULHO.extraMax === 5,
    `MERGULHO: limiar=${MERGULHO && MERGULHO.velYMin}, gravidade=${MERGULHO && MERGULHO.gravidade}, extraMax=${MERGULHO && MERGULHO.extraMax} (esperado -4/10/5)`);
  ok(!!MERGULHO && MERGULHO.crescimento === 5 && MERGULHO.decaimento === 3 && MERGULHO.velYSubida === 4 && MERGULHO.decaimentoSubida === 6,
    `MERGULHO: cresce ${MERGULHO && MERGULHO.crescimento}/s, esvazia ${MERGULHO && MERGULHO.decaimento}/s (${MERGULHO && MERGULHO.decaimentoSubida}/s subindo, acima de ${MERGULHO && MERGULHO.velYSubida})`);
  // noite nova e limpa: sem corrente, segredo ou fragmento no caminho
  // do mergulho (uma corrente levantaria o jogador e um segredo acenderia
  // o farejo do Pirilampo no meio das medidas)
  teste.redefinirGuias();
  teste.novaNoite(1);
  teste.limparCorrentes(); teste.limparSegredos(); teste.limparFragmentos();
  rodarFrames(3);
  const mBase = teste.estadoVoo();
  ok(!!mBase && mBase.mergulhoExtra === 0, 'mergulho começa zerado na noite nova');
  ok(!!mBase && mBase.mergulhoAtivo === false && mBase.mergulhando === false, 'sem mergulho parado no chão');
  // voo nivelado não mergulha: o teto continua 13,5 e o orçamento fica em 0
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  rodarFrames(40);
  const mNivel = teste.estadoVoo();
  ok(!!mNivel && mNivel.vel <= 13.6, `voo nivelado respeita o teto (vel=${mNivel && mNivel.vel.toFixed(1)} <= 13.6)`);
  ok(!!mNivel && mNivel.mergulhoExtra === 0, 'voo nivelado não enche o orçamento do mergulho');
  const opCruzeiroMerg = teste.estadoVento().opacidade;
  // mergulho: alto, pela rua principal (z=0, sem casa no caminho) —
  // descer 40 frames da altura 18 dá tempo de o orçamento encher
  const somAntes = teste.estadoVoo().mergulhosSom;
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  rodarFrames(40);
  const mMerg = teste.estadoVoo();
  ok(!!mMerg && mMerg.velY < -4, `mergulhando de verdade (velY=${mMerg && mMerg.velY.toFixed(1)} < -4)`);
  ok(!!mMerg && mMerg.mergulhoExtra > 4, `orçamento do mergulho cheio (extra=${mMerg && mMerg.mergulhoExtra.toFixed(1)} > 4)`);
  ok(!!mMerg && mMerg.vel > 16.5, `mergulho passa do teto nivelado (vel=${mMerg && mMerg.vel.toFixed(1)} > 16.5)`);
  ok(!!mMerg && mMerg.fov > 64, `FOV continua aberto no mergulho (fov=${mMerg && mMerg.fov.toFixed(1)} > 64)`);
  ok(teste.estadoVento().opacidade > opCruzeiroMerg + 0.04, `vento mais forte no mergulho (op ${opCruzeiroMerg.toFixed(2)} -> ${teste.estadoVento().opacidade.toFixed(2)})`);
  ok(teste.estadoVoo().mergulhosSom === somAntes + 1, `o "fiu" do mergulho toca uma vez (sons ${somAntes} -> ${teste.estadoVoo().mergulhosSom})`);
  const mg1 = teste.estadoGuias();
  ok(!!mg1 && mg1.guias.mergulho === true, '1º mergulho marca a guia como vista');
  ok(!!mg1 && mg1.visivel === 'block' && String(mg1.texto).includes('Mergulho'), `guia do mergulho aparece na tela ("${mg1 && mg1.texto}")`);
  // nivelar esvazia o orçamento e a velocidade volta ao teto — o embalo
  // dura ~1,7s depois da saída, não vira velocidade grátis permanente.
  // A saída leva ~14 frames: soltar o botão não zera a descida na hora
  // (a velocidade vertical sangra pelo arrasto), e só depois o orçamento
  // começa a esvaziar — por isso a janela é de 90 frames, não 60.
  teste.soltarBotaoVoo('baixo');
  rodarFrames(90);
  const mNivel2 = teste.estadoVoo();
  ok(!!mNivel2 && mNivel2.mergulhoExtra < 0.5, `nivelar esvazia o orçamento (extra=${mNivel2 && mNivel2.mergulhoExtra.toFixed(2)} < 0.5)`);
  ok(!!mNivel2 && mNivel2.vel <= 13.6, `velocidade volta ao teto nivelado (vel=${mNivel2 && mNivel2.vel.toFixed(1)} <= 13.6)`);
  // a guia não repete no 2º mergulho
  teste.esconderGuia();
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  rodarFrames(40);
  const mg2 = teste.estadoGuias();
  ok(!!mg2 && mg2.visivel === 'none', 'guia do mergulho não repete na 2ª vez');
  teste.soltarBotaoVoo('baixo');
  // subir forte gasta o embalo mais rápido que nivelar: 30 frames de
  // subida deixam menos de 1 de orçamento (nivelando seriam ~2)
  teste.segurarBotaoVoo('cima');
  rodarFrames(30);
  const mSubir = teste.estadoVoo();
  ok(!!mSubir && mSubir.velY > 4, `subindo forte (velY=${mSubir && mSubir.velY.toFixed(1)} > 4)`);
  ok(!!mSubir && mSubir.mergulhoExtra < 1, `subir gasta o embalo rápido (extra=${mSubir && mSubir.mergulhoExtra.toFixed(2)} < 1)`);
  teste.soltarBotaoVoo('cima');
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // pausa congela o orçamento (o voo não anda na pausa)
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  rodarFrames(20);
  const mPausaAntes = teste.estadoVoo().mergulhoExtra;
  ok(mPausaAntes > 1, `orçamento antes da pausa (extra=${mPausaAntes.toFixed(1)} > 1)`);
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(teste.estadoVoo().mergulhoExtra === mPausaAntes, 'pausa congela o orçamento do mergulho');
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  teste.soltarBotaoVoo('baixo');
  teste.definirJoy(0, 0);
  rodarFrames(60);
  // sons desligados: o "fiu" não toca; ligados: toca (deltas, porque o
  // contador é da sessão inteira, não da seção)
  teste.definirSons(false);
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  const somOffAntes = teste.estadoVoo().mergulhosSom;
  rodarFrames(40);
  ok(teste.estadoVoo().mergulhosSom === somOffAntes, 'sem "fiu" com sons desligados');
  teste.soltarBotaoVoo('baixo');
  teste.definirJoy(0, 0);
  rodarFrames(60); // nivelar rearma o mergulho
  teste.definirSons(true);
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  const somOnAntes = teste.estadoVoo().mergulhosSom;
  rodarFrames(40);
  ok(teste.estadoVoo().mergulhosSom === somOnAntes + 1, 'o "fiu" volta com os sons ligados');
  teste.soltarBotaoVoo('baixo');
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // noite nova zera o orçamento
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.estadoVoo().mergulhoExtra === 0, 'noite nova zera o orçamento do mergulho');
  const htmlMerg = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlMerg.includes('🕊️ Mergulho'), 'ajuda do menu explica o mergulho');

  // ---------- ⚖️ Afinação do teto de velocidade por arrasto ----------
  // (física/game feel + progressão: a loja promete Asa Nv.2 +25% e Nv.3
  // +50%, mas o equilíbrio arrasto/aceleração travava o cruzeiro em
  // ~15,4 u/s para as duas — a Nv.3 não ganhava nada sobre a Nv.2 e o
  // turbo dava só ~+14%. Agora o arrasto com entrada persegue o teto:
  // aceleracao / (teto × 1,14) — o cruzeiro encosta no teto da asa e o
  // turbo leva ao teto do vento, 23 u/s. Pesquisa: flukz.org — o arrasto
  // se afina separado da aceleração; Battlescape — "when drag reaches
  // thrust capacity, you hit terminal velocity". O relógio do teste
  // vale 32ms por frame; a constante de tempo 1/arrasto é 0,34–0,57s,
  // então 60 frames (~1,9s) chegam a menos de 3% do equilíbrio.)
  ok(!!LOJA.asa && LOJA.asa.valor(1) === 1 && LOJA.asa.valor(2) === 1.25 && LOJA.asa.valor(3) === 1.5,
    `Asa Veloz: valores ${LOJA.asa && [1, 2, 3].map(n => LOJA.asa.valor(n)).join('/')} (esperado 1/1.25/1.5)`);
  ok(!!VENTO && VENTO.velMax === 23, `VENTO.velMax: ${VENTO && VENTO.velMax} (esperado 23 — teto do turbo)`);
  ok(VOO.arrasto === undefined, 'VOO.arrasto fixo não existe mais (o arrasto com entrada é derivado do teto)');
  // voa reto e nivelado pela rua principal (z=0, sem casa no caminho)
  // e mede o cruzeiro — sem corrente, segredo ou fragmento no caminho
  // (uma coluna levantaria o jogador e um segredo acenderia o farejo
  // do Pirilampo) e com o Comedor estacionado longe da rua.
  const medirCruzeiroArrasto = (nv, comTurbo) => {
    teste.definirAsa(nv);
    teste.novaNoite(1);
    teste.limparCorrentes(); teste.limparSegredos(); teste.limparFragmentos();
    teste.moverComedorPara(0, 60, 10, 40);
    rodarFrames(3);
    teste.moverJogador(-40, 3, 0);
    teste.definirRumo(Math.PI / 2);
    teste.definirJoy(0, -1);
    if (comTurbo) teste.segurarBotaoVoo('turbo');
    // o turbo gasta a stamina em 1,8s (~56 frames): mede aos 40 frames,
    // com stamina sobrando; sem turbo mede aos 60 frames, já no equilíbrio
    rodarFrames(comTurbo ? 40 : 60);
    const v = teste.estadoVoo();
    if (comTurbo) teste.soltarBotaoVoo('turbo');
    teste.definirJoy(0, 0);
    return v;
  };
  const cr1 = medirCruzeiroArrasto(1, false);
  ok(!!cr1 && cr1.vel > 12.9 && cr1.vel <= 13.6,
    `Nv.1 cruza a 13,5 u/s (vel=${cr1 && cr1.vel.toFixed(1)} — igual a antes, o clamp já limitava)`);
  ok(!!cr1 && Math.abs(cr1.arrastoVoo - 40 / (13.5 * 1.14)) < 0.05,
    `Nv.1: arrasto = 40/(13,5×1,14) (arrastoVoo=${cr1 && cr1.arrastoVoo.toFixed(2)}, esperado 2,60 — igual ao fixo antigo)`);
  const cr2 = medirCruzeiroArrasto(2, false);
  ok(!!cr2 && cr2.vel > 16.0 && cr2.vel < 17.1,
    `Nv.2 cruza a 16,9 u/s (vel=${cr2 && cr2.vel.toFixed(1)} — antes travava em ~15,4)`);
  ok(!!cr2 && Math.abs(cr2.arrastoVoo - 40 / (16.875 * 1.14)) < 0.05,
    `Nv.2: arrasto = 40/(16,875×1,14) (arrastoVoo=${cr2 && cr2.arrastoVoo.toFixed(2)}, esperado 2,08)`);
  const cr3 = medirCruzeiroArrasto(3, false);
  ok(!!cr3 && cr3.vel > 19.0 && cr3.vel < 20.5,
    `Nv.3 cruza a 20,3 u/s (vel=${cr3 && cr3.vel.toFixed(1)} — antes travava em ~15,4, igual à Nv.2)`);
  ok(!!cr3 && Math.abs(cr3.arrastoVoo - 40 / (20.25 * 1.14)) < 0.05,
    `Nv.3: arrasto = 40/(20,25×1,14) (arrastoVoo=${cr3 && cr3.arrastoVoo.toFixed(2)}, esperado 1,73)`);
  // a loja promete +25% e +50%: o cruzeiro medido tem que cumprir
  const ganho2 = (cr2.vel - cr1.vel) / cr1.vel, ganho3 = (cr3.vel - cr1.vel) / cr1.vel;
  ok(ganho2 > 0.19 && ganho2 < 0.31, `Nv.2 é +25% mais rápida (ganho medido ${(ganho2 * 100).toFixed(0)}%)`);
  ok(ganho3 > 0.44 && ganho3 < 0.56, `Nv.3 é +50% mais rápida (ganho medido ${(ganho3 * 100).toFixed(0)}%)`);
  // turbo na Nv.1: leva ao teto do vento (~23 u/s) e volta ao cruzeiro
  // quando a stamina acaba — antes o turbo dava só ~+14% (13,5 -> 15,4)
  const crT = medirCruzeiroArrasto(1, true);
  ok(!!crT && crT.vel > 20, `turbo passa dos 20 u/s (vel=${crT && crT.vel.toFixed(1)} — antes parava em ~15,4)`);
  ok(!!crT && Math.abs(crT.arrastoVoo - 40 / (22.95 * 1.14)) < 0.05,
    `turbo: arrasto = 40/(22,95×1,14) (arrastoVoo=${crT && crT.arrastoVoo.toFixed(2)}, esperado 1,53)`);
  ok(!!crT && crT.stamina < 1, `turbo gasta stamina (stamina=${crT && crT.stamina.toFixed(2)} < 1)`);
  rodarFrames(60);
  const crT2 = teste.estadoVoo();
  ok(!!crT2 && crT2.vel <= 13.6, `sem turbo o cruzeiro volta a 13,5 (vel=${crT2 && crT2.vel.toFixed(1)})`);
  // soltar o joystick continua freando igual (arrastoFreio 5.5 não mudou)
  medirCruzeiroArrasto(1, false);
  rodarFrames(30);
  const crF2 = teste.estadoVoo();
  ok(!!crF2 && crF2.vel < 2, `soltar freia igual a antes (vel=${crF2 && crF2.vel.toFixed(2)} < 2 em 30 frames)`);
  teste.definirAsa(1); // volta a Asa Nv.1 para as seções seguintes
  teste.definirJoy(0, 0);

  // ---------- 🎥 Câmera com antecipação vertical ----------
  // (física/game feel, problema nº 3: subir e descer brusco não tinha
  // antecipação — o olhar era sempre jogador.y + 1 e a câmera não
  // inclinava nas curvas)
  ok(CAMERA.antecipacao === 0.35 && CAMERA.olharVerticalMax === 4, `CAMERA antecipação/teto: ${CAMERA.antecipacao}/${CAMERA.olharVerticalMax} (esperado 0.35/4)`);
  ok(CAMERA.rolagemMax === 0.12 && CAMERA.suavizacaoVertical === 2.2, `CAMERA rolagem máx./suavização Y: ${CAMERA.rolagemMax}/${CAMERA.suavizacaoVertical} (esperado 0.12/2.2)`);
  // noite nova e limpa para medir a câmera sem corrente empurrando
  teste.novaNoite(1);
  teste.limparCorrentes();
  rodarFrames(60);
  const cParado = teste.estadoVoo();
  ok(!!cParado && Math.abs(cParado.olhar.y - (cParado.jogador.y + 1)) < 0.3, `olhar parado em jogador.y + 1 (olhar.y=${cParado && cParado.olhar.y.toFixed(2)}, jogador.y=${cParado && cParado.jogador.y.toFixed(2)})`);
  // o olhar à frente no plano horizontal continua crescendo com a
  // velocidade — medido logo da largada, com o caminho livre (depois
  // de virar, o jogador pode bater numa casa e a velocidade cai). O
  // olhar persegue o ponto ideal com o lerp de suavização, então a
  // distância medida fica ~3u abaixo do alvo em velocidade máxima — o
  // que importa é o crescimento em relação ao parado (5u).
  const distParado = Math.hypot(cParado.olhar.x - cParado.jogador.x, cParado.olhar.z - cParado.jogador.z);
  teste.definirJoy(0, -1);
  rodarFrames(40);
  const cVoo = teste.estadoVoo();
  const distOlhar = Math.hypot(cVoo.olhar.x - cVoo.jogador.x, cVoo.olhar.z - cVoo.jogador.z);
  ok(!!cVoo && distOlhar > distParado + 1, `olhar à frente cresce com a velocidade (dist. XZ ${distParado.toFixed(1)} -> ${distOlhar.toFixed(1)}, +${(distOlhar - distParado).toFixed(1)} > 1)`);
  ok(!!cVoo && Math.abs(cVoo.olhar.y - (cVoo.jogador.y + 1)) < 0.4, `voo nivelado não antecipa na vertical (desvio=${cVoo && Math.abs(cVoo.olhar.y - (cVoo.jogador.y + 1)).toFixed(2)} < 0.4)`);
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // subir: o olhar sobe junto — a câmera olha para onde o jogador vai
  teste.segurarBotaoVoo('cima');
  rodarFrames(20);
  const cSubir = teste.estadoVoo();
  ok(!!cSubir && cSubir.velY > 1, `subindo (velY=${cSubir && cSubir.velY.toFixed(1)})`);
  ok(!!cSubir && cSubir.olhar.y > cSubir.jogador.y + 1 + 0.5, `olhar antecipa para cima (olhar.y=${cSubir && cSubir.olhar.y.toFixed(2)} > jogador.y+1.5=${cSubir && (cSubir.jogador.y + 1.5).toFixed(2)})`);
  // o desvio vertical do olhar respeita o teto (nunca vira o olhar)
  ok(!!cSubir && Math.abs(cSubir.olhar.y - (cSubir.jogador.y + 1)) <= CAMERA.olharVerticalMax + 0.6, `olhar vertical dentro do teto (desvio=${cSubir && Math.abs(cSubir.olhar.y - (cSubir.jogador.y + 1)).toFixed(2)} <= ${CAMERA.olharVerticalMax + 0.6})`);
  teste.soltarBotaoVoo('cima');
  // descer: o olhar desce junto — a câmera olha para baixo, para o chão.
  // 30 frames porque o vel.y precisa primeiro inverter (vinha subindo)
  // e o olhar persegue o alvo com o lerp de suavização
  teste.segurarBotaoVoo('baixo');
  rodarFrames(30);
  const cDescer = teste.estadoVoo();
  ok(!!cDescer && cDescer.velY < -1, `descendo (velY=${cDescer && cDescer.velY.toFixed(1)})`);
  ok(!!cDescer && cDescer.olhar.y < cDescer.jogador.y + 1 - 0.5, `olhar antecipa para baixo (olhar.y=${cDescer && cDescer.olhar.y.toFixed(2)} < jogador.y+0.5=${cDescer && (cDescer.jogador.y + 0.5).toFixed(2)})`);
  teste.soltarBotaoVoo('baixo');
  // nivelado de novo: o olhar volta para jogador.y + 1
  rodarFrames(60);
  const cNivelado = teste.estadoVoo();
  ok(!!cNivelado && Math.abs(cNivelado.olhar.y - (cNivelado.jogador.y + 1)) < 0.4, `olhar volta a jogador.y + 1 nivelado (desvio=${cNivelado && Math.abs(cNivelado.olhar.y - (cNivelado.jogador.y + 1)).toFixed(2)} < 0.4)`);
  // rolagem: a câmera inclina na curva e volta a zero voando reto
  teste.definirJoy(1, 0);
  rodarFrames(10);
  const cCurva = teste.estadoVoo();
  ok(!!cCurva && Math.abs(cCurva.rolagem) > 0.03, `câmera inclina na curva (rolagem=${cCurva && cCurva.rolagem.toFixed(3)}, |.| > 0.03)`);
  ok(!!cCurva && Math.abs(cCurva.rolagem) <= CAMERA.rolagemMax + 0.02, `rolagem respeita o teto (rolagem=${cCurva && cCurva.rolagem.toFixed(3)} <= ${CAMERA.rolagemMax})`);
  teste.definirJoy(0, -1);
  rodarFrames(40);
  const cReto = teste.estadoVoo();
  ok(!!cReto && Math.abs(cReto.rolagem) < 0.03, `câmera volta a zero voando reto (rolagem=${cReto && cReto.rolagem.toFixed(3)}, |.| < 0.03)`);
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // amortecimento vertical: teletransportar o jogador 6u para cima não
  // arrasta a câmera junto de imediato — ela acompanha devagar e alcança
  const cAntes = teste.estadoVoo();
  teste.moverJogador(cAntes.jogador.x, cAntes.jogador.y + 6, cAntes.jogador.z);
  rodarFrames(3);
  const cAtraso = teste.estadoVoo();
  ok(!!cAtraso && cAtraso.camY < cAtraso.jogador.y + 5.5 - 2, `câmera atrasa na subida brusca (camY=${cAtraso && cAtraso.camY.toFixed(2)} < alvo-2=${cAtraso && (cAtraso.jogador.y + 3.5).toFixed(2)})`);
  rodarFrames(90);
  const cAlcanca = teste.estadoVoo();
  ok(!!cAlcanca && Math.abs(cAlcanca.camY - (cAlcanca.jogador.y + 5.5)) < 0.6, `câmera alcança a altura certa (camY=${cAlcanca && cAlcanca.camY.toFixed(2)} vs alvo=${cAlcanca && (cAlcanca.jogador.y + 5.5).toFixed(2)})`);

  // FOV por orientação: em retrato a câmera abre (76°) para enxergar
  elementos['gl'].clientWidth = 400; elementos['gl'].clientHeight = 800;
  (docOuvintes.resize || []).forEach(fn => fn());
  const vRetrato = teste.estadoVoo();
  ok(!!vRetrato && vRetrato.aspecto < 1, `aspecto retrato após resize (${vRetrato && vRetrato.aspecto.toFixed(2)} < 1)`);
  ok(!!vRetrato && vRetrato.fovBase === 76, `FOV base em retrato: ${vRetrato && vRetrato.fovBase} (esperado 76)`);
  elementos['gl'].clientWidth = 800; elementos['gl'].clientHeight = 600;
  (docOuvintes.resize || []).forEach(fn => fn());
  rodarFrames(3);
  const vPaisagem2 = teste.estadoVoo();
  ok(!!vPaisagem2 && vPaisagem2.fovBase === 58, `FOV base volta a 58 em paisagem (fovBase=${vPaisagem2 && vPaisagem2.fovBase})`);

  // tutorial: quem já completou noite não vê dica; estreante vê os 5 passos
  const t0 = teste.estadoTutorial();
  ok(!!t0 && t0.noitesCompletas >= 1, `noites completas no save: ${t0 && t0.noitesCompletas} (>= 1 — o tutorial não aparece)`);
  teste.novaNoite(1);
  rodarFrames(3);
  const t1 = teste.estadoTutorial();
  ok(!!t1 && t1.ativo === false, `tutorial NÃO começa para quem já jogou (ativo=${t1 && t1.ativo})`);
  ok(teste.forcarTutorial(), 'forcarTutorial liga o tutorial');
  const t2 = teste.estadoTutorial();
  ok(!!t2 && t2.ativo && t2.passo === 0, `tutorial passo 0 (passo=${t2 && t2.passo})`);
  ok(!!t2 && String(t2.texto).includes('joystick'), `dica 0 fala do joystick (texto="${t2 && t2.texto}")`);
  ok(!!t2 && t2.visivel === 'block', `dica 0 visível na tela (display=${t2 && t2.visivel})`);
  // passo 0 -> 1: o jogador voou para longe do ponto inicial
  const j0 = teste.estadoVoo().jogador;
  teste.moverJogador(j0.x + 10, j0.y, j0.z);
  rodarFrames(3);
  const t3 = teste.estadoTutorial();
  ok(!!t3 && t3.passo === 1, `voar avança para o passo 1 (passo=${t3 && t3.passo})`);
  ok(!!t3 && String(t3.texto).includes('subir'), `dica 1 fala de subir/descer (texto="${t3 && t3.texto}")`);
  // passo 1 -> 2: o jogador subiu — agora vem o passo da Agência
  const j1 = teste.estadoVoo().jogador;
  teste.moverJogador(j1.x, j1.y + 5, j1.z);
  rodarFrames(3);
  const t4 = teste.estadoTutorial();
  ok(!!t4 && t4.passo === 2, `subir avança para o passo 2 (passo=${t4 && t4.passo})`);
  ok(!!t4 && String(t4.texto).includes('AGÊNCIA'), `dica 2 fala da Agência (texto="${t4 && t4.texto}")`);
  // passo 2 -> 3: pousar na Agência carrega a mochila (o tutorial lê
  // a mochila no frame seguinte ao carregamento) — mas o passo tem
  // minSeg 3s de leitura, então precisa de ~100 frames para avançar
  const ag = teste.posAgencia();
  teste.moverJogador(ag.x, ag.y, ag.z);
  rodarFrames(100);
  const t45 = teste.estadoTutorial();
  ok(!!t45 && t45.passo >= 3, `carregar na Agência avança para o passo 3 (passo=${t45 && t45.passo})`);
  ok(String(TUTORIAL_VOO[3].texto).includes('seta'), `dica 3 fala da seta (texto="${TUTORIAL_VOO[3].texto}")`);
  // 🪟 passo 3 -> 4: a dica "Perto da janela" só aparece no raio real
  // da entrega (7u) — antes o passo 3 avançava a 20u (e sozinho após
  // 10s), e o ENTREGAR morria em silêncio longe da janela (achado do
  // teste real no navegador, 2026-12-08: 12 toques sem nenhuma entrega
  // com a dica acesa). A 10u da janela, nem 10s de espera nem a
  // proximidade avançam o passo; o botão responde "chegue mais perto"
  // sem entregar nada — e na janela o passo vira o 4 com a dica acesa.
  const alvoTut = teste.forcarPedido('voar');
  ok(!!alvoTut, 'pedido de Voar forçado para o teste do tutorial');
  const entregasAntesTut = teste.estadoEstatisticas().entregas;
  teste.moverJogador(alvoTut.janelaPos.x, alvoTut.janelaPos.y, alvoTut.janelaPos.z + alvoTut.frente * 10);
  rodarFrames(340);
  const t5a = teste.estadoTutorial();
  ok(!!t5a && t5a.passo === 3, `a 10u da janela o passo 3 NÃO avança nem após 10s (passo=${t5a && t5a.passo})`);
  ok(!!t5a && String(t5a.texto).includes('seta'), `a 10u a dica ainda é a da seta (texto="${t5a && t5a.texto}")`);
  ok(elementos['dica-entregar'].style.display === 'none', 'a 10u a dica ENTREGAR não aparece (fora do raio de 7u)');
  elementos['btn-entregar'].click();
  rodarFrames(2);
  ok(String(elementos['msg'].textContent).includes('mais perto'), `ENTREGAR a 10u avisa para chegar mais perto ("${elementos['msg'].textContent}")`);
  ok(teste.estadoEstatisticas().entregas === entregasAntesTut, `ENTREGAR a 10u não entrega (entregas=${teste.estadoEstatisticas().entregas})`);
  // na janela o passo vira o 4 e a dica ENTREGAR aparece
  teste.moverJogador(alvoTut.janelaPos.x, alvoTut.janelaPos.y, alvoTut.janelaPos.z);
  rodarFrames(3);
  const t5 = teste.estadoTutorial();
  ok(!!t5 && t5.passo === 4, `na janela o passo vira o 4 (passo=${t5 && t5.passo})`);
  ok(!!t5 && String(t5.texto).includes('ENTREGAR'), `dica 4 fala de ENTREGAR (texto="${t5 && t5.texto}")`);
  ok(elementos['dica-entregar'].style.display === 'block', 'na janela a dica ENTREGAR aparece');
  // 🟢 passo 4 com recuo: a dica "Perto da janela" só vale colada na
  // janela — se o jogador voar para longe sem entregar, o passo volta
  // para o 3 ("siga a seta") em vez de mentir que ele está perto da
  // janela do outro lado do mapa (sonda ao vivo do 4º teste real,
  // 2026-12-08, confirmada 2×: a pílula ficou visível até no limite do
  // mapa e de volta na Agência). O recuo vale além de 9u (raio da
  // entrega 7u + 2u de folga, para não piscar 3↔4 na borda do raio).
  ok(TUTORIAL_VOO[4] && TUTORIAL_VOO[4].recuoU === 9, `passo 4 tem recuoU 9 (recuoU=${TUTORIAL_VOO[4] && TUTORIAL_VOO[4].recuoU})`);
  // a 8u (fora do raio da entrega, dentro da folga) o passo 4 SEGURA
  teste.moverJogador(alvoTut.janelaPos.x, alvoTut.janelaPos.y, alvoTut.janelaPos.z + alvoTut.frente * 8);
  rodarFrames(3);
  const t5b = teste.estadoTutorial();
  ok(!!t5b && t5b.passo === 4, `a 8u da janela o passo 4 segura (passo=${t5b && t5b.passo})`);
  ok(!!t5b && String(t5b.texto).includes('ENTREGAR'), `a 8u a dica ainda é a de ENTREGAR (texto="${t5b && t5b.texto}")`);
  // longe da janela (15u acima dela — longe de TODA janela, não só
  // desta) o passo recua para o 3 e a dica volta a ser a da seta
  teste.moverJogador(alvoTut.janelaPos.x, alvoTut.janelaPos.y + 15, alvoTut.janelaPos.z);
  rodarFrames(3);
  const t5c = teste.estadoTutorial();
  ok(!!t5c && t5c.passo === 3, `longe da janela o passo recua para o 3 (passo=${t5c && t5c.passo})`);
  ok(!!t5c && String(t5c.texto).includes('seta'), `longe da janela a dica volta a ser a da seta (texto="${t5c && t5c.texto}")`);
  // de volta à janela o passo avança para o 4 de novo — o vai-e-volta
  // é reversível, o tutorial não trava no 3 depois do recuo
  teste.moverJogador(alvoTut.janelaPos.x, alvoTut.janelaPos.y, alvoTut.janelaPos.z);
  rodarFrames(3);
  const t5d = teste.estadoTutorial();
  ok(!!t5d && t5d.passo === 4, `de volta à janela o passo volta para o 4 (passo=${t5d && t5d.passo})`);
  ok(!!t5d && String(t5d.texto).includes('ENTREGAR'), `de volta à janela a dica é a de ENTREGAR (texto="${t5d && t5d.texto}")`);
  // passo 4 -> fim: a primeira entrega encerra o tutorial
  const ent = teste.entregarPrimeira();
  rodarFrames(3);
  const t6 = teste.estadoTutorial();
  ok(!!ent && ent.entregue, `entrega da dica 4 funcionou (ganho=${ent && ent.ganho})`);
  ok(!!t6 && t6.ativo === false && t6.visivel === 'none', `tutorial some após a 1ª entrega (ativo=${t6 && t6.ativo}, display=${t6 && t6.visivel})`);
  // modo foto esconde a dica e a devolve ao sair (sem aparecer no print)
  ok(teste.forcarTutorial(), 'tutorial ligado de novo para o teste do modo foto');
  elementos['btn-foto'].click();
  rodarFrames(2);
  const tFoto = teste.estadoTutorial();
  ok(!!tFoto && tFoto.visivel === 'none', `modo foto esconde a dica (display=${tFoto && tFoto.visivel})`);
  (docOuvintes.keydown || []).forEach(fn => fn({ code: 'KeyC', preventDefault() {} }));
  rodarFrames(2);
  const tFoto2 = teste.estadoTutorial();
  ok(!!tFoto2 && tFoto2.visivel === 'block', `sair do modo foto devolve a dica (display=${tFoto2 && tFoto2.visivel})`);
  teste.voltarMenu();

  // paisagem no CSS e a dica no HTML: os arquivos batem com o JS
  const css = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(css.includes('@media (orientation: landscape) and (max-height: 500px)'), 'CSS tem regra de paisagem (orientation: landscape, max-height 500px)');
  ok(css.includes('#dica-voo'), 'CSS tem o estilo da dica de voo (#dica-voo)');
  ok(css.includes('width: 76px') && css.includes('width: 112px'), 'CSS encolhe ENTREGAR (76px) e o joystick (112px) em paisagem');
  ok(css.includes('width: 80px') && css.includes('#minimapa'), 'CSS encolhe o minimapa em paisagem (80px)');
  const html = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(html.includes('id="dica-voo"'), 'index.html tem o elemento da dica de voo');
  ok(html.includes('A história te apresenta'), 'menu avisa que a história apresenta o jogo');
}

// ---------- 🎯 Direção firme: o voo para de balançar de um lado para o outro ----------
// Veredito do Isaac jogando no celular (2026-12-07, 19:08): o voo "vai
// pra um lado e vai pro outro". A causa estava no caminho da entrada:
// o rumo perseguia o rumoAlvo com taxa linear (5 × erro) e o desejo
// era relativo ao rumo — um polegar 10° torto virava ~50°/s, o jogador
// corrigia para o outro lado e balançava sem parar (a simulação do
// diagnóstico: 5° torto = 75° de rumo em 3s; 10° = 150°). A correção é
// no caminho da entrada, em três filtros: (1) só o lateral do joystick
// é suavizado (o frente/trás fica cru, para a resposta imediata não
// mudar); (2) um cone de ~3,4° ao redor do "reto" não vira curva; (3)
// a taxa de giro cresce com o quadrado do erro de rumo (pequeno é
// manso, grande é rápido, com teto). O corpo e a câmera passam a
// inclinar com a taxa de giro de verdade, não com o erro de rumo —
// voando quase reto, o corpo fica nivelado e o horizonte não balança.
if (teste) {
  ok(!!VOO.direcaoFirme, 'config VOO.direcaoFirme existe');
  ok(!!VOO.direcaoFirme && VOO.direcaoFirme.suavizacao === 10 && VOO.direcaoFirme.coneReto === 0.06
    && VOO.direcaoFirme.giroMax === 2.8 && VOO.direcaoFirme.curva === 2,
  `direcaoFirme: suavizacao=${VOO.direcaoFirme && VOO.direcaoFirme.suavizacao}, cone=${VOO.direcaoFirme && VOO.direcaoFirme.coneReto}, giroMax=${VOO.direcaoFirme && VOO.direcaoFirme.giroMax}, curva=${VOO.direcaoFirme && VOO.direcaoFirme.curva} (esperado 10/0.06/2.8/2)`);
  ok(CAMERA.rolagemCurva === 0.043, `CAMERA.rolagemCurva agora é por rad/s de giro: ${CAMERA.rolagemCurva} (esperado 0.043)`);
  // rua principal, sem corrente, segredo, fragmento ou anel no caminho
  // e com o Comedor estacionado longe — o mesmo cenário da seção do
  // rasante, para o rumo e o banco medirem só a direção
  const voarRua = () => {
    teste.novaNoite(1);
    teste.limparCorrentes(); teste.limparSegredos(); teste.limparFragmentos(); teste.limparAneis();
    teste.moverComedorPara(0, 60, 10, 40);
    teste.moverJogador(-40, 3, 0);
    teste.definirRumo(Math.PI / 2);
    rodarFrames(3);
  };
  const joyAngulo = graus => {
    const a = graus * Math.PI / 180;
    return [Math.sin(a) * 0.9, -Math.cos(a) * 0.9];
  };
  // polegar 3° torto voa reto: o cone zera o lateral e o rumo não mexe
  voarRua();
  const r3a = teste.estadoVoo().rumo;
  const j3 = joyAngulo(3); teste.definirJoy(j3[0], j3[1]);
  rodarFrames(90);
  const v3 = teste.estadoVoo();
  ok(!!v3 && Math.abs(v3.rumo - r3a) < 0.005, `polegar 3° torto não vira nada (Δrumo=${(v3.rumo - r3a).toFixed(4)} < 0,005 em 90 frames)`);
  ok(!!v3 && Math.abs(v3.banco) < 0.02, `corpo nivelado com 3° (banco=${v3.banco.toFixed(3)}, |.| < 0,02)`);
  teste.definirJoy(0, 0);
  // polegar 10° torto vira devagar: ~5°/s em vez de ~50°/s, e o corpo
  // quase não inclina — o "quase reto" virou quase reto de verdade
  voarRua();
  const r10a = teste.estadoVoo().rumo;
  const j10 = joyAngulo(10); teste.definirJoy(j10[0], j10[1]);
  rodarFrames(90);
  const v10 = teste.estadoVoo();
  ok(!!v10 && (v10.rumo - r10a) > 0.05 && (v10.rumo - r10a) < 0.35,
    `polegar 10° torto vira devagar (Δrumo=${(v10.rumo - r10a).toFixed(2)} rad em 90 frames, esperado 0,05–0,35)`);
  ok(!!v10 && Math.abs(v10.banco) < 0.08, `corpo quase nivelado com 10° (banco=${v10.banco.toFixed(3)}, |.| < 0,08)`);
  teste.definirJoy(0, 0);
  // prova de sensibilidade: com o comportamento antigo (curva linear,
  // sem cone, sem filtro) o MESMO polegar de 10° virava ~50°/s — a
  // prova é na config, não no código: curva 1 + cone 0 + filtro
  // instantâneo reproduzem o antigo, e os dois checks têm que falhar
  // no sentido contrário (muito rumo, muito banco)
  VOO.direcaoFirme.curva = 1; VOO.direcaoFirme.coneReto = 0; VOO.direcaoFirme.suavizacao = 1000;
  voarRua();
  const rAa = teste.estadoVoo().rumo;
  const jA = joyAngulo(10); teste.definirJoy(jA[0], jA[1]);
  rodarFrames(90);
  const vA = teste.estadoVoo();
  ok(!!vA && (vA.rumo - rAa) > 0.8, `sem a direção firme o mesmo polegar vira muito (Δrumo=${(vA.rumo - rAa).toFixed(2)} > 0,8 em 90 frames)`);
  ok(!!vA && Math.abs(vA.banco) > 0.12, `sem a direção firme o corpo inclina junto (banco=${vA.banco.toFixed(2)}, |.| > 0,12)`);
  teste.definirJoy(0, 0);
  VOO.direcaoFirme.curva = 2; VOO.direcaoFirme.coneReto = 0.06; VOO.direcaoFirme.suavizacao = 10;
  // giro grande continua rápido: totalmente para o lado, a taxa de
  // giro bate no teto (giroMax) e o corpo inclina até o teto
  voarRua();
  teste.definirJoy(1, 0);
  rodarFrames(10);
  const rT1 = teste.estadoVoo().rumo;
  rodarFrames(10);
  const vT = teste.estadoVoo();
  ok(!!vT && (vT.rumo - rT1) > 0.6 && (vT.rumo - rT1) < 1.1,
    `giro grande continua rápido (Δrumo=${(vT.rumo - rT1).toFixed(2)} rad em 10 frames, esperado 0,60–1,10 — ~2,8 rad/s × 0,32s)`);
  ok(!!vT && vT.giro > 2.5 && vT.giro <= 2.8, `taxa de giro bate no teto (giro=${vT.giro.toFixed(2)} rad/s, esperado 2,5–2,8)`);
  ok(!!vT && Math.abs(vT.banco) > 0.35, `corpo inclina no giro grande (banco=${vT.banco.toFixed(2)}, |.| > 0,35)`);
  teste.definirJoy(0, 0);
  // suavização: o solavanco lateral não chega ao rumo de uma vez — o
  // filtro segura no 1º frame e alcança o comando em ~30 frames
  voarRua();
  teste.definirJoy(0, -1);
  rodarFrames(30);
  teste.definirJoy(1, 0);
  rodarFrames(1);
  const s1 = teste.estadoVoo().joyLatSuave;
  ok(!!s1 || s1 === 0, 'gancho joyLatSuave existe');
  ok(Math.abs(s1) < 0.35, `o filtro segura o solavanco (lateral filtrado=${s1.toFixed(2)} após 1 frame, < 0,35)`);
  rodarFrames(30);
  const s2 = teste.estadoVoo().joyLatSuave;
  ok(Math.abs(s2) > 0.9, `o filtro alcança o comando (lateral filtrado=${s2.toFixed(2)} após 30 frames, > 0,9)`);
  teste.definirJoy(0, 0);
  // teclado: a seta para a esquerda ainda vira (o filtro não engole
  // o teclado — o lateral dele passa pelo mesmo caminho)
  voarRua();
  const rKa = teste.estadoVoo().rumo;
  teste.segurarTecla('ArrowLeft');
  rodarFrames(60);
  const vK = teste.estadoVoo();
  ok(!!vK && (rKa - vK.rumo) > 1.0, `tecla ◀ vira para a esquerda (Δrumo=${(rKa - vK.rumo).toFixed(2)} > 1,0 em 60 frames)`);
  teste.soltarTecla('ArrowLeft');
  teste.definirJoy(0, 0);
  // vento da Noite 4: continua empurrando para o lado, e a correção
  // (lateral de ~14°) não é comida pelo cone — o jogador ainda pode
  // compensar o vento segurando o joystick torto
  teste.novaNoite(4);
  teste.limparCorrentes(); teste.limparSegredos();
  teste.moverComedorPara(0, 60, 10, 40);
  teste.moverJogador(0, 10, 0);
  teste.definirJoy(0, 0);
  rodarFrames(3);
  const xV0 = teste.estadoVoo().jogador.x;
  rodarFrames(60);
  const xV1 = teste.estadoVoo().jogador.x;
  ok(xV1 - xV0 > 0.5, `o vento da Noite 4 empurra para o lado (x ${xV0.toFixed(1)} -> ${xV1.toFixed(1)}, > 0,5)`);
  teste.novaNoite(4);
  teste.limparCorrentes(); teste.limparSegredos();
  teste.moverComedorPara(0, 60, 10, 40);
  teste.moverJogador(0, 10, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0.25, -0.97);
  rodarFrames(3);
  const rC0 = teste.estadoVoo().rumo;
  rodarFrames(90);
  const vC = teste.estadoVoo();
  ok(!!vC && (vC.rumo - rC0) > 0.15, `a correção do vento continua virando (Δrumo=${(vC.rumo - rC0).toFixed(2)} > 0,15 em 90 frames)`);
  teste.definirJoy(0, 0);
  teste.voltarMenu();
}

// ---------- 🎓 Introdução e tutorial guiado ----------
// Abertura narrativa para o jogador novo, passo da Agência no tutorial
// de voo e dicas de primeira vez (turbo e Comedor) na hora em que cada
// sistema aparece — nunca antes e nunca duas vezes.
if (teste) {
  // constantes: a intro tem história em 2 parágrafos e 3 passos; as
  // guias cobrem o turbo e o Comedor
  ok(!!INTRO, 'const INTRO existe');
  ok(Array.isArray(INTRO.historia) && INTRO.historia.length === 2, `intro tem 2 parágrafos de história (${INTRO.historia.length})`);
  ok(Array.isArray(INTRO.passos) && INTRO.passos.length === 3, `intro resume o jogo em 3 passos (${INTRO.passos.length})`);
  ok(String(INTRO.passos[0]).includes('AGÊNCIA'), `passo 1 da intro é carregar na Agência ("${INTRO.passos[0]}")`);
  ok(!!GUIAS && !!GUIAS.turbo && !!GUIAS.comedor, 'guias de turbo e Comedor existem');
  ok(String(GUIAS.comedor.texto).includes('PÓ'), `guia do Comedor explica o Pó ("${GUIAS.comedor.texto}")`);

  // jogador novo: JOGAR abre a intro em vez de ir direto para a noite
  teste.redefinirJogadorNovo();
  teste.voltarMenu();
  rodarFrames(2);
  const i0 = teste.estadoIntro();
  ok(!!i0 && i0.jogadorNovo, 'jogador novo detectado (0 noites, intro não vista)');
  elementos['btn-jogar'].click();
  rodarFrames(2);
  const i1 = teste.estadoIntro();
  ok(!!i1 && i1.visivel === 'flex', `JOGAR abre a intro para jogador novo (display=${i1 && i1.visivel})`);
  ok(!!i1 && i1.menu === 'none', `menu some atrás da intro (display=${i1 && i1.menu})`);
  ok(!!i1 && String(i1.titulo).includes('Entregador de Sonhos'), `intro conta quem você é (título="${i1 && i1.titulo}")`);
  ok(!!i1 && i1.comecar === 'block' && i1.voltar === 'none', 'intro no modo começar mostra só o botão de começar');
  // começar a primeira noite marca a intro como vista (não repete)
  elementos['btn-intro-comecar'].click();
  rodarFrames(5);
  const g0 = teste.estadoGuias();
  ok(!!g0 && g0.guias.intro === true, 'começar a noite marca a intro como vista');
  const i2 = teste.estadoIntro();
  ok(!!i2 && i2.visivel === 'none', `intro some ao começar a noite (display=${i2 && i2.visivel})`);
  // segunda vez: JOGAR vai direto para a noite, sem intro
  teste.voltarMenu();
  rodarFrames(2);
  elementos['btn-jogar'].click();
  rodarFrames(3);
  const i3 = teste.estadoIntro();
  ok(!!i3 && i3.visivel === 'none' && i3.jogadorNovo === false, 'JOGAR não repete a intro (jogadorNovo=false)');
  teste.voltarMenu();
  // "📖 A história" no menu reabre a intro só para ler
  elementos['btn-historia'].click();
  rodarFrames(2);
  const i4 = teste.estadoIntro();
  ok(!!i4 && i4.visivel === 'flex', `botão de história reabre a intro (display=${i4 && i4.visivel})`);
  ok(!!i4 && i4.comecar === 'none' && i4.voltar === 'block', 'intro no modo leitura mostra só o botão de voltar');
  elementos['btn-intro-voltar'].click();
  rodarFrames(2);
  const i5 = teste.estadoIntro();
  ok(!!i5 && i5.visivel === 'none' && i5.menu === 'flex', 'voltar da intro devolve ao menu');

  // tutorial guiado: o passo da Agência aparece entre subir e a seta
  ok(TUTORIAL_VOO.length === 5, `tutorial tem 5 passos (${TUTORIAL_VOO.length})`);
  ok(String(TUTORIAL_VOO[2].texto).includes('AGÊNCIA'), `passo 2 ensina a carregar na Agência ("${TUTORIAL_VOO[2].texto}")`);
  ok(String(TUTORIAL_VOO[3].texto).includes('seta'), `passo 3 fala da seta ("${TUTORIAL_VOO[3].texto}")`);
  ok(String(TUTORIAL_VOO[4].texto).includes('ENTREGAR'), `passo 4 fala de ENTREGAR ("${TUTORIAL_VOO[4].texto}")`);

  // guia do turbo: aparece ao usar o turbo pela 1ª vez, nunca de novo
  teste.redefinirGuias();
  teste.novaNoite(1);
  teste.limparCorrentes();
  rodarFrames(3);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('turbo');
  rodarFrames(5);
  const gt1 = teste.estadoGuias();
  ok(!!gt1 && gt1.guias.turbo === true, 'usar o turbo marca a guia como vista');
  ok(!!gt1 && gt1.visivel === 'block' && String(gt1.texto).includes('Turbo'), `guia do turbo aparece na tela ("${gt1 && gt1.texto}")`);
  teste.esconderGuia();
  teste.soltarBotaoVoo('turbo');
  teste.definirJoy(0, 0);
  rodarFrames(3);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('turbo');
  rodarFrames(5);
  const gt2 = teste.estadoGuias();
  ok(!!gt2 && gt2.visivel === 'none', 'guia do turbo não repete na 2ª vez');
  teste.soltarBotaoVoo('turbo');
  teste.definirJoy(0, 0);

  // guia do Comedor: aparece na 1ª perseguição (Noite 2), nunca de novo
  teste.redefinirGuias();
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a 1ª perseguição desta seção precisa começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da 1ª perseguição');
  teste.moverComedorPerto(15);
  rodarFrames(5);
  const gc1 = teste.estadoGuias();
  ok(!!gc1 && gc1.guias.comedor === true, '1ª perseguição marca a guia como vista');
  ok(!!gc1 && gc1.visivel === 'block' && String(gc1.texto).includes('Comedor'), `guia do Comedor aparece na tela ("${gc1 && gc1.texto}")`);
  // a guia some no menu e não volta
  teste.voltarMenu();
  rodarFrames(2);
  const gc2 = teste.estadoGuias();
  ok(!!gc2 && gc2.visivel === 'none', 'guia some ao voltar ao menu');

  // HTML e CSS batem com o JS novo
  const html2 = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(html2.includes('id="tela-intro"'), 'index.html tem a tela da intro');
  ok(html2.includes('id="dica-guia"'), 'index.html tem o elemento da guia');
  ok(html2.includes('id="btn-historia"'), 'index.html tem o botão de história no menu');
  const css2 = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(css2.includes('#dica-guia'), 'CSS tem o estilo da guia (#dica-guia)');
  ok(css2.includes('.intro-passo'), 'CSS tem os cartões dos passos da intro (.intro-passo)');
}

// ---------- 🧪 Oficina de Sonhos: melhorar e lapidar sonhos ----------
// constantes de tuning: níveis custam 40/90 ⭐ e pagam ×1,25/×1,5;
// lapidar custa 10 ⭐ e vale o dobro na próxima entrega do tipo
ok(!!Oficina, 'módulo Oficina existe (oficina.js)');
ok(OFICINA.custosNivel[0] === 40 && OFICINA.custosNivel[1] === 90, `oficina: custos de nível=${JSON.stringify(OFICINA.custosNivel)} ⭐ (esperado [40, 90])`);
ok(OFICINA.multNivel[0] === 1 && OFICINA.multNivel[1] === 1.25 && OFICINA.multNivel[2] === 1.5, `oficina: multiplicadores=${JSON.stringify(OFICINA.multNivel)} (esperado [1, 1.25, 1.5])`);
ok(OFICINA.custoLapidar === 10 && OFICINA.multLapidado === 2, `oficina: lapidar custa ${OFICINA.custoLapidar} ⭐ e vale ×${OFICINA.multLapidado} (esperado 10 e ×2)`);
{
  // save padrão nasce com a oficina zerada (7 tipos no Nv.1)
  const pad = Save.padrao();
  ok(pad.oficina && Object.keys(pad.oficina.niveis).length === 7 && SONHOS.every(s => pad.oficina.niveis[s.id] === 1) && pad.oficina.lapidado === null && Object.keys(pad.oficina.ultimaNoite).length === 0,
    'save padrão: oficina com 7 tipos no Nv.1, nada lapidado');
  // save antigo sem oficina: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 5, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.oficina && SONHOS.every(s => antigo.oficina.niveis[s.id] === 1) && antigo.oficina.lapidado === null && antigo.moedas === 5,
    `migração: save antigo ganha oficina zerada sem perder moedas (moedas=${antigo.moedas})`);
  // melhorar num save avulso: Nv.1→2 custa 40, Nv.2→3 custa 90, no Nv.3 não compra
  const s = Save.padrao(); s.moedas = 200;
  const m1 = Oficina.melhorar(s, 'voar');
  ok(m1.ok === true && m1.nivel === 2 && m1.custo === 40 && s.moedas === 160, `melhorar Voar Nv.1→2: custa 40 ⭐ (moedas=${s.moedas})`);
  ok(Oficina.multNivel(2) === 1.25, 'Nv.2 paga ×1,25 na entrega');
  const m2 = Oficina.melhorar(s, 'voar');
  ok(m2.ok === true && m2.nivel === 3 && m2.custo === 90 && s.moedas === 70, `melhorar Voar Nv.2→3: custa 90 ⭐ (moedas=${s.moedas})`);
  ok(Oficina.multNivel(3) === 1.5, 'Nv.3 paga ×1,5 na entrega');
  const m3 = Oficina.melhorar(s, 'voar');
  ok(m3.ok === false && s.moedas === 70, 'no Nv.3 não compra mais (moedas intactas)');
  ok(Oficina.melhorar(s, 'inexistente').ok === false, 'tipo inválido não melhora');
  const pobre = Save.padrao(); pobre.moedas = 10;
  ok(Oficina.melhorar(pobre, 'mar').ok === false && pobre.moedas === 10, 'sem ⭐ não compra (moedas intactas)');
  // lapidar num save avulso: precisa de 2 entregas na última noite,
  // só 1 por vez, e cobra 10 ⭐
  const l = Save.padrao(); l.moedas = 100;
  ok(Oficina.podeLapidar(l, 'voar') === false, 'sem entregas na última noite não dá para lapidar');
  l.oficina.ultimaNoite = { voar: 2, mar: 1 };
  ok(Oficina.podeLapidar(l, 'voar') === true && Oficina.podeLapidar(l, 'mar') === false,
    'só o tipo com 2 entregas na última noite pode ser lapidado');
  const lap1 = Oficina.lapidar(l, 'voar');
  ok(lap1.ok === true && lap1.custo === 10 && l.moedas === 90 && l.oficina.lapidado === 'voar',
    `lapidar Voar: custa 10 ⭐ (moedas=${l.moedas}, lapidado=${l.oficina.lapidado})`);
  ok(Oficina.podeLapidar(l, 'mar') === false && Oficina.lapidar(l, 'mar').ok === false,
    'com um sonho lapidado não dá para lapidar outro');
  ok(Oficina.lapidar(l, 'voar').ok === false, 'o mesmo tipo não lapida duas vezes');
  if (teste) {
    // tela da Oficina: abre do menu, mostra os 7 tipos e o botão voltar
    const disp = teste.mostrarOficina('menu');
    ok(disp === 'flex', `tela da Oficina abre (display=${disp})`);
    ok(String(elementos['oficina-niveis'].innerHTML).includes('Voar') && String(elementos['oficina-niveis'].innerHTML).includes('MELHORAR'),
      'tela mostra os 7 tipos com o botão de melhorar');
    ok(String(elementos['oficina-lapidar'].innerHTML).includes('Nada para lapidar'),
      'sem entregas na última noite, a lapidação avisa que não há nada');
    ok(String(elementos['btn-oficina-voltar'].textContent).includes('MENU'),
      'voltar da Oficina (origem menu) volta ao menu');
    // voltar à loja: origem 'loja' muda o botão e devolve à loja
    teste.mostrarOficina('loja');
    ok(String(elementos['btn-oficina-voltar'].textContent).includes('LOJA'),
      'voltar da Oficina (origem loja) volta à loja');
    elementos['btn-oficina-voltar'].click();
    ok(elementos['tela-loja'].style.display === 'flex', 'clicar em voltar à loja mostra a loja');
    // 🔧 Lapidar mais barato (custo 20 → 10 ⭐): o lapidado Nv.1 na 1ª
    // metade paga 30 (15 × 2) — extra de +15 contra o custo de 10, lucro
    // de +5; com o preço antigo o mesmo sonho dava −5 (extra +15 − 20).
    teste.darMoedas(100);
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    teste.definirUltimaNoite({ voar: 2 });
    const lapNv1 = teste.lapidarSonho('voar');
    ok(lapNv1.ok === true && lapNv1.custo === 10 && teste.estadoOficina().lapidado === 'voar',
      `lapidar Nv.1 no jogo custa 10 ⭐ (custo=${lapNv1 && lapNv1.custo}, lapidado=${teste.estadoOficina().lapidado})`);
    const alvoNv1 = teste.forcarPedido('voar');
    ok(!!alvoNv1, 'pedido de Voar forçado para a lapidada Nv.1');
    teste.recarregar();
    const popAntesLapNv1 = teste.estadoPopup().ativos;
    const entLapNv1 = teste.entregarTipo('voar');
    ok(!!entLapNv1 && entLapNv1.ganho === 30, `entrega lapidada Nv.1 na 1ª metade: +${entLapNv1 && entLapNv1.ganho} ⭐ (esperado 30 = 15 × 2; lucro +5 sobre o custo 10)`);
    rodarFrames(2);
    const pqLapNv1 = teste.estadoPopup();
    ok(!!pqLapNv1 && pqLapNv1.lista.slice(popAntesLapNv1).some(p => p.texto === '+30 ⭐' && p.classe === 'lapidado'),
      `popup da lapidada Nv.1 é "+30 ⭐" da classe lapidado (novos=${JSON.stringify(pqLapNv1 && pqLapNv1.lista.slice(popAntesLapNv1))})`);
    // 2ª metade: o relógio falso anda 65s e a entrega cai na 2ª metade —
    // o lapidado Nv.1 paga 20 (10 × 2), extra de +10, exatamente o custo:
    // nunca perde ⭐ (o dt do loop é travado em 0,05s, então o salto não
    // encerra a noite nem bagunça a física)
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    teste.definirUltimaNoite({ voar: 2 });
    const lapNv1T = teste.lapidarSonho('voar');
    ok(lapNv1T.ok === true && lapNv1T.custo === 10, 'segunda lapidação Nv.1 na mesma sessão custa 10 ⭐');
    const alvoNv1T = teste.forcarPedido('voar');
    ok(!!alvoNv1T, 'pedido de Voar forçado para a lapidada da 2ª metade');
    teste.recarregar();
    tempoFake += 65000;
    const entLapNv1T = teste.entregarTipo('voar');
    ok(!!entLapNv1T && entLapNv1T.ganho === 20, `entrega lapidada Nv.1 na 2ª metade: +${entLapNv1T && entLapNv1T.ganho} ⭐ (esperado 20 = 10 × 2; extra +10 = custo 10, nunca perde)`);
    // ganho com nível: Voar no Nv.3 paga ×1,5 (15 → 23 na 1ª metade)
    teste.darMoedas(300);
    teste.melhorarSonho('voar'); // Nv.2
    teste.melhorarSonho('voar'); // Nv.3
    ok(teste.estadoOficina().niveis.voar === 3, 'Voar no Nv.3 no jogo');
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    const alvo = teste.forcarPedido('voar');
    ok(!!alvo, 'pedido de Voar forçado na Noite 1');
    const marc = teste.estadoMarcador('voar');
    ok(!!marc && marc.nivel === 3 && marc.raioOrbe > 0.62, `marcador Nv.3 é maior (raio=${marc && marc.raioOrbe})`);
    const moch = teste.recarregar();
    ok(moch.includes('voar'), 'mochila recarregada com Voar');
    ok(String(elementos['hud-mochila'].textContent).includes('Voar ★★'), `mochila mostra o nível do sonho ("${elementos['hud-mochila'].textContent}")`);
    const entNv = teste.entregarTipo('voar');
    ok(!!entNv && entNv.ganho === 23, `entrega Nv.3: +${entNv && entNv.ganho} ⭐ (esperado 23 = 15 × 1,5)`);
    // lapidado: 2 entregas de Voar na última noite → lapidar → a
    // próxima entrega de Voar vale o dobro (com o Nv.3 e o combo da 2ª
    // entrega seguida: (15 + 2) × 1,5 × 2 = 51 — extra de +25 contra o
    // custo de 10, lucro de +15; com o preço antigo o lucro era +5)
    teste.definirUltimaNoite({ voar: 2, mar: 1 });
    const lap = teste.lapidarSonho('voar');
    ok(lap.ok === true && teste.estadoOficina().lapidado === 'voar', 'Voar lapidado no jogo');
    teste.mostrarOficina('menu');
    ok(String(elementos['oficina-lapidar'].innerHTML).includes('lapidado'), 'tela mostra o sonho lapidado esperando entrega');
    const alvo2 = teste.forcarPedido('voar');
    ok(!!alvo2, 'segundo pedido de Voar forçado');
    const marc2 = teste.estadoMarcador('voar');
    ok(!!marc2 && marc2.lapidado === true, 'marcador do lapidado tem a marca 💎');
    teste.recarregar();
    ok(String(elementos['hud-mochila'].textContent).includes('💎 Voar'), `mochila mostra o lapidado ("${elementos['hud-mochila'].textContent}")`);
    const popAntesLap = teste.estadoPopup().ativos;
    const entLap = teste.entregarTipo('voar');
    ok(!!entLap && entLap.ganho === 51, `entrega lapidada Nv.3: +${entLap && entLap.ganho} ⭐ (esperado 51 = (15 + 2 de combo) × 1,5 × 2)`);
    // 🔥 Combo mostra o valor real na lapidada: sem combo a entrega
    // valeria 45 (15 × 1,5 × 2), com combo 51 — o combo pagou +6, não +2
    rodarFrames(2);
    const pqLap = teste.estadoPopup();
    ok(!!pqLap && pqLap.lista.slice(popAntesLap).some(p => p.texto === '+51 ⭐ 🔥 x2 (+6 ⭐)' && p.classe === 'lapidado'),
      `popup da lapidada mostra o valor real "+51 ⭐ 🔥 x2 (+6 ⭐)" (novos=${JSON.stringify(pqLap && pqLap.lista.slice(popAntesLap))})`);
    const rLap = teste.estadoResumo();
    ok(!!rLap && rLap.comboBonus === 6 && rLap.melhorCombo === 2,
      `resumo da lapidada conta +6 de combo (comboBonus=${rLap && rLap.comboBonus}, melhor=${rLap && rLap.melhorCombo}, esperado 6 e 2)`);
    // a mensagem da entrega cita o lapidado — lida aqui, antes da 3ª
    // entrega sobrescrever a linha única de #msg
    ok(String(elementos['msg'].textContent).includes('Lapidado'), `mensagem da entrega cita o lapidado ("${elementos['msg'].textContent}")`);
    // 3ª entrega seguida, Nv.3 sem lapidado: (15 + 4) × 1,5 = 29 — o
    // combo pagou +6 de verdade (29 contra 23 sem combo), não +4; a
    // noite fecha com ela (3/3), então a festa é esperada antes de seguir
    const alvo3 = teste.forcarPedido('voar');
    ok(!!alvo3, 'terceiro pedido de Voar forçado (Nv.3)');
    teste.recarregar();
    const popAntesNv3 = teste.estadoPopup().ativos;
    const entNv3 = teste.entregarTipo('voar');
    rodarFrames(2);
    const pqNv3 = teste.estadoPopup();
    ok(!!entNv3 && entNv3.ganho === 29, `Nv.3: 3ª entrega vale 29 ⭐ (ganho=${entNv3 && entNv3.ganho}, esperado (15 + 4) × 1,5)`);
    ok(!!pqNv3 && pqNv3.lista.slice(popAntesNv3).some(p => p.texto === '+29 ⭐ 🔥 x3 (+6 ⭐)' && p.classe === 'combo'),
      `popup Nv.3 mostra o valor real "+29 ⭐ 🔥 x3 (+6 ⭐)" (novos=${JSON.stringify(pqNv3 && pqNv3.lista.slice(popAntesNv3))})`);
    const rNv3 = teste.estadoResumo();
    ok(!!rNv3 && rNv3.comboBonus === 12 && rNv3.melhorCombo === 3,
      `resumo Nv.3 conta +12 de combo (comboBonus=${rNv3 && rNv3.comboBonus}, melhor=${rNv3 && rNv3.melhorCombo}, esperado 12 = 0 + 6 + 6 e 3)`);
    esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
    ok(teste.estadoOficina().lapidado === null, 'o lapidado some depois de entregue');
    // fim de noite de verdade registra as entregas por tipo: nova
    // Noite 1, entrega os 3 pedidos — a Oficina guarda 1 de cada tipo
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
    const fim = teste.estadoOficina();
    ok(Object.keys(fim.ultimaNoite).length === 3 && Object.values(fim.ultimaNoite).every(v => v === 1),
      `fim de noite registra 1 entrega de cada tipo (${JSON.stringify(fim.ultimaNoite)})`);
    ok(fim.tipos.every(t => t.podeLapidar === false),
      'com 1 entrega de cada tipo, nada pode ser lapidado ainda');
    // 🌕 Lua Vermelha com Oficina Nv.3: 1ª 35, 2ª 39 — o combo pagou
    // +4 de verdade (39 contra 35 sem combo), não +2
    teste.novaNoite(2);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    ok(teste.forcarEvento('luaVermelha'), 'forcarEvento(luaVermelha) para o combo real');
    const alvoLV1 = teste.forcarPedido('voar');
    ok(!!alvoLV1, 'pedido de Voar forçado na lua vermelha');
    teste.recarregar();
    const gLV1 = teste.entregarTipo('voar');
    ok(!!gLV1 && gLV1.ganho === 35, `lua vermelha Nv.3: 1ª entrega vale 35 ⭐ (ganho=${gLV1 && gLV1.ganho}, esperado 15 × 1,5 + 50%)`);
    const alvoLV2 = teste.forcarPedido('voar');
    ok(!!alvoLV2, 'segundo pedido de Voar forçado na lua vermelha');
    teste.recarregar();
    const popAntesLV = teste.estadoPopup().ativos;
    const gLV2 = teste.entregarTipo('voar');
    rodarFrames(2);
    const pqLV = teste.estadoPopup();
    ok(!!gLV2 && gLV2.ganho === 39, `lua vermelha Nv.3: 2ª entrega vale 39 ⭐ (ganho=${gLV2 && gLV2.ganho}, esperado (15 + 2) × 1,5 + 50%)`);
    ok(!!pqLV && pqLV.lista.slice(popAntesLV).some(p => p.texto === '+39 ⭐ 🔥 x2 (+4 ⭐)' && p.classe === 'combo'),
      `popup na lua vermelha mostra o valor real "+39 ⭐ 🔥 x2 (+4 ⭐)" (novos=${JSON.stringify(pqLV && pqLV.lista.slice(popAntesLV))})`);
    const rLV = teste.estadoResumo();
    ok(!!rLV && rLV.comboBonus === 4 && rLV.melhorCombo === 2,
      `resumo na lua vermelha conta +4 de combo (comboBonus=${rLV && rLV.comboBonus}, melhor=${rLV && rLV.melhorCombo}, esperado 4 e 2)`);
  }
  // HTML e CSS batem com o JS novo
  const html3 = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(html3.includes('id="tela-oficina"'), 'index.html tem a tela da Oficina');
  ok(html3.includes('id="btn-oficina"'), 'index.html tem o botão da Oficina no menu');
  ok(html3.includes('id="btn-oficina-loja"'), 'index.html tem o botão da Oficina na loja');
  ok(html3.includes('js/oficina.js'), 'index.html carrega js/oficina.js');
  const css3 = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(css3.includes('#oficina-niveis'), 'CSS tem o layout da Oficina (#oficina-niveis)');
  ok(css3.includes('.popup-pontos.lapidado'), 'CSS tem o popup do lapidado (.popup-pontos.lapidado)');
}

// ---------- ✨ Criação de Sonhos: elementos + receitas na Oficina (Evolução Definitiva, Fase 3) ----------
// cada entrega rende 1 elemento do tipo entregue (teto 9); 2 elementos
// viram 1 sonho criado — um curinga que serve em qualquer pedido e
// paga o multiplicador da receita (×1,5 a ×2). Só 1 por vez; as
// receitas 3 e 4 desbloqueiam com 1 e 3 sonhos criados. A fatia 2
// (2026-12-08) dobrou o livro para 8 receitas, com três jeitos de
// desbloquear: por sonhos criados (5 e 8), por entregas totais da
// carreira (25) e por histórias de moradores completas (1). A fatia 3
// (2026-12-08) acrescenta 4 receitas por história específica: cada
// uma pede a história completa de UM morador (Luna, Seu Zé, Vovó
// Nina, Theo) — o desbloqueioTipo 'historia' com desbloqueioMorador.
// A fatia 4 (2026-12-08) completa o livro com os 4 moradores
// restantes (Lúcia, Tonho, Beto, Cida) — agora os 8 moradores têm
// receita própria, 17 pares distintos de 21.
ok(!!Criacao, 'módulo Criacao existe (criacao.js)');
ok(CRIACAO.tetoElemento === 9, `criação: teto de ${CRIACAO.tetoElemento} elementos por tipo (esperado 9)`);
ok(CRIACAO.receitas.length === 17, `criação: ${CRIACAO.receitas.length} receitas (esperado 17)`);
const recFerias = CRIACAO.receitas.find(r => r.id === 'ferias');
const recExp = CRIACAO.receitas.find(r => r.id === 'expedicao');
const recBaile = CRIACAO.receitas.find(r => r.id === 'baile');
const recCaca = CRIACAO.receitas.find(r => r.id === 'caca');
const recMergulho = CRIACAO.receitas.find(r => r.id === 'mergulho');
const recAcamp = CRIACAO.receitas.find(r => r.id === 'acampamento');
const recTeatro = CRIACAO.receitas.find(r => r.id === 'teatro');
const recJardim = CRIACAO.receitas.find(r => r.id === 'jardim');
const recAurora = CRIACAO.receitas.find(r => r.id === 'aurora');
const recMorada = CRIACAO.receitas.find(r => r.id === 'morada');
const recPeixe = CRIACAO.receitas.find(r => r.id === 'peixe');
const recCaderno = CRIACAO.receitas.find(r => r.id === 'caderno');
const recPipa = CRIACAO.receitas.find(r => r.id === 'pipa');
const recPassarinho = CRIACAO.receitas.find(r => r.id === 'passarinho');
const recCarta = CRIACAO.receitas.find(r => r.id === 'carta');
const recPedal = CRIACAO.receitas.find(r => r.id === 'pedal');
const recXicara = CRIACAO.receitas.find(r => r.id === 'xicara');
ok(!!recFerias && recFerias.elementos.join('+') === 'praia+mar' && recFerias.mult === 1.5 && recFerias.desbloqueio === 0,
  `receita Férias Encantadas: Praia+Mar, ×1,5, aberta (${JSON.stringify(recFerias && recFerias.elementos)} ×${recFerias && recFerias.mult})`);
ok(!!recExp && recExp.elementos.join('+') === 'voar+aventura' && recExp.mult === 1.75 && recExp.desbloqueio === 0,
  `receita Expedição nas Nuvens: Voar+Aventura, ×1,75, aberta (${JSON.stringify(recExp && recExp.elementos)} ×${recExp && recExp.mult})`);
ok(!!recBaile && recBaile.elementos.join('+') === 'festa+jovem' && recBaile.mult === 1.75 && recBaile.desbloqueio === 1,
  `receita Baile da Juventude: Festa+Jovem, ×1,75, com 1 criado (${JSON.stringify(recBaile && recBaile.elementos)} ×${recBaile && recBaile.mult})`);
ok(!!recCaca && recCaca.elementos.join('+') === 'tesouro+aventura' && recCaca.mult === 2 && recCaca.desbloqueio === 3,
  `receita Caça ao Tesouro: Tesouro+Aventura, ×2, com 3 criados (${JSON.stringify(recCaca && recCaca.elementos)} ×${recCaca && recCaca.mult})`);
ok(!!recMergulho && recMergulho.elementos.join('+') === 'mar+voar' && recMergulho.mult === 1.75 && recMergulho.desbloqueio === 5 && recMergulho.desbloqueioTipo === 'criados',
  `receita Mergulho nas Estrelas: Mar+Voar, ×1,75, com 5 criados (${JSON.stringify(recMergulho && recMergulho.elementos)} ×${recMergulho && recMergulho.mult})`);
ok(!!recAcamp && recAcamp.elementos.join('+') === 'praia+aventura' && recAcamp.mult === 2 && recAcamp.desbloqueio === 1 && recAcamp.desbloqueioTipo === 'historias',
  `receita Acampamento sob as Estrelas: Praia+Aventura, ×2, com 1 história completa (${JSON.stringify(recAcamp && recAcamp.elementos)} ×${recAcamp && recAcamp.mult})`);
ok(!!recTeatro && recTeatro.elementos.join('+') === 'festa+tesouro' && recTeatro.mult === 2 && recTeatro.desbloqueio === 25 && recTeatro.desbloqueioTipo === 'entregas',
  `receita Teatro dos Sonhos: Festa+Tesouro, ×2, com 25 entregas (${JSON.stringify(recTeatro && recTeatro.elementos)} ×${recTeatro && recTeatro.mult})`);
ok(!!recJardim && recJardim.elementos.join('+') === 'jovem+mar' && recJardim.mult === 1.5 && recJardim.desbloqueio === 8 && recJardim.desbloqueioTipo === 'criados',
  `receita Jardim das Borboletas: Jovem+Mar, ×1,5, com 8 criados (${JSON.stringify(recJardim && recJardim.elementos)} ×${recJardim && recJardim.mult})`);
// 📈 Nv.3 — Aurora Boreal: a 9ª receita, desbloqueada pelo Nível de
// Entregador (o desbloqueioTipo 'nivel' é novo neste ciclo)
ok(!!recAurora && recAurora.elementos.join('+') === 'voar+festa' && recAurora.mult === 1.75 && recAurora.desbloqueio === 3 && recAurora.desbloqueioTipo === 'nivel',
  `receita Aurora Boreal: Voar+Festa, ×1,75, com Nível 3 (${JSON.stringify(recAurora && recAurora.elementos)} ×${recAurora && recAurora.mult})`);
// ✨ Fase 3, fatia 3 — receitas por história específica: cada uma nasce
// do sonho de um morador e pede a história DELE completa (os 3
// capítulos — desbloqueioMorador é o índice em MORADORES)
ok(!!recMorada && recMorada.elementos.join('+') === 'voar+tesouro' && recMorada.mult === 2 && recMorada.desbloqueio === 3 && recMorada.desbloqueioTipo === 'historia' && recMorada.desbloqueioMorador === 6,
  `receita Morada nas Estrelas: Voar+Tesouro, ×2, com a história da Luna (${JSON.stringify(recMorada && recMorada.elementos)} ×${recMorada && recMorada.mult})`);
ok(!!recPeixe && recPeixe.elementos.join('+') === 'mar+tesouro' && recPeixe.mult === 2 && recPeixe.desbloqueio === 3 && recPeixe.desbloqueioTipo === 'historia' && recPeixe.desbloqueioMorador === 5,
  `receita Peixe Dourado da Lua: Mar+Tesouro, ×2, com a história do Seu Zé (${JSON.stringify(recPeixe && recPeixe.elementos)} ×${recPeixe && recPeixe.mult})`);
ok(!!recCaderno && recCaderno.elementos.join('+') === 'jovem+tesouro' && recCaderno.mult === 1.75 && recCaderno.desbloqueio === 3 && recCaderno.desbloqueioTipo === 'historia' && recCaderno.desbloqueioMorador === 2,
  `receita Caderno de Sonhos: Jovem+Tesouro, ×1,75, com a história da Vovó Nina (${JSON.stringify(recCaderno && recCaderno.elementos)} ×${recCaderno && recCaderno.mult})`);
ok(!!recPipa && recPipa.elementos.join('+') === 'voar+jovem' && recPipa.mult === 1.75 && recPipa.desbloqueio === 3 && recPipa.desbloqueioTipo === 'historia' && recPipa.desbloqueioMorador === 7,
  `receita Pipa até o Céu: Voar+Jovem, ×1,75, com a história do Theo (${JSON.stringify(recPipa && recPipa.elementos)} ×${recPipa && recPipa.mult})`);
// ✨ Fase 3, fatia 4 — receitas por história dos 4 moradores
// restantes: cada uma nasce do sonho dele e pede a história DELE
// completa (os 3 capítulos — desbloqueioMorador é o índice em
// MORADORES: Lúcia 0, Tonho 1, Beto 3, Cida 4)
ok(!!recPassarinho && recPassarinho.elementos.join('+') === 'voar+praia' && recPassarinho.mult === 1.75 && recPassarinho.desbloqueio === 3 && recPassarinho.desbloqueioTipo === 'historia' && recPassarinho.desbloqueioMorador === 0,
  `receita Passarinho Dourado: Voar+Praia, ×1,75, com a história da Lúcia (${JSON.stringify(recPassarinho && recPassarinho.elementos)} ×${recPassarinho && recPassarinho.mult})`);
ok(!!recCarta && recCarta.elementos.join('+') === 'mar+aventura' && recCarta.mult === 2 && recCarta.desbloqueio === 3 && recCarta.desbloqueioTipo === 'historia' && recCarta.desbloqueioMorador === 1,
  `receita Carta na Garrafa: Mar+Aventura, ×2, com a história do Tonho (${JSON.stringify(recCarta && recCarta.elementos)} ×${recCarta && recCarta.mult})`);
ok(!!recPedal && recPedal.elementos.join('+') === 'aventura+jovem' && recPedal.mult === 2 && recPedal.desbloqueio === 3 && recPedal.desbloqueioTipo === 'historia' && recPedal.desbloqueioMorador === 3,
  `receita Pedal até a Lua: Aventura+Jovem, ×2, com a história do Beto (${JSON.stringify(recPedal && recPedal.elementos)} ×${recPedal && recPedal.mult})`);
ok(!!recXicara && recXicara.elementos.join('+') === 'mar+festa' && recXicara.mult === 1.75 && recXicara.desbloqueio === 3 && recXicara.desbloqueioTipo === 'historia' && recXicara.desbloqueioMorador === 4,
  `receita Jardim na Xícara: Mar+Festa, ×1,75, com a história da Cida (${JSON.stringify(recXicara && recXicara.elementos)} ×${recXicara && recXicara.mult})`);
{
  // os 17 pares são todos diferentes (de 21 pares possíveis, nenhum repetido)
  const pares = CRIACAO.receitas.map(r => r.elementos.slice().sort().join('+'));
  ok(new Set(pares).size === 17, `receitas usam 17 pares distintos (${pares.join(', ')})`);
  // o requisito diz o que falta, no idioma do desbloqueio
  ok(Criacao.requisito(recCaca) === 'CRIE 3 SONHOS PARA DESBLOQUEAR', `requisito da Caça: "${Criacao.requisito(recCaca)}"`);
  ok(Criacao.requisito(recMergulho) === 'CRIE 5 SONHOS PARA DESBLOQUEAR', `requisito do Mergulho: "${Criacao.requisito(recMergulho)}"`);
  ok(Criacao.requisito(recTeatro) === 'FAÇA 25 ENTREGAS PARA DESBLOQUEAR', `requisito do Teatro: "${Criacao.requisito(recTeatro)}"`);
  ok(Criacao.requisito(recAcamp) === 'COMPLETE 1 HISTÓRIA PARA DESBLOQUEAR', `requisito do Acampamento: "${Criacao.requisito(recAcamp)}"`);
  ok(Criacao.requisito(recJardim) === 'CRIE 8 SONHOS PARA DESBLOQUEAR', `requisito do Jardim: "${Criacao.requisito(recJardim)}"`);
  ok(Criacao.requisito(recAurora) === 'ALCANCE O NÍVEL 3 PARA DESBLOQUEAR', `requisito da Aurora: "${Criacao.requisito(recAurora)}"`);
  ok(Criacao.requisito(recMorada) === 'COMPLETE A HISTÓRIA DE LUNA PARA DESBLOQUEAR', `requisito da Morada: "${Criacao.requisito(recMorada)}"`);
  ok(Criacao.requisito(recPeixe) === 'COMPLETE A HISTÓRIA DE ZÉ PARA DESBLOQUEAR', `requisito do Peixe: "${Criacao.requisito(recPeixe)}"`);
  ok(Criacao.requisito(recCaderno) === 'COMPLETE A HISTÓRIA DE NINA PARA DESBLOQUEAR', `requisito do Caderno: "${Criacao.requisito(recCaderno)}"`);
  ok(Criacao.requisito(recPipa) === 'COMPLETE A HISTÓRIA DE THEO PARA DESBLOQUEAR', `requisito da Pipa: "${Criacao.requisito(recPipa)}"`);
  ok(Criacao.requisito(recPassarinho) === 'COMPLETE A HISTÓRIA DE LÚCIA PARA DESBLOQUEAR', `requisito do Passarinho: "${Criacao.requisito(recPassarinho)}"`);
  ok(Criacao.requisito(recCarta) === 'COMPLETE A HISTÓRIA DE TONHO PARA DESBLOQUEAR', `requisito da Carta: "${Criacao.requisito(recCarta)}"`);
  ok(Criacao.requisito(recPedal) === 'COMPLETE A HISTÓRIA DE BETO PARA DESBLOQUEAR', `requisito do Pedal: "${Criacao.requisito(recPedal)}"`);
  ok(Criacao.requisito(recXicara) === 'COMPLETE A HISTÓRIA DE CIDA PARA DESBLOQUEAR', `requisito da Xícara: "${Criacao.requisito(recXicara)}"`);
  // desbloqueio cruzado num save avulso: cada tipo conta o seu contador
  const sd = Save.padrao();
  ok(Criacao.desbloqueada(sd, recMergulho) === false && Criacao.desbloqueada(sd, recTeatro) === false
    && Criacao.desbloqueada(sd, recAcamp) === false && Criacao.desbloqueada(sd, recJardim) === false,
    'save novo: as 4 receitas novas trancadas');
  sd.criacao.criados = 5;
  ok(Criacao.desbloqueada(sd, recMergulho) === true && Criacao.desbloqueada(sd, recJardim) === false,
    'com 5 criados, Mergulho abre e Jardim continua trancado');
  sd.criacao.criados = 8;
  ok(Criacao.desbloqueada(sd, recJardim) === true, 'com 8 criados, Jardim abre');
  sd.estatisticas.entregas = 24;
  ok(Criacao.desbloqueada(sd, recTeatro) === false, 'com 24 entregas, Teatro continua trancado');
  sd.estatisticas.entregas = 25;
  ok(Criacao.desbloqueada(sd, recTeatro) === true, 'com 25 entregas, Teatro abre');
  ok(Criacao.desbloqueada(sd, recAcamp) === false, 'sem história completa, Acampamento continua trancado');
  Historias.garantir(sd).caps[0] = 3;
  ok(Criacao.desbloqueada(sd, recAcamp) === true && Historias.estado(sd).completos === 1,
    'com 1 história completa, Acampamento abre');
  // ✨ Fase 3, fatia 3 — receitas por história específica: cada uma
  // pede a história de UM morador, não qualquer história completa
  // (a fatia 4 acrescenta as 4 restantes — a da Lúcia já abre aqui,
  // porque caps[0] = 3 foi posto acima, para o Acampamento)
  ok(Criacao.desbloqueada(sd, recPassarinho) === true && Criacao.desbloqueada(sd, recMorada) === false
    && Criacao.desbloqueada(sd, recPeixe) === false && Criacao.desbloqueada(sd, recCaderno) === false
    && Criacao.desbloqueada(sd, recPipa) === false && Criacao.desbloqueada(sd, recCarta) === false
    && Criacao.desbloqueada(sd, recPedal) === false && Criacao.desbloqueada(sd, recXicara) === false,
    'com a história da Lúcia completa, só o Passarinho abre');
  Historias.garantir(sd).caps[6] = 3;
  ok(Criacao.desbloqueada(sd, recMorada) === true && Criacao.desbloqueada(sd, recPeixe) === false
    && Criacao.desbloqueada(sd, recCaderno) === false && Criacao.desbloqueada(sd, recPipa) === false
    && Criacao.desbloqueada(sd, recCarta) === false && Criacao.desbloqueada(sd, recPedal) === false
    && Criacao.desbloqueada(sd, recXicara) === false,
    'com a história da Luna completa, só a Morada abre (o Passarinho já tinha aberto com a Lúcia)');
  Historias.garantir(sd).caps[5] = 3;
  ok(Criacao.desbloqueada(sd, recPeixe) === true && Criacao.desbloqueada(sd, recCaderno) === false,
    'com a história do Seu Zé completa, o Peixe abre');
  Historias.garantir(sd).caps[2] = 3;
  ok(Criacao.desbloqueada(sd, recCaderno) === true && Criacao.desbloqueada(sd, recPipa) === false,
    'com a história da Vovó Nina completa, o Caderno abre');
  Historias.garantir(sd).caps[7] = 3;
  ok(Criacao.desbloqueada(sd, recPipa) === true,
    'com a história do Theo completa, a Pipa abre');
  // ✨ Fase 3, fatia 4 — as 4 receitas restantes abrem cada uma com
  // a história do seu morador (Tonho 1, Beto 3, Cida 4)
  Historias.garantir(sd).caps[1] = 3;
  ok(Criacao.desbloqueada(sd, recCarta) === true && Criacao.desbloqueada(sd, recPedal) === false
    && Criacao.desbloqueada(sd, recXicara) === false,
    'com a história do Tonho completa, a Carta abre');
  Historias.garantir(sd).caps[3] = 3;
  ok(Criacao.desbloqueada(sd, recPedal) === true && Criacao.desbloqueada(sd, recXicara) === false,
    'com a história do Beto completa, o Pedal abre');
  Historias.garantir(sd).caps[4] = 3;
  ok(Criacao.desbloqueada(sd, recXicara) === true,
    'com a história da Cida completa, a Xícara abre');
  // 2 capítulos não bastam: a história precisa estar completa
  const sd2 = Save.padrao();
  Historias.garantir(sd2).caps[6] = 2;
  Historias.garantir(sd2).caps[3] = 2;
  ok(Criacao.desbloqueada(sd2, recMorada) === false && Criacao.desbloqueada(sd2, recPedal) === false,
    'com 2/3 capítulos da Luna e do Beto, Morada e Pedal continuam trancados');
  // desbloqueio por nível num save avulso: trancada no Nv.1 e no Nv.2,
  // aberta no Nv.3 — e só o nível conta (criados e entregas não abrem)
  ok(Criacao.desbloqueada(sd, recAurora) === false, 'save novo (Nv.1): Aurora trancada');
  sd.nivel = { xp: Nivel.xpAcumulado(2), nivel: 2 };
  ok(Criacao.desbloqueada(sd, recAurora) === false, 'Nv.2: Aurora continua trancada');
  sd.criacao.criados = 99; sd.estatisticas.entregas = 999;
  ok(Criacao.desbloqueada(sd, recAurora) === false, 'Nv.2 com 99 criados e 999 entregas: Aurora continua trancada');
  sd.nivel = { xp: Nivel.xpAcumulado(3), nivel: 3 };
  ok(Criacao.desbloqueada(sd, recAurora) === true, 'Nv.3: Aurora abre');
  // criar cada receita nova num save avulso (com o desbloqueio
  // satisfeito): consome 1 de cada elemento e marca o pronto
  const sc = Save.padrao();
  sc.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  sc.criacao.criados = 5; sc.estatisticas.entregas = 25;
  Historias.garantir(sc).caps[1] = 3;
  const ct = Criacao.criar(sc, 'teatro');
  ok(ct.ok === true && sc.criacao.pronto === 'teatro' && sc.criacao.elementos.festa === 0
    && sc.criacao.elementos.tesouro === 0 && sc.criacao.criados === 6,
    `criar Teatro dos Sonhos: consome 1 Festa + 1 Tesouro, pronto='teatro', criados=${sc.criacao.criados}`);
  ok(Criacao.criar(sc, 'acampamento').ok === false && sc.criacao.pronto === 'teatro',
    'com um sonho pronto, não cria o Acampamento');
  const sc2 = Save.padrao();
  sc2.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  Historias.garantir(sc2).caps[1] = 3;
  const ca = Criacao.criar(sc2, 'acampamento');
  ok(ca.ok === true && sc2.criacao.pronto === 'acampamento' && sc2.criacao.elementos.praia === 0
    && sc2.criacao.elementos.aventura === 0,
    'criar Acampamento sob as Estrelas: consome 1 Praia + 1 Aventura, pronto=\'acampamento\'');
  const sc3 = Save.padrao();
  sc3.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  sc3.criacao.criados = 5;
  const cm = Criacao.criar(sc3, 'mergulho');
  ok(cm.ok === true && sc3.criacao.pronto === 'mergulho' && sc3.criacao.elementos.mar === 0
    && sc3.criacao.elementos.voar === 0,
    'criar Mergulho nas Estrelas: consome 1 Mar + 1 Voar, pronto=\'mergulho\'');
  const sc4 = Save.padrao();
  sc4.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  sc4.criacao.criados = 8;
  const cj = Criacao.criar(sc4, 'jardim');
  ok(cj.ok === true && sc4.criacao.pronto === 'jardim' && sc4.criacao.elementos.jovem === 0
    && sc4.criacao.elementos.mar === 0,
    'criar Jardim das Borboletas: consome 1 Jovem + 1 Mar, pronto=\'jardim\'');
  // trancada por entregas não cria nem consome (atomicidade por tipo)
  const sc5 = Save.padrao();
  sc5.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  sc5.estatisticas.entregas = 24;
  ok(Criacao.criar(sc5, 'teatro').ok === false && sc5.criacao.pronto === null
    && sc5.criacao.elementos.festa === 1 && sc5.criacao.elementos.tesouro === 1,
    'Teatro trancado com 24 entregas: não cria nem consome elementos');
  // ✨ Fase 3, fatia 3 — criar a receita por história: com a história
  // da Luna completa, a Morada consome 1 Voar + 1 Tesouro
  const sc6 = Save.padrao();
  sc6.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  Historias.garantir(sc6).caps[6] = 3;
  const cmo = Criacao.criar(sc6, 'morada');
  ok(cmo.ok === true && sc6.criacao.pronto === 'morada' && sc6.criacao.elementos.voar === 0
    && sc6.criacao.elementos.tesouro === 0,
    'criar Morada nas Estrelas: consome 1 Voar + 1 Tesouro, pronto=\'morada\'');
  // trancada por história não cria nem consome (atomicidade por morador:
  // a história do Zé abre o Peixe, não a Morada)
  const sc7 = Save.padrao();
  sc7.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  Historias.garantir(sc7).caps[5] = 3;
  ok(Criacao.criar(sc7, 'morada').ok === false && sc7.criacao.pronto === null
    && sc7.criacao.elementos.voar === 1 && sc7.criacao.elementos.tesouro === 1,
    'Morada trancada com a história do Zé: não cria nem consome elementos');
  // ✨ Fase 3, fatia 4 — criar a receita por história do Beto: com a
  // história dele completa, o Pedal consome 1 Aventura + 1 Jovem
  const sc8 = Save.padrao();
  sc8.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  Historias.garantir(sc8).caps[3] = 3;
  const cp = Criacao.criar(sc8, 'pedal');
  ok(cp.ok === true && sc8.criacao.pronto === 'pedal' && sc8.criacao.elementos.aventura === 0
    && sc8.criacao.elementos.jovem === 0,
    'criar Pedal até a Lua: consome 1 Aventura + 1 Jovem, pronto=\'pedal\'');
  // trancada por história não cria nem consome (a história da Cida
  // abre a Xícara, não o Pedal)
  const sc9 = Save.padrao();
  sc9.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  Historias.garantir(sc9).caps[4] = 3;
  ok(Criacao.criar(sc9, 'pedal').ok === false && sc9.criacao.pronto === null
    && sc9.criacao.elementos.aventura === 1 && sc9.criacao.elementos.jovem === 1,
    'Pedal trancado com a história da Cida: não cria nem consome elementos');
  // o estado devolve o tipo e o requisito de cada receita
  const estNov = Criacao.estado(sc5);
  ok(estNov.receitas.find(r => r.id === 'teatro').desbloqueioTipo === 'entregas'
    && estNov.receitas.find(r => r.id === 'teatro').requisito === 'FAÇA 25 ENTREGAS PARA DESBLOQUEAR'
    && estNov.receitas.find(r => r.id === 'acampamento').desbloqueioTipo === 'historias'
    && estNov.receitas.find(r => r.id === 'acampamento').requisito === 'COMPLETE 1 HISTÓRIA PARA DESBLOQUEAR'
    && estNov.receitas.find(r => r.id === 'mergulho').desbloqueioTipo === 'criados',
    'estado: cada receita nova traz o tipo e o requisito certos');
  ok(estNov.receitas.find(r => r.id === 'morada').desbloqueioTipo === 'historia'
    && estNov.receitas.find(r => r.id === 'morada').requisito === 'COMPLETE A HISTÓRIA DE LUNA PARA DESBLOQUEAR'
    && estNov.receitas.find(r => r.id === 'morada').desbloqueioMorador === 6
    && estNov.receitas.find(r => r.id === 'peixe').desbloqueioMorador === 5
    && estNov.receitas.find(r => r.id === 'caderno').desbloqueioMorador === 2
    && estNov.receitas.find(r => r.id === 'pipa').desbloqueioMorador === 7
    && estNov.receitas.find(r => r.id === 'passarinho').desbloqueioMorador === 0
    && estNov.receitas.find(r => r.id === 'carta').desbloqueioMorador === 1
    && estNov.receitas.find(r => r.id === 'pedal').desbloqueioMorador === 3
    && estNov.receitas.find(r => r.id === 'xicara').desbloqueioMorador === 4,
    'estado: cada receita por história traz o tipo, o requisito e o morador certos');
}
{
  // save padrão nasce com a criação zerada (7 elementos em 0)
  const pad = Save.padrao();
  ok(pad.criacao && Object.keys(pad.criacao.elementos).length === 7 && SONHOS.every(s => pad.criacao.elementos[s.id] === 0)
    && pad.criacao.pronto === null && pad.criacao.criados === 0 && pad.estatisticas.criados === 0,
    'save padrão: criação zerada, 7 elementos em 0, nenhum sonho criado');
  // save antigo sem criação: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 5, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.criacao && SONHOS.every(s => antigo.criacao.elementos[s.id] === 0) && antigo.criacao.pronto === null
    && antigo.criacao.criados === 0 && antigo.moedas === 5,
    `migração: save antigo ganha criação zerada sem perder moedas (moedas=${antigo.moedas})`);
  if (teste) teste.darMoedas(0); // devolve o save de verdade do jogo para o localStorage
  // coletar elemento num save avulso: soma 1, trava no teto, tipo inválido não coleta
  const s = Save.padrao();
  ok(Criacao.coletarElemento(s, 'voar') === 1 && s.criacao.elementos.voar === 1, 'coletar elemento: Voar 0 → 1');
  s.criacao.elementos.voar = 9;
  ok(Criacao.coletarElemento(s, 'voar') === 9, 'no teto (9), não soma');
  ok(Criacao.coletarElemento(s, 'inexistente') === null, 'tipo inválido não coleta elemento');
  // criar num save avulso: sem elementos não cria nem consome; receita
  // trancada não cria mesmo com elementos; criar consome 1 de cada e
  // marca o pronto; com um pronto, não cria outro
  ok(Criacao.criar(s, 'ferias').ok === false && s.criacao.pronto === null,
    'sem elementos, não cria (pronto continua null)');
  s.criacao.elementos = { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 };
  ok(Criacao.podeCriar(s, 'caca') === false && Criacao.criar(s, 'caca').ok === false,
    'Caça ao Tesouro trancada com 0 criados, mesmo com os elementos');
  ok(Criacao.criar(s, 'inexistente').ok === false, 'receita inválida não cria');
  const c2 = Criacao.criar(s, 'ferias');
  ok(c2.ok === true && c2.receita.id === 'ferias' && s.criacao.pronto === 'ferias'
    && s.criacao.elementos.praia === 0 && s.criacao.elementos.mar === 0
    && s.criacao.criados === 1 && s.estatisticas.criados === 1,
    `criar Férias Encantadas: consome 1 Praia + 1 Mar, pronto='ferias', criados=${s.criacao.criados}`);
  ok(Criacao.criar(s, 'expedicao').ok === false && s.criacao.pronto === 'ferias',
    'com um sonho pronto, não cria outro');
  // desbloqueio: com 1 criado o Baile abre e a Caça continua trancada
  const est = Criacao.estado(s);
  ok(est.receitas.find(r => r.id === 'baile').desbloqueada === true
    && est.receitas.find(r => r.id === 'caca').desbloqueada === false,
    'com 1 criado, Baile desbloqueia e Caça continua trancada');
  ok(est.receitas.find(r => r.id === 'ferias').falta === 2
    && est.receitas.find(r => r.id === 'expedicao').falta === 0,
    'estado: Férias falta 2 (Praia e Mar em 0), Expedição falta 0');
  ok(Criacao.ehCriado('ferias') === true && Criacao.ehCriado('voar') === false,
    'ehCriado: receita é criado, tipo de sonho não é');
  if (teste) {
    // estado travado e determinístico antes de abrir a Oficina: as
    // seções anteriores já entregaram dezenas de sonhos no save vivo
    // (o Teatro abriria sozinho com 25 entregas) — zerar os três
    // contadores garante as 4 trancas na tela
    teste.definirEntregas(0);
    teste.zerarHistorias();
    teste.definirCriados(0);
    // tela da Oficina: mostra os elementos, as 17 receitas e as trancas
    teste.definirElementos({ voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
    teste.definirPronto(null);
    teste.mostrarOficina('menu');
    const htmlCri = String(elementos['oficina-criacao'].innerHTML);
    ok(htmlCri.includes('Seus elementos') && htmlCri.includes('Férias Encantadas')
      && htmlCri.includes('Caça ao Tesouro') && htmlCri.includes('Teatro dos Sonhos')
      && htmlCri.includes('Jardim das Borboletas') && htmlCri.includes('Morada nas Estrelas')
      && htmlCri.includes('Peixe Dourado da Lua') && htmlCri.includes('Caderno de Sonhos')
      && htmlCri.includes('Pipa até o Céu') && htmlCri.includes('Passarinho Dourado')
      && htmlCri.includes('Carta na Garrafa') && htmlCri.includes('Pedal até a Lua')
      && htmlCri.includes('Jardim na Xícara') && htmlCri.includes('CRIAR'),
      'tela mostra os elementos e as 17 receitas com o botão CRIAR');
    ok(htmlCri.includes('CRIE 3 SONHOS'), 'Caça ao Tesouro trancada mostra o desbloqueio (CRIE 3 SONHOS)');
    ok(htmlCri.includes('CRIE 5 SONHOS') && htmlCri.includes('CRIE 8 SONHOS')
      && htmlCri.includes('FAÇA 25 ENTREGAS') && htmlCri.includes('COMPLETE 1 HISTÓRIA'),
      'as 4 receitas novas mostram a tranca no idioma do desbloqueio');
    ok(htmlCri.includes('COMPLETE A HISTÓRIA DE LUNA') && htmlCri.includes('COMPLETE A HISTÓRIA DE ZÉ')
      && htmlCri.includes('COMPLETE A HISTÓRIA DE NINA') && htmlCri.includes('COMPLETE A HISTÓRIA DE THEO')
      && htmlCri.includes('COMPLETE A HISTÓRIA DE LÚCIA') && htmlCri.includes('COMPLETE A HISTÓRIA DE TONHO')
      && htmlCri.includes('COMPLETE A HISTÓRIA DE BETO') && htmlCri.includes('COMPLETE A HISTÓRIA DE CIDA'),
      'as 8 receitas por história mostram a tranca com o nome do morador');
    // no jogo: criar Férias com elementos forçados — o arpejo toca e o
    // cartão do pronto aparece
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    teste.definirElementos({ praia: 1, mar: 1 });
    const somAntes = teste.sonsCriacao();
    const cr = teste.criarSonho('ferias');
    ok(!!cr && cr.ok === true && teste.estadoCriacao().pronto === 'ferias',
      `criar Férias no jogo: pronto='ferias' (ok=${cr && cr.ok})`);
    ok(teste.sonsCriacao() === somAntes + 1, 'o arpejo de criação tocou 1 vez');
    teste.mostrarOficina('menu');
    ok(String(elementos['oficina-criacao'].innerHTML).includes('Férias Encantadas pronto!')
      && String(elementos['oficina-criacao'].innerHTML).includes('PRONTO'),
      'tela mostra o sonho criado esperando entrega');
    // o criado entra na mochila PRIMEIRO, ao recarregar na Agência
    teste.esvaziarMochila();
    const moch = teste.recarregar();
    ok(moch[0] === 'ferias' && moch.length === 3,
      `mochila recarregada com o criado primeiro (${JSON.stringify(moch)})`);
    ok(String(elementos['hud-mochila'].textContent).includes('✨ 🏖️ Férias Encantadas'),
      `mochila mostra o sonho criado ("${elementos['hud-mochila'].textContent}")`);
    // o curinga entrega um pedido cujo tipo NÃO está na mochila — o
    // ganho é a base da 1ª metade × nível do tipo × 1,5 da receita
    const pedidos = teste.estadoNoite().pedidos;
    const t3 = pedidos.find(id => !moch.includes(id));
    ok(!!t3, `há um pedido fora da mochila para o curinga (${JSON.stringify(pedidos)} vs ${JSON.stringify(moch)})`);
    const nvT3 = teste.estadoOficina().niveis[t3];
    const esperado = Math.round(15 * Oficina.multNivel(nvT3) * 1.5);
    const popAntes = teste.estadoPopup().ativos;
    const ent = teste.entregarTipo(t3);
    ok(!!ent && ent.ganho === esperado,
      `entrega com o sonho criado: +${ent && ent.ganho} ⭐ (esperado ${esperado} = 15 × ${Oficina.multNivel(nvT3)} × 1,5)`);
    rodarFrames(2);
    const pq = teste.estadoPopup();
    ok(!!pq && pq.lista.slice(popAntes).some(p => p.texto === `+${esperado} ⭐ ✨` && p.classe === 'criado'),
      `popup do criado é "+${esperado} ⭐ ✨" da classe criado (novos=${JSON.stringify(pq && pq.lista.slice(popAntes))})`);
    ok(String(elementos['msg'].textContent).includes('Férias Encantadas')
      && String(elementos['msg'].textContent).includes('×1,5'),
      `mensagem da entrega cita o sonho criado ("${elementos['msg'].textContent}")`);
    // o criado some ao ser entregue e a entrega rendeu 1 elemento do tipo
    ok(teste.estadoCriacao().pronto === null, 'o criado some depois de entregue');
    ok(teste.estadoCriacao().elementos[t3] === 1,
      `a entrega do curinga rendeu 1 elemento de ${t3} (${teste.estadoCriacao().elementos[t3]})`);
    ok(teste.estadoCriacao().criados === 1, '1 sonho criado no total');
    // entrega normal também rende 1 elemento do tipo entregue (2ª da
    // noite: combo x2, Nv.1 Mar: (15 + 2) × 1 = 17)
    teste.definirElementos({ mar: 0 });
    const alvoM = teste.forcarPedido('mar');
    ok(!!alvoM, 'pedido de Mar forçado para o elemento');
    teste.recarregar();
    const entM = teste.entregarTipo('mar');
    ok(!!entM && entM.ganho === 17, `entrega normal de Mar: +${entM && entM.ganho} ⭐ (esperado 17 = (15 + 2) × 1)`);
    ok(teste.estadoCriacao().elementos.mar === 1, 'a entrega normal rendeu 1 elemento de Mar');
    ok(String(elementos['msg'].textContent).includes('✨ +1 🌊'),
      `mensagem da entrega conta o elemento coletado ("${elementos['msg'].textContent}")`);
    // no jogo: o Teatro desbloqueia com 25 entregas — criar paga o
    // arpejo e o cartão do pronto aparece; e completar 1 história
    // destranca o Acampamento na tela
    teste.definirEntregas(25);
    teste.definirElementos({ festa: 1, tesouro: 1 });
    const somTeatro = teste.sonsCriacao();
    const crT = teste.criarSonho('teatro');
    ok(!!crT && crT.ok === true && teste.estadoCriacao().pronto === 'teatro',
      `criar Teatro no jogo: pronto='teatro' (ok=${crT && crT.ok})`);
    ok(teste.sonsCriacao() === somTeatro + 1, 'o arpejo de criação tocou 1 vez para o Teatro');
    teste.mostrarOficina('menu');
    ok(String(elementos['oficina-criacao'].innerHTML).includes('Teatro dos Sonhos pronto!'),
      'tela mostra o Teatro dos Sonhos esperando entrega');
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'acampamento').desbloqueada === false,
      'Acampamento trancado sem história completa');
    ok(teste.completarHistoria(0) === 1, 'completar a história do morador 0 (1/8 completas)');
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'acampamento').desbloqueada === true,
      'com 1 história completa, Acampamento desbloqueia no jogo');
    teste.mostrarOficina('menu');
    ok(!String(elementos['oficina-criacao'].innerHTML).includes('COMPLETE 1 HISTÓRIA'),
      'a tranca do Acampamento some da tela depois de completar a história');
    // ✨ Fase 3, fatia 3 — receitas por história específica: completar a
    // história da Luna (morador 6) destrava a Morada nas Estrelas no
    // jogo, e só a dela (a do morador 0 não destravou)
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'morada').desbloqueada === false,
      'Morada nas Estrelas trancada sem a história da Luna completa');
    ok(teste.completarHistoria(6) === 2, 'completar a história da Luna (2/8 completas)');
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'morada').desbloqueada === true
      && teste.estadoCriacao().receitas.find(r => r.id === 'peixe').desbloqueada === false
      && teste.estadoCriacao().receitas.find(r => r.id === 'caderno').desbloqueada === false
      && teste.estadoCriacao().receitas.find(r => r.id === 'pipa').desbloqueada === false,
      'só a história da Luna destrava a Morada — Peixe, Caderno e Pipa continuam trancados');
    teste.definirPronto(null);
    teste.definirElementos({ voar: 1, tesouro: 1 });
    const somMorada = teste.sonsCriacao();
    const crM = teste.criarSonho('morada');
    ok(!!crM && crM.ok === true && teste.estadoCriacao().pronto === 'morada',
      `criar Morada nas Estrelas no jogo: pronto='morada' (ok=${crM && crM.ok})`);
    ok(teste.sonsCriacao() === somMorada + 1, 'o arpejo de criação tocou 1 vez para a Morada');
    teste.mostrarOficina('menu');
    ok(String(elementos['oficina-criacao'].innerHTML).includes('Morada nas Estrelas pronto!'),
      'tela mostra a Morada nas Estrelas esperando entrega');
    // ✨ Fase 3, fatia 4 — receitas por história dos 4 moradores
    // restantes: a história da Lúcia já estava completa (morador 0,
    // 1/8, feita acima para o Acampamento), então o Passarinho já
    // destravou no jogo — e só ele, das 4 novas
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'passarinho').desbloqueada === true
      && teste.estadoCriacao().receitas.find(r => r.id === 'carta').desbloqueada === false
      && teste.estadoCriacao().receitas.find(r => r.id === 'pedal').desbloqueada === false
      && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === false,
      'a história da Lúcia destrava o Passarinho — Carta, Pedal e Xícara continuam trancados');
    teste.definirPronto(null);
    teste.definirElementos({ voar: 1, praia: 1 });
    const somPass = teste.sonsCriacao();
    const crP = teste.criarSonho('passarinho');
    ok(!!crP && crP.ok === true && teste.estadoCriacao().pronto === 'passarinho',
      `criar Passarinho Dourado no jogo: pronto='passarinho' (ok=${crP && crP.ok})`);
    ok(teste.sonsCriacao() === somPass + 1, 'o arpejo de criação tocou 1 vez para o Passarinho');
    teste.mostrarOficina('menu');
    ok(String(elementos['oficina-criacao'].innerHTML).includes('Passarinho Dourado pronto!'),
      'tela mostra o Passarinho Dourado esperando entrega');
    ok(teste.completarHistoria(1) === 3, 'completar a história do Tonho (3/8 completas)');
    ok(teste.completarHistoria(3) === 4, 'completar a história do Beto (4/8 completas)');
    ok(teste.completarHistoria(4) === 5, 'completar a história da Cida (5/8 completas)');
    ok(teste.estadoCriacao().receitas.find(r => r.id === 'carta').desbloqueada === true
      && teste.estadoCriacao().receitas.find(r => r.id === 'pedal').desbloqueada === true
      && teste.estadoCriacao().receitas.find(r => r.id === 'xicara').desbloqueada === true,
      'as histórias do Tonho, do Beto e da Cida destravam a Carta, o Pedal e a Xícara');
    // devolve o pronto ao Teatro: a prova da cadeia logo abaixo espera
    // o Teatro na mochila (a Morada já foi verificada aqui)
    teste.definirPronto('teatro');
    // P1 encontrado por este ciclo: entregar um especial com o criado
    // na mochila podia sortear o criado como tipo da cadeia — o pedido
    // da cadeia nascia sem tipo e o marcador quebrava (TypeError em
    // sonho.id, na seção seguinte). A cadeia agora só sorteia tipos de
    // verdade; o criado continua servindo nela como curinga. Prova
    // numa noite nova, com o Teatro carregado:
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    const moch2 = teste.recarregar();
    ok(moch2[0] === 'teatro' && moch2.length === 3,
      `a mochila carrega o Teatro primeiro (${JSON.stringify(moch2)})`);
    const casaEsp2 = teste.forcarEspecial();
    ok(!!casaEsp2, 'especial forçado para a prova da cadeia');
    const entEsp2 = teste.entregarEspecial();
    ok(!!entEsp2 && entEsp2.ganho !== null && entEsp2.especialEntregue,
      `o especial entrega com o criado na mochila (ganho=${entEsp2 && entEsp2.ganho})`);
    const cad2 = teste.estadoCadeias();
    ok(!!cad2 && cad2.quantidade === 1 && SONHOS.some(s => s.id === (cad2.lista[0] || {}).tipo)
      && (cad2.lista[0] || {}).tipo !== 'teatro',
      `a cadeia pede um tipo de verdade (${(cad2.lista[0] || {}).tipo}), nunca o criado`);
    // e o Teatro entrega como curinga valendo ×2 — numa noite nova,
    // sem entrega no meio (a recarga reenche a mochila com os pedidos
    // pendentes, então o tipo fora dela só existe antes de entregar)
    teste.novaNoite(1);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    const moch3 = teste.recarregar();
    ok(moch3[0] === 'teatro' && moch3.length === 3,
      `na noite nova, a mochila carrega o Teatro primeiro (${JSON.stringify(moch3)})`);
    const pedidos2 = teste.estadoNoite().pedidos;
    const tTeatro = pedidos2.find(id => !moch3.includes(id));
    ok(!!tTeatro, `há um pedido fora da mochila para o Teatro (${JSON.stringify(pedidos2)} vs ${JSON.stringify(moch3)})`);
    const nvTeatro = teste.estadoOficina().niveis[tTeatro];
    const espTeatro = Math.round(15 * Oficina.multNivel(nvTeatro) * 2);
    const popTeatro = teste.estadoPopup().ativos;
    const entTeatro = teste.entregarTipo(tTeatro);
    ok(!!entTeatro && entTeatro.ganho === espTeatro,
      `entrega com o Teatro dos Sonhos: +${entTeatro && entTeatro.ganho} ⭐ (esperado ${espTeatro} = 15 × ${Oficina.multNivel(nvTeatro)} × 2)`);
    rodarFrames(2);
    const pqTeatro = teste.estadoPopup();
    ok(!!pqTeatro && pqTeatro.lista.slice(popTeatro).some(p => p.texto === `+${espTeatro} ⭐ ✨` && p.classe === 'criado'),
      `popup do Teatro é "+${espTeatro} ⭐ ✨" da classe criado (novos=${JSON.stringify(pqTeatro && pqTeatro.lista.slice(popTeatro))})`);
    ok(String(elementos['msg'].textContent).includes('Teatro dos Sonhos')
      && String(elementos['msg'].textContent).includes('×2'),
      `mensagem da entrega cita o Teatro dos Sonhos ("${elementos['msg'].textContent}")`);
    ok(teste.estadoCriacao().pronto === null, 'o Teatro some depois de entregue');
    // estado limpo no fim da seção: o menu, sem temporizador pendente
    teste.voltarMenu();
    rodarFrames(3);
  }
  // HTML e CSS batem com o JS novo
  const htmlCri2 = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlCri2.includes('id="oficina-criacao"'), 'index.html tem a seção de criação na Oficina');
  ok(htmlCri2.includes('js/criacao.js'), 'index.html carrega js/criacao.js');
  ok(htmlCri2.includes('id="estat-criados"'), 'index.html tem a estatística de sonhos criados');
  ok(htmlCri2.includes('combine 2 elementos'), 'a ajuda explica a criação de sonhos');
  const cssCri = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssCri.includes('#oficina-criacao'), 'CSS tem o layout da criação (#oficina-criacao)');
  ok(cssCri.includes('.popup-pontos.criado'), 'CSS tem o popup do sonho criado (.popup-pontos.criado)');
  const stCri = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stCriOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stCri.includes('Criacao.criar') && stCri.includes('tetoElemento: 9'),
    'standalone.html com a criação');
  ok(stCriOff.includes('Criacao.criar') && stCriOff.includes('tetoElemento: 9'),
    'standalone-offline.html com a criação');
}

// ---------- 💗 Pedidos Especiais dos Moradores: a casa pede um sonho, o morador agradece ----------
// constantes de tuning: 1 especial nas Noites 1-2, 2 nas Noites 3-4,
// 1 por onda na Infinita; entregar o especial paga +8 ⭐ fixos
ok(!!MORADORES && MORADORES.length === 8, `moradores: ${MORADORES && MORADORES.length} nomes (esperado 8, um por casa)`);
ok(MORADORES.every(m => m.nome && m.curto), 'todo morador tem nome e nome curto para a placa');
ok(new Set(MORADORES.map(m => m.nome)).size === 8, 'nomes dos moradores são todos distintos');
ok(new Set(MORADORES.map(m => m.curto)).size === 8, 'nomes curtos dos moradores são todos distintos');
ok(!!ESPECIAIS && ESPECIAIS.bonus === 8, `ESPECIAIS: bonus=${ESPECIAIS && ESPECIAIS.bonus} ⭐ (esperado 8)`);
ok(JSON.stringify(ESPECIAIS.porNoite) === '[1,1,2,2]', `ESPECIAIS: porNoite=${JSON.stringify(ESPECIAIS.porNoite)} (esperado [1,1,2,2])`);
ok(ESPECIAIS.infinito === 1, `ESPECIAIS: infinito=${ESPECIAIS.infinito} por onda (esperado 1)`);
ok(ESPECIAIS.cor === '#ff7ab8', `ESPECIAIS: cor=${ESPECIAIS.cor} (esperado #ff7ab8, rosa)`);
ok(Save.padrao().estatisticas.especiais === 0, 'save padrão: especiais zerado');
{
  // save antigo sem especiais: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.estatisticas.especiais === 0 && antigo.moedas === 7,
    `migração: save antigo ganha especiais zerado sem perder moedas (moedas=${antigo.moedas})`);
}
if (teste) {
  teste.zerarEstatisticas();
  // Noite 1: exatamente 1 especial, com morador, tipo e placa rosa.
  // A abertura é lida antes dos frames, porque o recarregamento da
  // mochila reescreve o balão (o mesmo que acontece com a lua cheia).
  teste.novaNoite(1);
  const e1 = teste.estadoEspeciais();
  ok(String(elementos['msg'].textContent).includes('Pedido especial') && String(elementos['msg'].textContent).includes(e1.lista[0].morador),
    `abertura da noite anuncia o pedido especial (msg="${elementos['msg'].textContent}")`);
  rodarFrames(5);
  ok(!!e1 && e1.quantidade === 1, `Noite 1 tem 1 pedido especial (quantidade=${e1 && e1.quantidade})`);
  ok(!!e1 && !!e1.lista[0].morador && !!e1.lista[0].tipo,
    `especial tem morador e tipo (${e1 && e1.lista[0].morador} quer ${e1 && e1.lista[0].tipo})`);
  ok(!!e1 && e1.lista[0].marcadorRosa, 'marcador do especial é rosa (orbe #ff7ab8)');
  ok(!!e1 && String(e1.lista[0].placa).includes('💗') && String(e1.lista[0].placa).includes(e1.lista[0].curto)
    && String(e1.lista[0].placa).includes(e1.lista[0].tipo.toUpperCase()),
    `placa do especial mostra o morador e o sonho ("${e1 && e1.lista[0].placa}")`);
  ok(!!e1 && e1.hud === 'inline' && String(e1.hudTexto).includes('💗') && String(e1.hudTexto).includes('1 especial'),
    `chip 💗 no HUD (display=${e1 && e1.hud}, texto="${e1 && e1.hudTexto}")`);
  ok(teste.estadoMinimapa().especiais === 1, `minimapa marca 1 especial (especiais=${teste.estadoMinimapa().especiais})`);
  // o especial nunca é a casa dourada nem a relâmpago: em 10 noites
  // sorteadas, nenhum marcador especial tem a marca dourada/relâmpago
  let exclusaoOk = true;
  for (let n = 1; n <= 10; n++) {
    teste.novaNoite((n % 4) + 1);
    rodarFrames(3);
    const eN = teste.estadoEspeciais();
    if (!eN.lista.length || !eN.lista.every(s => !s.dourado && !s.relampago)) exclusaoOk = false;
  }
  ok(exclusaoOk, 'em 10 noites sorteadas, nenhum especial é dourado nem relâmpago');
  // Noite 3 e Noite 4: 2 especiais por noite
  teste.novaNoite(3);
  rodarFrames(5);
  ok(teste.estadoEspeciais().quantidade === 2, `Noite 3 tem 2 especiais (quantidade=${teste.estadoEspeciais().quantidade})`);
  teste.novaNoite(4);
  rodarFrames(5);
  ok(teste.estadoEspeciais().quantidade === 2, `Noite 4 tem 2 especiais (quantidade=${teste.estadoEspeciais().quantidade})`);
  // Noite Infinita: 1 especial por onda
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoEspeciais().quantidade === 1, `onda da Infinita tem 1 especial (quantidade=${teste.estadoEspeciais().quantidade})`);
  // forçar duas vezes não duplica o especial
  teste.forcarEspecial(); teste.forcarEspecial();
  rodarFrames(3);
  ok(teste.estadoEspeciais().quantidade === 1, `forçar 2x não duplica o especial (quantidade=${teste.estadoEspeciais().quantidade})`);
  // entrega do especial: 15 na 1ª metade da noite (× nível da Oficina)
  // + 8 de bônus, com agradecimento do morador e estatística contada
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const casaEsp = teste.forcarEspecial();
  const tipoEsp = casaEsp && casaEsp.pedido.id;
  const nvEsp = teste.estadoOficina().niveis[tipoEsp];
  const esperadoEsp = Math.round(15 * Oficina.multNivel(nvEsp)) + ESPECIAIS.bonus;
  const popAntesEsp = teste.estadoPopup().ativos;
  const entEsp = teste.entregarEspecial();
  ok(!!entEsp && entEsp.ganho === esperadoEsp,
    `entrega especial vale +${ESPECIAIS.bonus} de bônus (ganho=${entEsp && entEsp.ganho}, esperado ${esperadoEsp} = 15 × ${Oficina.multNivel(nvEsp)} + 8)`);
  ok(!!entEsp && entEsp.especialEntregue, 'casa do especial marcada como entregue');
  ok(!!entEsp && entEsp.especiais === 1, `estatística conta 1 especial (especiais=${entEsp && entEsp.especiais})`);
  ok(String(entEsp.msg).includes('agradece'), `mensagem da entrega traz o agradecimento (msg="${entEsp && entEsp.msg}")`);
  // o coração vai junto no número flutuante, num só popup rosa
  const pqEsp = teste.estadoPopup();
  ok(!!pqEsp && pqEsp.lista.slice(popAntesEsp).some(p => p.texto === `+${entEsp.ganho} ⭐ 💗` && p.classe === 'especial'),
    `popup do especial "+${entEsp.ganho} ⭐ 💗" rosa (novos=${JSON.stringify(pqEsp && pqEsp.lista.slice(popAntesEsp))})`);
  ok(!!pqEsp && Math.abs(pqEsp.fatorSom - 1) < 0.001,
    `o som da entrega especial toca no tom base com o combo zerado (fator=${pqEsp && pqEsp.fatorSom})`);
  ok(teste.estadoEspeciais().quantidade === 0 && teste.estadoEspeciais().hud === 'none',
    'depois de entregar o único especial, o chip some do HUD');
  rodarFrames(3); // o minimapa só redesenha no loop
  ok(teste.estadoMinimapa().especiais === 0, 'minimapa não marca mais o especial entregue');
  // entrega normal (sem especial) não conta especial nem paga bônus:
  // limpa os especiais, entrega a primeira casa e confere os contadores
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const antesNormal = teste.estadoEspeciais().total;
  const entNormal = teste.entregarPrimeira();
  ok(!!entNormal && entNormal.ganho !== null, 'entrega normal funciona sem especiais na noite');
  ok(teste.estadoEspeciais().entreguesNoite === 0 && teste.estadoEspeciais().total === antesNormal,
    'entrega normal não conta como especial');
  // fim de noite de verdade: entregar os 3 pedidos da Noite 1 (um é o
  // especial) e o resumo cita os pedidos especiais
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('💗') && String(elementos['fim-detalhe'].textContent).includes('especial'),
    `resumo do fim de noite cita os pedidos especiais ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoEspeciais().total >= 1, `total de especiais no save cresceu (total=${teste.estadoEspeciais().total})`);
  // HTML e CSS batem com o JS novo
  const htmlEsp = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlEsp.includes('id="hud-especial"'), 'index.html tem o chip do pedido especial no HUD');
  ok(htmlEsp.includes('id="estat-especiais"'), 'index.html tem a linha de especiais nas estatísticas');
  ok(htmlEsp.includes('Pedidos especiais'), 'index.html explica os pedidos especiais no menu');
  const cssEsp = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssEsp.includes('#hud-especial'), 'CSS tem a cor do chip do especial (#hud-especial)');
  ok(cssEsp.includes('.popup-pontos.especial'), 'CSS tem o popup do coração (.popup-pontos.especial)');
}

// ---------- 🔗 Entregas em cadeia: o vizinho ouviu o sino e pede um sonho também ----------
// constantes de tuning: 1 cadeia por especial entregue (no máximo 2 por
// noite na campanha, 1 por onda na Infinita); a cadeia vale +4 ⭐ fixos
// além do ganho normal, não conta nos pedidos da noite e nunca encadeia
ok(!!CADEIA && CADEIA.bonus === 4, `CADEIA: bonus=${CADEIA && CADEIA.bonus} ⭐ (esperado 4)`);
ok(CADEIA.cor === '#8affd1', `CADEIA: cor=${CADEIA && CADEIA.cor} (esperado #8affd1, verde-menta)`);
ok(Save.padrao().estatisticas.cadeias === 0, 'save padrão: cadeias zerado');
{
  // save antigo sem cadeias: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.estatisticas.cadeias === 0 && antigo.moedas === 7,
    `migração: save antigo ganha cadeias zerado sem perder moedas (moedas=${antigo.moedas})`);
}
if (teste) {
  teste.zerarEstatisticas();
  // Noite 1: entregar o especial cria a cadeia no vizinho livre mais
  // próximo — marcador verde-menta, placa 🔗, sino e anúncio na msg.
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const somAntesCad = teste.estadoCadeias().som;
  const marcAntesCad = teste.estadoNoite().marcadores;
  ok(marcAntesCad === 3, `Noite 1 começa com 3 marcadores (marcadores=${marcAntesCad})`);
  const casaEspCad = teste.forcarEspecial();
  const tipoEspCad = casaEspCad && casaEspCad.pedido.id;
  const nvEspCad = teste.estadoOficina().niveis[tipoEspCad];
  const esperadoEspCad = Math.round(15 * Oficina.multNivel(nvEspCad)) + ESPECIAIS.bonus;
  const entEspCad = teste.entregarEspecial();
  ok(!!entEspCad && entEspCad.ganho === esperadoEspCad,
    `entrega do especial vale o esperado antes da cadeia (ganho=${entEspCad && entEspCad.ganho}, esperado ${esperadoEspCad})`);
  const cad1 = teste.estadoCadeias();
  ok(!!cad1 && cad1.quantidade === 1 && cad1.restantes === 1,
    `entregar o especial cria 1 cadeia (quantidade=${cad1 && cad1.quantidade}, restantes=${cad1 && cad1.restantes})`);
  ok(!!cad1 && !!cad1.lista[0].morador && !!cad1.lista[0].tipo,
    `a cadeia tem morador e tipo (${cad1 && cad1.lista[0].morador} quer ${cad1 && cad1.lista[0].tipo})`);
  ok(!!cad1 && cad1.lista[0].indice >= 3,
    `a cadeia nasce numa casa sem pedido (indice=${cad1 && cad1.lista[0].indice}, as casas 0-2 têm os pedidos da Noite 1)`);
  ok(!!cad1 && cad1.lista[0].marcadorMenta, 'marcador da cadeia é verde-menta (orbe #8affd1)');
  ok(!!cad1 && String(cad1.lista[0].placa).includes('🔗') && String(cad1.lista[0].placa).includes(cad1.lista[0].curto)
    && String(cad1.lista[0].placa).includes(cad1.lista[0].tipo.toUpperCase()),
    `placa da cadeia mostra o morador e o sonho ("${cad1 && cad1.lista[0].placa}")`);
  ok(!!cad1 && !cad1.lista[0].dourado && !cad1.lista[0].relampago && !cad1.lista[0].especial,
    'a cadeia nunca é dourada, relâmpago nem especial ao mesmo tempo');
  ok(!!cad1 && cad1.som === somAntesCad + 1, `o sino da cadeia tocou 1x (som=${cad1 && cad1.som}, antes ${somAntesCad})`);
  ok(String(entEspCad.msg).includes('🔗') && String(entEspCad.msg).includes(cad1.lista[0].morador),
    `a entrega do especial anuncia a cadeia na mensagem (msg="${entEspCad && entEspCad.msg}")`);
  ok(teste.estadoNoite().marcadores === 3, `a cadeia ocupa o lugar do marcador do especial (marcadores=${teste.estadoNoite().marcadores}, sem somar malha)`);
  rodarFrames(3); // o minimapa só redesenha no loop
  ok(teste.estadoMinimapa().cadeias === 1, `minimapa marca 1 cadeia (cadeias=${teste.estadoMinimapa().cadeias})`);
  // o sonho da cadeia aparece com 🔗 na mochila (é um sonho carregado)
  const tipoCadNome = (SONHOS.find(s => s.id === cad1.lista[0].tipo) || {}).nome;
  ok(String(elementos['hud-mochila'].textContent).includes('🔗') && String(elementos['hud-mochila'].textContent).includes(tipoCadNome),
    `a mochila marca o sonho da cadeia com 🔗 (mochila="${elementos['hud-mochila'].textContent}")`);
  // entregar a cadeia: ganho normal + 4 de bônus, sem tocar nos
  // pedidos da noite (o contador 🎁 não anda) e com popup verde-menta.
  // A cadeia é a 2ª entrega seguida (o especial foi a 1ª): o bônus de
  // combo (+2 ⭐) entra na base, antes da Oficina — como no dourado.
  const nvCad = teste.estadoOficina().niveis[cad1.lista[0].tipo];
  const lapCad = teste.estadoOficina().lapidado === cad1.lista[0].tipo ? OFICINA.multLapidado : 1;
  const bonusComboCad = Math.min(COMBO.teto, COMBO.porNivel);
  const esperadoCad = Math.round((15 + bonusComboCad) * Oficina.multNivel(nvCad) * lapCad) + CADEIA.bonus;
  const hudAntesCad = String(elementos['hud-entregas'].textContent);
  const popAntesCad = teste.estadoPopup().ativos;
  const totalAntesCad = teste.estadoCadeias().total;
  const entCad = teste.entregarCadeia();
  ok(!!entCad && entCad.ganho === esperadoCad,
    `entrega em cadeia vale ganho normal + 4 (ganho=${entCad && entCad.ganho}, esperado ${esperadoCad} = (15 + 2 de combo) × ${Oficina.multNivel(nvCad)}${lapCad > 1 ? ' × 2' : ''} + 4)`);
  ok(!!entCad && entCad.cadeiaEntregue, 'casa da cadeia marcada como entregue');
  ok(!!entCad && entCad.restantesAntes === entCad.restantesDepois,
    `a cadeia não mexe nos pedidos restantes (antes=${entCad && entCad.restantesAntes}, depois=${entCad && entCad.restantesDepois})`);
  ok(String(elementos['hud-entregas'].textContent) === hudAntesCad,
    `o contador 🎁 não anda com a cadeia (hud="${elementos['hud-entregas'].textContent}", antes "${hudAntesCad}")`);
  ok(!!entCad && entCad.cadeias === totalAntesCad + 1, `estatística conta 1 cadeia (cadeias=${entCad && entCad.cadeias})`);
  ok(teste.estadoCadeias().entreguesNoite === 1 && teste.estadoCadeias().bonusNoite === CADEIA.bonus,
    `contadores da noite: 1 cadeia e +${CADEIA.bonus} ⭐ (entreguesNoite=${teste.estadoCadeias().entreguesNoite}, bonusNoite=${teste.estadoCadeias().bonusNoite})`);
  ok(String(entCad.msg).includes('Entrega em cadeia') && String(entCad.msg).includes('+4 ⭐'),
    `mensagem da cadeia conta o bônus (msg="${entCad && entCad.msg}")`);
  const pqCad = teste.estadoPopup();
  ok(!!pqCad && pqCad.lista.slice(popAntesCad).some(p => p.texto.startsWith(`+${entCad.ganho} ⭐ 🔗`) && p.classe === 'cadeia'),
    `popup da cadeia "+${entCad.ganho} ⭐ 🔗" verde-menta (novos=${JSON.stringify(pqCad && pqCad.lista.slice(popAntesCad))})`);
  rodarFrames(3);
  ok(teste.estadoMinimapa().cadeias === 0, 'minimapa não marca mais a cadeia entregue');
  // entregarPrimeira pula a cadeia: ela é opcional e não pode ocupar o
  // lugar de um pedido da noite nos testes de contagem fixa
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.forcarEspecial();
  teste.entregarEspecial();
  ok(teste.estadoCadeias().quantidade === 1, 'cadeia criada de novo para o teste do pulo');
  const hudAposEsp = String(elementos['hud-entregas'].textContent);
  teste.entregarPrimeira();
  rodarFrames(2);
  ok(teste.estadoCadeias().quantidade === 1 && teste.estadoCadeias().restantes === 1,
    'entregarPrimeira não entrega a cadeia (ela continua pendente)');
  ok(String(elementos['hud-entregas'].textContent) !== hudAposEsp,
    `entregarPrimeira entregou um pedido normal (hud="${elementos['hud-entregas'].textContent}", antes "${hudAposEsp}")`);
  // a cadeia nunca rouba o tipo dourado nem o relâmpago: com os dois
  // marcados na noite, o tipo da cadeia não é nenhum deles
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparEspecial();
  teste.forcarDourado();
  teste.forcarRelampago();
  const tipoDou = teste.estadoNoite().douradoTipo;
  const tipoRel = teste.estadoRelampago().tipo;
  teste.forcarEspecial();
  teste.entregarEspecial();
  const cad2 = teste.estadoCadeias();
  ok(!!cad2 && cad2.quantidade === 1, 'cadeia criada com dourado e relâmpago na noite');
  ok(!!cad2 && cad2.lista[0].tipo !== tipoDou && cad2.lista[0].tipo !== tipoRel,
    `o tipo da cadeia não é o dourado nem o relâmpago (cadeia=${cad2 && cad2.lista[0].tipo}, dourado=${tipoDou}, relâmpago=${tipoRel})`);
  // sem sons, o sino da cadeia não toca (mas a cadeia aparece igual)
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.definirSons(false);
  const somAntesMudo = teste.estadoCadeias().som;
  teste.forcarEspecial();
  teste.entregarEspecial();
  ok(teste.estadoCadeias().quantidade === 1 && teste.estadoCadeias().som === somAntesMudo,
    `sem sons, a cadeia aparece mas o sino não toca (som=${teste.estadoCadeias().som}, antes ${somAntesMudo})`);
  teste.definirSons(true);
  // o especial que fecha a noite não cria cadeia: a noite acabou, e a
  // cadeia nasceria para expirar no mesmo instante, sem ninguém ver
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.forcarEspecial();
  const entUltimo = teste.entregarEspecial();
  ok(!!entUltimo && entUltimo.especialEntregue, 'o último especial da noite foi entregue');
  ok(teste.estadoCadeias().quantidade === 0, 'o especial que fecha a noite não cria cadeia');
  rodarFrames(120); // 🌅 a festa da vitória antes do resumo
  ok(elementos['tela-fim-noite'].style.display === 'flex', 'a noite terminou com os 3 pedidos');
  // Noite 4: sem vizinho livre no começo (as 8 casas têm pedido), o
  // primeiro especial não cria cadeia; depois de uma entrega normal,
  // o segundo especial cria a cadeia numa casa já entregue
  teste.novaNoite(4);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.forcarEspecial();
  teste.entregarEspecial();
  ok(teste.estadoCadeias().quantidade === 0, 'sem vizinho livre, o especial não cria cadeia (Noite 4 no começo)');
  teste.entregarPrimeira(); rodarFrames(2);
  teste.forcarEspecial();
  teste.entregarEspecial();
  const cad4 = teste.estadoCadeias();
  ok(!!cad4 && cad4.quantidade === 1, 'com uma casa entregue, o segundo especial cria a cadeia');
  ok(!!cad4 && (cad4.lista[0].indice === 0 || cad4.lista[0].indice === 1),
    `a cadeia nasceu numa casa já entregue (indice=${cad4 && cad4.lista[0].indice}, esperado 0 ou 1)`);
  // fim de noite com cadeia entregue: o resumo cita as cadeias
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.forcarEspecial();
  teste.entregarEspecial();
  teste.entregarCadeia();
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  rodarFrames(120); // 🌅 a festa da vitória antes do resumo
  ok(elementos['tela-fim-noite'].style.display === 'flex', 'a noite terminou com a cadeia entregue');
  ok(String(elementos['fim-detalhe'].textContent).includes('🔗') && String(elementos['fim-detalhe'].textContent).includes('cadeia'),
    `resumo do fim de noite cita as cadeias ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoCadeias().total >= 1, `total de cadeias no save cresceu (total=${teste.estadoCadeias().total})`);
  // Noite Infinita: a cadeia funciona na onda (1 especial por onda) e
  // nunca trava a onda — depois dela, os 6 pedidos restantes fecham
  teste.iniciarInfinito();
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2); // 1 casa entregue, vizinho livre
  teste.forcarEspecial();
  teste.entregarEspecial();
  const cadInf = teste.estadoCadeias();
  ok(!!cadInf && cadInf.quantidade === 1, 'a cadeia nasce na onda da Infinita');
  const pontosAntesInf = teste.estadoInfinito().pontos;
  const entCadInf = teste.entregarCadeia();
  ok(!!entCadInf && entCadInf.ganho > CADEIA.bonus,
    `a cadeia paga na Infinita (ganho=${entCadInf && entCadInf.ganho})`);
  ok(teste.estadoInfinito().pontos === pontosAntesInf + entCadInf.ganho,
    `os pontos da corrida somam o ganho da cadeia (pontos=${teste.estadoInfinito().pontos}, antes ${pontosAntesInf} + ${entCadInf.ganho})`);
  for (let k = 0; k < 6; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  rodarFrames(3);
  ok(teste.estadoInfinito().onda === 2, `a onda fecha depois da cadeia (onda=${teste.estadoInfinito().onda})`);
  // HTML e CSS batem com o JS novo
  const htmlCad = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlCad.includes('id="estat-cadeias"'), 'index.html tem a linha de cadeias nas estatísticas');
  ok(htmlCad.includes('Entregas em cadeia'), 'index.html explica as entregas em cadeia no menu');
  const cssCad = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssCad.includes('.popup-pontos.cadeia'), 'CSS tem o popup da cadeia (.popup-pontos.cadeia)');
}

// ---------- 🔍 Segredos do Bairro: estrelas escondidas que recompensam explorar ----------
// constantes de tuning: 3 por noite, +5 ⭐ cada, 1 por onda na Infinita; sem renascer
ok(!!SEGREDOS && SEGREDOS.quantidade === 3, `SEGREDOS: quantidade=${SEGREDOS && SEGREDOS.quantidade} por noite (esperado 3)`);
ok(SEGREDOS.recompensa === 5, `SEGREDOS: recompensa=${SEGREDOS.recompensa} ⭐ (esperado 5)`);
ok(SEGREDOS.infinito === 1, `SEGREDOS: infinito=${SEGREDOS.infinito} por onda (esperado 1)`);
ok(SEGREDOS.raioColeta === 3.5, `SEGREDOS: raioColeta=${SEGREDOS.raioColeta}u (esperado 3.5)`);
ok(SEGREDOS.brilhoPerto === 15, `SEGREDOS: brilhoPerto=${SEGREDOS.brilhoPerto}u (esperado 15)`);
ok(Save.padrao().estatisticas.segredos === 0, 'save padrão: segredos zerado');
{
  // save antigo sem segredos: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.estatisticas.segredos === 0 && antigo.moedas === 7,
    `migração: save antigo ganha segredos zerado sem perder moedas (moedas=${antigo.moedas})`);
}
if (teste) {
  teste.zerarEstatisticas();
  // a seção mede o desenho de Nv.1 (3 segredos): as seções anteriores
  // já entregaram sonhos demais e o save pode estar em Nv.5 (4
  // segredos) — fixar Nv.1 antes da noite
  teste.definirNivel(1);
  // Noite 1: exatamente 3 segredos, todos escondidos de verdade, dentro
  // dos limites do voo e longe de tudo (jogador, Agência, janelas,
  // uns dos outros e dos outros alvos do céu). A abertura é lida antes
  // dos frames, porque o recarregamento da mochila reescreve o balão.
  teste.novaNoite(1);
  const s1 = teste.estadoSegredos();
  ok(String(elementos['msg'].textContent).includes('segredo'),
    `abertura da noite anuncia os segredos (msg="${elementos['msg'].textContent}")`);
  rodarFrames(5);
  ok(!!s1 && s1.ativos === 3, `Noite 1 tem 3 segredos (ativos=${s1 && s1.ativos})`);
  ok(!!s1 && s1.posicoes.every(p => Math.abs(p.x) <= 68 && Math.abs(p.z) <= 46 && p.y >= 6 && p.y <= 19),
    'segredos dentro dos limites do voo (x ±68, z ±46, y 6–19)');
  ok(!!s1 && s1.posicoes.every(p => p.escondido),
    'todos os segredos estão num esconderijo (alto, borda ou atrás de uma casa)');
  // longe do jogador: nenhum presente grátis no início da noite
  const dJog = s1.posicoes.map(p => Math.hypot(p.x - s1.jogador.x, p.y - s1.jogador.y, p.z - s1.jogador.z));
  ok(dJog.every(d => d > 10), `segredos longe do jogador (distâncias ${dJog.map(d => d.toFixed(1)).join(', ')})`);
  // longe uns dos outros: cada segredo é um esconderijo separado
  const dEntre = [];
  for (let i = 0; i < s1.posicoes.length; i++) for (let j = i + 1; j < s1.posicoes.length; j++) {
    dEntre.push(Math.hypot(s1.posicoes[i].x - s1.posicoes[j].x, s1.posicoes[i].y - s1.posicoes[j].y, s1.posicoes[i].z - s1.posicoes[j].z));
  }
  ok(dEntre.every(d => d > 10), `segredos longe uns dos outros (distâncias ${dEntre.map(d => d.toFixed(1)).join(', ')})`);
  // longe dos outros alvos do céu: um segredo nunca nasce colado num
  // fragmento, anel, corrente ou nuvem (senão seria coletado sem querer)
  const dFrag = s1.posicoes.map(p => Math.min(...teste.estadoFragmentos().posicoes.map(f => Math.hypot(p.x - f.x, p.y - f.y, p.z - f.z))));
  ok(dFrag.every(d => d > 6), `segredos longe dos fragmentos (distâncias ${dFrag.map(d => d.toFixed(1)).join(', ')})`);
  const dAnel = s1.posicoes.map(p => Math.min(...teste.estadoAneis().posicoes.map(a => Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z))));
  ok(dAnel.every(d => d > 6), `segredos longe dos anéis (distâncias ${dAnel.map(d => d.toFixed(1)).join(', ')})`);
  const dCorr = s1.posicoes.map(p => Math.min(...teste.estadoCorrentes().posicoes.map(c => Math.hypot(p.x - c.x, p.z - c.z))));
  ok(dCorr.every(d => d > 8), `segredos longe das correntes (distâncias ${dCorr.map(d => d.toFixed(1)).join(', ')})`);
  const dNuv = s1.posicoes.map(p => Math.min(...teste.estadoNuvens().posicoes.map(n => Math.hypot(p.x - n.x, p.y - n.y, p.z - n.z))));
  ok(dNuv.every(d => d > 8), `segredos longe das nuvens (distâncias ${dNuv.map(d => d.toFixed(1)).join(', ')})`);
  // o minimapa NÃO revela os segredos — são segredos! E o HUD também
  // não mostra o chip em 0/3: o contador só aparece depois do primeiro
  // segredo encontrado (HUD enxugado, Missão 02 Fase B — a abertura da
  // noite já avisa que há segredos escondidos)
  ok(teste.estadoMinimapa().segredos === undefined, 'o minimapa não revela os segredos');
  ok(!!s1 && s1.hud === 'none',
    `chip 🔍 escondido com 0 segredos (display=${s1 && s1.hud})`);
  // o brilho "acende" de perto: a 10u do jogador o halo fica mais forte
  teste.forcarSegredo(10, 0, 0);
  rodarFrames(3);
  ok(teste.estadoSegredos().brilho === 0.45, `segredo brilha mais forte de perto (brilho=${teste.estadoSegredos().brilho}, esperado 0.45)`);
  // coleta: voar até o segredo paga +5 ⭐ exatos, com popup, mensagem e
  // estatística — usa voarAteSegredo (não forcarSegredo, que limpa os
  // outros 2 segredos da noite: com 2 ainda no céu, o chip continua
  // visível mostrando 1/3)
  teste.novaNoite(1);
  rodarFrames(3);
  const moedasAntesSeg = teste.estadoSegredos().moedas;
  const popAntesSeg = teste.estadoPopup().ativos;
  teste.voarAteSegredo();
  rodarFrames(1); // a mensagem da descoberta é lida no frame da coleta
  ok(String(elementos['msg'].textContent).includes('Segredo do bairro'),
    `mensagem da descoberta (msg="${elementos['msg'].textContent}")`);
  rodarFrames(2);
  const sC = teste.estadoSegredos();
  ok(!!sC && sC.coletados === 1, `coletar 1 segredo (coletados=${sC && sC.coletados})`);
  ok(!!sC && sC.moedas === moedasAntesSeg + SEGREDOS.recompensa && sC.moedasNoite === SEGREDOS.recompensa,
    `coleta paga +${SEGREDOS.recompensa} ⭐ exatos (moedas ${moedasAntesSeg} -> ${sC && sC.moedas}, noite ${sC && sC.moedasNoite})`);
  ok(!!sC && sC.totalEstatisticas === 1, `estatística conta 1 segredo (total=${sC && sC.totalEstatisticas})`);
  ok(!!sC && sC.hud === 'inline' && String(sC.hudTexto).includes('🔍') && String(sC.hudTexto).includes('1/3'),
    `chip 🔍 no HUD (display=${sC && sC.hud}, texto="${sC && sC.hudTexto}")`);
  const pqSeg = teste.estadoPopup();
  ok(!!pqSeg && pqSeg.lista.slice(popAntesSeg).some(p => p.texto === `+${SEGREDOS.recompensa} ⭐ 🔍` && p.classe === 'segredo'),
    `popup "+${SEGREDOS.recompensa} ⭐ 🔍" dourado (novos=${JSON.stringify(pqSeg && pqSeg.lista.slice(popAntesSeg))})`);
  // o segredo não renasce: depois de coletar 1, o céu fica com 2 — e
  // continua com 2 mesmo depois de 10s (o fragmento renasce, o segredo não)
  const ativosDepoisSeg = teste.estadoSegredos().ativos;
  rodarFrames(600); // ~30s de jogo (dt limitado a 0,05s por frame)
  ok(teste.estadoSegredos().ativos === ativosDepoisSeg && teste.estadoSegredos().coletados === 1,
    `segredo não renasce (ativos=${teste.estadoSegredos().ativos}, coletados=${teste.estadoSegredos().coletados})`);
  // coletar os 3 segredos: o chip some do HUD quando não há mais nenhum
  for (let k = 0; k < 2; k++) { teste.forcarSegredo(2, 0, 0); rodarFrames(3); }
  const sFim = teste.estadoSegredos();
  ok(!!sFim && sFim.coletados === 3 && sFim.ativos === 0, `3 segredos coletados (coletados=${sFim && sFim.coletados}, ativos=${sFim && sFim.ativos})`);
  ok(!!sFim && sFim.hud === 'none', 'chip some do HUD quando não há mais segredos');
  // a pausa congela os segredos (o brilho não pulsa parado)
  teste.novaNoite(1);
  rodarFrames(3);
  const segPausa = teste.estadoSegredos().primeiro;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const segDepois = teste.estadoSegredos().primeiro;
  ok(!!segPausa && !!segDepois && segPausa.x === segDepois.x && segPausa.y === segDepois.y && segPausa.z === segDepois.z,
    `segredo congelado na pausa (pos ${segPausa && segPausa.x.toFixed(1)},${segPausa && segPausa.y.toFixed(1)},${segPausa && segPausa.z.toFixed(1)} -> ${segDepois && segDepois.x.toFixed(1)},${segDepois && segDepois.y.toFixed(1)},${segDepois && segDepois.z.toFixed(1)})`);
  elementos['btn-pausa-continuar'].onclick();
  // Noite Infinita: 1 segredo por onda, e a coleta soma nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoSegredos().ativos === 1, `onda da Infinita tem 1 segredo (ativos=${teste.estadoSegredos().ativos})`);
  const pAntesSeg = teste.estadoInfinito().pontos;
  teste.voarAteSegredo();
  rodarFrames(2);
  const iSeg = teste.estadoInfinito();
  ok(!!iSeg && iSeg.pontos === pAntesSeg + SEGREDOS.recompensa, `segredo na Infinita soma +${SEGREDOS.recompensa} nos pontos (pontos ${pAntesSeg} -> ${iSeg && iSeg.pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoSegredos().ativos === 0, 'segredos somem no fim da corrida infinita');
  // fim de noite de verdade: coletar 1 segredo e entregar os 3 pedidos
  // da Noite 1 — o resumo cita os segredos e a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarSegredo(2, 0, 0);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🔍') && String(elementos['fim-detalhe'].textContent).includes('segredo'),
    `resumo do fim de noite cita os segredos ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoSegredos().ativos === 0, `segredos somem no fim da noite (ativos=${teste.estadoSegredos().ativos})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const sNovo = teste.estadoSegredos();
  ok(!!sNovo && sNovo.ativos === 3 && sNovo.coletados === 0,
    `noite nova: 3 segredos e contador zerado (ativos=${sNovo && sNovo.ativos}, coletados=${sNovo && sNovo.coletados})`);
  // estatísticas: a tela do menu mostra os segredos coletados
  const totalSeg = teste.estadoSegredos().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-segredos'].textContent) === String(totalSeg),
    `estat-segredos: ${elementos['estat-segredos'].textContent} (esperado ${totalSeg})`);
  elementos['btn-estatisticas-voltar'].click();
  // HTML e CSS batem com o JS novo
  const htmlSeg = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlSeg.includes('id="hud-segredo"'), 'index.html tem o chip do segredo no HUD');
  ok(htmlSeg.includes('id="estat-segredos"'), 'index.html tem a linha de segredos nas estatísticas');
  ok(htmlSeg.includes('Segredos do bairro'), 'index.html explica os segredos no menu');
  const cssSeg = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssSeg.includes('#hud-segredo'), 'CSS tem a cor do chip do segredo (#hud-segredo)');
  ok(cssSeg.includes('.popup-pontos.segredo'), 'CSS tem o popup do segredo (.popup-pontos.segredo)');
}

// ---------- 🪟 Morador na janela: ao entregar, o morador aparece, acena e some ----------
// constantes de tuning em MORADOR_JANELA (sonhos.js); o modelo é 1 grupo
// por casa (brilho, corpo, cabeça, cabelo, braço que acena), escondido
// até a entrega; a janela acende (brilho quente, rosa no especial) e o
// aceno conta nas estatísticas e no resumo da noite.
ok(!!MORADOR_JANELA, 'config MORADOR_JANELA existe em sonhos.js');
ok(!!MORADOR_JANELA && MORADOR_JANELA.duracao === 2.8, `MORADOR_JANELA: duracao=${MORADOR_JANELA && MORADOR_JANELA.duracao} (esperado 2.8s na janela)`);
ok(!!MORADOR_JANELA && MORADOR_JANELA.subir === 0.35, `MORADOR_JANELA: subir=${MORADOR_JANELA && MORADOR_JANELA.subir} (esperado 0.35s de entrada)`);
ok(!!MORADOR_JANELA && MORADOR_JANELA.especialExtra === 1.2, `MORADOR_JANELA: especialExtra=${MORADOR_JANELA && MORADOR_JANELA.especialExtra} (esperado +1.2s no pedido especial)`);
ok(!!MORADOR_JANELA && MORADOR_JANELA.corBrilho === '#ffcf8a' && MORADOR_JANELA.corBrilhoEspecial === '#ff7ab8',
  `MORADOR_JANELA: brilho quente ${MORADOR_JANELA && MORADOR_JANELA.corBrilho}, rosa no especial ${MORADOR_JANELA && MORADOR_JANELA.corBrilhoEspecial}`);
ok(MORADORES.length === 8, `moradores: ${MORADORES.length} (esperado 8, um por casa)`);
ok(MORADORES.every(m => m.pijama && m.cabelo), 'todo morador tem cor de pijama e de cabelo');
ok(new Set(MORADORES.map(m => m.pijama)).size === 8, 'cada morador tem um pijama de cor própria');
if (teste) {
  ok(Save.padrao().estatisticas.acenos === 0, 'save padrão: acenos zerado');
  {
    // save antigo sem acenos: a migração completa sem perder as moedas
    localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
    const antigo = Save.load();
    ok(antigo.estatisticas.acenos === 0 && antigo.moedas === 7,
      `migração: save antigo ganha acenos zerado sem perder moedas (moedas=${antigo.moedas})`);
  }
  // Noite 1: 8 moradores criados, todos escondidos, cada um com 5 peças
  // na janela de cima (coordenadas locais da casa: y = altura-1.6 entre
  // 3.4 e 5.4, |x| = largura/2-2.1 entre 2.15 e 2.85, |z| = 4.3 na fachada)
  teste.novaNoite(1);
  rodarFrames(5);
  const m0 = teste.estadoMorador();
  ok(!!m0 && m0.ativos === 8, `8 moradores criados (ativos=${m0 && m0.ativos})`);
  ok(!!m0 && m0.visiveis === 0, `nenhum morador visível antes de entregar (visiveis=${m0 && m0.visiveis})`);
  ok(!!m0 && m0.moradores.every(m => m.filhos === 5), 'cada morador tem 5 peças (brilho, corpo, cabeça, cabelo, braço)');
  ok(!!m0 && m0.moradores.every(m => m.y >= 3.4 && m.y <= 5.4), 'moradores na altura da janela de cima (y 3.4–5.4)');
  ok(!!m0 && m0.moradores.every(m => Math.abs(m.x) >= 2.1 && Math.abs(m.x) <= 2.9), 'moradores numa janela de cima (|x| 2.1–2.9)');
  ok(!!m0 && m0.moradores.every(m => Math.abs(Math.abs(m.z) - 4.3) < 0.01), 'moradores na fachada da casa (|z| = 4.3)');
  // entrega normal: o morador da casa aparece, a janela acende e o
  // aceno conta — o especial é limpo antes para a entrega ser normal
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const acenosAntes = teste.estadoMorador().totalEstatisticas;
  teste.entregarPrimeira();
  rodarFrames(1);
  const m1 = teste.estadoMorador();
  ok(!!m1 && m1.ativo, 'entrega faz o morador aparecer na janela');
  ok(!!m1 && m1.visiveis === 1, `só 1 morador visível por vez (visiveis=${m1 && m1.visiveis})`);
  ok(!!m1 && m1.casa !== null && m1.casa >= 0 && m1.casa < 8, `morador na casa da entrega (casa=${m1 && m1.casa})`);
  ok(!!m1 && m1.acenosNoite === 1, `1 aceno na noite (acenosNoite=${m1 && m1.acenosNoite})`);
  ok(!!m1 && m1.totalEstatisticas === acenosAntes + 1, `estatística conta o aceno (total ${acenosAntes} -> ${m1 && m1.totalEstatisticas})`);
  ok(!!m1 && m1.brilho > 0, `janela acende com o morador (brilho=${m1 && m1.brilho})`);
  ok(!!m1 && m1.brilhoCor === '#ffcf8a', `brilho quente na entrega normal (cor=${m1 && m1.brilhoCor})`);
  ok(!!m1 && m1.duracao === MORADOR_JANELA.duracao, `duração normal da janela (duracao=${m1 && m1.duracao})`);
  // entra com um pulinho: logo depois de aparecer (1 frame, dt de até
  // 0,05s no relógio falso do teste) a escala ainda é pequena, e depois
  // de ~30 frames já está em tamanho normal
  ok(m1.escala !== null && m1.escala < 0.9, `morador entra pequeno (escala=${m1 && m1.escala})`);
  rodarFrames(30);
  const escCheia = teste.estadoMorador().escala;
  ok(escCheia !== null && escCheia > 0.9 && escCheia <= 1.01, `morador em tamanho normal depois da entrada (escala=${escCheia})`);
  // o braço acena de verdade: o ângulo muda entre duas amostras
  const braco1 = teste.estadoMorador().bracoZ;
  rodarFrames(10);
  const braco2 = teste.estadoMorador().bracoZ;
  ok(braco1 !== null && braco2 !== null && Math.abs(braco2 - braco1) > 0.05,
    `braço acena (ângulo ${braco1 && braco1.toFixed(2)} -> ${braco2 && braco2.toFixed(2)})`);
  // some sozinho no fim do tempo (espera até esconder, com teto)
  let sumiu = false;
  for (let k = 0; k < 40 && !sumiu; k++) { rodarFrames(10); sumiu = !teste.estadoMorador().ativo; }
  ok(sumiu && teste.estadoMorador().visiveis === 0, 'morador some sozinho no fim do tempo');
  // pedido especial: brilho rosa e mais tempo na janela (forçado, para
  // ser determinístico — a entrega do especial é testada logo abaixo)
  teste.mostrarMoradorTeste(3, true);
  rodarFrames(2);
  const mEsp = teste.estadoMorador();
  ok(!!mEsp && mEsp.ativo && mEsp.casa === 3, `morador forçado na casa 3 (casa=${mEsp && mEsp.casa})`);
  ok(!!mEsp && mEsp.especial === true, 'entrega especial marcada como especial');
  ok(!!mEsp && mEsp.brilhoCor === '#ff7ab8', `brilho rosa no pedido especial (cor=${mEsp && mEsp.brilhoCor})`);
  ok(!!mEsp && mEsp.duracao === MORADOR_JANELA.duracao + MORADOR_JANELA.especialExtra,
    `especial fica mais tempo (duracao=${mEsp && mEsp.duracao}, esperado ${MORADOR_JANELA.duracao + MORADOR_JANELA.especialExtra})`);
  teste.limparMoradores();
  ok(teste.estadoMorador().visiveis === 0, 'limparMoradores esconde todos');
  // entrega do pedido especial de verdade: o morador aparece rosa
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago();
  teste.entregarEspecial();
  rodarFrames(2);
  const mEsp2 = teste.estadoMorador();
  ok(!!mEsp2 && mEsp2.ativo && mEsp2.brilhoCor === '#ff7ab8',
    `entregar o especial mostra o morador com brilho rosa (cor=${mEsp2 && mEsp2.brilhoCor})`);
  // a pausa congela o morador (o tempo na janela não anda parado)
  const tPausa = teste.estadoMorador().t;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(teste.estadoMorador().t === tPausa, `morador congelado na pausa (t=${tPausa} -> ${teste.estadoMorador().t})`);
  elementos['btn-pausa-continuar'].onclick();
  // fim de noite de verdade: entregar os 3 pedidos da Noite 1 — o resumo
  // cita os acenos e a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('👋') && String(elementos['fim-detalhe'].textContent).includes('aceno'),
    `resumo do fim de noite cita os acenos ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoMorador().visiveis === 0, `moradores somem no fim da noite (visiveis=${teste.estadoMorador().visiveis})`);
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.estadoMorador().acenosNoite === 0, `noite nova: contador de acenos zerado (acenosNoite=${teste.estadoMorador().acenosNoite})`);
  // Noite Infinita: a entrega também mostra o morador, e ele some no
  // fim da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira();
  rodarFrames(2);
  ok(teste.estadoMorador().ativo, 'morador aparece também na Noite Infinita');
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(teste.estadoMorador().visiveis === 0, 'moradores somem no fim da corrida infinita');
  // estatísticas: a tela do menu mostra os acenos acumulados
  const totalAc = teste.estadoMorador().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-acenos'].textContent) === String(totalAc),
    `estat-acenos: ${elementos['estat-acenos'].textContent} (esperado ${totalAc})`);
  elementos['btn-estatisticas-voltar'].click();
  // HTML bate com o JS novo
  const htmlMor = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlMor.includes('id="estat-acenos"'), 'index.html tem a linha de acenos nas estatísticas');
  ok(htmlMor.includes('morador aparece na janela'), 'index.html explica o aceno no menu');
}

// ---------- 🌌 Passe de luz e céu: ACES, domo em gradiente, lua com crateras, estrelas que cintilam, janelas com vida, poças de luz ----------
// constantes de tuning em VISUAL (sonhos.js); o céu é um domo com shader
// de 3 paradas, a lua tem textura de canvas e halo em sprite aditivo,
// as estrelas têm 2 camadas que cintilam fora de fase, as janelas variam
// (60% acesas, 20% mornas, 20% apagadas) e cada poste ganha uma poça de
// luz no chão — sem luz nova e sem composer, para não pesar no celular.
ok(!!VISUAL, 'config VISUAL existe em sonhos.js');
ok(!!VISUAL && VISUAL.exposicao === 1.15, `VISUAL: exposicao=${VISUAL && VISUAL.exposicao} (esperado 1.15, ACES)`);
ok(!!VISUAL && VISUAL.luzAmbiente === 0.65, `VISUAL: luzAmbiente=${VISUAL && VISUAL.luzAmbiente} (esperado 0.65)`);
ok(!!VISUAL && VISUAL.ceu.normal.topo === 0x0b1030 && VISUAL.ceu.normal.horizonte === 0x3a2a4a,
  'VISUAL.ceu.normal tem topo índigo e horizonte quente');
ok(!!VISUAL && VISUAL.ceu.luaCheia.topo === 0x141c48, 'VISUAL.ceu.luaCheia clareia o céu (topo 0x141c48)');
ok(!!VISUAL && VISUAL.estrelas.camadaA === 300 && VISUAL.estrelas.camadaB === 120,
  `VISUAL.estrelas: ${VISUAL && VISUAL.estrelas.camadaA} + ${VISUAL && VISUAL.estrelas.camadaB} estrelas em 2 camadas`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const ceu = teste.estadoCeu();
  ok(!!ceu && ceu.toneMapping === THREE.ACESFilmicToneMapping,
    `tone mapping ACES ligado (toneMapping=${ceu && ceu.toneMapping})`);
  ok(!!ceu && ceu.exposicao === 1.15, `exposição do ACES: ${ceu && ceu.exposicao} (esperado 1.15)`);
  ok(!!ceu && ceu.fundoNulo, 'scene.background é null: o domo de céu cobre a vista');
  ok(!!ceu && ceu.domo, 'domo de céu existe na cena');
  ok(!!ceu && ceu.ceuTopo === '#0b1030', `céu no topo: ${ceu && ceu.ceuTopo} (esperado #0b1030, índigo)`);
  ok(!!ceu && ceu.ceuMeio === '#14264a', `céu no meio: ${ceu && ceu.ceuMeio} (esperado #14264a, azul-petróleo)`);
  ok(!!ceu && ceu.ceuHorizonte === '#3a2a4a', `céu no horizonte: ${ceu && ceu.ceuHorizonte} (esperado #3a2a4a, brilho quente)`);
  ok(!!ceu && ceu.nevoaCor === ceu.ceuHorizonte, `névoa com a cor do horizonte (${ceu && ceu.nevoaCor})`);
  ok(!!ceu && ceu.luaTextura, 'lua tem textura de canvas com crateras (map presente)');
  ok(!!ceu && ceu.haloEhSprite, 'halo da lua é um sprite (não uma esfera sólida)');
  ok(!!ceu && ceu.haloAditivo, 'halo da lua usa blending aditivo');
  ok(!!ceu && ceu.estrelasCamadas === 2, `estrelas em ${ceu && ceu.estrelasCamadas} camadas (esperado 2)`);
  ok(!!ceu && JSON.stringify(ceu.estrelaTamanhos) === '[0.6,1.15]',
    `tamanhos das camadas de estrelas: ${JSON.stringify(ceu && ceu.estrelaTamanhos)} (esperado [0.6, 1.15])`);
  ok(!!ceu && ceu.janelas.acesa === 20 && ceu.janelas.morna === 6 && ceu.janelas.apagada === 6,
    `janelas com variação: ${JSON.stringify(ceu && ceu.janelas)} (esperado 20 acesas, 6 mornas, 6 apagadas)`);
  ok(!!ceu && ceu.pocasLuz === 16, `poças de luz sob os postes: ${ceu && ceu.pocasLuz} (esperado 16)`);
  ok(!!ceu && Math.abs(ceu.luzAmbiente - 0.65) < 0.01,
    `luz ambiente base: ${ceu && ceu.luzAmbiente} (≈ 0.65, compensa o ACES; sobe um fio com a alvorada)`);
  // o domo é um shader BackSide com as 3 cores nos uniforms
  let domo = null;
  ultimaCena.traverse(o => { if (o.userData && o.userData.ceu) domo = o; });
  ok(!!domo && domo.material && domo.material.isShaderMaterial, 'domo usa ShaderMaterial');
  ok(!!domo && domo.material.side === THREE.BackSide, 'domo renderiza por dentro (BackSide)');
  ok(!!domo && domo.material.uniforms && domo.material.uniforms.corTopo && domo.material.uniforms.corMeio && domo.material.uniforms.corHorizonte,
    'domo tem os 3 uniforms do gradiente (corTopo/corMeio/corHorizonte)');
  // estrelas cintilam de verdade: a opacidade da camada A varia ao longo
  // de 150 frames (amostra 6 vezes; a janela cobre mais de meio período
  // do seno, então a amplitude mínima garantida é ~0,3 — perto do pico
  // do seno uma janela curta daria falso negativo, como aconteceu)
  const amostrasA = [];
  for (let s = 0; s < 6; s++) { amostrasA.push(teste.estadoCeu().opacidadeA); rodarFrames(25); }
  const amplitudeA = Math.max(...amostrasA) - Math.min(...amostrasA);
  ok(amplitudeA > 0.15, `estrelas cintilam: opacidade da camada A varia ${amplitudeA.toFixed(2)} em 150 frames (${amostrasA.map(v => v.toFixed(2)).join(', ')})`);
  // lua cheia: Noite 4 clareia o domo (topo e horizonte da lua cheia)
  teste.novaNoite(4);
  rodarFrames(5);
  const ceuLua = teste.estadoCeu();
  ok(!!ceuLua && ceuLua.ceuTopo === '#141c48', `lua cheia clareia o topo do céu: ${ceuLua && ceuLua.ceuTopo} (esperado #141c48)`);
  ok(!!ceuLua && ceuLua.ceuHorizonte === '#4a3550', `lua cheia clareia o horizonte: ${ceuLua && ceuLua.ceuHorizonte} (esperado #4a3550)`);
  ok(!!ceuLua && ceuLua.nevoaCor === ceuLua.ceuHorizonte, 'na lua cheia a névoa segue o horizonte claro');
  // voltar para a noite comum restaura o céu escuro
  teste.novaNoite(1);
  rodarFrames(5);
  ok(teste.estadoCeu().ceuTopo === '#0b1030', 'Noite 1 volta o topo do céu para #0b1030');
  // alvorada: com 6s restantes da Noite 1 (120s), o céu já esquentou —
  // o topo sai do índigo em direção ao rosa da alvorada
  teste.forcarTempo(6);
  rodarFrames(5);
  const ceuAlv = teste.estadoCeu();
  const vermelhoTopo = ceuAlv ? parseInt(ceuAlv.ceuTopo.slice(1, 3), 16) : 0;
  ok(!!ceuAlv && ceuAlv.ceuTopo !== '#0b1030' && vermelhoTopo > 0x40,
    `alvorada esquenta o topo do céu: ${ceuAlv && ceuAlv.ceuTopo} (vermelho ${vermelhoTopo} > 0x40)`);
  ok(!!ceuAlv && ceuAlv.nevoaCor === ceuAlv.ceuHorizonte, 'na alvorada a névoa segue o horizonte quente');
}

// ---------- 🌠 Eventos Noturnos Imprevisíveis: Chuva de Estrelas, Comedor Alfa, Nevoeiro Espesso e Chuva de Meteoros ----------
// constantes de tuning em EVENTOS (sonhos.js); a partir da Noite 2 (e
// da onda 2 na Infinita), cada noite sorteia um evento no meio (quando
// faltam 55% do tempo) — Chuva de Estrelas (estrelas caem do céu, +2 ⭐
// cada), Comedor Alfa (maior e mais rápido por 35s; escapar sem roubo
// paga +6 ⭐), Nevoeiro Espesso (a névoa fecha, a seta brilha mais e
// cada entrega vale +3 ⭐), Chuva de Meteoros (o céu risca e os
// fragmentos caem nas ruas, +3 ⭐ cada, para coletar voando baixo) ou
// Lua Vermelha (a lua sangra por 30s, os Comedores voam 30% mais
// rápido e cada entrega vale +50% — o primeiro evento com custo, e o
// jogador escolhe entre entregar valendo mais ou se esconder) ou Noite
// sem Lua (a lua some por 30s, o céu escurece, as estrelas brilham mais
// forte e os segredos do bairro valem o dobro — a noite do explorador).
// Regra de ouro: os eventos recompensam, nunca punem — o Alfa rouba
// pelas regras normais e a Bolha/Pó/névoa valem contra ele. A Lua
// Vermelha é a exceção anunciada: ela sobe o risco E a recompensa, e o
// jogador pode se esconder até passar. Para deixar os ganhos
// determinísticos, a seção começa apagando o save (oficina no Nv.1,
// nada lapidado) — é a última seção.
ok(!!EVENTOS, 'config EVENTOS existe em sonhos.js');
ok(!!EVENTOS && JSON.stringify(EVENTOS.tipos) === '["chuva","alfa","nevoeiro","meteoros","luaVermelha","semLua"]',
  `EVENTOS: tipos=${EVENTOS && JSON.stringify(EVENTOS.tipos)} (esperado chuva, alfa, nevoeiro, meteoros, luaVermelha, semLua)`);
ok(!!EVENTOS && EVENTOS.aPartirDeNoite === 2 && EVENTOS.aPartirDeOnda === 2,
  `EVENTOS: a partir da Noite ${EVENTOS && EVENTOS.aPartirDeNoite} e da onda ${EVENTOS && EVENTOS.aPartirDeOnda}`);
ok(!!EVENTOS && EVENTOS.inicioFrac === 0.55, `EVENTOS: inicioFrac=${EVENTOS && EVENTOS.inicioFrac} (esperado 0.55, no meio da noite)`);
ok(!!EVENTOS && EVENTOS.chuva.duracao === 25 && EVENTOS.chuva.recompensa === 2,
  `EVENTOS.chuva: duracao=${EVENTOS && EVENTOS.chuva.duracao}s, recompensa=${EVENTOS && EVENTOS.chuva.recompensa} ⭐`);
ok(!!EVENTOS && EVENTOS.alfa.duracao === 35 && EVENTOS.alfa.escala === 1.35 && EVENTOS.alfa.bonus === 6,
  `EVENTOS.alfa: duracao=${EVENTOS && EVENTOS.alfa.duracao}s, escala=${EVENTOS && EVENTOS.alfa.escala}, bonus=${EVENTOS && EVENTOS.alfa.bonus} ⭐`);
ok(!!EVENTOS && EVENTOS.nevoeiro.duracao === 30 && EVENTOS.nevoeiro.bonus === 3,
  `EVENTOS.nevoeiro: duracao=${EVENTOS && EVENTOS.nevoeiro.duracao}s, bonus=${EVENTOS && EVENTOS.nevoeiro.bonus} ⭐`);
ok(!!EVENTOS && EVENTOS.meteoros.duracao === 25 && EVENTOS.meteoros.intervalo === 4 && EVENTOS.meteoros.recompensa === 3 && EVENTOS.meteoros.maxFragmentos === 5 && EVENTOS.meteoros.streaks === 40,
  `EVENTOS.meteoros: duracao=${EVENTOS && EVENTOS.meteoros.duracao}s, intervalo=${EVENTOS && EVENTOS.meteoros.intervalo}s, recompensa=${EVENTOS && EVENTOS.meteoros.recompensa} ⭐, max=${EVENTOS && EVENTOS.meteoros.maxFragmentos}, rastros=${EVENTOS && EVENTOS.meteoros.streaks}`);
if (teste) {
  ok(Save.padrao().estatisticas.eventos === 0, 'save padrão: eventos zerado');
  {
    // save antigo sem eventos: a migração completa sem perder as moedas
    localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
    const antigo = Save.load();
    ok(antigo.estatisticas.eventos === 0 && antigo.moedas === 7,
      `migração: save antigo ganha eventos zerado sem perder moedas (moedas=${antigo.moedas})`);
  }
  // apaga o save: oficina no Nv.1 e nada lapidado, para os ganhos do
  // teste serem determinísticos (15 ⭐ na primeira metade da noite)
  elementos['btn-apagar'].click();
  rodarFrames(2);
  // 📊 o apagar restaura os padrões — inclusive a qualidade automática
  // LIGADA: o teste desliga de novo, para o relógio falso não degradar
  // o nível sem motivo nas seções seguintes (ver o boot do teste)
  teste.definirQualidadeAuto(false);
  // Noite 1 nunca tem evento: nem passando do meio da noite o sorteio aparece
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarTempo(60); // 60s restantes de 120 = já passou do meio
  rodarFrames(5);
  const evN1 = teste.estadoEventos();
  ok(!!evN1 && evN1.sorteado === null && evN1.ativo === null,
    `Noite 1 sem evento (sorteado=${evN1 && evN1.sorteado}, ativo=${evN1 && evN1.ativo})`);
  // Noite 2 sorteia um evento e ele começa sozinho no meio da noite
  teste.novaNoite(2);
  rodarFrames(3);
  const evSorteio = teste.estadoEventos();
  ok(!!evSorteio && EVENTOS.tipos.includes(evSorteio.sorteado),
    `Noite 2 sorteia um evento (sorteado=${evSorteio && evSorteio.sorteado})`);
  ok(!!evSorteio && evSorteio.ativo === null, 'o evento ainda não começou no início da noite');
  teste.forcarTempo(60); // 60s restantes de 110 = 55% — hora do evento
  rodarFrames(1); // a mensagem do evento é lida logo no 1º frame: o
  // Pirilampo pode avisar de um Comedor perto nos frames seguintes e
  // cobrir a mensagem (só há uma #msg na tela)
  const evComeco = teste.estadoEventos();
  ok(!!evComeco && evComeco.ativo === evComeco.sorteado,
    `evento começa no meio da noite (ativo=${evComeco && evComeco.ativo})`);
  ok(!!evComeco && ['🌠', '👹', '🌫️', '☄️', '🌕', '🌑'].some(e => String(evComeco.msg).includes(e)),
    `o evento é anunciado com mensagem ("${evComeco && evComeco.msg}")`);
  rodarFrames(2);
  const evComeco2 = teste.estadoEventos();
  ok(!!evComeco2 && evComeco2.hud === 'inline' && String(evComeco2.hudTexto).match(/s$/),
    `chip do evento no HUD com segundos (hud=${evComeco2 && evComeco2.hud}, texto="${evComeco2 && evComeco2.hudTexto}")`);
  ok(!!evComeco2 && evComeco2.eventosEstatisticas === 1,
    `estatística conta 1 evento vivido (eventos=${evComeco2 && evComeco2.eventosEstatisticas})`);
  teste.encerrarEventoTeste(); // limpa o evento sorteado antes dos testes forçados
  rodarFrames(2);
  // --- Chuva de Estrelas: estrelas caem, dá para coletar +2 ⭐, e o evento acaba sozinho ---
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.forcarEvento('chuva'), 'forcarEvento(chuva) começa a Chuva de Estrelas');
  const evChuva = teste.estadoEventos();
  ok(!!evChuva && evChuva.ativo === 'chuva' && evChuva.restante > 20 && evChuva.restante <= 25,
    `chuva ativa com ~25s (restante=${evChuva && evChuva.restante})`);
  ok(!!evChuva && String(evChuva.hudTexto).includes('Chuva'), `chip da chuva no HUD ("${evChuva && evChuva.hudTexto}")`);
  rodarFrames(150); // ~5s: a 1ª estrela já caiu e a 2ª nasceu
  const evChuva2 = teste.estadoEventos();
  ok(!!evChuva2 && evChuva2.chuvaAtivas >= 1, `estrelas da chuva no céu (ativas=${evChuva2 && evChuva2.chuvaAtivas})`);
  // uma estrela pode cair em cima do jogador parado (elas descem de
  // y 18–24 até y<3, passando por y=5, a altura da Agência) e o jogo
  // coleta — é o certo, não um bug (flake ~1/37, reproduzido em
  // 2026-12-07: uma estrela foi coletada sem voar até ela). Por isso a
  // coleta é medida pelo delta a partir daqui, e não por "zero absoluto"
  const colAntesChuva = evChuva2.chuvaColetadas;
  const ganhasAntesChuva = evChuva2.chuvaGanhas;
  // a estrela cai de verdade (o Y diminui entre duas amostras)
  const yChuva1 = teste.estadoEventos().chuvaPrimeira;
  rodarFrames(10);
  const yChuva2 = teste.estadoEventos().chuvaPrimeira;
  ok(!!yChuva1 && !!yChuva2 && yChuva2.y < yChuva1.y - 1,
    `estrela da chuva caindo (y ${yChuva1 && yChuva1.y.toFixed(1)} -> ${yChuva2 && yChuva2.y.toFixed(1)})`);
  // coleta: voar até a estrela paga +2 ⭐ exatos, com popup dourado.
  // O Comedor é estacionado longe antes do teletransporte: se ele
  // estiver a menos de 2,6u da estrela quando o jogador chega, o roubo
  // empurra o jogador 6u para longe (o empurrão de fuga do roubo) e a
  // coleta — que só é verificada depois dos Comedores no loop — perde
  // a estrela, que cai e some (flake ~1/12, mecanismo confirmado no
  // código: atualizarComedores roda antes de atualizarEvento).
  ok(teste.moverComedorPara(0, 60, 10, -40), 'Comedor estacionado longe da estrela');
  const popAntesChuva = teste.estadoPopup().lista.length;
  ok(teste.voarAteEstrelaChuva(), 'voarAteEstrelaChuva leva o jogador até a estrela');
  rodarFrames(2);
  const evChuva3 = teste.estadoEventos();
  ok(!!evChuva3 && evChuva3.chuvaColetadas === colAntesChuva + 1, `1 estrela coletada (coletadas=${evChuva3 && evChuva3.chuvaColetadas}, antes=${colAntesChuva})`);
  ok(!!evChuva3 && evChuva3.chuvaGanhas === ganhasAntesChuva + 2, `chuva pagou +2 ⭐ (ganhas=${evChuva3 && evChuva3.chuvaGanhas}, antes=${ganhasAntesChuva})`);
  ok(teste.estadoPopup().lista.slice(popAntesChuva).some(p => p.texto === '+2 ⭐' && p.classe === 'chuva'),
    `popup "+2 ⭐" da chuva (${JSON.stringify(teste.estadoPopup().lista.slice(popAntesChuva))})`);
  // a pausa congela o evento (o cronômetro não anda parado)
  const restPausa = teste.estadoEventos().restante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(Math.abs(teste.estadoEventos().restante - restPausa) < 0.001,
    `evento congelado na pausa (restante ${restPausa} -> ${teste.estadoEventos().restante})`);
  elementos['btn-pausa-continuar'].onclick();
  // fim natural: com 0,5s restantes, o evento acaba sozinho e o céu limpa
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evChuvaFim = teste.estadoEventos();
  ok(!!evChuvaFim && evChuvaFim.ativo === null, 'chuva acaba sozinha no fim do tempo');
  ok(!!evChuvaFim && evChuvaFim.chuvaAtivas === 0, 'estrelas da chuva somem no fim do evento');
  ok(!!evChuvaFim && evChuvaFim.hud === 'none', 'chip do evento some no fim');
  // --- Chuva de Meteoros: o céu risca, os fragmentos caem nas ruas e dá para coletar +3 ⭐ voando baixo ---
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.forcarEvento('meteoros'), 'forcarEvento(meteoros) começa a Chuva de Meteoros');
  const evMet = teste.estadoEventos();
  ok(!!evMet && evMet.ativo === 'meteoros' && evMet.restante > 20 && evMet.restante <= 25,
    `meteoros ativos com ~25s (restante=${evMet && evMet.restante})`);
  ok(!!evMet && String(evMet.hudTexto).includes('Meteoros'), `chip dos meteoros no HUD ("${evMet && evMet.hudTexto}")`);
  // o céu risca: os 40 rastros aparecem e caem na diagonal
  ok(!!evMet && evMet.streaksVisiveis, 'rastros dos meteoros visíveis no céu');
  ok(!!evMet && evMet.streaksQtd === 40, `40 rastros de meteoro (qtd=${evMet && evMet.streaksQtd})`);
  // o rastro cai de verdade: em 2 frames ele desce ~1,9u — ou renasce
  // no topo (y 24–30) se estava no fim da queda (um evento de meteoros
  // sorteado no início da seção pode ter deixado o rastro 0 quase no
  // chão; a 1ª versão media 5 frames e falhava ~1/25 quando ele
  // renascia no meio da janela)
  const sMet1 = teste.estadoEventos().streaksPrimeiro;
  rodarFrames(2);
  const sMet2 = teste.estadoEventos().streaksPrimeiro;
  ok(!!sMet1 && !!sMet2 && (sMet2.y < sMet1.y - 1 || sMet2.y > 20),
    `rastro do meteoro caindo (y ${sMet1 && sMet1.y.toFixed(1)} -> ${sMet2 && sMet2.y.toFixed(1)})`);
  // o primeiro fragmento já cai na abertura do evento (nas ruas, baixo)
  const evMet2 = teste.estadoEventos();
  ok(!!evMet2 && evMet2.meteorosAtivos >= 1, `fragmento de meteoro no chão (ativos=${evMet2 && evMet2.meteorosAtivos})`);
  ok(!!evMet2 && evMet2.meteorosPrimeiro && Math.abs(evMet2.meteorosPrimeiro.y - 0.8) < 0.01,
    `fragmento pousado na rua (y=${evMet2 && evMet2.meteorosPrimeiro && evMet2.meteorosPrimeiro.y})`);
  ok(!!evMet2 && evMet2.meteorosPosicoes.every(p => Math.abs(p.x) <= 5.5 || Math.abs(p.z) <= 5.5),
    'fragmentos caem nas ruas (na principal ou na transversal)');
  ok(!!evMet2 && evMet2.meteorosPosicoes.every(p => Math.abs(p.x) <= 60 && Math.abs(p.z) <= 40),
    'fragmentos dentro dos limites do bairro');
  // o minimapa mostra os fragmentos caídos como pontinhos laranja
  ok(teste.estadoMinimapa().meteoros === evMet2.meteorosAtivos,
    `minimapa mostra os meteoros (meteoros=${teste.estadoMinimapa().meteoros})`);
  // coleta: voar baixo até o fragmento paga +3 ⭐ exatos, com popup laranja
  const popAntesMet = teste.estadoPopup().lista.length;
  const moedasAntesMet = evMet2.moedas;
  ok(teste.voarAteMeteoro(), 'voarAteMeteoro leva o jogador até o fragmento');
  rodarFrames(2);
  const evMet3 = teste.estadoEventos();
  ok(!!evMet3 && evMet3.meteorosColetados === 1, `1 meteoro coletado (coletados=${evMet3 && evMet3.meteorosColetados})`);
  ok(!!evMet3 && evMet3.meteorosGanhos === 3, `meteoro pagou +3 ⭐ (ganhos=${evMet3 && evMet3.meteorosGanhos})`);
  ok(!!evMet3 && evMet3.moedas === moedasAntesMet + 3, `moedas somam +3 (moedas ${moedasAntesMet} -> ${evMet3 && evMet3.moedas})`);
  ok(teste.estadoPopup().lista.slice(popAntesMet).some(p => p.texto === '+3 ⭐' && p.classe === 'meteoro'),
    `popup "+3 ⭐" do meteoro (${JSON.stringify(teste.estadoPopup().lista.slice(popAntesMet))})`);
  // os sons respeitam "sons desligados": com sons off, cair e coletar não contam
  const quedasAntes = teste.estadoEventos().quedasSom;
  const metsAntes = teste.estadoEventos().meteorosSom;
  teste.definirSons(false);
  teste.forcarMeteoro();
  teste.voarAteMeteoro();
  rodarFrames(2);
  ok(teste.estadoEventos().quedasSom === quedasAntes && teste.estadoEventos().meteorosSom === metsAntes,
    `sons do meteoro calados com sons off (quedas ${quedasAntes}, coletas ${metsAntes})`);
  teste.definirSons(true);
  teste.forcarMeteoro();
  teste.voarAteMeteoro();
  rodarFrames(2);
  ok(teste.estadoEventos().quedasSom === quedasAntes + 1 && teste.estadoEventos().meteorosSom === metsAntes + 1,
    `sons do meteoro tocam com sons ligados (quedas ${quedasAntes + 1}, coletas ${metsAntes + 1})`);
  // o teto é 5 fragmentos no chão: forçar 7 quedas não passa de 5 (o
  // jogador vai para o canto do bairro, para não coletar sem querer)
  teste.moverJogador(60, 10, 40);
  for (let q = 0; q < 7; q++) teste.forcarMeteoro();
  rodarFrames(2);
  ok(teste.estadoEventos().meteorosAtivos === 5,
    `no máximo 5 fragmentos no chão (ativos=${teste.estadoEventos().meteorosAtivos})`);
  // a pausa congela o evento (o cronômetro, as quedas e os rastros não andam parados)
  const restMetPausa = teste.estadoEventos().restante;
  const metAtivosPausa = teste.estadoEventos().meteorosAtivos;
  const sMetPausa = teste.estadoEventos().streaksPrimeiro;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(Math.abs(teste.estadoEventos().restante - restMetPausa) < 0.001,
    `evento congelado na pausa (restante ${restMetPausa} -> ${teste.estadoEventos().restante})`);
  ok(teste.estadoEventos().meteorosAtivos === metAtivosPausa,
    `nenhuma queda na pausa (ativos ${metAtivosPausa} -> ${teste.estadoEventos().meteorosAtivos})`);
  ok(!!sMetPausa && teste.estadoEventos().streaksPrimeiro && teste.estadoEventos().streaksPrimeiro.y === sMetPausa.y,
    `rastros congelados na pausa (y ${sMetPausa && sMetPausa.y})`);
  elementos['btn-pausa-continuar'].onclick();
  // fim natural: com 0,5s restantes, o evento acaba sozinho e o céu limpa
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evMetFim = teste.estadoEventos();
  ok(!!evMetFim && evMetFim.ativo === null, 'meteoros acabam sozinhos no fim do tempo');
  ok(!!evMetFim && evMetFim.meteorosAtivos === 0, 'fragmentos somem no fim do evento');
  ok(!!evMetFim && !evMetFim.streaksVisiveis, 'rastros somem no fim do evento');
  ok(!!evMetFim && evMetFim.hud === 'none', 'chip do evento some no fim');
  // Noite Infinita: o meteoro também soma +3 nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntesMet = teste.estadoInfinito().pontos;
  ok(teste.forcarEvento('meteoros'), 'forcarEvento(meteoros) na Infinita');
  rodarFrames(2);
  teste.voarAteMeteoro();
  rodarFrames(2);
  const iMet = teste.estadoInfinito();
  ok(!!iMet && iMet.pontos === pAntesMet + 3, `meteoro na Infinita soma +3 nos pontos (pontos ${pAntesMet} -> ${iMet && iMet.pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  // resumo do fim de noite conta os meteoros da noite
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.forcarEvento('meteoros'), 'forcarEvento(meteoros) para o resumo');
  rodarFrames(2);
  teste.voarAteMeteoro();
  rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('☄️') && String(elementos['fim-detalhe'].textContent).includes('Meteoros'),
    `resumo conta os meteoros (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  // --- Comedor Alfa: maior, com coroa, mais rápido, e o bônus é por escapar sem roubo ---
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — o Alfa precisa caçar fora da zona, então o jogador sai dela antes
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes do Alfa caçar');
  ok(teste.forcarEvento('alfa'), 'forcarEvento(alfa) traz o Comedor Alfa');
  const evAlfa = teste.estadoEventos();
  ok(!!evAlfa && evAlfa.ativo === 'alfa', 'Alfa ativo');
  ok(!!evAlfa && evAlfa.comedores === 2, `Alfa é 1 Comedor a mais (comedores=${evAlfa && evAlfa.comedores}, esperado 2 na Noite 2)`);
  ok(!!evAlfa && evAlfa.alfa && evAlfa.alfa.escala === 1.35, `Alfa maior (escala=${evAlfa && evAlfa.alfa && evAlfa.alfa.escala})`);
  ok(!!evAlfa && evAlfa.alfa && evAlfa.alfa.coroa >= 3, `Alfa com coroa dourada (cones=${evAlfa && evAlfa.alfa && evAlfa.alfa.coroa})`);
  ok(!!evAlfa && String(evAlfa.hudTexto).includes('Alfa'), `chip do Alfa no HUD ("${evAlfa && evAlfa.hudTexto}")`);
  // o Alfa persegue de verdade: a 15u ele fecha a distância rápido
  teste.moverAlfaPerto(15);
  rodarFrames(2);
  const dAlfa1 = teste.estadoEventos();
  const dist1 = Math.hypot(dAlfa1.alfa.x - dAlfa1.jogador.x, dAlfa1.alfa.y - dAlfa1.jogador.y, dAlfa1.alfa.z - dAlfa1.jogador.z);
  rodarFrames(10);
  const dAlfa2 = teste.estadoEventos();
  const dist2 = Math.hypot(dAlfa2.alfa.x - dAlfa2.jogador.x, dAlfa2.alfa.y - dAlfa2.jogador.y, dAlfa2.alfa.z - dAlfa2.jogador.z);
  ok(!!dAlfa2 && dAlfa2.alfa && dAlfa2.alfa.perseguindo, 'Alfa persegue o jogador a 15u');
  ok(dist2 < dist1 - 2.5, `Alfa fecha a distância (dist ${dist1.toFixed(1)} -> ${dist2.toFixed(1)})`);
  // o Pó do Sono congela o Alfa como qualquer Comedor (o Nv.1 não tem
  // nenhum uso, então o teste sobe para o Nv.2 antes)
  ok(teste.definirPo(2) === 1, 'Pó do Sono Nv.2: 1 uso na noite');
  elementos['btn-po'].click();
  rodarFrames(2);
  const alfaCongelado = teste.estadoEventos().alfa;
  rodarFrames(10);
  const alfaDepoisPo = teste.estadoEventos().alfa;
  ok(!!alfaCongelado && !!alfaDepoisPo && alfaCongelado.x === alfaDepoisPo.x && alfaCongelado.y === alfaDepoisPo.y && alfaCongelado.z === alfaDepoisPo.z,
    'Alfa congelado pelo Pó do Sono (posição não muda)');
  rodarFrames(110); // o Pó dura 3s: espera acabar
  // roubo do Alfa: colado no jogador, ele rouba — e sem bônus de fuga
  teste.moverAlfaPerto(2);
  rodarFrames(5);
  const evRoubo = teste.estadoEventos();
  ok(!!evRoubo && evRoubo.alfa && evRoubo.alfa.roubou, 'Alfa roubou um sonho (roubou=true)');
  teste.encerrarEventoTeste();
  rodarFrames(2);
  const evAlfaFim = teste.estadoEventos();
  ok(!!evAlfaFim && evAlfaFim.alfa === null && evAlfaFim.comedores === 1,
    `Alfa vai embora no fim do evento (comedores=${evAlfaFim && evAlfaFim.comedores}, esperado 1)`);
  ok(!!evAlfaFim && evAlfaFim.alfaBonus === 0, 'roubo do Alfa zera o bônus de fuga');
  // escapar sem roubo: um Alfa novo que vai embora pelo tempo paga +6 ⭐
  ok(teste.forcarEvento('alfa'), 'um Alfa novo aparece');
  const moedasAntesAlfa = teste.estadoEventos().moedas;
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evFuga = teste.estadoEventos();
  ok(!!evFuga && evFuga.ativo === null, 'Alfa foi embora pelo tempo');
  ok(!!evFuga && evFuga.alfaBonus === 6, `fuga do Alfa paga +6 ⭐ (bonus=${evFuga && evFuga.alfaBonus})`);
  ok(!!evFuga && evFuga.moedas >= moedasAntesAlfa + 6, `moedas com o bônus (moedas ${moedasAntesAlfa} -> ${evFuga && evFuga.moedas})`);
  ok(String(evFuga.msg).includes('escapou') && String(evFuga.msg).includes('+6'),
    `mensagem de fuga do Alfa ("${evFuga && evFuga.msg}")`);
  // --- 👹 Investida do Alfa: mira, investe em linha reta e recupera ---
  // config da investida (mirar 0,8s · 26 u/s · faixa 10–30u · recuperar
  // 1,2s · recarga 7s)
  ok(!!EVENTOS && !!EVENTOS.alfa.investida && EVENTOS.alfa.investida.mirar === 0.8 && EVENTOS.alfa.investida.vel === 26
    && EVENTOS.alfa.investida.distMin === 10 && EVENTOS.alfa.investida.distMax === 30
    && EVENTOS.alfa.investida.recuperar === 1.2 && EVENTOS.alfa.investida.recarga === 7
    && EVENTOS.alfa.investida.antecipacao === 0.35 && EVENTOS.alfa.investida.duracaoMax === 2.5,
    `EVENTOS.alfa.investida: mirar=${EVENTOS && EVENTOS.alfa.investida.mirar}s, vel=${EVENTOS && EVENTOS.alfa.investida.vel} u/s, faixa ${EVENTOS && EVENTOS.alfa.investida.distMin}-${EVENTOS && EVENTOS.alfa.investida.distMax}u, recuperar=${EVENTOS && EVENTOS.alfa.investida.recuperar}s, recarga=${EVENTOS && EVENTOS.alfa.investida.recarga}s`);
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a mira natural desta subseção precisa começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da mira natural');
  ok(teste.forcarEvento('alfa'), 'Alfa novo para a investida');
  // limpar as nuvens antes da mira natural: o jogador voa para frente
  // com KeyW durante a mira e, se uma nuvem sorteada estiver no caminho,
  // ele entra nela e a névoa cancela a mira por desenho (o Alfa perde a
  // mira sem ver o jogador) — o jogo está certo, o teste é que voa às
  // cegas. O cenário do roubo já limpa as correntes pelo mesmo motivo.
  // A limpeza vem ANTES da contagem de meshes: esconderNevoas remove
  // os grupos da cena (3 nuvens × 6 esferas = 18 malhas a menos) e a
  // comparação do brilho precisa da base já sem elas.
  teste.limparNuvens();
  const meshesAntesInv = teste.estadoMeshes();
  // começo natural: recarga pronta + Alfa a 15u (na faixa) → mira. O
  // Alfa fica ATRÁS do jogador (moverAlfaPerto(-15)): ele investe de
  // trás enquanto o jogador voa para frente — a esquiva é voar, não
  // ficar parado (parado, a investida sempre acerta).
  const mirarSomAntes = teste.estadoEventos().alfaMirarSom;
  const msgInvAntes = diarioMsg.length;
  teste.moverAlfaPerto(-15);
  teste.definirInvestidaEspera(7);
  rodarFrames(2);
  const evMirar = teste.estadoEventos();
  ok(!!evMirar.alfa && evMirar.alfa.investida === 'mirar', `Alfa mira (investida=${evMirar.alfa && evMirar.alfa.investida})`);
  ok(diarioMsg.slice(msgInvAntes).some(e => e.texto.includes('vai investir')), 'aviso da primeira investida ("vai investir")');
  ok(!!evMirar.alfa && evMirar.alfa.investidaBrilho === true, 'brilho roxo da mira visível');
  ok(!!evMirar.alfa && evMirar.alfa.investidaOlho === 1.6, `olhos mais inflamados na mira (escala=${evMirar.alfa && evMirar.alfa.investidaOlho})`);
  ok(!!evMirar && evMirar.alfaMirarSom === mirarSomAntes + 1, `rugido grave da mira tocou (sons=${evMirar && evMirar.alfaMirarSom})`);
  // na mira o Alfa paira: quase não sai do lugar em 10 frames — e o
  // corpo recua (o lerp da inclinação atrasa 1 frame do sinal, então a
  // leitura é depois do hover, não no 1º frame da mira)
  const posMirar1 = { x: evMirar.alfa.x, y: evMirar.alfa.y, z: evMirar.alfa.z };
  rodarFrames(10);
  const evMirar2 = teste.estadoEventos();
  const dMirar = Math.hypot(evMirar2.alfa.x - posMirar1.x, evMirar2.alfa.y - posMirar1.y, evMirar2.alfa.z - posMirar1.z);
  ok(dMirar < 1, `Alfa paira na mira (moveu ${dMirar.toFixed(2)}u em 10 frames)`);
  ok(!!evMirar2.alfa && evMirar2.alfa.investidaRotZ > 0.1, `corpo recua na mira (rotZ=${evMirar2.alfa && evMirar2.alfa.investidaRotZ.toFixed(2)})`);
  // o brilho é sprite: não soma nenhuma malha
  const meshesMirar = teste.estadoMeshes();
  ok(!!meshesAntesInv && !!meshesMirar && meshesMirar.total === meshesAntesInv.total, `brilho não soma malha (total ${meshesAntesInv.total} -> ${meshesMirar.total})`);
  // a investida: o ponto trava à frente do jogador (posição + vel ×
  // antecipação) e não muda no meio do voo — a direção travou na mira
  teste.segurarTecla('KeyW'); // o jogador voa para frente durante a mira
  rodarFrames(20); // mira 0,8s ≈ 25 frames (2 + 10 já rodados)
  const evInv = teste.estadoEventos();
  ok(!!evInv.alfa && evInv.alfa.investida === 'investir', `Alfa investe (investida=${evInv.alfa && evInv.alfa.investida})`);
  const alvoInv = evInv.alfa.investidaAlvo;
  const dAlvoJog = Math.hypot(alvoInv.x - evInv.jogador.x, alvoInv.y - evInv.jogador.y, alvoInv.z - evInv.jogador.z);
  ok(dAlvoJog < 6, `ponto travado à frente do jogador (dist ${dAlvoJog.toFixed(2)}u)`);
  const dAlvo1 = Math.hypot(evInv.alfa.x - alvoInv.x, evInv.alfa.y - alvoInv.y, evInv.alfa.z - alvoInv.z);
  rodarFrames(5);
  const evInv2 = teste.estadoEventos();
  ok(!!evInv2.alfa && evInv2.alfa.investidaAlvo.x === alvoInv.x && evInv2.alfa.investidaAlvo.y === alvoInv.y && evInv2.alfa.investidaAlvo.z === alvoInv.z,
    'a mira não muda no meio da investida (direção travada)');
  const dAlvo2 = Math.hypot(evInv2.alfa.x - alvoInv.x, evInv2.alfa.y - alvoInv.y, evInv2.alfa.z - alvoInv.z);
  ok(dAlvo2 < dAlvo1 - 3, `investida fecha a distância rápido (dist ao alvo ${dAlvo1.toFixed(1)} -> ${dAlvo2.toFixed(1)})`);
  // fim da investida sem roubo: o jogador voou para longe do ponto
  // travado e o desvio conta na noite e nas estatísticas. A duração da
  // investida varia com o quanto o jogador voou na mira (o ponto fica
  // até 28u do Alfa), então a espera é pela fase, não por frames.
  const invNoiteAntes = teste.estadoEventos().investidasNoite;
  const invEstAntes = teste.estadoEventos().investidasEstatisticas;
  let faseRec = '';
  for (let f = 0; f < 60; f++) { rodarFrames(1); faseRec = teste.estadoEventos().alfa.investida; if (faseRec === 'recuperar') break; }
  const evRec = teste.estadoEventos();
  ok(faseRec === 'recuperar', `Alfa recupera o fôlego (investida=${faseRec})`);
  ok(!!evRec && evRec.investidasNoite === invNoiteAntes + 1, `desvio conta na noite (investidas ${invNoiteAntes} -> ${evRec.investidasNoite})`);
  ok(!!evRec && evRec.investidasEstatisticas === invEstAntes + 1, `desvio conta nas estatísticas (${invEstAntes} -> ${evRec.investidasEstatisticas})`);
  teste.soltarTecla('KeyW');
  // recuperação: volta a 'nenhuma' com a recarga zerada, sem investir de novo na hora
  let faseFimInv = '';
  for (let f = 0; f < 60; f++) { rodarFrames(1); faseFimInv = teste.estadoEventos().alfa.investida; if (faseFimInv === 'nenhuma') break; }
  const evFimInv = teste.estadoEventos();
  ok(faseFimInv === 'nenhuma', `investida termina (investida=${faseFimInv})`);
  ok(!!evFimInv.alfa && evFimInv.alfa.investidaEspera < 1, `recarga recomeça do zero (espera=${evFimInv.alfa && evFimInv.alfa.investidaEspera.toFixed(2)}s — sem o reset seria 7s ou mais)`);
  rodarFrames(10);
  ok(teste.estadoEventos().alfa.investida === 'nenhuma', 'sem investida imediata (recarga de 7s)');
  // roubo no meio da investida: acaba sem contar desvio (o jogador não
  // desviou — foi pego). O Alfa é colado no jogador durante a investida.
  // Limpar as correntes antes: sem elas, o jogador fica parado no ponto
  // travado (uma corrente o levantaria e a investida viraria desvio).
  // 🛡️ Zona Segura (2026-12-08): o voo com KeyW da mira/investida
  // levou o jogador para dentro da zona — protegido, o roubo não
  // acontece (sem visão, sem roubo) e a investida viraria desvio. O
  // jogador volta para fora da zona antes de forçar a mira do roubo.
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes do roubo na investida');
  // o roubo também precisa da invulnerabilidade zerada: o Comedor
  // normal pode ter roubado durante o voo com KeyW (2,5s de
  // invulnerabilidade) e, com ela ativa, o Alfa não rouba nos 5
  // frames do teste — a investida acaba em desvio em vez de roubo.
  // Afastar os dois e esperar 100 frames (≈3,2s) zera o relógio; a
  // mira é forçada depois, então a espera não gasta a investida.
  ok(teste.moverComedorPara(0, 60, 10, -40), 'Comedor normal vai embora antes do roubo na investida');
  ok(teste.moverAlfaPerto(60), 'Alfa vai embora antes do roubo na investida');
  rodarFrames(100); // espera a invulnerabilidade (2,5s) acabar
  teste.limparCorrentes();
  ok(teste.forcarInvestida(), 'força a mira para o roubo');
  let faseRouboInv = '';
  for (let f = 0; f < 40; f++) { rodarFrames(1); faseRouboInv = teste.estadoEventos().alfa.investida; if (faseRouboInv === 'investir') break; }
  const evRouboInv = teste.estadoEventos();
  ok(faseRouboInv === 'investir', 'Alfa investindo antes do roubo');
  const invNoiteRoubo = teste.estadoEventos().investidasNoite;
  teste.moverAlfaPerto(2);
  rodarFrames(5);
  const evRoubo2 = teste.estadoEventos();
  ok(!!evRoubo2.alfa && evRoubo2.alfa.roubou, 'Alfa roubou na investida');
  ok(!!evRoubo2.alfa && evRoubo2.alfa.investida === 'recuperar', `roubo encerra a investida (investida=${evRoubo2.alfa && evRoubo2.alfa.investida})`);
  ok(!!evRoubo2 && evRoubo2.investidasNoite === invNoiteRoubo, `roubo não conta desvio (investidas=${evRoubo2.investidasNoite})`);
  // névoa no meio da mira: a investida é cancelada (o Alfa perde a mira)
  ok(teste.forcarInvestida(), 'força a mira para a névoa');
  rodarFrames(2);
  ok(teste.estadoEventos().alfa.investida === 'mirar', 'Alfa mirando antes da névoa');
  ok(teste.forcarNuvem(), 'nuvem forçada no jogador');
  rodarFrames(3);
  ok(teste.estadoEventos().alfa.investida === 'nenhuma', `névoa cancela a investida (investida=${teste.estadoEventos().alfa.investida})`);
  // Pó do Sono no meio da mira: o relógio congela junto com o Alfa
  teste.limparNuvens();
  ok(teste.forcarInvestida(), 'força a mira para o Pó');
  rodarFrames(2);
  ok(teste.definirPo(2) === 1, 'Pó do Sono Nv.2 para o congelamento');
  const tempoAntesPo = teste.estadoEventos().alfa.investidaTempo;
  elementos['btn-po'].click();
  rodarFrames(2);
  const evPo = teste.estadoEventos();
  ok(!!evPo.alfa && evPo.alfa.investida === 'mirar' && evPo.alfa.investidaTempo === tempoAntesPo,
    `Pó congela a mira (tempo ${tempoAntesPo.toFixed(2)}s -> ${evPo.alfa && evPo.alfa.investidaTempo.toFixed(2)}s)`);
  rodarFrames(100); // o Pó dura 3s (≈94 frames); o resto descongela
  const evPo2 = teste.estadoEventos();
  ok(!!evPo2.alfa && evPo2.alfa.investidaTempo > tempoAntesPo, `a mira recomeça depois do Pó (tempo ${evPo2.alfa && evPo2.alfa.investidaTempo.toFixed(2)}s)`);
  // 👹 personalidades: o Alfa é Caçador — caça direto mesmo com outro
  // Comedor perseguindo, então a investida dele vale com a recarga
  // pronta (antes, ele interceptava quando não era o 1º a perseguir
  // e não investia nessa hora; o papel agora é da personalidade)
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — o Alfa precisa caçar fora da zona para investir com o outro
  // Comedor perseguindo
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da pinça com o Alfa');
  ok(teste.forcarEvento('alfa'), 'Alfa novo para a pinça');
  const jogPinca = teste.estadoEventos().jogador;
  ok(teste.moverAlfaPerto(15), 'Alfa a 15u para a pinça');
  ok(teste.moverComedorPara(0, jogPinca.x - 15, jogPinca.y, jogPinca.z), 'Comedor normal a 15u do outro lado');
  teste.definirInvestidaEspera(99);
  const avisosAntes = diarioMsg.filter(e => e.texto.includes('vai investir')).length;
  rodarFrames(5);
  const evPinca = teste.estadoEventos();
  ok(!!evPinca.alfa && evPinca.alfa.perseguindo && !evPinca.alfa.interceptando,
    `o Alfa caça direto com outro perseguindo (perseguindo=${evPinca.alfa && evPinca.alfa.perseguindo}, interceptando=${evPinca.alfa && evPinca.alfa.interceptando})`);
  ok(!!evPinca.alfa && evPinca.alfa.investida === 'mirar', `o Alfa Caçador investe com a recarga pronta (investida=${evPinca.alfa && evPinca.alfa.investida})`);
  ok(diarioMsg.filter(e => e.texto.includes('vai investir')).length === avisosAntes + 1,
    `aviso da investida uma só vez por evento (ocorrências=${diarioMsg.filter(e => e.texto.includes('vai investir')).length})`);
  // o normal vai embora: a investida do Alfa continua (o papel dele
  // não dependia do outro Comedor)
  ok(teste.moverComedorPara(0, 60, 10, -40), 'Comedor normal vai embora');
  rodarFrames(5);
  const evDireto = teste.estadoEventos();
  ok(!!evDireto.alfa && (evDireto.alfa.investida === 'mirar' || evDireto.alfa.investida === 'investir'),
    `a investida continua sem o outro Comedor (investida=${evDireto.alfa && evDireto.alfa.investida})`);
  // sons desligados: a investida acontece, mas sem rugido nem assobio
  const somInvAntes = teste.estadoEventos().alfaInvestidaSom;
  ok(teste.definirSons(false) === false, 'sons desligados');
  rodarFrames(30); // mira (25) + começo da investida
  const evSilencio = teste.estadoEventos();
  ok(!!evSilencio.alfa && (evSilencio.alfa.investida === 'investir' || evSilencio.alfa.investida === 'recuperar'),
    `investida sem som acontece (investida=${evSilencio.alfa && evSilencio.alfa.investida})`);
  ok(!!evSilencio && evSilencio.alfaInvestidaSom === somInvAntes, `assobio mudo com sons desligados (sons=${evSilencio && evSilencio.alfaInvestidaSom})`);
  ok(teste.definirSons(true) === true, 'sons ligados de novo');
  // --- Nevoeiro Espesso: a névoa fecha, a seta brilha mais e a entrega vale +3 ⭐ ---
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  ok(teste.forcarEvento('nevoeiro'), 'forcarEvento(nevoeiro) fecha o Nevoeiro Espesso');
  const evNev = teste.estadoEventos();
  ok(!!evNev && evNev.ativo === 'nevoeiro', 'nevoeiro ativo');
  ok(!!evNev && evNev.nevoaPerto === 10 && evNev.nevoaLonge === 45,
    `névoa fechada (perto=${evNev && evNev.nevoaPerto}, longe=${evNev && evNev.nevoaLonge}, esperado 10/45)`);
  ok(!!evNev && evNev.setaCor === '#fff3a0', `seta-guia mais brilhante no nevoeiro (cor=${evNev && evNev.setaCor})`);
  // a seta pulsa: a escala varia ao longo de 40 frames
  const escalasSeta = [];
  for (let s = 0; s < 5; s++) { escalasSeta.push(teste.estadoEventos().setaEscala); rodarFrames(8); }
  ok(Math.max(...escalasSeta) - Math.min(...escalasSeta) > 0.05,
    `seta pulsa no nevoeiro (escalas ${escalasSeta.map(v => v && v.toFixed(2)).join(', ')})`);
  // entrega no nevoeiro: 15 ⭐ da primeira metade da noite + 3 ⭐ de bônus = 18
  teste.forcarPedido('voar');
  const gNev = teste.entregarTipo('voar');
  ok(!!gNev && gNev.ganho === 18, `entrega no nevoeiro paga 18 ⭐ (ganho=${gNev && gNev.ganho}, esperado 15 + 3)`);
  const evNev2 = teste.estadoEventos();
  ok(!!evNev2 && evNev2.nevoeiroEntregas === 1 && evNev2.nevoeiroBonus === 3,
    `nevoeiro conta a entrega e o bônus (entregas=${evNev2 && evNev2.nevoeiroEntregas}, bonus=${evNev2 && evNev2.nevoeiroBonus})`);
  ok(String(elementos['msg'].textContent).includes('nevoeiro'),
    `mensagem da entrega cita o nevoeiro ("${elementos['msg'].textContent}")`);
  // fim do nevoeiro: a névoa abre de novo e a seta volta ao normal
  teste.encerrarEventoTeste();
  rodarFrames(2);
  const evNevFim = teste.estadoEventos();
  ok(!!evNevFim && evNevFim.ativo === null, 'nevoeiro acaba');
  ok(!!evNevFim && evNevFim.nevoaPerto === 40 && evNevFim.nevoaLonge === 115,
    `névoa volta ao normal com chuva (perto=${evNevFim && evNevFim.nevoaPerto}, longe=${evNevFim && evNevFim.nevoaLonge}, esperado 40/115)`);
  ok(!!evNevFim && evNevFim.setaCor === '#ffe27a' && evNevFim.setaEscala === 1,
    `seta volta ao normal (cor=${evNevFim && evNevFim.setaCor}, escala=${evNevFim && evNevFim.setaEscala})`);
  // fim de noite de verdade: o resumo cita o evento da noite
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.forcarEvento('nevoeiro');
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🌫️') && String(elementos['fim-detalhe'].textContent).includes('Nevoeiro: 5 entregas (+15 ⭐)'),
    `resumo do fim de noite cita o nevoeiro ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoEventos().ativo === null, 'evento termina junto com a noite');
  // Noite Infinita: onda 1 sem evento, onda 2 com evento — e o bônus do
  // Alfa soma nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoEventos().sorteado === null, 'onda 1 da Infinita sem evento');
  teste.irParaOndaInfinita(2);
  rodarFrames(3);
  ok(EVENTOS.tipos.includes(teste.estadoEventos().sorteado),
    `onda 2 sorteia um evento (sorteado=${teste.estadoEventos().sorteado})`);
  ok(teste.forcarEvento('alfa'), 'Alfa na onda 2 da Infinita');
  const pontosAntes = teste.estadoInfinito().pontos;
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evInf = teste.estadoEventos();
  ok(!!evInf && evInf.alfaBonus === 6, 'fuga do Alfa na Infinita paga o bônus');
  ok(teste.estadoInfinito().pontos >= pontosAntes + 6,
    `bônus do Alfa soma nos pontos da corrida (pontos ${pontosAntes} -> ${teste.estadoInfinito().pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  ok(String(elementos['fim-detalhe'].textContent).includes('👹'),
    `resumo da corrida cita o Alfa ("${elementos['fim-detalhe'].textContent}")`);
  // estatísticas: a tela do menu mostra os eventos vividos
  const totalEv = teste.estadoEventos().eventosEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-eventos'].textContent) === String(totalEv),
    `estat-eventos: ${elementos['estat-eventos'].textContent} (esperado ${totalEv})`);
  elementos['btn-estatisticas-voltar'].click();
  // HTML e CSS batem com o JS novo
  const htmlEv = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlEv.includes('id="hud-evento"'), 'index.html tem o chip do evento no HUD');
  ok(htmlEv.includes('id="estat-eventos"'), 'index.html tem a linha de eventos nas estatísticas');
  ok(htmlEv.includes('Eventos Noturnos') || htmlEv.includes('evento no meio'), 'index.html explica os eventos no menu');
  const cssEv = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssEv.includes('#hud-evento'), 'CSS tem a cor do chip do evento (#hud-evento)');
  ok(cssEv.includes('.popup-pontos.chuva'), 'CSS tem o popup da chuva (.popup-pontos.chuva)');
  // --- 🌕 Lua Vermelha: a lua sangra — os Comedores voam mais rápido e cada entrega vale +50% ---
  // Pesquisa: Terraria (a lua de sangue traz inimigos mais agressivos e
  // exclusivos, e é a hora de farmar o que só ela dá), Hyrule Warriors:
  // Age of Calamity (a Blood Moon deixa a fase mais difícil e paga
  // armas melhores) e Moonscars ("enemies get harder... the game
  // compensates by giving you more — a cool risk/reward system that
  // incentivizes staying in the more difficult mode"). É o 5º evento e
  // o primeiro com custo: o risco é o preço da recompensa, e o jogador
  // escolhe — entregar valendo mais ou se esconder até os 30s passarem.
  // config do 5º evento (30s · Comedores ×1,3 · entregas ×1,5)
  ok(!!EVENTOS && EVENTOS.tipos.length === 6 && EVENTOS.tipos.includes('luaVermelha')
    && EVENTOS.luaVermelha.duracao === 30 && EVENTOS.luaVermelha.velComedor === 1.3 && EVENTOS.luaVermelha.multGanho === 1.5,
    `EVENTOS.luaVermelha: tipos=${EVENTOS.tipos.join(',')}, duracao=${EVENTOS.luaVermelha.duracao}s, vel=${EVENTOS.luaVermelha.velComedor}x, ganho=${EVENTOS.luaVermelha.multGanho}x`);
  // os Comedores voam mais rápido de verdade: a mesma cena, sem e com
  // o evento — a distância fechada em 20 frames tem que ser ~1,3x maior
  // (a medida relativa cancela o dt do relógio falso do teste, e o
  // Comedor é recolocado a 15u entre as medidas para não haver roubo)
  const distComedorLV = () => {
    const ia = teste.estadoIA();
    const c = ia.comedores[0], j = ia.jogador;
    return Math.hypot(c.x - j.x, c.y - j.y, c.z - j.z);
  };
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
  teste.moverJogador(0, 8, 0);
  teste.moverComedorPara(0, 15, 8, 0);
  rodarFrames(2);
  ok(teste.estadoIA().comedores[0].perseguindo, 'Comedor perseguindo a 15u (sem lua vermelha)');
  const dSemLV0 = distComedorLV();
  rodarFrames(20);
  const dSemLV1 = distComedorLV();
  const fechadoSemLV = dSemLV0 - dSemLV1;
  ok(fechadoSemLV > 3, `Comedor fecha a distância sem o evento (${dSemLV0.toFixed(1)} -> ${dSemLV1.toFixed(1)}u em 20 frames)`);
  // a noite fica vermelha: céu, lua, halo e luz da lua
  const meshesAntesLV = teste.estadoMeshes();
  const gongoAntesLV = teste.estadoEventos().luaVermelhaSom;
  ok(teste.forcarEvento('luaVermelha'), 'forcarEvento(luaVermelha) começa a Lua Vermelha');
  const evLV = teste.estadoEventos();
  ok(!!evLV && evLV.ativo === 'luaVermelha' && evLV.restante > 20 && evLV.restante <= 30,
    `lua vermelha ativa com ~30s (restante=${evLV && evLV.restante})`);
  ok(!!evLV && String(evLV.hudTexto).includes('Lua Vermelha'), `chip da lua vermelha no HUD ("${evLV && evLV.hudTexto}")`);
  ok(!!evLV && String(evLV.msg).includes('Lua Vermelha') && String(evLV.msg).includes('mais rápido') && String(evLV.msg).includes('+50%'),
    `anúncio diz o risco e a recompensa ("${evLV && evLV.msg}")`);
  // o céu só é copiado para os uniforms no loop (atualizarCeu roda a
  // cada frame) — 2 frames depois de forçar, o vermelho já está lá
  rodarFrames(2);
  const ceuLV = teste.estadoCeu();
  ok(!!ceuLV && ceuLV.ceuHorizonte === '#7a2a30' && ceuLV.ceuMeio === '#3a1626' && ceuLV.ceuTopo === '#140a24',
    `céu vermelho (topo=${ceuLV && ceuLV.ceuTopo}, meio=${ceuLV && ceuLV.ceuMeio}, horizonte=${ceuLV && ceuLV.ceuHorizonte})`);
  ok(!!ceuLV && ceuLV.nevoaCor === '#7a2a30', `névoa segue o horizonte vermelho (nevoa=${ceuLV && ceuLV.nevoaCor})`);
  ok(!!evLV && evLV.luaCor === '#ff6a4a', `lua vermelha (cor=${evLV && evLV.luaCor})`);
  ok(!!evLV && evLV.luaHaloCor === '#ff5a3c', `halo vermelho (cor=${evLV && evLV.luaHaloCor})`);
  ok(!!evLV && evLV.luzLuaCor === '#ff9a80', `luz da lua vermelha (cor=${evLV && evLV.luzLuaCor})`);
  ok(!!evLV && evLV.luaVermelhaSom === gongoAntesLV + 1, `gongo da lua vermelha tocou (sons=${evLV && evLV.luaVermelhaSom})`);
  // 0 meshes novas: a lua vermelha é só cor (céu, lua, halo e luz já existiam)
  const meshesLV = teste.estadoMeshes();
  ok(meshesLV.total === meshesAntesLV.total && meshesLV.visiveis === meshesAntesLV.visiveis,
    `0 malhas novas na lua vermelha (total ${meshesAntesLV.total} -> ${meshesLV.total})`);
  // com o evento, o mesmo Comedor fecha ~1,3x mais distância em 20 frames
  teste.moverComedorPara(0, 15, 8, 0);
  rodarFrames(2);
  ok(teste.estadoIA().comedores[0].perseguindo, 'Comedor perseguindo a 15u (na lua vermelha)');
  const dComLV0 = distComedorLV();
  rodarFrames(20);
  const dComLV1 = distComedorLV();
  const fechadoComLV = dComLV0 - dComLV1;
  const razaoLV = fechadoComLV / fechadoSemLV;
  ok(razaoLV > 1.15 && razaoLV < 1.45,
    `Comedor 1,3x mais rápido na lua vermelha (fechou ${fechadoSemLV.toFixed(1)}u sem e ${fechadoComLV.toFixed(1)}u com o evento, razão ${razaoLV.toFixed(2)})`);
  ok(!!evLV && evLV.velComedorMult === 1.3, `multiplicador da velocidade é 1,3 (mult=${evLV && evLV.velComedorMult})`);
  // entrega na lua vermelha: 15 ⭐ da primeira metade + 50% = 23 ⭐
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const popAntesLV = teste.estadoPopup().lista.length;
  teste.forcarPedido('voar');
  const gLV = teste.entregarTipo('voar');
  ok(!!gLV && gLV.ganho === 23, `entrega na lua vermelha paga 23 ⭐ (ganho=${gLV && gLV.ganho}, esperado 15 + 8)`);
  const evLV2 = teste.estadoEventos();
  ok(!!evLV2 && evLV2.luaVermelhaEntregas === 1 && evLV2.luaVermelhaBonus === 8,
    `lua vermelha conta a entrega e o bônus (entregas=${evLV2 && evLV2.luaVermelhaEntregas}, bonus=${evLV2 && evLV2.luaVermelhaBonus})`);
  ok(teste.estadoPopup().lista.slice(popAntesLV).some(p => p.texto === '+23 ⭐'),
    `popup "+23 ⭐" da entrega na lua vermelha (${JSON.stringify(teste.estadoPopup().lista.slice(popAntesLV))})`);
  // o gongo respeita "sons desligados": com sons off, forçar não conta
  const gongoOffLV = teste.estadoEventos().luaVermelhaSom;
  teste.encerrarEventoTeste();
  teste.definirSons(false);
  teste.forcarEvento('luaVermelha');
  rodarFrames(2);
  ok(teste.estadoEventos().luaVermelhaSom === gongoOffLV,
    `gongo calado com sons off (sons ${gongoOffLV} -> ${teste.estadoEventos().luaVermelhaSom})`);
  teste.definirSons(true);
  teste.forcarEvento('luaVermelha');
  rodarFrames(2);
  ok(teste.estadoEventos().luaVermelhaSom === gongoOffLV + 1,
    `gongo toca com sons ligados (sons ${gongoOffLV} -> ${teste.estadoEventos().luaVermelhaSom})`);
  // a pausa congela o evento (o cronômetro não anda parado)
  const restLVPausa = teste.estadoEventos().restante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(Math.abs(teste.estadoEventos().restante - restLVPausa) < 0.001,
    `evento congelado na pausa (restante ${restLVPausa} -> ${teste.estadoEventos().restante})`);
  elementos['btn-pausa-continuar'].onclick();
  // fim natural: com 0,5s restantes, o evento acaba sozinho e a noite volta ao normal
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evLVFim = teste.estadoEventos();
  ok(!!evLVFim && evLVFim.ativo === null, 'lua vermelha acaba sozinha no fim do tempo');
  const ceuLVFim = teste.estadoCeu();
  ok(!!ceuLVFim && ceuLVFim.ceuHorizonte === '#3a2a4a' && ceuLVFim.ceuMeio === '#14264a' && ceuLVFim.ceuTopo === '#0b1030',
    `céu volta ao normal (horizonte=${ceuLVFim && ceuLVFim.ceuHorizonte})`);
  ok(!!evLVFim && evLVFim.luaCor === '#ffffff' && evLVFim.luaHaloCor === '#f7e8a0' && evLVFim.luzLuaCor === '#bdd7ff',
    `lua, halo e luz voltam ao normal (lua=${evLVFim && evLVFim.luaCor}, halo=${evLVFim && evLVFim.luaHaloCor}, luz=${evLVFim && evLVFim.luzLuaCor})`);
  ok(!!evLVFim && evLVFim.hud === 'none', 'chip do evento some no fim');
  // Noite Infinita: a entrega na lua vermelha soma +50% nos pontos da corrida
  teste.iniciarInfinito();
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const pAntesLV = teste.estadoInfinito().pontos;
  ok(teste.forcarEvento('luaVermelha'), 'forcarEvento(luaVermelha) na Infinita');
  rodarFrames(2);
  teste.forcarPedido('voar');
  const gLVInf = teste.entregarTipo('voar');
  ok(!!gLVInf && gLVInf.ganho === 23, `entrega na lua vermelha na Infinita paga 23 ⭐ (ganho=${gLVInf && gLVInf.ganho})`);
  ok(teste.estadoInfinito().pontos === pAntesLV + 23,
    `lua vermelha na Infinita soma +23 nos pontos (pontos ${pAntesLV} -> ${teste.estadoInfinito().pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  // resumo do fim de noite conta as entregas da lua vermelha — o bônus
  // é 50% do ganho, e o ganho agora inclui o combo (8+9+10+11+11 = 49;
  // antes, sem o combo, eram 5×8 = 40)
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  ok(teste.forcarEvento('luaVermelha'), 'forcarEvento(luaVermelha) para o resumo');
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🌕') && String(elementos['fim-detalhe'].textContent).includes('Lua Vermelha: 5 entregas (+49 ⭐)'),
    `resumo do fim de noite cita a lua vermelha ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoEventos().ativo === null, 'evento termina junto com a noite');

  // --- 🌑 Noite sem Lua: a lua some por 30s — o céu escurece, as
  // estrelas brilham mais forte e os segredos do bairro valem o dobro.
  // É o 6º evento e a noite do explorador: nenhum dos outros 5 paga
  // por explorar (a chuva paga no alto, os meteoros no chão, o
  // nevoeiro e a lua vermelha por entregar, o alfa por escapar).
  // config do 6º evento (30s · segredo +5 ⭐ · brilho ×2 · farejo ×1,5
  // · luz da lua ×0,35 · estrelas ×1,5)
  ok(!!EVENTOS && EVENTOS.tipos.length === 6 && EVENTOS.tipos.includes('semLua')
    && EVENTOS.semLua.duracao === 30 && EVENTOS.semLua.bonusSegredo === 5
    && EVENTOS.semLua.brilhoPertoMult === 2 && EVENTOS.semLua.farejoMult === 1.5
    && EVENTOS.semLua.luzLuaMult === 0.35 && EVENTOS.semLua.estrelaMult === 1.5,
    `EVENTOS.semLua: tipos=${EVENTOS.tipos.join(',')}, duracao=${EVENTOS.semLua.duracao}s, bonusSegredo=${EVENTOS.semLua.bonusSegredo} ⭐, brilho x${EVENTOS.semLua.brilhoPertoMult}, farejo x${EVENTOS.semLua.farejoMult}, luzLua x${EVENTOS.semLua.luzLuaMult}, estrelas x${EVENTOS.semLua.estrelaMult}`);
  // a noite escurece de verdade: céu, lua escondida e luz da lua fraca
  // O Comedor da noite fica estacionado longe e congelado pelo Pó, para
  // a patrulha não atravessar o jogador no meio das leituras do farejo
  // (o alerta de perigo passa por cima do farejo — mesmo padrão dos
  // reflexos na chuva).
  teste.novaNoite(2);
  teste.moverComedorPara(0, 60, 10, -40);
  teste.definirAlvoPatrulha(60, 10, -40);
  teste.definirPo(9);
  elementos['btn-po'].click();
  rodarFrames(3);
  const luzAntesSL = teste.estadoEventos().luzLuaInt;
  const somAntesSL = teste.estadoEventos().semLuaSom;
  const meshesAntesSL = teste.estadoMeshes();
  ok(teste.forcarEvento('semLua'), 'forcarEvento(semLua) começa a Noite sem Lua');
  const evSL = teste.estadoEventos();
  ok(!!evSL && evSL.ativo === 'semLua' && evSL.restante > 20 && evSL.restante <= 30,
    `noite sem lua ativa com ~30s (restante=${evSL && evSL.restante})`);
  ok(!!evSL && String(evSL.hudTexto).includes('Sem Lua'), `chip da noite sem lua no HUD ("${evSL && evSL.hudTexto}")`);
  ok(!!evSL && String(evSL.msg).includes('Noite sem Lua') && String(evSL.msg).includes('dobro'),
    `anúncio diz o escuro e a recompensa ("${evSL && evSL.msg}")`);
  // o céu só é copiado para os uniforms no loop (atualizarCeu roda a
  // cada frame) — 2 frames depois de forçar, o escuro já está lá
  rodarFrames(2);
  const ceuSL = teste.estadoCeu();
  ok(!!ceuSL && ceuSL.ceuHorizonte === '#2c2340' && ceuSL.ceuMeio === '#101a38' && ceuSL.ceuTopo === '#080b22',
    `céu escurecido (topo=${ceuSL && ceuSL.ceuTopo}, meio=${ceuSL && ceuSL.ceuMeio}, horizonte=${ceuSL && ceuSL.ceuHorizonte})`);
  ok(!!ceuSL && ceuSL.ceuBaseHorizonte === '#2c2340' && ceuSL.ceuBaseMeio === '#101a38' && ceuSL.ceuBaseTopo === '#080b22',
    `modo semLua nas cores base (topo=${ceuSL && ceuSL.ceuBaseTopo}, meio=${ceuSL && ceuSL.ceuBaseMeio}, horizonte=${ceuSL && ceuSL.ceuBaseHorizonte})`);
  ok(!!ceuSL && ceuSL.nevoaCor === '#2c2340', `névoa segue o horizonte escuro (nevoa=${ceuSL && ceuSL.nevoaCor})`);
  ok(!!evSL && evSL.luaVisivel === false, `lua escondida (visivel=${evSL && evSL.luaVisivel})`);
  ok(!!evSL && Math.abs(evSL.luzLuaInt - luzAntesSL * 0.35) < 0.01,
    `luz da lua a 35% (luz ${luzAntesSL} -> ${evSL && evSL.luzLuaInt})`);
  ok(!!evSL && evSL.semLuaSom === somAntesSL + 1, `som da noite sem lua tocou (sons=${evSL && evSL.semLuaSom})`);
  // 0 meshes novas: a noite sem lua é só céu, lua escondida e luz — o
  // censo total não muda e os visíveis caem exatamente 1: a mesh da lua
  // (o halo é sprite e o censo só conta meshes) some do quadro junto
  // com ela. O segredo extra (se nascer) é 1 mesh a mais só quando não
  // há nenhum — aqui os 3 ainda estão no céu, então nada nasce. O censo
  // fica aqui, 2 frames depois de forçar: atravessar os 300 frames da
  // prova das estrelas misturava a lua com o bairro vivo (reflexos de
  // poste e modelos de morador escondem/mostram malhas por direito
  // próprio ao longo de 15s de jogo).
  const meshesSL = teste.estadoMeshes();
  ok(!!meshesSL && !!meshesAntesSL && meshesSL.total === meshesAntesSL.total && meshesSL.visiveis === meshesAntesSL.visiveis - 1,
    `só a lua some do censo (total ${meshesAntesSL && meshesAntesSL.total} -> ${meshesSL && meshesSL.total}, visíveis ${meshesAntesSL && meshesAntesSL.visiveis} -> ${meshesSL && meshesSL.visiveis})`);
  // as estrelas brilham mais forte: o pico da onda passa de 0,85 para
  // 1,0 — o máximo em 300 frames (~15s, mais que o período de 9s da
  // camada A) tem que encostar no teto, o que sem o evento é impossível
  let maxEstrelaSL = 0;
  for (let k = 0; k < 300; k++) { rodarFrames(1); maxEstrelaSL = Math.max(maxEstrelaSL, teste.estadoCeu().opacidadeA); }
  ok(maxEstrelaSL > 0.95, `estrelas mais brilhantes sem lua (pico da camada A=${maxEstrelaSL.toFixed(2)}, sem evento o teto é 0,85)`);
  // o brilho de perto do segredo alcança o dobro: a 20u o halo já está
  // aceso (sem o evento, só a 15u) — e o Pirilampo fareja de mais longe
  teste.forcarSegredo(20, 0, 0);
  rodarFrames(3);
  ok(teste.estadoSegredos().brilho === 0.45, `segredo brilha a 20u sem lua (brilho=${teste.estadoSegredos().brilho}, esperado 0.45)`);
  const fSL = teste.estadoVagalume();
  ok(!!fSL && fSL.farejoRaio === 45, `Pirilampo fareja a 45u sem lua (raio=${fSL && fSL.farejoRaio})`);
  // segredo a 40u: fora do farejo normal (30u), dentro do farejo sem lua
  teste.forcarSegredo(40, 0, 0);
  rodarFrames(3);
  const fSL40 = teste.estadoVagalume();
  ok(!!fSL40 && fSL40.farejo && Math.abs(fSL40.farejoDist - 40) < 1,
    `segredo a 40u: farejo ligado sem lua (farejo=${fSL40 && fSL40.farejo}, dist=${fSL40 && fSL40.farejoDist && fSL40.farejoDist.toFixed(1)}u)`);
  ok(!!fSL40 && fSL40.farejoProx > 0.05 && fSL40.farejoProx < 0.2,
    `proximidade 1 - d/45 (prox=${fSL40 && fSL40.farejoProx && fSL40.farejoProx.toFixed(2)}, esperado ~0,11)`);
  // coleta na noite sem lua: o segredo vale o dobro — +10 ⭐ exatos
  const moedasAntesSL = teste.estadoSegredos().moedas;
  const popAntesSL = teste.estadoPopup().lista.length;
  teste.voarAteSegredo();
  rodarFrames(1); // a mensagem da descoberta é lida no frame da coleta
  ok(String(elementos['msg'].textContent).includes('Vale o dobro sem a lua'),
    `mensagem diz que vale o dobro (msg="${elementos['msg'].textContent}")`);
  rodarFrames(2);
  const sSL = teste.estadoSegredos();
  ok(!!sSL && sSL.coletados === 1, `coletar 1 segredo sem lua (coletados=${sSL && sSL.coletados})`);
  // o ganho exato se prova no popup e no contador do evento (abaixo) —
  // o saldo pode somar +1 de outro sistema correto no mesmo teleporte
  // (um fragmento no caminho, como a família "coleta extra" da Chuva
  // de Estrelas), então aqui só se exige que os +10 tenham entrado
  ok(!!sSL && sSL.moedas >= moedasAntesSL + SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo,
    `coleta paga os +${SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo} ⭐ do segredo (moedas ${moedasAntesSL} -> ${sSL && sSL.moedas})`);
  const evSL2 = teste.estadoEventos();
  ok(!!evSL2 && evSL2.semLuaSegredos === 1 && evSL2.semLuaBonus === EVENTOS.semLua.bonusSegredo,
    `noite sem lua conta o segredo e o bônus (segredos=${evSL2 && evSL2.semLuaSegredos}, bonus=${evSL2 && evSL2.semLuaBonus})`);
  ok(teste.estadoPopup().lista.slice(popAntesSL).some(p => p.texto === `+${SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo} ⭐ 🔍`),
    `popup "+${SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo} ⭐ 🔍" da coleta sem lua`);
  // sem segredo no céu, o evento faz nascer 1 estrela escondida a mais:
  // a noite sem lua nunca começa vazia — e o total da noite vira 4
  teste.limparSegredos();
  rodarFrames(2);
  ok(teste.estadoSegredos().ativos === 0, 'sem segredos antes do evento extra');
  ok(teste.forcarEvento('semLua'), 'forcarEvento(semLua) com o céu vazio');
  const evSLExtra = teste.estadoEventos();
  ok(!!evSLExtra && evSLExtra.semLuaExtra === 1, `segredo extra nasceu (extra=${evSLExtra && evSLExtra.semLuaExtra})`);
  ok(teste.estadoSegredos().ativos === 1, `1 segredo extra no céu (ativos=${teste.estadoSegredos().ativos})`);
  ok(String(elementos['msg'].textContent).includes('estrela escondida a mais'),
    `anúncio cita a estrela extra (msg="${elementos['msg'].textContent}")`);
  // o som respeita "sons desligados": com sons off, forçar não conta
  const somOffSL = teste.estadoEventos().semLuaSom;
  teste.encerrarEventoTeste();
  teste.definirSons(false);
  teste.forcarEvento('semLua');
  rodarFrames(2);
  ok(teste.estadoEventos().semLuaSom === somOffSL,
    `som calado com sons off (sons ${somOffSL} -> ${teste.estadoEventos().semLuaSom})`);
  teste.definirSons(true);
  teste.forcarEvento('semLua');
  rodarFrames(2);
  ok(teste.estadoEventos().semLuaSom === somOffSL + 1,
    `som toca com sons ligados (sons ${somOffSL} -> ${teste.estadoEventos().semLuaSom})`);
  // a pausa congela o evento (o cronômetro não anda parado)
  const restSLPausa = teste.estadoEventos().restante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  ok(Math.abs(teste.estadoEventos().restante - restSLPausa) < 0.001,
    `evento congelado na pausa (restante ${restSLPausa} -> ${teste.estadoEventos().restante})`);
  elementos['btn-pausa-continuar'].onclick();
  // fim natural: com 0,5s restantes, o evento acaba sozinho e a noite
  // volta ao normal — lua de volta, céu claro e luz cheia
  teste.definirEventoRestante(0.5);
  rodarFrames(40);
  const evSLFim = teste.estadoEventos();
  ok(!!evSLFim && evSLFim.ativo === null, 'noite sem lua acaba sozinha no fim do tempo');
  const ceuSLFim = teste.estadoCeu();
  // a volta ao normal se prova nas cores BASE: os uniforms já carregam
  // a alvorada, que avançou com a noite enquanto o evento durava (o
  // céu clareia com (1-frac)² — medir o uniform exato aqui seria medir
  // o relógio da noite, não o evento)
  ok(!!ceuSLFim && ceuSLFim.ceuBaseHorizonte === '#3a2a4a' && ceuSLFim.ceuBaseMeio === '#14264a' && ceuSLFim.ceuBaseTopo === '#0b1030',
    `céu volta ao normal nas cores base (topo=${ceuSLFim && ceuSLFim.ceuBaseTopo}, meio=${ceuSLFim && ceuSLFim.ceuBaseMeio}, horizonte=${ceuSLFim && ceuSLFim.ceuBaseHorizonte})`);
  ok(!!ceuSLFim && ceuSLFim.ceuHorizonte !== '#2c2340' && ceuSLFim.ceuTopo !== '#080b22',
    `o céu visível também saiu do escuro (horizonte=${ceuSLFim && ceuSLFim.ceuHorizonte}, topo=${ceuSLFim && ceuSLFim.ceuTopo})`);
  ok(!!evSLFim && evSLFim.luaVisivel === true, `lua volta ao céu (visivel=${evSLFim && evSLFim.luaVisivel})`);
  ok(!!evSLFim && Math.abs(evSLFim.luzLuaInt - luzAntesSL) < 0.01,
    `luz da lua volta à força da noite (luz ${evSLFim && evSLFim.luzLuaInt}, antes ${luzAntesSL})`);
  ok(!!evSLFim && evSLFim.hud === 'none', 'chip do evento some no fim');
  // Noite Infinita: o segredo na noite sem lua soma +10 nos pontos
  teste.iniciarInfinito();
  rodarFrames(5);
  const pAntesSL = teste.estadoInfinito().pontos;
  ok(teste.forcarEvento('semLua'), 'forcarEvento(semLua) na Infinita');
  rodarFrames(2);
  teste.voarAteSegredo();
  rodarFrames(3);
  // os +10 entram nos pontos; o exato já foi provado no popup e no
  // contador do evento — aqui um fragmento no teleporte somaria +1
  // junto (mesma família "coleta extra"), então exige-se pelo menos +10
  ok(teste.estadoInfinito().pontos >= pAntesSL + SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo,
    `noite sem lua na Infinita soma +${SEGREDOS.recompensa + EVENTOS.semLua.bonusSegredo} nos pontos (pontos ${pAntesSL} -> ${teste.estadoInfinito().pontos})`);
  teste.forcarTempo(0.05);
  rodarFrames(5);
  // resumo do fim de noite conta os segredos da noite sem lua
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.forcarEvento('semLua'), 'forcarEvento(semLua) para o resumo');
  teste.voarAteSegredo();
  rodarFrames(3);
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('🌑') && String(elementos['fim-detalhe'].textContent).includes('Noite sem Lua: 1 segredo (+5 ⭐)'),
    `resumo do fim de noite cita a noite sem lua ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoEventos().ativo === null, 'evento termina junto com a noite');
}
// Pesquisa de música adaptativa (gamedeveloper.com: em Ocarina of Time
// o volume de uma trilha extra sobe conforme o inimigo se aproxima — a
// música vira consciência espacial; mowjera.com "Stealth Game Music":
// três estados — despercebido, suspeito e alerta — mesma tonalidade e
// andamento, a mudança vem da densidade e não de uma música nova): o
// loop de acordes ganha uma camada de tensão com 3 níveis — calmo (só
// os acordes), alerta (um Comedor perto, sem perseguir — pulso grave e
// lento, na mesma distância do aviso do Pirilampo) e perseguição (pulso
// rápido e mais forte, como um coração). O pulso usa Lá e Mi, raízes dos
// acordes, e congela na pausa/modo foto, some no fim da noite/menu e
// respeita "música desligada". Os pulsos são contados em JS puro (sem
// AudioContext), então o teste verifica o ritmo; as notas só tocam com
// contexto de áudio de verdade. Tempo do teste: o relógio falso avança
// 16ms por chamada de performance.now() e o loop chama duas vezes por
// frame (relógio + agora) — cada frame vale ~32ms, então rodarFrames(60)
// são ~1,9s de jogo.
ok(!!MUSICA_REATIVA, 'config MUSICA_REATIVA existe em sonhos.js');
ok(!!MUSICA_REATIVA && MUSICA_REATIVA.raioAlerta === 26 && MUSICA_REATIVA.raioAlerta === VAGALUME.raioAlerta,
  `MUSICA_REATIVA: raioAlerta=${MUSICA_REATIVA && MUSICA_REATIVA.raioAlerta} (esperado 26, igual ao do Pirilampo)`);
ok(!!MUSICA_REATIVA && MUSICA_REATIVA.pulsoAlerta === 1.1 && MUSICA_REATIVA.pulsoPerseguicao === 0.55,
  `MUSICA_REATIVA: pulso alerta=${MUSICA_REATIVA && MUSICA_REATIVA.pulsoAlerta}s, perseguição=${MUSICA_REATIVA && MUSICA_REATIVA.pulsoPerseguicao}s`);
ok(!!MUSICA_REATIVA && JSON.stringify(MUSICA_REATIVA.notas) === '[55,82.41]',
  `MUSICA_REATIVA: notas=${MUSICA_REATIVA && JSON.stringify(MUSICA_REATIVA.notas)} (Lá e Mi, raízes dos acordes)`);
ok(!!MUSICA_REATIVA && MUSICA_REATIVA.volumeAlerta === 0.05 && MUSICA_REATIVA.volumePerseguicao === 0.09,
  `MUSICA_REATIVA: volumes alerta=${MUSICA_REATIVA && MUSICA_REATIVA.volumeAlerta}, perseguição=${MUSICA_REATIVA && MUSICA_REATIVA.volumePerseguicao}`);
if (teste) {
  // Noite 1 não tem Comedores: céu limpo, nível 0 e nenhum pulso
  teste.novaNoite(1);
  rodarFrames(3);
  const mN1 = teste.estadoMusica();
  ok(!!mN1 && mN1.comedores === 0 && mN1.nivel === 0,
    `Noite 1 sem Comedores: nível ${mN1 && mN1.nivel} (esperado 0)`);
  const pulsosN1 = teste.estadoMusica().pulsos;
  rodarFrames(60); // ~1s de voo tranquilo
  ok(teste.estadoMusica().nivel === 0 && teste.estadoMusica().pulsos === pulsosN1,
    `Noite 1: nenhum pulso no voo calmo (pulsos ${pulsosN1} -> ${teste.estadoMusica().pulsos})`);
  // Noite 2, Comedor longe (40u): céu limpo, nível 0
  teste.novaNoite(2);
  rodarFrames(3);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a perseguição desta seção (Comedor a 10u, mais abaixo) precisa
  // começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da perseguição');
  // 🛡️ Zona Segura (2026-12-08): os roubos desta seção empurram o
  // jogador 6u para o oeste a cada roubo — do ponto do sairDaZona
  // (-22u da Agência), 3 roubos chegam na borda da zona e o Comedor
  // perde o rastro no meio do teste (a tensão cai de 2 e o check da
  // música desligada falha de vez em quando). O jogador voa para o
  // leste (x=10, 62u da Agência) e as nuvens são limpas, para os
  // empurrões não alcançarem nem a zona nem uma nuvem.
  ok(teste.moverJogador(10, 6, -13), 'moverJogador leva o jogador para o leste, longe da zona');
  teste.limparNuvens();
  ok(teste.moverComedorPerto(40), 'moverComedorPerto(40) posiciona o Comedor longe');
  rodarFrames(10);
  const mLonge = teste.estadoMusica();
  ok(!!mLonge && mLonge.distComedor > 26 && mLonge.nivel === 0,
    `Comedor a ${mLonge && mLonge.distComedor && mLonge.distComedor.toFixed(1)}u: nível ${mLonge && mLonge.nivel} (esperado 0)`);
  // Alerta: Comedor a 22u (perto, sem perseguir — entre 20u e 26u)
  ok(teste.moverComedorPerto(22), 'moverComedorPerto(22) posiciona o Comedor no alerta');
  rodarFrames(3);
  const mAlerta = teste.estadoMusica();
  ok(!!mAlerta && mAlerta.nivel === 1 && !mAlerta.perseguindo,
    `Comedor a 22u: nível ${mAlerta && mAlerta.nivel}, perseguindo=${mAlerta && mAlerta.perseguindo} (esperado 1, sem perseguir)`);
  // o pulso do alerta é lento: ~1,9s de alerta dão 1 pulso (intervalo 1,1s)
  const pulsosAlerta0 = teste.estadoMusica().pulsos;
  for (let i = 0; i < 6; i++) { teste.moverComedorPerto(22); rodarFrames(10); }
  ok(teste.estadoMusica().pulsos === pulsosAlerta0 + 1,
    `pulso do alerta é lento: 1 pulso em ~1,9s (pulsos ${pulsosAlerta0} -> ${teste.estadoMusica().pulsos})`);
  // Perseguição: Comedor a 10u fecha a distância e persegue — nível 2
  ok(teste.moverComedorPerto(10), 'moverComedorPerto(10) posiciona o Comedor na perseguição');
  rodarFrames(3);
  const mPersegue = teste.estadoMusica();
  ok(!!mPersegue && mPersegue.perseguindo && mPersegue.nivel === 2,
    `Comedor a 10u: nível ${mPersegue && mPersegue.nivel}, perseguindo=${mPersegue && mPersegue.perseguindo} (esperado 2)`);
  // o pulso da perseguição é rápido: ~1,9s dão 3 pulsos (intervalo 0,55s)
  const pulsosPersegue0 = teste.estadoMusica().pulsos;
  for (let i = 0; i < 6; i++) { teste.moverComedorPerto(10); rodarFrames(10); }
  ok(teste.estadoMusica().pulsos === pulsosPersegue0 + 3,
    `pulso da perseguição é rápido: 3 pulsos em ~1,9s (pulsos ${pulsosPersegue0} -> ${teste.estadoMusica().pulsos})`);
  // o Pó do Sono acalma a batida: Comedores parados, sem tensão — e os
  // pulsos não crescem enquanto o Pó dura (o Nv.1 não tem nenhum uso,
  // então o teste sobe para o Nv.2 antes, como no teste do Alfa)
  ok(teste.definirPo(2) === 1, 'Pó do Sono Nv.2: 1 uso na noite');
  elementos['btn-po'].click();
  rodarFrames(3);
  ok(teste.estadoMusica().nivel === 0, `Pó do Sono congela a tensão (nível=${teste.estadoMusica().nivel}, esperado 0)`);
  const pulsosPo0 = teste.estadoMusica().pulsos;
  rodarFrames(30);
  ok(teste.estadoMusica().pulsos === pulsosPo0,
    `nenhum pulso com o Pó ativo (pulsos ${pulsosPo0} -> ${teste.estadoMusica().pulsos})`);
  rodarFrames(150); // o Pó dura 3s: espera acabar
  ok(teste.estadoMusica().nivel === 2, `a tensão volta quando o Pó acaba (nível=${teste.estadoMusica().nivel}, esperado 2)`);
  // a pausa congela a batida junto com o jogo
  elementos['btn-pausa'].onclick();
  const pulsosPausa0 = teste.estadoMusica().pulsos;
  rodarFrames(30);
  ok(teste.estadoMusica().pulsos === pulsosPausa0,
    `nenhum pulso na pausa (pulsos ${pulsosPausa0} -> ${teste.estadoMusica().pulsos})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  ok(teste.estadoMusica().nivel === 2, `a tensão volta ao retomar (nível=${teste.estadoMusica().nivel}, esperado 2)`);
  // música desligada: a batida some (é uma camada da música), mas o
  // nível continua sendo lido — e volta a pulsar ao ligar de novo
  ok(teste.definirMusica(false) === false, 'definirMusica(false) desliga a música');
  ok(teste.estadoMusica().musicaLigada === false, 'música desligada no estado');
  const pulsosOff0 = teste.estadoMusica().pulsos;
  rodarFrames(120); // ~1,9s de perseguição sem música
  ok(teste.estadoMusica().pulsos === pulsosOff0 && teste.estadoMusica().nivel === 2,
    `sem música, sem pulso — mas o nível continua 2 (pulsos ${pulsosOff0} -> ${teste.estadoMusica().pulsos})`);
  ok(teste.definirMusica(true) === true, 'definirMusica(true) liga a música de novo');
  rodarFrames(60); // ~1s de perseguição com música
  ok(teste.estadoMusica().pulsos > pulsosOff0,
    `a batida volta ao ligar a música (pulsos ${pulsosOff0} -> ${teste.estadoMusica().pulsos})`);
  // voltar ao menu zera a tensão e a batida não fica no menu
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  ok(teste.estadoMusica().nivel === 0, `menu: tensão zerada (nível=${teste.estadoMusica().nivel}, esperado 0)`);
  const pulsosMenu0 = teste.estadoMusica().pulsos;
  rodarFrames(10);
  ok(teste.estadoMusica().pulsos === pulsosMenu0 && teste.estadoMusica().nivel === 0,
    `menu: nenhum pulso no menu (pulsos ${pulsosMenu0} -> ${teste.estadoMusica().pulsos})`);
}

// ---------- 🎵 Música por noite: cada noite tem seu tema ----------
// Pesquisa de música adaptativa por área (Temtem, gamedeveloper.com:
// cada lugar tem seu tema, com uma intro curta na chegada e melodias
// alternadas sobre a mesma progressão — a música não cansa sem virar
// outra música; Meltwise, itch.io: cada área com seu som, em vez de um
// só tema tocado mais alto e mais rápido; Spore: as regras escrevem as
// notas dentro de escalas e modos, e a fase muda o instrumento e o tom):
// o loop de 4 acordes continua o mesmo motor, mas cada noite o ouve no
// seu tom (raiz), no seu andamento (intervalo) e no seu volume — e a
// Noite 4 ganha um sino agudo por cima. O pulso da tensão transpõe
// junto, pela mesma raiz, para nunca sair do tom. A Noite 1 é o tema de
// hoje, intacto (o tema de casa, que volta no menu). Os acordes são
// contados e as notas guardadas em JS puro, como a tensão, então o
// teste verifica o tema sem AudioContext; o som real nunca foi ouvido
// no Node. A abertura da noite apresenta o tema (o nome dele vai no
// texto da abertura, como a intro de cada zona em Temtem).
ok(!!MUSICA_NOITES, 'config MUSICA_NOITES existe em sonhos.js');
ok(!!MUSICA_NOITES && Object.keys(MUSICA_NOITES).length === 6 && MUSICA_NOITES[1] && MUSICA_NOITES[2] && MUSICA_NOITES[3] && MUSICA_NOITES[4] && MUSICA_NOITES.infinito && MUSICA_NOITES.dia,
  `MUSICA_NOITES: 6 temas (noites 1–4 + Infinita + dia, chaves ${MUSICA_NOITES && Object.keys(MUSICA_NOITES).join(',')})`);
ok(!!MUSICA_NOITES && MUSICA_NOITES[1].nome === 'Primeira Noite' && MUSICA_NOITES[1].raiz === 220 && MUSICA_NOITES[1].intervalo === 4000 && MUSICA_NOITES[1].volume === 0.045 && MUSICA_NOITES[1].brilho === false,
  `Noite 1 = o tema de hoje, intacto (raiz ${MUSICA_NOITES && MUSICA_NOITES[1].raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES[1].intervalo}ms, volume ${MUSICA_NOITES && MUSICA_NOITES[1].volume}, sem brilho)`);
ok(!!MUSICA_NOITES && MUSICA_NOITES[2].raiz === 196 && MUSICA_NOITES[2].intervalo === 4600 && MUSICA_NOITES[2].volume === 0.038 && MUSICA_NOITES[2].brilho === false,
  `Noite 2 desce um tom e fica mais lenta e baixa sob a chuva (raiz ${MUSICA_NOITES && MUSICA_NOITES[2].raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES[2].intervalo}ms, volume ${MUSICA_NOITES && MUSICA_NOITES[2].volume})`);
ok(!!MUSICA_NOITES && MUSICA_NOITES[3].raiz === 246.94 && MUSICA_NOITES[3].intervalo === 3600 && MUSICA_NOITES[3].volume === 0.045 && MUSICA_NOITES[3].brilho === false,
  `Noite 3 sobe e acelera (raiz ${MUSICA_NOITES && MUSICA_NOITES[3].raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES[3].intervalo}ms)`);
ok(!!MUSICA_NOITES && MUSICA_NOITES[4].raiz === 220 && MUSICA_NOITES[4].intervalo === 3400 && MUSICA_NOITES[4].volume === 0.05 && MUSICA_NOITES[4].brilho === true,
  `Noite 4 é a mais rápida e ganha o sino da lua cheia (raiz ${MUSICA_NOITES && MUSICA_NOITES[4].raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES[4].intervalo}ms, volume ${MUSICA_NOITES && MUSICA_NOITES[4].volume}, brilho ${MUSICA_NOITES && MUSICA_NOITES[4].brilho})`);
ok(!!MUSICA_NOITES && MUSICA_NOITES.infinito.raiz === 174.61 && MUSICA_NOITES.infinito.intervalo === 3200 && MUSICA_NOITES.infinito.volume === 0.05 && MUSICA_NOITES.infinito.brilho === false,
  `Infinita desce e empurra sem parar (raiz ${MUSICA_NOITES && MUSICA_NOITES.infinito.raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES.infinito.intervalo}ms)`);
ok(!!MUSICA_NOITES && MUSICA_NOITES.dia.nome === 'Manhã no Bairro' && MUSICA_NOITES.dia.raiz === 261.63 && MUSICA_NOITES.dia.intervalo === 3800 && MUSICA_NOITES.dia.volume === 0.04 && MUSICA_NOITES.dia.brilho === false,
  `dia tem tema próprio, mais claro que a noite (\"${MUSICA_NOITES && MUSICA_NOITES.dia.nome}\", raiz ${MUSICA_NOITES && MUSICA_NOITES.dia.raiz} Hz, intervalo ${MUSICA_NOITES && MUSICA_NOITES.dia.intervalo}ms, volume ${MUSICA_NOITES && MUSICA_NOITES.dia.volume}, sem brilho)`);
ok(!!MUSICA_NOITES && new Set([MUSICA_NOITES[1].intervalo, MUSICA_NOITES[2].intervalo, MUSICA_NOITES[3].intervalo, MUSICA_NOITES[4].intervalo, MUSICA_NOITES.infinito.intervalo, MUSICA_NOITES.dia.intervalo]).size === 6,
  'cada tema tem seu andamento (os 6 intervalos são diferentes)');
if (teste) {
  // a seção anterior terminou no menu: o menu volta ao tema de casa
  const mMenu = teste.estadoMusica();
  ok(mMenu.noite === 1 && mMenu.raiz === 220 && mMenu.intervalo === 4000 && mMenu.nome === 'Primeira Noite',
    `menu: tema de casa (noite ${mMenu.noite}, raiz ${mMenu.raiz} Hz, intervalo ${mMenu.intervalo}ms, "${mMenu.nome}")`);
  // Noite 1: o tema de hoje, nota por nota, e a abertura apresenta o nome
  let diarioAntes = diarioMsg.length;
  teste.novaNoite(1);
  rodarFrames(3);
  let m1 = teste.estadoMusica();
  ok(m1.noite === 1 && m1.raiz === 220 && m1.intervalo === 4000 && m1.volume === 0.045 && m1.brilho === false,
    `Noite 1: tema certo no estado (noite ${m1.noite}, raiz ${m1.raiz}, intervalo ${m1.intervalo}, volume ${m1.volume}, brilho ${m1.brilho})`);
  const acordesAntes1 = m1.acordes;
  teste.acordeAgora();
  m1 = teste.estadoMusica();
  ok(m1.acordes === acordesAntes1 + 1 && JSON.stringify(m1.acordeAtual) === '[220,261.6,329.6]',
    `Noite 1: 1º acorde é o de hoje (acordes ${acordesAntes1} -> ${m1.acordes}, notas ${JSON.stringify(m1.acordeAtual)})`);
  ok(JSON.stringify(m1.notasTensao) === '[55,82.41]',
    `Noite 1: o pulso da tensão continua Lá e Mi (notas ${JSON.stringify(m1.notasTensao)})`);
  const abertura1 = diarioMsg.slice(diarioAntes).map(m => m.texto).join(' ');
  ok(abertura1.includes('Primeira Noite'),
    'a abertura da Noite 1 apresenta o tema ("Primeira Noite" no texto)');
  // Noite 2: o loop transpõe um tom abaixo (o 1º acorde recomeça — a
  // noite abre no 1º acorde do tema novo) e o pulso transpõe junto
  diarioAntes = diarioMsg.length;
  teste.novaNoite(2);
  rodarFrames(3);
  let m2 = teste.estadoMusica();
  ok(m2.noite === 2 && m2.raiz === 196 && m2.intervalo === 4600 && m2.volume === 0.038 && m2.brilho === false,
    `Noite 2: tema certo no estado (noite ${m2.noite}, raiz ${m2.raiz}, intervalo ${m2.intervalo}, volume ${m2.volume})`);
  const esp2 = [220, 261.6, 329.6].map(f => +(f * 196 / 220).toFixed(2));
  teste.acordeAgora();
  m2 = teste.estadoMusica();
  ok(JSON.stringify(m2.acordeAtual) === JSON.stringify(esp2),
    `Noite 2: o loop transpõe um tom abaixo (notas ${JSON.stringify(m2.acordeAtual)}, esperado ${JSON.stringify(esp2)})`);
  ok(JSON.stringify(m2.notasTensao) === JSON.stringify([+(55 * 196 / 220).toFixed(2), +(82.41 * 196 / 220).toFixed(2)]),
    `Noite 2: o pulso transpõe junto (notas ${JSON.stringify(m2.notasTensao)}, esperado [49,73.42])`);
  const abertura2 = diarioMsg.slice(diarioAntes).map(m => m.texto).join(' ');
  ok(abertura2.includes('Noite de Chuva'), 'a abertura da Noite 2 apresenta o tema ("Noite de Chuva" no texto)');
  // Noite 3: sobe e acelera
  teste.novaNoite(3);
  rodarFrames(3);
  let m3 = teste.estadoMusica();
  teste.acordeAgora();
  m3 = teste.estadoMusica();
  ok(m3.noite === 3 && m3.raiz === 246.94 && m3.intervalo === 3600 && m3.acordeAtual[0] === 246.94 && m3.acordeAtual.length === 3,
    `Noite 3: sobe e acelera (noite ${m3.noite}, raiz ${m3.raiz}, intervalo ${m3.intervalo}, 1ª nota ${m3.acordeAtual && m3.acordeAtual[0]} Hz)`);
  // Noite 4: o sino da lua cheia brilha por cima do acorde (4ª nota)
  diarioAntes = diarioMsg.length;
  teste.novaNoite(4);
  rodarFrames(3);
  let m4 = teste.estadoMusica();
  teste.acordeAgora();
  m4 = teste.estadoMusica();
  ok(m4.noite === 4 && m4.brilho === true && m4.intervalo === 3400 && m4.acordeAtual.length === 4 && m4.acordeAtual[3] === 659.2 && m4.acordeAtual[0] === 220,
    `Noite 4: sino agudo por cima do acorde (brilho ${m4.brilho}, intervalo ${m4.intervalo}ms, notas ${JSON.stringify(m4.acordeAtual)})`);
  const abertura4 = diarioMsg.slice(diarioAntes).map(m => m.texto).join(' ');
  ok(abertura4.includes('Noite de Lua Cheia'), 'a abertura da Noite 4 apresenta o tema ("Noite de Lua Cheia" no texto)');
  // Noite Infinita: tema próprio, independente da onda
  teste.iniciarInfinito();
  rodarFrames(3);
  let mInf = teste.estadoMusica();
  teste.acordeAgora();
  mInf = teste.estadoMusica();
  ok(mInf.noite === 'infinito' && mInf.infinito === true && mInf.raiz === 174.61 && mInf.intervalo === 3200 && mInf.acordeAtual[0] === 174.61,
    `Infinita: tema próprio (noite "${mInf.noite}", raiz ${mInf.raiz}, intervalo ${mInf.intervalo}ms, 1ª nota ${mInf.acordeAtual && mInf.acordeAtual[0]} Hz)`);
  // voltar ao menu volta ao tema de casa
  teste.voltarMenu();
  const mMenu2 = teste.estadoMusica();
  ok(mMenu2.noite === 1 && mMenu2.raiz === 220 && mMenu2.nome === 'Primeira Noite',
    `menu de novo: tema de casa (noite ${mMenu2.noite}, raiz ${mMenu2.raiz}, "${mMenu2.nome}")`);
  // sem música, nem o acorde conta — e ao ligar, o tema volta no ponto
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.definirMusica(false) === false, 'definirMusica(false) desliga a música');
  const acordesOff0 = teste.estadoMusica().acordes;
  teste.acordeAgora();
  ok(teste.estadoMusica().acordes === acordesOff0,
    `sem música, sem acorde (acordes ${acordesOff0} -> ${teste.estadoMusica().acordes})`);
  ok(teste.definirMusica(true) === true, 'definirMusica(true) liga a música de novo');
  teste.acordeAgora();
  ok(teste.estadoMusica().acordes === acordesOff0 + 1,
    `a música volta no tema da noite (acordes ${acordesOff0} -> ${teste.estadoMusica().acordes})`);
  // o gancho direto: troca de tema, com trava nos limites (0 vira 1, 99 vira 4)
  ok(teste.definirMusicaNoite(3, false).noite === 3 && teste.definirMusicaNoite(3, false).raiz === 246.94,
    'definirMusicaNoite(3) troca direto para a Noite 3');
  ok(teste.definirMusicaNoite(0, true).noite === 'infinito',
    'definirMusicaNoite(0, true) vai para a Infinita');
  ok(teste.definirMusicaNoite(99, false).noite === 4 && teste.definirMusicaNoite(0, false).noite === 1,
    'definirMusicaNoite trava nos limites (99 -> 4, 0 -> 1)');
  teste.novaNoite(1);
  rodarFrames(3);
  // regressão: a música não soma malha (só som, 0 meshes novas)
  let meshesMus = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesMus++; });
  ok(meshesMus < 900, `meshes na cena com a música por noite: ${meshesMus} (< 900)`);
  // HTML bate com o JS novo
  const htmlMus = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlMus.includes('Cada noite tem sua música'), 'index.html explica a música por noite no menu');
}

// ---------- 🌙 Sons da noite: grilos por baixo da música e o pio da coruja ----------
// Pesquisa de ambiência (spritepilot.com: uma ambiência é uma cama +
// sons isolados em intervalos aleatórios — o ouvido aprende um loop
// repetido, mas não um chamado que nunca cai no mesmo lugar; itch.io
// "Procedural Wildlife": grilos em trens de pulso, coruja em formante
// grave, tudo sintetizado, sem gravação; zaghaghi.github.io "A forest
// never recorded": cada chamado sorteia tom, notas, distância e lado —
// um chamado igual 3 vezes vira efeito sonoro, não bicho): a noite ganha
// uma cama de grilos contínua e baixa por baixo dos acordes e o pio
// distante de uma coruja em intervalos irregulares (18–45s, mais raro na
// chuva). Os sons são contados em JS puro, como a tensão, então o teste
// verifica o ritmo sem AudioContext; as notas só tocam com contexto de
// áudio de verdade. Tempo do teste: cada frame vale ~32ms (ver a seção
// da música), então rodarFrames(60) são ~1,9s de jogo.
ok(!!SONS_NOITE, 'config SONS_NOITE existe em sonhos.js');
ok(!!SONS_NOITE && SONS_NOITE.grilosFreq === 4200 && SONS_NOITE.grilosPulso === 18,
  `SONS_NOITE: grilos ${SONS_NOITE && SONS_NOITE.grilosFreq} Hz com pulso ${SONS_NOITE && SONS_NOITE.grilosPulso} Hz`);
ok(!!SONS_NOITE && SONS_NOITE.grilosVolume === 0.012 && SONS_NOITE.grilosVolume < 0.045,
  `SONS_NOITE: cama de grilos baixa (volume ${SONS_NOITE && SONS_NOITE.grilosVolume}, abaixo dos acordes 0,045)`);
ok(!!SONS_NOITE && SONS_NOITE.corujaFreq === 380 && SONS_NOITE.corujaVolume === 0.05,
  `SONS_NOITE: coruja ${SONS_NOITE && SONS_NOITE.corujaFreq} Hz, volume ${SONS_NOITE && SONS_NOITE.corujaVolume}`);
ok(!!SONS_NOITE && SONS_NOITE.corujaMin === 18 && SONS_NOITE.corujaMax === 45 && SONS_NOITE.corujaChuva === 1.5,
  `SONS_NOITE: pio a cada ${SONS_NOITE && SONS_NOITE.corujaMin}–${SONS_NOITE && SONS_NOITE.corujaMax}s (×${SONS_NOITE && SONS_NOITE.corujaChuva} na chuva)`);
if (teste) {
  // Noite 1, céu limpo: a cama de grilos liga no voo
  teste.novaNoite(1);
  rodarFrames(3);
  const aN1 = teste.estadoAmbiente();
  ok(!!aN1 && aN1.ativo && aN1.grilos === SONS_NOITE.grilosVolume && aN1.sonsLigados,
    `Noite 1: grilos ligados no voo (grilos=${aN1 && aN1.grilos}, esperado ${SONS_NOITE.grilosVolume})`);
  // zera o relógio da coruja com um pio forçado, para o próximo estar
  // longe (18s+) e nenhum pio natural cair no meio da medição
  teste.corujaAgora();
  // o relógio da coruja anda com o voo: ~1,9s passam e o próximo pio chega mais perto
  const pio0 = teste.estadoAmbiente().proximaCoruja;
  rodarFrames(60);
  const pio1 = teste.estadoAmbiente().proximaCoruja;
  ok(pio1 < pio0 && (pio0 - pio1) > 1 && (pio0 - pio1) < 3,
    `o próximo pio se aproxima com o voo (${pio0 && pio0.toFixed(1)}s -> ${pio1 && pio1.toFixed(1)}s em ~1,9s)`);
  // forçar um pio conta 1 e sorteia o próximo dentro da faixa (nunca igual, nunca metrônomo)
  const corujas0 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora() === corujas0 + 1, `corujaAgora() pia uma vez (corujas ${corujas0} -> ${corujas0 + 1})`);
  const pioForcado = teste.estadoAmbiente().proximaCoruja;
  ok(pioForcado >= SONS_NOITE.corujaMin && pioForcado <= SONS_NOITE.corujaMax,
    `próximo pio sorteado em ${pioForcado && pioForcado.toFixed(1)}s (faixa ${SONS_NOITE.corujaMin}–${SONS_NOITE.corujaMax}s)`);
  // a pausa congela a noite: a cama cala e o relógio da coruja para
  elementos['btn-pausa'].onclick();
  const aPausa = teste.estadoAmbiente();
  ok(!!aPausa && !aPausa.ativo && aPausa.grilos === 0,
    `na pausa os grilos calam (grilos=${aPausa && aPausa.grilos})`);
  const pioPausa0 = teste.estadoAmbiente().proximaCoruja;
  const corujasPausa0 = teste.estadoAmbiente().corujas;
  rodarFrames(30);
  ok(teste.estadoAmbiente().proximaCoruja === pioPausa0 && teste.estadoAmbiente().corujas === corujasPausa0,
    `nenhum pio na pausa (próximo ${pioPausa0 && pioPausa0.toFixed(1)}s, corujas ${corujasPausa0})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  const aVolta = teste.estadoAmbiente();
  ok(!!aVolta && aVolta.ativo && aVolta.grilos === SONS_NOITE.grilosVolume,
    `ao retomar, os grilos voltam (grilos=${aVolta && aVolta.grilos})`);
  // sons desligados: a cama cala, o pio não conta e o relógio congela
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  rodarFrames(10);
  const aOff = teste.estadoAmbiente();
  ok(!!aOff && !aOff.ativo && aOff.grilos === 0 && !aOff.sonsLigados,
    `com sons off, os grilos calam (grilos=${aOff && aOff.grilos})`);
  const corujasOff0 = teste.estadoAmbiente().corujas;
  const pioOff0 = teste.estadoAmbiente().proximaCoruja;
  ok(teste.corujaAgora() === corujasOff0, `com sons off, o pio forçado não conta (corujas ${corujasOff0})`);
  rodarFrames(30);
  ok(teste.estadoAmbiente().proximaCoruja === pioOff0,
    `com sons off, o relógio da coruja congela (próximo ${pioOff0 && pioOff0.toFixed(1)}s)`);
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  rodarFrames(3);
  const aOn = teste.estadoAmbiente();
  ok(!!aOn && aOn.ativo && aOn.grilos === SONS_NOITE.grilosVolume,
    `ao ligar os sons, os grilos voltam (grilos=${aOn && aOn.grilos})`);
  const corujasOn0 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora() === corujasOn0 + 1, `ao ligar os sons, o pio volta a contar (corujas ${corujasOn0} -> ${corujasOn0 + 1})`);
  // Noite 2, com chuva: os grilos cantam mais baixo e a coruja pia menos
  teste.novaNoite(2);
  rodarFrames(3);
  const aChuva = teste.estadoAmbiente();
  ok(!!aChuva && aChuva.grilos === SONS_NOITE.grilosVolume * SONS_NOITE.grilosChuva,
    `na chuva, os grilos cantam mais baixo (grilos=${aChuva && aChuva.grilos}, esperado ${SONS_NOITE.grilosVolume * SONS_NOITE.grilosChuva})`);
  const corujasChuva0 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora(true) === corujasChuva0 + 1, `pio forçado na chuva conta (corujas ${corujasChuva0} -> ${corujasChuva0 + 1})`);
  const pioChuva = teste.estadoAmbiente().proximaCoruja;
  ok(pioChuva >= SONS_NOITE.corujaMin * SONS_NOITE.corujaChuva && pioChuva <= SONS_NOITE.corujaMax * SONS_NOITE.corujaChuva,
    `na chuva, o próximo pio demora mais (${pioChuva && pioChuva.toFixed(1)}s, faixa ${SONS_NOITE.corujaMin * SONS_NOITE.corujaChuva}–${SONS_NOITE.corujaMax * SONS_NOITE.corujaChuva}s)`);
  // voltar ao menu cala a noite: a cama some e nenhum pio acontece no menu
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const aMenu = teste.estadoAmbiente();
  ok(!!aMenu && !aMenu.ativo && aMenu.grilos === 0, `menu: os grilos calam (grilos=${aMenu && aMenu.grilos})`);
  const corujasMenu0 = teste.estadoAmbiente().corujas;
  const pioMenu0 = teste.estadoAmbiente().proximaCoruja;
  rodarFrames(10);
  ok(teste.estadoAmbiente().corujas === corujasMenu0 && teste.estadoAmbiente().proximaCoruja === pioMenu0,
    `menu: nenhum pio no menu (corujas ${corujasMenu0}, próximo ${pioMenu0 && pioMenu0.toFixed(1)}s)`);
  // regressão: a ambiência não cria mesh nenhuma
  let meshesAmbiente = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesAmbiente++; });
  ok(meshesAmbiente < 900, `meshes na cena com os sons da noite: ${meshesAmbiente} (< 900)`);
}

// ---------- ☀️ O dia tem som próprio: tema da manhã e pássaros, sem a noite ----------
// A Fase 5 começa pelo som: o dia era a única fase sem tema nem
// ambiência próprios — tocava o tema calmo da Noite 1 e ouvia os grilos
// e a coruja ao meio-dia (a ambiência rodava no bloco jogando &&
// !pausado do loop sem distinguir emDia, e o comentário do loop até
// listava "ambiente" entre os sistemas da noite, mas a chamada ficava
// fora do bloco if (!emDia)). Agora o dia tem o tema da manhã (a mesma
// progressão de 4 acordes, na raiz Dó — mais clara que o Lá da noite) e
// os pássaros no lugar da coruja, em trinados agudos e intervalos
// irregulares, no mesmo padrão do pio. Os sons são contados em JS puro,
// como a tensão e o pio, então o teste verifica o ritmo sem
// AudioContext; as notas só tocam com contexto de áudio de verdade.
// Tempo do teste: cada frame vale ~32ms (ver a seção da música), então
// rodarFrames(60) são ~1,9s de jogo e o 1º pássaro chega em ~6s.
ok(!!SONS_DIA, 'config SONS_DIA existe em sonhos.js');
ok(!!SONS_DIA && SONS_DIA.passaroMin === 8 && SONS_DIA.passaroMax === 25,
  `SONS_DIA: trinado a cada ${SONS_DIA && SONS_DIA.passaroMin}–${SONS_DIA && SONS_DIA.passaroMax}s (irregular, nunca metrônomo)`);
ok(!!SONS_DIA && SONS_DIA.passaroVolume === 0.05 && SONS_DIA.passaroFreqMin === 2400 && SONS_DIA.passaroFreqMax === 3400,
  `SONS_DIA: trinados agudos ${SONS_DIA && SONS_DIA.passaroFreqMin}–${SONS_DIA && SONS_DIA.passaroFreqMax} Hz, volume ${SONS_DIA && SONS_DIA.passaroVolume}`);
if (teste) {
  // o gancho direto: o tema do dia transpõe o loop para Dó (o 1º acorde
  // recomeça, 3 notas, sem brilho — o sino é da lua cheia, não da manhã)
  const mDia = teste.definirMusicaDia();
  ok(mDia.noite === 'dia' && mDia.nome === 'Manhã no Bairro' && mDia.raiz === 261.63 && mDia.intervalo === 3800 && mDia.volume === 0.04 && mDia.brilho === false,
    `definirMusicaDia(): tema da manhã no estado (noite \"${mDia.noite}\", raiz ${mDia.raiz} Hz, intervalo ${mDia.intervalo}ms, volume ${mDia.volume}, brilho ${mDia.brilho})`);
  const espDia = [220, 261.6, 329.6].map(f => +(f * 261.63 / 220).toFixed(2));
  teste.acordeAgora();
  const mDia2 = teste.estadoMusica();
  ok(JSON.stringify(mDia2.acordeAtual) === JSON.stringify(espDia) && mDia2.acordeAtual.length === 3,
    `dia: o loop transpõe para Dó (notas ${JSON.stringify(mDia2.acordeAtual)}, esperado ${JSON.stringify(espDia)}, sem brilho)`);
  ok(JSON.stringify(mDia2.notasTensao) === JSON.stringify([+(55 * 261.63 / 220).toFixed(2), +(82.41 * 261.63 / 220).toFixed(2)]),
    `dia: o pulso transpõe junto (notas ${JSON.stringify(mDia2.notasTensao)}, esperado [65.41,98])`);
  // entrar no dia pelo caminho do jogador: Noite 1 → 3 entregas → resumo → VER O DIA
  teste.novaNoite(1);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  const mDiaJogo = teste.estadoMusica();
  ok(mDiaJogo.noite === 'dia' && mDiaJogo.nome === 'Manhã no Bairro' && mDiaJogo.raiz === 261.63,
    `ao entrar no dia, o tema vira o da manhã (noite \"${mDiaJogo.noite}\", \"${mDiaJogo.nome}\", raiz ${mDiaJogo.raiz} Hz)`);
  const aDia0 = teste.estadoAmbiente();
  ok(!!aDia0 && !aDia0.ativo && aDia0.grilos === 0 && aDia0.passaros === 0,
    `no dia, os grilos calam na hora (grilos=${aDia0 && aDia0.grilos}, passaros=${aDia0 && aDia0.passaros})`);
  ok(!!aDia0 && aDia0.proximaPassaro > 0 && aDia0.proximaPassaro <= 8,
    `o 1º pássaro chega logo (próximo ${aDia0 && aDia0.proximaPassaro.toFixed(1)}s, esperado <= 8s)`);
  // o relógio do pássaro anda com o voo: o 1º trinado chega sozinho em ~6s
  const corujasDia0 = teste.estadoAmbiente().corujas;
  let trinados = 0;
  for (let i = 0; i < 40 && trinados === 0; i++) { rodarFrames(10); trinados = teste.estadoAmbiente().passaros; }
  ok(trinados === 1, `o 1º pássaro canta sozinho no dia (passaros=${trinados})`);
  ok(teste.estadoAmbiente().corujas === corujasDia0 && teste.estadoAmbiente().grilos === 0,
    `e a coruja não pia de dia (corujas ${corujasDia0}, grilos ${teste.estadoAmbiente().grilos})`);
  // forçar um trinado conta 1 e sorteia o próximo dentro da faixa
  const passaros0 = teste.estadoAmbiente().passaros;
  ok(teste.passaroAgora() === passaros0 + 1, `passaroAgora() trina uma vez (passaros ${passaros0} -> ${passaros0 + 1})`);
  const passaroForcado = teste.estadoAmbiente().proximaPassaro;
  ok(passaroForcado >= SONS_DIA.passaroMin && passaroForcado <= SONS_DIA.passaroMax,
    `próximo trinado sorteado em ${passaroForcado && passaroForcado.toFixed(1)}s (faixa ${SONS_DIA.passaroMin}–${SONS_DIA.passaroMax}s)`);
  // a pausa congela a manhã: os grilos continuam calados e o relógio do pássaro para
  elementos['btn-pausa'].onclick();
  const aPausaDia = teste.estadoAmbiente();
  ok(!!aPausaDia && !aPausaDia.ativo && aPausaDia.grilos === 0,
    `na pausa do dia os grilos continuam calados (grilos=${aPausaDia && aPausaDia.grilos})`);
  const passaroPausa0 = teste.estadoAmbiente().proximaPassaro;
  const passarosPausa0 = teste.estadoAmbiente().passaros;
  rodarFrames(30);
  ok(teste.estadoAmbiente().proximaPassaro === passaroPausa0 && teste.estadoAmbiente().passaros === passarosPausa0,
    `nenhum trinado na pausa do dia (próximo ${passaroPausa0 && passaroPausa0.toFixed(1)}s, passaros ${passarosPausa0})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  const passaroVolta0 = teste.estadoAmbiente().proximaPassaro;
  rodarFrames(60);
  const passaroVolta1 = teste.estadoAmbiente().proximaPassaro;
  ok(passaroVolta1 < passaroVolta0 && (passaroVolta0 - passaroVolta1) > 1 && (passaroVolta0 - passaroVolta1) < 3,
    `ao retomar o dia, o relógio do pássaro anda de novo (${passaroVolta0 && passaroVolta0.toFixed(1)}s -> ${passaroVolta1 && passaroVolta1.toFixed(1)}s em ~1,9s)`);
  // sons desligados no dia: o trinado não conta e o relógio congela
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons no dia');
  rodarFrames(10);
  const aOffDia = teste.estadoAmbiente();
  ok(!!aOffDia && !aOffDia.ativo && aOffDia.grilos === 0 && !aOffDia.sonsLigados,
    `com sons off no dia, nada canta (grilos=${aOffDia && aOffDia.grilos})`);
  const passarosOff0 = teste.estadoAmbiente().passaros;
  const passaroOff0 = teste.estadoAmbiente().proximaPassaro;
  ok(teste.passaroAgora() === passarosOff0, `com sons off, o trinado forçado não conta (passaros ${passarosOff0})`);
  rodarFrames(30);
  ok(teste.estadoAmbiente().proximaPassaro === passaroOff0,
    `com sons off, o relógio do pássaro congela (próximo ${passaroOff0 && passaroOff0.toFixed(1)}s)`);
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo no dia');
  const passarosOn0 = teste.estadoAmbiente().passaros;
  ok(teste.passaroAgora() === passarosOn0 + 1, `ao ligar os sons, o trinado volta a contar (passaros ${passarosOn0} -> ${passarosOn0 + 1})`);
  // sem música no dia, nem o acorde conta — mas o tema continua sendo o da manhã
  // (tudo aqui dentro do dia: novaNoite a partir do dia deixaria emDia=true,
  // porque só encerrarDiaVisual() baixa a bandeira do dia)
  ok(teste.definirMusica(false) === false, 'definirMusica(false) desliga a música no dia');
  const acordesOffDia0 = teste.estadoMusica().acordes;
  teste.acordeAgora();
  ok(teste.estadoMusica().acordes === acordesOffDia0,
    `sem música no dia, sem acorde (acordes ${acordesOffDia0} -> ${teste.estadoMusica().acordes})`);
  ok(teste.definirMusicaDia().noite === 'dia',
    'o tema do dia troca mesmo com a música off (só o estado muda)');
  ok(teste.definirMusica(true) === true, 'definirMusica(true) liga a música de novo no dia');
  teste.acordeAgora();
  ok(teste.estadoMusica().acordes === acordesOffDia0 + 1,
    `a música volta no tema do dia (acordes ${acordesOffDia0} -> ${teste.estadoMusica().acordes})`);
  // sair do dia: COMEÇAR A NOITE põe o sol (3,5s) e só então começa a
  // Noite 2 — tema de chuva, grilos de volta, coruja de volta.
  ok(teste.estadoMusica().noite === 'dia', 'o dia continua com o tema da manhã antes de sair');
  document.getElementById('btn-dia-noite').click();
  esperarEntardecer();
  const mN2 = teste.estadoMusica();
  ok(mN2.noite === 2 && mN2.raiz === 196 && mN2.intervalo === 4600,
    `COMEÇAR A NOITE volta ao tema da Noite 2 (noite ${mN2.noite}, raiz ${mN2.raiz}, intervalo ${mN2.intervalo}ms)`);
  const aN2 = teste.estadoAmbiente();
  ok(!!aN2 && aN2.grilos === SONS_NOITE.grilosVolume * SONS_NOITE.grilosChuva,
    `na Noite 2, os grilos voltam mais baixos na chuva (grilos=${aN2 && aN2.grilos}, esperado ${SONS_NOITE.grilosVolume * SONS_NOITE.grilosChuva})`);
  // 🎁 o contador de entregas volta com a noite: o dia o esconde e a
  // noite tem que trazê-lo de volta (sem isso, depois de um dia ele
  // sumia para o resto da campanha — o ramo do dia põe display none e
  // o da noite só trocava o texto)
  ok(elementos['hud-entregas'].style.display !== 'none' && String(elementos['hud-entregas'].textContent).includes('🎁'),
    `na Noite 2, o contador de entregas voltou (display="${elementos['hud-entregas'].style.display}", texto="${elementos['hud-entregas'].textContent}")`);
  const corujasN2 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora() === corujasN2 + 1, `na Noite 2, a coruja volta a piar (corujas ${corujasN2} -> ${corujasN2 + 1})`);
  // voltar ao menu volta ao tema de casa — o tema do dia não vaza para o menu
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const mMenuDia = teste.estadoMusica();
  ok(mMenuDia.noite === 1 && mMenuDia.raiz === 220 && mMenuDia.nome === 'Primeira Noite',
    `menu: tema de casa (noite ${mMenuDia.noite}, raiz ${mMenuDia.raiz}, "${mMenuDia.nome}")`);
  // regressão: o som do dia não cria mesh nenhuma
  let meshesDia = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesDia++; });
  ok(meshesDia < 900, `meshes na cena com o som do dia: ${meshesDia} (< 900)`);
  // HTML bate com o JS novo (standalones e ajuda)
  const htmlDia = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlDia.includes('os pássaros cantam') && htmlDia.includes('Manhã no Bairro'),
    'index.html explica o som do dia no menu (pássaros + tema da manhã)');
  const stDia = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  ok(stDia.includes('Manhã no Bairro') && stDia.includes('SONS_DIA') && stDia.includes('tocarPassaro') && stDia.includes('definirMusicaDia'),
    'standalone.html tem o tema e os pássaros do dia');
  const stOffDia = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stOffDia.includes('Manhã no Bairro') && stOffDia.includes('SONS_DIA') && stOffDia.includes('tocarPassaro') && stOffDia.includes('definirMusicaDia'),
    'standalone-offline.html tem o tema e os pássaros do dia');
}

// ---------- ☁️🐦 O céu do dia tem vida: nuvens brancas e bando de pássaros ----------
// A Fase 5, fatia 2: a manhã ganhou som no ciclo anterior e o céu
// continua vazio — o mesmo gradiente azul, o sol fixo e as 9 nuvens da
// noite (azul-pálido 0xdfe8ff a 0,55, desenhadas para o céu escuro: de
// dia, contra o azul claro, elas somem). Agora, de dia, as nuvens ficam
// brancas e quentes (o MESMO material, só a cor e a opacidade mudam — 0
// meshes novas) e um bando de pássaros cruza o céu: o corpo do canto
// que o jogador ouve desde a fatia 1 (o mesmo padrão da coruja: o som
// ganha uma fonte visível no mundo). O bando voa em formação solta (o
// líder manda, as outras seguem com desvios fixos), balança de leve,
// bate as asas trocando duas texturas de canvas e some nas bordas do
// céu (fade) antes de recomeçar do outro lado. Só existe de dia: à
// noite e no menu os pássaros se escondem e as nuvens voltam ao
// azul-pálido. Tempo do teste: cada frame vale ~32ms (ver a seção da
// música), então rodarFrames(60) são ~1,9s de jogo.
ok(!!DIA.passaros, 'config DIA.passaros existe em sonhos.js');
ok(!!DIA.passaros && DIA.passaros.quantidade === 4 && DIA.passaros.altura[0] === 30 && DIA.passaros.altura[1] === 42 && DIA.passaros.velocidade[0] === 6 && DIA.passaros.velocidade[1] === 9,
  `DIA.passaros: bando de ${DIA.passaros && DIA.passaros.quantidade} pássaros, altura ${DIA.passaros && DIA.passaros.altura.join('–')}u, travessia ${DIA.passaros && DIA.passaros.velocidade.join('–')} u/s`);
ok(!!DIA.passaros && DIA.passaros.cor === '#3a3348' && DIA.passaros.escala === 2.2 && DIA.passaros.baterAsas === 0.28 && DIA.passaros.margemSome === 12 && DIA.passaros.limiteX === 100,
  `DIA.passaros: silhueta ${DIA.passaros && DIA.passaros.cor}, escala ${DIA.passaros && DIA.passaros.escala}, asa a cada ${DIA.passaros && DIA.passaros.baterAsas}s, fade ${DIA.passaros && DIA.passaros.margemSome}u, travessia ±${DIA.passaros && DIA.passaros.limiteX}u`);
ok(!!DIA.nuvens && DIA.nuvens.dia.cor === 0xffffff && DIA.nuvens.dia.opacidade === 0.9 && DIA.nuvens.noite.cor === 0xdfe8ff && DIA.nuvens.noite.opacidade === 0.55,
  'DIA.nuvens: brancas e opacas de dia (0xffffff/0,9), azul-pálidas à noite (0xdfe8ff/0,55)');
if (teste) {
  // à noite, antes do dia: os pássaros estão escondidos e as nuvens são as da noite
  const pNoite0 = teste.estadoPassarosDia();
  ok(!!pNoite0 && pNoite0.quantidade === 4 && pNoite0.visiveis === 0,
    `à noite, o bando existe mas está escondido (${pNoite0 && pNoite0.visiveis}/${pNoite0 && pNoite0.quantidade} visíveis)`);
  const nNoite0 = teste.estadoDia().nuvens;
  ok(!!nNoite0 && nNoite0.cor === '#dfe8ff' && nNoite0.opacidade === 0.55,
    `à noite, as nuvens são as da noite (cor ${nNoite0 && nNoite0.cor}, opacidade ${nNoite0 && nNoite0.opacidade})`);
  // entrar no dia pelo caminho do jogador: Noite 1 → 3 entregas → resumo → VER O DIA
  teste.novaNoite(1);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  const pDia0 = teste.estadoPassarosDia();
  ok(!!pDia0 && pDia0.visiveis === 4 && pDia0.quantidade === 4,
    `no dia, o bando aparece (${pDia0 && pDia0.visiveis}/${pDia0 && pDia0.quantidade} visíveis)`);
  const nDia0 = teste.estadoDia().nuvens;
  ok(!!nDia0 && nDia0.cor === '#ffffff' && nDia0.opacidade === 0.9,
    `no dia, as nuvens ficam brancas e opacas (cor ${nDia0 && nDia0.cor}, opacidade ${nDia0 && nDia0.opacidade})`);
  // o bando voa: o líder avança com a travessia (vel 6–9 u/s, ~32ms por frame)
  const xCeu0 = teste.estadoPassarosDia().liderX;
  const velCeu0 = teste.estadoPassarosDia().vel;
  rodarFrames(60);
  const xCeu1 = teste.estadoPassarosDia().liderX;
  ok(xCeu1 > xCeu0 + 3, `o bando voa: líder ${xCeu0.toFixed(1)} -> ${xCeu1.toFixed(1)}u em ~1,9s (vel ${velCeu0.toFixed(1)} u/s)`);
  rodarFrames(120);
  const xCeu2 = teste.estadoPassarosDia().liderX;
  ok(xCeu2 > xCeu1 + 10, `o bando continua voando: líder ${xCeu1.toFixed(1)} -> ${xCeu2.toFixed(1)}u em ~3,8s`);
  // as asas batem: as trocas de textura contam (4 aves, ~1 batida a cada 0,28s por ave)
  const trocasCeu0 = teste.estadoPassarosDia().trocasAsa;
  rodarFrames(60);
  const trocasCeu1 = teste.estadoPassarosDia().trocasAsa;
  ok(trocasCeu1 > trocasCeu0 + 5, `as asas batem: ${trocasCeu0} -> ${trocasCeu1} trocas em ~1,9s`);
  // o fade das bordas: perto do fim da travessia o líder some aos poucos (opacidade < 1)
  teste.moverPassarosDia(95);
  rodarFrames(3);
  const opBorda = teste.estadoPassarosDia().opacidade;
  ok(opBorda !== null && opBorda < 1 && opBorda > 0,
    `na borda do céu o bando some aos poucos (opacidade ${opBorda && opBorda.toFixed(2)})`);
  // o teleporte: ao cruzar o limite o bando recomeça do outro lado, sem pulo visível
  teste.moverPassarosDia(99.5);
  rodarFrames(10);
  const xVolta = teste.estadoPassarosDia().liderX;
  ok(xVolta < -90 && xVolta > -100,
    `ao cruzar o limite, o bando recomeça do outro lado (líder ${xVolta.toFixed(1)}u)`);
  rodarFrames(120);
  const opVolta = teste.estadoPassarosDia().opacidade;
  ok(opVolta === 1, `de volta ao céu aberto, o bando está inteiro (opacidade ${opVolta})`);
  // a pausa congela o bando: nem o líder nem as asas andam
  elementos['btn-pausa'].onclick();
  const xPausa0 = teste.estadoPassarosDia().liderX;
  const trocasPausa0 = teste.estadoPassarosDia().trocasAsa;
  rodarFrames(30);
  ok(teste.estadoPassarosDia().liderX === xPausa0 && teste.estadoPassarosDia().trocasAsa === trocasPausa0,
    `na pausa do dia o bando congela (líder ${xPausa0.toFixed(1)}u, trocas ${trocasPausa0})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(10);
  ok(teste.estadoPassarosDia().liderX > xPausa0,
    `ao retomar o dia, o bando voa de novo (líder ${xPausa0.toFixed(1)} -> ${teste.estadoPassarosDia().liderX.toFixed(1)}u)`);
  // sair do dia: COMEÇAR A NOITE põe o sol (3,5s) e só então começa a
  // Noite 2 — os pássaros se escondem e as nuvens voltam.
  document.getElementById('btn-dia-noite').click();
  esperarEntardecer();
  const pN2 = teste.estadoPassarosDia();
  ok(!!pN2 && pN2.visiveis === 0, `na Noite 2, o bando se esconde (${pN2 && pN2.visiveis} visíveis)`);
  const nN2 = teste.estadoDia().nuvens;
  ok(!!nN2 && nN2.cor === '#dfe8ff' && nN2.opacidade === 0.55,
    `na Noite 2, as nuvens voltam às da noite (cor ${nN2 && nN2.cor}, opacidade ${nN2 && nN2.opacidade})`);
  // segundo dia: Noite 2 (5 entregas) → resumo → VER O DIA → MENU pelo botão da pausa
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  ok(teste.estadoPassarosDia().visiveis === 4, 'no segundo dia, o bando aparece de novo');
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const pMenu = teste.estadoPassarosDia();
  ok(!!pMenu && pMenu.visiveis === 0, `no menu, o bando se esconde (${pMenu && pMenu.visiveis} visíveis)`);
  const nMenu = teste.estadoDia().nuvens;
  ok(!!nMenu && nMenu.cor === '#dfe8ff' && nMenu.opacidade === 0.55,
    `no menu, as nuvens são as da noite (cor ${nMenu && nMenu.cor}, opacidade ${nMenu && nMenu.opacidade})`);
  // regressão: o céu do dia não cria mesh nenhuma (os pássaros são sprites)
  let meshesCeuDia = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesCeuDia++; });
  ok(meshesCeuDia < 900, `meshes na cena com o céu do dia: ${meshesCeuDia} (< 900)`);
  // HTML bate com o JS novo (standalones e ajuda)
  const htmlCeuDia = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlCeuDia.includes('cruzam o céu em bando') && htmlCeuDia.includes('nuvens ficam brancas ao sol'),
    'index.html explica o céu do dia no menu (bando + nuvens brancas)');
  const stCeuDia = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  ok(stCeuDia.includes('DIA.passaros') && stCeuDia.includes('criarPassarosDia') && stCeuDia.includes('aplicarNuvensDia') && stCeuDia.includes('atualizarPassarosDia'),
    'standalone.html tem o bando e as nuvens do dia');
  const stOffCeuDia = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stOffCeuDia.includes('DIA.passaros') && stOffCeuDia.includes('criarPassarosDia') && stOffCeuDia.includes('aplicarNuvensDia') && stOffCeuDia.includes('atualizarPassarosDia'),
    'standalone-offline.html tem o bando e as nuvens do dia');
}

// ---------- 🌅🌇 Amanhecer e entardecer — o ciclo visual dia/noite completo (Fase 5, fatia 3, 2026-12-08) ----------
// O dia nascia com o sol já alto e fixo (o céu descia da alvorada em 2s)
// e a saída do dia era um corte instantâneo de azul para índigo — o sol
// nunca nascia nem se punha. Agora o sol NASCE ao entrar no dia (sobe do
// horizonte leste em 6s, laranja e grande, enquanto o céu desce da
// alvorada ao azul do dia) e se PÕE ao sair (desce para o horizonte
// oeste em 3,5s, o céu passando pelo entardecer antes da noite). O
// jogador voa durante os dois — são ambiente, não cinemática trancada —
// e a pausa/modo foto congelam os dois, como o resto do jogo.
{
  // config: a paleta do entardecer e os parâmetros das duas transições
  ok(!!VISUAL.ceu.entardecer && VISUAL.ceu.entardecer.topo === 0x2a1b4a && VISUAL.ceu.entardecer.meio === 0x6b2d4e && VISUAL.ceu.entardecer.horizonte === 0xe86a3c,
    'céu do entardecer na tabela VISUAL (zênite azul-violeta, meio vinho, horizonte laranja)');
  ok(!!DIA && DIA.nascerSeg === 6 && DIA.porSolSeg === 3.5 && DIA.porSolFaseCeu === 0.55,
    `DIA: nascer ${DIA && DIA.nascerSeg}s, pôr-do-sol ${DIA && DIA.porSolSeg}s, fase do céu ${DIA && DIA.porSolFaseCeu} (esperado 6, 3.5 e 0.55)`);
  ok(!!DIA && DIA.solNascente && DIA.solNascente.x === 135 && DIA.solNascente.y === 12 && DIA.solPoente && DIA.solPoente.x === -135 && DIA.solPoente.y === 12,
    'o sol nasce no leste (135, 12) e se põe no oeste (-135, 12) — o arco da lua');
  ok(!!DIA && DIA.solCorQuente === 0xff8a3c && DIA.solEscalaHorizonte === 1.35,
    'o sol baixo é laranja e 1,35x maior (como no horizonte de verdade)');
  ok(!!DIA && DIA.nuvemEntardecer && DIA.nuvemEntardecer.cor === 0xffb38a && DIA.nuvemEntardecer.opacidade === 0.85,
    'as nuvens ficam laranja no entardecer (cor 0xffb38a, opacidade 0,85)');
  // canal de cor de '#rrggbb' (0 = r, 1 = g, 2 = b) — as checagens do
  // meio das transições usam faixas, não o hex exato, porque o relógio
  // falso vale ~32ms por frame e o instante da leitura varia
  const canal = (hex, i) => parseInt(String(hex || '').slice(1 + i * 2, 3 + i * 2), 16);
  if (teste) {
    // --- cenário 1: o amanhecer — Noite 1 → dia, o sol sobe do leste ---
    teste.novaNoite(1);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const sol0 = teste.estadoDia().sol;
    ok(!!sol0 && sol0.x > 120 && sol0.y < 25,
      `o sol nasce baixo no leste (x=${sol0 && sol0.x.toFixed(1)}, y=${sol0 && sol0.y.toFixed(1)} — esperado x>120, y<25)`);
    ok(!!sol0 && canal(sol0.cor, 1) < 160 && sol0.escala > 50,
      `o sol nasce laranja e grande (cor=${sol0 && sol0.cor}, escala=${sol0 && sol0.escala.toFixed(1)} — esperado g<160, escala>50)`);
    ok(!!teste.estadoDia() && teste.estadoDia().nascerK0 > 0.9,
      `o nascer mede a alvorada da festa (nascerK0=${teste.estadoDia().nascerK0.toFixed(2)})`);
    rodarFrames(100);
    const solMeio = teste.estadoDia().sol;
    ok(!!solMeio && solMeio.y > 40 && solMeio.y < 110 && solMeio.x > 90 && solMeio.x < 120,
      `no meio do nascer o sol já subiu (x=${solMeio && solMeio.x.toFixed(1)}, y=${solMeio && solMeio.y.toFixed(1)})`);
    ok(!!solMeio && canal(solMeio.cor, 1) > 160 && canal(solMeio.cor, 1) < 200 && solMeio.escala > 44 && solMeio.escala < 54,
      `no meio do nascer o sol esquenta e encolhe (cor=${solMeio && solMeio.cor}, escala=${solMeio && solMeio.escala.toFixed(1)})`);
    rodarFrames(250);
    const solFim = teste.estadoDia().sol;
    const dNascer = teste.estadoDia();
    ok(!!solFim && Math.abs(solFim.x - 80) < 0.5 && Math.abs(solFim.y - 130) < 0.5 && Math.abs(solFim.z + 60) < 0.5,
      `o sol chegou no lugar dele (x=${solFim && solFim.x.toFixed(1)}, y=${solFim && solFim.y.toFixed(1)}, z=${solFim && solFim.z.toFixed(1)})`);
    ok(!!solFim && solFim.cor === '#ffd76a' && Math.abs(solFim.escala - 42) < 0.01,
      `o sol nascido é dourado e do tamanho do dia (cor=${solFim && solFim.cor}, escala=${solFim && solFim.escala})`);
    ok(!!dNascer && dNascer.kCeu === 0 && dNascer.nascerK0 === 0,
      `o nascer terminou (kCeu=${dNascer && dNascer.kCeu}, nascerK0=${dNascer && dNascer.nascerK0})`);
    // --- cenário 2: o entardecer — COMEÇAR A NOITE põe o sol antes da Noite 2 ---
    const msgsAntes = diarioMsg.length;
    document.getElementById('btn-dia-noite').click();
    rodarFrames(3);
    const ent0 = teste.estadoDia();
    ok(!!ent0 && ent0.entardecerAtivo && ent0.entardecerK > 0 && ent0.entardecerK < 0.1,
      `o pôr-do-sol começou (ativo=${ent0 && ent0.entardecerAtivo}, k=${ent0 && ent0.entardecerK.toFixed(3)})`);
    ok(diarioMsg.slice(msgsAntes).some(m => m.texto.includes('sol se põe')),
      'a mensagem conta o pôr-do-sol ("O sol se põe sobre o bairro…")');
    ok(!!ent0 && ent0.barraDia === 'none', 'a barra do dia some no pôr-do-sol (sem 2º toque)');
    rodarFrames(30);
    const solPor1 = teste.estadoDia().sol;
    const ceuPor1 = teste.estadoDia().ceu;
    ok(!!solPor1 && solPor1.y < 125 && solPor1.y > 50 && solPor1.x < 60 && solPor1.x > -50,
      `no meio do pôr-do-sol o sol já desceu (x=${solPor1 && solPor1.x.toFixed(1)}, y=${solPor1 && solPor1.y.toFixed(1)})`);
    ok(!!solPor1 && solPor1.cor !== '#ffd76a' && solPor1.escala > 42,
      `o sol que se põe fica laranja e cresce (cor=${solPor1 && solPor1.cor}, escala=${solPor1 && solPor1.escala.toFixed(1)})`);
    ok(!!ceuPor1 && canal(ceuPor1.horizonte, 1) > 100 && canal(ceuPor1.horizonte, 1) < 217 && canal(ceuPor1.topo, 0) >= 0x2a && canal(ceuPor1.topo, 0) < 0x4f,
      `o céu esquenta no entardecer (horizonte=${ceuPor1 && ceuPor1.horizonte}, topo=${ceuPor1 && ceuPor1.topo} — o da noite seria #3a2a4a/#0b1030)`);
    ok(!!teste.estadoDia() && teste.estadoDia().estrelasA === 0,
      'na 1ª metade do pôr-do-sol as estrelas ainda estão apagadas');
    ok(!!teste.estadoDia() && teste.estadoDia().luzAmb > 0.8 && teste.estadoDia().luzAmb < 1.1,
      `a luz ambiente desce com o sol (luzAmb=${teste.estadoDia().luzAmb.toFixed(2)} — a da noite seria ~0,65)`);
    // o 2º toque no COMEÇAR A NOITE não recomeça o pôr-do-sol: 90 frames
    // depois do 2º toque a noite já começou (se recomeçasse, faltariam
    // ~0,6s e o dia continuaria)
    document.getElementById('btn-dia-noite').click();
    rodarFrames(90);
    const entFim = teste.estadoDia();
    ok(!!entFim && !entFim.emDia && !entFim.entardecerAtivo,
      'o 2º toque não recomeçou o pôr-do-sol — a noite começou no prazo');
    ok(!!entFim && !entFim.solVisivel && entFim.luaVisivel,
      'na Noite 2 o sol sumiu e a lua voltou');
    ok(!!entFim && entFim.nuvens && entFim.nuvens.cor === '#dfe8ff' && entFim.nuvens.opacidade === 0.55,
      `na Noite 2 as nuvens voltaram às da noite (cor=${entFim && entFim.nuvens && entFim.nuvens.cor})`);
    ok(!!entFim && entFim.ceu && entFim.ceu.topo === '#0b1030',
      `na Noite 2 o céu é o da noite (topo=${entFim && entFim.ceu && entFim.ceu.topo})`);
    ok(!!entFim && entFim.luzLua && entFim.luzLua.cor === '#bdd7ff' && entFim.luzLua.intensidade < 1.1,
      `a luz voltou a ser lua (cor=${entFim && entFim.luzLua && entFim.luzLua.cor}, intensidade=${entFim && entFim.luzLua && entFim.luzLua.intensidade})`);
    // --- cenário 3: sair para o menu no meio do pôr-do-sol não prende o flag ---
    // Noite 2 → dia 2 → pôr-do-sol → pausa → MENU: o encerrarDiaVisual
    // tem que matar o entardecer, senão o flag ficaria preso e o ramo
    // das estrelas da noite leria um entardecerK congelado.
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    document.getElementById('btn-fim-dia').click();
    rodarFrames(250); // o sol do dia 2 nasce inteiro antes do pôr-do-sol
    document.getElementById('btn-dia-noite').click();
    rodarFrames(20);
    ok(!!teste.estadoDia() && teste.estadoDia().entardecerAtivo, 'o pôr-do-sol do dia 2 começou');
    elementos['btn-pausa'].onclick();
    elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
    elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
    rodarFrames(5);
    const entMenu = teste.estadoDia();
    ok(!!entMenu && !entMenu.emDia && !entMenu.entardecerAtivo && entMenu.entardecerK === 0,
      `no menu o entardecer morreu (emDia=${entMenu && entMenu.emDia}, ativo=${entMenu && entMenu.entardecerAtivo}, k=${entMenu && entMenu.entardecerK})`);
    ok(!!entMenu && entMenu.ceu && entMenu.ceu.topo === '#0b1030' && !entMenu.solVisivel,
      'no menu o céu é o da noite e o sol sumiu');
    ok(!!entMenu && entMenu.estrelasA > 0,
      `no menu as estrelas piscam de novo (estrelasA=${entMenu && entMenu.estrelasA.toFixed(2)})`);
    // --- cenário 4: a pausa congela o pôr-do-sol e a retomada continua ---
    // Noite 3 → dia 3 → pôr-do-sol → pausa (k e sol congelados) → retomar
    // → a noite começa no prazo.
    teste.novaNoite(3);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 6; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    document.getElementById('btn-fim-dia').click();
    rodarFrames(250); // o sol do dia 3 nasce inteiro antes do pôr-do-sol
    document.getElementById('btn-dia-noite').click();
    rodarFrames(30);
    const kPausa0 = teste.estadoDia().entardecerK;
    const solPausa0 = teste.estadoDia().sol;
    elementos['btn-pausa'].onclick();
    rodarFrames(30);
    ok(!!teste.estadoDia() && teste.estadoDia().entardecerK === kPausa0,
      `na pausa o pôr-do-sol congela (k=${teste.estadoDia().entardecerK.toFixed(3)}, antes ${kPausa0.toFixed(3)})`);
    ok(!!teste.estadoDia() && !!solPausa0 && teste.estadoDia().sol.y === solPausa0.y && teste.estadoDia().sol.x === solPausa0.x,
      'na pausa o sol congela junto');
    elementos['btn-pausa-continuar'].onclick();
    for (let i = 0; i < 20 && teste.estadoDia().emDia; i++) rodarFrames(10);
    rodarFrames(10);
    const entNoite4 = teste.estadoDia();
    ok(!!entNoite4 && !entNoite4.emDia && !entNoite4.entardecerAtivo && entNoite4.pedidos === 8,
      `depois da retomada a Noite 4 começou (pedidos=${entNoite4 && entNoite4.pedidos})`);
    ok(!!entNoite4 && !entNoite4.solVisivel && entNoite4.luaVisivel,
      'na Noite 4 o sol sumiu e a lua voltou');
    // regressão: o ciclo não soma meshes (o sol é o mesmo sprite, o céu
    // é o mesmo domo) e os standalones e a ajuda carregam a regra
    let meshesCeu = 0;
    ultimaCena.traverse(o => { if (o.isMesh) meshesCeu++; });
    ok(meshesCeu < 900, `meshes na cena com o amanhecer/entardecer: ${meshesCeu} (< 900)`);
    const htmlCeu = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
    ok(htmlCeu.includes('se põe no oeste') && htmlCeu.includes('fica laranja no entardecer'),
      'index.html explica o nascer e o pôr-do-sol no menu');
    const stCeu = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
    ok(stCeu.includes('atualizarEntardecer') && stCeu.includes('entardecer') && stCeu.includes('nascerSeg: 6'),
      'standalone.html tem o amanhecer e o entardecer');
    const stOffCeu = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
    ok(stOffCeu.includes('atualizarEntardecer') && stOffCeu.includes('entardecer') && stOffCeu.includes('nascerSeg: 6'),
      'standalone-offline.html tem o amanhecer e o entardecer');
  }
}

// ---------- ⚡ Trovão distante nas noites de chuva: o clarão vem primeiro, o estrondo depois ----------
// Pesquisa (bgm.cotorano.com "Weather Ambience in Games": trovão
// distante = one-shots a cada 15–60s, com cauda grave longa; o clarão
// vem antes do som, com atraso de ~1s para perto e mais para longe;
// NexusMods Night City Thunderstorms: intervalos irregulares, nunca o
// mesmo som duas vezes seguidas): nas noites de chuva (2–4 e Infinita)
// um relâmpago distante ilumina o horizonte e 1–3s depois um trovão
// grave rola por baixo da chuva. Fotossensibilidade: o clarão é um
// levantamento SUAVE do céu (dois pulsos lentos, pico modesto, mais no
// horizonte) — nunca tela branca, nunca estrobo. Tempo do teste: cada
// frame vale ~32ms (ver a seção da música), então rodarFrames(30) são
// ~1s de jogo; o clarão dura 0,9s (~28 frames) e o estrondo chega em
// 1–3s (~31–94 frames).
ok(!!TROVAO, 'config TROVAO existe em sonhos.js');
ok(!!TROVAO && TROVAO.intervaloMin === 25 && TROVAO.intervaloMax === 60 && TROVAO.intervaloMin < TROVAO.intervaloMax,
  `TROVAO: intervalo irregular ${TROVAO && TROVAO.intervaloMin}–${TROVAO && TROVAO.intervaloMax}s (nunca metrônomo)`);
ok(!!TROVAO && TROVAO.primeiroMin === 12 && TROVAO.primeiroMax === 30,
  `TROVAO: primeiro trovão ${TROVAO && TROVAO.primeiroMin}–${TROVAO && TROVAO.primeiroMax}s depois do início da noite`);
ok(!!TROVAO && TROVAO.atrasoSomMin === 1 && TROVAO.atrasoSomMax === 3,
  `TROVAO: o estrondo chega ${TROVAO && TROVAO.atrasoSomMin}–${TROVAO && TROVAO.atrasoSomMax}s depois do clarão (a luz viaja mais rápido que o som)`);
ok(!!TROVAO && TROVAO.duracaoSom === 2.5 && TROVAO.volume === 0.22,
  `TROVAO: estrondo grave e longo (cauda ${TROVAO && TROVAO.duracaoSom}s, volume ${TROVAO && TROVAO.volume})`);
ok(!!TROVAO && TROVAO.horizonte === 0.45 && TROVAO.meio === 0.25 && TROVAO.topo === 0.12 && TROVAO.flashDuracao === 0.9,
  `TROVAO: clarão suave e distante (horizonte ${TROVAO && TROVAO.horizonte} > meio ${TROVAO && TROVAO.meio} > topo ${TROVAO && TROVAO.topo}, ${TROVAO && TROVAO.flashDuracao}s — sem estrobo)`);
if (teste) {
  // o contador de trovões é da sessão inteira (não zera por noite) e
  // um trovão natural pode ter rolado numa seção anterior com chuva —
  // por isso a seção mede deltas a partir da base, nunca o zero absoluto
  const trovoesBase = teste.estadoTrovao().trovoes;
  // Noite 1, céu limpo: sem chuva não há trovão — forçar não faz nada
  teste.novaNoite(1);
  rodarFrames(3);
  const tN1 = teste.estadoTrovao();
  ok(!!tN1 && !tN1.chovendo && !tN1.flashAtivo && tN1.nivel === 0 && tN1.trovoes === trovoesBase,
    `Noite 1 (seca): sem trovão (chovendo=${tN1 && tN1.chovendo}, nivel=${tN1 && tN1.nivel})`);
  ok(teste.forcarTrovao() === false, 'Noite 1: forcarTrovao() não faz nada sem chuva');
  rodarFrames(30);
  ok(!teste.estadoTrovao().flashAtivo && teste.estadoTrovao().trovoes === trovoesBase,
    'Noite 1: nenhum clarão nem estrondo depois de ~1s de voo');
  // Noite 2, com chuva: a noite nova agenda o primeiro trovão em 12–30s
  teste.novaNoite(2);
  rodarFrames(3);
  const tN2 = teste.estadoTrovao();
  ok(!!tN2 && tN2.chovendo && tN2.proximoEm >= TROVAO.primeiroMin - 0.5 && tN2.proximoEm <= TROVAO.primeiroMax,
    `Noite 2: primeiro trovão agendado em ${tN2 && tN2.proximoEm.toFixed(1)}s (faixa ${TROVAO.primeiroMin}–${TROVAO.primeiroMax}s)`);
  // o clarão: força um trovão e o céu clareia — o horizonte levanta
  // mais que o meio, e a luz ambiente sobe junto (tudo volta ao normal
  // quando o clarão acaba, sem acumular de um frame para o outro)
  const ceuAntes = teste.estadoCeu();
  ok(teste.forcarTrovao() === true, 'Noite 2: forcarTrovao() dispara o clarão');
  rodarFrames(4);
  const tClarao = teste.estadoTrovao();
  ok(!!tClarao && tClarao.flashAtivo && tClarao.nivel > 0 && tClarao.nivel <= 1,
    `clarão ativo (nivel=${tClarao && tClarao.nivel.toFixed(2)})`);
  const ceuClarao = teste.estadoCeu();
  ok(!!ceuClarao && ceuClarao.ceuHorizonte !== ceuAntes.ceuHorizonte,
    `o horizonte clareia no clarão (${ceuAntes.ceuHorizonte} -> ${ceuClarao.ceuHorizonte})`);
  ok(!!ceuClarao && ceuClarao.luzAmbiente > ceuAntes.luzAmbiente,
    `a luz ambiente sobe no clarão (${ceuAntes.luzAmbiente} -> ${ceuClarao.luzAmbiente})`);
  // o estrondo chega depois do clarão: espera até 4s (o atraso máximo
  // é 3s) e o contador cresce exatamente 1 — o clarão já acabou quando
  // o som chega (a luz viaja mais rápido que o som)
  const trovoes0 = teste.estadoTrovao().trovoes;
  let esperou = 0;
  while (teste.estadoTrovao().trovoes === trovoes0 && esperou < 130) { rodarFrames(10); esperou += 10; }
  ok(teste.estadoTrovao().trovoes === trovoes0 + 1,
    `o estrondo chega depois do clarão (trovoes ${trovoes0} -> ${trovoes0 + 1} em ~${(esperou * 0.032).toFixed(1)}s)`);
  ok(!teste.estadoTrovao().flashAtivo && teste.estadoTrovao().nivel === 0,
    'quando o estrondo chega, o clarão já apagou');
  // o clarão é temporário: o céu volta à cor base depois dele
  const ceuDepois = teste.estadoCeu();
  ok(!!ceuDepois && ceuDepois.ceuHorizonte === ceuAntes.ceuHorizonte,
    `o céu volta ao normal depois do trovão (${ceuDepois.ceuHorizonte})`);
  // sons desligados: o clarão continua (é visual), mas o estrondo não conta
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  ok(teste.forcarTrovao() === true, 'com sons off, o clarão ainda dispara');
  rodarFrames(4);
  ok(teste.estadoTrovao().nivel > 0, `com sons off, o clarão continua visual (nivel=${teste.estadoTrovao().nivel.toFixed(2)})`);
  const trovoesOff0 = teste.estadoTrovao().trovoes;
  let esperouOff = 0;
  while (esperouOff < 120) { rodarFrames(10); esperouOff += 10; }
  ok(teste.estadoTrovao().trovoes === trovoesOff0,
    `com sons off, o estrondo não conta (trovoes ${trovoesOff0})`);
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // a pausa congela o trovão: o clarão fica parado no nível e o
  // estrondo não chega enquanto pausado; ao retomar, tudo continua
  ok(teste.forcarTrovao() === true, 'força outro trovão para testar a pausa');
  rodarFrames(4);
  const nivelPausa0 = teste.estadoTrovao().nivel;
  ok(nivelPausa0 > 0, `clarão ativo antes da pausa (nivel=${nivelPausa0.toFixed(2)})`);
  elementos['btn-pausa'].onclick();
  const trovoesPausa0 = teste.estadoTrovao().trovoes;
  rodarFrames(30);
  ok(teste.estadoTrovao().nivel === nivelPausa0 && teste.estadoTrovao().trovoes === trovoesPausa0,
    `na pausa o clarão congela (nivel=${teste.estadoTrovao().nivel.toFixed(2)}) e o estrondo não chega`);
  elementos['btn-pausa-continuar'].onclick();
  let esperouVolta = 0;
  while (teste.estadoTrovao().trovoes === trovoesPausa0 && esperouVolta < 130) { rodarFrames(10); esperouVolta += 10; }
  ok(teste.estadoTrovao().trovoes === trovoesPausa0 + 1,
    `ao retomar, o estrondo chega (trovoes ${trovoesPausa0} -> ${trovoesPausa0 + 1})`);
  // voltar ao menu apaga o clarão e zera o relógio: o menu não tem trovão
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const tMenu = teste.estadoTrovao();
  ok(!!tMenu && !tMenu.flashAtivo && tMenu.nivel === 0 && tMenu.somEm === -1,
    `menu: sem clarão nem estrondo pendente (nivel=${tMenu && tMenu.nivel}, somEm=${tMenu && tMenu.somEm})`);
  const trovoesMenu0 = teste.estadoTrovao().trovoes;
  rodarFrames(10);
  ok(teste.estadoTrovao().trovoes === trovoesMenu0,
    `menu: nenhum trovão no menu (trovoes ${trovoesMenu0})`);
  // regressão: o trovão não cria mesh nenhuma
  let meshesTrovao = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesTrovao++; });
  ok(meshesTrovao < 900, `meshes na cena com o trovão: ${meshesTrovao} (< 900)`);
}

// ---------- ✨ Orbes de sonho com identidade por tipo: cada sonho brilha do seu jeito ----------
{
  // a tabela cobre os 7 tipos, sem faltar e sem sobrar
  const ids = SONHOS.map(s => s.id).sort();
  ok(!!ORBES && JSON.stringify(Object.keys(ORBES).sort()) === JSON.stringify(ids),
    `ORBES cobre os 7 tipos (${Object.keys(ORBES || {}).sort().join(',')})`);
  // perfis válidos: frequência e amplitude contidas, anel e balanço
  // dentro da faixa, tamanho perto de 1, forma conhecida, inclinação
  // entre quase deitado e quase em pé
  const formas = ['seno', 'duplo', 'cintilar', 'piscar', 'batida', 'saltitar', 'crescer'];
  let perfisOk = true;
  for (const id of ids) {
    const p = ORBES[id];
    if (!p || !(p.freq >= 1 && p.freq <= 5) || !(p.amp > 0 && p.amp <= 0.25)
      || !formas.includes(p.forma) || !(p.anel >= 0.5 && p.anel <= 3)
      || !(p.balanco >= 0.2 && p.balanco <= 0.8) || !(p.tamanho >= 0.85 && p.tamanho <= 1.2)
      || !(p.inclinacao > Math.PI / 3.2 && p.inclinacao < Math.PI / 2)) perfisOk = false;
  }
  ok(perfisOk, 'os 7 perfis de orbe são válidos (freq 1–5, amp ≤ 0,25, anel 0,5–3, balanço 0,2–0,8, tamanho 0,85–1,2)');
  // a onda do pulso fica sempre em [0, 1], qualquer que seja a forma e a fase
  let ondaOk = true;
  for (const f of formas) for (let fase = 0; fase <= Math.PI * 4; fase += 0.25) {
    const v = ondaOrbe(f, fase);
    if (!(v >= 0 && v <= 1)) ondaOk = false;
  }
  ok(ondaOk, 'ondaOrbe fica em [0, 1] para as 7 formas em 2 voltas de fase');
  // o pulso é determinístico: mesmo tipo e mesmo instante dão o mesmo valor
  ok(teste.pulsoOrbe('voar', 0.5) === teste.pulsoOrbe('voar', 0.5), 'pulsoOrbe determinístico (voar, t=0,5)');
  ok(teste.pulsoOrbe('inexistente', 1) === null, 'pulsoOrbe de tipo inexistente devolve null');
  // valores de referência: Voar em t=0 está no meio (seno em 0 → 0,5 → escala 1)
  ok(Math.abs(teste.pulsoOrbe('voar', 0) - 1) < 1e-9, `Voar em t=0: escala ${teste.pulsoOrbe('voar', 0)} (esperado 1)`);
  // Aventura em t=0 está no menor (crescer começa em 0 → escala 1-amp)
  ok(Math.abs(teste.pulsoOrbe('aventura', 0) - (1 - ORBES.aventura.amp)) < 1e-9,
    `Aventura em t=0: escala ${teste.pulsoOrbe('aventura', 0)} (esperado ${1 - ORBES.aventura.amp})`);
  // Tesouro no pico da batida (fase π/2 → t = 1/(4·freq)) está no maior
  const tPico = 1 / (4 * ORBES.tesouro.freq);
  ok(Math.abs(teste.pulsoOrbe('tesouro', tPico) - (1 + ORBES.tesouro.amp)) < 0.01,
    `Tesouro no pico: escala ${teste.pulsoOrbe('tesouro', tPico).toFixed(3)} (esperado ${1 + ORBES.tesouro.amp})`);
  // o pulso fica sempre dentro da faixa do tipo, em 3s de amostras
  let faixaOk = true;
  for (const id of ids) for (let t = 0; t <= 3; t += 0.05) {
    const v = teste.pulsoOrbe(id, t);
    if (!(v >= 1 - ORBES[id].amp - 1e-9 && v <= 1 + ORBES[id].amp + 1e-9)) faixaOk = false;
  }
  ok(faixaOk, 'o pulso dos 7 tipos fica dentro de [1-amp, 1+amp] em 3s de amostras');
  // as 7 assinaturas são distinguíveis: cada par de tipos difere em
  // algum instante da amostra (o jogador reconhece o tipo em 1–2s)
  let paresOk = true, piorPar = null, piorDif = 99;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    let difMax = 0;
    for (let t = 0; t <= 3; t += 0.05) difMax = Math.max(difMax, Math.abs(teste.pulsoOrbe(ids[i], t) - teste.pulsoOrbe(ids[j], t)));
    if (difMax < piorDif) { piorDif = difMax; piorPar = `${ids[i]}/${ids[j]}`; }
    if (difMax < 0.02) paresOk = false;
  }
  ok(paresOk, `os 21 pares de tipos diferem no pulso (pior par ${piorPar}: dif máx ${piorDif.toFixed(3)} >= 0,02)`);
  // no jogo: cada tipo forçado cria um marcador com a identidade dele
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  let identOk = true, identMsg = '';
  for (const id of ids) {
    const alvo = teste.forcarPedido(id);
    const m = teste.estadoMarcador(id);
    const p = ORBES[id];
    const raioEsp = 0.62 * p.tamanho; // Nv.1, sem lapidado: esc = 1
    if (!alvo || !m || m.tipo !== id || m.freq !== p.freq || m.forma !== p.forma
      || m.anel !== p.anel || m.balanco !== p.balanco || m.tamanho !== p.tamanho
      || Math.abs(m.inclinacao - p.inclinacao) > 1e-9 || Math.abs(m.raioOrbe - raioEsp) > 0.001) {
      identOk = false; identMsg = id;
    }
  }
  ok(identOk, `os 7 marcadores carregam a identidade do tipo (falhou em: ${identMsg || 'nenhum'})`);
  // o anel gira no ritmo do tipo: Festa (2,6) gira ~3,7x mais rápido
  // que Tesouro (0,7) em 30 frames — a rotação é medida, não decorada
  teste.forcarPedido('festa');
  const zFesta0 = teste.estadoMarcador('festa').anelZ;
  rodarFrames(30);
  const zFesta = teste.estadoMarcador('festa').anelZ - zFesta0;
  teste.forcarPedido('tesouro');
  const zTes0 = teste.estadoMarcador('tesouro').anelZ;
  rodarFrames(30);
  const zTes = teste.estadoMarcador('tesouro').anelZ - zTes0;
  const razao = zFesta / zTes, razaoEsp = ORBES.festa.anel / ORBES.tesouro.anel;
  ok(zFesta > 1.5 && zTes > 0.3 && Math.abs(razao - razaoEsp) / razaoEsp < 0.3,
    `anel da Festa gira ${razao.toFixed(2)}x o do Tesouro em 30 frames (esperado ${razaoEsp.toFixed(2)}x, ±30%)`);
  // a escala do orbe no jogo fica dentro da faixa do tipo (o loop usa
  // a mesma fórmula do gancho)
  const escTes = teste.estadoMarcador('tesouro').escalaOrbe;
  ok(escTes >= 1 - ORBES.tesouro.amp - 1e-9 && escTes <= 1 + ORBES.tesouro.amp + 1e-9,
    `escala do orbe do Tesouro no jogo: ${escTes.toFixed(3)} (faixa [${1 - ORBES.tesouro.amp}, ${1 + ORBES.tesouro.amp}])`);
  // o dourado e o relâmpago mantêm o pulso próprio deles (não herdam o
  // do tipo): o orbe dourado continua com a base 1,12 e o relâmpago 1,08
  const d = teste.forcarDourado();
  rodarFrames(5);
  const escDour = teste.estadoMarcador(d.pedido.id).escalaOrbe;
  ok(escDour >= 1.12 - 0.18 - 1e-9 && escDour <= 1.12 + 0.18 + 1e-9,
    `orbe dourado pulsa na faixa dele: ${escDour.toFixed(3)} (faixa [0,94, 1,30])`);
  teste.limparDourado();
  const r = teste.forcarRelampago();
  rodarFrames(5);
  const escRel = teste.estadoMarcador(r.pedido.id).escalaOrbe;
  ok(escRel >= 1.08 - 0.22 - 1e-9 && escRel <= 1.08 + 0.22 + 1e-9,
    `orbe relâmpago pulsa na faixa dele: ${escRel.toFixed(3)} (faixa [0,86, 1,30])`);
  teste.limparRelampago();
  // a ajuda do menu ensina o jogador a ler os orbes
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('Cada sonho brilha do seu jeito'),
    'a ajuda do menu explica que cada sonho brilha do seu jeito');
}

// ---------- 🧱 Colisão suave com casas e árvores: o bairro é sólido ----------
// (física/game feel, problema nº 1 da FISICA-GAMEFEEL.md: o personagem
// atravessava casas e árvores — o mundo não reagia ao corpo)
{
  teste.novaNoite(1);
  rodarFrames(3);
  // 🛠️ flake diagnosticado no ciclo dos Sons da noite (2026-12-07):
  // uma Corrente de Sonho nascida por acaso sobre o caminho do teste
  // levanta o jogador por cima do telhado e a parede "não para" ele —
  // o jogo está certo, o cenário é que precisa de céu limpo. Limpar as
  // correntes aqui não tira nada das outras seções: a seção das
  // correntes já rodou e nenhuma seção depois desta lê correntes.
  teste.limparCorrentes();
  const col0 = teste.estadoColisao();
  ok(!!col0, 'gancho estadoColisao exposto');
  ok(!!col0 && col0.colisores === 61, `colisores: ${col0 && col0.colisores} (esperado 61 = 8 caixas + 26 copas + 27 cilindros)`);
  ok(!!col0 && col0.caixas === 8, `caixas de casa: ${col0 && col0.caixas} (esperado 8)`);
  ok(!!col0 && col0.esferas === 26, `esferas de copa: ${col0 && col0.esferas} (esperado 26)`);
  ok(!!col0 && col0.cilindros === 27, `cilindros: ${col0 && col0.cilindros} (esperado 27 = 26 troncos + 1 torreão da Luna)`);
  ok(!!col0 && col0.jogadorRaio === COLISAO.jogadorRaio, `raio do jogador: ${col0 && col0.jogadorRaio} (COLISAO.jogadorRaio)`);
  ok(COLISAO.somMinimo === 4 && COLISAO.somIntervalo === 800, `COLISAO: somMinimo=${COLISAO.somMinimo}, somIntervalo=${COLISAO.somIntervalo}ms`);
  // o topo da caixa segue o telhado: duas-aguas +3,0, inclinado +2,3,
  // plano +2,7, pirâmide/torre +3,7 — voar por cima do telhado é livre
  const topoEsp = { 'duas-aguas': 3.0, inclinado: 2.3, plano: 2.7, piramide: 3.7, torre: 3.7 };
  ok(!!col0 && col0.casas.length === 8 && col0.casas.every(c => Math.abs(c.topo - (c.altura + topoEsp[c.telhado])) < 1e-9),
    `topo da caixa por arquétipo: ${col0 && col0.casas.map(c => `${c.telhado}=${c.topo}`).join(', ')}`);
  ok(!!col0 && col0.arvores.length === 26, `árvores registradas: ${col0 && col0.arvores.length} (esperado 26)`);
  ok(!!col0 && col0.arvores.every(a => a.copa >= 2.1 && a.copa <= 2.9 + 1e-9), 'raio da copa entre 2,1 e 2,9 em todas as árvores');
  // a parede para o jogador: voar de frente para a casa 1 (oeste, parede
  // em x=-19,6) não atravessa — o centro para a 0,9u da parede (x=-20,5)
  const casa1 = col0.casas[1];
  const paredeX = casa1.x - casa1.largura / 2; // -19,6
  const raspAntes = col0.raspoesNoite, somAntes = col0.sonsRaspao;
  teste.moverJogador(-30, 3, -24);
  teste.definirJoy(0, -1); // voa para +x, de frente para a parede oeste
  rodarFrames(90);
  const vParede = teste.estadoVoo();
  ok(!!vParede && vParede.jogador.x > paredeX - COLISAO.jogadorRaio - 0.3 && vParede.jogador.x < paredeX - 0.5,
    `a parede para o jogador (x ${vParede && vParede.jogador.x.toFixed(2)}, parede em ${paredeX}, esperado ~${(paredeX - COLISAO.jogadorRaio).toFixed(1)})`);
  ok(!!vParede && Math.abs(vParede.velX) < 1, `a velocidade para dentro some na parede (velX=${vParede && vParede.velX.toFixed(2)}, |.| < 1)`);
  const colParede = teste.estadoColisao();
  ok(!!colParede && colParede.raspoesNoite === raspAntes + 1, `o raspão contou na noite (${raspAntes} -> ${colParede && colParede.raspoesNoite})`);
  ok(!!colParede && colParede.sonsRaspao === somAntes + 1, `o som do raspão tocou (${somAntes} -> ${colParede && colParede.sonsRaspao})`);
  ok(!!colParede && colParede.raspoes === (col0.raspoes || 0) + 1, `o raspão contou nas estatísticas (${col0.raspoes || 0} -> ${colParede && colParede.raspoes})`);
  // empurrar a parede não repete o som: o raspão marca o ENCONTRO, não
  // o deslize grudado — 60 frames empurrando e a conta não muda
  rodarFrames(60);
  ok(teste.estadoColisao().raspoesNoite === raspAntes + 1, `empurrar a parede não repete o raspão (${teste.estadoColisao().raspoesNoite} == ${raspAntes + 1})`);
  teste.definirJoy(0, 0);
  rodarFrames(40);
  // a tela de estatísticas mostra os raspões (o stub não converte
  // textContent para string como o navegador, então compara como texto)
  const raspTotal = teste.estadoColisao().raspoes;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-raspoes'].textContent) === String(raspTotal),
    `estatísticas mostram os raspões (${elementos['estat-raspoes'].textContent} == ${raspTotal})`);
  elementos['btn-estatisticas-voltar'].click();
  // deslize: encostado na parede, a velocidade de lado sobrevive — o
  // jogador contorna a casa em vez de travar nela
  teste.moverJogador(paredeX - COLISAO.jogadorRaio, 3, -24);
  teste.definirVel(10, 0, 6);
  rodarFrames(10);
  const vDeslize = teste.estadoVoo();
  ok(!!vDeslize && Math.abs(vDeslize.jogador.x - (paredeX - COLISAO.jogadorRaio)) < 0.15,
    `deslizando, o jogador fica na parede (x ${vDeslize && vDeslize.jogador.x.toFixed(2)}, esperado ${(paredeX - COLISAO.jogadorRaio).toFixed(1)})`);
  ok(!!vDeslize && vDeslize.jogador.z > -23.5, `deslizando, o jogador anda ao longo da parede (z ${vDeslize && vDeslize.jogador.z.toFixed(2)} > -23,5)`);
  ok(!!vDeslize && vDeslize.velZ > 1, `a velocidade de lado sobrevive ao deslize (velZ=${vDeslize && vDeslize.velZ.toFixed(2)} > 1)`);
  // por cima do telhado é livre: voar a y=10 sobre a casa 0 (topo 8,0)
  // passa sem empurrão e sem raspão novo
  const raspTelhado = teste.estadoColisao().raspoesNoite;
  teste.moverJogador(-55, 10, -24);
  teste.definirJoy(0, -1);
  rodarFrames(60);
  const vTelhado = teste.estadoVoo();
  ok(!!vTelhado && vTelhado.jogador.x > -46, `voo por cima do telhado passa (x ${vTelhado && vTelhado.jogador.x.toFixed(1)} > -46)`);
  // o telhado não empurra o jogador para baixo nem para cima: a altura
  // fica acima do telhado (uma corrente no caminho pode levantar ele —
  // o teste só garante que o teto não afunda nem trava o voo)
  ok(!!vTelhado && vTelhado.jogador.y > 9.5, `por cima do telhado o jogador não afunda (y ${vTelhado && vTelhado.jogador.y.toFixed(2)} > 9,5)`);
  ok(teste.estadoColisao().raspoesNoite === raspTelhado, 'voar por cima do telhado não raspa');
  teste.definirJoy(0, 0);
  rodarFrames(30);
  // a copa empurra para fora: dentro da copa da árvore 0, o jogador sai
  // para a borda da esfera (centro z=-15, raio 3,0 → z=-18,0)
  const arv0 = teste.estadoColisao().arvores[0];
  teste.moverJogador(arv0.x, 4.1, arv0.z - 2.5);
  teste.definirVel(0, 0, 10);
  rodarFrames(1);
  const vCopa = teste.estadoVoo();
  ok(!!vCopa && Math.abs(vCopa.jogador.z - (arv0.z - (arv0.copa + COLISAO.jogadorRaio))) < 0.1,
    `a copa empurra para fora (z ${vCopa && vCopa.jogador.z.toFixed(2)}, esperado ${(arv0.z - (arv0.copa + COLISAO.jogadorRaio)).toFixed(1)})`);
  ok(!!vCopa && Math.abs(vCopa.velZ) < 0.5, `a velocidade para dentro da copa some (velZ=${vCopa && vCopa.velZ.toFixed(2)}, |.| < 0,5)`);
  // o tronco empurra para o lado e nunca afunda o jogador no chão:
  // dentro do tronco, sai para z=-16,3 (raio 1,3) com y no piso do voo
  teste.moverJogador(arv0.x, 2, arv0.z - 0.5);
  teste.definirVel(0, 0, 10);
  rodarFrames(1);
  const vTronco = teste.estadoVoo();
  ok(!!vTronco && Math.abs(vTronco.jogador.z - (arv0.z - 1.3)) < 0.1,
    `o tronco empurra para o lado (z ${vTronco && vTronco.jogador.z.toFixed(2)}, esperado ${(arv0.z - 1.3).toFixed(1)})`);
  ok(!!vTronco && vTronco.jogador.y >= 1.59 && vTronco.jogador.y < 1.7,
    `o empurrão não afunda o jogador no chão (y ${vTronco && vTronco.jogador.y.toFixed(2)}, piso 1,6)`);
  // 🌳 Copa escorrega: a copa é uma esfera — redonda, sem topo plano —
  // então não segura o jogador parado em cima dela. Parado sobre a
  // copa, ele desliza para o lado e desce pela lateral até o chão; no
  // telhado plano da casa, ele continua podendo parar.
  ok(COLISAO.copa && COLISAO.copa.nyMin === 0.6 && COLISAO.copa.velMin === 2.0 && COLISAO.copa.folgaEixo === 0.15 && COLISAO.copa.casca === 0.3,
    `COLISAO.copa: nyMin=${COLISAO.copa && COLISAO.copa.nyMin}, velMin=${COLISAO.copa && COLISAO.copa.velMin}, folgaEixo=${COLISAO.copa && COLISAO.copa.folgaEixo}, casca=${COLISAO.copa && COLISAO.copa.casca}`);
  const topoCopa0 = 4.1 + (arv0.copa + COLISAO.jogadorRaio);
  const raspCopaAntes = teste.estadoColisao().raspoesNoite;
  const escAntes = teste.estadoColisao().escorregadasCopa;
  // desce devagar sobre a copa, 0,3u fora do eixo: sem o escorregamento
  // ele ficaria parado no topo (y = topoCopa0) para sempre
  teste.definirJoy(0, 0);
  teste.moverJogador(arv0.x + 0.3, topoCopa0 - 0.3, arv0.z);
  teste.definirVel(0, -1, 0);
  rodarFrames(150);
  const vCopaEsc = teste.estadoVoo();
  const hCopaEsc = vCopaEsc ? Math.hypot(vCopaEsc.jogador.x - arv0.x, vCopaEsc.jogador.z - arv0.z) : -1;
  ok(!!vCopaEsc && hCopaEsc > 2.0,
    `na copa, o jogador escorrega para o lado (dist. do eixo ${hCopaEsc.toFixed(2)} > 2,0)`);
  ok(!!vCopaEsc && vCopaEsc.jogador.y < topoCopa0 - 0.5,
    `escorregando, o jogador desce da copa (y ${vCopaEsc && vCopaEsc.jogador.y.toFixed(2)} < ${(topoCopa0 - 0.5).toFixed(2)})`);
  const colCopaEsc = teste.estadoColisao();
  ok(!!colCopaEsc && colCopaEsc.escorregadasCopa > escAntes,
    `o escorregamento contou no episódio (${escAntes} -> ${colCopaEsc && colCopaEsc.escorregadasCopa})`);
  ok(!!colCopaEsc && colCopaEsc.raspoesNoite === raspCopaAntes,
    `escorregar da copa não raspa (${colCopaEsc && colCopaEsc.raspoesNoite} == ${raspCopaAntes})`);
  // no topo exato, sem direção definida: o rumo resolve e ele escorrega
  // do mesmo jeito (o equilíbrio instável não pode travar o jogador)
  const escTopoAntes = teste.estadoColisao().escorregadasCopa;
  teste.moverJogador(arv0.x, topoCopa0 - 0.3, arv0.z);
  teste.definirVel(0, -1, 0);
  rodarFrames(150);
  const vTopo = teste.estadoVoo();
  const hTopo = vTopo ? Math.hypot(vTopo.jogador.x - arv0.x, vTopo.jogador.z - arv0.z) : -1;
  ok(!!vTopo && hTopo > 1.0,
    `no topo exato, o jogador escorrega também (dist. do eixo ${hTopo.toFixed(2)} > 1,0)`);
  ok(teste.estadoColisao().escorregadasCopa > escTopoAntes,
    'o escorregamento do topo exato contou no episódio');
  // o telhado plano continua segurando o jogador parado — a correção é
  // só da esfera, não da caixa: pousar no telhado é pousar no plano
  const casaTelhado = col0.casas.find(c => c.telhado !== 'torre');
  teste.moverJogador(casaTelhado.x, casaTelhado.topo + COLISAO.jogadorRaio - 0.3, casaTelhado.z);
  teste.definirVel(0, -1, 0);
  rodarFrames(150);
  const vTelhadoPlano = teste.estadoVoo();
  // a flutuação idle levanta o jogador até +0,32u acima do repouso
  // (a integral de sin(t*2,2)*dt*0,35 vai de 0 a 0,35/2,2*2) — o
  // repouso no telhado se mede na banda, não no valor exato
  ok(!!vTelhadoPlano && vTelhadoPlano.jogador.y >= (casaTelhado.topo + COLISAO.jogadorRaio) - 0.05
    && vTelhadoPlano.jogador.y <= (casaTelhado.topo + COLISAO.jogadorRaio) + 0.35,
    `no telhado, o jogador continua parado (y ${vTelhadoPlano && vTelhadoPlano.jogador.y.toFixed(2)}, banda ${(casaTelhado.topo + COLISAO.jogadorRaio - 0.05).toFixed(2)}–${(casaTelhado.topo + COLISAO.jogadorRaio + 0.35).toFixed(2)})`);
  ok(!!vTelhadoPlano && Math.hypot(vTelhadoPlano.jogador.x - casaTelhado.x, vTelhadoPlano.jogador.z - casaTelhado.z) < 0.3,
    `no telhado, o jogador não desliza para o lado (dist. do centro ${vTelhadoPlano && Math.hypot(vTelhadoPlano.jogador.x - casaTelhado.x, vTelhadoPlano.jogador.z - casaTelhado.z).toFixed(2)} < 0,3)`);
  teste.definirJoy(0, 0);
  // a mudança viaja nos standalones
  const stCopa = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffCopa = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stCopa.includes('COLISAO.copa') && stCopa.includes('escorregadasCopa'), 'standalone.html com a copa que escorrega');
  ok(stOffCopa.includes('COLISAO.copa') && stOffCopa.includes('escorregadasCopa'), 'standalone-offline.html com a copa que escorrega');
  // teletransporte para dentro da casa: sai pela face mais próxima (a
  // frente, z=-19,1) sem contar raspão — o centro estava parado, sem impacto
  const raspDentro = teste.estadoColisao().raspoesNoite;
  teste.moverJogador(-45, 3, -24);
  rodarFrames(1);
  const vDentro = teste.estadoVoo();
  ok(!!vDentro && Math.abs(vDentro.jogador.z - (-19.1)) < 0.15 && Math.abs(vDentro.jogador.x - (-45)) < 0.15,
    `dentro da casa, sai pela face mais próxima (x ${vDentro && vDentro.jogador.x.toFixed(2)}, z ${vDentro && vDentro.jogador.z.toFixed(2)}, esperado -45/-19,1)`);
  ok(teste.estadoColisao().raspoesNoite === raspDentro, 'sair de dentro da casa sem velocidade não conta raspão');
  // sons desligados: o raspão continua contando (a batida aconteceu),
  // mas o som não toca
  elementos['cfg-sons'].click();
  rodarFrames(5);
  const raspOff = teste.estadoColisao(), somOff = raspOff.sonsRaspao;
  teste.moverJogador(-30, 3, -24);
  teste.definirJoy(0, -1);
  rodarFrames(90);
  const colOff = teste.estadoColisao();
  ok(!!colOff && colOff.raspoesNoite === raspOff.raspoesNoite + 1, `com sons off o raspão conta na noite (${raspOff.raspoesNoite} -> ${colOff && colOff.raspoesNoite})`);
  ok(!!colOff && colOff.sonsRaspao === somOff, `com sons off o som do raspão não toca (${colOff && colOff.sonsRaspao} == ${somOff})`);
  elementos['cfg-sons'].click();
  rodarFrames(5);
  teste.definirJoy(0, 0);
  rodarFrames(30);
  // regressão: a entrega continua possível — voar até a janela e
  // entregar, com a parede no caminho (o jogador para a 0,9u dela, e a
  // janela está a 0,6u — dentro dos 7u da entrega)
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const alvo = teste.forcarPedido('voar');
  ok(!!alvo, 'pedido de Voar forçado para o teste da entrega');
  const moedasAntes = teste.moedas();
  teste.moverJogador(alvo.x, alvo.janelaPos.y, alvo.janelaPos.z + alvo.frente * 8);
  for (let f = 0; f < 50; f++) { teste.definirVel(0, 0, -alvo.frente * 10); rodarFrames(1); }
  ok(elementos['dica-entregar'].style.display === 'block', 'a dica ENTREGAR aparece encostado na janela (a parede não bloqueia a entrega)');
  elementos['btn-entregar'].click();
  rodarFrames(2);
  // a casa forçada entregou (o marcador pode continuar existindo se
  // outra casa também pediu Voar nesta noite — o forcarPedido não
  // garante tipo único — então verifica a casa, não o tipo)
  ok(alvo.entregue === true, 'a entrega aconteceu (a casa forçada marcou entregue)');
  ok(teste.moedas() > moedasAntes, `a entrega pagou (${moedasAntes} -> ${teste.moedas()} ⭐)`);
  // nenhum alvo do céu nasce dentro de um colisor — 3 noites e uma
  // noite longa com renascimentos, para cobrir fragmentos, anéis,
  // segredos, correntes e nuvens (o que nascia dentro da casa seria
  // inalcançável com a colisão ligada)
  const af1 = teste.alvosForaDeColisao();
  ok(af1.ok, `alvos fora dos colisores na Noite 1 (fora: ${af1.fora.join(', ') || 'nenhum'})`);
  teste.novaNoite(2);
  rodarFrames(3);
  const af2 = teste.alvosForaDeColisao();
  ok(af2.ok, `alvos fora dos colisores na Noite 2 (fora: ${af2.fora.join(', ') || 'nenhum'})`);
  rodarFrames(600); // renascimentos de fragmentos e anéis no meio da noite
  const af2b = teste.alvosForaDeColisao();
  ok(af2b.ok, `alvos fora dos colisores após renascimentos (fora: ${af2b.fora.join(', ') || 'nenhum'})`);
  teste.novaNoite(4);
  rodarFrames(3);
  const af4 = teste.alvosForaDeColisao();
  ok(af4.ok, `alvos fora dos colisores na Noite 4 (fora: ${af4.fora.join(', ') || 'nenhum'})`);
  // a ajuda do menu explica que o bairro é sólido
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('Casas e árvores são sólidas'),
    'a ajuda do menu explica que casas e árvores são sólidas');
  teste.definirJoy(0, 0);
  rodarFrames(20);
}

// ---------- 🧚 Personagens com vida ----------
// (direção artística, item nº 2: cachecol ao vento, olhos que piscam,
// Pirilampo com asinhas e olhos, Comedor com reação de caça — só
// movimento e proporção do que já existe, nenhuma regra nova)
if (teste) {
  ok(!!PERSONAGENS && PERSONAGENS.cachecol.segmentos === 3, `PERSONAGENS cachecol: ${PERSONAGENS && PERSONAGENS.cachecol.segmentos} elos (esperado 3)`);
  ok(PERSONAGENS.piscar.duracao === 0.12 && PERSONAGENS.piscar.min === 2.5 && PERSONAGENS.piscar.max === 5.5,
    `PERSONAGENS piscar: ${PERSONAGENS.piscar.duracao}s a cada ${PERSONAGENS.piscar.min}–${PERSONAGENS.piscar.max}s`);
  ok(PERSONAGENS.vagalume.batida === 30 && PERSONAGENS.comedor.batidaCaca === 11 && PERSONAGENS.comedor.batidaPatrulha === 6,
    `PERSONAGENS batidas: vaga-lume ${PERSONAGENS.vagalume.batida}/s, Comedor caça ${PERSONAGENS.comedor.batidaCaca}/s, patrulha ${PERSONAGENS.comedor.batidaPatrulha}/s`);
  teste.novaNoite(1);
  rodarFrames(10);
  const p0 = teste.estadoPersonagens();
  ok(!!p0 && p0.cachecolSegmentos === 3, `cachecol com 3 elos (segmentos=${p0 && p0.cachecolSegmentos})`);
  ok(!!p0 && p0.olhos === 2, `jogador com 2 olhos registrados (olhos=${p0 && p0.olhos})`);
  ok(!!p0 && p0.vagalumeAsas === 2 && p0.vagalumeOlhos === 2,
    `Pirilampo com 2 asinhas e 2 olhos (asas=${p0 && p0.vagalumeAsas}, olhos=${p0 && p0.vagalumeOlhos})`);
  ok(!!p0 && p0.vagalumeCorpoEscala >= 0.9 && p0.vagalumeCorpoEscala <= 1.15,
    `Pirilampo respira (escala do corpo=${p0 && p0.vagalumeCorpoEscala.toFixed(2)}, entre 0,9 e 1,15)`);
  // as asinhas do Pirilampo batem rápido — a rotação muda de frame a frame
  const asaA = teste.estadoPersonagens().vagalumeAsaX0;
  rodarFrames(1);
  const asaB = teste.estadoPersonagens().vagalumeAsaX0;
  ok(asaA !== asaB, `asinhas do Pirilampo batem (rotação ${asaA && asaA.toFixed(2)} -> ${asaB && asaB.toFixed(2)})`);
  // o cachecol ondula: parado a amplitude é pequena e o caimento é
  // maior; em velocidade a onda cresce e o tecido "deita" para trás.
  // Mede a excursão e a média do 1º elo em 90 frames (a onda tem 6/s,
  // então cobre vários períodos; a média é o caimento). A velocidade
  // é reposta a cada frame, porque a física do voo a recalcula.
  const medirCachecol = (vx, vy, vz) => {
    let min = Infinity, max = -Infinity, soma = 0, n = 0;
    for (let f = 0; f < 90; f++) {
      teste.definirVel(vx, vy, vz);
      rodarFrames(1);
      const z = teste.estadoPersonagens().cachecolZ0;
      if (z < min) min = z; if (z > max) max = z; soma += z; n++;
    }
    return { min, max, media: soma / n, excursao: max - min };
  };
  teste.definirJoy(0, 0);
  const cachecolParado = medirCachecol(0, 0, 0);
  const cachecolRapido = medirCachecol(14, 0, 0);
  ok(cachecolParado.excursao < 0.4,
    `cachecol parado ondula pouco (excursão=${cachecolParado.excursao.toFixed(2)} < 0,4)`);
  ok(cachecolRapido.excursao > cachecolParado.excursao * 1.8,
    `cachecol em velocidade ondula mais (excursão ${cachecolParado.excursao.toFixed(2)} -> ${cachecolRapido.excursao.toFixed(2)}, x${(cachecolRapido.excursao / cachecolParado.excursao).toFixed(1)} > 1,8)`);
  ok(cachecolParado.media > 0.15 && cachecolRapido.media < 0.15,
    `cachecol estica para trás em velocidade (caimento médio ${cachecolParado.media.toFixed(2)} -> ${cachecolRapido.media.toFixed(2)})`);
  // piscar: força um piscar, confirma que os olhos fecham e que abrem
  // depois de 0,12s (o piscarAgora adia o próximo piscar natural por
  // 10s, para nenhum piscar sorteado entrar no meio da medição)
  ok(teste.piscarAgora(), 'piscarAgora força um piscar');
  rodarFrames(1);
  const pPisc = teste.estadoPersonagens();
  ok(!!pPisc && pPisc.piscando === true && pPisc.olhoEscalaY === 0.12,
    `olhos fecham no piscar (escalaY=${pPisc && pPisc.olhoEscalaY})`);
  rodarFrames(20);
  const pAberto = teste.estadoPersonagens();
  ok(!!pAberto && pAberto.piscando === false && pAberto.olhoEscalaY === 1,
    `olhos abrem depois do piscar (escalaY=${pAberto && pAberto.olhoEscalaY})`);
  // Comedor em perseguição: olhos inflam, corpo estica, tremor no
  // rugido e asas mais rápidas — a ameaça se lê de longe
  teste.novaNoite(2);
  rodarFrames(5);
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a perseguição desta seção precisa começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da perseguição');
  // o roubo empurra o jogador 6u e uma nuvem sorteada no caminho faria
  // o Comedor perder o rastro antes do check final — esta seção não
  // testa nuvens, então o céu fica limpo
  teste.limparNuvens();
  const c0 = teste.estadoPersonagens();
  ok(!!c0 && c0.comedores.length === 1, `Noite 2: 1 Comedor (comedores=${c0 && c0.comedores.length})`);
  const patrulha = c0.comedores[0];
  ok(!!patrulha && patrulha.perseguindo === false, 'Comedor em patrulha no início');
  ok(!!patrulha && patrulha.olhoEscala === 1 && patrulha.olhoBrilho === 2.4,
    `olhos normais em patrulha (escala=${patrulha && patrulha.olhoEscala}, brilho=${patrulha && patrulha.olhoBrilho})`);
  ok(!!patrulha && patrulha.corpoX === 1, `corpo sem esticar em patrulha (corpoX=${patrulha && patrulha.corpoX})`);
  // as asas batem mais rápido na caçada que na patrulha — compara o
  // avanço da fase em 10 frames (a razão 11/6 independe do dt do teste)
  const faseP0 = patrulha.fase;
  rodarFrames(10);
  const faseP1 = teste.estadoPersonagens().comedores[0].fase;
  const avancoPatrulha = faseP1 - faseP0;
  ok(avancoPatrulha > 0.5 && avancoPatrulha < 6, `asas em patrulha avançam devagar (fase +${avancoPatrulha.toFixed(2)} em 10 frames)`);
  teste.moverComedorPerto(10); // a 10u ele persegue (raio 20u)
  rodarFrames(2); // a reação só vale a partir do frame seguinte ao da transição
  const c1 = teste.estadoPersonagens();
  const caca = c1.comedores[0];
  ok(!!caca && caca.perseguindo === true, 'Comedor persegue a 10u');
  ok(!!caca && caca.olhoEscala === 1.35, `olhos inflam na caçada (escala=${caca && caca.olhoEscala}, esperado 1.35)`);
  ok(!!caca && caca.olhoBrilho === 3.2, `olhos brilham mais na caçada (brilho=${caca && caca.olhoBrilho}, esperado 3.2)`);
  ok(!!caca && caca.corpoX === 1.15, `corpo estica na caçada (corpoX=${caca && caca.corpoX}, esperado 1.15)`);
  ok(!!caca && caca.tremor === true, 'tremor do rugido ao começar a perseguição');
  const faseC0 = caca.fase;
  rodarFrames(10);
  const faseC1 = teste.estadoPersonagens().comedores[0].fase;
  const avancoCaca = faseC1 - faseC0;
  ok(avancoCaca > avancoPatrulha * 1.5,
    `asas batem mais rápido na caçada (fase +${avancoCaca.toFixed(2)} vs +${avancoPatrulha.toFixed(2)} em patrulha, x${(avancoCaca / avancoPatrulha).toFixed(2)} > 1,5)`);
  rodarFrames(40); // o tremor dura 0,4s
  const c2 = teste.estadoPersonagens();
  ok(!!c2 && c2.comedores[0].tremor === false, 'tremor acaba depois de 0,4s');
  ok(!!c2 && Math.abs(c2.comedores[0].rotZ) < 0.001, 'rotação Z volta a zero após o tremor');
  // regressão: o Comedor continua perseguindo depois da reação — a
  // animação não tocou na IA
  ok(!!c2 && c2.comedores[0].perseguindo === true, 'Comedor continua perseguindo após a reação');
  teste.definirJoy(0, 0);
  rodarFrames(20);
}

// ---------- 🎉 Gesto de alegria na entrega ----------
// (direção artística: o entregador não reagia ao entregar — o giro já
// existia, mas os braços não subiam e o corpo não pulava. Agora o
// entregador comemora: braços para cima em "V", pulinho e esticada,
// com faíscas douradas ao redor dele. O gesto é maior nas entregas
// especiais. Só visual: não mexe na física nem nas regras.)
if (teste) {
  ok(!!PERSONAGENS && PERSONAGENS.gesto.duracao === 0.9 && PERSONAGENS.gesto.duracaoGrande === 1.3,
    `PERSONAGENS gesto: ${PERSONAGENS && PERSONAGENS.gesto.duracao}s normal, ${PERSONAGENS && PERSONAGENS.gesto.duracaoGrande}s grande`);
  ok(PERSONAGENS.gesto.bracoZ === 1.15 && PERSONAGENS.gesto.pulso === 0.3 && PERSONAGENS.gesto.esticar === 0.06,
    `PERSONAGENS gesto: braço ${PERSONAGENS.gesto.bracoZ} rad, pulso ${PERSONAGENS.gesto.pulso}u, esticar ${PERSONAGENS.gesto.esticar}`);
  teste.novaNoite(1);
  rodarFrames(5);
  const g0 = teste.estadoPersonagens();
  ok(!!g0 && g0.bracos === 2, `jogador com 2 pivôs de braço (bracos=${g0 && g0.bracos})`);
  ok(!!g0 && g0.gestoAtivo === false && g0.gestoBracoZ === 0 && g0.gestoModeloY === 0 && g0.gestoEscalaY === 1,
    `sem gesto antes de entregar (ativo=${g0 && g0.gestoAtivo}, bracoZ=${g0 && g0.gestoBracoZ}, modeloY=${g0 && g0.gestoModeloY}, escalaY=${g0 && g0.gestoEscalaY})`);
  // regressão: a lanterna continua na mão direita — o pivô do braço a
  // carrega, e a posição de repouso dela é a mesma de antes (0,95, 0,12)
  ok(!!g0 && g0.luzPaiBraco === true, `luz do jogador dentro do pivô do braço direito (paiBraco=${g0 && g0.luzPaiBraco})`);
  ok(!!g0 && g0.luzRepouso && g0.luzRepouso[0] === 0.95 && g0.luzRepouso[1] === 0.12,
    `lanterna no lugar em repouso (repouso=${g0 && g0.luzRepouso})`);
  // a entrega dispara o gesto: o nível é 1 na entrega normal e 2 na
  // especial — e a 1ª casa da noite pode ser o pedido especial, o
  // dourado ou o relâmpago, então o teste não assume qual é: só que o
  // gesto dispara e que o nível casa com a duração (1,3s no grande)
  const ent = teste.entregarPrimeira();
  ok(!!ent && ent.ganho > 0, `entrega dispara o gesto (ganho=${ent && ent.ganho})`);
  const g1 = teste.estadoPersonagens();
  ok(!!g1 && g1.gestoAtivo === true && g1.gestoDuracao === (g1.gestoNivel === 2 ? 1.3 : 0.9),
    `gesto após a entrega (ativo=${g1 && g1.gestoAtivo}, nivel=${g1 && g1.gestoNivel}, duracao=${g1 && g1.gestoDuracao})`);
  // mede o auge do gesto em 20 frames (o seno chega no meio: o braço
  // passa de 1,0 rad e o pulinho de 0,2u)
  let picoBraco = 0, picoModelo = 0, picoEscala = 1;
  for (let f = 0; f < 20; f++) {
    rodarFrames(1);
    const g = teste.estadoPersonagens();
    if (g.gestoBracoZ > picoBraco) picoBraco = g.gestoBracoZ;
    if (g.gestoModeloY > picoModelo) picoModelo = g.gestoModeloY;
    if (g.gestoEscalaY > picoEscala) picoEscala = g.gestoEscalaY;
  }
  ok(picoBraco > 1.0, `braços sobem no gesto (pico=${picoBraco.toFixed(2)} rad > 1,0)`);
  ok(picoModelo > 0.2, `corpo pula no gesto (pico=${picoModelo.toFixed(2)}u > 0,2)`);
  ok(picoEscala > 1.04, `corpo estica no gesto (pico=${picoEscala.toFixed(3)} > 1,04)`);
  // o gesto acaba sozinho: espera (poll) até 80 frames e confere o repouso
  let acabou = false;
  for (let f = 0; f < 80 && !acabou; f++) { rodarFrames(1); if (!teste.estadoPersonagens().gestoAtivo) acabou = true; }
  const g2 = teste.estadoPersonagens();
  ok(acabou, 'gesto normal acaba sozinho');
  ok(!!g2 && g2.gestoBracoZ === 0 && g2.gestoModeloY === 0 && g2.gestoEscalaY === 1,
    `pose de voo volta ao repouso (bracoZ=${g2 && g2.gestoBracoZ}, modeloY=${g2 && g2.gestoModeloY}, escalaY=${g2 && g2.gestoEscalaY})`);
  // o gesto nível 1, forçado: dura 0,9s e levanta os braços até ~1,15 rad
  ok(teste.forcarGesto(1), 'forcarGesto(1) dispara o gesto normal');
  const gn1 = teste.estadoPersonagens();
  ok(!!gn1 && gn1.gestoAtivo === true && gn1.gestoNivel === 1 && gn1.gestoDuracao === 0.9,
    `gesto nível 1 (ativo=${gn1 && gn1.gestoAtivo}, nivel=${gn1 && gn1.gestoNivel}, duracao=${gn1 && gn1.gestoDuracao})`);
  let picoBraco1 = 0;
  for (let f = 0; f < 20; f++) {
    rodarFrames(1);
    const g = teste.estadoPersonagens();
    if (g.gestoBracoZ > picoBraco1) picoBraco1 = g.gestoBracoZ;
  }
  ok(picoBraco1 > 1.0 && picoBraco1 < 1.3, `gesto normal levanta até ~1,15 rad (pico=${picoBraco1.toFixed(2)})`);
  // o gesto grande (nível 2) dura mais e levanta mais os braços — mede
  // o auge e a duração com o mesmo relógio, sem contar frames fixos
  ok(teste.forcarGesto(2), 'forcarGesto(2) dispara o gesto grande');
  const g3 = teste.estadoPersonagens();
  ok(!!g3 && g3.gestoAtivo === true && g3.gestoNivel === 2 && g3.gestoDuracao === 1.3,
    `gesto nível 2 (ativo=${g3 && g3.gestoAtivo}, nivel=${g3 && g3.gestoNivel}, duracao=${g3 && g3.gestoDuracao})`);
  let picoBraco2 = 0;
  for (let f = 0; f < 20; f++) {
    rodarFrames(1);
    const g = teste.estadoPersonagens();
    if (g.gestoBracoZ > picoBraco2) picoBraco2 = g.gestoBracoZ;
  }
  ok(picoBraco2 > picoBraco1, `gesto grande levanta mais os braços (pico ${picoBraco2.toFixed(2)} > ${picoBraco1.toFixed(2)})`);
  ok(teste.estadoPersonagens().gestoAtivo === true, 'gesto grande ainda ativo depois de 20 frames');
  // a pausa congela o gesto: o relógio não anda pausado e volta ao retomar
  const rAntes = teste.estadoPersonagens().gestoRestante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const rPausa = teste.estadoPersonagens().gestoRestante;
  ok(rPausa === rAntes, `gesto congela na pausa (restante=${rPausa} = ${rAntes})`);
  elementos['btn-pausa-continuar'].onclick();
  let acabou2 = false;
  for (let f = 0; f < 80 && !acabou2; f++) { rodarFrames(1); if (!teste.estadoPersonagens().gestoAtivo) acabou2 = true; }
  ok(acabou2, 'gesto grande acaba após retomar');
  // retrigger: uma entrega no meio do gesto recomeça o relógio
  ok(teste.forcarGesto(1), 'forcarGesto(1) recomeça o gesto');
  rodarFrames(5);
  const rMeio = teste.estadoPersonagens().gestoRestante;
  ok(teste.forcarGesto(1), 'segundo forcarGesto(1) retrigger');
  const rDeNovo = teste.estadoPersonagens().gestoRestante;
  ok(rDeNovo > rMeio, `retrigger recomeça o relógio (restante ${rMeio && rMeio.toFixed(2)} -> ${rDeNovo && rDeNovo.toFixed(2)})`);
  // noite nova zera o gesto e a pose (o entregador nunca fica com os
  // braços para cima fora da festa)
  teste.novaNoite(1);
  rodarFrames(3);
  const g4 = teste.estadoPersonagens();
  ok(!!g4 && g4.gestoAtivo === false && g4.gestoBracoZ === 0 && g4.gestoModeloY === 0,
    `noite nova zera o gesto (ativo=${g4 && g4.gestoAtivo}, bracoZ=${g4 && g4.gestoBracoZ}, modeloY=${g4 && g4.gestoModeloY})`);
  // a entrega dourada dispara o gesto grande de verdade (não só o gancho)
  teste.forcarDourado();
  const dour = teste.entregarDourada();
  ok(!!dour && dour.ganho > 0, `entrega dourada de verdade (ganho=${dour && dour.ganho})`);
  const g5 = teste.estadoPersonagens();
  ok(!!g5 && g5.gestoAtivo === true && g5.gestoNivel === 2,
    `entrega dourada dispara o gesto grande (ativo=${g5 && g5.gestoAtivo}, nivel=${g5 && g5.gestoNivel})`);
  teste.definirJoy(0, 0);
  rodarFrames(10);
}

// ---------- 😖 Reação do entregador ao roubo ----------
// O pior momento do jogo não tinha juice nenhum: o roubo só tirava o
// sonho, zerava o combo e mostrava uma mensagem — o corpo do jogador
// não reagia, enquanto a entrega (o melhor momento) tem gesto,
// faíscas, som ascendente e popup. Agora o susto é o espelho da
// festa: braços caem, corpo afunda e achata (squash), com um tremor
// curto, um sopro lilás ao redor do jogador e um "tum" grave sob as
// notas descendentes. Só visual e sonoro: o voo continua (flinch,
// não stagger) e a Bolha continua com a festa própria dela, sem susto.
if (teste) {
  teste.novaNoite(2); // 5 entregas, 1 Comedor (o roubo precisa dele)
  rodarFrames(5);
  ok(!!PERSONAGENS && PERSONAGENS.reacaoRoubo.duracao === 1.0 && PERSONAGENS.reacaoRoubo.bracoZ === -0.9,
    `PERSONAGENS reacaoRoubo: ${PERSONAGENS && PERSONAGENS.reacaoRoubo.duracao}s, braço ${PERSONAGENS && PERSONAGENS.reacaoRoubo.bracoZ} rad`);
  ok(PERSONAGENS.reacaoRoubo.afundar === 0.14 && PERSONAGENS.reacaoRoubo.achatar === 0.10 && PERSONAGENS.reacaoRoubo.tremor === 0.05,
    `PERSONAGENS reacaoRoubo: afunda ${PERSONAGENS.reacaoRoubo.afundar}u, achata ${PERSONAGENS.reacaoRoubo.achatar}, tremor ${PERSONAGENS.reacaoRoubo.tremor}u`);
  const r0 = teste.estadoPersonagens();
  ok(!!r0 && r0.reacaoAtiva === false && r0.gestoBracoZ === 0 && r0.gestoModeloY === 0 && r0.gestoEscalaY === 1 && r0.reacaoModeloZ === 0,
    `sem reação antes do roubo (ativa=${r0 && r0.reacaoAtiva}, bracoZ=${r0 && r0.gestoBracoZ}, modeloY=${r0 && r0.gestoModeloY}, escalaY=${r0 && r0.gestoEscalaY}, modeloZ=${r0 && r0.reacaoModeloZ})`);
  // a reação forçada: mede o auge em 20 frames (o seno chega no meio)
  ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo dispara a reação');
  const r1 = teste.estadoPersonagens();
  ok(!!r1 && r1.reacaoAtiva === true && r1.reacaoDuracao === 1.0,
    `reação após forçar (ativa=${r1 && r1.reacaoAtiva}, duracao=${r1 && r1.reacaoDuracao})`);
  let picoBraco = 0, picoAfundar = 0, picoAchatamento = 1, picoAlargar = 1, picoTremor = 0;
  for (let f = 0; f < 20; f++) {
    rodarFrames(1);
    const g = teste.estadoPersonagens();
    if (g.gestoBracoZ < picoBraco) picoBraco = g.gestoBracoZ;
    if (g.gestoModeloY < picoAfundar) picoAfundar = g.gestoModeloY;
    if (g.gestoEscalaY < picoAchatamento) picoAchatamento = g.gestoEscalaY;
    if (g.reacaoEscalaX > picoAlargar) picoAlargar = g.reacaoEscalaX;
    if (Math.abs(g.reacaoModeloZ) > picoTremor) picoTremor = Math.abs(g.reacaoModeloZ);
  }
  ok(picoBraco < -0.7, `braços caem na reação (pico=${picoBraco.toFixed(2)} rad < -0,7)`);
  ok(picoAfundar < -0.1, `corpo afunda na reação (pico=${picoAfundar.toFixed(2)}u < -0,1)`);
  ok(picoAchatamento < 0.95, `corpo achata na reação (pico=${picoAchatamento.toFixed(3)} < 0,95)`);
  ok(picoAlargar > 1.02, `corpo alarga na reação (pico=${picoAlargar.toFixed(3)} > 1,02)`);
  ok(picoTremor > 0.02, `corpo treme na reação (pico=${picoTremor.toFixed(3)}u > 0,02)`);
  // a reação acaba sozinha: espera (poll) até 80 frames e confere o repouso
  let acabouReacao = false;
  for (let f = 0; f < 80 && !acabouReacao; f++) { rodarFrames(1); if (!teste.estadoPersonagens().reacaoAtiva) acabouReacao = true; }
  const r2 = teste.estadoPersonagens();
  ok(acabouReacao, 'reação acaba sozinha');
  ok(!!r2 && r2.gestoBracoZ === 0 && r2.gestoModeloY === 0 && r2.gestoEscalaY === 1 && r2.reacaoModeloZ === 0 && r2.reacaoEscalaX === 1,
    `pose de voo volta ao repouso (bracoZ=${r2 && r2.gestoBracoZ}, modeloY=${r2 && r2.gestoModeloY}, escalaY=${r2 && r2.gestoEscalaY}, modeloZ=${r2 && r2.reacaoModeloZ}, escalaX=${r2 && r2.reacaoEscalaX})`);
  // o roubo de verdade dispara a reação e o som (com a mochila cheia)
  // e cancela a festa da entrega anterior — o susto vence a festa
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  const somAntes = teste.estadoPersonagens().roubosSom;
  const mAntes = teste.estadoMeshes();
  ok(teste.simularRoubo() === true, 'roubo simulado com a mochila cheia');
  const r3 = teste.estadoPersonagens();
  ok(!!r3 && r3.reacaoAtiva === true && r3.gestoAtivo === false,
    `roubo dispara a reação e cancela o gesto (reacao=${r3 && r3.reacaoAtiva}, gesto=${r3 && r3.gestoAtivo})`);
  ok(!!r3 && r3.roubosSom === somAntes + 1, `roubo toca o som do susto (roubosSom=${r3 && r3.roubosSom}, antes=${somAntes})`);
  const mDepois = teste.estadoMeshes();
  ok(!!mDepois && !!mAntes && mDepois.total === mAntes.total, `reação não soma malhas (total=${mDepois && mDepois.total} = ${mAntes && mAntes.total})`);
  // esvazia a mochila com mais um roubo e rouba de mochila vazia: a
  // reação e o som disparam do mesmo jeito (antes o som só tocava
  // quando havia sonho para roubar)
  ok(teste.simularRoubo() === true, 'segundo roubo esvazia a mochila');
  rodarFrames(2);
  const somVaziaAntes = teste.estadoPersonagens().roubosSom;
  ok(teste.simularRoubo() === true, 'roubo simulado com a mochila vazia');
  const r4 = teste.estadoPersonagens();
  ok(!!r4 && r4.reacaoAtiva === true, `roubo de mochila vazia dispara a reação (ativa=${r4 && r4.reacaoAtiva})`);
  ok(!!r4 && r4.roubosSom === somVaziaAntes + 1, `roubo de mochila vazia toca o som (roubosSom=${r4 && r4.roubosSom}, antes=${somVaziaAntes})`);
  // espera a reação acabar antes do teste da bolha, senão a reação
  // antiga ainda estaria ativa na leitura do bloqueio
  let acabouReacao2 = false;
  for (let f = 0; f < 80 && !acabouReacao2; f++) { rodarFrames(1); if (!teste.estadoPersonagens().reacaoAtiva) acabouReacao2 = true; }
  ok(acabouReacao2, 'reação da mochila vazia acaba antes do teste da bolha');
  // a Bolha bloqueia o roubo e a reação junto: o bloqueio tem a festa
  // própria dele (o estouro azul), sem susto e sem som de roubo
  teste.definirBolha(2);
  rodarFrames(3);
  const somBolhaAntes = teste.estadoPersonagens().roubosSom;
  ok(teste.simularRoubo() === true, 'roubo simulado com a bolha ativa');
  rodarFrames(2);
  const r5 = teste.estadoPersonagens();
  ok(!!r5 && r5.reacaoAtiva === false, `bolha bloqueia a reação (ativa=${r5 && r5.reacaoAtiva})`);
  ok(!!r5 && r5.roubosSom === somBolhaAntes, `bolha bloqueia o som do susto (roubosSom=${r5 && r5.roubosSom} = ${somBolhaAntes})`);
  teste.definirBolha(1); // volta ao Nv.1 para os testes seguintes
  // o último evento vence: o susto cancela a festa e a festa cancela o susto
  ok(teste.forcarGesto(1), 'forcarGesto(1) para o teste de prioridade');
  ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo cancela o gesto');
  const r6 = teste.estadoPersonagens();
  ok(!!r6 && r6.reacaoAtiva === true && r6.gestoAtivo === false,
    `susto cancela a festa (reacao=${r6 && r6.reacaoAtiva}, gesto=${r6 && r6.gestoAtivo})`);
  ok(teste.forcarGesto(1), 'forcarGesto(1) cancela a reação');
  const r7 = teste.estadoPersonagens();
  ok(!!r7 && r7.gestoAtivo === true && r7.reacaoAtiva === false,
    `festa cancela o susto (gesto=${r7 && r7.gestoAtivo}, reacao=${r7 && r7.reacaoAtiva})`);
  // a pausa congela a reação: o relógio não anda pausado e volta ao retomar
  ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo para o teste da pausa');
  const rpAntes = teste.estadoPersonagens().reacaoRestante;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const rpPausa = teste.estadoPersonagens().reacaoRestante;
  ok(rpPausa === rpAntes, `reação congela na pausa (restante=${rpPausa} = ${rpAntes})`);
  elementos['btn-pausa-continuar'].onclick();
  let acabouReacao3 = false;
  for (let f = 0; f < 80 && !acabouReacao3; f++) { rodarFrames(1); if (!teste.estadoPersonagens().reacaoAtiva) acabouReacao3 = true; }
  ok(acabouReacao3, 'reação acaba após retomar');
  // sons desligados: a reação continua visual, mas o som não conta
  ok(teste.definirSons(false) === false, 'sons desligados para o teste');
  const somOffAntes = teste.estadoPersonagens().roubosSom;
  ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo com sons desligados');
  const r8 = teste.estadoPersonagens();
  ok(!!r8 && r8.reacaoAtiva === true, `reação visual com sons off (ativa=${r8 && r8.reacaoAtiva})`);
  ok(!!r8 && r8.roubosSom === somOffAntes, `som não conta com sons off (roubosSom=${r8 && r8.roubosSom} = ${somOffAntes})`);
  ok(teste.definirSons(true) === true, 'sons ligados de volta');
  // noite nova zera a reação e a pose (o entregador nunca fica murcho fora do susto)
  ok(teste.forcarReacaoRoubo(), 'forcarReacaoRoubo para o teste da noite nova');
  teste.novaNoite(1);
  rodarFrames(3);
  const r9 = teste.estadoPersonagens();
  ok(!!r9 && r9.reacaoAtiva === false && r9.gestoBracoZ === 0 && r9.gestoModeloY === 0 && r9.reacaoModeloZ === 0,
    `noite nova zera a reação (ativa=${r9 && r9.reacaoAtiva}, bracoZ=${r9 && r9.gestoBracoZ}, modeloY=${r9 && r9.gestoModeloY}, modeloZ=${r9 && r9.reacaoModeloZ})`);
}

// ---------- Linguagem visual da interface (ciclo 2026-12-07) ----------
// O CSS é estático: lê style.css e confere a linguagem "Noite
// Acolhedora" — paleta centralizada em :root, botões com hierarquia
// ouro/vidro, painéis com uma só linguagem, títulos com tratamento
// próprio, chips do HUD em pílula e entrada animada das telas. As
// cores dos popups e dos chips de estado ficam literais de propósito:
// são as cores de cada sistema, não da paleta da interface.
const cssInterface = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
const cssSemComent = cssInterface.replace(/\/\*[\s\S]*?\*\//g, '');
const blocoCss = (seletor) => {
  const i = cssSemComent.indexOf(seletor);
  if (i < 0) return '';
  const abre = cssSemComent.indexOf('{', i);
  const fecha = cssSemComent.indexOf('}', abre);
  return (abre < 0 || fecha < 0) ? '' : cssSemComent.slice(abre + 1, fecha);
};
const blocoRoot = blocoCss(':root');
// tokens da paleta: todos definidos em :root
const tokensInterface = ['--noite-fundo', '--noite-indigo', '--painel', '--painel-claro', '--borda', '--borda-dourada', '--dourado', '--dourado-claro', '--dourado-escuro', '--ouro', '--ambar', '--azul-sonho', '--verde', '--verde-claro', '--texto', '--texto-fraco', '--texto-apagado', '--cinza-botao', '--escuro', '--vidro-secundario'];
const tokensFaltando = tokensInterface.filter(t => !blocoRoot.includes(t + ':'));
ok(tokensFaltando.length === 0, `tokens da paleta em :root (${tokensInterface.length} definidos${tokensFaltando.length ? `, faltando ${tokensFaltando.join(', ')}` : ''})`);
const tokensEstrutura = ['--raio-painel', '--raio-linha', '--raio-botao', '--sombra-painel', '--brilho-dourado'];
const estruturaFaltando = tokensEstrutura.filter(t => !blocoRoot.includes(t + ':'));
ok(estruturaFaltando.length === 0, `tokens de raio/sombra em :root (${tokensEstrutura.length} definidos${estruturaFaltando.length ? `, faltando ${estruturaFaltando.join(', ')}` : ''})`);
ok(blocoRoot.includes('--fonte-corpo:'), 'token da fonte do corpo em :root');
ok(blocoCss('html, body').includes('var(--noite-fundo)') && blocoCss('html, body').includes('var(--fonte-corpo)'),
  'corpo usa fundo e fonte dos tokens');
ok(cssSemComent.includes('button { font-family: inherit; }'), 'botões herdam a fonte do corpo');
// botão principal: gradiente dourado com brilho quente; secundário: vidro índigo
const btnGrande = blocoCss('.btn-grande');
ok(btnGrande.includes('linear-gradient(180deg, var(--dourado-claro), var(--dourado-escuro))'),
  'botão principal: gradiente dourado');
ok(btnGrande.includes('var(--brilho-dourado)'), 'botão principal: brilho quente');
ok(btnGrande.includes('var(--raio-botao)'), 'botão principal: raio do token');
ok(blocoCss('.btn-grande:active').includes('scale(.96)'), 'botão principal: afunda ao tocar');
const btnSec = blocoCss('.btn-grande.secundario');
ok(btnSec.includes('var(--vidro-secundario)') && btnSec.includes('var(--borda)') && btnSec.includes('var(--dourado-claro)'),
  'botão secundário: vidro índigo com texto dourado-claro');
// títulos: caixa alta, letras espaçadas, dourado com gradiente (com
// segurança para navegador sem recorte de texto) e filete dourado
const h1Tela = blocoCss('.tela h1');
ok(h1Tela.includes('text-transform: uppercase') && h1Tela.includes('letter-spacing: .05em'),
  'título da tela: caixa alta com letras espaçadas');
ok(cssSemComent.includes('@supports') && cssSemComent.includes('background-clip: text')
  && cssSemComent.includes('linear-gradient(180deg, var(--dourado-claro), var(--dourado-escuro))'),
  'título da tela: gradiente dourado com @supports');
ok(blocoCss('.tela h1::after').includes('linear-gradient(90deg, transparent, var(--dourado), transparent)'),
  'título da tela: filete dourado abaixo');
const h2Tela = blocoCss('.tela h2');
ok(h2Tela.includes('var(--dourado)') && h2Tela.includes('text-transform: uppercase'),
  'subtítulo da tela: dourado em caixa alta');
// telas entram com animação suave
ok(blocoCss('.tela').includes('animation: entra-tela .3s ease-out')
  && cssSemComent.includes('@keyframes entra-tela'),
  'telas entram com fade suave (entra-tela)');
// painéis: uma só linguagem — gradiente índigo, borda e sombra dos tokens
const paineis = ['.loja-card', '.desafio-card', '.album-card', '.titulo-card', '.estat-linha', '.intro-passo'];
const paineisSem = paineis.filter(s => {
  const b = blocoCss(s);
  return !(b.includes('var(--painel)') && b.includes('var(--borda)'));
});
ok(paineisSem.length === 0, `painéis com a linguagem única (${paineis.length} conferidos${paineisSem.length ? `, fora: ${paineisSem.join(', ')}` : ''})`);
// cartões de destaque (desafio, álbum, título) e passos da introdução: borda dourada
ok(blocoCss('.desafio-card, .album-card, .titulo-card, .intro-passo').includes('border-color: var(--borda-dourada)'),
  'cartões de destaque: borda dourada');
// loja: botão dourado, desativado cinza, card equipado com borda dourada
ok(blocoCss('.btn-loja {').includes('background: var(--dourado)'), 'botão da loja: dourado');
ok(blocoCss('.btn-loja:disabled').includes('var(--cinza-botao)'), 'botão da loja desativado: cinza');
ok(blocoCss('.loja-card.equipada').includes('border-color: var(--dourado)'), 'card equipado: borda dourada');
ok(blocoCss('#loja-proxima {').includes('border: 1px solid var(--dourado)'), 'banner da próxima compra: borda dourada');
ok(blocoCss('.loja-card.proxima').includes('border-color: var(--dourado)'), 'card da próxima compra: borda dourada');
ok(blocoCss('.loja-tag-proxima').includes('background: var(--dourado)'), 'tag PRÓXIMA: fundo dourado');
// chips do HUD em pílula e mensagem com borda dourada
const chipsHud = blocoCss('#hud-combo, #hud-bolha');
ok(chipsHud.includes('border-radius: 12px') && chipsHud.includes('rgba(5,10,25,.65)'),
  'chips do HUD: pílula de vidro escuro');
ok(blocoCss('#msg').includes('var(--borda-dourada)'), 'mensagem: borda dourada');
// barras de tempo e turbo usam o gradiente dos tokens
ok(blocoCss('#tempo-fill').includes('var(--azul-sonho)') && blocoCss('#tempo-fill').includes('var(--ambar)'),
  'barra de tempo: gradiente dos tokens');
ok(blocoCss('#turbo-fill').includes('linear-gradient(90deg,var(--dourado-claro),var(--dourado-escuro))'),
  'barra de turbo: gradiente dourado');
ok(blocoCss('#btn-turbo').includes('linear-gradient(180deg,var(--dourado-claro),var(--dourado-escuro))'),
  'botão de turbo: gradiente dourado');
// invariante da paleta: os literais estruturais só existem dentro de
// :root (fora dele, só var()); três cores antigas sumiram de vez
const raizInicio = cssSemComent.indexOf(':root');
const raizFim = cssSemComent.indexOf('}', raizInicio);
const cssForaRoot = cssSemComent.slice(0, raizInicio) + cssSemComent.slice(raizFim + 1);
const literaisPaleta = ['#05070d', '#1a2340', '#141d38', '#1a2547', '#2c3a63', '#ffd34a', '#ffe27a', '#ffb02e', '#ffd700', '#ffb45e', '#4fd1ff', '#bfe6ff', '#9fd8ff', '#06283d', '#a8d8ff', '#0b1c2c', '#28c76f', '#5effa2', '#04180c', '#dce6f0', '#8fa3c0', '#5a6a85', '#33405e', '#241a00'];
const foraRoot = literaisPaleta.filter(l => cssForaRoot.toLowerCase().includes(l));
ok(foraRoot.length === 0, `paleta só em :root (literais fora: ${foraRoot.join(', ') || 'nenhum'})`);
const coresMortas = ['#26374b', '#ff9d2e', '#ff9a5c', '#c9d6ea'];
const mortasPresentes = coresMortas.filter(l => cssSemComent.toLowerCase().includes(l));
ok(mortasPresentes.length === 0, `cores antigas removidas (${mortasPresentes.join(', ') || 'nenhuma restante'})`);
// regressão: nada de layout mudou — a media query de paisagem e os
// tamanhos dos controles seguem intactos
ok(cssSemComent.includes('@media (orientation: landscape) and (max-height: 500px)'),
  'media query de paisagem intacta');
ok(blocoCss('#btn-entregar').includes('width: 100px') && blocoCss('#joy-base').includes('width: 124px'),
  'tamanhos dos controles de voo intactos');


// ---------- 💡 Comedores apagam postes: a luz da rua some onde o perigo passou ----------
// constantes de tuning: apagar a 4u da lâmpada, reacender a 6u, 1 Comedor
// só apaga 1 poste a cada 8s, +1 ⭐ na primeira vez de cada poste por noite
ok(!!POSTES, 'config POSTES existe em sonhos.js');
ok(POSTES.apagarDist === 4, `POSTES: apagarDist=${POSTES && POSTES.apagarDist}u (esperado 4)`);
ok(POSTES.reacenderDist === 6, `POSTES: reacenderDist=${POSTES && POSTES.reacenderDist}u (esperado 6)`);
ok(POSTES.apagarRecarga === 8000, `POSTES: apagarRecarga=${POSTES && POSTES.apagarRecarga}ms (esperado 8000)`);
ok(POSTES.recompensa === 1, `POSTES: recompensa=${POSTES && POSTES.recompensa} ⭐ (esperado 1)`);
ok(POSTES.fade === 0.5, `POSTES: fade=${POSTES && POSTES.fade}s (esperado 0.5)`);
ok(POSTES.lampadaApagada === 0.05, `POSTES: lampadaApagada=${POSTES && POSTES.lampadaApagada} (esperado 0.05)`);
ok(Save.padrao().estatisticas.postes === 0, 'save padrão: postes zerado');
{
  // save antigo sem postes: a migração completa sem perder as moedas
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
  const antigo = Save.load();
  ok(antigo.estatisticas.postes === 0 && antigo.moedas === 7,
    `migração: save antigo ganha postes zerado sem perder moedas (moedas=${antigo.moedas})`);
}
if (teste) {
  teste.zerarEstatisticas();
  // Noite 1: 16 postes, todos acesos — lâmpada com brilho 1,6 e poça 0,10
  teste.novaNoite(1);
  rodarFrames(5);
  const pt0 = teste.estadoPostes();
  ok(!!pt0 && pt0.total === 16, `16 postes no bairro (total=${pt0 && pt0.total})`);
  ok(!!pt0 && pt0.acesos === 16 && pt0.apagados === 0, `todos acesos no início da noite (acesos=${pt0 && pt0.acesos}, apagados=${pt0 && pt0.apagados})`);
  ok(!!pt0 && pt0.postes.every(p => p.emissiva === 1.6 && p.poca === 0.10 && p.pocaVisivel),
    'lâmpada 1,6 e poça 0,10 em todos os postes');
  ok(!!pt0 && pt0.postes.every(p => p.nivel === 1 && p.pago === false), 'fade no máximo e nada pago no início');
  ok(teste.estadoCeu().pocasLuz === 16, `o contador de poças de luz continua 16 (pocasLuz=${teste.estadoCeu().pocasLuz})`);
  // Noite 2: 1 Comedor — ele apaga o poste por onde passa (o poste 15,
  // no canto (64, 9.5), longe do jogador, para o Comedor patrulhar e
  // não perseguir o jogador no meio do teste)
  teste.novaNoite(2);
  rodarFrames(5);
  const ptN2 = teste.estadoPostes();
  ok(!!ptN2 && ptN2.comedores.length === 1, `Noite 2 tem 1 Comedor (comedores=${ptN2 && ptN2.comedores.length})`);
  // o som de apagar é acumulado desde o boot (os Comedores das seções
  // anteriores já apagaram postes patrulhando) — mede o delta, não o total
  const apagouAntes = teste.estadoPostes().sons.apagou;
  teste.moverComedorPertoPoste(0, 15);
  rodarFrames(2);
  const pt1 = teste.estadoPostes();
  ok(!!pt1 && pt1.apagados === 1 && !pt1.postes[15].aceso, `Comedor apagou o poste 15 (apagados=${pt1 && pt1.apagados})`);
  ok(!!pt1 && pt1.sons.apagou === apagouAntes + 1, `som de apagar tocou 1x (apagou ${apagouAntes} -> ${pt1 && pt1.sons.apagou})`);
  ok(String(pt1.msg).includes('apagou um poste'), `aviso do poste apagado (msg="${pt1 && pt1.msg}")`);
  // o fade: a lâmpada escurece e a poça some junto — roda frames até o fade terminar
  rodarFrames(40);
  const pt1b = teste.estadoPostes();
  ok(!!pt1b && pt1b.postes[15].emissiva === POSTES.lampadaApagada, `lâmpada apagada: emissiva ${pt1b && pt1b.postes[15].emissiva} (esperado ${POSTES.lampadaApagada})`);
  ok(!!pt1b && pt1b.postes[15].nivel === 0 && pt1b.postes[15].poca === 0 && pt1b.postes[15].pocaVisivel === false,
    `poça some no fade (nivel=${pt1b && pt1b.postes[15].nivel}, poca=${pt1b && pt1b.postes[15].poca}, visivel=${pt1b && pt1b.postes[15].pocaVisivel})`);
  // os outros 15 continuam acesos — apagar um não apaga os outros
  ok(!!pt1b && pt1b.postes.filter((p, i) => i !== 15).every(p => p.aceso && p.emissiva === 1.6 && p.poca === 0.10),
    'os outros 15 postes continuam acesos');
  // recarga: o mesmo Comedor não apaga outro poste antes de 8s
  teste.moverComedorPertoPoste(0, 14);
  rodarFrames(5);
  const pt2 = teste.estadoPostes();
  ok(!!pt2 && pt2.apagados === 1 && pt2.postes[14].aceso, `recarga: poste 14 continua aceso (apagados=${pt2 && pt2.apagados})`);
  ok(!!pt2 && pt2.comedores[0].apagouEm > 0, `o Comedor guarda quando apagou (apagouEm=${pt2 && pt2.comedores[0].apagouEm})`);
  // ...depois de 8s, o mesmo Comedor apaga de novo: o Pó congela o
  // Comedor enquanto o tempo passa (3 usos de 3s, com definirPo entre
  // eles), para ele não apagar outro poste patrulhando no meio da espera
  for (let k = 0; k < 3; k++) { teste.definirPo(3); elementos['btn-po'].click(); rodarFrames(100); }
  teste.moverComedorPertoPoste(0, 14);
  rodarFrames(2);
  const pt3 = teste.estadoPostes();
  ok(!!pt3 && pt3.apagados === 2 && !pt3.postes[14].aceso, `recarga expirou: poste 14 apagou (apagados=${pt3 && pt3.apagados})`);
  // reacender: voar até o poste apagado paga +1 ⭐ na primeira vez
  // (o som de reacender também é acumulado desde o boot — mede o delta)
  const moedasAntesPt = teste.estadoPostes().moedas;
  const reacendeuAntes = teste.estadoPostes().sons.reacendeu;
  const popAntesPt = teste.estadoPopup().ativos;
  teste.voarAtePoste(15);
  rodarFrames(2);
  const pt4 = teste.estadoPostes();
  ok(!!pt4 && pt4.postes[15].aceso, 'poste reacendido ao voar perto');
  ok(!!pt4 && pt4.moedas === moedasAntesPt + POSTES.recompensa && pt4.moedasNoite === POSTES.recompensa,
    `reacender paga +${POSTES.recompensa} ⭐ exato (moedas ${moedasAntesPt} -> ${pt4 && pt4.moedas}, noite ${pt4 && pt4.moedasNoite})`);
  ok(!!pt4 && pt4.reacendidos === 1 && pt4.totalEstatisticas === 1, `estatística conta 1 poste (reacendidos=${pt4 && pt4.reacendidos}, total=${pt4 && pt4.totalEstatisticas})`);
  ok(!!pt4 && pt4.sons.reacendeu === reacendeuAntes + 1, `som de reacender tocou 1x (reacendeu ${reacendeuAntes} -> ${pt4 && pt4.sons.reacendeu})`);
  const pqPt = teste.estadoPopup();
  ok(!!pqPt && pqPt.lista.slice(popAntesPt).some(p => p.texto === `+${POSTES.recompensa} ⭐ 💡` && p.classe === 'poste'),
    `popup "+${POSTES.recompensa} ⭐ 💡" (novos=${JSON.stringify(pqPt && pqPt.lista.slice(popAntesPt))})`);
  // o mesmo poste não paga de novo na mesma noite (nada de fazenda de ⭐):
  // primeiro afasta o jogador do poste (ele está parado em cima da
  // lâmpada e reacenderia na hora), apaga de novo e só então voa até ele
  teste.voarAtePoste(0);
  rodarFrames(2);
  teste.apagarPosteTeste(15);
  rodarFrames(40);
  teste.voarAtePoste(15);
  rodarFrames(2);
  const pt5 = teste.estadoPostes();
  ok(!!pt5 && pt5.postes[15].aceso && pt5.moedas === moedasAntesPt + POSTES.recompensa,
    `2º reacender do mesmo poste não paga (moedas=${pt5 && pt5.moedas})`);
  ok(!!pt5 && pt5.reacendidos === 1, `contador da noite não sobe no 2º reacender (reacendidos=${pt5 && pt5.reacendidos})`);
  // o Comedor congelado pelo Pó não apaga: noite nova, Pó, Comedor
  // colado no poste — o poste continua aceso
  teste.novaNoite(2);
  rodarFrames(3);
  teste.definirPo(3);
  elementos['btn-po'].click();
  teste.moverComedorPertoPoste(0, 15);
  rodarFrames(5);
  const pt6 = teste.estadoPostes();
  ok(!!pt6 && pt6.apagados === 0 && pt6.postes[15].aceso, `Comedor congelado não apaga (apagados=${pt6 && pt6.apagados})`);
  // a pausa congela o fade do poste (a lâmpada não escurece parado)
  teste.apagarPosteTeste(0);
  const nivelPausa = teste.estadoPostes().postes[0].nivel;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const ptPausa = teste.estadoPostes();
  ok(!!ptPausa && ptPausa.postes[0].nivel === nivelPausa, `fade congelado na pausa (nivel=${ptPausa && ptPausa.postes[0].nivel})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(40);
  const ptPausa2 = teste.estadoPostes();
  ok(!!ptPausa2 && ptPausa2.postes[0].nivel === 0, `fade retoma ao continuar (nivel=${ptPausa2 && ptPausa2.postes[0].nivel})`);
  // Noite Infinita: o reacender soma nos pontos da corrida e o pago
  // não zera entre as ondas (a corrida é uma só)
  teste.iniciarInfinito();
  rodarFrames(5);
  const ptInf0 = teste.estadoPostes();
  ok(!!ptInf0 && ptInf0.acesos === 16 && ptInf0.reacendidos === 0, `onda 1 começa com a rua acesa (acesos=${ptInf0 && ptInf0.acesos})`);
  const pontosAntesPt = teste.estadoInfinito().pontos;
  teste.apagarPosteTeste(15);
  rodarFrames(40);
  teste.voarAtePoste(15);
  rodarFrames(2);
  const ptInf = teste.estadoPostes();
  ok(!!ptInf && ptInf.moedasNoite === POSTES.recompensa && teste.estadoInfinito().pontos === pontosAntesPt + POSTES.recompensa,
    `reacender na Infinita soma +${POSTES.recompensa} nos pontos (pontos ${pontosAntesPt} -> ${teste.estadoInfinito().pontos})`);
  teste.irParaOndaInfinita(2);
  rodarFrames(5);
  const ptOnda2 = teste.estadoPostes();
  ok(!!ptOnda2 && ptOnda2.acesos === 16, `onda 2 começa com a rua acesa (acesos=${ptOnda2 && ptOnda2.acesos})`);
  teste.apagarPosteTeste(15);
  rodarFrames(40);
  const moedasOnda2 = teste.estadoPostes().moedas;
  teste.voarAtePoste(15);
  rodarFrames(2);
  const ptOnda2b = teste.estadoPostes();
  ok(!!ptOnda2b && ptOnda2b.moedas === moedasOnda2, `onda 2: poste já pago não paga de novo (moedas=${ptOnda2b && ptOnda2b.moedas})`);
  // fim de noite de verdade: reacender 1 poste e entregar os 3 pedidos
  // da Noite 1 — o resumo cita os postes e a noite nova zera o contador
  teste.novaNoite(1);
  rodarFrames(3);
  teste.apagarPosteTeste(3);
  rodarFrames(40);
  teste.voarAtePoste(3);
  rodarFrames(2);
  teste.limparDourado(); teste.limparRelampago();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('💡') && String(elementos['fim-detalhe'].textContent).includes('poste'),
    `resumo do fim de noite cita os postes ("${elementos['fim-detalhe'].textContent}")`);
  ok(teste.estadoPostes().acesos === 16, `postes voltam a acender no fim da noite (acesos=${teste.estadoPostes().acesos})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const ptNovo = teste.estadoPostes();
  ok(!!ptNovo && ptNovo.acesos === 16 && ptNovo.reacendidos === 0 && ptNovo.postes.every(p => p.pago === false),
    `noite nova: rua acesa, contador zerado e pago zerado (acesos=${ptNovo && ptNovo.acesos})`);
  // voltar ao menu: a rua volta a ficar acesa e as estatísticas mostram os postes
  teste.apagarPosteTeste(5);
  rodarFrames(40);
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  rodarFrames(3);
  ok(teste.estadoPostes().acesos === 16, `postes acesos no menu (acesos=${teste.estadoPostes().acesos})`);
  const totalPt = teste.estadoPostes().totalEstatisticas;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-postes'].textContent) === String(totalPt),
    `estat-postes: ${elementos['estat-postes'].textContent} (esperado ${totalPt})`);
  elementos['btn-estatisticas-voltar'].click();
  // HTML e CSS batem com o JS novo
  const htmlPt = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlPt.includes('id="estat-postes"'), 'index.html tem a linha de postes nas estatísticas');
  ok(htmlPt.includes('reacendê-lo'), 'index.html explica os postes no menu');
  const cssPt = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssPt.includes('.popup-pontos.poste'), 'CSS tem o popup do poste (.popup-pontos.poste)');
}

// ---------- 🛣️ Chão e ruas com vida: textura no chão, ruas completas e vaga-lumes ----------
// constantes de tuning: 36 vaga-lumes, voando baixo (0,6–2,6u) sobre
// jardins e ruas, ponto de luz 0,55u, verde-dourado claro como o Pirilampo
ok(!!RUAS, 'config RUAS existe em sonhos.js');
ok(RUAS.vagalumes === 36, `RUAS: vagalumes=${RUAS && RUAS.vagalumes} (esperado 36)`);
ok(RUAS.vagalumeAltura[0] === 0.6 && RUAS.vagalumeAltura[1] === 2.6, `RUAS: vagalumeAltura=[${RUAS && RUAS.vagalumeAltura}] (esperado [0.6, 2.6])`);
ok(RUAS.vagalumeTamanho === 0.55, `RUAS: vagalumeTamanho=${RUAS && RUAS.vagalumeTamanho} (esperado 0.55)`);
ok(RUAS.vagalumeCor === 0xcfe89a, `RUAS: vagalumeCor=#${RUAS && RUAS.vagalumeCor.toString(16)} (esperado #cfe89a)`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const r0 = teste.estadoRuas();
  // texturas: grama e asfalto com mapa procedural, com repetição própria por plano
  ok(!!r0 && r0.texturaGrama, 'grama com textura procedural (map no chaoMat)');
  ok(!!r0 && r0.texturaAsfalto, 'asfalto com textura nas duas ruas (map em ruaMat e ruaMat2)');
  ok(!!r0 && r0.repeticaoGrama[0] === 6 && r0.repeticaoGrama[1] === 4, `grama: repeat ${r0 && r0.repeticaoGrama} (esperado 6,4)`);
  ok(!!r0 && r0.repeticaoAsfalto[0] === 10 && r0.repeticaoAsfalto[1] === 1, `asfalto principal: repeat ${r0 && r0.repeticaoAsfalto} (esperado 10,1)`);
  ok(!!r0 && r0.repeticaoAsfalto2[0] === 1 && r0.repeticaoAsfalto2[1] === 8, `asfalto transversal: repeat ${r0 && r0.repeticaoAsfalto2} (esperado 1,8)`);
  // vaga-lumes: 36, visíveis na noite, fora das casas e da Agência, baixos
  ok(!!r0 && r0.vagalumesTotal === 36, `36 vaga-lumes no bairro (total=${r0 && r0.vagalumesTotal})`);
  ok(!!r0 && r0.vagalumesVisiveis, 'vaga-lumes visíveis durante a noite');
  ok(!!r0 && r0.vagalumesDentroDeCasa === 0, 'nenhum vaga-lume dentro de uma casa');
  ok(!!r0 && r0.vagalumesDentroDaAgencia === 0, 'nenhum vaga-lume dentro da Agência');
  ok(!!r0 && r0.vagalumesY.every(y => y >= 0.2 && y <= 3.0), `vaga-lumes baixos (y entre ${r0 && Math.min(...r0.vagalumesY).toFixed(2)} e ${r0 && Math.max(...r0.vagalumesY).toFixed(2)}, faixa 0,2–3,0)`);
  ok(!!r0 && r0.vagalumesBrilho.every(b => b >= 0.1 && b <= 1), 'brilho dos vaga-lumes na faixa 0,1–1 (nunca apagam de vez)');
  // piscam: o brilho muda com o tempo (ao menos um dos 36 muda em 30 frames)
  const brilhoAntes = teste.estadoRuas().vagalumesBrilho;
  rodarFrames(30);
  const brilhoDepois = teste.estadoRuas().vagalumesBrilho;
  ok(brilhoAntes.some((b, i) => Math.abs(b - brilhoDepois[i]) > 0.001), 'vaga-lumes piscam (o brilho muda com o tempo)');
  // dançam: a altura muda com o tempo (ao menos um dos 36 muda em 30 frames)
  const yAntes = teste.estadoRuas().vagalumesY;
  rodarFrames(30);
  const yDepois = teste.estadoRuas().vagalumesY;
  ok(yAntes.some((y, i) => Math.abs(y - yDepois[i]) > 0.001), 'vaga-lumes dançam (a altura muda com o tempo)');
  // chuva: as duas ruas molham juntas (rugosidade 0,25 nas duas, volta a 1 sem chuva)
  teste.configurarChuva(1);
  rodarFrames(2);
  ok(teste.estadoChuva().ruaRugosidade === 0.25 && teste.estadoRuas().ruaRugosidade2 === 0.25,
    `chuva molha as duas ruas (rugosidade ${teste.estadoChuva().ruaRugosidade} / ${teste.estadoRuas().ruaRugosidade2}, esperado 0,25)`);
  teste.configurarChuva(0);
  rodarFrames(2);
  ok(teste.estadoChuva().ruaRugosidade === 1 && teste.estadoRuas().ruaRugosidade2 === 1,
    `sem chuva as duas ruas secam (rugosidade ${teste.estadoChuva().ruaRugosidade} / ${teste.estadoRuas().ruaRugosidade2}, esperado 1)`);
  // pausa: os vaga-lumes congelam (brilho e altura idênticos por 10 frames)
  elementos['btn-pausa'].onclick();
  rodarFrames(5);
  const pausaBrilho = teste.estadoRuas().vagalumesBrilho;
  const pausaY = teste.estadoRuas().vagalumesY;
  rodarFrames(10);
  const pausaBrilho2 = teste.estadoRuas().vagalumesBrilho;
  const pausaY2 = teste.estadoRuas().vagalumesY;
  ok(pausaBrilho.every((b, i) => b === pausaBrilho2[i]) && pausaY.every((y, i) => y === pausaY2[i]),
    'pausa congela os vaga-lumes (brilho e altura idênticos por 10 frames)');
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  // menu: os vaga-lumes somem e voltam na noite nova
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  rodarFrames(3);
  ok(teste.estadoRuas().vagalumesVisiveis === false, 'vaga-lumes escondidos no menu');
  teste.novaNoite(1);
  rodarFrames(5);
  ok(teste.estadoRuas().vagalumesVisiveis, 'vaga-lumes voltam na noite nova');
  // regressão: a cena continua abaixo do teto de meshes do celular
  let meshesDepois = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesDepois++; });
  ok(meshesDepois < 900, `meshes na cena com as ruas novas: ${meshesDepois} (< 900, sem estourar o celular)`);
  // HTML bate com o JS novo
  const htmlRu = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlRu.includes('vaga-lumes dançando'), 'index.html explica os vaga-lumes no menu');
}

// ---------- 🧭 IA dos Comedores menos previsível: farejo em patrulha e pinça na perseguição ----------
// constantes de tuning: 45% de chance de farejar ao chegar ao ponto de
// patrulha, pausa de 1,2–2,5s girando a 0,9 rad/s, interceptação com
// antecipação de até 0,9s presa aos limites do voo (x ±68, z ±46, y 2–20)
ok(!!IA_COMEDORES, 'config IA_COMEDORES existe em sonhos.js');
ok(IA_COMEDORES.farejoChance === 0.45, `IA_COMEDORES: farejoChance=${IA_COMEDORES && IA_COMEDORES.farejoChance} (esperado 0.45)`);
ok(IA_COMEDORES.farejoMin === 1.2 && IA_COMEDORES.farejoMax === 2.5, `IA_COMEDORES: farejo=[${IA_COMEDORES && IA_COMEDORES.farejoMin}, ${IA_COMEDORES && IA_COMEDORES.farejoMax}] (esperado [1.2, 2.5])`);
ok(IA_COMEDORES.farejoGiro === 0.9, `IA_COMEDORES: farejoGiro=${IA_COMEDORES && IA_COMEDORES.farejoGiro} (esperado 0.9)`);
ok(IA_COMEDORES.pincaAntecipacaoMax === 0.9, `IA_COMEDORES: pincaAntecipacaoMax=${IA_COMEDORES && IA_COMEDORES.pincaAntecipacaoMax} (esperado 0.9)`);
ok(IA_COMEDORES.pincaLimite.x === 68 && IA_COMEDORES.pincaLimite.z === 46 && IA_COMEDORES.pincaLimite.yMin === 2 && IA_COMEDORES.pincaLimite.yMax === 20,
  `IA_COMEDORES: pincaLimite x=${IA_COMEDORES && IA_COMEDORES.pincaLimite.x} z=${IA_COMEDORES && IA_COMEDORES.pincaLimite.z} y=[${IA_COMEDORES && IA_COMEDORES.pincaLimite.yMin}, ${IA_COMEDORES && IA_COMEDORES.pincaLimite.yMax}] (esperado 68/46/[2, 20])`);
if (teste) {
  teste.novaNoite(2); // 1 Comedor
  rodarFrames(5);
  teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a perseguição do "a pausa não cega" precisa começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da perseguição');
  // --- farejo: parado, girando, e volta a patrulhar quando acaba ---
  // (o Comedor fica longe do jogador para não começar perseguição)
  ok(teste.moverComedorPerto(60), 'moverComedorPerto afasta o Comedor a 60u');
  ok(teste.forcarFarejo(5000), 'forcarFarejo pausa o Comedor por 5s');
  rodarFrames(2);
  let ia0 = teste.estadoIA();
  ok(!!ia0 && ia0.comedores.length === 1 && ia0.comedores[0].farejando,
    `farejando após forçar (farejando=${ia0 && ia0.comedores[0] && ia0.comedores[0].farejando})`);
  // parado: quase não se desloca no plano XZ em 10 frames (o balanço
  // de flutuação mexe só o y, então o XZ é o invariante certo)
  const fx0 = ia0.comedores[0].x, fz0 = ia0.comedores[0].z, fr0 = ia0.comedores[0].rotY;
  rodarFrames(10);
  ia0 = teste.estadoIA();
  const dFarejo = Math.hypot(ia0.comedores[0].x - fx0, ia0.comedores[0].z - fz0);
  ok(dFarejo < 0.5, `farejando, o Comedor quase não anda (deslocamento XZ=${dFarejo.toFixed(2)}u em 10 frames, esperado < 0,5)`);
  // girando: o olhar varre o bairro enquanto fareja
  ok(Math.abs(ia0.comedores[0].rotY - fr0) > 0.05,
    `farejando, o Comedor gira olhando ao redor (ΔrotY=${(ia0.comedores[0].rotY - fr0).toFixed(2)} rad em 10 frames, esperado > 0,05)`);
  // a pausa não cega: perto do jogador, a perseguição começa na hora
  ok(teste.moverComedorPerto(10), 'moverComedorPerto traz o Comedor farejando para 10u');
  rodarFrames(3);
  ia0 = teste.estadoIA();
  ok(!!ia0 && ia0.comedores[0].perseguindo && !ia0.comedores[0].farejando,
    `pausa não cega: persegue a 10u (perseguindo=${ia0 && ia0.comedores[0] && ia0.comedores[0].perseguindo}, farejando=${ia0 && ia0.comedores[0] && ia0.comedores[0].farejando})`);
  // a pausa acaba sozinha e o Comedor volta a patrulhar
  ok(teste.moverComedorPerto(60), 'afasta o Comedor de novo a 60u');
  ok(teste.forcarFarejo(500), 'forcarFarejo com pausa curta (500ms)');
  rodarFrames(2);
  ok(teste.estadoIA().comedores[0].farejando, 'farejando na pausa curta');
  let acabou = false;
  for (let i = 0; i < 400 && !acabou; i++) { rodarFrames(1); acabou = !teste.estadoIA().comedores[0].farejando; }
  ok(acabou, 'a pausa acaba sozinha (farejando=false em até 400 frames)');
  // o alvo fica longe (40u) para a patrulha não chegar nele durante a medição
  const iaPos = teste.estadoIA().comedores[0];
  ok(teste.definirAlvoPatrulha(iaPos.x + 40, iaPos.y, iaPos.z), 'alvo da patrulha a 40u do Comedor');
  const px0 = teste.estadoIA().comedores[0].x, pz0 = teste.estadoIA().comedores[0].z;
  rodarFrames(30);
  const iaVolta = teste.estadoIA().comedores[0];
  const dVolta = Math.hypot(iaVolta.x - px0, iaVolta.z - pz0);
  ok(!iaVolta.farejando && dVolta > 2,
    `depois da pausa, o Comedor volta a patrulhar (deslocamento XZ=${dVolta.toFixed(2)}u em 30 frames, farejando=${iaVolta.farejando})`);
  // --- chegada ao ponto: ou fareja, ou escolhe um ponto novo ---
  // (o alvo vai para 5u do Comedor, longe do jogador, e o teste espera
  // a chegada — sem depender do sorteio de 45%, que decide qual dos dois)
  const iaAntes = teste.estadoIA().comedores[0];
  ok(teste.definirAlvoPatrulha(iaAntes.x + 5, iaAntes.y, iaAntes.z), 'alvo da patrulha a 5u do Comedor');
  let chegou = false;
  for (let i = 0; i < 300 && !chegou; i++) {
    rodarFrames(1);
    const e = teste.estadoIA().comedores[0];
    chegou = e.farejando || Math.hypot(e.alvoX - (iaAntes.x + 5), e.alvoY - iaAntes.y, e.alvoZ - iaAntes.z) > 0.01;
  }
  ok(chegou, 'ao chegar ao ponto, fareja ou escolhe outro (em até 300 frames)');
  // --- pinça: com 2 perseguindo, o 2º corta o caminho ---
  // (Noite 3: exatamente 2 Comedores, sem o vento da Noite 4)
  teste.novaNoite(3);
  rodarFrames(5);
  teste.limparNuvens();
  // jogador no ar, voando para +x a 10 u/s
  teste.moverJogador(0, 8, 0);
  teste.definirVel(10, 0, 0);
  ok(teste.moverComedorIndice(0, 15), 'Comedor 0 a 15u do jogador (+x)');
  ok(teste.moverComedorIndice(1, -15), 'Comedor 1 a 15u do jogador (−x)');
  rodarFrames(2);
  const iaPinca = teste.estadoIA();
  ok(!!iaPinca && iaPinca.comedores[0].perseguindo && !iaPinca.comedores[0].interceptando,
    `o 1º persegue direto (perseguindo=${iaPinca && iaPinca.comedores[0] && iaPinca.comedores[0].perseguindo}, interceptando=${iaPinca && iaPinca.comedores[0] && iaPinca.comedores[0].interceptando})`);
  ok(!!iaPinca && iaPinca.comedores[1].perseguindo && iaPinca.comedores[1].interceptando,
    `o 2º intercepta (perseguindo=${iaPinca && iaPinca.comedores[1] && iaPinca.comedores[1].perseguindo}, interceptando=${iaPinca && iaPinca.comedores[1] && iaPinca.comedores[1].interceptando})`);
  // o ponto previsto fica à frente do jogador, na direção do voo
  const avanco = iaPinca.comedores[1].previstoX - iaPinca.jogador.x;
  ok(avanco > 4 && avanco < 9.5,
    `ponto previsto à frente do jogador (avanço=${avanco.toFixed(2)}u em +x, esperado 4–9,5)`);
  // a pinça se lê no movimento: o perseguidor vai para −x (atrás do
  // jogador) e o interceptador vai para +x (cortando o caminho)
  const c0x0 = iaPinca.comedores[0].x, c1x0 = iaPinca.comedores[1].x;
  for (let i = 0; i < 10; i++) { teste.definirVel(10, 0, 0); rodarFrames(1); }
  const iaPinca2 = teste.estadoIA();
  ok(iaPinca2.comedores[0].x < c0x0,
    `perseguidor voa atrás do jogador (x ${c0x0.toFixed(1)} → ${iaPinca2.comedores[0].x.toFixed(1)})`);
  ok(iaPinca2.comedores[1].x > c1x0,
    `interceptador corta o caminho à frente (x ${c1x0.toFixed(1)} → ${iaPinca2.comedores[1].x.toFixed(1)})`);
  // virar quebra a previsão: o ponto previsto muda de lado
  teste.definirVel(-10, 0, 0);
  rodarFrames(2);
  const iaVirou = teste.estadoIA();
  const avanco2 = iaVirou.comedores[1].previstoX - iaVirou.jogador.x;
  ok(avanco2 < -4 && avanco2 > -9.5,
    `virando, o ponto previsto muda de lado (avanço=${avanco2.toFixed(2)}u em −x, esperado −9,5–−4)`);
  // com 1 Comedor perseguindo, nada de interceptação (Noite 2)
  teste.novaNoite(2);
  rodarFrames(5);
  teste.limparNuvens();
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — o Comedor sozinho precisa perseguir fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da perseguição');
  ok(teste.moverComedorPerto(15), 'Noite 2: Comedor a 15u do jogador');
  rodarFrames(2);
  const iaUm = teste.estadoIA();
  ok(!!iaUm && iaUm.comedores[0].perseguindo && !iaUm.comedores[0].interceptando,
    `sozinho, o Comedor persegue direto (perseguindo=${iaUm && iaUm.comedores[0] && iaUm.comedores[0].perseguindo}, interceptando=${iaUm && iaUm.comedores[0] && iaUm.comedores[0].interceptando})`);
  // regressão: a patrulha continua andando quando não fareja
  ok(teste.moverComedorPerto(60), 'afasta o Comedor a 60u para medir a patrulha');
  rodarFrames(2);
  const r0 = teste.estadoIA().comedores[0];
  ok(teste.definirAlvoPatrulha(r0.x + 40, r0.y, r0.z), 'alvo da patrulha a 40u para a regressão');
  rodarFrames(30);
  const r1 = teste.estadoIA().comedores[0];
  const dPatrulha = Math.hypot(r1.x - r0.x, r1.z - r0.z);
  ok(!r1.farejando && dPatrulha > 2,
    `patrulha anda sem farejo (deslocamento XZ=${dPatrulha.toFixed(2)}u em 30 frames, farejando=${r1.farejando})`);
  // regressão: meshes continuam abaixo do teto (a IA não cria mesh)
  let meshesIA = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesIA++; });
  ok(meshesIA < 900, `meshes na cena com a IA nova: ${meshesIA} (< 900)`);
}

// ---------- 🐾 Sinal do farejo: o Comedor farejando se lê de longe ----------
// (o farejo era só uma rotação lenta — invisível a distância. Agora o
// estado se lê: "?" âmbar acima da cabeça, nariz para baixo farejando
// o chão e "snf" audível de perto, uma só vez por entrada no alcance.
// Sem regra nova: a pausa continua não cegando — a caçada apaga o
// sinal na hora. Sprite, não mesh: o orçamento de meshes não se mexe.)
ok(!!IA_COMEDORES.sinalFarejo, 'config IA_COMEDORES.sinalFarejo existe em sonhos.js');
ok(IA_COMEDORES.sinalFarejo.cor === '#ffcf5c' && IA_COMEDORES.sinalFarejo.altura === 3.2 && IA_COMEDORES.sinalFarejo.escala === 1.3,
  `sinalFarejo: cor=${IA_COMEDORES.sinalFarejo && IA_COMEDORES.sinalFarejo.cor} altura=${IA_COMEDORES.sinalFarejo && IA_COMEDORES.sinalFarejo.altura} escala=${IA_COMEDORES.sinalFarejo && IA_COMEDORES.sinalFarejo.escala} (esperado #ffcf5c/3.2/1.3)`);
ok(IA_COMEDORES.sinalFarejo.inclinacao === 0.35 && IA_COMEDORES.sinalFarejo.somAlcance === 25,
  `sinalFarejo: inclinacao=${IA_COMEDORES.sinalFarejo && IA_COMEDORES.sinalFarejo.inclinacao} somAlcance=${IA_COMEDORES.sinalFarejo && IA_COMEDORES.sinalFarejo.somAlcance} (esperado 0.35/25)`);
if (teste) {
  teste.novaNoite(2); // 1 Comedor
  rodarFrames(5);
  teste.limparNuvens(); // a nuvem não pode esconder o jogador nesta seção
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — a caçada do "na caça, o sinal apaga" precisa começar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da caçada');
  // sem farejo: sem "?", sem inclinação
  let s0 = teste.estadoIA().comedores[0];
  ok(!s0.farejoSinal, `sem farejo, sem "?" (farejoSinal=${s0.farejoSinal})`);
  ok(Math.abs(s0.inclinacao) < 0.05, `sem farejo, sem inclinação (inclinacao=${s0.inclinacao.toFixed(2)}, esperado ~0)`);
  // --- o "?" aparece com o farejo e o nariz desce ---
  ok(teste.moverComedorPerto(60), 'afasta o Comedor a 60u para o sinal');
  ok(teste.forcarFarejo(5000), 'forcarFarejo pausa o Comedor por 5s');
  rodarFrames(15); // o lerp da inclinação precisa de alguns frames
  let s1 = teste.estadoIA().comedores[0];
  ok(!!s1 && s1.farejando && s1.farejoSinal,
    `farejando, o "?" aparece (farejando=${s1 && s1.farejando}, farejoSinal=${s1 && s1.farejoSinal})`);
  ok(!!s1 && s1.inclinacao < -0.2,
    `farejando, o nariz desce (inclinacao=${s1 && s1.inclinacao.toFixed(2)}, esperado < -0,2)`);
  // --- longe, o farejo não se ouve; perto, ouve-se uma só vez ---
  // (60u > somAlcance 25: o "snf" não toca enquanto o Comedor está
  // longe. A contagem é global na sessão — o que vale é o delta, não
  // o zero: outras seções já fizeram Comedores farejarem perto.)
  const snf0 = teste.estadoIA().farejoComedorSom;
  rodarFrames(5);
  ok(teste.estadoIA().farejoComedorSom === snf0, `longe, o farejo não se ouve (snf=${teste.estadoIA().farejoComedorSom}, antes ${snf0})`);
  // a 22u ele está dentro do alcance e fora do gatilho de caça de 20u
  ok(teste.moverComedorPerto(22), 'traz o Comedor farejando para 22u');
  rodarFrames(3);
  const snf1 = teste.estadoIA().farejoComedorSom;
  ok(snf1 === snf0 + 1, `perto, o "snf" toca uma vez (snf=${snf1}, antes ${snf0})`);
  rodarFrames(15);
  ok(teste.estadoIA().farejoComedorSom === snf1,
    `o "snf" não repete no mesmo farejo (snf=${teste.estadoIA().farejoComedorSom})`);
  // sair do alcance rearma: entrar de novo toca de novo
  ok(teste.moverComedorPerto(60), 'afasta o Comedor para fora do alcance');
  rodarFrames(3);
  ok(teste.moverComedorPerto(22), 'traz o Comedor de volta para 22u');
  rodarFrames(3);
  ok(teste.estadoIA().farejoComedorSom === snf1 + 1,
    `reentrar no alcance toca de novo (snf=${teste.estadoIA().farejoComedorSom}, esperado ${snf1 + 1})`);
  // --- a caçada apaga o sinal na hora (a pausa não cega) ---
  ok(teste.moverComedorPerto(10), 'traz o Comedor para 10u (caça)');
  rodarFrames(3);
  let s2 = teste.estadoIA().comedores[0];
  ok(!!s2 && s2.perseguindo && !s2.farejando && !s2.farejoSinal,
    `na caça, o sinal apaga (perseguindo=${s2 && s2.perseguindo}, farejoSinal=${s2 && s2.farejoSinal})`);
  // --- a pausa acaba sozinha: o "?" some e o nariz volta ---
  ok(teste.moverComedorPerto(60), 'afasta o Comedor de novo a 60u');
  ok(teste.forcarFarejo(500), 'forcarFarejo com pausa curta (500ms)');
  rodarFrames(2);
  ok(teste.estadoIA().comedores[0].farejoSinal, '"?" ligado na pausa curta');
  let acabouSinal = false;
  for (let i = 0; i < 400 && !acabouSinal; i++) { rodarFrames(1); acabouSinal = !teste.estadoIA().comedores[0].farejoSinal; }
  ok(acabouSinal, 'o "?" some quando a pausa acaba (em até 400 frames)');
  // o alvo fica longe (40u) para a patrulha não chegar nele durante a
  // medição — senão um farejo novo sorteado no ponto rebaixaria o nariz
  // de novo e a medida misturaria as duas pausas (mesmo padrão da
  // seção da IA, que afasta o alvo antes de medir a patrulha)
  const s3pos = teste.estadoIA().comedores[0];
  ok(teste.definirAlvoPatrulha(s3pos.x + 40, s3pos.y, s3pos.z), 'alvo da patrulha a 40u para medir o retorno do nariz');
  rodarFrames(40); // o lerp da inclinação volta a 0
  const s3 = teste.estadoIA().comedores[0];
  ok(!s3.farejando && Math.abs(s3.inclinacao) < 0.05,
    `depois da pausa, o nariz volta (farejando=${s3.farejando}, inclinacao=${s3.inclinacao.toFixed(2)}, esperado ~0)`);
  // --- sons desligados: o "snf" não conta ---
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  ok(teste.forcarFarejo(5000), 'forcarFarejo com sons desligados');
  ok(teste.moverComedorPerto(22), 'Comedor farejando a 22u, sons desligados');
  const snfOff0 = teste.estadoIA().farejoComedorSom;
  rodarFrames(5);
  ok(teste.estadoIA().farejoComedorSom === snfOff0,
    `farejo sem som com sons desligados (snf=${teste.estadoIA().farejoComedorSom})`);
  ok(teste.estadoIA().comedores[0].farejoSinal, 'o "?" aparece mesmo com sons desligados (só o som some)');
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // regressão: o sinal é sprite, não mesh — o orçamento não se mexe
  let meshesSinal = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesSinal++; });
  ok(meshesSinal < 900, `meshes na cena com o sinal do farejo: ${meshesSinal} (< 900)`);
}

// ---------- 🐾 Sinal da pinça: o Comedor interceptador se lê de longe ----------
// (a pinça existia desde as 02:10, mas o papel do interceptador não se
// lia: os dois Comedores perseguindo pareciam iguais e o jogador só
// percebia o cerco quando o segundo aparecia na frente dele. Agora o
// interceptador mostra "!" laranja acima da cabeça, com o mesmo pulso
// suave do "?" do farejo — sem regra nova, sem som novo, sem mesh nova.
// O "!" nunca aparece junto com o "?" (a caçada cancela o farejo) e
// some na hora quando o papel passa ao próximo Comedor.)
ok(!!IA_COMEDORES.sinalPinca, 'config IA_COMEDORES.sinalPinca existe em sonhos.js');
ok(IA_COMEDORES.sinalPinca.cor === '#ff9a3d' && IA_COMEDORES.sinalPinca.altura === 3.2 && IA_COMEDORES.sinalPinca.escala === 1.3,
  `sinalPinca: cor=${IA_COMEDORES.sinalPinca && IA_COMEDORES.sinalPinca.cor} altura=${IA_COMEDORES.sinalPinca && IA_COMEDORES.sinalPinca.altura} escala=${IA_COMEDORES.sinalPinca && IA_COMEDORES.sinalPinca.escala} (esperado #ff9a3d/3.2/1.3)`);
if (teste) {
  // --- 2 perseguindo: o 1º vai direto (sem "!"), o 2º intercepta (com "!") ---
  teste.novaNoite(3); // exatamente 2 Comedores
  rodarFrames(5);
  teste.limparNuvens();
  teste.moverJogador(0, 8, 0);
  teste.definirVel(0, 0, 0);
  ok(teste.moverComedorIndice(0, 15), 'Comedor 0 a 15u do jogador (+x)');
  ok(teste.moverComedorIndice(1, -15), 'Comedor 1 a 15u do jogador (−x)');
  rodarFrames(2);
  let p0 = teste.estadoIA();
  ok(!!p0 && p0.comedores[0].perseguindo && !p0.comedores[0].interceptando && !p0.comedores[0].pincaSinal,
    `o 1º persegue direto, sem "!" (perseguindo=${p0 && p0.comedores[0] && p0.comedores[0].perseguindo}, interceptando=${p0 && p0.comedores[0] && p0.comedores[0].interceptando}, pincaSinal=${p0 && p0.comedores[0] && p0.comedores[0].pincaSinal})`);
  ok(!!p0 && p0.comedores[1].perseguindo && p0.comedores[1].interceptando && p0.comedores[1].pincaSinal,
    `o 2º intercepta, com "!" (perseguindo=${p0 && p0.comedores[1] && p0.comedores[1].perseguindo}, interceptando=${p0 && p0.comedores[1] && p0.comedores[1].interceptando}, pincaSinal=${p0 && p0.comedores[1] && p0.comedores[1].pincaSinal})`);
  // --- 3 perseguindo: só o 1º vai direto; o 2º e o 3º interceptam ---
  // (a pinça com 3+ Comedores estava só no código desde o ciclo da IA)
  teste.novaNoite(4); // 3 Comedores
  rodarFrames(5);
  teste.limparNuvens();
  teste.moverJogador(0, 8, 0);
  teste.definirVel(0, 0, 0);
  ok(teste.moverComedorIndice(0, 15), 'Noite 4: Comedor 0 a 15u');
  ok(teste.moverComedorIndice(1, -15), 'Noite 4: Comedor 1 a 15u');
  ok(teste.moverComedorIndice(2, 12), 'Noite 4: Comedor 2 a 12u');
  rodarFrames(2);
  let p1 = teste.estadoIA();
  ok(!!p1 && p1.comedores.length === 3, `Noite 4 tem 3 Comedores (comedores=${p1 && p1.comedores.length})`);
  ok(!!p1 && p1.comedores[0].perseguindo && !p1.comedores[0].pincaSinal,
    `com 3, o 1º vai direto sem "!" (pincaSinal=${p1 && p1.comedores[0] && p1.comedores[0].pincaSinal})`);
  ok(!!p1 && p1.comedores[1].interceptando && p1.comedores[1].pincaSinal,
    `com 3, o 2º intercepta com "!" (interceptando=${p1 && p1.comedores[1] && p1.comedores[1].interceptando}, pincaSinal=${p1 && p1.comedores[1] && p1.comedores[1].pincaSinal})`);
  ok(!!p1 && p1.comedores[2].interceptando && p1.comedores[2].pincaSinal,
    `com 3, o 3º intercepta com "!" (interceptando=${p1 && p1.comedores[2] && p1.comedores[2].interceptando}, pincaSinal=${p1 && p1.comedores[2] && p1.comedores[2].pincaSinal})`);
  // --- 👹 personalidades: o papel NÃO passa — ele é da personalidade,
  // não do índice. O Caçador desiste e o Emboscador continua cortando
  // o caminho (com "!"), e o Volúvel continua flanqueando (com "!").
  // Antes, o 2º virava o perseguidor direto quando o 1º desistia;
  // agora quem é quem se lê na cor dos olhos e o papel fica.
  ok(teste.moverComedorIndice(0, 60), 'o Caçador se afasta a 60u e desiste');
  rodarFrames(3);
  let p2 = teste.estadoIA();
  ok(!!p2 && !p2.comedores[0].perseguindo && !p2.comedores[0].pincaSinal,
    `o Caçador parou de perseguir e o "!" dele apagou (perseguindo=${p2 && p2.comedores[0] && p2.comedores[0].perseguindo}, pincaSinal=${p2 && p2.comedores[0] && p2.comedores[0].pincaSinal})`);
  ok(!!p2 && p2.comedores[1].perseguindo && p2.comedores[1].interceptando && p2.comedores[1].pincaSinal,
    `o Emboscador continua interceptando com "!" (perseguindo=${p2 && p2.comedores[1] && p2.comedores[1].perseguindo}, interceptando=${p2 && p2.comedores[1] && p2.comedores[1].interceptando}, pincaSinal=${p2 && p2.comedores[1] && p2.comedores[1].pincaSinal})`);
  ok(!!p2 && p2.comedores[2].perseguindo && p2.comedores[2].interceptando && p2.comedores[2].pincaSinal,
    `o Volúvel continua flanqueando com "!" (interceptando=${p2 && p2.comedores[2] && p2.comedores[2].interceptando}, pincaSinal=${p2 && p2.comedores[2] && p2.comedores[2].pincaSinal})`);
  // --- sozinho, o Comedor persegue direto: sem "!" em ninguém ---
  teste.novaNoite(2); // 1 Comedor
  rodarFrames(5);
  teste.limparNuvens();
  // 🛡️ Zona Segura (2026-12-08): a noite começa protegida no nascimento
  // — o Comedor sozinho (e o Alfa, logo abaixo) precisa caçar fora da zona
  ok(teste.sairDaZona(), 'sairDaZona leva o jogador para fora da zona antes da perseguição');
  ok(teste.moverComedorPerto(15), 'Noite 2: Comedor a 15u do jogador');
  rodarFrames(2);
  let p3 = teste.estadoIA();
  ok(!!p3 && p3.comedores[0].perseguindo && !p3.comedores[0].interceptando && !p3.comedores[0].pincaSinal,
    `sozinho, persegue direto sem "!" (perseguindo=${p3 && p3.comedores[0] && p3.comedores[0].perseguindo}, pincaSinal=${p3 && p3.comedores[0] && p3.comedores[0].pincaSinal})`);
  // --- o "!" nunca aparece junto com o "?" (a caçada cancela o farejo) ---
  ok(teste.moverComedorPerto(60), 'afasta o Comedor a 60u para o farejo');
  ok(teste.forcarFarejo(5000), 'forcarFarejo pausa o Comedor por 5s');
  rodarFrames(2);
  let p4 = teste.estadoIA().comedores[0];
  ok(!!p4 && p4.farejando && p4.farejoSinal && !p4.pincaSinal,
    `farejando, "?" sim e "!" não (farejoSinal=${p4 && p4.farejoSinal}, pincaSinal=${p4 && p4.pincaSinal})`);
  // --- 👹 o Alfa é Caçador: vai direto, sem "!" (a pinça com o Alfa
  // era o papel por índice — agora o papel é da personalidade e o
  // chefe caça direto sempre)
  ok(teste.forcarEvento('alfa'), 'forcarEvento(alfa) traz o Comedor Alfa');
  ok(teste.moverComedorPerto(15), 'Comedor comum a 15u do jogador');
  ok(teste.moverAlfaPerto(15), 'Alfa a 15u do jogador');
  rodarFrames(2);
  let p5 = teste.estadoIA();
  ok(!!p5 && p5.comedores.length === 2, `com o Alfa, são 2 Comedores (comedores=${p5 && p5.comedores.length})`);
  ok(!!p5 && p5.comedores[1].alfa, `o 2º é o Alfa (alfa=${p5 && p5.comedores[1] && p5.comedores[1].alfa})`);
  ok(!!p5 && p5.comedores[1].personalidade === 'cacador', `o Alfa é Caçador (personalidade=${p5 && p5.comedores[1] && p5.comedores[1].personalidade})`);
  ok(!!p5 && p5.comedores[0].perseguindo && !p5.comedores[0].pincaSinal,
    `o comum vai direto sem "!" (perseguindo=${p5 && p5.comedores[0] && p5.comedores[0].perseguindo}, pincaSinal=${p5 && p5.comedores[0] && p5.comedores[0].pincaSinal})`);
  ok(!!p5 && p5.comedores[1].perseguindo && !p5.comedores[1].interceptando && !p5.comedores[1].pincaSinal,
    `o Alfa vai direto sem "!" (perseguindo=${p5 && p5.comedores[1] && p5.comedores[1].perseguindo}, interceptando=${p5 && p5.comedores[1] && p5.comedores[1].interceptando}, pincaSinal=${p5 && p5.comedores[1] && p5.comedores[1].pincaSinal})`);
  // regressão: o sinal é sprite, não mesh — o orçamento não se mexe
  let meshesPinca = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesPinca++; });
  ok(meshesPinca < 900, `meshes na cena com o sinal da pinça: ${meshesPinca} (< 900)`);
}

// ---------- 🌱 Histórias sem texto nos jardins: um objeto por morador ----------
// (um objeto deliberado por jardim lê-se como intenção; três deles se
// mexem para o olho pegar de longe; sem luz, som ou textura nova)
ok(!!HISTORIAS_JARDIM, 'config HISTORIAS_JARDIM existe em sonhos.js');
ok(HISTORIAS_JARDIM.length === 8, `HISTORIAS_JARDIM: ${HISTORIAS_JARDIM && HISTORIAS_JARDIM.length} casas (esperado 8)`);
ok(new Set(HISTORIAS_JARDIM.map(h => h.tipo)).size === 8, `HISTORIAS_JARDIM: 8 tipos únicos (${HISTORIAS_JARDIM.map(h => h.tipo).join(', ')})`);
ok(HISTORIAS_JARDIM.filter(h => h.anim).length === 3, `HISTORIAS_JARDIM: 3 animados (${HISTORIAS_JARDIM.filter(h => h.anim).map(h => h.anim).join(', ')})`);
if (teste) {
  teste.novaNoite(1);
  rodarFrames(5);
  const j0 = teste.estadoJardins();
  ok(!!j0 && j0.total === 8, `8 histórias no bairro (total=${j0 && j0.total})`);
  // cada casa tem o seu objeto, com o morador certo, no jardim (fora da parede)
  const casasJ = teste.estadoCasas();
  const moradoresJ = ['Dona Lúcia', 'Seu Tonho', 'Vovó Nina', 'Beto', 'Dona Cida', 'Seu Zé', 'Luna', 'Theo'];
  let moradorCerto = true, foraDaParede = true, posFinita = true;
  j0.historias.forEach(h => {
    const c = casasJ[h.casa];
    if (h.morador !== moradoresJ[h.casa]) moradorCerto = false;
    if (!(Math.abs(h.x - c.x) > 5.0 || Math.abs(h.z - c.z) > 4.5)) foraDaParede = false;
    if (![h.x, h.y, h.z].every(Number.isFinite)) posFinita = false;
  });
  ok(moradorCerto, 'cada história pertence ao morador da casa');
  ok(foraDaParede, 'todos os objetos fora da caixa da casa (no jardim, não na parede)');
  ok(posFinita, 'posições das histórias finitas (sem NaN)');
  // cada objeto tem pelo menos 2 malhas e o total cabe no orçamento
  const meshesJardins = j0.historias.reduce((n, h) => n + h.meshes, 0);
  ok(j0.historias.every(h => h.meshes >= 2), `malhas por história: ${j0.historias.map(h => h.meshes).join(', ')} (>= 2 cada)`);
  ok(meshesJardins >= 28 && meshesJardins <= 40, `malhas das histórias: ${meshesJardins} (esperado 28–40)`);
  // a pipa do Theo voa sobre o jardim (no céu, não no chão) com a corda esticada
  const pipa = j0.historias.find(h => h.tipo === 'pipa');
  ok(!!pipa && pipa.y > 3.0 && pipa.y < 3.8, `pipa voando a ${pipa && pipa.y.toFixed(2)}u (esperado 3,0–3,8)`);
  const casaPipa = casasJ[pipa.casa];
  const distCorda = Math.hypot(pipa.x - (casaPipa.x + pipa.dx), pipa.y - 0.15);
  ok(!!pipa && pipa.corda !== null && Math.abs(pipa.corda - distCorda) < 0.05,
    `corda esticada até a pipa (corda=${pipa && pipa.corda && pipa.corda.toFixed(2)}u, distância=${distCorda.toFixed(2)}u)`);
  // --- os três animados se mexem (amplitude medida em 300 frames) ---
  const amostrarJardins = () => {
    const j = teste.estadoJardins();
    const balanco = j.historias.find(h => h.tipo === 'balanco');
    const telescopio = j.historias.find(h => h.tipo === 'telescopio');
    const pipaA = j.historias.find(h => h.tipo === 'pipa');
    return { balanco: balanco.rotX, telescopio: telescopio.rotY, pipaY: pipaA.y };
  };
  let minB = Infinity, maxB = -Infinity, minT = Infinity, maxT = -Infinity, minP = Infinity, maxP = -Infinity;
  for (let f = 0; f < 300; f++) {
    rodarFrames(1);
    const a = amostrarJardins();
    minB = Math.min(minB, a.balanco); maxB = Math.max(maxB, a.balanco);
    minT = Math.min(minT, a.telescopio); maxT = Math.max(maxT, a.telescopio);
    minP = Math.min(minP, a.pipaY); maxP = Math.max(maxP, a.pipaY);
  }
  ok(maxB - minB > 0.02, `cadeira balança (amplitude rotX=${(maxB - minB).toFixed(3)} rad em 300 frames, esperado > 0,02)`);
  ok(maxT - minT > 0.02, `telescópio varre o céu (amplitude rotY=${(maxT - minT).toFixed(3)} rad em 300 frames, esperado > 0,02)`);
  ok(maxP - minP > 0.2, `pipa voa balançando (amplitude y=${(maxP - minP).toFixed(2)}u em 300 frames, esperado > 0,2)`);
  // --- a pausa congela as histórias (nada se mexe pausado) ---
  const antesJ = amostrarJardins();
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const pausadoJ = amostrarJardins();
  ok(pausadoJ.balanco === antesJ.balanco && pausadoJ.telescopio === antesJ.telescopio && pausadoJ.pipaY === antesJ.pipaY,
    `histórias congeladas na pausa (balanço ${antesJ.balanco} -> ${pausadoJ.balanco}, telescópio ${antesJ.telescopio} -> ${pausadoJ.telescopio}, pipa ${antesJ.pipaY} -> ${pausadoJ.pipaY})`);
  elementos['btn-pausa-continuar'].onclick();
  // regressão: meshes continuam abaixo do teto (as histórias somam ~33)
  let meshesJardinsFim = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesJardinsFim++; });
  ok(meshesJardinsFim < 900, `meshes na cena com as histórias: ${meshesJardinsFim} (< 900)`);
}

// ---------- 🏅 Títulos de Entregador: a carreira do entregador ----------
// (F/P5 — progressão de longo prazo: cada entrega conta para sempre, o
// título atual aparece no menu com a barra até o próximo, e subir de
// título paga um bônus em ⭐ uma única vez. Pesquisa: gtstu.com —
// combinar recompensas rápidas com metas de longo prazo e mostrar a
// barra de progresso e o próximo marco direto no menu principal;
// productgrowth.in — barras de progresso e marcos no painel principal
// dão uma sensação contínua de conquista.)
{
  // --- a tabela: 7 títulos, marcos e bônus crescentes, nomes únicos ---
  ok(TITULOS.length === 7, `títulos: ${TITULOS.length} (esperado 7)`);
  ok(TITULOS[0].entregas === 0 && TITULOS[0].bonus === 0 && TITULOS[0].nome === 'Aprendiz de Sonhos',
    `primeiro título: ${TITULOS[0].nome} (0 entregas, +0 ⭐)`);
  ok(TITULOS.map(t => t.entregas).join(',') === '0,10,25,50,100,200,400',
    `marcos: ${TITULOS.map(t => t.entregas).join(',')} (esperado 0,10,25,50,100,200,400)`);
  ok(TITULOS.map(t => t.bonus).join(',') === '0,10,25,50,100,200,400',
    `bônus: ${TITULOS.map(t => t.bonus).join(',')} ⭐ (esperado 0,10,25,50,100,200,400)`);
  ok(new Set(TITULOS.map(t => t.nome)).size === 7, 'nomes dos títulos únicos');
  ok(new Set(TITULOS.map(t => t.icone)).size === 7, 'ícones dos títulos únicos');
  // --- indicePara: puro, nos marcos exatos (antes e depois de cada um) ---
  const casosTitulo = [[0, 0], [9, 0], [10, 1], [24, 1], [25, 2], [49, 2], [50, 3], [99, 3], [100, 4], [199, 4], [200, 5], [399, 5], [400, 6], [10000, 6]];
  let indiceOk = true;
  casosTitulo.forEach(([e, i]) => { if (Titulos.indicePara(e) !== i) indiceOk = false; });
  ok(indiceOk, 'indicePara nos marcos (0→0, 9→0, 10→1, 25→2, 50→3, 100→4, 200→5, 400→6, 10000→6)');
  // --- migração: save novo nasce com titulo 0; save antigo sem titulo ganha 0 ---
  ok(Save.padrao().titulo === 0, 'save novo nasce com titulo 0 (Aprendiz)');
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 5, noite: 2 }));
  ok(Save.load().titulo === 0, 'save antigo sem titulo migra para 0');
  // --- verificar: não paga sem subir, paga uma só vez, soma os pulos ---
  const fake0 = { moedas: 0, titulo: 0, estatisticas: { entregas: 9 } };
  const r0 = Titulos.verificar(fake0);
  ok(!r0.subiu && r0.bonus === 0 && fake0.moedas === 0 && fake0.titulo === 0,
    '9 entregas não sobem de título nem pagam');
  fake0.estatisticas.entregas = 10;
  const r1 = Titulos.verificar(fake0);
  ok(r1.subiu && r1.titulo.nome === 'Mensageiro da Noite' && r1.bonus === 10 && fake0.moedas === 10 && fake0.titulo === 1,
    '10 entregas sobem para Mensageiro da Noite (+10 ⭐)');
  const r1b = Titulos.verificar(fake0);
  ok(!r1b.subiu && r1b.bonus === 0 && fake0.moedas === 10,
    'o mesmo título não paga duas vezes');
  const fakeSalto = { moedas: 0, titulo: 0, estatisticas: { entregas: 250 } };
  const rS = Titulos.verificar(fakeSalto);
  ok(rS.subiu && rS.titulo.nome === 'Mestre dos Sonhos' && rS.bonus === 385 && fakeSalto.moedas === 385 && fakeSalto.titulo === 5,
    'salto de 0 para 250 entregas paga a soma dos bônus (10+25+50+100+200=385 ⭐)');
  const fakeMax = { moedas: 0, titulo: 0, estatisticas: { entregas: 10000 } };
  const rM = Titulos.verificar(fakeMax);
  ok(rM.subiu && rM.titulo.nome === 'Lenda da Noite' && rM.bonus === 785 && fakeMax.titulo === 6,
    '10000 entregas chegam a Lenda da Noite com 785 ⭐ no total da carreira');
  // --- estado: próximo título, faltas e máximo ---
  const e9 = Titulos.estado({ titulo: 0, estatisticas: { entregas: 9 } });
  ok(e9.indice === 0 && e9.proximo.nome === 'Mensageiro da Noite' && e9.proximo.faltam === 1 && e9.proximo.bonus === 10 && !e9.maximo,
    'estado com 9 entregas: próximo Mensageiro, falta 1, +10 ⭐');
  const eMax = Titulos.estado({ titulo: 6, estatisticas: { entregas: 400 } });
  ok(eMax.maximo && eMax.proximo === null,
    'estado no máximo: sem próximo título');
  // --- integração: entregar cruzando o marco sobe de título no jogo ---
  // o desafio do dia é forçado para 'onda-1' (só completa na Noite
  // Infinita): sem isso, um desafio que concluísse nesta entrega
  // cobriria a mensagem do título com o aviso dele — o mesmo motivo
  // pelo qual as outras seções forçam o desafio antes de entregar
  teste.forcarDesafio('onda-1');
  teste.definirEntregas(9);
  teste.novaNoite(1);
  rodarFrames(5);
  const moedasAntesT = teste.moedas();
  const gT = teste.entregarPrimeira(); // a 10ª entrega: cruza o marco
  rodarFrames(2);
  const t1 = teste.estadoTitulos();
  ok(!!gT && gT.entregue === true, 'a 10ª entrega foi entregue no jogo');
  ok(t1.indice === 1 && t1.nome === 'Mensageiro da Noite' && t1.tituloSalvo === 1,
    `título subiu para Mensageiro da Noite (indice=${t1.indice}, salvo=${t1.tituloSalvo})`);
  ok(t1.moedas - moedasAntesT >= (gT && gT.ganho) + 10,
    `moedas: +${t1.moedas - moedasAntesT} (ganho ${(gT && gT.ganho)} + 10 do título; o Desafio Diário pode somar)`);
  ok(t1.msg.includes('Novo título') && t1.msg.includes('Mensageiro da Noite') && t1.msg.includes('+10 ⭐'),
    `mensagem anuncia o título novo (msg=${t1.msg})`);
  // --- o cartão do menu mostra o título e a barra até o próximo ---
  const cardT = teste.mostrarTituloMenu();
  ok(elementos['titulo-menu'].style.display === 'block',
    `cartão do título visível no menu (display=${elementos['titulo-menu'].style.display})`);
  ok(cardT.includes('Mensageiro da Noite') && cardT.includes('10/25'),
    `cartão mostra o título e o progresso 10/25 (innerHTML=${cardT})`);
  ok(cardT.includes('width:40%'),
    `barra do cartão em 40% (10/25) (innerHTML=${cardT})`);
  ok(cardT.includes('Portador de Sonhos') && cardT.includes('+25 ⭐'),
    `cartão mostra o próximo título e o bônus (innerHTML=${cardT})`);
  // --- a tela de estatísticas mostra o título ---
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-titulo'].textContent).includes('Mensageiro da Noite'),
    `estatísticas mostram o título (estat-titulo=${elementos['estat-titulo'].textContent})`);
  elementos['btn-estatisticas-voltar'].click();
  // --- o resumo do fim de noite anuncia o título novo ---
  for (let k = 0; k < 2; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite(); // 🌅 a festa da vitória atrasa o fim da noite
  ok(String(elementos['fim-detalhe'].textContent).includes('Novo título: 🕯️ Mensageiro da Noite'),
    `tela de fim de noite anuncia o título (fim-detalhe=${elementos['fim-detalhe'].textContent})`);
  // --- título máximo: o cartão muda para o texto de topo ---
  teste.definirEntregas(400);
  const cardMax = teste.mostrarTituloMenu();
  ok(cardMax.includes('Lenda da Noite') && cardMax.includes('maior título'),
    `cartão no máximo mostra Lenda da Noite (innerHTML=${cardMax})`);
  // regressão: meshes continuam abaixo do teto (os títulos não criam mesh)
  let meshesTitulosFim = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesTitulosFim++; });
  ok(meshesTitulosFim < 900, `meshes na cena com os títulos: ${meshesTitulosFim} (< 900)`);
}

// ---------- 🦉 Coruja do bairro: o pio tem corpo, ela vive e foge ----------
// (mundo vivo, ideia Média do MUSE 2.0: a coruja é o corpo do pio dos
// Sons da noite — quando ela pia no som, é ELA que você ouve; ela
// vira a cabeça, pisca e voa para outro telhado quando o jogador
// chega perto, e volta à rotina — como os bichos de Ghosthold e RDR2)
{
  ok(!!CORUJA && CORUJA.raioFuga === 8 && CORUJA.vooDuracao === 1.6 && CORUJA.vooAltura === 3.5 && CORUJA.graca === 2.5,
    `CORUJA: raioFuga=${CORUJA && CORUJA.raioFuga}, voo=${CORUJA && CORUJA.vooDuracao}s, arco=${CORUJA && CORUJA.vooAltura}u, graça=${CORUJA && CORUJA.graca}s`);
  ok(!!CORUJA && CORUJA.giroCabeca === 0.6 && CORUJA.pioDuracao === 0.9 && CORUJA.batida === 9,
    `CORUJA: giro=${CORUJA && CORUJA.giroCabeca} rad, pio=${CORUJA && CORUJA.pioDuracao}s, batida=${CORUJA && CORUJA.batida}/s`);
  // save padrão e saves antigos (sem a estatística) ganham corujas zeradas
  ok(Save.padrao().estatisticas.corujas === 0, `save padrão: corujas zeradas (corujas=${Save.padrao().estatisticas.corujas})`);
  {
    const chaveSave = 'entregadorSonhosSaveV2';
    const brutoAtual = localStorage.getItem(chaveSave);
    localStorage.setItem(chaveSave, JSON.stringify({ moedas: 44,
      niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1 }, noite: 2 }));
    const antigo = Save.load();
    ok(!!antigo && antigo.estatisticas.corujas === 0 && antigo.moedas === 44,
      `migração: save antigo ganha corujas zeradas sem perder moedas (moedas=${antigo && antigo.moedas})`);
    if (brutoAtual === null) localStorage.removeItem(chaveSave);
    else localStorage.setItem(chaveSave, brutoAtual);
  }
  ok(teste.definirSons(true) === true, 'sons ligados para o teste da coruja');
  teste.novaNoite(1);
  rodarFrames(3);
  const c0 = teste.estadoCoruja();
  ok(!!c0, 'gancho estadoCoruja exposto');
  ok(!!c0 && c0.visivel && c0.estado === 'pousada' && c0.casa >= 0 && c0.casa < 8,
    `a noite começa com a coruja pousada num telhado (casa=${c0 && c0.casa}, estado=${c0 && c0.estado})`);
  // o poleiro é o ponto certo do telhado, por arquétipo (não flutua nem
  // afunda): cumeeira nas duas-águas, meio da laje na inclinada, laje
  // no plano e face do cone (fora do pináculo) na pirâmide e na torre
  const topoPoleiro = { 'duas-aguas': 2.85, inclinado: 1.35, plano: 0.65, piramide: 2.95, torre: 2.95 };
  const casasCor = teste.estadoColisao().casas;
  ok(!!casasCor && casasCor.length === 8, 'casas disponíveis para os poleiros');
  // o jogador fica no meio do bairro, longe de todo poleiro, para a
  // coruja não fugir no meio das medições
  teste.moverJogador(0, 10, 0);
  rodarFrames(3);
  let poleirosOk = true, poleirosMsg = '';
  for (let i = 0; i < 8; i++) {
    ok(teste.pousarCoruja(i), `pousarCoruja(${i}) pousa a coruja na casa ${i}`);
    rodarFrames(2);
    const ci = teste.estadoCoruja();
    const casa = casasCor[i];
    const espX = casa.telhado === 'piramide' || casa.telhado === 'torre' ? casa.x + 1.5 : casa.x;
    const espY = casa.altura + topoPoleiro[casa.telhado];
    const certo = !!ci && ci.estado === 'pousada' && ci.casa === i
      && Math.abs(ci.x - espX) < 0.01 && Math.abs(ci.y - espY) < 0.01 && Math.abs(ci.z - casa.z) < 0.01;
    if (!certo) { poleirosOk = false; poleirosMsg = `casa ${i} (${casa.telhado}): (${ci && ci.x.toFixed(2)}, ${ci && ci.y.toFixed(2)}, ${ci && ci.z.toFixed(2)}) esperado (${espX}, ${espY}, ${casa.z})`; }
  }
  ok(poleirosOk, poleirosOk ? 'os 8 poleiros são os pontos certos dos telhados' : `poleiro errado: ${poleirosMsg}`);
  // a cabeça vira para os lados sozinha: em ~19s o yaw passeia
  teste.pousarCoruja(0);
  rodarFrames(3);
  let yawMin = Infinity, yawMax = -Infinity;
  for (let f = 0; f < 1200; f++) {
    rodarFrames(1);
    const y = teste.estadoCoruja().cabecaYaw;
    if (y < yawMin) yawMin = y;
    if (y > yawMax) yawMax = y;
  }
  ok(yawMax - yawMin > 0.15, `a cabeça vira sozinha (yaw ${yawMin.toFixed(2)}..${yawMax.toFixed(2)}, excursão ${(yawMax - yawMin).toFixed(2)} > 0,15)`);
  // o pio tem corpo: corujaAgora() pia e a coruja inclina a cabeça para
  // cima com o bico aberto — e o gesto acaba sozinho depois de 0,9s
  const corujasSom0 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora() === corujasSom0 + 1, `corujaAgora() pia uma vez (corujas ${corujasSom0} -> ${corujasSom0 + 1})`);
  rodarFrames(2);
  const cPio = teste.estadoCoruja();
  ok(!!cPio && cPio.piando && cPio.cabecaPitch < -0.2,
    `no pio a coruja inclina a cabeça para cima (piando=${cPio && cPio.piando}, pitch=${cPio && cPio.cabecaPitch.toFixed(2)})`);
  rodarFrames(70);
  const cPioFim = teste.estadoCoruja();
  ok(!!cPioFim && !cPioFim.piando && Math.abs(cPioFim.cabecaPitch) < 0.01,
    `o gesto do pio acaba sozinho (piando=${cPioFim && cPioFim.piando}, pitch=${cPioFim && cPioFim.cabecaPitch.toFixed(2)})`);
  // com sons desligados não há pio — e a coruja não pia em teatro mudo
  ok(teste.definirSons(false) === false, 'definirSons(false) desliga os sons');
  const corujasOff0 = teste.estadoAmbiente().corujas;
  ok(teste.corujaAgora() === corujasOff0, `com sons off, o pio forçado não conta (corujas ${corujasOff0})`);
  rodarFrames(5);
  ok(!!teste.estadoCoruja() && !teste.estadoCoruja().piando, 'com sons off, a coruja não faz o gesto do pio');
  ok(teste.definirSons(true) === true, 'definirSons(true) liga os sons de novo');
  // longe, ela fica: o jogador a 12u do poleiro não assusta
  teste.pousarCoruja(0);
  const cLonge = teste.estadoCoruja();
  const assustLonge0 = cLonge.assustadas;
  teste.moverJogador(cLonge.x + 12, cLonge.y, cLonge.z);
  rodarFrames(30);
  const cLonge2 = teste.estadoCoruja();
  ok(!!cLonge2 && cLonge2.estado === 'pousada' && cLonge2.assustadas === assustLonge0,
    `a 12u ela continua pousada (estado=${cLonge2 && cLonge2.estado}, assustadas=${cLonge2 && cLonge2.assustadas})`);
  // perto, ela foge: o jogador no poleiro assusta, as asas batem e ela
  // pousa noutro telhado — e a fuga conta nas estatísticas
  const totalAntes = teste.estadoCoruja().total;
  teste.moverJogador(cLonge.x, cLonge.y, cLonge.z);
  rodarFrames(5);
  const cFuga = teste.estadoCoruja();
  ok(!!cFuga && cFuga.estado === 'voando' && cFuga.assustadas === assustLonge0 + 1 && cFuga.total === totalAntes + 1,
    `chegando perto ela levanta voo (estado=${cFuga && cFuga.estado}, assustadas ${assustLonge0} -> ${cFuga && cFuga.assustadas}, total ${totalAntes} -> ${cFuga && cFuga.total})`);
  let asaMin = Infinity, asaMax = -Infinity;
  for (let f = 0; f < 20; f++) {
    rodarFrames(1);
    const a = teste.estadoCoruja().asaAngulo;
    if (a < asaMin) asaMin = a;
    if (a > asaMax) asaMax = a;
  }
  ok(asaMax - asaMin > 0.3, `as asas batem no voo (ângulo ${asaMin.toFixed(2)}..${asaMax.toFixed(2)}, excursão ${(asaMax - asaMin).toFixed(2)} > 0,3)`);
  // o voo dura 1,6s (~50 frames a ~32ms por frame, porque o relógio
  // falso avança 16ms por chamada de performance.now() e o loop chama
  // duas vezes por frame): 40 frames depois da amostra das asas ela já
  // pousou, com ~2,2s de graça sobrando
  rodarFrames(40);
  const cPouso = teste.estadoCoruja();
  ok(!!cPouso && cPouso.estado === 'pousada' && cPouso.casa !== 0,
    `depois do voo ela pousa noutro telhado (casa=${cPouso && cPouso.casa}, estado=${cPouso && cPouso.estado})`);
  // a graça depois de pousar: o jogador embaixo do telhado novo não a
  // assusta de novo na hora (30 frames ≈ 1s, dentro dos 2,5s de graça)
  const assustGraca0 = cPouso.assustadas;
  teste.moverJogador(cPouso.x, cPouso.y, cPouso.z);
  rodarFrames(30);
  const cGraca = teste.estadoCoruja();
  ok(!!cGraca && cGraca.estado === 'pousada' && cGraca.assustadas === assustGraca0,
    `na graça ela não foge de novo (estado=${cGraca && cGraca.estado}, assustadas=${cGraca && cGraca.assustadas})`);
  // depois da graça (2,5s) ela foge de novo — e 120 frames depois já
  // pousou no telhado seguinte (fuga 1,6s + pouso, dentro da graça nova)
  rodarFrames(120);
  const cGraca2 = teste.estadoCoruja();
  ok(!!cGraca2 && cGraca2.estado === 'pousada' && cGraca2.assustadas === assustGraca0 + 1,
    `depois da graça ela foge de novo e pousa noutro telhado (estado=${cGraca2 && cGraca2.estado}, assustadas=${cGraca2 && cGraca2.assustadas})`);
  // a pausa congela a coruja: posição e cabeça paradas
  teste.pousarCoruja(3);
  teste.moverJogador(0, 10, 0);
  rodarFrames(3);
  elementos['btn-pausa'].onclick();
  const cPausa = teste.estadoCoruja();
  rodarFrames(30);
  const cPausa2 = teste.estadoCoruja();
  ok(!!cPausa2 && cPausa2.x === cPausa.x && cPausa2.y === cPausa.y && cPausa2.z === cPausa.z && cPausa2.cabecaYaw === cPausa.cabecaYaw,
    `na pausa a coruja congela (posição e cabeça iguais após 30 frames)`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  // voltar ao menu esconde a coruja; a noite nova a traz de volta
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const cMenu = teste.estadoCoruja();
  ok(!!cMenu && !cMenu.visivel, `no menu a coruja some (visivel=${cMenu && cMenu.visivel})`);
  const totalMenu = cMenu.total;
  elementos['btn-estatisticas'].click();
  ok(String(elementos['estat-corujas'].textContent) === String(totalMenu),
    `estatísticas mostram as corujas assustadas (${elementos['estat-corujas'].textContent} == ${totalMenu})`);
  elementos['btn-estatisticas-voltar'].click();
  teste.novaNoite(1);
  rodarFrames(3);
  const cNova = teste.estadoCoruja();
  ok(!!cNova && cNova.visivel && cNova.estado === 'pousada',
    `na noite nova a coruja volta pousada (visivel=${cNova && cNova.visivel}, estado=${cNova && cNova.estado})`);
  // a ajuda do menu ensina que a coruja mora nos telhados
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('coruja mora nos telhados'),
    'a ajuda do menu explica a coruja do bairro');
  // regressão: a coruja cria só 10 meshes e a cena continua abaixo do teto
  let meshesCoruja = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesCoruja++; });
  ok(meshesCoruja < 900, `meshes na cena com a coruja: ${meshesCoruja} (< 900)`);
}

// ---------- 🔦 Luz do sonho: o sonho na mochila brilha e fica mais forte perto da casa certa ----------
// (game feel/design, ideia Alta do MUSE 2.0: a carga ganha corpo — um
// halo na cor do sonho ao redor do jogador e uma poça de luz no chão
// abaixo dele — e a proximidade vira feedback: longe o brilho é um
// sussurro, colado na casa ele acende. Não é uma terceira seta: é
// presença + "quente/frio" sem texto, como a luz que guia na pesquisa
// — GameDev Academy, "use lighting to guide the player" — John Romero)
{
  ok(!!LUZ_SONHO && LUZ_SONHO.distMax === 60 && LUZ_SONHO.opMin === 0.10 && LUZ_SONHO.opMax === 0.55,
    `LUZ_SONHO: distMax=${LUZ_SONHO && LUZ_SONHO.distMax}u, halo op ${LUZ_SONHO && LUZ_SONHO.opMin}–${LUZ_SONHO && LUZ_SONHO.opMax}`);
  ok(!!LUZ_SONHO && LUZ_SONHO.raioMin === 2.2 && LUZ_SONHO.raioMax === 4.5
    && LUZ_SONHO.pocaRaioMin === 2.0 && LUZ_SONHO.pocaRaioMax === 4.0
    && LUZ_SONHO.pocaOpMin === 0.05 && LUZ_SONHO.pocaOpMax === 0.22 && LUZ_SONHO.respiracao === 0.06,
    `LUZ_SONHO: halo ${LUZ_SONHO && LUZ_SONHO.raioMin}–${LUZ_SONHO && LUZ_SONHO.raioMax}u, poça ${LUZ_SONHO && LUZ_SONHO.pocaRaioMin}–${LUZ_SONHO && LUZ_SONHO.pocaRaioMax}u op ${LUZ_SONHO && LUZ_SONHO.pocaOpMin}–${LUZ_SONHO && LUZ_SONHO.pocaOpMax}, respiração ${LUZ_SONHO && LUZ_SONHO.respiracao}`);
  // a noite começa com a mochila carregada e a luz acesa na cor do sonho
  teste.novaNoite(1);
  rodarFrames(3);
  const l0 = teste.estadoLuzSonho();
  ok(!!l0, 'gancho estadoLuzSonho exposto');
  const coresConhecidas = SONHOS.map(s => s.cor).concat([DOURADO.cor, RELAMPAGO.cor, ESPECIAIS.cor]);
  ok(!!l0 && l0.visivel && l0.mochila > 0 && l0.alvoCasa >= 0 && l0.alvoCasa < 8
    && coresConhecidas.includes(l0.cor),
    `com a mochila carregada a luz acende (visivel=${l0 && l0.visivel}, mochila=${l0 && l0.mochila}, alvoCasa=${l0 && l0.alvoCasa}, cor=${l0 && l0.cor})`);
  // a proximidade é a fórmula 1 - dist/60, sem respirar junto: o valor
  // do estado bate com a distância medida, e o halo e a poça ficam
  // dentro das faixas da tabela (a opacidade respira ±6%, por isso a
  // faixa dela é mais larga)
  ok(!!l0 && Math.abs(l0.proximidade - (1 - Math.min(1, l0.distAlvo / LUZ_SONHO.distMax))) < 0.001,
    `proximidade é 1 - dist/60 (prox=${l0 && l0.proximidade.toFixed(3)}, dist=${l0 && l0.distAlvo.toFixed(1)}u)`);
  ok(!!l0 && l0.escala >= LUZ_SONHO.raioMin && l0.escala <= LUZ_SONHO.raioMax
    && l0.pocaRaio >= LUZ_SONHO.pocaRaioMin && l0.pocaRaio <= LUZ_SONHO.pocaRaioMax
    && l0.opacidade >= LUZ_SONHO.opMin * 0.94 && l0.opacidade <= LUZ_SONHO.opMax * 1.06
    && l0.pocaOpacidade >= LUZ_SONHO.pocaOpMin * 0.94 && l0.pocaOpacidade <= LUZ_SONHO.pocaOpMax * 1.06,
    `halo e poça dentro das faixas (escala=${l0 && l0.escala.toFixed(2)}, pocaRaio=${l0 && l0.pocaRaio.toFixed(2)}, op=${l0 && l0.opacidade.toFixed(2)}, pocaOp=${l0 && l0.pocaOpacidade.toFixed(2)})`);
  // longe da casa o brilho é um sussurro; colado nela ele acende —
  // o canto do bairro (68, 46) fica longe de toda casa, e o telhado
  // da casa-alvo fica colado na janela dela
  const casasLuz = teste.estadoColisao().casas;
  ok(!!casasLuz && casasLuz.length === 8, 'casas disponíveis para medir a proximidade');
  teste.moverJogador(68, 10, 46);
  rodarFrames(3);
  const lLonge = teste.estadoLuzSonho();
  const casaAlvoLonge = lLonge.alvoCasa;
  teste.moverJogador(casasLuz[casaAlvoLonge].x, 10, casasLuz[casaAlvoLonge].z);
  rodarFrames(3);
  const lPerto = teste.estadoLuzSonho();
  ok(!!lLonge && !!lPerto && lPerto.proximidade > lLonge.proximidade
    && lPerto.escala > lLonge.escala && lPerto.pocaRaio > lLonge.pocaRaio,
    `perto da casa a luz fica mais forte (prox ${lLonge && lLonge.proximidade.toFixed(2)} -> ${lPerto && lPerto.proximidade.toFixed(2)}, escala ${lLonge && lLonge.escala.toFixed(2)} -> ${lPerto && lPerto.escala.toFixed(2)}, poca ${lLonge && lLonge.pocaRaio.toFixed(2)} -> ${lPerto && lPerto.pocaRaio.toFixed(2)})`);
  // a cor é a do marcador da casa-alvo: um tipo normal usa a cor do
  // tipo; o dourado, o relâmpago e o especial usam a cor do estado.
  // (limpa os estados sorteados da noite antes, para o tipo normal ser
  // determinístico)
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const casaFesta = teste.forcarPedido('festa');
  ok(!!casaFesta, 'forcarPedido(festa) marca uma casa com o sonho Festa');
  teste.moverJogador(casaFesta.x, 10, casaFesta.z);
  rodarFrames(3);
  const lFesta = teste.estadoLuzSonho();
  ok(!!lFesta && lFesta.cor === '#ff6bd5',
    `com o sonho Festa a luz é rosa (cor=${lFesta && lFesta.cor}, esperado #ff6bd5)`);
  const casaDourada = teste.forcarDourado();
  ok(!!casaDourada, 'forcarDourado marca uma casa dourada');
  teste.recarregar();
  teste.moverJogador(casaDourada.x, 10, casaDourada.z);
  rodarFrames(3);
  const lDourado = teste.estadoLuzSonho();
  ok(!!lDourado && lDourado.cor === DOURADO.cor,
    `com o sonho dourado a luz é ouro (cor=${lDourado && lDourado.cor}, esperado ${DOURADO.cor})`);
  const casaRelampago = teste.forcarRelampago();
  ok(!!casaRelampago, 'forcarRelampago marca uma casa relâmpago');
  teste.recarregar();
  teste.moverJogador(casaRelampago.x, 10, casaRelampago.z);
  rodarFrames(3);
  const lRelampago = teste.estadoLuzSonho();
  ok(!!lRelampago && lRelampago.cor === RELAMPAGO.cor,
    `com o sonho relâmpago a luz é laranja (cor=${lRelampago && lRelampago.cor}, esperado ${RELAMPAGO.cor})`);
  const casaEspecial = teste.forcarEspecial();
  ok(!!casaEspecial, 'forcarEspecial marca uma casa especial');
  teste.recarregar();
  teste.moverJogador(casaEspecial.x, 10, casaEspecial.z);
  rodarFrames(3);
  const lEspecial = teste.estadoLuzSonho();
  ok(!!lEspecial && lEspecial.cor === ESPECIAIS.cor,
    `com o pedido especial a luz é rosa (cor=${lEspecial && lEspecial.cor}, esperado ${ESPECIAIS.cor})`);
  // sem sonho na mochila não há luz — e recarregar acende de novo
  ok(teste.esvaziarMochila() === true, 'esvaziarMochila esvazia a mochila');
  rodarFrames(3);
  const lVazia = teste.estadoLuzSonho();
  ok(!!lVazia && !lVazia.visivel && lVazia.mochila === 0 && lVazia.proximidade === null,
    `com a mochila vazia a luz apaga (visivel=${lVazia && lVazia.visivel}, mochila=${lVazia && lVazia.mochila})`);
  teste.recarregar();
  rodarFrames(3);
  const lDeVolta = teste.estadoLuzSonho();
  ok(!!lDeVolta && lDeVolta.visivel && lDeVolta.mochila > 0,
    `recarregando, a luz volta (visivel=${lDeVolta && lDeVolta.visivel}, mochila=${lDeVolta && lDeVolta.mochila})`);
  // sem PointLight nova: o halo é um sprite e a poça é um mesh — a
  // contagem de luzes da cena não muda quando a luz acende ou apaga
  const contarLuzes = () => { let n = 0; ultimaCena.traverse(o => { if (o.isLight) n++; }); return n; };
  const luzesCom = contarLuzes();
  teste.esvaziarMochila();
  rodarFrames(3);
  const luzesSem = contarLuzes();
  ok(luzesCom === luzesSem, `a luz do sonho não cria luz nova (luzes ${luzesCom} com a mochila cheia, ${luzesSem} com ela vazia)`);
  teste.recarregar();
  rodarFrames(3);
  // a pausa congela a luz: opacidade e escala paradas
  const lAntesPausa = teste.estadoLuzSonho();
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const lPausa = teste.estadoLuzSonho();
  ok(!!lPausa && lPausa.opacidade === lAntesPausa.opacidade && lPausa.escala === lAntesPausa.escala,
    `na pausa a luz congela (op ${lAntesPausa && lAntesPausa.opacidade} -> ${lPausa && lPausa.opacidade}, escala ${lAntesPausa && lAntesPausa.escala} -> ${lPausa && lPausa.escala})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  // voltar ao menu apaga a luz; a noite nova acende de novo
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const lMenu = teste.estadoLuzSonho();
  ok(!!lMenu && !lMenu.visivel, `no menu a luz some (visivel=${lMenu && lMenu.visivel})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const lNova = teste.estadoLuzSonho();
  ok(!!lNova && lNova.visivel, `na noite nova a luz volta (visivel=${lNova && lNova.visivel})`);
  // a ajuda do menu ensina que o sonho na mochila brilha
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('O sonho na mochila brilha'),
    'a ajuda do menu explica a luz do sonho');
  // regressão: a luz do sonho cria só 1 mesh (a poça — o halo é um
  // sprite) e a cena continua abaixo do teto
  let meshesLuz = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesLuz++; });
  ok(meshesLuz < 900, `meshes na cena com a luz do sonho: ${meshesLuz} (< 900)`);
}

// ---------- 🧳 Guia da mochila vazia: o jogador novo não fica perdido sem sonhos ----------
// (E/P4, Fase F: o teste real no navegador viu um jogador novo voar até
// as casas e apertar ENTREGAR 6 vezes sem nunca carregar sonhos — a
// affordance "falta" só aparecia colado na casa, em cinza e sem pulo.
// Agora a guia é proativa: com a mochila vazia, a linha da guia mostra
// o caminho de volta à Agência, a seta pulsa quando aponta para lá e o
// minimapa desenha um anel dourado na Agência — sem regra nova, sem mesh)
if (teste) {
  ok(!!GUIA_MOCHILA && GUIA_MOCHILA.texto === '🧳 Mochila vazia — siga a seta dourada até a Agência' && GUIA_MOCHILA.pulsoSeta === 0.2,
    `GUIA_MOCHILA: "${GUIA_MOCHILA && GUIA_MOCHILA.texto}" (pulso ${GUIA_MOCHILA && GUIA_MOCHILA.pulsoSeta})`);
  // a noite começa com a mochila carregada: sem guia, seta numa casa, sem anel no mapa
  teste.novaNoite(1);
  rodarFrames(3);
  const g0 = teste.estadoGuiaMochila();
  ok(!!g0, 'gancho estadoGuiaMochila exposto');
  ok(!!g0 && g0.visivel === 'none' && g0.mochila > 0,
    `com a mochila carregada não há guia (visivel=${g0 && g0.visivel}, mochila=${g0 && g0.mochila})`);
  ok(!!g0 && g0.alvoAgencia === false,
    `com a mochila carregada a seta aponta uma casa (alvoAgencia=${g0 && g0.alvoAgencia})`);
  const m0 = teste.estadoMinimapa();
  ok(!!m0 && m0.anelAgencia === false, `com a mochila carregada não há anel na Agência (anelAgencia=${m0 && m0.anelAgencia})`);
  // mochila vazia no meio da noite: a guia aparece, com o texto e o pulso
  // (longe da Agência primeiro, senão o recarregar automático encheria
  // a mochila de novo no quadro seguinte)
  teste.moverJogador(0, 10, 0);
  rodarFrames(3);
  teste.esvaziarMochila();
  rodarFrames(3);
  const gVazia = teste.estadoGuiaMochila();
  ok(!!gVazia && gVazia.visivel === 'block' && gVazia.texto === GUIA_MOCHILA.texto && gVazia.pulso === true && gVazia.mochila === 0,
    `com a mochila vazia a guia aparece ("${gVazia && gVazia.texto}", pulso=${gVazia && gVazia.pulso})`);
  // a seta passa a apontar a Agência e pulsa (a escala oscila com o seno)
  ok(!!gVazia && gVazia.alvoAgencia === true,
    `com a mochila vazia a seta aponta a Agência (alvoAgencia=${gVazia && gVazia.alvoAgencia})`);
  const escalasGuia = [];
  for (let s = 0; s < 5; s++) { escalasGuia.push(teste.estadoGuiaMochila().escalaSeta); rodarFrames(8); }
  ok(Math.max(...escalasGuia) - Math.min(...escalasGuia) > 0.05
    && Math.min(...escalasGuia) >= 0.79 && Math.max(...escalasGuia) <= 1.21,
    `a seta pulsa apontando a Agência (escalas ${escalasGuia.map(v => v && v.toFixed(2)).join(', ')})`);
  // o minimapa desenha o anel dourado na Agência com a mochila vazia
  const mVazia = teste.estadoMinimapa();
  ok(!!mVazia && mVazia.anelAgencia === true, `com a mochila vazia o mapa marca a Agência (anelAgencia=${mVazia && mVazia.anelAgencia})`);
  // a guia de sistema tem prioridade: o mergulho rouba a linha e a
  // mochila volta quando a guia some
  teste.redefinirGuias();
  rodarFrames(3);
  const gAposReset = teste.estadoGuiaMochila();
  ok(!!gAposReset && gAposReset.visivel === 'block' && gAposReset.texto === GUIA_MOCHILA.texto,
    `depois de redefinir as guias a mochila volta ("${gAposReset && gAposReset.texto}")`);
  teste.moverJogador(-40, 18, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  teste.segurarBotaoVoo('baixo');
  rodarFrames(40);
  teste.soltarBotaoVoo('baixo');
  const gGuia = teste.estadoGuias();
  const gDurante = teste.estadoGuiaMochila();
  ok(!!gGuia && gGuia.guias.mergulho === true && String(gGuia.texto).includes('Mergulho'),
    `o mergulho mostra a guia de sistema ("${gGuia && gGuia.texto}")`);
  ok(!!gDurante && gDurante.visivel === 'block' && gDurante.texto !== GUIA_MOCHILA.texto && gDurante.pulso === false,
    `a guia de sistema ocupa a linha sem o pulso da mochila (texto="${gDurante && gDurante.texto}", pulso=${gDurante && gDurante.pulso})`);
  teste.esconderGuia();
  rodarFrames(3);
  const gVolta = teste.estadoGuiaMochila();
  ok(!!gVolta && gVolta.visivel === 'block' && gVolta.texto === GUIA_MOCHILA.texto && gVolta.pulso === true,
    `sem a guia de sistema, a mochila volta ("${gVolta && gVolta.texto}")`);
  // voltar à Agência recarrega e apaga tudo: guia, pulso da seta e anel
  teste.definirJoy(0, 0);
  teste.moverJogador(teste.posAgencia().x + 4, 6, teste.posAgencia().z + 4);
  rodarFrames(10);
  const gCheia = teste.estadoGuiaMochila();
  ok(!!gCheia && gCheia.visivel === 'none' && gCheia.mochila > 0,
    `recarregando na Agência a guia some (visivel=${gCheia && gCheia.visivel}, mochila=${gCheia && gCheia.mochila})`);
  ok(!!gCheia && gCheia.alvoAgencia === false && gCheia.escalaSeta === 1,
    `recarregando, a seta volta para uma casa sem pulso (alvoAgencia=${gCheia && gCheia.alvoAgencia}, escala=${gCheia && gCheia.escalaSeta})`);
  const mCheia = teste.estadoMinimapa();
  ok(!!mCheia && mCheia.anelAgencia === false, `recarregando, o anel some do mapa (anelAgencia=${mCheia && mCheia.anelAgencia})`);
  // a pausa congela a seta (a escala para no mesmo valor) e a guia fica
  teste.moverJogador(0, 10, 0);
  rodarFrames(3);
  teste.esvaziarMochila();
  rodarFrames(3);
  const gVazia2 = teste.estadoGuiaMochila();
  ok(!!gVazia2 && gVazia2.visivel === 'block', 'com a mochila vazia de novo a guia volta para o teste da pausa');
  const escAntes = teste.estadoGuiaMochila().escalaSeta;
  elementos['btn-pausa'].onclick();
  rodarFrames(30);
  const gPausa = teste.estadoGuiaMochila();
  ok(!!gPausa && gPausa.escalaSeta === escAntes && gPausa.visivel === 'block',
    `na pausa a seta congela (escala ${escAntes} -> ${gPausa && gPausa.escalaSeta}, guia ${gPausa && gPausa.visivel})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(3);
  // voltar ao menu apaga a guia; a noite nova nasce com a mochila cheia
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick(); // 🔔 1º toque arma ("SAIR MESMO?")
  elementos['btn-pausa-menu'].onclick(); // 2º toque sai de verdade
  const gMenu = teste.estadoGuiaMochila();
  ok(!!gMenu && gMenu.visivel === 'none', `no menu a guia some (visivel=${gMenu && gMenu.visivel})`);
  teste.novaNoite(1);
  rodarFrames(3);
  const gNova = teste.estadoGuiaMochila();
  ok(!!gNova && gNova.visivel === 'none' && gNova.mochila > 0,
    `na noite nova não há guia (visivel=${gNova && gNova.visivel}, mochila=${gNova && gNova.mochila})`);
  // a ajuda do menu ensina o caminho de volta à Agência
  ok(String(fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8')).includes('Mochila vazia?'),
    'a ajuda do menu explica a guia da mochila vazia');
  // regressão: a guia não cria mesh nem luz — a cena continua abaixo do teto
  let meshesGuia = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesGuia++; });
  ok(meshesGuia < 900, `meshes na cena com a guia da mochila: ${meshesGuia} (< 900)`);
}

// ---------- 🌅 Celebração da vitória da noite: a última entrega não corta para o resumo ----------
if (teste) {
  // config: festa de 2,2s na cena, estrelas a cada 380ms no resumo,
  // contagem do total que escala com o ganho (base 500ms + 4ms/⭐, teto 1600ms)
  ok(!!CELEBRACAO && CELEBRACAO.duracao === 2200 && CELEBRACAO.estrelasIntervalo === 380
    && CELEBRACAO.contagemBase === 500 && CELEBRACAO.contagemPorMoeda === 4 && CELEBRACAO.contagemMax === 1600,
    `config da celebração (duracao=${CELEBRACAO && CELEBRACAO.duracao}, estrelasIntervalo=${CELEBRACAO && CELEBRACAO.estrelasIntervalo})`);
  teste.zerarEstatisticas();
  teste.novaNoite(1); // 3 entregas, sem Comedor
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  // 2 entregas normais: sem festa ainda
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  ok(!teste.estadoCelebracao().celebrando, 'sem festa antes da última entrega');
  // a última entrega abre a festa — e o resumo NÃO aparece na hora
  const notasAntes = teste.estadoResumo().estrelasNotas; // o contador de notas é acumulado na sessão
  // 🔧 flake da fanfarra (P1/I, 2026-12-07, mecanismo confirmado): a
  // fanfarra marcava +2 em vez de +1 em ~1/10 rodadas porque a 1ª ou a
  // 2ª entrega completava o Álbum (ou subia de título) e tocava a
  // vitória dela (jogo.js:7830) antes da festa tocar a dela (8019) —
  // o jogo estava certo e o teste lia a base antes da 1ª entrega. A
  // base agora é lida logo antes da 3ª entrega, e o diário de
  // mensagens contabiliza a vitória extra se o Álbum ou o título
  // subirem justo na 3ª (a mensagem da entrega carrega os dois textos)
  const fanfarraAntes = teste.estadoCelebracao().fanfarra;
  const diarioAntes3 = diarioMsg.length;
  const g3 = teste.entregarPrimeira();
  ok(!!g3 && g3.entregue, '3ª entrega feita — noite completa');
  const c0 = teste.estadoCelebracao();
  ok(!!c0 && c0.celebrando, 'a última entrega abre a celebração');
  ok(!!c0 && c0.telaFim === 'none', `o resumo não aparece na hora (tela-fim-noite=${c0 && c0.telaFim})`);
  ok(!!c0 && c0.gestoNivel === 2, `a festa é a grande (gestoNivel=${c0 && c0.gestoNivel})`);
  const msgs3 = diarioMsg.slice(diarioAntes3).map(m => String(m.texto)).join(' ');
  // 🔧 a vitória extra da entrega (jogo.js:9664) é UMA só, se qualquer
  // recompensa disparou — Álbum, título, história completa, subida de
  // nível (a mensagem da entrega traz o marcador: 'Álbum completo',
  // 'Novo título', 'História de X completa!', '🌟 Nível N!') — e cada
  // missão/desafio concluído toca a SUA vitória além dela (9271/9244),
  // então contam-se as ocorrências; uma missão concluída conta 2 vezes
  // (a dela + a da entrega, que lê missoesConcluidasNoite). O flake era
  // este: a 3ª entrega subia de nível ('🌟 Nível 6!') e a fanfarra
  // marcava +2 com extras3=0.
  const contaVit3 = (re) => (msgs3.match(re) || []).length;
  const extras3 = (/Álbum completo|Novo título|História de .* completa!|🌟 Nível \d+!|Missão concluída/.test(msgs3) ? 1 : 0)
    + contaVit3(/Missão concluída/g) + contaVit3(/Desafio do dia concluído/g);
  ok(!!c0 && c0.fanfarra === fanfarraAntes + 1 + extras3, `a fanfarra tocou 1x na festa (+${extras3} extra de Álbum/título/história/nível/missão/desafio na 3ª) (fanfarra=${c0 && c0.fanfarra}, antes ${fanfarraAntes})`);
  // a festa segura a cena: o sol nasce (kCeu sobe) e o resumo continua escondido
  const k0 = teste.estadoCelebracao().kCeu;
  rodarFrames(20);
  const c1 = teste.estadoCelebracao();
  ok(!!c1 && c1.celebrando && c1.kCeu > k0, `o sol nasce sobre a festa (kCeu ${k0} -> ${c1 && c1.kCeu})`);
  ok(!!c1 && c1.telaFim === 'none', 'o resumo continua escondido no meio da festa');
  // a guarda contra a entrega repetida: o botão ENTREGAR durante a
  // festa não soma nada (casaPerto ainda aponta para a casa entregue)
  const entregasAntes = teste.estadoEstatisticas().entregas;
  elementos['btn-entregar'].click();
  ok(teste.estadoEstatisticas().entregas === entregasAntes,
    `ENTREGAR na festa não soma entrega (entregas=${teste.estadoEstatisticas().entregas}, antes ${entregasAntes})`);
  ok(teste.estadoCelebracao().celebrando, 'a festa continua depois do ENTREGAR');
  // o pulo por Espaço vai direto ao resumo (sem esperar os 2,2s)
  (docOuvintes.keydown || []).forEach(fn => fn({ code: 'Space', preventDefault() {} }));
  rodarFrames(2);
  const c2 = teste.estadoCelebracao();
  ok(!!c2 && !c2.celebrando && c2.telaFim === 'flex', 'Espaço pula a festa e abre o resumo');
  // o resumo anima: 3 estrelas (3 cheias, noite rápida), o total conta
  // e o detalhe cita as entregas e o bônus de 20 ⭐
  const r0 = teste.estadoResumo();
  ok(!!r0 && r0.estrelasQtd === 3 && r0.estrelasCheias === 3,
    `3 estrelas no resumo, 3 cheias (qtd=${r0 && r0.estrelasQtd}, cheias=${r0 && r0.estrelasCheias})`);
  ok(!!r0 && String(r0.detalhe).includes('3 entregas') && String(r0.detalhe).includes('+20 ⭐'),
    `o detalhe cita as entregas e o bônus ("${r0 && r0.detalhe.slice(0, 60)}...")`);
  // as estrelas tocam a sua nota ao estalar e o total pousa exato:
  // Noite 1 sem dourado/relâmpago/especial = 15+17+19 (combo +6) + 20 = 71 ⭐
  let rFim = null;
  for (let i = 0; i < 40 && !(rFim && !rFim.animando); i++) { rodarFrames(5); rFim = teste.estadoResumo(); }
  ok(!!rFim && !rFim.animando, 'a contagem do resumo termina sozinha');
  ok(!!rFim && rFim.moedasTexto === '+71 ⭐', `o total pousa exato no alvo (moedas="${rFim && rFim.moedasTexto}", esperado "+71 ⭐")`);
  ok(!!rFim && rFim.estrelasNotas === notasAntes + 3, `cada estrela tocou a sua nota (notas=${rFim && rFim.estrelasNotas}, antes ${notasAntes} + 3)`);
  // o pulo do resumo: numa noite nova, pular no meio deixa o final exato
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.pularCelebracao();
  rodarFrames(2);
  const rP = teste.estadoResumo();
  ok(!!rP && rP.animando, 'o resumo começa animando depois do pulo da festa');
  teste.pularResumo();
  const rP2 = teste.estadoResumo();
  ok(!!rP2 && !rP2.animando && rP2.moedasTexto === '+71 ⭐',
    `pular o resumo deixa o total exato (moedas="${rP2 && rP2.moedasTexto}")`);
  // a derrota não tem festa nem resumo animado: o sol nasceu, a noite falhou
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarTempo(0.05);
  rodarFrames(10);
  ok(elementos['tela-fim-noite'].style.display === 'flex', 'a derrota abre o resumo na hora');
  ok(!teste.estadoCelebracao().celebrando, 'a derrota não tem festa');
  const rD = teste.estadoResumo();
  ok(!!rD && rD.estrelasQtd === 0 && rD.moedasTexto === '',
    `a derrota não tem estrelas nem contagem (estrelas=${rD && rD.estrelasQtd}, moedas="${rD && rD.moedasTexto}")`);
  ok(String(elementos['fim-titulo'].textContent).includes('sol nasceu'), 'a derrota mantém o título de sempre');
  // 🌅 derrota com 0 entregas: as ⭐ da noite (se houver) não vieram
  // de entrega nenhuma — o detalhe não pode dizer "das entregas
  // feitas" (primeiro teste real no navegador, 2026-12-07: 0/3 e o
  // resumo dizia "manteve as 2 ⭐ das entregas feitas")
  ok(String(elementos['fim-detalhe'].textContent).includes('da noite') && !String(elementos['fim-detalhe'].textContent).includes('das entregas feitas'),
    `derrota com 0 entregas diz "da noite" (detalhe="${elementos['fim-detalhe'].textContent}")`);
  // 🌅 concordância (4º teste real, 2026-12-08): "Você manteve as 1 ⭐"
  // e "as 0 ⭐" estão errados — o artigo "as" só vale com 2+ ⭐. O texto
  // exato é a prova (um includes solto deixaria "as 0" passar).
  ok(elementos['fim-detalhe'].textContent === 'Faltaram 3 entregas. Você manteve 0 ⭐ da noite. Tente de novo!',
    `derrota com 0 ⭐ não leva artigo (detalhe="${elementos['fim-detalhe'].textContent}")`);
  // com 1 entrega feita, o texto continua dizendo "das entregas feitas"
  teste.novaNoite(1);
  rodarFrames(3);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.forcarTempo(0.05);
  rodarFrames(10);
  ok(String(elementos['fim-detalhe'].textContent).includes('das entregas feitas'),
    `derrota com 1 entrega mantém "das entregas feitas" (detalhe="${elementos['fim-detalhe'].textContent}")`);
  // 0 entregas, 1 ⭐ (um rasante, por exemplo): "Você manteve 1 ⭐ da
  // noite", sem "as" — o gancho só ajusta o contador da noite
  teste.novaNoite(1);
  rodarFrames(3);
  teste.definirMoedasNoite(1);
  teste.forcarTempo(0.05);
  rodarFrames(10);
  ok(elementos['fim-detalhe'].textContent === 'Faltaram 3 entregas. Você manteve 1 ⭐ da noite. Tente de novo!',
    `derrota com 1 ⭐ não leva artigo (detalhe="${elementos['fim-detalhe'].textContent}")`);
  // 2 entregas na 1ª metade (15 + 17 = 32 ⭐, sem dourado/relâmpago/
  // especial), falta 1: "Faltou 1 entrega" no singular e "as 32 ⭐"
  // com o artigo — o único caso que leva os dois plurais
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.forcarTempo(0.05);
  rodarFrames(10);
  ok(elementos['fim-detalhe'].textContent === 'Faltou 1 entrega. Você manteve as 32 ⭐ das entregas feitas. Tente de novo!',
    `derrota com 1 entrega faltando concorda nos dois números (detalhe="${elementos['fim-detalhe'].textContent}")`);
  // a mensagem honesta viaja nos standalones
  const stFim = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffFim = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stFim.includes("entregasFeitas > 0 ? 'das entregas feitas' : 'da noite'"), 'standalone.html com a mensagem honesta da derrota');
  ok(stOffFim.includes("entregasFeitas > 0 ? 'das entregas feitas' : 'da noite'"), 'standalone-offline.html com a mensagem honesta da derrota');
  ok(stFim.includes("pedidosRestantes === 1 ? 'Faltou 1 entrega'"), 'standalone.html com a concordância do singular');
  ok(stOffFim.includes("pedidosRestantes === 1 ? 'Faltou 1 entrega'"), 'standalone-offline.html com a concordância do singular');
  // regressão: a celebração não soma malha, luz ou textura nova
  let meshesFesta = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesFesta++; });
  ok(meshesFesta < 900, `meshes na cena com a festa: ${meshesFesta} (< 900)`);
}

// ---------- 🎉 Grande Final da Noite 4: o fim da campanha tem festa maior ----------
// (antes, a Noite 4 terminava com a mesma festa de 2,2s e 1 fogo da
// Noite 1 — o maior momento do jogo não se distinguia de uma noite
// comum. Agora o final dura 4,5s, solta 3 fogos dourados em sequência
// ao redor do jogador e a fanfarra toca de novo no último fogo; o
// resumo vira "🌟 Campanha completa!". As Noites 1–3 não mudam: 1 fogo,
// 2,2s, 1 fanfarra e o título "Noite N completa!".)
if (teste) {
  // config: festa final mais longa, 3 fogos a cada 800ms, em 3 desvios
  ok(!!CELEBRACAO && CELEBRACAO.duracaoFinal === 4500 && CELEBRACAO.duracaoFinal > CELEBRACAO.duracao
    && CELEBRACAO.fogosFinal === 3 && CELEBRACAO.fogosIntervalo === 800
    && Array.isArray(CELEBRACAO.fogosDesvios) && CELEBRACAO.fogosDesvios.length === 3
    && CELEBRACAO.fogosDesvios.every(d => Array.isArray(d) && d.length === 3),
    `config do grande final (duracaoFinal=${CELEBRACAO && CELEBRACAO.duracaoFinal}, fogosFinal=${CELEBRACAO && CELEBRACAO.fogosFinal}, intervalo=${CELEBRACAO && CELEBRACAO.fogosIntervalo}, desvios=${CELEBRACAO && CELEBRACAO.fogosDesvios && CELEBRACAO.fogosDesvios.length})`);
  // a Noite 1 continua com a festa de sempre: 1 fogo, sem final — e a
  // festa acaba nos 2,2s (70 frames passam dos 2200ms no relógio falso)
  teste.novaNoite(1);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  teste.entregarPrimeira(); rodarFrames(2);
  const n1 = teste.estadoCelebracao();
  ok(!!n1 && n1.celebrando && !n1.final && n1.fogos === 1, `Noite 1: festa normal, 1 fogo, sem final (final=${n1 && n1.final}, fogos=${n1 && n1.fogos})`);
  rodarFrames(70);
  const n1b = teste.estadoCelebracao();
  ok(!!n1b && !n1b.celebrando && n1b.fogos === 1 && n1b.telaFim === 'flex',
    `Noite 1: a festa acaba nos 2,2s com 1 fogo só (fogos=${n1b && n1b.fogos})`);
  ok(String(elementos['fim-titulo'].textContent).includes('Noite 1 completa'),
    `o resumo da Noite 1 mantém o título de sempre ("${elementos['fim-titulo'].textContent}")`);
  // a Noite 4: 8 entregas, sem festa antes da última
  teste.novaNoite(4);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let i = 0; i < 7; i++) { const g = teste.entregarPrimeira(); rodarFrames(2); ok(!!g && g.entregue, `Noite 4: entrega ${i + 1}/8 feita`); }
  ok(!teste.estadoCelebracao().celebrando, 'sem festa antes da 8ª entrega da Noite 4');
  const fanfarraAntes = teste.estadoCelebracao().fanfarra;
  const diarioAntes8 = diarioMsg.length;
  const tInicio = tempoFake;
  const g8 = teste.entregarPrimeira();
  ok(!!g8 && g8.entregue, '8ª entrega feita — campanha completa');
  const f0 = teste.estadoCelebracao();
  ok(!!f0 && f0.celebrando && f0.final && f0.fogos === 1,
    `a 8ª entrega abre o GRANDE final (final=${f0 && f0.final}, fogos=${f0 && f0.fogos})`);
  // 🔧 o mesmo isolamento da seção da celebração: a 8ª entrega pode
  // completar o Álbum ou subir de título e tocar a vitória dela antes
  // da festa — a base é lida logo antes da 8ª e o diário conta o extra
  const msgs8 = diarioMsg.slice(diarioAntes8).map(m => String(m.texto)).join(' ');
  // 🔧 como na 3ª entrega: a vitória extra da entrega é uma só (9664)
  // e cada missão/desafio toca a sua além dela (9271/9244)
  const contaVit8 = (re) => (msgs8.match(re) || []).length;
  const extras8 = (/Álbum completo|Novo título|História de .* completa!|🌟 Nível \d+!|Missão concluída/.test(msgs8) ? 1 : 0)
    + contaVit8(/Missão concluída/g) + contaVit8(/Desafio do dia concluído/g);
  ok(!!f0 && f0.fanfarra === fanfarraAntes + 1 + extras8,
    `a fanfarra abriu o final 1x (+${extras8} extra de Álbum/título/história/nível/missão/desafio na 8ª) (fanfarra=${f0 && f0.fanfarra}, antes ${fanfarraAntes})`);
  // os fogos seguintes estouram no ritmo: o 2º por volta dos 800ms
  let fA = f0, passosAte2 = 0;
  while (fA.fogos < 2 && passosAte2 < 20) { rodarFrames(5); passosAte2++; fA = teste.estadoCelebracao(); }
  const tAte2 = tempoFake - tInicio;
  ok(!!fA && fA.fogos === 2 && tAte2 >= 700 && tAte2 <= 1300,
    `o 2º fogo veio ~800ms depois do 1º (fogos=${fA && fA.fogos}, ${tAte2}ms)`);
  ok(!!fA && fA.fanfarra === fanfarraAntes + 1 + extras8,
    `sem bis antes do último fogo (fanfarra=${fA && fA.fanfarra})`);
  // o 3º por volta dos 1600ms — e o bis toca junto com ele
  let fB = fA, passosAte3 = 0;
  while (fB.fogos < 3 && passosAte3 < 20) { rodarFrames(5); passosAte3++; fB = teste.estadoCelebracao(); }
  const tAte3 = tempoFake - tInicio;
  ok(!!fB && fB.fogos === 3 && tAte3 >= 1500 && tAte3 <= 2100,
    `o 3º fogo veio ~1600ms depois do 1º (fogos=${fB && fB.fogos}, ${tAte3}ms)`);
  ok(!!fB && fB.fanfarra === fanfarraAntes + 2 + extras8,
    `o bis tocou no último fogo (fanfarra=${fB && fB.fanfarra}, antes ${fanfarraAntes})`);
  // a festa final dura mais que a normal: termina sozinha por volta
  // dos 4,5s (não dos 2,2s) e abre o resumo da campanha
  let fFim = teste.estadoCelebracao(), passosFim = 0;
  while (fFim.celebrando && passosFim < 60) { rodarFrames(5); passosFim++; fFim = teste.estadoCelebracao(); }
  const tFim = tempoFake - tInicio;
  ok(!!fFim && !fFim.celebrando && fFim.telaFim === 'flex', 'o grande final termina sozinho e abre o resumo');
  ok(tFim >= 4400 && tFim <= 5100, `a festa durou ~4,5s, não 2,2s (${tFim}ms)`);
  ok(String(elementos['fim-titulo'].textContent).includes('Campanha completa'),
    `o resumo é da campanha ("${elementos['fim-titulo'].textContent}")`);
  // o pulo no meio do final: pular na 2ª explosão vai direto ao resumo
  // da campanha (a festa nunca bloqueia)
  teste.novaNoite(4);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let i = 0; i < 8; i++) { teste.entregarPrimeira(); rodarFrames(2); }
  const s0 = teste.estadoCelebracao();
  ok(!!s0 && s0.celebrando && s0.final && s0.fogos === 1, '2º final aberto (festa da Noite 4, 1º fogo)');
  let sA = s0, passosAte2b = 0;
  while (sA.fogos < 2 && passosAte2b < 20) { rodarFrames(5); passosAte2b++; sA = teste.estadoCelebracao(); }
  ok(!!sA && sA.fogos === 2, 'o 2º fogo do 2º final também estourou');
  ok(teste.pularCelebracao(), 'pular no meio do final funciona');
  rodarFrames(2);
  const s1 = teste.estadoCelebracao();
  ok(!!s1 && !s1.celebrando && s1.telaFim === 'flex', 'o pulo abre o resumo na hora');
  ok(String(elementos['fim-titulo'].textContent).includes('Campanha completa'),
    'o resumo pulado também é da campanha');
  // regressão: o grande final não soma malha nova (os fogos são Points)
  let meshesFinal = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesFinal++; });
  ok(meshesFinal < 900, `meshes na cena com o grande final: ${meshesFinal} (< 900)`);
  // os standalones carregam o grande final (o build embute os JS)
  const stFinal = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffFinal = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stFinal.includes('duracaoFinal') && stFinal.includes('Campanha completa'), 'standalone.html com o grande final');
  ok(stOffFinal.includes('duracaoFinal') && stOffFinal.includes('Campanha completa'), 'standalone-offline.html com o grande final');
}

// ---------- 👹 Personalidades dos Comedores: cada um caça do seu jeito ----------
// (antes, todos os Comedores eram iguais e o papel na caçada vinha do
// índice entre os que perseguiam — o jogador não sabia quem era quem e
// o papel mudava quando o 1º desistia. Agora cada um tem uma
// personalidade fixa, que se LÊ na cor dos olhos e dos chifres
// (Pac-Man: a cor do fantasma É a personalidade): o Caçador vai direto,
// o Emboscador corta o caminho, o Volúvel flanqueia pelo outro lado do
// Caçador e o Tímido recua quando chega perto demais — e volta mais
// corajoso. O Alfa é Caçador. Sem mesh nova: só a cor dos olhos e dos
// chifres muda.)
ok(!!PERSONALIDADES, 'config PERSONALIDADES existe em sonhos.js');
ok(Array.isArray(PERSONALIDADES.ordem) && PERSONALIDADES.ordem.join(',') === 'cacador,emboscador,voluvel,timido',
  `PERSONALIDADES.ordem=${PERSONALIDADES && PERSONALIDADES.ordem && PERSONALIDADES.ordem.join(',')} (esperado cacador,emboscador,voluvel,timido)`);
ok(['cacador', 'emboscador', 'voluvel', 'timido'].every(id => !!PERSONALIDADES[id] && PERSONALIDADES[id].nome && PERSONALIDADES[id].corOlho && PERSONALIDADES[id].corChifre),
  'as 4 personalidades têm nome, corOlho e corChifre');
ok(new Set(['cacador', 'emboscador', 'voluvel', 'timido'].map(id => PERSONALIDADES[id].corOlho)).size === 4,
  `olhos de 4 cores distintas (${['cacador', 'emboscador', 'voluvel', 'timido'].map(id => PERSONALIDADES[id].corOlho.toString(16)).join(', ')})`);
ok(PERSONALIDADES.timido.medoDist === 10 && PERSONALIDADES.timido.medoDuracao === 3 && PERSONALIDADES.timido.medoRecarga === 4,
  `timido: medoDist=${PERSONALIDADES.timido.medoDist} medoDuracao=${PERSONALIDADES.timido.medoDuracao} medoRecarga=${PERSONALIDADES.timido.medoRecarga} (esperado 10/3/4)`);
ok(PERSONALIDADES.voluvel.flancoDist === 20, `voluvel: flancoDist=${PERSONALIDADES.voluvel.flancoDist} (esperado 20)`);
if (teste) {
  // --- a ordem da noite: quem nasce em cada índice ---
  teste.novaNoite(2);
  rodarFrames(5);
  teste.limparNuvens();
  let per2 = teste.estadoIA();
  ok(!!per2 && per2.comedores.length === 1 && per2.comedores[0].personalidade === 'cacador',
    `Noite 2: 1 Caçador (personalidade=${per2 && per2.comedores[0] && per2.comedores[0].personalidade})`);
  ok(!!per2 && per2.comedores[0].olhoCor === '#ff2233',
    `Caçador de olhos vermelhos (olhoCor=${per2 && per2.comedores[0] && per2.comedores[0].olhoCor})`);
  teste.novaNoite(3);
  rodarFrames(5);
  teste.limparNuvens();
  let per3 = teste.estadoIA();
  ok(!!per3 && per3.comedores.map(c => c.personalidade).join(',') === 'cacador,emboscador',
    `Noite 3: Caçador + Emboscador (${per3 && per3.comedores.map(c => c.personalidade).join(',')})`);
  ok(!!per3 && per3.comedores[1].olhoCor === '#ff9a3d',
    `Emboscador de olhos laranja (olhoCor=${per3 && per3.comedores[1] && per3.comedores[1].olhoCor})`);
  teste.novaNoite(4);
  rodarFrames(5);
  teste.limparNuvens();
  let per4 = teste.estadoIA();
  ok(!!per4 && per4.comedores.map(c => c.personalidade).join(',') === 'cacador,emboscador,voluvel',
    `Noite 4: Caçador + Emboscador + Volúvel (${per4 && per4.comedores.map(c => c.personalidade).join(',')})`);
  ok(!!per4 && per4.comedores[2].olhoCor === '#4ad8ff',
    `Volúvel de olhos ciano (olhoCor=${per4 && per4.comedores[2] && per4.comedores[2].olhoCor})`);
  // --- o Emboscador intercepta mesmo sozinho (o papel é dele, não do índice) ---
  teste.novaNoite(2); // 1 Comedor
  rodarFrames(5);
  teste.limparNuvens();
  ok(teste.definirPersonalidade(0, 'emboscador'), 'definirPersonalidade(0, emboscador)');
  teste.moverJogador(0, 8, 0);
  teste.definirVel(10, 0, 0);
  ok(teste.moverComedorIndice(0, 15), 'Emboscador a 15u do jogador (+x)');
  rodarFrames(2);
  let perEmb = teste.estadoIA();
  ok(!!perEmb && perEmb.comedores[0].personalidade === 'emboscador' && perEmb.comedores[0].olhoCor === '#ff9a3d',
    `o gancho troca o comportamento E a cor (personalidade=${perEmb && perEmb.comedores[0] && perEmb.comedores[0].personalidade}, olhoCor=${perEmb && perEmb.comedores[0] && perEmb.comedores[0].olhoCor})`);
  ok(!!perEmb && perEmb.comedores[0].perseguindo && perEmb.comedores[0].interceptando && perEmb.comedores[0].pincaSinal,
    `sozinho, o Emboscador intercepta com "!" (perseguindo=${perEmb && perEmb.comedores[0] && perEmb.comedores[0].perseguindo}, interceptando=${perEmb && perEmb.comedores[0] && perEmb.comedores[0].interceptando}, pincaSinal=${perEmb && perEmb.comedores[0] && perEmb.comedores[0].pincaSinal})`);
  const avEmb = perEmb.comedores[0].previstoX - perEmb.jogador.x;
  ok(avEmb > 4 && avEmb < 9.5,
    `o ponto previsto do Emboscador fica à frente (avanço=${avEmb.toFixed(2)}u em +x, esperado 4–9,5)`);
  // --- o Volúvel flanqueia pelo outro lado do Caçador ---
  // (Caçador a 15u em −x do jogador parado: o espelho fica a +20u em +x)
  teste.novaNoite(4); // Caçador + Emboscador + Volúvel
  rodarFrames(5);
  teste.limparNuvens();
  teste.limparCorrentes();
  teste.moverJogador(0, 8, 0);
  teste.definirVel(0, 0, 0);
  ok(teste.moverComedorPara(0, -15, 8, 0), 'Caçador a 15u em −x');
  ok(teste.moverComedorPara(1, 60, 10, -40), 'Emboscador longe, fora da caçada');
  ok(teste.moverComedorPara(2, 0, 8, 15), 'Volúvel a 15u em +z');
  rodarFrames(2);
  let perVol = teste.estadoIA();
  ok(!!perVol && perVol.comedores[0].perseguindo && !perVol.comedores[0].interceptando,
    `o Caçador vai direto (interceptando=${perVol && perVol.comedores[0] && perVol.comedores[0].interceptando})`);
  ok(!!perVol && perVol.comedores[2].perseguindo && perVol.comedores[2].interceptando && perVol.comedores[2].pincaSinal,
    `o Volúvel flanqueia com "!" (perseguindo=${perVol && perVol.comedores[2] && perVol.comedores[2].perseguindo}, interceptando=${perVol && perVol.comedores[2] && perVol.comedores[2].interceptando}, pincaSinal=${perVol && perVol.comedores[2] && perVol.comedores[2].pincaSinal})`);
  const flancoX = perVol.comedores[2].previstoX - perVol.jogador.x;
  ok(flancoX > 15 && flancoX < 25,
    `o flanco fica do outro lado do Caçador (previstoX=${perVol.comedores[2].previstoX.toFixed(2)}, avanço=${flancoX.toFixed(2)}u em +x, esperado 15–25)`);
  // o flanco se lê no movimento: o Volúvel voa para +x, para o lado
  // oposto ao Caçador (que vem de −x)
  const volX0 = perVol.comedores[2].x;
  for (let i = 0; i < 10; i++) { teste.definirVel(0, 0, 0); rodarFrames(1); }
  const perVol2 = teste.estadoIA();
  ok(perVol2.comedores[2].x > volX0 + 0.5,
    `o Volúvel voa para o flanco (x ${volX0.toFixed(1)} → ${perVol2.comedores[2].x.toFixed(1)})`);
  // --- sem Caçador caçando, o Volúvel corta o caminho como o Emboscador ---
  ok(teste.moverComedorPara(0, 60, 10, -40), 'Caçador vai embora (longe da caçada)');
  teste.definirVel(10, 0, 0);
  rodarFrames(3);
  let perVol3 = teste.estadoIA();
  ok(!!perVol3 && !perVol3.comedores[0].perseguindo && perVol3.comedores[2].perseguindo && perVol3.comedores[2].interceptando,
    `sem Caçador, o Volúvel intercepta (perseguindo=${perVol3 && perVol3.comedores[2] && perVol3.comedores[2].perseguindo}, interceptando=${perVol3 && perVol3.comedores[2] && perVol3.comedores[2].interceptando})`);
  const avVol3 = perVol3.comedores[2].previstoX - perVol3.jogador.x;
  ok(avVol3 > 4 && avVol3 < 9.5,
    `sem Caçador, o ponto previsto fica à frente (avanço=${avVol3.toFixed(2)}u em +x, esperado 4–9,5)`);
  // --- o Tímido: chega perto, se assusta, foge — e volta corajoso ---
  teste.novaNoite(3); // Caçador + Emboscador
  rodarFrames(5);
  teste.limparNuvens();
  teste.limparCorrentes();
  ok(teste.definirPersonalidade(1, 'timido'), 'definirPersonalidade(1, timido)');
  teste.moverJogador(0, 8, 0);
  teste.definirVel(0, 0, 0);
  ok(teste.moverComedorPara(0, 60, 10, -40), 'Caçador longe, fora da caçada');
  ok(teste.moverComedorIndice(1, 12), 'Tímido a 12u do jogador');
  rodarFrames(2);
  let perTim = teste.estadoIA();
  ok(!!perTim && perTim.comedores[1].personalidade === 'timido' && perTim.comedores[1].olhoCor === '#ffd94a',
    `o Tímido é amarelo (personalidade=${perTim && perTim.comedores[1] && perTim.comedores[1].personalidade}, olhoCor=${perTim && perTim.comedores[1] && perTim.comedores[1].olhoCor})`);
  ok(!!perTim && perTim.comedores[1].perseguindo && !perTim.comedores[1].interceptando && !perTim.comedores[1].medo,
    `o Tímido caça direto antes do medo (perseguindo=${perTim && perTim.comedores[1] && perTim.comedores[1].perseguindo}, medo=${perTim && perTim.comedores[1] && perTim.comedores[1].medo})`);
  // ele se aproxima até 10u e o medo dispara
  let medoComecou = false;
  for (let i = 0; i < 200 && !medoComecou; i++) { rodarFrames(1); medoComecou = teste.estadoIA().comedores[1].medo; }
  ok(medoComecou, 'o medo dispara ao chegar a 10u (em até 200 frames)');
  const distMedo = Math.hypot(teste.estadoIA().comedores[1].x - teste.estadoIA().jogador.x, teste.estadoIA().comedores[1].z - teste.estadoIA().jogador.z);
  ok(distMedo < 11, `o medo dispara perto (dist=${distMedo.toFixed(2)}u, esperado < 11)`);
  // com medo, ele foge: a distância cresce
  const dFuga0 = Math.hypot(teste.estadoIA().comedores[1].x - teste.estadoIA().jogador.x, teste.estadoIA().comedores[1].z - teste.estadoIA().jogador.z);
  rodarFrames(60);
  const dFuga1 = Math.hypot(teste.estadoIA().comedores[1].x - teste.estadoIA().jogador.x, teste.estadoIA().comedores[1].z - teste.estadoIA().jogador.z);
  ok(dFuga1 > dFuga0 + 2, `com medo, o Tímido foge (dist ${dFuga0.toFixed(1)} → ${dFuga1.toFixed(1)}u em 60 frames)`);
  // o medo acaba sozinho (3s) e ele volta a caçar direto — mas a fuga
  // o levou para ~26u, fora do gatilho de caçada (20u), então ele volta
  // a patrulhar: o teste o traz de volta para 15u antes de medir a
  // recarga (o mesmo padrão das outras seções — mover o Comedor antes
  // de medir — senão a patrulha aleatória decide se ele volta)
  let medoAcabou = false;
  for (let i = 0; i < 200 && !medoAcabou; i++) { rodarFrames(1); medoAcabou = !teste.estadoIA().comedores[1].medo; }
  ok(medoAcabou, 'o medo acaba sozinho (em até 200 frames)');
  ok(teste.moverComedorIndice(1, 15), 'Tímido de volta a 15u para medir a recarga');
  // na janela da recarga ele chega perto sem se assustar de novo
  let pertoSemMedo = false;
  for (let i = 0; i < 200 && !pertoSemMedo; i++) {
    rodarFrames(1);
    const e = teste.estadoIA();
    const d = Math.hypot(e.comedores[1].x - e.jogador.x, e.comedores[1].z - e.jogador.z);
    pertoSemMedo = e.comedores[1].perseguindo && !e.comedores[1].medo && d < 10;
  }
  ok(pertoSemMedo, 'na recarga, ele chega a 10u sem medo (pode roubar)');
  // depois da recarga, o medo volta
  let medoDeNovo = false;
  for (let i = 0; i < 300 && !medoDeNovo; i++) { rodarFrames(1); medoDeNovo = teste.estadoIA().comedores[1].medo; }
  ok(medoDeNovo, 'depois da recarga, o medo dispara de novo (em até 300 frames)');
  // regressão: as personalidades não somam malha (só a cor muda)
  let meshesPer = 0;
  ultimaCena.traverse(o => { if (o.isMesh) meshesPer++; });
  ok(meshesPer < 900, `meshes na cena com as personalidades: ${meshesPer} (< 900)`);
  // HTML bate com o JS novo
  const htmlPer = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlPer.includes('Cada Comedor caça do seu jeito'), 'index.html explica as personalidades no menu');
}

// ---------- PWA instalável (Missão 02, Fase A — 2026-12-07) ----------
// O jogo precisa instalar no Android: manifest + service worker + ícones,
// e o index.html precisa carregar o Three.js local (vendor/), sem CDN.
{
  const lerJson = (rel) => JSON.parse(fs.readFileSync(path.join(BASE, rel), 'utf-8'));
  const pngTamanho = (rel) => {
    const buf = fs.readFileSync(path.join(BASE, rel));
    ok(buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), `${rel} é um PNG válido`);
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  };
  const manifest = lerJson('manifest.json');
  ok(manifest.name === 'Entregador de Sonhos 3D', 'manifest: nome é Entregador de Sonhos 3D');
  ok(manifest.short_name === 'Sonhos 3D', 'manifest: nome curto é Sonhos 3D');
  ok(manifest.display === 'standalone', 'manifest: display standalone');
  ok(manifest.start_url === './index.html' && manifest.scope === './', 'manifest: start_url e scope relativos à raiz do app');
  ok(manifest.theme_color === '#1a2340', 'manifest: cor de tema é o índigo da Noite Acolhedora');
  const iconesMan = manifest.icons || [];
  ok(iconesMan.some(i => i.sizes === '192x192'), 'manifest: tem ícone 192');
  ok(iconesMan.some(i => i.sizes === '512x512' && i.purpose === 'any'), 'manifest: tem ícone 512');
  ok(iconesMan.some(i => i.purpose === 'maskable'), 'manifest: tem ícone maskable');
  for (const icone of iconesMan) {
    const [w, h] = pngTamanho(icone.src);
    const [ew, eh] = icone.sizes.split('x').map(Number);
    ok(w === ew && h === eh, `ícone ${icone.src} tem ${w}x${h} (manifest pede ${icone.sizes})`);
  }
  const sw = fs.readFileSync(path.join(BASE, 'sw.js'), 'utf-8');
  ok(sw.includes('skipWaiting'), 'sw.js: assume a versão nova (skipWaiting)');
  ok(sw.includes('clients.claim'), 'sw.js: assume o controle das abas (clients.claim)');
  ok(sw.includes('caches.delete'), 'sw.js: apaga caches de versões antigas');
  const nucleo = [...sw.matchAll(/"\.\/([^"]+)"/g)].map(m => m[1]);
  ok(nucleo.length >= 15, `sw.js: NUCLEO lista ${nucleo.length} arquivos (>= 15)`);
  const nucleoFaltando = nucleo.filter(f => !fs.existsSync(path.join(BASE, f)));
  ok(nucleoFaltando.length === 0, `sw.js: todos os arquivos do NUCLEO existem (${nucleoFaltando.join(', ') || 'nenhum faltando'})`);
  const htmlPwa = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlPwa.includes('<link rel="manifest" href="manifest.json">'), 'index.html: referencia o manifest');
  ok(htmlPwa.includes('name="theme-color" content="#1a2340"'), 'index.html: tem theme-color');
  ok(htmlPwa.includes('apple-touch-icon'), 'index.html: tem apple-touch-icon');
  ok(htmlPwa.includes('rel="icon"'), 'index.html: tem favicon');
  ok(htmlPwa.includes('<script src="vendor/three-r128.min.js"></script>'), 'index.html: carrega o Three.js local (vendor/)');
  ok(!htmlPwa.includes('cdnjs'), 'index.html: não depende mais do CDN');
  ok(htmlPwa.includes('navigator.serviceWorker.register("sw.js")'), 'index.html: registra o service worker');
  ok(htmlPwa.includes('não carregou. Recarregue a página'), 'index.html: tela de erro não fala mais em baixar o motor pela internet');
  const threeLocal = fs.statSync(path.join(BASE, 'vendor/three-r128.min.js'));
  ok(threeLocal.size > 100000, `vendor/three-r128.min.js tem ${(threeLocal.size / 1024).toFixed(0)} KB (> 100 KB)`);
  const standalone = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  ok(standalone.includes('cdnjs'), 'standalone.html: continua com o CDN (arquivo único portátil)');
  const offline = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(offline.includes('Three.js r128 embutido'), 'standalone-offline.html: embute o Three.js');
}

// ---------- HUD enxugado (Missão 02, Fase B, 2026-12-07) ----------
// A linha única do HUD não quebrava: numa noite cheia (lua cheia,
// vento, evento, especial, corrente, anel, segredo, combo, bolha...)
// a soma dos chips passava da largura do celular e os botões de
// foto/pausa — os últimos da fila — saíam da tela. Agora o HUD tem
// duas fileiras com prioridade: a principal só com o vital da noite e
// os botões sempre ao alcance; a contextual só com os chips do
// momento, quebrando de linha em vez de empurrar o resto para fora.
// E os contadores de progresso (corrente, anel, segredo) só aparecem
// depois da primeira coleta — o "0/3" permanente era ruído.
{
  const htmlHud = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const iPrin = htmlHud.indexOf('hud-linha hud-principal');
  const iCtx = htmlHud.indexOf('hud-linha hud-contexto');
  const iTempoBar = htmlHud.indexOf('id="tempo-bar"');
  ok(iPrin > 0 && iCtx > iPrin, 'HUD tem duas fileiras: principal antes da contextual');
  const principal = htmlHud.slice(iPrin, iCtx);
  const contexto = htmlHud.slice(iCtx, iTempoBar);
  // a principal só tem o vital da noite + os botões — nenhum chip contextual
  // e nenhum relógio: o "2:00" mora dentro da barra de tempo (ciclo do
  // relógio fundido, Missão 02 Fase B), não na linha principal
  for (const id of ['hud-noite', 'hud-moedas', 'hud-entregas', 'hud-vidas', 'btn-foto', 'btn-pausa'])
    ok(principal.includes(`id="${id}"`), `linha principal tem ${id}`);
  ok(!principal.includes('id="hud-tempo"'), 'linha principal NÃO tem mais o relógio (ele mora na barra de tempo)');
  for (const id of ['hud-combo', 'hud-bolha', 'hud-corrente', 'hud-rasante', 'hud-anel', 'hud-segredo', 'hud-nuvem', 'hud-lua', 'hud-relampago', 'hud-especial', 'hud-evento', 'hud-vento'])
    ok(!principal.includes(`id="${id}"`), `linha principal NÃO tem ${id}`);
  // a contextual tem os 12 chips do momento — e nenhum botão nem vital
  for (const id of ['hud-combo', 'hud-bolha', 'hud-corrente', 'hud-rasante', 'hud-anel', 'hud-segredo', 'hud-nuvem', 'hud-lua', 'hud-relampago', 'hud-especial', 'hud-evento', 'hud-vento'])
    ok(contexto.includes(`id="${id}"`), `linha contextual tem ${id}`);
  for (const id of ['hud-noite', 'hud-tempo', 'hud-moedas', 'hud-entregas', 'btn-foto', 'btn-pausa'])
    ok(!contexto.includes(`id="${id}"`), `linha contextual NÃO tem ${id}`);
  ok(principal.includes('hud-espaco'), 'linha principal tem o espaço elástico que empurra os botões para a direita');
  const cssHud = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(/\.hud-contexto\s*\{[^}]*flex-wrap:\s*wrap/.test(cssHud),
    'CSS: a linha contextual quebra de linha (flex-wrap: wrap)');
  ok(/\.hud-espaco\s*\{[^}]*flex:\s*1/.test(cssHud),
    'CSS: o espaço elástico ocupa o resto da linha (flex: 1)');
  ok(cssHud.includes('#hud-rasante, #hud-anel'),
    'CSS: o chip do rasante ganhou a pílula de vidro como os outros');
  ok(cssHud.includes('#hud-rasante { color: #7fb8ff; }'),
    'CSS: o chip do rasante tem cor própria (azul, como o popup do rasante)');
  ok(cssHud.includes('@keyframes chip-entra') && /\.hud-contexto span\s*\{[^}]*animation:\s*chip-entra/.test(cssHud),
    'CSS: o chip que aparece entra com fade (chip-entra, só opacidade)');
  // comportamento: a noite nova começa com os 3 contadores escondidos
  // e a linha principal visível; cada um aparece na primeira coleta e
  // o do segredo some de novo quando não há mais nenhum no céu.
  // Nv.5 esconde 4 segredos (o chip diria 1/4): fixar Nv.1
  teste.definirNivel(1);
  teste.novaNoite(1);
  rodarFrames(5);
  const h0 = { c: teste.estadoCorrentes(), a: teste.estadoAneis(), s: teste.estadoSegredos() };
  ok(!!h0.c && h0.c.hud === 'none' && h0.c.aproveitadas === 0, `corrente escondida no início (hud=${h0.c && h0.c.hud})`);
  ok(!!h0.a && h0.a.hud === 'none' && h0.a.coletados === 0, `anel escondido no início (hud=${h0.a && h0.a.hud})`);
  ok(!!h0.s && h0.s.hud === 'none' && h0.s.coletados === 0, `segredo escondido no início (hud=${h0.s && h0.s.hud})`);
  for (const id of ['hud-noite', 'hud-moedas', 'hud-entregas'])
    ok(elementos[id].style.display !== 'none', `linha principal: ${id} visível durante a noite`);
  ok(elementos['hud-tempo'].style.display !== 'none', 'relógio dentro da barra visível durante a noite');
  ok(elementos['btn-foto'].style.display !== 'none' && elementos['btn-pausa'].style.display !== 'none',
    'botões de foto e pausa visíveis durante a noite');
  // encontrar o primeiro segredo acende o chip 🔍 1/3; coletar os 3
  // apaga o chip de novo (não há mais nenhum no céu)
  ok(teste.voarAteSegredo(), 'voarAteSegredo leva o jogador até o segredo');
  rodarFrames(3);
  const h3 = teste.estadoSegredos();
  ok(!!h3 && h3.coletados === 1 && h3.hud === 'inline' && String(h3.hudTexto).includes('1/3'),
    `segredo aparece com 1/3 (hud=${h3 && h3.hud}, texto="${h3 && h3.hudTexto}")`);
  for (let k = 0; k < 2; k++) { teste.forcarSegredo(2, 0, 0); rodarFrames(3); }
  const h4 = teste.estadoSegredos();
  ok(!!h4 && h4.coletados === 3 && h4.ativos === 0 && h4.hud === 'none',
    `segredo some com os 3 coletados (hud=${h4 && h4.hud})`);
  // noite nova: os 3 contadores zeram e os chips somem de novo
  teste.novaNoite(1);
  rodarFrames(5);
  const h5 = { c: teste.estadoCorrentes(), a: teste.estadoAneis(), s: teste.estadoSegredos() };
  ok(!!h5.c && h5.c.hud === 'none' && !!h5.a && h5.a.hud === 'none' && !!h5.s && h5.s.hud === 'none',
    'noite nova: os 3 contadores escondidos de novo');
  // atravessar o primeiro anel acende o chip 💍 1
  ok(teste.voarAteAnel(), 'voarAteAnel leva o jogador para dentro do anel');
  rodarFrames(5);
  const h2 = teste.estadoAneis();
  ok(!!h2 && h2.coletados === 1 && h2.hud === 'inline' && h2.hudTexto === '💍 1',
    `anel aparece com 💍 1 (hud=${h2 && h2.hud}, texto=${h2 && h2.hudTexto})`);
  // cavalgar a primeira corrente acende o chip 🌬️ 1/3
  ok(teste.voarAteCorrente(), 'voarAteCorrente leva o jogador para dentro da corrente');
  rodarFrames(40);
  const h1 = teste.estadoCorrentes();
  ok(!!h1 && h1.aproveitadas === 1 && h1.hud === 'inline' && h1.hudTexto === '🌬️ 1/3',
    `corrente aparece com 1/3 (hud=${h1 && h1.hud}, texto=${h1 && h1.hudTexto})`);
}

// ---------- Relógio fundido na barra de tempo (Missão 02, Fase B, 2026-12-07) ----------
// O "2:00" vivia solto na linha principal e a barra de tempo era uma
// faixa muda de 8px — o jogador não ligava uma coisa à outra. Agora o
// relógio mora DENTRO da barra (o mesmo id, então o JS continua
// escrevendo nele sem mudar nada) e a linha principal fica mais curta.
// A barra virou o relógio da noite: 18px, com o "m:ss" centrado por
// cima do preenchimento, legível tanto sobre o gradiente quanto sobre o
// trilho escuro no fim da noite.
{
  const htmlRel = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const iBar = htmlRel.indexOf('id="tempo-bar"');
  const iMochila = htmlRel.indexOf('id="hud-mochila"');
  const barra = htmlRel.slice(iBar, iMochila);
  ok(barra.includes('id="tempo-fill"'), 'a barra de tempo continua com o preenchimento');
  ok(barra.includes('id="hud-tempo"'), 'o relógio mora dentro da barra de tempo');
  ok(barra.indexOf('id="hud-tempo"') > barra.indexOf('id="tempo-fill"'),
    'o relógio vem depois do preenchimento (fica por cima dele)');
  ok(barra.includes('>2:00<'), 'o relógio dentro da barra começa em 2:00');
  const cssRel = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(/#tempo-bar\s*\{[^}]*position:\s*relative/.test(cssRel),
    'CSS: a barra é o referencial do relógio (position: relative)');
  ok(/#tempo-bar\s*\{[^}]*height:\s*18px/.test(cssRel),
    'CSS: a barra tem 18px (virou o relógio, não é mais uma faixa de 8px)');
  ok(/#hud-tempo\s*\{[^}]*position:\s*absolute/.test(cssRel),
    'CSS: o relógio é absoluto dentro da barra');
  ok(/#hud-tempo\s*\{[^}]*left:\s*50%/.test(cssRel) && /#hud-tempo\s*\{[^}]*transform:\s*translate\(-50%,\s*-50%\)/.test(cssRel),
    'CSS: o relógio fica centrado na barra (left 50% + translate -50%,-50%)');
  ok(/#hud-tempo\s*\{[^}]*text-shadow/.test(cssRel),
    'CSS: o relógio tem sombra para ler sobre o gradiente e sobre o trilho');
  ok(/#hud-tempo\s*\{[^}]*font-variant-numeric:\s*tabular-nums/.test(cssRel),
    'CSS: o relógio usa números tabulares (não dança a cada segundo)');
  // comportamento: o texto e o preenchimento continuam andando juntos —
  // o mesmo JS de antes escreve nos dois, só o lugar mudou
  teste.novaNoite(1);
  rodarFrames(5);
  teste.forcarTempo(65);
  rodarFrames(3);
  ok(elementos['hud-tempo'].textContent === '1:05',
    `relógio marca 1:05 com 65s restantes (texto="${elementos['hud-tempo'].textContent}")`);
  const larg65 = parseFloat(elementos['tempo-fill'].style.width);
  ok(Math.abs(larg65 - (65 / 120) * 100) < 1,
    `preenchimento em ~54% com 65s de 120s (width=${elementos['tempo-fill'].style.width})`);
  teste.forcarTempo(120);
  rodarFrames(3);
  ok(elementos['hud-tempo'].textContent === '2:00' && parseFloat(elementos['tempo-fill'].style.width) > 99,
    `noite cheia: 2:00 e barra em 100% (texto="${elementos['hud-tempo'].textContent}", width=${elementos['tempo-fill'].style.width})`);
  teste.forcarTempo(5);
  rodarFrames(3);
  ok(elementos['hud-tempo'].textContent === '0:05',
    `fim da noite: 0:05 (texto="${elementos['hud-tempo'].textContent}")`);
  const larg5 = parseFloat(elementos['tempo-fill'].style.width);
  ok(larg5 > 3 && larg5 < 6,
    `fim da noite: barra quase vazia (width=${elementos['tempo-fill'].style.width})`);
  // o relógio viaja junto nos standalones (o build embute index.html + CSS)
  const stR = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffR = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stR.includes('id="hud-tempo">2:00<') && stR.includes('id="tempo-bar"'),
    'standalone.html tem o relógio dentro da barra');
  ok(stOffR.includes('id="hud-tempo">2:00<') && stOffR.includes('id="tempo-bar"'),
    'standalone-offline.html tem o relógio dentro da barra');
}

// ---------- Logotipo da tela inicial (Missão 02, Fase B, 2026-12-07) ----------
// O menu era só um <h1> com emoji 🌙 e texto — sem marca própria. Agora
// a tela inicial tem um logotipo de verdade: emblema em SVG inline
// (vetor, desenhado por código na mesma linguagem dos ícones do PWA:
// céu índigo, lua dourada, cidade com janelas âmbar e o entregador
// voando com o sonho luminoso) + o nome do jogo em texto real (fonte
// do sistema, gradiente dourado que já existia). Sem imagem externa,
// sem fonte externa — funciona offline e não pesa nada.
{
  const htmlLogo = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const iMenu = htmlLogo.indexOf('id="tela-inicial"');
  const iIntro = htmlLogo.indexOf('id="tela-intro"');
  const menu = htmlLogo.slice(iMenu, iIntro);
  ok(menu.includes('<div class="logo">'), 'menu tem o bloco do logotipo (.logo)');
  ok(menu.includes('class="logo-emblema"'), 'logotipo tem o emblema SVG');
  ok(menu.includes('viewBox="0 0 120 120"'), 'emblema é vetor 120x120');
  ok(menu.includes('role="img"') && menu.includes('aria-label="Emblema'), 'emblema tem role img e descrição (acessibilidade)');
  for (const parte of ['lg-estrelas', 'lg-lua', 'lg-rastro', 'lg-entregador', 'lg-orbe', 'lg-cidade', 'lg-janelas'])
    ok(menu.includes(`id="${parte}"`), `emblema tem ${parte}`);
  const circulos = (menu.match(/<circle/g) || []).length;
  ok(circulos >= 12, `emblema tem ${circulos} círculos (>= 12: estrelas, lua, orbe, entregador)`);
  // a identidade "Noite Acolhedora" no emblema: as cores são as dos tokens
  for (const cor of ['#080c20', '#1a2340', '#3a2a4a', '#ffe296', '#ffb45e', '#ffd34a', '#263060', '#bfe6ff'])
    ok(menu.includes(cor), `emblema usa a cor ${cor} da paleta`);
  // o nome continua em texto real (nada de texto dentro do SVG)
  const h1 = menu.slice(menu.indexOf('<h1'), menu.indexOf('</h1>'));
  ok(h1.includes('Entregador de Sonhos'), 'o título continua em texto real: Entregador de Sonhos');
  ok(h1.includes('class="tresd">3D<'), 'o título continua com o 3D azul');
  ok(!h1.includes('🌙'), 'a lua do título virou emblema (sem emoji 🌙 no h1)');
  ok(!menu.includes('<text'), 'o emblema não tem texto embutido (nada de <text> no SVG)');
  const cssLogo = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(/\.logo\s*\{[^}]*display:\s*flex/.test(cssLogo), 'CSS: .logo empilha emblema e título (flex column)');
  ok(/\.logo-emblema\s*\{[^}]*width:\s*96px/.test(cssLogo), 'CSS: o emblema tem 96px');
  ok(cssLogo.includes('@keyframes logo-flutua') && /\.logo-emblema\s*\{[^}]*animation:\s*logo-flutua/.test(cssLogo),
    'CSS: o emblema flutua devagar (logo-flutua)');
  ok(cssLogo.includes('@keyframes logo-brilho') && /\.logo-orbe-halo\s*\{[^}]*animation:\s*logo-brilho/.test(cssLogo),
    'CSS: o halo do sonho pulsa (logo-brilho, só opacidade)');
  ok(cssLogo.includes('prefers-reduced-motion') && /prefers-reduced-motion[^}]*\.logo-emblema[^}]*animation:\s*none/.test(cssLogo),
    'CSS: movimento reduzido desliga a flutuação do emblema');
  ok(/\.logo-emblema\s*\{[^}]*width:\s*64px/.test(cssLogo),
    'CSS: em paisagem baixa o emblema encolhe para 64px');
  // o logotipo viaja junto nos standalones (o build embute index.html + CSS)
  const st = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(st.includes('logo-emblema') && st.includes('id="lg-orbe"'), 'standalone.html tem o logotipo');
  ok(stOff.includes('logo-emblema') && stOff.includes('id="lg-orbe"'), 'standalone-offline.html tem o logotipo');
  // o menu continua abrindo: voltar ao menu mostra a tela inicial
  teste.voltarMenu();
  rodarFrames(3);
  ok(elementos['tela-inicial'].style.display === 'flex', 'menu continua abrindo (tela-inicial visível)');
}

// ---------- Menus com vida: entrada escalonada + resposta ao toque (Missão 02, Fase B, 2026-12-07) ----------
// Antes, abrir uma tela era um flash: o painel inteiro aparecia de uma
// vez, e metade dos botões não respondia ao toque (PÓ, TURBO, os de
// configuração e os redondos de foto/pausa não tinham :active). Agora
// a tela em si só some/aparece (fade) e os filhos entram em cascata —
// fade + subida de 12px, 0,3s, passo de 40ms entre irmãos e teto no 8º
// filho (280ms), para a última peça chegar em ~0,6s. Uma só entrada
// por contêiner (o painel não desliza junto com o conteúdo) e só
// transform/opacidade, barato no celular. De quebra, o movimento
// reduzido agora cobre de verdade telas, filhos, chips e dica — o
// comentário do chip-entra prometia isso, mas não existia regra nenhuma.
// Pesquisa: staggered animation (sayui.app — intervalo 40–80ms, fade +
// 16–24px, teto em ~8 itens; design.abizvo.com — sequência total
// abaixo de ~800ms; skills.wtf — uma só entrada por contêiner).
{
  const cssVida = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // a cascata: keyframes, regra nos filhos e os atrasos com teto
  ok(/@keyframes entra-filho\s*\{\s*from\s*\{\s*opacity:\s*0;\s*transform:\s*translateY\(12px\);\s*\}\s*to\s*\{\s*opacity:\s*1;\s*transform:\s*none;\s*\}\s*\}/.test(cssVida),
    'CSS: entra-filho é fade + subida de 12px (só opacidade e transform)');
  ok(/\.tela\s*>\s*\*\s*\{[^}]*animation:\s*entra-filho\s*\.3s\s*ease-out\s*both/.test(cssVida),
    'CSS: os filhos da tela entram com entra-filho .3s ease-out both');
  ok(/\.tela\s*>\s*\*:nth-child\(2\)\s*\{\s*animation-delay:\s*40ms/.test(cssVida),
    'CSS: o 2º filho entra 40ms depois do 1º (passo da cascata)');
  ok(/\.tela\s*>\s*\*:nth-child\(5\)\s*\{\s*animation-delay:\s*160ms/.test(cssVida),
    'CSS: o 5º filho entra aos 160ms (4 passos de 40ms)');
  ok(/\.tela\s*>\s*\*:nth-child\(n\+8\)\s*\{\s*animation-delay:\s*280ms/.test(cssVida),
    'CSS: do 8º filho em diante o atraso trava em 280ms (teto da cascata)');
  // uma só entrada por contêiner: a tela virou fade puro (sem deslize)
  const iEntra = cssVida.indexOf('@keyframes entra-tela');
  const proxKey = cssVida.indexOf('@keyframes', iEntra + 1);
  const blocoEntra = cssVida.slice(iEntra, proxKey);
  ok(!blocoEntra.includes('translateY'),
    'CSS: entra-tela é só opacidade — o deslize vive nos filhos, não no painel');
  ok(/@keyframes entra-tela\s*\{\s*from\s*\{\s*opacity:\s*0;\s*\}\s*to\s*\{\s*opacity:\s*1;\s*\}\s*\}/.test(cssVida),
    'CSS: entra-tela some/aparece em opacidade (fade .3s no .tela)');
  // resposta ao toque: todo botão do jogo tem :active agora
  ok(/#btn-po:active\s*\{\s*transform:\s*scale\(\.93\)/.test(cssVida),
    'CSS: o PÓ responde ao toque (scale .93)');
  ok(/#btn-turbo:active\s*\{[^}]*transform:\s*scale\(\.95\)/.test(cssVida),
    'CSS: o TURBO responde ao toque (scale .95, além do brilho)');
  ok(/\.btn-cfg:active\s*\{\s*transform:\s*scale\(\.97\)/.test(cssVida),
    'CSS: os botões de configuração respondem ao toque (scale .97)');
  ok(/\.btn-cfg:hover\s*\{\s*filter:\s*brightness\(1\.1\)/.test(cssVida),
    'CSS: os botões de configuração clareiam no hover');
  ok(/#btn-pausa:active,\s*#btn-foto:active\s*\{\s*transform:\s*scale\(\.88\)/.test(cssVida),
    'CSS: foto e pausa respondem ao toque (scale .88)');
  ok(/button:focus-visible\s*\{[^}]*outline:\s*2px\s*solid\s*var\(--dourado\)/.test(cssVida),
    'CSS: foco visível dourado no teclado (PC)');
  // movimento reduzido: o bloco cobre telas, filhos, chips e dica
  const iRm = cssVida.indexOf('prefers-reduced-motion');
  const blocoRm = cssVida.slice(iRm, iRm + 700);
  ok(blocoRm.includes('.tela, .tela > *, .hud-contexto span, #dica-entregar') && blocoRm.includes('animation: none'),
    'CSS: movimento reduzido desliga telas, cascata, chips e dica (tudo de uma vez)');
  ok(blocoRm.includes('.logo-emblema'),
    'CSS: movimento reduzido continua desligando a flutuação do logotipo');
  // comportamento: as telas continuam abrindo (a cascata não trava nada)
  const htmlVida = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const telas = (htmlVida.match(/class="tela"/g) || []).length;
  ok(telas >= 9, `${telas} telas no jogo (>= 9: inicial, intro, estatísticas, config, pausa, fim de noite, fim de jogo, loja, oficina, erro)`);
  teste.voltarMenu();
  rodarFrames(3);
  ok(elementos['tela-inicial'].style.display === 'flex', 'menu continua abrindo com a cascata (tela-inicial visível)');
  // a cascata e o toque viajam juntos nos standalones
  const stV = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffV = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stV.includes('@keyframes entra-filho') && stV.includes('#btn-po:active'),
    'standalone.html tem a cascata e o toque');
  ok(stOffV.includes('@keyframes entra-filho') && stOffV.includes('#btn-po:active'),
    'standalone-offline.html tem a cascata e o toque');
}


// ---------- Telas numa só linguagem: pausa e erro alinhadas às demais (Missão 02, Fase B, 2026-12-07) ----------
// Auditoria: 9 das 10 telas falavam a mesma língua — título h1 com
// filete dourado, conteúdo direto no véu, ação primária dourada. Duas
// destoavam: a pausa era a única com cartão interno (.painel) e a única
// com título h2 (o cartão engolia a cascata: só ele animava); a tela de
// erro era a única sem ação (beco sem saída — o jogador tinha que saber
// recarregar sozinho). Agora a pausa é h1 + .sub + 3 botões direto na
// tela (a cascata vale para ela como para as outras) e o erro termina
// com RECARREGAR. Pesquisa: kahibaro.com (mesmas cores, fontes e raios
// em todas as telas; o jogador aprende a língua da UI e carrega de tela
// em tela), androidexperto.com (a pausa lê-se num instante, mas na mesma
// linguagem; toda tela tem uma saída clara), trinergydigital.com (botões,
// fontes e ícones consistentes em todas as telas).
{
  const htmlTelas = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssTelas = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // as 13 telas: carregamento, inicial, histórias, intro, como-jogar,
  // estatísticas, config, pausa, fim de noite, fim de jogo, loja,
  // oficina, erro — a de carregamento (Missão 02, Fase F, 2026-12-07) é
  // transitória: ela some sozinha no fim do boot e não tem escolha do
  // jogador, então não entra na regra da ação primária abaixo (um botão
  // nela seria um botão falso). A 13ª é a tela das histórias (2026-12-08):
  // o cartão de capítulos saiu do menu para a tela própria.
  const idsTela = [...htmlTelas.matchAll(/<div id="(tela-[a-z-]+)" class="tela"/g)].map(m => m[1]);
  ok(idsTela.length === 13, `13 telas no jogo (${idsTela.length}: ${idsTela.join(', ')})`);
  // fatia de cada tela: do seu <div id="tela-..."> até o próximo (ou o fim do #wrap)
  const fatia = id => {
    const ini = htmlTelas.indexOf(`<div id="${id}"`);
    const prox = htmlTelas.indexOf('<div id="tela-', ini + 1);
    return htmlTelas.slice(ini, prox < 0 ? htmlTelas.indexOf('<script src="vendor') : prox);
  };
  // a pausa: sem cartão interno, título h1 com filete, subtítulo .sub,
  // 5 filhos diretos (h1, p, 3 botões) em cascata como nas outras telas
  const pausa = fatia('tela-pausa');
  ok(!pausa.includes('class="painel"'), 'pausa sem cartão interno (.painel só existia nela)');
  ok(pausa.includes('<h1>Pausado</h1>'), 'pausa com título h1 (antes era o único h2 de tela)');
  ok(!pausa.includes('<h2'), 'pausa sem nenhum h2');
  ok(pausa.includes('<p class="sub" id="pausa-sub">A noite está te esperando — o tempo está congelado.</p>'),
    'pausa com subtítulo .sub (mesma língua das outras telas)');
  const ordemPausa = ['<h1>', '<p class="sub" id="pausa-sub">', 'btn-pausa-continuar', 'btn-reiniciar-noite', 'btn-pausa-menu'];
  ok(ordemPausa.every((s, i, a) => i === 0 || pausa.indexOf(s) > pausa.indexOf(a[i - 1])),
    'pausa com os 5 filhos diretos em ordem (h1, subtítulo, 3 botões — a cascata vale para ela)');
  ok((pausa.match(/class="btn-grande"/g) || []).length === 1 && (pausa.match(/class="btn-grande secundario"/g) || []).length === 2,
    'pausa com 1 ação primária e 2 secundárias (hierarquia das outras telas)');
  // os únicos h2 do arquivo são as seções da loja/oficina (subtítulos, não telas)
  const h2s = [...htmlTelas.matchAll(/<h2[^>]*>/g)].map(m => m[0]);
  ok(h2s.length === 5 && h2s.every(h => h.includes('loja-secao')),
    `só 5 h2 no arquivo, todos .loja-secao (${h2s.length})`);
  // o erro: botão primário RECARREGAR, ligado no script inline (o jogo
  // nem roda quando o 3D falha, então a ligação não pode viver nele)
  const erro = fatia('tela-erro');
  ok(erro.includes('<button id="btn-erro-recarregar" class="btn-grande">RECARREGAR</button>'),
    'erro termina com o botão primário RECARREGAR (antes era a única tela sem ação)');
  // cada tela COM ESCOLHA tem pelo menos uma ação primária dourada — a
  // de carregamento é transitória (some sozinha) e não tem botão, por
  // desenho: um botão nela seria um botão sem função
  const semPrimaria = idsTela.filter(id => id !== 'tela-carregamento' && !fatia(id).includes('class="btn-grande"'));
  ok(semPrimaria.length === 0, `toda tela com escolha tem ação primária (${semPrimaria.length ? 'faltando em ' + semPrimaria.join(', ') : '11/11'})`);
  // CSS: o .painel morreu junto com o único uso dele (nada mais o usa)
  ok(!/\.painel\s*\{/.test(cssTelas), 'CSS sem a regra .painel (morta com o cartão da pausa)');
  ok(!htmlTelas.includes('class="painel"'), 'HTML sem nenhum uso de .painel');
  // o RECARREGAR recarrega de verdade: roda o script inline do index
  // com location de mentira e clica no botão
  const inline = [...htmlTelas.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ok(inline.length === 1, `um bloco de script inline no index.html (${inline.length})`);
  let recarregou = 0;
  global.location = { reload() { recarregou++; } };
  vm.runInThisContext(inline[0], { filename: 'index-inline.js' });
  ok(recarregou === 0, 'rodar o inline não recarrega sozinho');
  elementos['btn-erro-recarregar'].click();
  ok(recarregou === 1, 'clicar em RECARREGAR recarrega a página (1 vez)');
  delete global.location;
  // comportamento: a pausa abre e fecha como antes (só a aparência mudou)
  teste.novaNoite(1);
  rodarFrames(3);
  elementos['btn-pausa'].onclick();
  rodarFrames(2);
  ok(elementos['tela-pausa'].style.display === 'flex', 'pausa abre (tela-pausa visível)');
  elementos['btn-pausa-continuar'].onclick();
  ok(elementos['tela-pausa'].style.display === 'none', 'CONTINUAR fecha a pausa');
  // a mudança viaja nos standalones
  const stT = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffT = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stT.includes('<h1>Pausado</h1>') && !stT.includes('class="painel"') && stT.includes('btn-erro-recarregar'),
    'standalone.html com a pausa unificada e o RECARREGAR');
  ok(stOffT.includes('<h1>Pausado</h1>') && !stOffT.includes('class="painel"') && stOffT.includes('btn-erro-recarregar'),
    'standalone-offline.html com a pausa unificada e o RECARREGAR');
}

// ---------- 📖 Menu acima da dobra: o JOGAR na primeira tela (Missão 02, Fase F, 2026-12-07) ----------
// Defeito achado pela inspeção real no navegador no ciclo da tela de
// carregamento: o manual completo (~45 linhas, <p class="sub menor">)
// vivia DENTRO do menu e empurrava o JOGAR para baixo da dobra nos dois
// tamanhos — no mobile 390×844 o JOGAR nascia a ~3242px, no desktop
// 1440×900 a ~2249px (cada trecho do manual quebra em várias linhas
// visuais na largura do celular). A ação principal do jogo pedia mais
// de duas telas de rolagem para ser alcançada. Agora o manual tem a sua
// mesma língua das outras: h1 + .sub + VOLTAR) e o menu fica só com o
// logotipo, a introdução de 2 linhas e os botões. Pesquisa:
// rankmeter.ai (a ação principal fica acima da dobra e visível sem
// rolar no mobile), fyre.site (valor + uma ação clara na primeira tela;
// o resto fica para depois), github.com/MaciejOstrowskiIT/3d-printing-game
// #456 (o mesmo defeito noutro jogo: o botão Play abaixo da dobra no
// retrato — corrigido encolhendo o bloco do título).
{
  const htmlMenu = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssMenu = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // o menu é a fatia da tela-inicial até a tela-intro (o mesmo corte da
  // seção do logotipo — a tela como-jogar vive depois da intro)
  const iMenu = htmlMenu.indexOf('id="tela-inicial"');
  const iIntro = htmlMenu.indexOf('id="tela-intro"');
  const menu = htmlMenu.slice(iMenu, iIntro);
  // o manual saiu do menu: nenhum parágrafo .sub.menor nele (o
  // #menu-status usa a classe num <div> vazio — é linha de status, não
  // texto; o que empurrava a dobra era o <p> do manual)
  ok(!menu.includes('<p class="sub menor">'), 'menu sem o parágrafo do manual (a muralha saiu dele)');
  // o JOGAR é o 3º filho do menu: logotipo, introdução, JOGAR — nada
  // entre a introdução e a ação principal
  const ordemMenu = ['<div class="logo">', '<p class="sub">', 'id="btn-jogar"'];
  ok(ordemMenu.every((s, i, a) => i === 0 || menu.indexOf(s) > menu.indexOf(a[i - 1])),
    'menu na ordem logotipo → introdução → JOGAR (3º filho, sem nada no meio)');
  // o botão COMO JOGAR abre a tela do manual (depois de CONFIGURAÇÕES,
  // antes do status — na mesma hierarquia dos outros botões de tela)
  ok(menu.includes('<button id="btn-como-jogar" class="btn-grande secundario">📖 COMO JOGAR</button>'),
    'menu tem o botão COMO JOGAR (secundário, como Oficina/Estatísticas)');
  const ordemBotoes = ['id="btn-config"', 'id="btn-como-jogar"', 'id="menu-status"'];
  ok(ordemBotoes.every((s, i, a) => i === 0 || menu.indexOf(s) > menu.indexOf(a[i - 1])),
    'COMO JOGAR depois de CONFIGURAÇÕES e antes do status do menu');
  // a tela própria existe, com o manual inteiro dentro (o texto não foi
  // cortado — só mudou de casa) e o VOLTAR
  const iComo = htmlMenu.indexOf('id="tela-como-jogar"');
  const iEstat = htmlMenu.indexOf('id="tela-estatisticas"');
  const como = htmlMenu.slice(iComo, iEstat);
  ok(como.includes('<h1>📖 Como jogar</h1>'), 'tela Como jogar com título h1 na língua das outras');
  ok(como.includes('<p class="sub menor">'), 'tela Como jogar com o manual dentro');
  for (const trecho of ['Comedor Alfa investe', 'Títulos de Entregador', 'Pirilampo, seu vaga-lume', 'Correntes de sonho douradas sobem no céu', 'Cada Comedor caça do seu jeito'])
    ok(como.includes(trecho), `manual inteiro na tela própria (tem "${trecho}")`);
  ok((como.match(/<br>/g) || []).length >= 40, `manual com as ~42 quebras de linha de sempre (${(como.match(/<br>/g) || []).length})`);
  ok(como.includes('<button id="btn-como-jogar-voltar" class="btn-grande">VOLTAR AO MENU</button>'),
    'tela Como jogar termina com VOLTAR AO MENU (ação primária, como as outras)');
  // a conta da dobra, com os números do CSS (não da cabeça): padding da
  // .tela 20px + logotipo (emblema 96 + gap 10 + h1 29px × 1,15) + gap 12
  // + introdução (16px × 1,45 por linha, nº de linhas pelo texto real
  // com 45 caracteres por linha no mobile) + gap 12 + [o manual, se ele
  // ainda estivesse no menu: cada trecho entre <br> vira tantas linhas
  // visuais quantas couberem na largura — 13px × 1,45 por linha, ~50
  // caracteres por linha no mobile, ~80 no desktop] + gap 12 = topo do
  // JOGAR. No desktop a largura máxima é 540px (~67 caracteres por
  // linha na introdução); em paisagem baixa o emblema encolhe para 64px
  // e o gap do logo para 6px. A altura do manual entra na conta de
  // propósito: sem ela, a conta mediria só o logotipo e a introdução e
  // passaria mesmo com a muralha de volta no menu.
  const emblema = /\.logo-emblema\s*\{[^}]*width:\s*(\d+)px/.exec(cssMenu);
  const emblemaPx = emblema ? +emblema[1] : 0;
  ok(emblemaPx === 96, `emblema do logo com 96px no CSS (${emblemaPx})`);
  const introTxt = menu.slice(menu.indexOf('<p class="sub">'), menu.indexOf('</p>')).replace(/<[^>]+>/g, '');
  const linhasIntro = Math.max(1, Math.ceil(introTxt.length / 45));
  const manualNoMenu = menu.match(/<p class="sub menor">([\s\S]*?)<\/p>/);
  const alturaManual = cpl => manualNoMenu ? manualNoMenu[1].split('<br>').reduce((a, s) => a + Math.max(1, Math.ceil(s.replace(/<[^>]+>/g, '').length / cpl)), 0) * Math.ceil(13 * 1.45) : 0;
  const topoJogar = 20 + (emblemaPx + 10 + Math.ceil(29 * 1.15)) + 12 + linhasIntro * Math.ceil(16 * 1.45) + 12 + alturaManual(50) + (manualNoMenu ? 12 : 0);
  ok(topoJogar < 844, `JOGAR nasce a ~${topoJogar}px no mobile 390×844 (abaixo de 844, era ~3242 com o manual no menu)`);
  const linhasIntroDesktop = Math.max(1, Math.ceil(introTxt.length / 67));
  const topoJogarDesktop = 20 + (emblemaPx + 10 + Math.ceil(29 * 1.15)) + 12 + linhasIntroDesktop * Math.ceil(16 * 1.45) + 12 + alturaManual(80) + (manualNoMenu ? 12 : 0);
  ok(topoJogarDesktop < 900, `JOGAR nasce a ~${topoJogarDesktop}px no desktop 1440×900 (abaixo de 900, era ~2249 com o manual no menu)`);
  const topoJogarPaisagem = 20 + (64 + 6 + Math.ceil(29 * 1.15)) + 12 + linhasIntroDesktop * Math.ceil(16 * 1.45) + 12 + alturaManual(80) + (manualNoMenu ? 12 : 0);
  ok(topoJogarPaisagem < 360, `JOGAR nasce a ~${topoJogarPaisagem}px em paisagem baixa 360px (abaixo de 360)`);
  // comportamento: o botão abre a tela do manual e o VOLTAR devolve ao menu
  teste.voltarMenu();
  rodarFrames(3);
  ok(elementos['tela-inicial'].style.display === 'flex', 'menu aberto antes do COMO JOGAR');
  elementos['btn-como-jogar'].click();
  rodarFrames(2);
  ok(elementos['tela-como-jogar'].style.display === 'flex', 'COMO JOGAR abre a tela do manual');
  ok(elementos['tela-inicial'].style.display === 'none', 'menu some enquanto o manual está aberto');
  elementos['btn-como-jogar-voltar'].click();
  rodarFrames(2);
  ok(elementos['tela-inicial'].style.display === 'flex', 'VOLTAR devolve ao menu');
  ok(elementos['tela-como-jogar'].style.display === 'none', 'tela do manual some ao voltar');
  // a mudança viaja nos standalones
  const stM = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffM = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stM.includes('id="tela-como-jogar"') && stM.includes('id="btn-como-jogar"') && stM.includes('Comedor Alfa investe'),
    'standalone.html com a tela Como jogar e o manual');
  ok(stOffM.includes('id="tela-como-jogar"') && stOffM.includes('id="btn-como-jogar"') && stOffM.includes('Comedor Alfa investe'),
    'standalone-offline.html com a tela Como jogar e o manual');
}

// ---------- 📐 Menu cabe em 1920×1000: duas colunas no desktop largo + topo alcançável (Missão 02, Fase F, 2026-12-08) ----------
// Medição ao vivo (GitHub Pages, 1920×1000, 2026-12-08 06:50–06:58, save
// "Noite 1 · 47 ⭐ · 0 ★", CONTINUAR visível, INFINITA travada, desafio
// travado 2/5): o menu em coluna única tem scrollHeight 1051px — "📖 A
// história" nasce com o bottom a 1002px (2px abaixo da dobra) e "apagar
// save" a 1031px (31px abaixo, totalmente invisível no 1º quadro). E o
// topo também estava cortado: o emblema do logotipo aparece só de y=0 a
// y≈65 — os ~25px de cima ficam fora da área rolável e são inalcançáveis
// (justify-content:center + overflow-y:auto empurra o topo para fora quando
// o conteúdo passa da altura). A correção é em duas partes no mesmo sistema:
// (1) no desktop largo (≥1000px) o menu vira grade de duas colunas — a ação
// (logotipo, introdução, botões) à esquerda e o progresso (status, desafio,
// álbum, título, links) à direita — e cabe inteiro; (2) o justify-content
// das telas vira "safe center" — centra quando cabe e começa no topo quando
// passa, então o topo fica sempre alcançável, em todas as telas e em telas
// curtas (onde a coluna única continua e rola). Nenhuma regra muda, nenhum
// texto muda, 0 meshes novas. A conta usa os números do CSS (mesmo padrão
// da conta da dobra) e é calibrada na medição ao vivo: a coluna única no
// estado medido dá ~1107px pela conta contra 1051px medidos (+56px, dentro
// da tolerância — a intro tem 3 linhas a 540px na realidade, 4 pela conta,
// e o desafio travado conta 107px pela conta).
// (3) TRÊS colunas no desktop bem largo (≥1500px, 2026-12-08): as duas
// colunas resolveram o menu de ~3000px, mas a caixa visível em 1920×1000
// tem 920px e o menu continuava rolando por dentro (1324px medidos ao
// vivo na hospedada, no ciclo das colunas flex — a ação com o Painel
// media ~983px no modelo e o progresso ~988px). A terceira coluna tira
// o Painel da ação e o menu passa a caber nos 920px: ação ~691px, meio
// ~674px, progresso ~550px no estado cheio, pelo modelo. O preço é
// conhecido: entre 1000px e 1499px o resto empilha meio+progresso e o
// menu fica mais alto (~1274px no modelo) que as duas colunas antigas
// (~988px) — nessa faixa a caixa visível tem 662–828px e o menu já
// rolava antes, com o JOGAR no 1º quadro; encolher logotipo e botões
// para fechar as duas faixas custaria a identidade e os alvos de toque.
{
  const htmlMenu2 = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssMenu2 = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // (2) o topo alcançável: .tela usa safe center (e nenhuma outra regra
  // de .tela voltou a escrever justify-content:center puro)
  ok(/\.tela\s*\{[^}]*justify-content:\s*safe center/.test(cssMenu2),
    '.tela com justify-content: safe center (centra quando cabe, começa no topo quando passa)');
  ok(!/\.tela\s*\{[^}]*justify-content:\s*center;/.test(cssMenu2),
    'nenhum justify-content:center puro restando na regra .tela');
  // (1) as três colunas, só no desktop bem largo, e o resto como 2ª
  // coluna no desktop largo: a grade antiga emparelhava as alturas
  // linha a linha e, com 8 cartões, o menu media ~3000px em 1920×1000
  // sem o modelo perceber — cada coluna flex tem a sua altura e o menu
  // é a mais alta. As duas colunas flex resolveram (~983px a ação,
  // ~988px o progresso no estado cheio), mas a caixa visível tem 920px
  // e o menu continuava rolando por dentro na hospedada (1324px ao
  // vivo). A terceira coluna tira o Painel da ação (que sozinho a
  // deixava em ~983px) e o menu passa a caber nos 920px.
  ok(cssMenu2.includes('.menu-col { display: contents; }'),
    'fora do desktop largo os .menu-col são display:contents (coluna única de sempre)');
  ok(cssMenu2.includes('.menu-col-resto { display: contents; }'),
    'fora do desktop largo o .menu-col-resto também é display:contents (coluna única de sempre)');
  ok(/@media\s*\(min-width:\s*1000px\)\s*\{[\s\S]*?#tela-inicial\s*\{[^}]*display:\s*flex\s*!important/.test(cssMenu2),
    'menu em colunas flex no desktop largo (min-width: 1000px, display: flex !important)');
  ok(/@media\s*\(min-width:\s*1000px\)[\s\S]*?#tela-inicial\s*\{[^}]*flex-direction:\s*row/.test(cssMenu2),
    'colunas lado a lado no desktop largo (flex-direction: row)');
  ok(/@media\s*\(min-width:\s*1000px\)[\s\S]*?#tela-inicial\s*\{[^}]*align-items:\s*safe center/.test(cssMenu2),
    'colunas com align-items: safe center (centra quando cabe, começa no topo quando passa)');
  ok(cssMenu2.includes('#tela-inicial .menu-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; }'),
    'colunas em flex vertical com gap 10px');
  ok(cssMenu2.includes('#tela-inicial .menu-col-acao { flex: 0 1 480px; }'),
    'coluna da ação com 480px');
  ok(cssMenu2.includes('#tela-inicial .menu-col-resto { display: flex; flex-direction: column; gap: 10px; flex: 0 1 420px; min-width: 0; }'),
    'o resto é a 2ª coluna no desktop largo (flex vertical, 420px)');
  ok(cssMenu2.includes('#tela-inicial .menu-col > * { margin-top: 0; margin-bottom: 0; }'),
    'margens verticais dos itens zeradas nas colunas (quem espaça é o gap)');
  ok(!/display:\s*grid\s*!important/.test(cssMenu2),
    'nenhuma grade display:grid !important restando no CSS do menu');
  ok(cssMenu2.includes('#tela-historias .album-card { width: min(560px, 94%); }'),
    'o cartão de histórias é mais largo na tela própria (560px, para ler)');
  // a terceira coluna só no desktop bem largo (≥1500px): o resto vira
  // display:contents e o meio e o progresso viram colunas próprias —
  // 480 + 420 + 420 + 2×48 de gap = 1416px, dentro dos 1460px de uma
  // viewport de 1500px (a .tela tem 20px de padding de cada lado)
  ok(/@media\s*\(min-width:\s*1500px\)\s*\{[\s\S]*?#tela-inicial \.menu-col-resto\s*\{\s*display:\s*contents;/.test(cssMenu2),
    'em ≥1500px o resto vira display:contents (meio e progresso viram colunas próprias)');
  ok(cssMenu2.includes('#tela-inicial .menu-col-meio { flex: 0 1 420px; }'),
    'coluna do meio com 420px no desktop bem largo');
  ok(cssMenu2.includes('#tela-inicial .menu-col-prog { flex: 0 1 420px; }'),
    'coluna do progresso com 420px no desktop bem largo');
  ok(480 + 420 + 420 + 2 * 48 <= 1500 - 2 * 20,
    'as três colunas (1416px) cabem numa viewport de 1500px (1460px de conteúdo)');
  // (2) a estrutura: as colunas existem nessa ordem, com os itens certos
  // (os índices usam a tag da div — o comentário do HTML menciona
  // .menu-col-resto, então o indexOf do nome da classe cairia nele)
  const iAcao = htmlMenu2.indexOf('<div class="menu-col menu-col-acao">');
  const iResto = htmlMenu2.indexOf('<div class="menu-col-resto">');
  const iMeio = htmlMenu2.indexOf('<div class="menu-col menu-col-meio">');
  const iProg = htmlMenu2.indexOf('<div class="menu-col menu-col-prog">');
  const iHist = htmlMenu2.indexOf('id="tela-historias"');
  ok(iAcao > 0 && iResto > iAcao && iMeio > iResto && iProg > iMeio && iHist > iProg,
    'menu na ordem ação → resto (meio → progresso) → tela de histórias no DOM');
  const menuColAcao = htmlMenu2.slice(iAcao, iResto);
  const menuColMeio = htmlMenu2.slice(iMeio, iProg);
  const menuColProg = htmlMenu2.slice(iProg, iHist);
  ok(menuColAcao.includes('<div class="logo">') && menuColAcao.includes('id="btn-jogar"') && menuColAcao.includes('id="btn-como-jogar"'),
    'coluna da ação: logotipo e os 7 botões');
  ok(!menuColAcao.includes('id="painel-menu"') && !menuColAcao.includes('id="menu-status"'),
    'o painel e o status saíram da coluna da ação (é o que a deixava em ~983px)');
  const ordemMeio = ['id="menu-status"', 'id="painel-menu"', 'id="desafio-dia"', 'id="album-menu"'];
  ok(ordemMeio.every((s, i, a) => i === 0 || menuColMeio.indexOf(s) > menuColMeio.indexOf(a[i - 1])),
    'coluna do meio na ordem status → painel → desafio → álbum');
  ok(!menuColProg.includes('id="painel-menu"') && !menuColProg.includes('id="historias-menu"') && !menuColProg.includes('id="menu-status"'),
    'o painel, o status e o cartão de histórias saíram da coluna do progresso');
  const ordemProg2 = ['id="titulo-menu"', 'id="nivel-menu"', 'id="missoes-menu"', 'id="btn-historias-menu"', 'id="btn-historia"', 'id="btn-apagar"'];
  ok(ordemProg2.every((s, i, a) => i === 0 || menuColProg.indexOf(s) > menuColProg.indexOf(a[i - 1])),
    'coluna do progresso na ordem título → nível → missões → HISTÓRIAS → A história → apagar save');
  ok(htmlMenu2.includes('id="tela-historias"') && htmlMenu2.includes('id="btn-historias-voltar"'),
    'a tela própria das histórias existe, com o botão de voltar');
  // o h1 do logotipo cabe numa linha na coluna de 480px (senão o logo
  // cresceria uma linha e a conta abaixo mentiria): 22 caracteres × ~20px
  const logoIdx = htmlMenu2.indexOf('<div class="logo">');
  const h1Menu = htmlMenu2.slice(logoIdx, htmlMenu2.indexOf('</h1>', logoIdx)).replace(/<[^>]+>/g, '');
  ok(h1Menu.replace(/\s+/g, ' ').trim().length * 20 <= 480,
    `h1 "${h1Menu.replace(/\s+/g, ' ').trim()}" cabe numa linha na coluna de 480px`);
  // a conta das alturas, com os números do CSS (mesmo padrão da dobra):
  // logotipo 153 (emblema 96 + gap 10 + h1 34 + filete 13), introdução
  // 16px × 1,45 por linha (4 linhas na coluna de 480px, ~60 caracteres por
  // linha), botão grande 46 (13 + 13 + 20), desafio cheio 220 (com as 3
  // opções) e travado 103 (sem elas), álbum 123, título 107, nível 107
  // (o mesmo desenho do título), missões 241 (título 16 + 3 × (texto
  // 4+22 + barra 8+8 + recompensa 6+19)), status 19, link 15, gap 10,
  // padding 20 + 20. A conta AGORA MODELA TODOS OS CARTÕES — a versão
  // não modelava histórias, nível e missões e afirmava < 1000px com o
  // menu real a ~3000px; e a altura é a coluna mais alta (as colunas são
  // flex independentes — a grade antiga emparelhava linha a linha e o
  // max(colunas) mentia para ela também).
  const menu2 = htmlMenu2.slice(htmlMenu2.indexOf('id="tela-inicial"'), htmlMenu2.indexOf('id="tela-intro"'));
  const intro2 = menu2.slice(menu2.indexOf('<p class="sub">'), menu2.indexOf('</p>')).replace(/<[^>]+>/g, '');
  const linhasIntroColuna = Math.max(1, Math.ceil(intro2.length / 60));
  const logoH = 96 + 10 + Math.ceil(29 * 1.15) + 10 + 3;
  const introColunaH = linhasIntroColuna * Math.ceil(16 * 1.45);
  const btnH = 13 + 13 + Math.ceil(16.5 * 1.2);
  const desafioCheioH = 24 + Math.ceil(13 * 1.2) + 8 + (3 * (7 + 7 + Math.ceil(13.5 * 1.2)) + 2 * 6) + 4 + Math.ceil(15 * 1.45) + 8 + 8 + 6 + Math.ceil(12.5 * 1.45);
  const desafioTravadoH = 24 + Math.ceil(13 * 1.2) + 4 + Math.ceil(15 * 1.45) + 8 + 8 + 6 + Math.ceil(12.5 * 1.45);
  const albumH = 24 + Math.ceil(13 * 1.2) + 8 + (2 * (3 + 3 + Math.ceil(12.5 * 1.2)) + 6) + 8 + Math.ceil(12.5 * 1.45);
  const tituloH = 24 + Math.ceil(13 * 1.2) + 4 + Math.ceil(15 * 1.45) + 8 + 8 + 6 + Math.ceil(12.5 * 1.45);
  const nivelH = tituloH; // o cartão de nível tem o mesmo desenho do título
  const missoesH = 24 + Math.ceil(13 * 1.2) + 3 * (4 + Math.ceil(15 * 1.45) + 8 + 8 + 6 + Math.ceil(12.5 * 1.45));
  // 🏠 Painel da Agência (Fase 4, fatia 3, 2026-12-08): padding 24 +
  // título 16 + resumo 27 + barra 16 + próxima noite 27 + elementos
  // 48 (2 linhas: 7 pares emoji+número não cabem numa só) + receitas
  // 27 + botões 43; com sonho criado pronto e preparado, mais 2 linhas.
  const painelH = 24 + Math.ceil(13 * 1.2) + (6 + Math.ceil(14 * 1.45)) + (8 + 8) + (6 + Math.ceil(14 * 1.45)) + (6 + 2 * Math.ceil(14 * 1.45)) + (6 + Math.ceil(14 * 1.45)) + (10 + 8 + 8 + Math.ceil(13.5 * 1.2));
  const painelCheioH = painelH + 2 * (6 + Math.ceil(14 * 1.45));
  const statusH = Math.ceil(13 * 1.45);
  const linkH = Math.ceil(12.5 * 1.2);
  const GAP_COL = 10; // o gap dentro de cada coluna (o da .tela é 12, o das colunas é 10)
  // TRÊS colunas no desktop bem largo (≥1500px): a ação sem o painel, o
  // meio com status + painel + desafio + álbum, e o progresso com título
  // + nível + missões + 3 links. A altura é a coluna mais alta (as
  // colunas são flex independentes) e o teto é a caixa visível de 920px
  // em 1920×1000 — o que as duas colunas nunca alcançaram (a ação com o
  // painel media ~983px no modelo, 1324px ao vivo na hospedada).
  const colAcao3 = logoH + introColunaH + 7 * btnH + 8 * GAP_COL;
  const colMeio3 = statusH + painelCheioH + desafioCheioH + albumH + 3 * GAP_COL;
  const colProg3 = tituloH + nivelH + missoesH + 3 * linkH + 5 * GAP_COL;
  const altura3colCheio = Math.max(colAcao3, colMeio3, colProg3) + 40;
  const colAcao3m = logoH + introColunaH + 6 * btnH + 7 * GAP_COL;
  const colMeio3m = statusH + painelH + desafioTravadoH + albumH + 3 * GAP_COL;
  const altura3colMedido = Math.max(colAcao3m, colMeio3m, colProg3) + 40;
  ok(altura3colCheio < 920,
    `menu em três colunas no estado cheio: ~${altura3colCheio}px em 1920×1000 (teto 920px; ação ${colAcao3}px, meio ${colMeio3}px, progresso ${colProg3}px)`);
  ok(altura3colMedido < 920,
    `menu em três colunas no estado medido: ~${altura3colMedido}px (teto 920px; ação ${colAcao3m}px, meio ${colMeio3m}px, progresso ${colProg3}px)`);
  // DUAS colunas no desktop largo (1000–1499px): o resto empilha meio +
  // progresso na 2ª coluna — o preço conhecido desta mudança: a pilha
  // mede mais que as duas colunas antigas (~988px no modelo), porque o
  // painel saiu da ação e foi para o lado que já era o mais alto. Nessa
  // faixa a caixa visível tem 662–828px e o menu já rolava antes, com o
  // JOGAR no 1º quadro — o teto aqui é só de regressão (< 1400px), para
  // nenhuma mudança futura passar em silêncio.
  const altura2colCheio = Math.max(colAcao3, colMeio3 + GAP_COL + colProg3) + 40;
  const altura2colMedido = Math.max(colAcao3m, colMeio3m + GAP_COL + colProg3) + 40;
  ok(altura2colCheio < 1400,
    `menu em duas colunas no estado cheio: ~${altura2colCheio}px (teto de regressão 1400px; a pilha meio+progresso domina)`);
  ok(altura2colCheio > altura3colCheio,
    'as duas colunas são mais altas que as três (a pilha empilha o que a 3ª coluna separa)');
  ok(altura2colMedido < 1400,
    `menu em duas colunas no estado medido: ~${altura2colMedido}px (teto de regressão 1400px)`);
  // a coluna única (telas estreitas) continua rolando por desenho — o
  // que o safe center garante é o topo alcançável, não o encaixe; a conta
  // é a soma de tudo (o menu inteiro, sem as colunas)
  const colunaUnica = logoH + introColunaH + 7 * btnH + painelCheioH + statusH + desafioCheioH + albumH + tituloH + nivelH + missoesH + 3 * linkH + 15 * 12 + 40;
  ok(colunaUnica > 1000,
    `coluna única no estado cheio: ~${colunaUnica}px — rola por desenho em telas estreitas (o topo continua alcançável pelo safe center)`);
  // comportamento: o menu continua abrindo e o COMO JOGAR continua indo e voltando
  teste.voltarMenu();
  rodarFrames(3);
  ok(elementos['tela-inicial'].style.display === 'flex', 'menu continua abrindo (o inline flex fica; as colunas vencem no CSS do desktop largo)');
  elementos['btn-como-jogar'].click();
  rodarFrames(2);
  ok(elementos['tela-como-jogar'].style.display === 'flex', 'COMO JOGAR continua abrindo com o menu em colunas');
  elementos['btn-como-jogar-voltar'].click();
  rodarFrames(2);
  ok(elementos['tela-inicial'].style.display === 'flex', 'VOLTAR continua devolvendo ao menu');
  // 📖 HISTÓRIAS na tela própria (2026-12-08): o botão no menu abre a
  // tela com o cartão completo e o voltar devolve ao menu — a leitura
  // continua a mesma, só mudou de lugar (o cartão saiu do menu)
  teste.mostrarHistoriasMenu();
  ok(elementos['btn-historias-menu'].textContent.includes('/24'),
    `o botão no menu mostra o progresso ("${elementos['btn-historias-menu'].textContent}")`);
  elementos['btn-historias-menu'].click();
  rodarFrames(2);
  ok(elementos['tela-historias'].style.display === 'flex', 'HISTÓRIAS abre a tela própria');
  ok(elementos['historias-menu'].style.display === 'block', 'o cartão de histórias aparece na tela própria');
  ok(document.getElementById('historias-menu').innerHTML.includes('HISTÓRIAS DOS MORADORES'),
    'o cartão na tela própria tem o título e os capítulos');
  elementos['btn-historias-voltar'].click();
  rodarFrames(2);
  ok(elementos['tela-inicial'].style.display === 'flex', 'VOLTAR das histórias devolve ao menu');
  // a mudança viaja nos standalones
  const stM2 = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffM2 = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stM2.includes('justify-content: safe center') && stM2.includes('.menu-col { display: contents; }') && stM2.includes('id="tela-historias"'),
    'standalone.html com o safe center, as colunas do menu e a tela de histórias');
  ok(stOffM2.includes('justify-content: safe center') && stOffM2.includes('.menu-col { display: contents; }') && stOffM2.includes('id="tela-historias"'),
    'standalone-offline.html com o safe center, as colunas do menu e a tela de histórias');
}

// ---------- 📦 ENTREGAR legível: o botão diz o que falta antes do toque (Missão 02, Fase C, 2026-12-07) ----------
// Auditoria da Fase C: a dica e o botão ENTREGAR acendiam perto de
// QUALQUER casa com pedido pendente, mesmo sem o sonho na mochila — o
// jogador voava até a casa e só descobria que faltava o sonho ao
// apertar (falsa affordance: o botão verde e pulsante prometia uma
// entrega que não podia acontecer). Agora, sem o sonho, a dica nomeia
// o sonho que falta e manda voltar à Agência, e o botão fica apagado;
// com o sonho, tudo como era. Nenhuma regra muda: o toque continua
// mostrando a mensagem de sempre. Pesquisa: affordances (alehhaiko.com
// — "não apresente elementos como interativos se eles não respondem à
// ação"; "opções indisponíveis precisam ser reconhecíveis"), Nielsen
// (jakobnielsenphd — botão sempre clicável com feedback claro do que
// falta e como recuperar em um passo) e Ready HUD 1.3 (estado
// "blocked" com o motivo da indisponibilidade).
{
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const alvo = teste.forcarPedido('voar');
  ok(!!alvo, 'pedido de Voar forçado para o teste do ENTREGAR legível');
  const pertoJanela = casa => teste.moverJogador(casa.janelaPos.x, casa.janelaPos.y, casa.janelaPos.z + casa.frente * 3);
  // com o sonho na mochila: a dica convida e o botão brilha como antes
  const moch = teste.recarregar();
  ok(moch.includes('voar'), 'mochila recarregada com Voar');
  pertoJanela(alvo); rodarFrames(3);
  ok(elementos['dica-entregar'].style.display === 'block', 'com o sonho, a dica aparece perto da janela');
  ok(elementos['dica-entregar'].textContent === 'ENTREGAR',
    `com o sonho, a dica é ENTREGAR ("${elementos['dica-entregar'].textContent}")`);
  ok(String(elementos['btn-entregar'].style.background).includes('#ffe27a'),
    `com o sonho, o botão é o dourado-amarelo de sempre (${elementos['btn-entregar'].style.background})`);
  ok(elementos['btn-entregar'].style.opacity === '' || elementos['btn-entregar'].style.opacity === undefined,
    'com o sonho, o botão sem opacidade apagada');
  ok(elementos['dica-entregar'].style.animation === '' || elementos['dica-entregar'].style.animation === undefined,
    'com o sonho, a dica pula como antes');
  // sem o sonho na mochila: a dica nomeia o que falta e o botão apaga
  teste.esvaziarMochila();
  pertoJanela(alvo); rodarFrames(3);
  ok(elementos['dica-entregar'].textContent.includes('Falta o sonho de Voar')
    && elementos['dica-entregar'].textContent.includes('Agência'),
    `sem o sonho, a dica nomeia o sonho e a Agência ("${elementos['dica-entregar'].textContent}")`);
  ok(String(elementos['btn-entregar'].style.background).includes('#7b8aa8'),
    `sem o sonho, o botão fica cinza-azulado (${elementos['btn-entregar'].style.background})`);
  ok(elementos['btn-entregar'].style.opacity === '0.7' || elementos['btn-entregar'].style.opacity === 0.7,
    `sem o sonho, o botão com opacidade 0.7 (${elementos['btn-entregar'].style.opacity})`);
  ok(elementos['dica-entregar'].style.animation === 'none', 'sem o sonho, a dica para de pular');
  ok(String(elementos['dica-entregar'].style.background).includes('#5a6a8c'),
    'sem o sonho, a dica fica cinza-azulada');
  // o toque continua valendo: apertar sem o sonho mostra a mensagem de
  // sempre (e não entrega nada)
  const msgAntes = diarioMsg.length;
  elementos['btn-entregar'].click();
  rodarFrames(2);
  ok(alvo.entregue === false, 'apertar sem o sonho não entrega');
  ok(diarioMsg.slice(msgAntes).some(m => String(m.texto).includes('não tem o sonho')),
    'apertar sem o sonho mostra a mensagem de sempre');
  // recarregou na Agência e voltou: o estado acompanha a mochila
  teste.recarregar();
  pertoJanela(alvo); rodarFrames(3);
  ok(elementos['dica-entregar'].textContent === 'ENTREGAR',
    `depois de recarregar, a dica volta a ENTREGAR ("${elementos['dica-entregar'].textContent}")`);
  ok(elementos['dica-entregar'].style.animation === '' || elementos['dica-entregar'].style.animation === undefined,
    'depois de recarregar, a dica volta a pular');
  ok(String(elementos['btn-entregar'].style.background).includes('#ffe27a'),
    'depois de recarregar, o botão volta ao dourado-amarelo');
  // longe de qualquer casa: a dica some e o botão volta ao verde padrão
  teste.moverJogador(0, 20, 0); rodarFrames(3);
  ok(elementos['dica-entregar'].style.display === 'none', 'longe das casas, a dica some');
  ok(String(elementos['btn-entregar'].style.background).includes('#5effa2'),
    'longe das casas, o botão volta ao verde padrão');
  // dourado sem o sonho: a dica continua nomeando o que falta (nunca o
  // 'ENTREGAR ★ DOURADO' — o dourado não muda o fato de faltar o sonho)
  const alvoD = teste.forcarDourado();
  ok(!!alvoD, 'dourado forçado para o teste');
  teste.esvaziarMochila();
  pertoJanela(alvoD); rodarFrames(3);
  ok(elementos['dica-entregar'].textContent.includes('Falta o sonho de')
    && !elementos['dica-entregar'].textContent.includes('ENTREGAR ★ DOURADO'),
    `dourado sem o sonho: a dica nomeia o que falta ("${elementos['dica-entregar'].textContent}")`);
  ok(String(elementos['btn-entregar'].style.background).includes('#7b8aa8'),
    'dourado sem o sonho: o botão também fica apagado');
  // a mudança viaja nos standalones
  const stE = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffE = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stE.includes('Falta o sonho de') && stE.includes('#7b8aa8'), 'standalone.html com o ENTREGAR legível');
  ok(stOffE.includes('Falta o sonho de') && stOffE.includes('#7b8aa8'), 'standalone-offline.html com o ENTREGAR legível');
}

// ---------- 🖐️ Multi-toque no joystick: o fim só vale para o dedo piloto (Missão 02, Fase D, 2026-12-07) ----------
// (a seção de comportamento vive no bloco de voo, acima; aqui só a
// garantia de que a correção viaja nos standalones, como nos ciclos
// anteriores — o marcador é o identificador do piloto no fimJoy)
{
  const stM = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffM = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stM.includes('t.identifier === joy.id') && stM.includes("'touchcancel', fimJoy"), 'standalone.html com o multi-toque do joystick');
  ok(stOffM.includes('t.identifier === joy.id') && stOffM.includes("'touchcancel', fimJoy"), 'standalone-offline.html com o multi-toque do joystick');
}

// ---------- 🎯 Joystick flutuante (Missão 02, Fase D, 2026-12-07) ----------
// (a seção de comportamento vive no bloco de voo, acima; aqui só a
// garantia de que a mudança viaja nos standalones — o marcador é a
// zona e o início flutuante)
{
  const stF = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffF = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stF.includes('joy-zona') && stF.includes('iniciarJoy'), 'standalone.html com o joystick flutuante');
  ok(stOffF.includes('joy-zona') && stOffF.includes('iniciarJoy'), 'standalone-offline.html com o joystick flutuante');
}

// ---------- 🗺️ Coluna de ações em grade na paisagem (Missão 02, Fase D, 2026-12-07) ----------
// A pilha única cobria o minimapa em tela baixa: a coluna começava em
// H−271, por cima do mapa (top 96px, 92px de altura, termina em 188px).
// Em paisagem a coluna vira grade 2×3 e o mapa encolhe — a conta da
// folga está nos comentários do CSS e é refeita aqui com os limites
// superiores de cada linha, para o teste quebrar se alguém engordar
// um botão sem olhar a conta.
{
  const css = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // a grade só existe na media query de paisagem — retrato não muda
  const nGrade = css.split('grid-template-areas').length - 1;
  ok(nGrade === 1, `grade da coluna aparece 1 vez no CSS (${nGrade})`);
  ok(css.includes('grid-template-areas: "cima po" "baixo turbo" "baixo entregar"'), 'grade 2×3: cima/po, baixo/turbo, baixo/entregar');
  ok(css.includes('#btn-cima { grid-area: cima; }') && css.includes('#btn-baixo { grid-area: baixo; }'), '▲ e ▼ têm área na grade (cima/baixo)');
  ok(css.includes('#btn-po { grid-area: po;') && css.includes('#btn-turbo { grid-area: turbo;') && css.includes('#btn-entregar { grid-area: entregar;'), 'PÓ, TURBO e ENTREGAR têm área na grade');
  ok(css.includes('#botoes-acao { right: 14px;') && css.includes('display: grid;'), 'coluna vira grid em paisagem (display: grid)');
  ok(css.includes('#minimapa { width: 80px; height: 80px; top: 96px; }'), 'mapa em 80px em paisagem (termina em 176px)');
  ok(css.includes('#btn-entregar { grid-area: entregar; width: 76px; height: 76px;'), 'ENTREGAR em 76px na grade');
  // a base continua flex em coluna — só a paisagem vira grade
  const baseCss = css.slice(0, css.indexOf('@media (orientation: landscape)'));
  ok(baseCss.includes('#botoes-acao') && baseCss.includes('display: flex; flex-direction: column;'), 'base da coluna continua flex em coluna (retrato intacto)');
  // folga em 360px de altura: linhas ≤ 40 + 40 + 76 com gaps 6+6 = 168px
  // (a linha do meio é o TURBO, ~33px — o limite 40px é folga); a coluna
  // começa em 360−12−168 = 180px e o mapa termina em 96+80 = 176px
  const topoColuna360 = 360 - 12 - (40 + 6 + 40 + 6 + 76);
  const baseMapa360 = 96 + 80;
  ok(topoColuna360 >= baseMapa360, `folga em 360px: coluna começa em ${topoColuna360}px, mapa termina em ${baseMapa360}px (folga ${topoColuna360 - baseMapa360}px)`);
  // nível extra (≤380px): mapa 64px em top 92px (termina em 156px);
  // linhas ≤ 36 + 32 + 68 com gaps 5+5 = 146px; a coluna começa em
  // 320−12−146 = 162px
  ok(css.includes('@media (orientation: landscape) and (max-height: 380px)'), 'CSS tem nível extra de paisagem muito baixa (max-height 380px)');
  ok(css.includes('#minimapa { width: 64px; height: 64px; top: 92px; }'), 'mapa em 64px no nível extra (termina em 156px)');
  ok(css.includes('#btn-entregar { width: 68px; height: 68px; }'), 'ENTREGAR em 68px no nível extra');
  const topoColuna320 = 320 - 12 - (36 + 5 + 32 + 5 + 68);
  const baseMapa320 = 92 + 64;
  ok(topoColuna320 >= baseMapa320, `folga em 320px: coluna começa em ${topoColuna320}px, mapa termina em ${baseMapa320}px (folga ${topoColuna320 - baseMapa320}px)`);
  // a mudança viaja nos standalones
  const stG = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffG = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stG.includes('grid-template-areas: "cima po" "baixo turbo" "baixo entregar"') && stG.includes('width: 80px; height: 80px; top: 96px;'), 'standalone.html com a grade da paisagem');
  ok(stOffG.includes('grid-template-areas: "cima po" "baixo turbo" "baixo entregar"') && stOffG.includes('width: 80px; height: 80px; top: 96px;'), 'standalone-offline.html com a grade da paisagem');
}

// ---------- ↕️ ▲ e ▼ juntos na coluna, no retrato (Missão 02, Fase D, 2026-12-07) ----------
// Subir e descer viviam nas pontas da coluna — ▲ no topo, ▼ embaixo do
// ENTREGAR, ~270px de viagem do polegar a cada ajuste de altura. Agora
// o par de altitude fica junto, logo acima do ENTREGAR, e o PÓ (raro, no
// topo) e o TURBO ficam acima deles. Só a ordem no DOM muda: nenhuma
// regra, nenhum tamanho, nenhuma fiação — a grade da paisagem usa
// grid-area e a fiação é por id, então as duas não sentem a troca.
// Pesquisa: discover1st.com (agrupar ações relacionadas reduz a busca
// visual e o esforço do polegar), lacnova.com (agrupar o relacionado
// num canto), spg-law.com (funções ligadas formam um cluster só).
{
  const htmlS = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssS = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // a coluna, na ordem do DOM (retrato): PÓ, TURBO, ▲, ▼, ENTREGAR
  const iColuna = htmlS.indexOf('<div id="botoes-acao">');
  const iFimColuna = htmlS.indexOf('</div>', iColuna);
  const coluna = htmlS.slice(iColuna, iFimColuna);
  const ordem = ['btn-po', 'btn-turbo', 'btn-cima', 'btn-baixo', 'btn-entregar']
    .map(id => coluna.indexOf(`id="${id}"`));
  ok(ordem.every(i => i > -1), 'os 5 botões da coluna existem no DOM');
  ok(ordem.every((v, k, a) => k === 0 || v > a[k - 1]), `ordem na coluna: PÓ, TURBO, ▲, ▼, ENTREGAR (${ordem.join(',')})`);
  // ▲ e ▼ adjacentes: nenhum outro botão entre eles
  const aposCima = coluna.indexOf('</button>', ordem[2]) + '</button>'.length;
  // o trecho termina antes do id="btn-baixo", então só conta outro botão
  // se houver um id="btn-*" no meio (a abertura <button do próprio ▼
  // vive no fim do trecho e não conta)
  ok(!coluna.slice(aposCima, ordem[3]).includes('id="btn-'), 'nada entre ▲ e ▼ na coluna (par adjacente)');
  // o ENTREGAR continua por último — embaixo, no arco do polegar
  ok(ordem[4] === Math.max(...ordem), 'ENTREGAR continua por último na coluna');
  // a viagem do polegar entre ▲ e ▼: 46/2 + gap 9 + 46/2 = 55px (era ~266px)
  ok(blocoCss('.btn-voo').includes('height: 46px'), '▲▼ com 46px de altura');
  ok(blocoCss('#botoes-acao').includes('gap: 9px'), 'coluna com gap de 9px');
  const viagem = 46 / 2 + 9 + 46 / 2;
  ok(viagem <= 60, `viagem do polegar ▲→▼ é ${viagem}px (era ~266px)`);
  // a coluna não cresceu: os mesmos 5 botões, mesmos tamanhos — só a ordem mudou
  // (PÓ 44 + TURBO ~40 + ▲ 46 + ▼ 46 + ENTREGAR 100 + 4 gaps de 9 = 312px)
  const alturaColuna = 44 + 40 + 46 + 46 + 100 + 4 * 9;
  ok(alturaColuna === 312, `altura da coluna inalterada: ${alturaColuna}px com o PÓ visível`);
  // a grade da paisagem não sente a troca (grid-area, não ordem no DOM)
  ok(cssS.includes('grid-template-areas: "cima po" "baixo turbo" "baixo entregar"'), 'grade da paisagem intacta (grid-area)');
  // a fiação é por id — a ordem no DOM não a afeta
  const srcJogoS = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  ok(srcJogoS.includes("segurar('btn-cima', 'cima')") && srcJogoS.includes("segurar('btn-baixo', 'baixo')"), '▲▼ continuam ligados por id (segurar)');
  // comportamento: ▲ sobe e ▼ desce, na nova posição
  teste.novaNoite(1); rodarFrames(3);
  const y0 = teste.estadoVoo().jogador.y;
  teste.segurarBotaoVoo('cima'); rodarFrames(20);
  const ySobe = teste.estadoVoo().jogador.y;
  ok(ySobe > y0 + 0.5, `▲ sobe na nova posição (y ${y0.toFixed(1)} -> ${ySobe.toFixed(1)})`);
  teste.soltarBotaoVoo('cima');
  teste.segurarBotaoVoo('baixo'); rodarFrames(20);
  const yDesce = teste.estadoVoo().jogador.y;
  ok(yDesce < ySobe - 0.5, `▼ desce na nova posição (y ${ySobe.toFixed(1)} -> ${yDesce.toFixed(1)})`);
  teste.soltarBotaoVoo('baixo');
  rodarFrames(30);
  // a mudança viaja nos standalones
  const stS = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffS = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  const ordemSt = (s) => { const i = s.indexOf('<div id="botoes-acao">'); const f = s.indexOf('</div>', i); const c = s.slice(i, f);
    return ['btn-po', 'btn-turbo', 'btn-cima', 'btn-baixo', 'btn-entregar'].map(id => c.indexOf(`id="${id}"`)); };
  const oSt = ordemSt(stS), oOff = ordemSt(stOffS);
  ok(oSt.every((v, k, a) => k === 0 || v > a[k - 1]), 'standalone.html com a coluna reordenada');
  ok(oOff.every((v, k, a) => k === 0 || v > a[k - 1]), 'standalone-offline.html com a coluna reordenada');
}

// ---------- 👆 ENTREGAR e PÓ no toque (Missão 02, Fase D, 2026-12-07) ----------
// Os dois botões de ação respondiam no 'click' — só quando o dedo
// LEVANTA. O :active já afundava o botão no toque, mas a ação só vinha
// na soltura (e se o dedo escorregasse para fora, o toque se perdia).
// Agora a ação dispara no 'pointerdown' e o 'click' da soltura é
// ignorado por 500ms — sem a guarda, o mesmo toque gastaria 2 doses de
// Pó. Pesquisa: skills.cat (feedback no pointer-down; o botão que só
// muda no click responde quando o dedo sai, e isso se lê como lag
// mesmo com 0ms) e astabyte.com (a resposta tem que chegar em 100ms,
// no pointer down, não no click).
{
  const srcJogoT = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  ok(srcJogoT.includes("acaoNoToque('btn-entregar', tentarEntregar)") && srcJogoT.includes("acaoNoToque('btn-po', usarPo)"),
    'ENTREGAR e PÓ usam acaoNoToque (pointerdown + click guardado)');
  ok(!srcJogoT.includes("$('btn-entregar').addEventListener('click', tentarEntregar)")
    && !srcJogoT.includes("$('btn-po').addEventListener('click', usarPo)"),
    'não há mais listener de click direto em ENTREGAR/PÓ');
  // --- ENTREGAR: o click sozinho (teclado) continua entregando ---
  teste.novaNoite(1); rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const alvoT = teste.forcarPedido('voar');
  ok(!!alvoT, 'pedido de Voar forçado para o teste do toque');
  const pertoJanelaT = casa => teste.moverJogador(casa.janelaPos.x, casa.janelaPos.y, casa.janelaPos.z + casa.frente * 3);
  teste.recarregar();
  pertoJanelaT(alvoT); rodarFrames(3);
  const entAntesT = teste.estadoEstatisticas().entregas;
  elementos['btn-entregar'].click();
  rodarFrames(2);
  ok(alvoT.entregue === true && teste.estadoEstatisticas().entregas === entAntesT + 1,
    'click sozinho no ENTREGAR continua entregando (teclado)');
  // --- ENTREGAR: só o pointerdown entrega, sem nenhum click ---
  const alvoT2 = teste.forcarPedido('voar');
  ok(!!alvoT2, '2º pedido de Voar forçado para o teste do toque');
  teste.recarregar();
  pertoJanelaT(alvoT2); rodarFrames(3);
  const entAntesT2 = teste.estadoEstatisticas().entregas;
  elementos['btn-entregar'].disparar('pointerdown');
  rodarFrames(2);
  ok(alvoT2.entregue === true && teste.estadoEstatisticas().entregas === entAntesT2 + 1,
    'pointerdown no ENTREGAR entrega sem o click');
  // --- ENTREGAR: o click da soltura não dispara de novo ---
  // (mochila vazia + casa com pedido por perto, com a dica provando
  // que há casa ao alcance: se o click passasse pela guarda,
  // tentarEntregar mostraria "não tem o sonho")
  const alvoT3 = teste.forcarPedido('voar');
  ok(!!alvoT3, '3º pedido de Voar forçado para o teste do toque');
  teste.esvaziarMochila();
  pertoJanelaT(alvoT3); rodarFrames(3);
  ok(elementos['dica-entregar'].textContent.includes('Falta o sonho de Voar'),
    `com a mochila vazia, a dica prova que há casa ao alcance ("${elementos['dica-entregar'].textContent}")`);
  const msgAntesT = diarioMsg.length;
  const entAntesT3 = teste.estadoEstatisticas().entregas;
  elementos['btn-entregar'].click();
  rodarFrames(2);
  ok(teste.estadoEstatisticas().entregas === entAntesT3
    && !diarioMsg.slice(msgAntesT).some(m => String(m.texto).includes('não tem o sonho')),
    'o click da soltura não entrega nem avisa de novo (guarda de 500ms)');
  // --- PÓ: o click sozinho continua gastando 1 dose (Nv.3 = 2 usos) ---
  const usosP1 = teste.definirPo(3);
  ok(usosP1 === 2, `PÓ Nv.3 com 2 usos para o teste do toque (usos=${usosP1})`);
  elementos['btn-po'].click();
  ok(teste.estadoPo().usos === 1, `click sozinho no PÓ gasta 1 dose (usos=${teste.estadoPo().usos})`);
  // --- PÓ: só o pointerdown gasta 1 dose e congela; o click da ---
  // --- soltura não gasta a 2ª; um 2º toque gasta outra dose -------
  // (o congelamento do click anterior precisa expirar antes: 120
  // frames andam ~3,8s no relógio falso, mais que os 3s do Pó — e o
  // teste afirma a pré-condição, para o check não passar de resto)
  teste.definirPo(3);
  rodarFrames(120);
  ok(teste.estadoPo().congelado === false, 'sem congelamento antes do toque (o anterior expirou)');
  elementos['btn-po'].disparar('pointerdown');
  const poDepoisToque = teste.estadoPo();
  ok(poDepoisToque.usos === 1, `pointerdown no PÓ gasta 1 dose (usos=${poDepoisToque.usos})`);
  ok(poDepoisToque.congelado, 'pointerdown no PÓ congela os Comedores');
  elementos['btn-po'].click();
  ok(teste.estadoPo().usos === 1, `o click da soltura não gasta outra dose (usos=${teste.estadoPo().usos})`);
  elementos['btn-po'].disparar('pointerdown');
  ok(teste.estadoPo().usos === 0, `um 2º toque no PÓ gasta outra dose (usos=${teste.estadoPo().usos})`);
  // a mudança viaja nos standalones
  const stT = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffT = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stT.includes('acaoNoToque') && stT.includes('pointerdown'), 'standalone.html com a ação no toque');
  ok(stOffT.includes('acaoNoToque') && stOffT.includes('pointerdown'), 'standalone-offline.html com a ação no toque');
}

// ---------- 📊 Medidor de FPS com qualidade automática (Missão 02, Fase F, 2026-12-07) ----------
// O jogo não media nada — nenhuma decisão de desempenho tinha dado
// real (o Redmi Note 8 Pro do Isaac é o aparelho de referência e
// ninguém sabia quantos FPS ele faz). Agora o loop mede o FPS numa
// janela de 1s e a qualidade cai em níveis quando fica baixo por 2
// janelas seguidas, e só volta a subir depois de 8 janelas boas
// seguidas (histerese — a resolução não pisca entre dois níveis).
// Pesquisa: vlam.voluma.ai (limiares separados p/ subir e descer +
// warmup + filtro de engasgo), supagamesai.com (janela de 0,5–1s;
// tiers de pixelRatio 1 / 1,35 / 1,75; sombras off no nível baixo),
// vgpu.sh (começar no Alto e só descer — a subida aqui existe, mas
// exige 8 janelas boas seguidas). O relógio falso avança 16ms por
// chamada de performance.now() e o loop chama 2x por quadro, então o
// FPS "real" do teste é ~31 — dentro da faixa de espera (26–50), por
// isso os limiares são provados com o alimentador sintético
// (alimentarDesempenho), não com o relógio falso; o loop de verdade
// só prova que alimenta o medidor.
{
  const cfgD = DESEMPENHO;
  // o chip nasce escondido no HTML e as duas linhas vivem nas
  // Configurações (o mostrador é opt-in — o HUD enxugado não ganha
  // nada por padrão); o CSS tem a regra do chip
  const htmlD = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  const cssD = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(htmlD.includes('<span id="hud-fps" style="display:none">'), 'chip de FPS no HUD, escondido por padrão');
  ok(htmlD.includes('id="cfg-qualidade-auto"') && htmlD.includes('id="cfg-mostrar-fps"'), 'Configurações com Qualidade automática e Mostrar FPS');
  ok(htmlD.includes('qualidade automática (o jogo baixa a resolução sozinho'), 'manual explica a qualidade automática');
  ok(cssD.includes('#hud-fps'), 'CSS com a regra do chip de FPS');
  // o stub nasce com devicePixelRatio=1 (tudo seria 1,0): a seção usa
  // dpr=2 para o teto de cada nível se ler no pixelRatio aplicado
  global.devicePixelRatio = 2;
  // a tabela: 4 níveis, limiares separados (histerese), janelas e
  // aquecimento — e o piso de queda é menor que o piso de subida
  ok(cfgD && cfgD.niveis.length === 4 && cfgD.janelaMs === 1000 && cfgD.pisoBaixo === 26 && cfgD.pisoAlto === 50
    && cfgD.janelasParaDescer === 2 && cfgD.janelasParaSubir === 8 && cfgD.aquecimentoMs === 3000,
    `DESEMPENHO: 4 níveis, janela 1s, piso baixo 26 / alto 50, 2 p/ descer, 8 p/ subir, aquecimento 3s`);
  ok(cfgD.niveis[0].tetoPixelRatio === 2 && cfgD.niveis[0].sombras === true
    && cfgD.niveis[1].tetoPixelRatio === 1.5 && cfgD.niveis[1].sombras === true
    && cfgD.niveis[2].tetoPixelRatio === 1.25 && cfgD.niveis[2].sombras === false
    && cfgD.niveis[3].tetoPixelRatio === 1 && cfgD.niveis[3].sombras === false,
    'níveis: N0 2,0 com sombras · N1 1,5 com sombras · N2 1,25 sem sombras · N3 1,0 sem sombras');
  // o save novo nasce com a automática ligada e o mostrador desligado;
  // um save antigo (sem as chaves) migra para os mesmos padrões
  const saveNovo = Save.padrao();
  ok(saveNovo.config.qualidadeAuto === true && saveNovo.config.mostrarFps === false,
    'save novo: qualidade automática LIGADA, mostrar FPS DESLIGADO');
  // um save antigo (sem as chaves de desempenho) migra para os mesmos
  // padrões — o bruto do localStorage é restaurado depois, para as
  // seções seguintes não lerem o save falso do teste de migração
  const brutoAntes = localStorage.getItem('entregadorSonhosSaveV2');
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify({ moedas: 7, noite: 2 }));
  const saveAntigo = Save.load();
  ok(saveAntigo.config.qualidadeAuto === true && saveAntigo.config.mostrarFps === false && saveAntigo.moedas === 7,
    'save antigo sem as chaves migra para automática ligada e FPS desligado, sem perder as moedas');
  if (brutoAntes !== null) localStorage.setItem('entregadorSonhosSaveV2', brutoAntes); else localStorage.removeItem('entregadorSonhosSaveV2');
  // --- a seção liga a automática (o boot do teste desliga) ---------
  // (o relógio falso degradaria sem motivo nas seções pesadas; a
  // seção começa desligando de novo para valer mesmo se uma seção
  // anterior restaurou os padrões com um "apagar save")
  teste.definirQualidadeAuto(false);
  ok(teste.estadoDesempenho().auto === false, 'a automática começa desligada nesta seção');
  teste.definirQualidadeAuto(true);
  ok(teste.estadoDesempenho().auto === true, 'a seção liga a automática para os cenários');
  // --- o loop de verdade alimenta o medidor (fiação, não limiar) ---
  const dAntes = teste.estadoDesempenho();
  rodarFrames(70);
  const dDepois = teste.estadoDesempenho();
  ok(dDepois.quadros > 0 || dDepois.fps > 0, `o loop alimenta o medidor (quadros=${dDepois.quadros}, fps=${dDepois.fps.toFixed(1)})`);
  ok(dDepois.fps > 0 && dDepois.fps < 200, `FPS medido pelo loop é um número são (${dDepois.fps.toFixed(1)})`);
  // o nível não pode ter caído sozinho no teste: o FPS do relógio
  // falso (~31) vive na faixa de espera — se um dia cair, o check
  // avisa que o teste (não o jogo) mudou de ritmo
  ok(dDepois.nivel === dAntes.nivel, `o nível não muda sozinho na corrida normal (antes=${dAntes.nivel}, depois=${dDepois.nivel})`);
  // --- a queda: 25 FPS por 2 janelas seguidas desce um nível -------
  // (o alimentador usa 40ms por quadro = 25 FPS; 25 quadros = 1s)
  teste.definirQualidade(0);
  teste.alimentarDesempenho(25, 40);
  const dQ1 = teste.estadoDesempenho();
  ok(dQ1.nivel === 0 && dQ1.janelasBaixas === 1, `1 janela a 25 FPS só arma o contador (nível=${dQ1.nivel}, baixas=${dQ1.janelasBaixas})`);
  teste.alimentarDesempenho(25, 40);
  const dQ2 = teste.estadoDesempenho();
  ok(dQ2.nivel === 1 && dQ2.ultimoNivel === 0 && dQ2.tetoPixelRatio === 1.5 && dQ2.pixelRatio === 1.5,
    `2ª janela a 25 FPS desce para N1 (nível=${dQ2.nivel}, teto=1,5, pixelRatio=${dQ2.pixelRatio})`);
  ok(dQ2.sombraLua === true && dQ2.sombrasEfetivas === true, 'N1 mantém as sombras ligadas');
  // --- a queda continua até o piso: N1 → N2 apaga as sombras ------
  teste.alimentarDesempenho(50, 40);
  const dQ3 = teste.estadoDesempenho();
  ok(dQ3.nivel === 2 && dQ3.tetoPixelRatio === 1.25 && dQ3.pixelRatio === 1.25,
    `mais 2 janelas a 25 FPS: N2 (nível=${dQ3.nivel}, teto=1,25)`);
  ok(dQ3.sombraLua === false && dQ3.sombrasEfetivas === false, 'N2 apaga as sombras em tempo real (castShadow=false)');
  teste.alimentarDesempenho(50, 40);
  const dQ4 = teste.estadoDesempenho();
  ok(dQ4.nivel === 3 && dQ4.tetoPixelRatio === 1 && dQ4.pixelRatio === 1, `mais 2 janelas a 25 FPS: N3, o piso (nível=${dQ4.nivel}, teto=1)`);
  teste.alimentarDesempenho(50, 40);
  ok(teste.estadoDesempenho().nivel === 3, 'no piso, mais janelas ruins não descem além de N3');
  // --- o meio não acumula: uma janela boa no meio zera a contagem --
  teste.definirQualidade(0);
  teste.alimentarDesempenho(25, 40); // 1 baixa
  teste.alimentarDesempenho(32, 32); // 1s a ~31 FPS = meio (entre 26 e 50)
  const dMeio = teste.estadoDesempenho();
  ok(dMeio.nivel === 0 && dMeio.janelasBaixas === 0, `janela no meio zera a contagem de queda (baixas=${dMeio.janelasBaixas})`);
  teste.alimentarDesempenho(25, 40);
  ok(teste.estadoDesempenho().nivel === 0, 'depois do meio, 1 janela ruim não desce (precisa de 2 seguidas)');
  // --- a recuperação: 62 FPS precisa de 8 janelas seguidas --------
  // (16ms por quadro ≈ 62 FPS; 63 quadros ≈ 1s)
  teste.definirQualidade(2);
  teste.alimentarDesempenho(63 * 7, 16);
  const dR7 = teste.estadoDesempenho();
  ok(dR7.nivel === 2 && dR7.janelasAltas === 7, `7 janelas a 62 FPS ainda não sobem (nível=${dR7.nivel}, altas=${dR7.janelasAltas})`);
  teste.alimentarDesempenho(63, 16);
  const dR8 = teste.estadoDesempenho();
  ok(dR8.nivel === 1 && dR8.ultimoNivel === 2 && dR8.sombraLua === true,
    `8ª janela a 62 FPS sobe para N1 (nível=${dR8.nivel}) e as sombras voltam`);
  // --- a automática desligada não decide (o medidor continua) -----
  teste.definirQualidade(0);
  elementos['btn-config'].click();
  ok(elementos['cfg-qualidade-auto'].textContent === 'LIGADA', 'config abre com a qualidade automática LIGADA');
  elementos['cfg-qualidade-auto'].click();
  ok(elementos['cfg-qualidade-auto'].textContent === 'DESLIGADA' && teste.estadoDesempenho().auto === false,
    'clicar desliga a automática (botão + save)');
  teste.alimentarDesempenho(100, 40);
  const dOff = teste.estadoDesempenho();
  ok(dOff.nivel === 0 && dOff.fps > 0 && dOff.fps < 26, `com a automática desligada, 4s a 25 FPS não mudam o nível (nível=${dOff.nivel}, fps=${dOff.fps.toFixed(1)})`);
  // desligar no meio de um nível baixo restaura a qualidade total
  teste.definirQualidade(3);
  ok(teste.estadoDesempenho().nivel === 3, 'nível forçado a N3 para o teste de restauração');
  elementos['cfg-qualidade-auto'].click(); // liga de novo
  elementos['cfg-qualidade-auto'].click(); // desliga de novo (restaura)
  const dRest = teste.estadoDesempenho();
  ok(dRest.nivel === 0 && dRest.pixelRatio === 2 && dRest.sombraLua === true,
    `desligar a automática restaura N0 (nível=${dRest.nivel}, pixelRatio=${dRest.pixelRatio}, sombras de volta)`);
  elementos['cfg-qualidade-auto'].click(); // liga de novo para o resto do teste
  ok(teste.estadoDesempenho().auto === true, 'automática ligada de novo no fim');
  // --- mostrar FPS: o chip aparece com o número e o nível ---------
  ok(elementos['cfg-mostrar-fps'].textContent === 'DESLIGADO', 'config abre com Mostrar FPS DESLIGADO');
  elementos['cfg-mostrar-fps'].click();
  ok(elementos['cfg-mostrar-fps'].textContent === 'LIGADO' && teste.estadoDesempenho().mostrarFps === true,
    'clicar liga o Mostrar FPS (botão + save)');
  teste.definirQualidade(1);
  teste.alimentarDesempenho(63, 16); // 1 janela a ~62 FPS com N1
  const dChip = teste.estadoDesempenho();
  ok(dChip.chip && dChip.chip.visivel === true && /^6[0-3] FPS · Q1$/.test(dChip.chip.texto),
    `chip mostra o FPS e o nível ("${dChip.chip ? dChip.chip.texto : 'sem chip'}")`);
  elementos['cfg-mostrar-fps'].click();
  ok(teste.estadoDesempenho().chip.visivel === false && teste.estadoDesempenho().mostrarFps === false,
    'desligar esconde o chip de novo');
  // --- o chip volta sozinho depois de recarregar (o defeito ao vivo) --
  // (o mostrarFps vem LIGADO do save, mas o chip nasce escondido no
  // HTML — antes só o clique no botão mudava o display, então depois
  // do reload o chip nunca reaparecia na noite seguinte. A reprodução:
  // liga o mostrador, apaga o display à mão como o HTML recarregado
  // faria, alimenta 1 janela — o medidor tem que mostrar o chip)
  elementos['cfg-mostrar-fps'].click(); // liga de novo
  ok(teste.estadoDesempenho().chip.visivel === true, 'mostrar FPS ligado de novo mostra o chip');
  elementos['hud-fps'].style.display = 'none'; // o HTML recarregado nasce escondido
  teste.alimentarDesempenho(63, 16); // 1 janela a ~62 FPS
  const dChipReload = teste.estadoDesempenho();
  ok(dChipReload.chip && dChipReload.chip.visivel === true && /^6[0-3] FPS/.test(dChipReload.chip.texto),
    `depois do "reload", 1 janela mostra o chip de novo ("${dChipReload.chip ? dChipReload.chip.texto : 'sem chip'}")`);
  elementos['cfg-mostrar-fps'].click(); // desliga de novo (restaura)
  ok(teste.estadoDesempenho().chip.visivel === false && teste.estadoDesempenho().mostrarFps === false,
    'desligar esconde o chip de novo (2ª vez)');
  elementos['btn-config-voltar'].click();
  // --- o pior FPS da sessão é registrado (o número do Isaac) ------
  teste.definirQualidade(0);
  teste.alimentarDesempenho(63, 16); // ~62 FPS
  teste.alimentarDesempenho(25, 40); // 25 FPS (pior)
  const dPior = teste.estadoDesempenho();
  ok(dPior.pior > 20 && dPior.pior < 26, `pior FPS da sessão registrado (${dPior.pior.toFixed(1)})`);
  // --- o botão de sombras tem 3 estados (primeiro teste real no
  // navegador, 2026-12-07): LIGADAS / PAUSADAS / DESLIGADAS --------
  // (a preferência do jogador não muda com o nível — só o texto; o
  // clique continua alternando a preferência e o rótulo muda na hora,
  // então o botão nunca parece morto, mesmo com a automática em N2/N3)
  elementos['btn-config'].click(); // abre as Configurações (atualiza roda)
  ok(elementos['cfg-sombras'].textContent === 'LIGADAS', 'botão de sombras mostra LIGADAS em N0 (efetivo = preferência)');
  teste.definirQualidade(2);
  ok(elementos['cfg-sombras'].textContent === 'PAUSADAS', 'em N2 o botão mostra PAUSADAS na hora (preferência ON, efetivo off)');
  elementos['cfg-sombras'].click(); // preferência OFF (o efetivo continua off)
  ok(elementos['cfg-sombras'].textContent === 'DESLIGADAS', 'clicar em N2 desliga a preferência e o rótulo muda (o botão responde)');
  elementos['cfg-sombras'].click(); // preferência ON de novo
  ok(elementos['cfg-sombras'].textContent === 'PAUSADAS', 'clicar de novo volta a PAUSADAS (preferência ON, efetivo off)');
  teste.definirQualidade(0);
  ok(elementos['cfg-sombras'].textContent === 'LIGADAS', 'de volta a N0, o botão mostra LIGADAS (preferência ON)');
  elementos['cfg-sombras'].click(); // preferência OFF
  ok(elementos['cfg-sombras'].textContent === 'DESLIGADAS', 'com a preferência OFF, em N0 o botão mostra DESLIGADAS');
  elementos['cfg-sombras'].click(); // preferência ON (restaura)
  ok(elementos['cfg-sombras'].textContent === 'LIGADAS', 'preferência restaurada para LIGADAS');
  elementos['btn-config-voltar'].click();
  // restaura a qualidade total no fim da seção (o nível é da sessão)
  // e desliga a automática de novo (o boot do teste desliga — o
  // relógio falso não é um aparelho de verdade)
  teste.definirQualidade(0);
  teste.definirQualidadeAuto(false);
  ok(teste.estadoDesempenho().nivel === 0 && teste.estadoDesempenho().auto === false, 'seção termina com a qualidade total restaurada e a automática desligada');
  // a mudança viaja nos standalones
  const stD = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffD = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stD.includes('DESEMPENHO') && stD.includes('registrarQuadro') && stD.includes('hud-fps') && stD.includes('rotuloSombras'), 'standalone.html com o medidor de FPS');
  ok(stOffD.includes('DESEMPENHO') && stOffD.includes('registrarQuadro') && stOffD.includes('hud-fps') && stOffD.includes('rotuloSombras'), 'standalone-offline.html com o medidor de FPS');
}

// ---------- 🔔 Confirmar antes de sair da noite: o MENU não pode custar a noite num toque ----------
// (E/P4, Fase F: MENU e REINICIAR na pausa abandonavam a noite num só
// toque — o progresso da noite, o bônus de +20 ⭐ por completar (e a
// corrida, na Infinita) se perdiam, e o botão fica logo abaixo do
// CONTINUAR. Agora o 1º toque só ARMA o botão — ele vira o botão de
// perigo (vermelho, o único do jogo), repete o verbo e o subtítulo diz
// o custo; o 2º executa. As ⭐ ganhas ficam, porque cada ganho já foi
// salvo na hora — o que se perde é a noite, não o bolso.)
if (teste) {
  // contrato no HTML/CSS: o subtítulo tem id (o aviso escreve nele), os
  // botões nascem com o texto de sempre e o armado tem estilo próprio
  const htmlPausa = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlPausa.includes('<p class="sub" id="pausa-sub">A noite está te esperando — o tempo está congelado.</p>'),
    'pausa com subtítulo padrão e id (o aviso escreve nele)');
  ok(htmlPausa.includes('<button id="btn-pausa-menu" class="btn-grande secundario">🏠 MENU</button>'),
    'MENU nasce com o texto de sempre no HTML');
  ok(htmlPausa.includes('<button id="btn-reiniciar-noite" class="btn-grande secundario">REINICIAR A NOITE</button>'),
    'REINICIAR nasce com o texto de sempre no HTML');
  const cssPausa = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssPausa.includes('--perigo:') && cssPausa.includes('.btn-grande.armado'),
    'CSS com o botão de perigo (.armado) e o token --perigo');
  // a pausa nasce desarmada (os textos iniciais vivem no HTML — o stub
  // começa vazio — então aqui só valem o estado e as classes)
  teste.novaNoite(1);
  rodarFrames(3);
  elementos['btn-pausa'].onclick();
  const p0 = teste.estadoPausa();
  ok(!!p0 && p0.confirmar === null && p0.pausado === true && p0.menuArmado === false && p0.reiniciarArmado === false,
    `pausa nasce desarmada (confirmar=${p0 && p0.confirmar}, pausado=${p0 && p0.pausado})`);
  // 1º toque no MENU só arma: a noite continua, o botão vira perigo e o subtítulo diz o custo
  elementos['btn-pausa-menu'].onclick();
  const p1 = teste.estadoPausa();
  ok(!!p1 && p1.confirmar === 'menu' && p1.menuTexto === '⚠️ SAIR MESMO?' && p1.menuArmado === true && p1.pausado === true,
    `1º toque arma o MENU ("${p1 && p1.menuTexto}", armado=${p1 && p1.menuArmado})`);
  ok(!!p1 && p1.subTexto.includes('abandona a noite') && p1.subTexto.includes('⭐ ganhas ficam') && p1.subTexto.includes('+20 ⭐'),
    `o subtítulo diz o custo ("${p1 && p1.subTexto}")`);
  ok(elementos['tela-inicial'].style.display === 'none', 'com o MENU armado o jogo continua na noite (menu escondido)');
  // armar o REINICIAR desarma o MENU: só um botão pede confirmação por vez
  elementos['btn-reiniciar-noite'].onclick();
  const p1b = teste.estadoPausa();
  ok(!!p1b && p1b.confirmar === 'reiniciar' && p1b.reiniciarTexto === 'REINICIAR MESMO?' && p1b.reiniciarArmado === true && p1b.menuTexto === '🏠 MENU' && p1b.menuArmado === false,
    `armar o REINICIAR desarma o MENU (reiniciar="${p1b && p1b.reiniciarTexto}", menu="${p1b && p1b.menuTexto}")`);
  // CONTINUAR desarma tudo: os botões voltam ao normal e o subtítulo também
  elementos['btn-pausa-continuar'].onclick();
  const p2 = teste.estadoPausa();
  ok(!!p2 && p2.confirmar === null && p2.menuTexto === '🏠 MENU' && p2.menuArmado === false && p2.reiniciarTexto === 'REINICIAR A NOITE' && p2.reiniciarArmado === false && p2.pausado === false,
    `CONTINUAR desarma (menu="${p2 && p2.menuTexto}", pausado=${p2 && p2.pausado})`);
  ok(!!p2 && p2.subTexto === 'A noite está te esperando — o tempo está congelado.',
    `CONTINUAR restaura o subtítulo ("${p2 && p2.subTexto}")`);
  // 2º toque no MENU sai de verdade: o menu abre e o botão volta ao normal
  elementos['btn-pausa'].onclick();
  ok(teste.estadoPausa().confirmar === null, 'reabrir a pausa nasce desarmada');
  elementos['btn-pausa-menu'].onclick();
  elementos['btn-pausa-menu'].onclick();
  ok(elementos['tela-inicial'].style.display === 'flex', '2º toque no MENU abre o menu');
  const p3 = teste.estadoPausa();
  ok(!!p3 && p3.confirmar === null && p3.menuTexto === '🏠 MENU' && p3.menuArmado === false && p3.subTexto === 'A noite está te esperando — o tempo está congelado.',
    `depois de sair, o botão volta ao normal (menu="${p3 && p3.menuTexto}")`);
  // REINICIAR: 1 entrega feita, 1º toque arma, 2º recomeça a noite do
  // zero — os 3 pedidos voltam e as ⭐ da entrega ficam no bolso
  // (os pedidos pendentes se leem no minimapa: o estadoNoite lista os
  // pedidos das casas entregues ou não, e não cai depois da entrega)
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const pedAntes = teste.estadoMinimapa().pedidos;
  ok(pedAntes === 3, `Noite 1 começa com 3 pedidos (pedidos=${pedAntes})`);
  const moedasAntes = teste.moedas();
  teste.entregarPrimeira();
  rodarFrames(2);
  ok(teste.estadoMinimapa().pedidos === 2, `1 entrega: 2 pedidos restantes (pedidos=${teste.estadoMinimapa().pedidos})`);
  ok(teste.moedas() > moedasAntes, `a entrega pagou na hora (moedas ${moedasAntes} -> ${teste.moedas()})`);
  const moedasEntrega = teste.moedas();
  elementos['btn-pausa'].onclick();
  elementos['btn-reiniciar-noite'].onclick();
  const p4 = teste.estadoPausa();
  ok(!!p4 && p4.confirmar === 'reiniciar' && p4.reiniciarTexto === 'REINICIAR MESMO?' && p4.reiniciarArmado === true,
    `1º toque arma o REINICIAR ("${p4 && p4.reiniciarTexto}")`);
  ok(!!p4 && p4.subTexto.includes('recomeça a noite do zero') && p4.subTexto.includes('⭐ ficam'),
    `o subtítulo do reinício diz o custo ("${p4 && p4.subTexto}")`);
  ok(elementos['tela-inicial'].style.display === 'none', 'com o REINICIAR armado a noite continua (menu escondido)');
  elementos['btn-reiniciar-noite'].onclick();
  ok(elementos['tela-pausa'].style.display === 'none', '2º toque no REINICIAR retoma a noite (pausa some)');
  rodarFrames(3); // o minimapa redesenha na noite nova
  ok(teste.estadoMinimapa().pedidos === 3, `a noite recomeçou do zero (pedidos=${teste.estadoMinimapa().pedidos})`);
  ok(teste.moedas() === moedasEntrega, `as ⭐ da entrega ficaram no bolso (moedas=${teste.moedas()})`);
  const p5 = teste.estadoPausa();
  ok(!!p5 && p5.confirmar === null && p5.reiniciarTexto === 'REINICIAR A NOITE' && p5.reiniciarArmado === false,
    `depois de reiniciar, o botão volta ao normal (reiniciar="${p5 && p5.reiniciarTexto}")`);
  // Infinita: o aviso fala da corrida, não da noite — e o 2º toque encerra a corrida
  teste.iniciarInfinito();
  rodarFrames(3);
  elementos['btn-pausa'].onclick();
  elementos['btn-pausa-menu'].onclick();
  const p6 = teste.estadoPausa();
  ok(!!p6 && p6.confirmar === 'menu' && p6.subTexto.includes('termina a corrida') && p6.subTexto.includes('pontos se perdem') && p6.subTexto.includes('⭐ ganhas ficam'),
    `na Infinita o aviso fala da corrida ("${p6 && p6.subTexto}")`);
  elementos['btn-pausa-menu'].onclick();
  ok(elementos['tela-inicial'].style.display === 'flex' && teste.estadoInfinito().jogando === false,
    `2º toque na Infinita encerra a corrida (jogando=${teste.estadoInfinito().jogando})`);
  // a mudança viaja nos standalones
  const stP = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffP = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stP.includes('SAIR MESMO') && stP.includes('pausaConfirmar') && stP.includes('pausa-sub'), 'standalone.html com a confirmação de saída');
  ok(stOffP.includes('SAIR MESMO') && stOffP.includes('pausaConfirmar') && stOffP.includes('pausa-sub'), 'standalone-offline.html com a confirmação de saída');
  // 🪟 a correção do tutorial viaja nos standalones: o raio do passo 3
  // é o da entrega (7u) e o ENTREGAR avisa quando está perto demais
  ok(stP.includes('Chegue mais perto da janela') && stP.includes('c.janelaPos.x, c.janelaPos.y, c.janelaPos.z, 7'), 'standalone.html com a correção do tutorial (raio 7u + aviso)');
  ok(stOffP.includes('Chegue mais perto da janela') && stOffP.includes('c.janelaPos.x, c.janelaPos.y, c.janelaPos.z, 7'), 'standalone-offline.html com a correção do tutorial (raio 7u + aviso)');
  // ⌨️ Tecla P pausa e retoma (B/P3, Fase F, 2026-12-08 — sonda ao vivo
  // do 4º teste real: um toque na tecla P não pausou, o cronômetro
  // seguiu de 0:39 para 0:32, e o botão de pausa sempre pausou. A causa estava
  // no código: o keydown tratava Espaço, X, C e Esc, mas não KeyP — e o
  // botão promete "(P)" no título. Agora P é o mesmo par pausar()/
  // retomar() do botão, sem tocar em mais nada.)
  const htmlP = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlP.includes('<button id="btn-pausa" title="Pausar (P)">II</button>'),
    'o botão de pausa promete a tecla P no título (o atalho tem que existir)');
  const teclaP = (rep = false) => (docOuvintes.keydown || []).forEach(fn => fn({ code: 'KeyP', repeat: rep, preventDefault() {} }));
  const teclaC = () => (docOuvintes.keydown || []).forEach(fn => fn({ code: 'KeyC', preventDefault() {} }));
  // P pausa no meio da noite: a tela de pausa abre e o relógio congela
  teste.novaNoite(1);
  rodarFrames(3);
  const tempoAntesP = teste.estadoFoto().tempo;
  teclaP();
  rodarFrames(2);
  const pp0 = teste.estadoPausa();
  ok(!!pp0 && pp0.pausado === true && elementos['tela-pausa'].style.display === 'flex',
    `P pausa a noite (pausado=${pp0 && pp0.pausado}, tela=${elementos['tela-pausa'].style.display})`);
  rodarFrames(30);
  ok(Math.abs(teste.estadoFoto().tempo - tempoAntesP) < 0.001,
    `o relógio congela na pausa por P (tempo ${tempoAntesP} -> ${teste.estadoFoto().tempo})`);
  // P de novo retoma: a pausa some e o relógio volta a andar
  teclaP();
  rodarFrames(2);
  const pp1 = teste.estadoPausa();
  ok(!!pp1 && pp1.pausado === false && elementos['tela-pausa'].style.display === 'none',
    `P de novo retoma (pausado=${pp1 && pp1.pausado}, tela=${elementos['tela-pausa'].style.display})`);
  rodarFrames(30);
  ok(teste.estadoFoto().tempo < tempoAntesP, `o relógio volta a andar após retomar por P (tempo=${teste.estadoFoto().tempo})`);
  // segurar a tecla não alterna sem parar: o repeat do keydown é ignorado
  teclaP();
  rodarFrames(2);
  ok(teste.estadoPausa().pausado === true, 'P pausa de novo para o teste do repeat');
  teclaP(true);
  rodarFrames(2);
  ok(teste.estadoPausa().pausado === true && elementos['tela-pausa'].style.display === 'flex',
    'P segurada (repeat) não retoma sozinha');
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.estadoPausa().pausado === false, 'CONTINUAR retoma após o teste do repeat');
  // P no menu não faz nada: a pausa não abre fora da noite
  teste.voltarMenu();
  rodarFrames(2);
  teclaP();
  rodarFrames(2);
  ok(teste.estadoPausa().pausado === false && elementos['tela-pausa'].style.display === 'none',
    'P no menu não abre a pausa');
  // P no modo foto não faz nada: lá só C, Esc e o toque saem
  teste.novaNoite(1);
  rodarFrames(3);
  teclaC();
  rodarFrames(2);
  ok(teste.estadoFoto().ativo === true, 'modo foto ligado para o teste do P');
  teclaP();
  rodarFrames(2);
  ok(teste.estadoFoto().ativo === true && teste.estadoFoto().pausado === true,
    'P no modo foto não desliga a foto nem retoma o jogo');
  teclaC();
  rodarFrames(2);
  ok(teste.estadoFoto().ativo === false && teste.estadoFoto().pausado === false, 'C sai do modo foto após o teste do P');
  // a mudança viaja nos standalones
  ok(stP.includes("e.code === 'KeyP'") && stP.includes('!e.repeat') && stP.includes('!modoFoto'),
    'standalone.html com a tecla P (com as guardas repeat e modo foto)');
  ok(stOffP.includes("e.code === 'KeyP'") && stOffP.includes('!e.repeat') && stOffP.includes('!modoFoto'),
    'standalone-offline.html com a tecla P (com as guardas repeat e modo foto)');
  // 🎥 Câmera respeita a Agência (Missão 02, Fase F, 2026-12-08 — teste
  // real no navegador, desktop 1920×1000): no nascimento e sempre que o
  // entregador ficava perto da Agência, o letreiro "AGÊNCIA DOS SONHOS"
  // (13u de largura, centro (-52, 10.6, -13.6)) preenchia a tela cortado
  // nas bordas ("NCIA DOS SONHOS") — a câmera de perseguição sentava a
  // ~9u do letreiro, na altura do telhado (11,6u), colada no prédio.
  // Agora, perto da Agência, a câmera sobe e recua (fator 1 colado, 0 a
  // 18u) e o letreiro vira uma placa legível no canto da tela.
  // 2026-12-08 (letreiro cortado, re-teste do 4º teste real): o ciclo da
  // câmera mediu a DIAGONAL (46° < 50°) e passou — mas o letreiro é um
  // sprite (sempre encara a câmera) e o que corta é a HORIZONTAL: a
  // ponta oeste ficava a 46,2° do olhar no nascimento diagonal (meio-H
  // 46,8° em 1920×1000, 44,6° em 1280×720) — na borda numa, cortada na
  // outra. Agora o nascimento é o camAlvo do loop (atrás do jogador, no
  // eixo do rumo) com recuo 10 e o olhar no meio jogador↔Agência — a
  // ponta fica a 32,9° no 1º quadro e 37,7° assentado, com folga nas
  // duas resoluções. Por isso esta seção mede a horizontal separada da
  // vertical, no 1º quadro e assentado.
  ok(!!CAMERA && CAMERA.agenciaRaio === 18 && CAMERA.agenciaAltura === 6 && CAMERA.agenciaRecuo === 10,
    `CAMERA.agencia: raio=${CAMERA && CAMERA.agenciaRaio}, altura=${CAMERA && CAMERA.agenciaAltura}, recuo=${CAMERA && CAMERA.agenciaRecuo} (esperado 18/6/10)`);
  // o letreiro medido em ângulo: centro + raio angular (metade da largura
  // a 6,5u do centro) tem que caber no quadro — antes da correção o centro
  // já estava a ~32° do olhar e o raio a ~36°, somando ~68° (cortado)
  const anguloLetreiro = () => {
    const v = teste.estadoVoo();
    if (!v || !v.jogador || v.camX === null) return null;
    const cam = new THREE.Vector3(v.camX, v.camY, v.camZ);
    const olhar = new THREE.Vector3(v.olhar.x - cam.x, v.olhar.y - cam.y, v.olhar.z - cam.z).normalize();
    const centro = new THREE.Vector3(-52, 10.6, -13.6);
    const d = centro.clone().sub(cam);
    const dist = d.length();
    const centroGraus = THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(d.normalize().dot(olhar), -1, 1)));
    const raioGraus = THREE.MathUtils.radToDeg(Math.atan(6.5 / dist));
    return { centro: centroGraus, raio: raioGraus, soma: centroGraus + raioGraus, dist };
  };
  // o fator esperado, calculado da posição REAL do jogador (a colisão
  // pode empurrar um teleporte para fora do alvo — o esperado acompanha)
  const proxAgEsperado = () => {
    const v = teste.estadoVoo(); const ag = teste.posAgencia();
    if (!v || !v.jogador || !ag) return null;
    const d = Math.hypot(v.jogador.x - ag.x, v.jogador.z - ag.z);
    return Math.max(0, Math.min(1, 1 - d / CAMERA.agenciaRaio));
  };
  const camYEsperado = () => {
    const v = teste.estadoVoo();
    if (!v || !v.jogador) return null;
    return v.jogador.y + 5.5 + CAMERA.agenciaAltura * v.proxAg;
  };
  // o letreiro medido na HORIZONTAL, separado da vertical: como é um
  // sprite, as pontas ficam em centro ± 6,5u ao longo do "direita da
  // tela" (perpendicular ao olhar e à vertical) — o azimute de cada
  // ponta é o que decide se cabe no quadro largo, e a elevação do topo
  // é o que decide se cabe na altura. Meio-H: 46,8° em 1920×1000 e
  // 44,6° em 1280×720 (FOV 58°); o teto de 40° deixa folga nas duas.
  const anguloLetreiroHorizontal = () => {
    const v = teste.estadoVoo();
    if (!v || !v.jogador || v.camX === null) return null;
    const cam = new THREE.Vector3(v.camX, v.camY, v.camZ);
    const olhar = new THREE.Vector3(v.olhar.x - cam.x, v.olhar.y - cam.y, v.olhar.z - cam.z).normalize();
    const direita = new THREE.Vector3().crossVectors(olhar, new THREE.Vector3(0, 1, 0)).normalize();
    const centro = new THREE.Vector3(-52, 10.6, -13.6);
    const azimute = p => {
      const d = p.clone().sub(cam); d.y = 0; d.normalize();
      const o = olhar.clone(); o.y = 0; o.normalize();
      const s = new THREE.Vector3().crossVectors(o, d).y;
      return THREE.MathUtils.radToDeg(Math.atan2(s, THREE.MathUtils.clamp(o.dot(d), -1, 1)));
    };
    const pontas = [-1, 1].map(s => azimute(centro.clone().addScaledVector(direita, s * 6.5)));
    const elev = p => {
      const d = p.clone().sub(cam);
      return THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(d.normalize().y, -1, 1)))
        - THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(olhar.y, -1, 1)));
    };
    return {
      centro: azimute(centro),
      oeste: Math.max(Math.abs(pontas[0]), Math.abs(pontas[1])), pontas,
      topo: elev(new THREE.Vector3(-52, 10.6 + 1.6, -13.6)), centroElev: elev(centro),
    };
  };
  // nascimento: o jogador nasce a 5,66u da Agência (fator 0,686) e a
  // câmera já nasce levantada — depois de assentar, ela fica acima do
  // topo do letreiro (12,2u) e o letreiro cabe no quadro
  teste.novaNoite(1);
  // 1º quadro (antes de qualquer frame do loop): a câmera já nasce no
  // camAlvo do loop e o olhar no meio jogador↔Agência — sem deslize
  const v0 = teste.estadoVoo();
  const prox0 = proxAgEsperado();
  const tras0x = -Math.sin(v0.rumo), tras0z = -Math.cos(v0.rumo);
  const camAlvo0 = {
    x: v0.jogador.x + tras0x * (11.5 + CAMERA.agenciaRecuo * prox0),
    y: v0.jogador.y + 5.5 + CAMERA.agenciaAltura * prox0,
    z: v0.jogador.z + tras0z * (11.5 + CAMERA.agenciaRecuo * prox0),
  };
  ok(!!v0 && Math.abs(v0.camX - camAlvo0.x) < 0.5 && Math.abs(v0.camY - camAlvo0.y) < 0.5 && Math.abs(v0.camZ - camAlvo0.z) < 0.5,
    `no 1º quadro a câmera já nasce no alvo do loop (cam=(${v0 && v0.camX && v0.camX.toFixed(1)}, ${v0 && v0.camY && v0.camY.toFixed(1)}, ${v0 && v0.camZ && v0.camZ.toFixed(1)}) ≈ alvo (${camAlvo0.x.toFixed(1)}, ${camAlvo0.y.toFixed(1)}, ${camAlvo0.z.toFixed(1)}))`);
  const ag0 = teste.posAgencia();
  const olhar0 = {
    x: (v0.jogador.x + Math.sin(v0.rumo) * 5 + ag0.x) / 2,
    y: v0.jogador.y + 1,
    z: (v0.jogador.z + Math.cos(v0.rumo) * 5 + ag0.z) / 2,
  };
  ok(!!v0 && Math.abs(v0.olhar.x - olhar0.x) < 0.6 && Math.abs(v0.olhar.y - olhar0.y) < 0.6 && Math.abs(v0.olhar.z - olhar0.z) < 0.6,
    `no 1º quadro o olhar nasce no meio jogador↔Agência (olhar=(${v0 && v0.olhar.x.toFixed(1)}, ${v0 && v0.olhar.y.toFixed(1)}, ${v0 && v0.olhar.z.toFixed(1)}) ≈ meio (${olhar0.x.toFixed(1)}, ${olhar0.y.toFixed(1)}, ${olhar0.z.toFixed(1)}))`);
  const h0 = anguloLetreiroHorizontal();
  ok(!!h0 && h0.oeste < 40, `no 1º quadro a ponta do letreiro cabe na horizontal (pior ponta=${h0 && h0.oeste.toFixed(1)}° < 40°; centro ${h0 && h0.centro.toFixed(1)}°; era 46,2° no nascimento diagonal)`);
  ok(!!h0 && Math.abs(h0.topo) < 29 && Math.abs(h0.centroElev) < 29, `no 1º quadro o letreiro cabe na vertical (topo ${h0 && h0.topo.toFixed(1)}°, centro ${h0 && h0.centroElev.toFixed(1)}° < 29°)`);
  rodarFrames(120);
  const vNasc = teste.estadoVoo();
  ok(!!vNasc && Math.abs(vNasc.proxAg - proxAgEsperado()) < 0.05, `no nascimento proxAg segue a distância (proxAg=${vNasc && vNasc.proxAg && vNasc.proxAg.toFixed(3)}, esperado ${proxAgEsperado() && proxAgEsperado().toFixed(3)})`);
  ok(!!vNasc && vNasc.camY > 14 && Math.abs(vNasc.camY - camYEsperado()) < 0.9, `câmera levantada no nascimento (camY=${vNasc && vNasc.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)})`);
  const aNasc = anguloLetreiro();
  ok(!!aNasc && aNasc.soma < 50, `letreiro cabe no quadro no nascimento (centro=${aNasc && aNasc.centro.toFixed(1)}° + raio=${aNasc && aNasc.raio.toFixed(1)}° = ${aNasc && aNasc.soma.toFixed(1)}° < 50°)`);
  ok(!!aNasc && aNasc.centro < 40, `centro do letreiro dentro do quadro (centro=${aNasc && aNasc.centro.toFixed(1)}° < 40°)`);
  const hNasc = anguloLetreiroHorizontal();
  ok(!!hNasc && hNasc.oeste < 40, `letreiro cabe na horizontal assentado (pior ponta=${hNasc && hNasc.oeste.toFixed(1)}° < 40°; com recuo 6 seria 43,7°)`);
  ok(!!hNasc && Math.abs(hNasc.topo) < 29, `letreiro cabe na vertical assentado (topo ${hNasc && hNasc.topo.toFixed(1)}° < 29°)`);
  // longe da Agência o voo não muda: fator 0 e a câmera na altura de sempre
  teste.moverJogador(40, 6, 40);
  rodarFrames(120);
  const vLonge = teste.estadoVoo();
  ok(!!vLonge && vLonge.proxAg === 0 && proxAgEsperado() === 0, `longe da Agência proxAg=0 (proxAg=${vLonge && vLonge.proxAg})`);
  ok(!!vLonge && Math.abs(vLonge.camY - camYEsperado()) < 0.9, `longe da Agência a câmera fica na altura de sempre (camY=${vLonge && vLonge.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)})`);
  // no meio do caminho o fator é proporcional à distância
  teste.moverJogador(-40, 6, -13);
  rodarFrames(120);
  const vMeio = teste.estadoVoo();
  ok(!!vMeio && Math.abs(vMeio.proxAg - proxAgEsperado()) < 0.05, `a 12u da Agência o fator segue a distância (proxAg=${vMeio && vMeio.proxAg && vMeio.proxAg.toFixed(3)}, esperado ${proxAgEsperado() && proxAgEsperado().toFixed(3)})`);
  ok(!!vMeio && Math.abs(vMeio.camY - camYEsperado()) < 0.9, `a 12u a câmera sobe junto (camY=${vMeio && vMeio.camY.toFixed(2)}, esperado ~${camYEsperado() && camYEsperado().toFixed(1)})`);
  // sem pulo: teleportar de longe para a porta da Agência move a câmera
  // em passos pequenos — o fator é contínuo e o lerp já suaviza o alvo
  teste.moverJogador(40, 6, 40);
  rodarFrames(120);
  let camYAntes = teste.estadoVoo().camY, maiorPasso = 0;
  teste.moverJogador(-48, 6, -9);
  for (let i = 0; i < 30; i++) {
    rodarFrames(1);
    const y = teste.estadoVoo().camY;
    maiorPasso = Math.max(maiorPasso, Math.abs(y - camYAntes));
    camYAntes = y;
  }
  ok(maiorPasso < 1.0, `a câmera chega sem pulo (maior passo por quadro=${maiorPasso.toFixed(2)}u < 1,0u)`);
  const vPerto = teste.estadoVoo();
  ok(!!vPerto && vPerto.camY > 14, `colado na Agência a câmera fica acima do telhado (camY=${vPerto && vPerto.camY.toFixed(2)} > 14)`);
  // a mudança viaja nos standalones
  const stA = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffA = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stA.includes('agenciaRaio') && stA.includes('proxAg'), 'standalone.html com a câmera respeitando a Agência');
  ok(stOffA.includes('agenciaRaio') && stOffA.includes('proxAg'), 'standalone-offline.html com a câmera respeitando a Agência');
  ok(stA.includes('agenciaRecuo: 10'), 'standalone.html com o recuo 10 do nascimento');
  ok(stOffA.includes('agenciaRecuo: 10'), 'standalone-offline.html com o recuo 10 do nascimento');
}

// ---------- Barra do turbo fora do minimapa (Missão 02, Fase F, 2026-12-08) ----------
// Achado do terceiro teste real no navegador (GitHub Pages, desktop
// 1920×1000, 2026-12-08): a barra amarela de energia do turbo é uma
// faixa de largura total logo abaixo do cronômetro e passa por trás do
// minimapa — a extremidade direita (com o ⚡) fica escondida atrás do
// círculo no canto superior direito. A causa é a pilha do HUD: o
// minimapa é absoluto (top fixo) e a barra é o último item do fluxo —
// quando um chip do contexto aparece, a pilha desce e a barra desliza
// para dentro da faixa vertical do mapa (118–250px no desktop). A
// correção reserva a faixa do mapa na própria barra: margem direita =
// largura do mapa + 12px da borda direita + 8px de folga, em cada
// breakpoint — a barra termina 8px antes do círculo, com chip ou sem
// chip, em qualquer largura/altura. Na hospedada não há o que corrigir:
// a barrinha (#stamWrap) vive na coluna de botões (#btnsRight, embaixo
// à direita), longe do minimapa — o harness
// teste-hospedada-turbo-barra.js prova isso lá.
{
  const cssTurbo = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  // fatia de um @media: do cabeçalho até o fechamento do bloco
  const blocoMedia = cab => {
    const i = cssTurbo.indexOf(cab);
    if (i < 0) return '';
    let prof = 0;
    for (let j = i; j < cssTurbo.length; j++) {
      if (cssTurbo[j] === '{') prof++;
      else if (cssTurbo[j] === '}') { prof--; if (prof === 0) return cssTurbo.slice(i, j + 1); }
    }
    return '';
  };
  // invariante geométrico por breakpoint: margem = mapa + 12 (borda) + 8 (folga)
  const conferir = (rotulo, trecho, margemEsperada) => {
    const mMapa = trecho.match(/#minimapa\s*\{[^}]*width:\s*(\d+)px/);
    const mMargem = trecho.match(/#turbo-wrap\s*\{[^}]*margin-right:\s*(\d+)px/);
    ok(!!mMapa, `${rotulo}: o minimapa tem largura declarada`);
    ok(!!mMargem, `${rotulo}: a barra do turbo reserva a faixa do mapa (margin-right)`);
    if (mMapa && mMargem) {
      const largura = +mMapa[1], margem = +mMargem[1];
      ok(margem === largura + 12 + 8, `${rotulo}: a barra termina 8px antes do mapa (margem ${margem}px = mapa ${largura}px + 12px + 8px)`);
      ok(margem === margemEsperada, `${rotulo}: margem ${margem}px (esperada ${margemEsperada}px)`);
    }
  };
  conferir('desktop', cssTurbo, 124);
  conferir('mobile ≤480px', blocoMedia('@media (max-width: 480px)'), 124);
  conferir('paisagem ≤500px', blocoMedia('@media (orientation: landscape) and (max-height: 500px)'), 100);
  conferir('paisagem ≤380px', blocoMedia('@media (orientation: landscape) and (max-height: 380px)'), 84);
  // a barra continua sendo a faixa de sempre: 10px, cheia por dentro,
  // e o ⚡ continua grudado na ponta direita dela — agora visível
  ok(/#turbo-wrap\s*\{[^}]*height:\s*10px/.test(cssTurbo), 'CSS: a barra do turbo continua com 10px de altura');
  ok(/#turbo-fill\s*\{[^}]*width:\s*100%/.test(cssTurbo), 'CSS: o preenchimento continua ocupando a barra inteira');
  ok(/#turbo-wrap span\s*\{[^}]*right:\s*4px/.test(cssTurbo), 'CSS: o ⚡ continua na ponta direita da barra (right 4px)');
  // comportamento: o preenchimento continua seguindo a stamina — a
  // margem só encurta a régua, não o medidor
  teste.novaNoite(1);
  rodarFrames(5);
  const larguraCheia = elementos['turbo-fill'].style.width;
  ok(/^\d+(\.\d+)?%$/.test(larguraCheia || '') && parseFloat(larguraCheia) > 90,
    `o preenchimento nasce cheio com o turbo cheio (width=${larguraCheia})`);
  teste.definirStamina(0.5);
  rodarFrames(1);
  const larguraMeia = elementos['turbo-fill'].style.width;
  ok(/^\d+(\.\d+)?%$/.test(larguraMeia || '') && parseFloat(larguraMeia) >= 40 && parseFloat(larguraMeia) <= 60,
    `o preenchimento acompanha a stamina (width=${larguraMeia} com stamina 0,5)`);
  ok(document.getElementById('turbo-wrap').style.display !== 'none',
    'a barra do turbo continua visível durante a noite');
  // a mudança viaja nos standalones
  const stT = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffT = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stT.includes('margin-right:124px') && stT.includes('margin-right: 124px'),
    'standalone.html tem a barra fora do minimapa (124px + 124px)');
  ok(stOffT.includes('margin-right:124px') && stOffT.includes('margin-right: 124px'),
    'standalone-offline.html tem a barra fora do minimapa (124px + 124px)');
}

// ---------- 🙈 Entregador fora do menu e do resumo (Missão 02, Fase F, 2026-12-08) ----------
// Achado do terceiro teste real no navegador (GitHub Pages, desktop
// 1920×1000, 2026-12-08): ao voltar ao menu, o modelo 3D do entregador
// ficava parado no centro da tela (~x 905–1030, y 545–740) por trás do
// texto — sobrepondo a linha "Progresso: Noite 1 · 15 ⭐ · 0 ★" e o topo
// do cartão "DESAFIO DO DIA". A causa é a câmera: ela fica onde a noite
// terminou, atrás do jogador, e o menu (e o resumo) herdam esse quadro.
// A correção esconde o grupo do jogador nas telas de UI (menu no boot e
// ao voltar, resumo de fim de noite e de corrida infinita) e mostra de
// novo só quando a noite começa — o fundo continua o bairro, a lua e as
// estrelas. Nenhuma regra muda; a pausa e o modo foto não mudam (o
// personagem congelado no mundo é o jogo pausado, não texto por cima).
{
  const fonteJogo = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  // contrato na fonte: os dois ajudantes existem e cada tela de UI
  // esconde, cada começo de noite mostra
  ok(typeof teste.estadoJogador === 'function', 'gancho estadoJogador exposto');
  ok(/function esconderJogador\(\) \{ if \(player\) player\.visible = false; \}/.test(fonteJogo), 'esconderJogador existe (grupo do jogador some)');
  ok(/function mostrarJogador\(\) \{ if \(player\) player\.visible = true; \}/.test(fonteJogo), 'mostrarJogador existe (grupo do jogador volta)');
  ok(/esconderJogador\(\); \/\/ 🙈 o entregador não fica no menu/.test(fonteJogo), 'voltarMenu esconde o jogador');
  ok((fonteJogo.match(/esconderJogador\(\); \/\/ 🙈 o entregador não fica por trás do texto do resumo/g) || []).length === 2,
    'fimDaNoite e fimDaNoiteInfinito escondem o jogador no resumo (2 ocorrências)');
  ok(/mostrarJogador\(\); \/\/ 🙈 a noite começa com o entregador visível/.test(fonteJogo), 'comecarNoite mostra o jogador');
  ok(/esconderJogador\(\); \/\/ 🙈 o menu nasce sem o entregador no quadro/.test(fonteJogo), 'o boot nasce com o jogador escondido no menu');
  // comportamento: noite → menu → noite — a visibilidade acompanha a tela
  teste.novaNoite(1);
  rodarFrames(5);
  const jNoite = teste.estadoJogador();
  ok(!!jNoite && jNoite.visivel === true, `na noite o entregador está visível (visivel=${jNoite && jNoite.visivel})`);
  teste.voltarMenu();
  rodarFrames(3);
  const jMenu = teste.estadoJogador();
  ok(!!jMenu && jMenu.visivel === false, `no menu o entregador some (visivel=${jMenu && jMenu.visivel})`);
  ok(document.getElementById('tela-inicial').style.display === 'flex', 'o menu aparece ao voltar (tela-inicial em flex)');
  ok(document.getElementById('hud').style.display === 'none', 'o HUD some no menu');
  // o resumo também não mostra o modelo: a noite termina no relógio e
  // o resumo abre com o jogador escondido — e a noite seguinte o traz de volta
  teste.novaNoite(1);
  rodarFrames(5);
  ok(teste.estadoJogador().visivel === true, 'a noite seguinte traz o entregador de volta');
  teste.forcarTempo(0.05);
  rodarFrames(10);
  const jResumo = teste.estadoJogador();
  ok(!!jResumo && jResumo.visivel === false, `no resumo o entregador some (visivel=${jResumo && jResumo.visivel})`);
  ok(document.getElementById('tela-fim-noite').style.display === 'flex', 'o resumo abre no fim da noite (tela-fim-noite em flex)');
  // a corrida infinita usa o mesmo desenho nos dois lados
  teste.iniciarInfinito();
  rodarFrames(5);
  ok(teste.estadoJogador().visivel === true, 'na corrida infinita o entregador está visível');
  teste.forcarTempo(0.05);
  rodarFrames(10);
  const jResumoInf = teste.estadoJogador();
  ok(!!jResumoInf && jResumoInf.visivel === false, `no resumo da corrida o entregador some (visivel=${jResumoInf && jResumoInf.visivel})`);
  teste.voltarMenu();
  rodarFrames(3);
  ok(teste.estadoJogador().visivel === false, 'voltar ao menu depois da corrida mantém o entregador escondido');
  // a noite continua intacta com o jogador escondido no menu: o censo
  // da Noite 1 não muda (o jogador volta a contar quando a noite começa)
  // — 758/686 a partir do ciclo do limite do voo (2026-12-08): as 4
  // faixas da borda somam 4 meshes visíveis ao 754/682 anterior.
  // Nv.5 esconde 4 segredos (6 meshes a mais): fixar Nv.1 para o censo
  teste.definirNivel(1);
  teste.novaNoite(1);
  rodarFrames(5);
  const cenJ = teste.estadoMeshes();
  ok(!!cenJ && cenJ.total === 758 && cenJ.visiveis === 686,
    `censo Noite 1 intacto (total=${cenJ && cenJ.total}, visíveis=${cenJ && cenJ.visiveis}, esperado 758/686)`);
  // a mudança viaja nos standalones
  const stJ = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffJ = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stJ.includes('esconderJogador') && stJ.includes('mostrarJogador'), 'standalone.html com o entregador fora do menu');
  ok(stOffJ.includes('esconderJogador') && stOffJ.includes('mostrarJogador'), 'standalone-offline.html com o entregador fora do menu');
  // ---------- 🆙 Service Worker entrega as atualizações (PWA, 2026-12-08) ----------
  // O navegador só instala um worker novo quando o sw.js MUDA de bytes, e o
  // worker instalado serve os arquivos da 1ª visita (cache-first) para
  // sempre enquanto a VERSAO não muda. A VERSAO ficou no 1 desde a criação
  // do PWA e nenhuma publicação chegou a quem já tinha visitado o jogo —
  // o 4º teste real jogou uma versão congelada sem nenhuma das correções
  // de 2026-12-07 23h–2026-12-08 01h36. O publicar-ciclo.py sobe a VERSAO
  // sozinho a cada publicação; este teste trava o mecanismo.
  const swTexto = fs.readFileSync(path.join(BASE, 'sw.js'), 'utf-8');
  const swVersao = (swTexto.match(/const\s+VERSAO\s*=\s*(\d+)/) || [])[1];
  ok(!!swVersao && +swVersao >= 2, `sw.js com VERSAO ${swVersao} (>= 2: a v1 nunca subiu e o worker instalado servia a 1ª visita para sempre)`);
  ok(swTexto.includes('"entregador-sonhos-v" + VERSAO'), 'o nome do cache usa a VERSAO (cache novo a cada publicação)');
  ok(swTexto.includes('skipWaiting()') && swTexto.includes('clients.claim()'), 'o worker novo assume na hora (skipWaiting + clients.claim)');
  ok(swTexto.includes('cache.addAll(NUCLEO)'), 'a instalação pré-carrega o NUCLEO (app shell)');
  const idxTexto = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(idxTexto.includes('serviceWorker.register("sw.js")'), 'index.html registra o sw.js');
  // o NUCLEO tem que cobrir todos os arquivos do jogo: um .js novo fora
  // dele nunca chegaria ao jogador instalado (o worker só serve o que
  // está no cache) — e tudo que está nele tem que existir no disco.
  const nucleoBloco = (swTexto.match(/const NUCLEO = \[([\s\S]*?)\];/) || [])[1] || '';
  const nucleo = [...nucleoBloco.matchAll(/"(\.\/[^"]+)"/g)].map(m => m[1]);
  const jsNoDisco = fs.readdirSync(path.join(BASE, 'js')).filter(f => f.endsWith('.js'));
  ok(jsNoDisco.every(f => nucleo.includes('./js/' + f)), `NUCLEO cobre todos os js/ do disco (${jsNoDisco.length} arquivos)`);
  ['index.html', 'style.css', 'manifest.json', 'vendor/three-r128.min.js'].forEach(essencial => {
    ok(nucleo.includes('./' + essencial), `NUCLEO tem ${essencial}`);
  });
  ok(nucleo.every(e => fs.existsSync(path.join(BASE, e.replace(/^\.\//, '')))), 'tudo que está no NUCLEO existe no disco');
  // ---------- Glifos de cobertura ampla: U+2726/U+23F8/U+21BB viram estrela, "II" e texto (Missão 02, Fase F, 2026-12-08) ----------
  // O 4º teste real viu os três glifos como retângulo vazio no Chrome
  // desktop — a fonte do sistema não os tem. No Android do Isaac eles
  // provavelmente renderizam, mas o jogo não pode depender disso. A troca
  // é só de texto: a estrela de quatro pontas vira a estrela comum (a
  // mesma que o jogo já usa nos níveis da Oficina e no progresso), o
  // símbolo de pausa vira "II" no botão e some do título da pausa, e a
  // seta circular some, ficando só o texto do botão. Nenhuma regra muda.
  // Os glifos são conferidos pelos escapes unicode, para o próprio teste
  // não carregar os literais que ele proíbe.
  const GLIFOS_QUEBRADOS = ['\u2726', '\u23F8', '\u21BB'];
  const htmlGlifos = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  GLIFOS_QUEBRADOS.forEach(g => {
    ok(!htmlGlifos.includes(g), `index.html sem o glifo U+${g.codePointAt(0).toString(16).toUpperCase()} (vira retângulo vazio no Chrome desktop)`);
  });
  fs.readdirSync(path.join(BASE, 'js')).filter(f => f.endsWith('.js')).forEach(f => {
    const fonte = fs.readFileSync(path.join(BASE, 'js', f), 'utf-8');
    GLIFOS_QUEBRADOS.forEach(g => {
      ok(!fonte.includes(g), `js/${f} sem o glifo U+${g.codePointAt(0).toString(16).toUpperCase()}`);
    });
  });
  const cssGlifos = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  GLIFOS_QUEBRADOS.forEach(g => {
    ok(!cssGlifos.includes(g), `style.css sem o glifo U+${g.codePointAt(0).toString(16).toUpperCase()}`);
  });
  // os substitutos estão nos lugares certos, no markup
  ok(htmlGlifos.includes('<button id="btn-pausa" title="Pausar (P)">II</button>'),
    'o botão de pausa usa "II" (texto puro, renderiza em qualquer fonte)');
  ok(htmlGlifos.includes('<h1>Pausado</h1>'),
    'o título da pausa é só "Pausado", sem glifo antes');
  ok(htmlGlifos.includes('★ Sonhos dourados'), 'a linha de estatísticas usa a estrela comum (★ Sonhos dourados)');
  ok(htmlGlifos.includes('<button id="btn-reiniciar-noite" class="btn-grande secundario">REINICIAR A NOITE</button>'),
    'o REINICIAR da pausa é só texto, sem a seta circular');
  ok(htmlGlifos.includes('<button id="btn-erro-recarregar" class="btn-grande">RECARREGAR</button>'),
    'o RECARREGAR do erro é só texto, sem a seta circular');
  // o comportamento: a placa dourada, a mochila e o popup usam a estrela comum
  const jogoGlifos = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  ok(jogoGlifos.includes("`★ ${sonho.nome.toUpperCase()} ★`") || jogoGlifos.includes('★ ${sonho.nome.toUpperCase()} ★'),
    'a placa dourada usa a estrela comum dos dois lados do nome');
  ok(jogoGlifos.includes("'★ '") && jogoGlifos.includes("id === douradoId ? '★ '"),
    'a mochila marca o sonho dourado com a estrela comum');
  ok(jogoGlifos.includes('★ SONHO DOURADO!'), 'o popup da entrega dourada usa a estrela comum');
  ok(jogoGlifos.includes("'ENTREGAR ★ DOURADO'"), 'o botão de entrega dourada usa a estrela comum');
  ok(jogoGlifos.includes('Um sonho dourado ★ '), 'o texto de abertura da noite usa a estrela comum');
  if (teste) {
    teste.novaNoite(2);
    rodarFrames(5);
    const casaDouradaG = teste.forcarDourado();
    rodarFrames(5);
    const placasG = teste.estadoPlacas();
    const placaDourada = placasG && placasG.find(p => p.texto && p.texto.startsWith('★ ') && p.texto.endsWith(' ★'));
    ok(!!casaDouradaG && !!placaDourada,
      `a placa da casa dourada é "★ NOME ★" ao vivo (texto=${placaDourada && placaDourada.texto})`);
    const diarioAntesG = diarioMsg.length;
    const entregaG = teste.entregarDourada();
    ok(!!entregaG && entregaG.hudComDourado, 'a mochila continua marcando o dourado com a estrela comum (hudComDourado)');
    ok(diarioMsg.slice(diarioAntesG).some(e => e.texto.includes('★ SONHO DOURADO!')),
      'o popup da entrega dourada ao vivo usa a estrela comum');
    teste.novaNoite(1);
    rodarFrames(3);
  }
  // a mudança viaja nos standalones, sem nenhum dos três glifos
  const stG = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffG = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  GLIFOS_QUEBRADOS.forEach(g => {
    ok(!stG.includes(g), `standalone.html sem o glifo U+${g.codePointAt(0).toString(16).toUpperCase()}`);
    ok(!stOffG.includes(g), `standalone-offline.html sem o glifo U+${g.codePointAt(0).toString(16).toUpperCase()}`);
  });
  ok(stG.includes('★ SONHO DOURADO!') && stG.includes('ENTREGAR ★ DOURADO'), 'standalone.html com a estrela comum na entrega dourada');
  ok(stOffG.includes('★ SONHO DOURADO!') && stOffG.includes('ENTREGAR ★ DOURADO'), 'standalone-offline.html com a estrela comum na entrega dourada');
}

// ---------- 🧹 Toast limpo ao voltar ao menu (Missão 02, Fase F, 2026-12-08) ----------
// Achado do 4º teste real no navegador (GitHub Pages, desktop 1920×1000,
// 2026-12-08): o toast "Mochila carregada na Agência!" continuava visível
// sobre o menu depois de sair para o menu. A causa é o voltarMenu(): ele
// esconde HUD, controles, tutorial, guias e mais 20 coisas — mas nunca
// tocava no #msg, que só apagava sozinho quando o temporizador do msg()
// vencia (até 2,4s depois; 4,5s no aviso do desafio). A correção é o
// esconderMsg() no voltarMenu, no mesmo padrão dos outros esconderX():
// opacidade 0 na hora + clearTimeout do temporizador pendente, com o slot
// zerado para nenhum aviso velho apagar o toast de uma noite nova.
{
  const fonteJogo = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  // contrato na fonte: o ajudante existe e o voltarMenu o chama
  ok(/function esconderMsg\(\) \{\n    clearTimeout\(msg\._t\); msg\._t = null; \$\('msg'\)\.style\.opacity = '0';\n  \}/.test(fonteJogo), 'esconderMsg existe (limpa o temporizador e apaga o toast)');
  ok(/esconderMsg\(\); \/\/ 🧹 o toast não fica no menu/.test(fonteJogo), 'voltarMenu limpa o toast');
  ok(typeof teste.estadoMsg === 'function', 'gancho estadoMsg exposto');
  // o defeito reproduzido pelo caminho real: noite → Agência → recarregar
  // (o toast exato do 4º teste) → sair para o menu
  teste.novaNoite(1);
  rodarFrames(5);
  ok(teste.voarAteAgencia(), 'o jogador voa até a Agência para recarregar');
  const mochilaAntes = teste.carregarMochila();
  ok(mochilaAntes > 0, `a mochila carrega na Agência (mochila=${mochilaAntes})`);
  const msgCarregada = teste.estadoMsg();
  ok(!!msgCarregada && msgCarregada.visivel === '1' && String(msgCarregada.texto).includes('Mochila carregada na Agência!'),
    `o toast da recarga está visível antes de sair (visivel=${msgCarregada && msgCarregada.visivel}, texto="${msgCarregada && msgCarregada.texto}")`);
  ok(!!msgCarregada && msgCarregada.temporizador != null, 'o toast tem temporizador pendente antes de sair');
  // sair para o menu apaga o toast NA HORA, sem esperar o temporizador
  teste.voltarMenu();
  rodarFrames(3);
  const msgMenu = teste.estadoMsg();
  ok(!!msgMenu && msgMenu.visivel === '0', `o toast some ao voltar ao menu (visivel=${msgMenu && msgMenu.visivel})`);
  ok(!!msgMenu && msgMenu.temporizador == null, 'o temporizador pendente é limpo ao voltar ao menu');
  ok(document.getElementById('tela-inicial').style.display === 'flex', 'o menu aparece ao voltar (tela-inicial em flex)');
  ok(document.getElementById('hud').style.display === 'none', 'o HUD some no menu');
  // voltar ao menu sem toast nenhum não quebra nada (idempotente)
  teste.voltarMenu();
  rodarFrames(2);
  const msgMenu2 = teste.estadoMsg();
  ok(!!msgMenu2 && msgMenu2.visivel === '0' && msgMenu2.temporizador == null, 'voltar ao menu de novo, sem toast, não quebra nada');
  // e a noite nova continua com o toast de abertura normal: a limpeza
  // não come o aviso da noite seguinte — o texto pode ser a abertura
  // ("Noite 1...") ou a recarga automática ao nascer na Agência
  // ("Mochila carregada..."), que o loop dispara no nascimento; o que
  // importa é o toast voltar a funcionar depois do voltarMenu
  teste.novaNoite(1);
  rodarFrames(5);
  const msgNoite = teste.estadoMsg();
  ok(!!msgNoite && msgNoite.visivel === '1' && (String(msgNoite.texto).includes('Noite 1') || String(msgNoite.texto).includes('Mochila carregada')),
    `a noite nova abre com o toast de sempre (visivel=${msgNoite && msgNoite.visivel}, texto="${String(msgNoite && msgNoite.texto).slice(0, 40)}...")`);
  ok(!!msgNoite && msgNoite.temporizador != null, 'o toast da noite nova tem o próprio temporizador');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
  ok(teste.estadoMsg().visivel === '0' && teste.estadoMsg().temporizador == null, 'a seção termina no menu, com o toast limpo');
  // a mudança viaja nos standalones
  const stM = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffM = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stM.includes('esconderMsg') && stM.includes('o toast não fica no menu'), 'standalone.html com o toast limpo no menu');
  ok(stOffM.includes('esconderMsg') && stOffM.includes('o toast não fica no menu'), 'standalone-offline.html com o toast limpo no menu');
}

// ---------- 🔤 Rótulos e anéis-guia legíveis sempre: prioridade de profundidade + volumes sem escrita (Missão 02, Fase F, 2026-12-08) ----------
// Achado do 4º teste real: nuvens de névoa, nuvens decorativas, o tubo
// da corrente e a bolha lavavam por cima dos rótulos e dos anéis-guia —
// o three.js ordena os transparentes pela distância do centro, e as
// decorativas e a bolha ainda escreviam profundidade (depthWrite true
// por padrão), o que descartaria o rótulo mesmo desenhado depois. Agora
// tudo que informa o jogador desenha por último (LEITURA.ordem) e os
// volumes não escrevem profundidade; no desktop o minimapa encolheu de
// 132px para 104px (o tamanho do celular e da hospedada), então a área
// que esconde rótulos cai 38%. A placa continua com depthTest contra a
// casa — some atrás da casa vista por trás, como no fix da placa na
// janela — só não some mais dentro da névoa, do tubo ou da bolha.
{
  // config: a ordem de leitura existe e vale 10
  ok(!!LEITURA && LEITURA.ordem === 10, `LEITURA.ordem=${LEITURA && LEITURA.ordem} (esperado 10)`);
  // a fonte amarra a ordem ao desenho: textoSprite (placa + letreiro),
  // orbe, anel, faíscas, aro, brilho e os sinais usam LEITURA.ordem
  const jogoLeitura = fs.readFileSync(path.join(BASE, 'js/jogo.js'), 'utf-8');
  ok(jogoLeitura.includes('sp.renderOrder = LEITURA.ordem'), 'textoSprite: a placa e o letreiro desenham por último');
  ok(jogoLeitura.includes('orbe.renderOrder = LEITURA.ordem'), 'marcador: o orbe desenha por último');
  ok(jogoLeitura.includes('anel.renderOrder = LEITURA.ordem'), 'marcador: o anel desenha por último');
  ok(jogoLeitura.includes('faiscas.renderOrder = LEITURA.ordem'), 'marcador: as faíscas douradas desenham por último');
  ok(jogoLeitura.includes('aro.renderOrder = LEITURA.ordem'), 'anel de sonho: o aro desenha por último');
  ok(jogoLeitura.includes('brilho.renderOrder = LEITURA.ordem'), 'anel de sonho: o brilho desenha por último');
  ok(jogoLeitura.includes('farejoSinal.renderOrder = LEITURA.ordem'), 'Comedor: o "?" desenha por último');
  ok(jogoLeitura.includes('pincaSinal.renderOrder = LEITURA.ordem'), 'Comedor: o "!" desenha por último');
  // os volumes não escrevem profundidade: a nuvem decorativa e a bolha
  // (o tubo e os puffs da névoa já não escreviam — a fonte só confirma)
  // (a nuvem lê a cor e a opacidade de DIA.nuvens.noite desde a Fase 5,
  // fatia 2 — o literal 0,55 virou config; o invariante é o depthWrite)
  ok(/matNuvem = new THREE\.MeshLambertMaterial\(\{[^}]*depthWrite: false/.test(jogoLeitura), 'nuvem decorativa: não escreve profundidade');
  ok(jogoLeitura.includes('opacity: 0.28, depthWrite: false'), 'bolha: não escreve profundidade');
  // o anel e o aro eram opacos e viviam no passe opaco, antes de
  // qualquer transparente — agora entram no passe tardio com opacidade 1
  ok(/emissiveIntensity: dourado \? 1\.8 : relampago \|\| especial \|\| cadeia \? 1\.5 : 1, transparent: true, opacity: 1/.test(jogoLeitura),
    'anel do marcador: transparente com opacidade 1 (mistura igual à opaca)');
  ok(/new THREE\.MeshBasicMaterial\(\{ color: 0xffd700, transparent: true, opacity: 1 \}\)/.test(jogoLeitura),
    'aro do anel de sonho: transparente com opacidade 1 (mistura igual à opaca)');
  // comportamento ao vivo (Noite 4: 8 marcadores, 4 anéis, 3 correntes,
  // 3 nuvens, 3 Comedores — tudo que o gancho precisa existe na noite)
  teste.novaNoite(4);
  rodarFrames(5);
  const leit = teste.estadoLeitura();
  ok(!!leit && leit.ordem === 10, `gancho: LEITURA.ordem=${leit && leit.ordem}`);
  ok(!!leit && leit.placa === 10, `a placa desenha por último (renderOrder=${leit && leit.placa})`);
  ok(!!leit && leit.orbe === 10, `o orbe desenha por último (renderOrder=${leit && leit.orbe})`);
  ok(!!leit && leit.anelMarcador && leit.anelMarcador.ordem === 10 && leit.anelMarcador.transparente === true && leit.anelMarcador.opacidade === 1,
    `o anel do marcador desenha por último no passe tardio (ordem=${leit && leit.anelMarcador && leit.anelMarcador.ordem}, transparente=${leit && leit.anelMarcador && leit.anelMarcador.transparente}, opacidade=${leit && leit.anelMarcador && leit.anelMarcador.opacidade})`);
  ok(!!leit && leit.anelSonho && leit.anelSonho.aro === 10 && leit.anelSonho.aroTransparente === true && leit.anelSonho.aroOpacidade === 1 && leit.anelSonho.brilho === 10 && leit.anelSonho.faisca === 10,
    `o anel de sonho desenha por último (aro=${leit && leit.anelSonho && leit.anelSonho.aro}, brilho=${leit && leit.anelSonho && leit.anelSonho.brilho}, faísca=${leit && leit.anelSonho && leit.anelSonho.faisca})`);
  ok(!!leit && leit.letreiro === 10, `o letreiro da Agência desenha por último (renderOrder=${leit && leit.letreiro})`);
  ok(!!leit && leit.farejo === 10 && leit.pinca === 10,
    `os sinais do Comedor desenham por último ("?"=${leit && leit.farejo}, "!"=${leit && leit.pinca})`);
  ok(!!leit && leit.nuvemDecorativa === false, `a nuvem decorativa não escreve profundidade (depthWrite=${leit && leit.nuvemDecorativa})`);
  ok(!!leit && leit.bolha === false, `a bolha não escreve profundidade (depthWrite=${leit && leit.bolha})`);
  ok(!!leit && leit.tubo === false, `o tubo da corrente não escreve profundidade (depthWrite=${leit && leit.tubo})`);
  ok(!!leit && leit.nevoa === false, `o puff da névoa não escreve profundidade (depthWrite=${leit && leit.nevoa})`);
  // o minimapa do desktop encolheu de 132px para 104px — o tamanho do
  // celular e da hospedada — e a margem do turbo segue a regra (a seção
  // do turbo já confere os 4 breakpoints; aqui fica o porquê da mudança)
  const cssLeitura = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  const mMapaLeitura = cssLeitura.match(/#minimapa\s*\{[^}]*width:\s*(\d+)px/);
  ok(mMapaLeitura && +mMapaLeitura[1] === 104,
    `minimapa do desktop com 104px (era 132px, largura=${mMapaLeitura && mMapaLeitura[1]})`);
  // o tamanho do desenho no canvas não muda (132): o CSS só escala o
  // desenho, que fica até mais nítido
  ok(!!MINIMAPA && MINIMAPA.tamanho === 132, `o desenho do minimapa continua em 132px (tamanho=${MINIMAPA && MINIMAPA.tamanho})`);
  // a mudança viaja nos standalones
  const stL = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffL = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stL.includes('LEITURA.ordem') && /matNuvem = new THREE\.MeshLambertMaterial\(\{[^}]*depthWrite: false/.test(stL) && stL.includes('top: 118px; right: 12px; width: 104px; height: 104px'),
    'standalone.html com a prioridade de leitura e o minimapa menor');
  ok(stOffL.includes('LEITURA.ordem') && /matNuvem = new THREE\.MeshLambertMaterial\(\{[^}]*depthWrite: false/.test(stOffL) && stOffL.includes('top: 118px; right: 12px; width: 104px; height: 104px'),
    'standalone-offline.html com a prioridade de leitura e o minimapa menor');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 🧰 passo() com o portão da pausa (I, 2026-12-08) ----------
// O gancho passo() é um quadro do loop real (quadroLoop) com o mesmo
// portão do ramo do jogo (jogando && !pausado && !celebrando): jogando,
// avança um quadro e devolve true; na pausa, no menu e no fim de noite
// é um não-op e devolve false — o mundo nunca anda por baixo do teste.
// A hospedada tinha o gancho sem o portão e o relógio andava pausado
// (já mordeu duas vezes: o relógio no ciclo da tecla P e o aviso de
// borda). Aqui fica a prova nos arquivos, pelos dois lados do portão.
{
  // o gancho existe e o quadro do loop existe na fonte
  ok(typeof teste.passo === 'function', 'gancho passo() exposto no __jogoTeste');
  const jogoFonte = fs.readFileSync(path.join(BASE, 'js', 'jogo.js'), 'utf-8');
  ok(jogoFonte.includes('function quadroLoop()'), 'o corpo do loop vive em quadroLoop()');
  ok(/passo: \(\) => \{\s*if \(!\(jogando && player && !pausado && !celebrando\)\) return false;\s*quadroLoop\(\);\s*return true;/.test(jogoFonte),
    'passo() tem o portão do loop (jogando && !pausado && !celebrando) antes de quadroLoop()');
  // no menu, o passo é um não-op
  ok(teste.passo() === false, 'passo() no menu não avança (false)');
  // jogando, o passo avança: o relógio anda e o jogador se move
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarTempo(100);
  teste.moverJogador(0, 10, 0);
  teste.definirVel(10, 0, 0);
  const tPassoAntes = teste.estadoFoto().tempo;
  const jPassoAntes = teste.estadoJogador();
  ok(teste.passo() === true, 'passo() jogando avança (true)');
  const tPassoDepois = teste.estadoFoto().tempo;
  const jPassoDepois = teste.estadoJogador();
  ok(tPassoDepois < tPassoAntes, `passo() jogando anda o relógio (${tPassoAntes} -> ${tPassoDepois})`);
  ok(!!jPassoDepois && !!jPassoAntes && jPassoDepois.x > jPassoAntes.x,
    `passo() jogando move o jogador (x ${jPassoAntes && jPassoAntes.x} -> ${jPassoDepois && jPassoDepois.x})`);
  // pausado, o passo é um não-op: 30 passos não andam nada
  elementos['btn-pausa'].onclick();
  rodarFrames(2);
  const tPausaPasso = teste.estadoFoto().tempo;
  const jPausaPasso = teste.estadoJogador();
  // o pulso do marcador é ambiente (quadroLoop balança o orbe mesmo
  // pausado, no loop real): é o observável que só o portão do passo
  // congela — o relógio e o jogador já congelam pelo portão interno
  // do ramo do jogo, então os checks deles passam mesmo sem o portão
  // de fora; o grupoY prova o portão de fora.
  const placaPausaPasso = teste.estadoPlacas()[0];
  let avancouPausado = 0;
  for (let i = 0; i < 30; i++) if (teste.passo() === true) avancouPausado++;
  ok(avancouPausado === 0, `30 passos pausados não avançam nenhum (${avancouPausado})`);
  ok(teste.estadoFoto().tempo === tPausaPasso, `relógio congelado nos 30 passos pausados (${tPausaPasso})`);
  const jPausaDepois = teste.estadoJogador();
  ok(!!jPausaDepois && !!jPausaPasso && jPausaDepois.x === jPausaPasso.x && jPausaDepois.z === jPausaPasso.z,
    `jogador congelado nos 30 passos pausados (x ${jPausaPasso && jPausaPasso.x} -> ${jPausaDepois && jPausaDepois.x})`);
  const placaPausaDepois = teste.estadoPlacas()[0];
  ok(!!placaPausaDepois && !!placaPausaPasso && placaPausaDepois.grupoY === placaPausaPasso.grupoY,
    `marcador parado nos 30 passos pausados (grupoY ${placaPausaPasso && placaPausaPasso.grupoY} -> ${placaPausaDepois && placaPausaDepois.grupoY})`);
  // ao retomar, o passo volta a avançar
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.passo() === true, 'passo() volta a avançar ao retomar (true)');
  ok(teste.estadoFoto().tempo < tPausaPasso, 'relógio volta a andar ao retomar');
  // a mudança viaja nos standalones
  const stP = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffP = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stP.includes('function quadroLoop()') && stP.includes('passo: () =>'), 'standalone.html com quadroLoop() e o gancho passo()');
  ok(stOffP.includes('function quadroLoop()') && stOffP.includes('passo: () =>'), 'standalone-offline.html com quadroLoop() e o gancho passo()');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- ☀️ O Dia nasce — Evolução Definitiva, Fase 1 (fatia 1) ----------
// (depois de completar uma noite da campanha (Noites 1–3), o resumo
// oferece "☀️ VER O DIA" e o bairro amanhece: céu diurno, sol, lua e
// estrelas escondidas, luz ambiente cheia, sem Comedores, sem pedidos,
// sem relógio e sem eventos — o jogador voa livre até tocar em
// "🌙 COMEÇAR A NOITE" (começa a próxima noite) ou "🏠 MENU". O dia é
// curto e opcional: pular é só não tocar no botão, e o fluxo da noite
// não muda. O conteúdo do dia (investigar, coletar, preparar) é das
// Fases 2–3 — esta fatia é só a estrutura: o dia existe, se vê e se voa.)
ok(!!DIA && DIA.nascerSeg === 6 && DIA.porSolSeg === 3.5 && DIA.luzAmbExtra === 0.45 && DIA.luzSol === 1.1,
  `DIA: nascer ${DIA && DIA.nascerSeg}s, pôr-do-sol ${DIA && DIA.porSolSeg}s, luz ambiente +${DIA && DIA.luzAmbExtra}, sol ${DIA && DIA.luzSol} (esperado 6, 3.5, 0.45 e 1.1)`);
ok(!!VISUAL.ceu.dia && VISUAL.ceu.dia.topo === 0x4f9fe0 && VISUAL.ceu.dia.meio === 0x8ec8f0 && VISUAL.ceu.dia.horizonte === 0xffd9a0,
  'céu de dia na tabela VISUAL (azul de manhã, horizonte quente)');
if (teste) {
  const teclaDia = codigo => (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, repeat: false, preventDefault() {} }));
  // --- cenário 1: Noite 1 → dia → Noite 2 ---
  teste.novaNoite(1);
  rodarFrames(5);
  const censoN1 = teste.estadoMeshes();
  // o Pó Nv.2 dá 1 uso (o Nv.1 dá 0 por desenho — é o nível inicial,
  // não comprado; veredito do ciclo dos Orbes na AUDITORIA.md): o X no
  // dia não pode gastar esse uso, porque não há Comedor
  const usosPoAntes = teste.definirPo(2);
  ok(usosPoAntes === 1, `Pó Nv.2 dá 1 uso para o teste do dia (usos=${usosPoAntes})`);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  const d0 = teste.estadoDia();
  ok(!!d0 && d0.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 1 (botaoDia=${d0 && d0.botaoDia})`);
  ok(!!d0 && document.getElementById('btn-fim-acao').textContent === 'IR PARA A LOJA',
    'o botão normal (IR PARA A LOJA) continua lá — o dia não o substitui');
  ok(!!d0 && d0.saveNoite === 2, `o save já avançou para a Noite 2 (saveNoite=${d0 && d0.saveNoite})`);
  // entra no dia pelo botão real (o caminho do jogador, não o gancho)
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  // 😴 o botão ENTREGAR existe no dia para o dorminhoco: o jogador
  // termina a noite na última janela entregue, que pode ser a casa
  // dele — o check de "escondido" só vale longe da janela, então o
  // jogador vai para o canto oposto à casa dele antes de medir
  const d1j = teste.estadoDia().dorminhoco;
  const cantoD1 = d1j && d1j.janela && d1j.janela.x > 0 ? [-60, -40] : [60, 40];
  teste.moverJogador(cantoD1[0], 12, cantoD1[1]);
  rodarFrames(2);
  const d1 = teste.estadoDia();
  ok(!!d1 && d1.emDia, 'o dia começou (emDia=true)');
  ok(!!d1 && d1.jogando, 'o dia é jogável (jogando=true)');
  ok(!!d1 && d1.solVisivel, 'o sol acendeu no dia');
  ok(!!d1 && !d1.luaVisivel && !d1.haloVisivel, 'a lua e o halo se esconderam no dia');
  ok(!!d1 && d1.estrelasA === 0 && d1.estrelasB === 0, 'as estrelas apagaram no dia');
  ok(!!d1 && d1.comedores === 0, 'sem Comedores no dia');
  ok(!!d1 && d1.marcadores === 0 && d1.pedidos === 0, 'sem marcadores nem pedidos no dia');
  ok(!!d1 && d1.chipDia && d1.chipDia.visivel && d1.chipDia.texto.includes('Dia'), `chip do dia visível ("${d1 && d1.chipDia && d1.chipDia.texto}")`);
  ok(!!d1 && d1.barraDia === 'flex', 'barra do dia visível (COMEÇAR A NOITE / MENU)');
  ok(!!d1 && d1.tempoBar === 'none', 'barra de tempo escondida no dia');
  ok(!!d1 && d1.btnEntregar === 'none', 'botão ENTREGAR escondido no dia');
  ok(!!d1 && d1.hudNoite === '☀️ Dia', `HUD mostra ☀️ Dia (hudNoite="${d1 && d1.hudNoite}")`);
  ok(!!d1 && d1.anelVisivel === false, 'anel da zona segura escondido no dia');
  ok(!!d1 && d1.setaVisivel === false, 'seta-guia escondida no dia');
  // o dia não soma meshes: o sol é um sprite (0 meshes) e os Comedores
  // e os marcadores saíram — o censo do dia fica dentro do teto
  const censoDia = teste.estadoMeshes();
  ok(!!censoDia && censoDia.total < 900, `censo do dia: total ${censoDia && censoDia.total} (< 900)`);
  // o céu de dia: kCeu desce de ~1 (alvorada da festa) para 0 em ~6s
  // (DIA.nascerSeg) — e o sol nasce junto (a seção do amanhecer mede o
  // sol; aqui só o céu precisa estar pronto — 250 frames ≈ 8s)
  rodarFrames(250);
  const d2 = teste.estadoDia();
  ok(!!d2 && d2.kCeu === 0, `o céu terminou de amanhecer (kCeu=${d2 && d2.kCeu})`);
  ok(!!d2 && d2.ceu && d2.ceu.topo === '#4f9fe0' && d2.ceu.meio === '#8ec8f0' && d2.ceu.horizonte === '#ffd9a0',
    `céu de dia: topo ${d2 && d2.ceu && d2.ceu.topo}, meio ${d2 && d2.ceu && d2.ceu.meio}, horizonte ${d2 && d2.ceu && d2.ceu.horizonte} (esperado #4f9fe0/#8ec8f0/#ffd9a0)`);
  ok(!!d2 && d2.luzAmb === 1.1, `luz ambiente cheia no dia (luzAmb=${d2 && d2.luzAmb})`);
  ok(!!d2 && d2.luzLua && d2.luzLua.cor === '#fff2cc' && d2.luzLua.intensidade === 1.1,
    `a luz da lua virou sol no dia (cor=${d2 && d2.luzLua && d2.luzLua.cor}, intensidade=${d2 && d2.luzLua && d2.luzLua.intensidade})`);
  // o dia não soma meshes nem depois da transição (as partículas da
  // festa já se foram e o sol é sprite): o censo do dia fica abaixo do
  // da noite que o gerou
  const censoDia2 = teste.estadoMeshes();
  ok(!!censoDia2 && !!censoN1 && censoDia2.total <= censoN1.total,
    `o dia não soma meshes (${censoDia2 && censoDia2.total} <= Noite 1 ${censoN1 && censoN1.total})`);
  // o cronômetro não anda no dia (o dia não tem prazo)
  const tempoAntes = d2.tempoRestante;
  rodarFrames(60);
  const d3 = teste.estadoDia();
  ok(!!d3 && d3.tempoRestante === tempoAntes, `cronômetro parado no dia (${tempoAntes} -> ${d3 && d3.tempoRestante})`);
  // o voo livre funciona no dia: o jogador voa com o joystick, acima dos telhados
  teste.moverJogador(0, 12, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  const jAntes = teste.estadoJogador();
  rodarFrames(30);
  const jDepois = teste.estadoJogador();
  ok(!!jDepois && !!jAntes && jDepois.x > jAntes.x + 3, `o voo livre funciona no dia (x ${jAntes && jAntes.x.toFixed(1)} -> ${jDepois && jDepois.x.toFixed(1)})`);
  teste.definirJoy(0, 0);
  // o Espaço não entrega no dia quando não há dorminhoco por perto e
  // o X não gasta o Pó (não há Comedor para congelar) — os dois são
  // não-op no dia longe da janela do dorminhoco: o jogador vai para o
  // canto oposto à casa dele antes do toque, para o check medir o
  // silêncio, não a entrega (a entrega tem seção própria abaixo)
  const dj0 = teste.estadoDia().dorminhoco;
  const cantoLonge = dj0 && dj0.janela && dj0.janela.x > 0 ? [-60, -40] : [60, 40];
  teste.moverJogador(cantoLonge[0], 12, cantoLonge[1]);
  rodarFrames(2);
  const msgsAntes = diarioMsg.length;
  teclaDia('Space');
  rodarFrames(2);
  ok(diarioMsg.length === msgsAntes, 'Espaço não entrega no dia (nenhuma mensagem nova)');
  teclaDia('KeyX');
  rodarFrames(2);
  ok(!!teste.estadoPo() && teste.estadoPo().usos === usosPoAntes,
    `X não gasta o Pó no dia (usos=${teste.estadoPo() && teste.estadoPo().usos}, esperado ${usosPoAntes})`);
  // a pausa no dia não tem noite para reiniciar: o botão some e o
  // subtítulo fala do dia (a tecla P é o mesmo par do botão)
  teclaDia('KeyP');
  rodarFrames(2);
  ok(document.getElementById('tela-pausa').style.display === 'flex', 'a pausa abre no dia (tecla P)');
  ok(document.getElementById('btn-reiniciar-noite').style.display === 'none', 'REINICIAR some na pausa do dia');
  ok(document.getElementById('pausa-sub').textContent.includes('O dia está te esperando'),
    `subtítulo da pausa fala do dia ("${document.getElementById('pausa-sub').textContent}")`);
  teclaDia('KeyP');
  rodarFrames(2);
  ok(document.getElementById('tela-pausa').style.display === 'none', 'a pausa fecha no dia (tecla P de novo)');
  ok(document.getElementById('btn-reiniciar-noite').style.display === '', 'REINICIAR volta ao retomar do dia');
  // sair do dia para a noite: COMEÇAR A NOITE põe o sol (3,5s) e só
  // então começa a Noite 2 (o esperarEntardecer espera o pôr-do-sol)
  document.getElementById('btn-dia-noite').click();
  esperarEntardecer();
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
  ok(!!d4 && d4.luzLua && d4.luzLua.cor === '#bdd7ff', `a luz da lua voltou azul (cor=${d4 && d4.luzLua && d4.luzLua.cor})`);
  // --- cenário 2: Noite 2 → dia → MENU → CONTINUAR na Noite 3 ---
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  const d5 = teste.estadoDia();
  ok(!!d5 && d5.botaoDia === 'block', `botão VER O DIA aparece na vitória da Noite 2 (botaoDia=${d5 && d5.botaoDia})`);
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  ok(!!teste.estadoDia() && teste.estadoDia().emDia, 'o dia começou depois da Noite 2');
  // a Noite 2 tem 1 Comedor (a Noite 1 não tem nenhum — o check de lá
  // é vácuo): aqui o dia prova que remove os Comedores da noite
  ok(!!teste.estadoDia() && teste.estadoDia().comedores === 0, 'sem Comedores no dia depois da Noite 2 (o dia remove o Comedor da noite)');
  document.getElementById('btn-dia-menu').click();
  rodarFrames(3);
  const dM = teste.estadoDia();
  ok(!!dM && !dM.emDia, 'sair do dia para o menu termina o dia');
  ok(!!dM && dM.solVisivel === false, 'o sol se pôs ao sair para o menu');
  ok(!!dM && dM.luaVisivel, 'a lua voltou no menu');
  ok(!!dM && dM.ceu && dM.ceu.topo === '#0b1030', `o céu do menu é o da noite (topo=${dM && dM.ceu && dM.ceu.topo})`);
  ok(!!dM && dM.saveNoite === 3, `o save guardou a Noite 3 (saveNoite=${dM && dM.saveNoite})`);
  ok(document.getElementById('tela-inicial').style.display === 'flex', 'o menu apareceu ao sair do dia');
  // o CONTINUAR continua a campanha na Noite 3 (o dia não tocou no save)
  elementos['btn-continuar'].click();
  rodarFrames(5);
  ok(!!teste.estadoNoite() && teste.estadoNoite().noite === 3, `CONTINUAR começa a Noite 3 (noite=${teste.estadoNoite() && teste.estadoNoite().noite})`);
  // --- cenário 3: na derrota não há dia; depois da Noite 4 também não ---
  teste.novaNoite(1);
  rodarFrames(3);
  teste.forcarTempo(0.05);
  rodarFrames(10);
  const dD = teste.estadoDia();
  ok(!!dD && dD.botaoDia === 'none', `na derrota o botão do dia não aparece (botaoDia=${dD && dD.botaoDia})`);
  ok(document.getElementById('btn-fim-acao').textContent === 'TENTAR DE NOVO', 'na derrota o botão é TENTAR DE NOVO');
  teste.novaNoite(4);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 8; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  const dF = teste.estadoDia();
  ok(!!dF && dF.botaoDia === 'none', `depois da Noite 4 o botão do dia não aparece (botaoDia=${dF && dF.botaoDia})`);
  ok(document.getElementById('btn-fim-acao').textContent === 'VER FIM DO JOGO', 'depois da Noite 4 o botão é VER FIM DO JOGO');
  // a ajuda do menu explica o dia; os standalones carregam a regra
  const htmlDia = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlDia.includes('☀️ O dia:') && htmlDia.includes('COMEÇAR A NOITE'), 'a ajuda do menu explica o dia');
  ok(htmlDia.includes('id="btn-fim-dia"') && htmlDia.includes('id="dia-barra"') && htmlDia.includes('id="hud-dia"'),
    'index.html com o botão do dia, a barra do dia e o chip do dia');
  const cssDia = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
  ok(cssDia.includes('#dia-barra'), 'style.css com a barra do dia');
  const stDia = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffDia = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stDia.includes('iniciarDia') && stDia.includes('nascerSeg: 6') && stDia.includes('btn-fim-dia'),
    'standalone.html com o dia');
  ok(stOffDia.includes('iniciarDia') && stOffDia.includes('nascerSeg: 6') && stOffDia.includes('btn-fim-dia'),
    'standalone-offline.html com o dia');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 🕵️ Desejos da manhã — Fase 1, fatia 2 (2026-12-08) ----------
// De dia os moradores estão acordados no jardim com um balão 💭
// (estado + sonho que querem hoje à noite); voar perto revela o
// desejo, descobrir todos paga +5 ⭐, e a noite seguinte HONRA os
// desejos — cada um vira um Pedido Especial na casa dele, com o tipo
// desejado. Sem passar pelo dia, a noite sorteia os especiais como sempre.
{
  ok(!!DIA.desejos && DIA.desejos.raioDescoberta === 10 && DIA.desejos.bonusTodos === 5,
    `DIA.desejos: raio ${DIA.desejos && DIA.desejos.raioDescoberta}u, bônus +${DIA.desejos && DIA.desejos.bonusTodos} ⭐ (esperado 10 e 5)`);
  ok(!!DIA.desejos && DIA.desejos.emocoes && DIA.desejos.emocoes.length === 3
    && DIA.desejos.emocoes.map(e => e.id).join(',') === 'animado,cansado,preocupado',
    `3 estados visíveis: ${(DIA.desejos && DIA.desejos.emocoes || []).map(e => e.id).join(', ')}`);
  ok(SONHOS.every(s => s.emoji), `todos os 7 tipos de sonho têm emoji (${SONHOS.map(s => s.emoji).join(' ')})`);
  if (teste) {
    // --- cenário 1: Noite 1 → dia (1 desejo) → Noite 2 honra o desejo ---
    teste.novaNoite(1);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    const moedasAntesDia = teste.estadoDia().saveMoedas;
    // o jogador termina a noite onde estava — e pode estar no jardim
    // de um morador: antes de entrar no dia, ele volta para o centro
    // do bairro (0, 0), a mais de 22u de qualquer jardim, para a
    // descoberta medir o voo até o morador, não a posição herdada
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const w1 = teste.estadoDia();
    ok(!!w1 && !!w1.desejos && w1.desejos.noite === 2 && w1.desejos.total === 1,
      `o dia sorteia 1 desejo para a Noite 2 (noite=${w1 && w1.desejos && w1.desejos.noite}, total=${w1 && w1.desejos && w1.desejos.total})`);
    ok(!!w1 && w1.moradoresDia === 1 && w1.moradoresDiaPos.length === 1,
      `1 morador acordado no jardim (moradoresDia=${w1 && w1.moradoresDia})`);
    ok(!!w1 && !!w1.desejos && w1.desejos.lista[0].casa < 5,
      `o desejo é de uma casa que terá pedido na Noite 2 (casa=${w1 && w1.desejos && w1.desejos.lista[0].casa}, < 5)`);
    ok(!!w1 && !!w1.chipDia && w1.chipDia.texto.includes('0/1 desejos'),
      `o chip do dia conta 0/1 desejos ("${w1 && w1.chipDia && w1.chipDia.texto}")`);
    // o dia com o morador soma 5 meshes (corpo, cabeça, cabelo, 2
    // braços — o balão é sprite, 0 meshes) e continua abaixo do teto
    const censoDiaD = teste.estadoMeshes();
    ok(!!censoDiaD && censoDiaD.total < 900, `censo do dia com o morador: total ${censoDiaD && censoDiaD.total} (< 900)`);
    // voar até o jardim dele revela o desejo (o jogador voa alto — o
    // que vale é a distância horizontal até o morador, não a altura)
    const pos1 = w1.moradoresDiaPos[0];
    const msgsAntes = diarioMsg.length;
    teste.moverJogador(pos1.x, 12, pos1.z);
    rodarFrames(3);
    const w2 = teste.estadoDia();
    ok(!!w2 && !!w2.desejos && w2.desejos.descobertos === 1,
      `voar perto revela o desejo (descobertos=${w2 && w2.desejos && w2.desejos.descobertos})`);
    ok(!!w2 && !!w2.desejos && w2.desejos.bonusPago === true,
      'descobrir o único desejo paga o bônus (bonusPago=true)');
    ok(!!w2 && w2.saveMoedas === moedasAntesDia + 5,
      `o bônus é +5 ⭐ exatos (${moedasAntesDia} -> ${w2 && w2.saveMoedas})`);
    ok(!!w2 && !!w2.chipDia && w2.chipDia.texto.includes('1/1 desejos'),
      `o chip do dia conta 1/1 desejos ("${w2 && w2.chipDia && w2.chipDia.texto}")`);
    const desejo1 = w1.desejos.lista[0];
    const nomeMorador = ['Dona Lúcia', 'Seu Tonho', 'Vovó Nina', 'Beto', 'Dona Cida', 'Seu Zé', 'Luna', 'Theo'][desejo1.casa];
    ok(diarioMsg.slice(msgsAntes).some(m => m.texto.includes(nomeMorador) && m.texto.includes('quer um sonho de')),
      `a mensagem revela o desejo ("${(diarioMsg.slice(msgsAntes).find(m => m.texto.includes('quer um sonho de')) || {}).texto || 'nenhuma'}")`);
    // a descoberta não se repete: ficar no jardim não paga de novo
    rodarFrames(30);
    ok(teste.estadoDia().saveMoedas === moedasAntesDia + 5, 'o bônus não se repete ficando no jardim');
    // COMEÇAR A NOITE: o pôr-do-sol (3,5s) e a Noite 2 honra o desejo —
    // a casa dele é o especial, com o tipo desejado, e não há outro
    // especial
    document.getElementById('btn-dia-noite').click();
    esperarEntardecer();
    const e2 = teste.estadoEspeciais();
    ok(!!teste.estadoDia() && teste.estadoDia().moradoresDia === 0, 'os moradores do dia sumiram na noite');
    ok(!!e2 && e2.quantidade === 1, `a Noite 2 tem 1 especial (quantidade=${e2 && e2.quantidade})`);
    ok(!!e2 && !!e2.lista[0] && e2.lista[0].tipo === desejo1.tipo,
      `o especial é o desejo: tipo ${e2 && e2.lista[0] && e2.lista[0].tipo} (desejado ${desejo1.tipo})`);
    ok(!!e2 && !!e2.lista[0] && e2.lista[0].morador === nomeMorador,
      `o especial é na casa do morador (${e2 && e2.lista[0] && e2.lista[0].morador})`);
    ok(!!e2 && !!e2.lista[0] && e2.lista[0].marcadorRosa, 'o especial tem o marcador rosa de verdade');
    const n2 = teste.estadoNoite();
    ok(!!n2 && n2.douradoTipo !== desejo1.tipo, 'o dourado não caiu no tipo do desejo');
    // entregar o especial paga o bônus de +8 ⭐ (o desejo vale de verdade)
    for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    const e2f = teste.estadoEspeciais();
    ok(!!e2f && e2f.bonusNoite === 8, `o especial do desejo pagou +8 ⭐ (bonusNoite=${e2f && e2f.bonusNoite})`);
    esperarFimNoite();
    // --- cenário 2: Noite 2 → dia (2 desejos) → MENU → CONTINUAR na Noite 3 ---
    // (aqui o ciclo anterior já completou a Noite 2 acima: o resumo
    // oferece o dia de novo — agora para a Noite 3, com 2 desejos)
    // o centro do bairro de novo: a descoberta não pode herdar a
    // posição do fim da noite (ver o cenário 1)
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const w3 = teste.estadoDia();
    ok(!!w3 && !!w3.desejos && w3.desejos.noite === 3 && w3.desejos.total === 2,
      `o dia sorteia 2 desejos para a Noite 3 (total=${w3 && w3.desejos && w3.desejos.total})`);
    ok(!!w3 && w3.desejos.lista[0].tipo !== w3.desejos.lista[1].tipo,
      `os 2 desejos têm tipos distintos (${w3 && w3.desejos && w3.desejos.lista.map(d => d.tipo).join(' × ')})`);
    ok(!!w3 && w3.desejos.lista.every(d => d.casa < 6),
      `os desejos são de casas com pedido na Noite 3 (casas ${w3 && w3.desejos && w3.desejos.lista.map(d => d.casa).join(', ')}, < 6)`);
    ok(!!w3 && w3.moradoresDia === 2, '2 moradores acordados no jardim');
    // descobre só UM dos dois: sem bônus (só paga com todos) e o chip 1/2
    const posA = w3.moradoresDiaPos[0];
    const moedasAntes3 = w3.saveMoedas;
    teste.moverJogador(posA.x, 12, posA.z);
    rodarFrames(3);
    const w3b = teste.estadoDia();
    ok(!!w3b && !!w3b.desejos && w3b.desejos.descobertos === 1 && w3b.desejos.bonusPago === false,
      `1 de 2 descobertos, sem bônus ainda (descobertos=${w3b && w3b.desejos && w3b.desejos.descobertos}, bonusPago=${w3b && w3b.desejos && w3b.desejos.bonusPago})`);
    ok(!!w3b && w3b.saveMoedas === moedasAntes3, 'sem bônus com 1 de 2 desejos');
    // sair do dia para o MENU não apaga os desejos: o CONTINUAR honra
    // a investigação mesmo sem passar pelo dia de novo (o desejo não
    // descoberto vira especial do mesmo jeito — a descoberta é o
    // conhecimento do jogador, não a condição da noite)
    document.getElementById('btn-dia-menu').click();
    rodarFrames(3);
    const w3m = teste.estadoDia();
    ok(!!w3m && !w3m.emDia && w3m.moradoresDia === 0, 'sair do dia para o menu tira os moradores do jardim');
    elementos['btn-continuar'].click();
    rodarFrames(5);
    const e3 = teste.estadoEspeciais();
    ok(!!e3 && e3.quantidade === 2, `a Noite 3 tem 2 especiais (quantidade=${e3 && e3.quantidade})`);
    ok(!!e3 && e3.lista.map(s => s.tipo).sort().join(',') === w3.desejos.lista.map(d => d.tipo).sort().join(','),
      `os 2 especiais são os 2 desejos (${e3 && e3.lista.map(s => s.tipo).join(' × ')})`);
    ok(!!e3 && e3.lista.map(s => s.morador).sort().join(',') === w3.desejos.lista.map(d => ['Dona Lúcia', 'Seu Tonho', 'Vovó Nina', 'Beto', 'Dona Cida', 'Seu Zé', 'Luna', 'Theo'][d.casa]).sort().join(','),
      'os 2 especiais são nas casas dos moradores do dia');
    ok(!!teste.estadoDia() && teste.estadoDia().desejos === null, 'os desejos foram consumidos pela noite (desejosDia=null)');
    // --- cenário 3: pular o dia — a noite sorteia os especiais como sempre ---
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 6; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    // sem clicar em VER O DIA: vai para a loja e começa a noite por lá
    document.getElementById('btn-fim-acao').click();
    rodarFrames(3);
    ok(!!teste.estadoDia() && teste.estadoDia().desejos === null, 'sem entrar no dia, não há desejos sorteados');
    ok(document.getElementById('tela-loja').style.display === 'flex', 'o botão levou para a loja');
    document.getElementById('btn-loja-continuar').click();
    rodarFrames(5);
    const e4 = teste.estadoEspeciais();
    ok(!!e4 && e4.quantidade === 2, `sem o dia, a Noite 4 sorteia 2 especiais como sempre (quantidade=${e4 && e4.quantidade})`);
    ok(!!teste.estadoNoite() && teste.estadoNoite().noite === 4, 'CONTINUAR começa a Noite 4');
    // a ajuda do menu explica os desejos da manhã; os standalones carregam a regra
    const htmlDes = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
    ok(htmlDes.includes('🕵️ Desejos da manhã') && htmlDes.includes('balão'),
      'a ajuda do menu explica os desejos da manhã');
    const stDes = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
    const stOffDes = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
    ok(stDes.includes('sortearDesejos') && stDes.includes('aplicarDesejosNaNoite') && stDes.includes('bonusTodos: 5'),
      'standalone.html com os desejos da manhã');
    ok(stOffDes.includes('sortearDesejos') && stOffDes.includes('aplicarDesejosNaNoite') && stOffDes.includes('bonusTodos: 5'),
      'standalone-offline.html com os desejos da manhã');
    // estado limpo no fim da seção: o menu, sem temporizador pendente
    teste.voltarMenu();
    rodarFrames(3);
  }
}

// ---------- 😴 Dorminhoco diurno — Fase 1, fatia 3 (2026-12-08) ----------
// De dia um morador dorme e quer um sonho: o jogador carrega o sonho
// dele na Agência e entrega na janela (+15 ⭐ fixos, sem combo nem
// lua), e o morador acorda e acena. Sem passar pelo dia, a noite não
// tem dorminhoco — e o sonho dele nunca vaza para a noite nem para o
// menu (a mochila do dia morre com o dia).
{
  ok(!!DIA.dorminhoco && DIA.dorminhoco.recompensa === 15 && DIA.dorminhoco.raioEntrega === 7 && DIA.dorminhoco.raioAviso === 20 && DIA.dorminhoco.cor === '#7ab8ff',
    `DIA.dorminhoco: +${DIA.dorminhoco ? DIA.dorminhoco.recompensa : '?'} ⭐, raio ${DIA.dorminhoco ? DIA.dorminhoco.raioEntrega : '?'}u, aviso ${DIA.dorminhoco ? DIA.dorminhoco.raioAviso : '?'}u, cor ${DIA.dorminhoco ? DIA.dorminhoco.cor : '?'}`);
  if (teste) {
    const teclaDia = codigo => (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, repeat: false, preventDefault() {} }));
    // --- cenário 1: Noite 1 → dia → entregar ao dorminhoco → Noite 2 ---
    const dorAntes = teste.estadoEstatisticas().dorminhocos || 0;
    teste.novaNoite(1);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    const moedasAntesDor = teste.estadoDia().saveMoedas;
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const dd1 = teste.estadoDia();
    ok(!!dd1 && !!dd1.dorminhoco, 'o dia sorteia um dorminhoco');
    ok(!!dd1 && !!dd1.dorminhoco && dd1.dorminhoco.casa >= 0 && dd1.dorminhoco.casa < 8, 'a casa do dorminhoco é uma das 8');
    ok(!!dd1 && !!dd1.desejos && !!dd1.dorminhoco && !dd1.desejos.lista.some(d => d.casa === dd1.dorminhoco.casa), 'o dorminhoco não é uma casa de desejo');
    ok(!!dd1 && !!dd1.dorminhoco && !!dd1.dorminhoco.marcador, 'o marcador do dorminhoco existe');
    ok(!!dd1 && !!dd1.dorminhoco && !!dd1.dorminhoco.placa && dd1.dorminhoco.placa.includes('💤') && dd1.dorminhoco.placa.includes(dd1.dorminhoco.tipoNome.toUpperCase()), `a placa diz o sonho ("${dd1 && dd1.dorminhoco ? dd1.dorminhoco.placa : 'sem placa'}")`);
    ok(!!dd1 && !!dd1.chipDia && dd1.chipDia.texto.includes('😴 dormindo'), `o chip do dia conta o dorminhoco ("${dd1 && dd1.chipDia ? dd1.chipDia.texto : 'sem chip'}")`);
    const mm1 = teste.desenharMinimapa();
    ok(!!mm1 && mm1.dorminhoco === true, 'o minimapa marca o dorminhoco (ponto azul)');
    ok(!!dd1 && dd1.btnEntregar === 'none', 'ENTREGAR escondido longe da janela do dorminhoco');
    // perto da janela, sem o sonho: o botão aparece e a dica manda voltar à Agência
    teste.voarAteDorminhoco();
    rodarFrames(3);
    const dd2 = teste.estadoDia();
    ok(!!dd2 && dd2.btnEntregar === '', 'ENTREGAR aparece perto da janela do dorminhoco');
    ok(!!dd2 && !!dd2.dicaEntregar && dd2.dicaEntregar.visivel && dd2.dicaEntregar.texto.includes('Falta o sonho de'), `a dica diz que falta o sonho ("${dd2 && dd2.dicaEntregar ? dd2.dicaEntregar.texto : 'sem dica'}")`);
    // ENTREGAR sem o sonho não entrega, não paga e não acorda ninguém
    const msgsDor = diarioMsg.length;
    document.getElementById('btn-entregar').click();
    rodarFrames(2);
    ok(teste.estadoDia().saveMoedas === moedasAntesDor, 'ENTREGAR sem o sonho não paga nada');
    ok(diarioMsg.slice(msgsDor).some(m => m.texto.includes('Você não tem o sonho')), 'sem o sonho, a mensagem manda voltar à Agência');
    ok(!!teste.estadoDia().dorminhoco && !teste.estadoDia().dorminhoco.entregue, 'o dorminhoco continua dormindo');
    ok(teste.estadoEstatisticas().dorminhocos === dorAntes, 'nenhum dorminhoco contado antes da entrega');
    // na Agência a mochila carrega SÓ o sonho do dorminhoco
    teste.voarAteAgencia();
    rodarFrames(3);
    ok(teste.carregarMochila() === 1, 'a recarga do dia carrega 1 sonho (só o do dorminhoco)');
    // de volta à janela, com o sonho: a dica convida a entregar
    teste.voarAteDorminhoco();
    rodarFrames(3);
    const dd3 = teste.estadoDia();
    ok(!!dd3 && !!dd3.dicaEntregar && dd3.dicaEntregar.texto === '💤 ENTREGAR', `com o sonho, a dica convida ("${dd3 && dd3.dicaEntregar ? dd3.dicaEntregar.texto : 'sem dica'}")`);
    // entregar pelo botão: +15 ⭐ exatos, mochila vazia, marcador some
    // (o aceno é medido aqui: as entregas da Noite 1 também acenam, por
    // isso o antes é capturado agora, e não no início do bloco)
    const acenosAntesDor = teste.estadoEstatisticas().acenos || 0;
    document.getElementById('btn-entregar').click();
    rodarFrames(3);
    const dd4 = teste.estadoDia();
    ok(!!dd4 && !!dd4.dorminhoco && dd4.dorminhoco.entregue, 'o dorminhoco acordou (entregue=true)');
    ok(!!dd4 && !!dd4.dorminhoco && !dd4.dorminhoco.marcador, 'o marcador sumiu depois da entrega');
    ok(!!dd4 && dd4.saveMoedas === moedasAntesDor + 15, `a entrega paga +15 ⭐ exatos (${moedasAntesDor} -> ${dd4 ? dd4.saveMoedas : '?'})`);
    ok(!!dd4 && !!dd4.chipDia && dd4.chipDia.texto.includes('😴 entregue'), 'o chip do dia marca entregue');
    ok(!!dd4 && dd4.btnEntregar === 'none', 'ENTREGAR some depois da entrega');
    ok(teste.estadoBolha().mochila === 0, 'a mochila esvazia depois da entrega');
    ok(teste.estadoEstatisticas().dorminhocos === dorAntes + 1, 'a estatística soma 1 dorminhoco');
    ok(teste.estadoEstatisticas().acenos === acenosAntesDor + 1, 'o morador acordou e acenou (acenos +1)');
    // o Espaço depois da entrega é silencioso (nada para entregar)
    const msgsPos = diarioMsg.length;
    teclaDia('Space');
    rodarFrames(2);
    ok(diarioMsg.length === msgsPos, 'o Espaço depois da entrega é silencioso');
    // COMEÇAR A NOITE: o pôr-do-sol (3,5s) e a noite não herda o
    // dorminhoco nem o sonho dele
    document.getElementById('btn-dia-noite').click();
    esperarEntardecer();
    const n2d = teste.estadoNoite();
    ok(!!n2d && n2d.noite === 2, 'COMEÇAR A NOITE começa a Noite 2');
    ok(!!teste.estadoDia() && teste.estadoDia().dorminhoco === null, 'a noite não herda o dorminhoco');
    ok(!!teste.estadoDia() && teste.estadoDia().btnEntregar === '', 'ENTREGAR de volta na noite');
    // --- cenário 2: dia sem entregar → MENU → o sonho não vaza ---
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const dd5 = teste.estadoDia();
    ok(!!dd5 && !!dd5.dorminhoco && !dd5.dorminhoco.entregue && !!dd5.dorminhoco.marcador, 'o segundo dia sorteia outro dorminhoco (com marcador)');
    ok(!!dd5 && !!dd5.chipDia && dd5.chipDia.texto.includes('😴 dormindo'), 'o chip do segundo dia conta o dorminhoco');
    teste.voarAteAgencia();
    rodarFrames(3);
    ok(teste.carregarMochila() === 1, 'o segundo dia também carrega o sonho do dorminhoco');
    document.getElementById('btn-dia-menu').click();
    rodarFrames(3);
    ok(teste.estadoBolha().mochila === 0, 'sair do dia para o menu tira o sonho da mochila');
    ok(!!teste.estadoDia() && teste.estadoDia().dorminhoco === null, 'o menu não guarda o dorminhoco');
    // --- cenário 3: o aviso "chegue mais perto" a 12u da janela ---
    elementos['btn-continuar'].click();
    rodarFrames(5);
    const n3 = teste.estadoNoite();
    ok(!!n3 && n3.noite === 3, 'CONTINUAR abre a Noite 3');
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 6; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const dd6 = teste.estadoDia();
    ok(!!dd6 && !!dd6.dorminhoco, 'o terceiro dia tem dorminhoco');
    if (dd6 && dd6.dorminhoco && dd6.dorminhoco.janela) {
      const j = dd6.dorminhoco.janela;
      // 12u da janela, no mesmo plano (frente 12u): fora do raio 7u,
      // dentro do aviso 20u — o Espaço avisa, não entrega
      teste.moverJogador(j.x, j.y, j.z + j.frente * 12);
      rodarFrames(2);
      const msgsLonge = diarioMsg.length;
      teclaDia('Space');
      rodarFrames(2);
      ok(diarioMsg.slice(msgsLonge).some(m => m.texto.includes('Chegue mais perto da janela')), 'a 12u, o Espaço avisa para chegar mais perto');
      ok(!!teste.estadoDia().dorminhoco && !teste.estadoDia().dorminhoco.entregue, 'a 12u, nada é entregue');
    } else {
      ok(false, 'o terceiro dia tem dorminhoco com janela (para o teste de 12u)');
    }
    // a ajuda e as estatísticas citam o dorminhoco; o CSS tem o popup azul
    const htmlDor = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
    ok(htmlDor.includes('😴 Dorminhoco diurno') && htmlDor.includes('estat-dorminhocos'), 'a ajuda e as estatísticas citam o dorminhoco');
    const cssDor = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
    ok(cssDor.includes('.popup-pontos.dorminhoco'), 'o CSS tem o popup azul do dorminhoco');
    // os standalones carregam o dorminhoco
    const stDor = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
    const stDorOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
    ok(stDor.includes('sortearDorminhoco') && stDor.includes('tentarEntregarDorminhoco') && stDor.includes('recompensa: 15'),
      'standalone.html com o dorminhoco');
    ok(stDorOff.includes('sortearDorminhoco') && stDorOff.includes('tentarEntregarDorminhoco') && stDorOff.includes('recompensa: 15'),
      'standalone-offline.html com o dorminhoco');
    // estado limpo no fim da seção: o menu, sem temporizador pendente
    teste.voltarMenu();
    rodarFrames(3);
  }
}

// ---------- 🌅 Preparação da Manhã — Fase 1, fatia 4 (2026-12-08) ----------
// De dia, 3 essências douradas flutuam baixas pelo bairro (+2 ⭐ cada);
// coletar as 3 destrava a preparação na Oficina (botão 🧪 OFICINA na
// barra do dia): um tipo de sonho preparado vale +25% nas entregas dele
// na noite seguinte — e expira no fim dela. A Oficina congela o dia
// enquanto aberta (o voo não anda atrás da tela) e a tecla P não a
// despausa. Sem as 3 essências não há o que preparar; sem passar pelo
// dia, a noite não tem preparado nenhum.
{
  ok(!!DIA.essencias && DIA.essencias.quantidade === 3 && DIA.essencias.recompensa === 2 && DIA.essencias.raioColeta === 3 && DIA.essencias.altura[0] === 2.5 && DIA.essencias.altura[1] === 4,
    `DIA.essencias: ${DIA.essencias ? DIA.essencias.quantidade : '?'} essências, +${DIA.essencias ? DIA.essencias.recompensa : '?'} ⭐, raio ${DIA.essencias ? DIA.essencias.raioColeta : '?'}u, altura ${DIA.essencias ? DIA.essencias.altura.join('–') : '?'}u (esperado 3, +2, 3u, 2,5–4u)`);
  ok(!!DIA.preparacao && DIA.preparacao.mult === 1.25,
    `DIA.preparacao: ×${DIA.preparacao ? DIA.preparacao.mult : '?'} (esperado ×1,25)`);
  if (teste) {
    // a seção mede o desenho de Nv.1 (3 essências, 3/3 destrava a
    // preparação): as seções anteriores já entregaram sonhos demais e
    // o save pode estar em Nv.2 (4 essências) — fixar Nv.1 antes
    teste.definirNivel(1);
    const teclaPrep = codigo => (docOuvintes.keydown || []).forEach(fn => fn({ code: codigo, repeat: false, preventDefault() {} }));
    // --- cenário 1: Noite 1 → dia: 3 essências baixas, com folga ---
    teste.novaNoite(1);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    const moedasAntesEss = teste.estadoDia().saveMoedas;
    const essAntes = teste.estadoEstatisticas().essencias || 0;
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const de1 = teste.estadoDia();
    ok(!!de1 && !!de1.essencias && de1.essencias.total === 3 && de1.essencias.ativas === 3 && de1.essencias.coletadas === 0,
      `o dia nasce com 3 essências (total=${de1 && de1.essencias ? de1.essencias.total : '?'}, ativas=${de1 && de1.essencias ? de1.essencias.ativas : '?'}, coletadas=${de1 && de1.essencias ? de1.essencias.coletadas : '?'})`);
    ok(!!de1 && !!de1.essencias && de1.essencias.pos.every(p => p.baseY >= 2.5 && p.baseY <= 4),
      `as essências nascem baixas (baseY ${de1 && de1.essencias ? de1.essencias.pos.map(p => p.baseY.toFixed(1)).join(', ') : '?'}, esperado 2,5–4u)`);
    ok(!!de1 && !!de1.essencias && de1.essencias.pos.every(p => p.y >= 2.0),
      `o balanço nunca afunda a essência (y ${de1 && de1.essencias ? de1.essencias.pos.map(p => p.y.toFixed(1)).join(', ') : '?'}, piso 2,0u = base 2,5 − balanço 0,5)`);
    const casasEss = teste.estadoCasas();
    ok(!!de1 && !!de1.essencias && de1.essencias.pos.every(p => casasEss.every(c => !c.janela || Math.hypot(c.janela.x - p.x, c.janela.z - p.z) > 9)),
      'nenhuma essência nasce colada numa janela (>9u XZ de todas)');
    ok(!!de1 && !!de1.essencias && de1.essencias.pos.every(p => Math.hypot(p.x + 52, p.z + 13) > 10),
      'nenhuma essência nasce colada na Agência (>10u XZ, Agência em -52,-13)');
    ok(!!de1 && !!de1.essencias && de1.essencias.pos.every((p, i, arr) => arr.every((q, j) => i === j || Math.hypot(p.x - q.x, p.z - q.z) > 6)),
      'as essências nascem espalhadas (>6u umas das outras)');
    ok(!!de1 && !!de1.moradoresDiaPos && !!de1.essencias && de1.essencias.pos.every(p => de1.moradoresDiaPos.every(m => Math.hypot(m.x - p.x, m.z - p.z) > 8)),
      'nenhuma essência nasce colada num morador do dia (>8u XZ — a coleta não vem de brinde com o desejo)');
    ok(!!de1 && !!de1.chipDia && de1.chipDia.texto.includes('★ 0/3 essências'),
      `o chip do dia conta as essências ("${de1 && de1.chipDia ? de1.chipDia.texto : 'sem chip'}")`);
    const censoEss = teste.estadoMeshes();
    ok(!!censoEss && censoEss.total < 900, `censo do dia com as essências: total ${censoEss && censoEss.total} (< 900)`);
    ok(!!censoEss && censoEss.essencias === 6, `o censo conta 6 meshes de essência (3 × núcleo + halo, essencias=${censoEss && censoEss.essencias})`);
    // a Oficina de dia com 0/3: a seção trava, sem botão PREPARAR — e
    // abrir a Oficina congela o dia (o voo não anda atrás da tela)
    document.getElementById('btn-dia-oficina').click();
    rodarFrames(2);
    const of1 = teste.estadoDia();
    ok(!!of1 && !!of1.oficinaDia && of1.oficinaDia.visivel, '🧪 OFICINA abre a Oficina de dia');
    ok(!!of1 && of1.pausado === true, 'a Oficina aberta de dia congela o voo (pausado=true)');
    ok(teste.passo() === false, 'passo() não avança com a Oficina aberta (false)');
    ok(!!of1 && !!of1.oficinaDia && of1.oficinaDia.preparacao.includes('Colete as 3 essências') && !of1.oficinaDia.preparacao.includes('data-preparar'),
      'com 0/3 a preparação trava: a seção pede as essências, sem botão PREPARAR');
    const posOficina = teste.estadoNoite().jogadorX;
    rodarFrames(10);
    ok(teste.estadoNoite().jogadorX === posOficina, 'o jogador não se move com a Oficina aberta');
    // a tecla P não despausa com a Oficina aberta (o pausado ali é o
    // congelamento da Oficina, não a pausa)
    teclaPrep('KeyP');
    rodarFrames(2);
    ok(!!teste.estadoDia() && teste.estadoDia().pausado === true && teste.passo() === false, 'a tecla P não despausa com a Oficina aberta');
    document.getElementById('btn-oficina-voltar').click();
    rodarFrames(2);
    const of1v = teste.estadoDia();
    ok(!!of1v && !!of1v.oficinaDia && !of1v.oficinaDia.visivel, 'VOLTAR AO DIA fecha a Oficina');
    ok(!!of1v && of1v.pausado === false && teste.passo() === true, 'voltar ao dia despausa (passo() volta a avançar)');
    ok(!!of1v && of1v.barraDia === 'flex', 'a barra do dia volta depois da Oficina');
    // --- cenário 2: coletar as 3 voando até elas ---
    // (o voo até uma essência pode passar a ≤10u de um morador do dia
    // e descobrir o desejo dele no meio do caminho — o +5 de "todos os
    // desejos" e o +10 de uma história completada entram no saldo junto
    // com as essências, então a conta desconta os dois: o jogo está
    // certo, o teste é que media o saldo como proxy — flake ~2/14)
    const bonusDesejosAntes = !!(de1.desejos && de1.desejos.bonusPago);
    const histAntesEss = teste.estadoHistorias();
    const msgsEss = diarioMsg.length;
    for (let i = 0; i < 3; i++) {
      ok(teste.voarAteEssenciaDia(), `voar até a essência ${i + 1}`);
      rodarFrames(3);
    }
    const de2 = teste.estadoDia();
    const histDepoisEss = teste.estadoHistorias();
    const bonusDesejos = (de2.desejos && de2.desejos.bonusPago && !bonusDesejosAntes) ? DIA.desejos.bonusTodos : 0;
    const bonusHistorias = (histDepoisEss.completos - histAntesEss.completos) * HISTORIAS.bonusCompleta;
    ok(!!de2 && !!de2.essencias && de2.essencias.coletadas === 3 && de2.essencias.ativas === 0, 'as 3 essências foram coletadas');
    ok(!!de2 && de2.saveMoedas === moedasAntesEss + 6 + bonusDesejos + bonusHistorias, `3 essências pagam +6 ⭐ exatos (${moedasAntesEss} -> ${de2 ? de2.saveMoedas : '?'}, desejos +${bonusDesejos}, histórias +${bonusHistorias})`);
    ok(teste.estadoEstatisticas().essencias === essAntes + 3, 'a estatística soma 3 essências');
    ok(!!de2 && !!de2.chipDia && de2.chipDia.texto.includes('★ 3/3 essências'), 'o chip marca 3/3');
    ok(diarioMsg.slice(msgsEss).some(m => m.texto.includes('Todas as essências coletadas')), 'a 3ª essência avisa que dá para preparar um sonho');
    rodarFrames(30);
    ok(!!teste.estadoDia().essencias && teste.estadoDia().essencias.ativas === 0, 'sem respawn no mesmo dia (3 é o dia inteiro)');
    // --- cenário 3: preparar um sonho na Oficina de dia ---
    const tipoPrep = 'voar';
    const nvPrep = teste.estadoOficina().niveis[tipoPrep];
    const multNvPrep = [1, 1.25, 1.5][nvPrep - 1];
    ok(teste.estadoOficina().lapidado === null, 'nenhum lapidado pendente antes do teste do ganho');
    document.getElementById('btn-dia-oficina').click();
    rodarFrames(2);
    const of3 = teste.estadoDia();
    ok(!!of3 && !!of3.oficinaDia && (of3.oficinaDia.preparacao.match(/data-preparar/g) || []).length === 7,
      `com 3/3 a Oficina mostra 7 botões PREPARAR (${of3 && of3.oficinaDia ? (of3.oficinaDia.preparacao.match(/data-preparar/g) || []).length : '?'} encontrados)`);
    const rPrep = teste.prepararSonhoDia(tipoPrep);
    ok(!!rPrep && rPrep.ok === true && rPrep.tipo === tipoPrep && rPrep.noite === 2, `preparar Voar para a Noite 2 (ok=${rPrep && rPrep.ok}, noite=${rPrep && rPrep.noite})`);
    const rPrep2 = teste.prepararSonhoDia('mar');
    ok(!!rPrep2 && rPrep2.ok === false, 'um segundo preparado no mesmo dia é recusado');
    // o clique real re-renderiza a Oficina depois de preparar — o
    // gancho direto não renderiza, então o teste re-renderiza aqui
    teste.mostrarOficina('dia');
    rodarFrames(2);
    const of3b = teste.estadoDia();
    ok(!!of3b && !!of3b.preparado && of3b.preparado.tipo === tipoPrep && of3b.preparado.noite === 2, 'o preparado vive no save (tipo + noite)');
    ok(!!of3b && !!of3b.oficinaDia && of3b.oficinaDia.preparacao.includes('Voar preparado!'), 'a seção mostra o sonho preparado');
    document.getElementById('btn-oficina-voltar').click();
    rodarFrames(2);
    const of3c = teste.estadoDia();
    ok(!!of3c && !!of3c.chipDia && of3c.chipDia.texto.includes('★ Voar preparado'), `o chip do dia marca o preparado ("${of3c && of3c.chipDia ? of3c.chipDia.texto : 'sem chip'}")`);
    // --- cenário 4: o pôr-do-sol (3,5s) e a noite honra o preparado (+25% na entrega) ---
    document.getElementById('btn-dia-noite').click();
    esperarEntardecer();
    const n2p = teste.estadoNoite();
    ok(!!n2p && n2p.noite === 2, 'COMEÇAR A NOITE começa a Noite 2');
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    const alvoPrep = teste.forcarPedido(tipoPrep);
    ok(!!alvoPrep, 'pedido de Voar forçado para a entrega preparada');
    teste.recarregar();
    const ganhoSemPrep = Math.round(15 * multNvPrep);
    const ganhoPrepEsperado = Math.round(ganhoSemPrep * 1.25);
    const popAntesPrep = teste.estadoPopup().ativos;
    const entPrep = teste.entregarTipo(tipoPrep);
    ok(!!entPrep && entPrep.ganho === ganhoPrepEsperado, `entrega preparada Nv.${nvPrep} na 1ª metade: +${entPrep && entPrep.ganho} ⭐ (esperado ${ganhoPrepEsperado} = ${ganhoSemPrep} × 1,25)`);
    rodarFrames(2);
    const pqPrep = teste.estadoPopup();
    ok(!!pqPrep && pqPrep.lista.slice(popAntesPrep).some(p => p.texto.includes('★') && p.classe === 'preparado'),
      `o popup da preparada marca ★ na classe preparado (novos=${JSON.stringify(pqPrep && pqPrep.lista.slice(popAntesPrep))})`);
    ok(diarioMsg.slice(msgsEss).some(m => m.texto.includes('Sonho Preparado!')), 'a mensagem da entrega anuncia o Sonho Preparado');
    ok(!!teste.estadoResumo && teste.estadoDia().preparadoBonusNoite === ganhoPrepEsperado - ganhoSemPrep,
      `o bônus do preparado soma no contador da noite (+${teste.estadoDia().preparadoBonusNoite} ⭐, esperado ${ganhoPrepEsperado - ganhoSemPrep})`);
    // terminar a noite: o resumo conta o preparado e o preparado expira
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    const rPrepFim = teste.estadoResumo();
    ok(!!rPrepFim && rPrepFim.detalhe.includes('Sonho preparado'), `o resumo do fim de noite conta o preparado ("${rPrepFim && rPrepFim.detalhe}")`);
    ok(!!rPrepFim && rPrepFim.preparadoBonus >= ganhoPrepEsperado - ganhoSemPrep, `o resumo soma o bônus do preparado (preparadoBonus=${rPrepFim && rPrepFim.preparadoBonus}, mínimo ${ganhoPrepEsperado - ganhoSemPrep} da entrega forçada — outra entrega de Voar na mesma noite também paga o bônus)`);
    ok(!!teste.estadoDia() && teste.estadoDia().preparado === null, 'o preparado expira no fim da noite');
    // --- cenário 5: preparado de outra noite não vale ---
    teste.novaNoite(3);
    rodarFrames(3);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    teste.definirPreparadoDia('mar', 99);
    const alvoVelho = teste.forcarPedido('mar');
    ok(!!alvoVelho, 'pedido de Mar forçado para o preparado velho');
    teste.recarregar();
    const nvMar = teste.estadoOficina().niveis.mar;
    const ganhoMarEsperado = Math.round(15 * [1, 1.25, 1.5][nvMar - 1]);
    const entVelho = teste.entregarTipo('mar');
    ok(!!entVelho && entVelho.ganho === ganhoMarEsperado, `preparado de outra noite não paga bônus (+${entVelho && entVelho.ganho} ⭐, esperado ${ganhoMarEsperado} sem ×1,25)`);
    teste.definirPreparadoDia(null);
    // a ajuda e as estatísticas citam a preparação; o CSS tem os popups
    const htmlPrep = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
    ok(htmlPrep.includes('Preparação da manhã') && htmlPrep.includes('btn-dia-oficina') && htmlPrep.includes('oficina-preparacao') && htmlPrep.includes('estat-essencias'), 'a ajuda, a barra do dia, a Oficina e as estatísticas citam a preparação');
    const cssPrep = fs.readFileSync(path.join(BASE, 'style.css'), 'utf-8');
    ok(cssPrep.includes('.popup-pontos.essencia') && cssPrep.includes('.popup-pontos.preparado') && cssPrep.includes('#dia-barra') && cssPrep.includes('flex-wrap: wrap'), 'o CSS tem os popups da essência/preparada e a barra do dia com quebra de linha');
    // os standalones carregam a preparação
    const stPrep = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
    const stPrepOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
    ok(stPrep.includes('nascerEssenciasDia') && stPrep.includes('prepararSonhoDia') && stPrep.includes('mult: 1.25'),
      'standalone.html com as essências e a preparação');
    ok(stPrepOff.includes('nascerEssenciasDia') && stPrepOff.includes('prepararSonhoDia') && stPrepOff.includes('mult: 1.25'),
      'standalone-offline.html com as essências e a preparação');
    // estado limpo no fim da seção: o menu, sem temporizador pendente
    teste.voltarMenu();
    rodarFrames(3);
  }
}

// 🪟 Janelas vivas — a rotina na janela (Evolução Definitiva, Fase 2,
// fatia 1, 2026-12-08): a silhueta do morador na janela de cima conta
// a rotina da casa — acordada esperando o sonho enquanto o pedido está
// pendente, dormindo depois da entrega (com um "Z" subindo de tempos
// em tempos). O aceno continua sendo o momento do agradecimento; a
// silhueta é o estado, não o momento — e o bairro adormece casa a casa
// conforme o jogador trabalha.
ok(!!JANELA_ROTINA && JANELA_ROTINA.cor === '#232c4a' && JANELA_ROTINA.corZ === '#cfe6ff'
  && JANELA_ROTINA.intervaloZ === 4 && JANELA_ROTINA.duracaoZ === 2.5
  && JANELA_ROTINA.subidaZ === 1.1 && JANELA_ROTINA.afastamento === 0.18
  && JANELA_ROTINA.larguraAcordado === 0.95 && JANELA_ROTINA.alturaAcordado === 1.5
  && JANELA_ROTINA.larguraDormindo === 1.35 && JANELA_ROTINA.alturaDormindo === 0.62,
  `JANELA_ROTINA: cor ${JANELA_ROTINA && JANELA_ROTINA.cor}, Z ${JANELA_ROTINA && JANELA_ROTINA.corZ}, intervalo ${JANELA_ROTINA && JANELA_ROTINA.intervaloZ}s, subida ${JANELA_ROTINA && JANELA_ROTINA.subidaZ}u (esperado #232c4a, #cfe6ff, 4, 1.1)`);
if (teste) {
  // --- cenário 1: Noite 1 fresca — casa com pedido espera, sem pedido não mostra ninguém ---
  teste.novaNoite(1);
  rodarFrames(5);
  const r0 = teste.estadoRotinaJanelas();
  ok(!!r0 && r0.casas.length === 8, `rotina: ${r0 && r0.casas.length} casas (esperado 8)`);
  const comPedido0 = r0.casas.filter(c => c.pedido);
  // 🕰️ o noturno com pedido pendente está 'trabalhando', não
  // 'esperando' — os dois contam como casa acordada na janela
  const esperando0 = r0.casas.filter(c => c.estado === 'esperando' || c.estado === 'trabalhando');
  const nenhum0 = r0.casas.filter(c => c.estado === 'nenhum');
  ok(comPedido0.length > 0 && esperando0.length === comPedido0.length,
    `casas com pedido esperam ou trabalham: ${esperando0.length}/${comPedido0.length} com pedido em 'esperando' ou 'trabalhando'`);
  ok(nenhum0.length === 8 - comPedido0.length && nenhum0.every(c => !c.acordado.visivel && !c.dormindo.visivel && !c.z.visivel),
    `casas sem pedido sem silhueta: ${nenhum0.length} em 'nenhum', todas escondidas (esperado ${8 - comPedido0.length})`);
  // geometria da silhueta acordada: janela de cima da esquerda, fora do
  // vidro (+0,18 — fora da cruzeta a +0,13, dentro do plano do morador
  // a +0,30), escala da config, ordem de leitura 10 sem escrever profundidade.
  // (A casa de medida é a primeira com pedido — mesmo com a rotina
  // desligada ela existe, e é a visibilidade que prova o comportamento.)
  const esp0 = esperando0[0] || r0.casas.find(c => c.pedido) || r0.casas[0];
  ok(!!esp0 && esp0.acordado.visivel === true,
    `casa esperando mostra a silhueta acordada (visível=${esp0 && esp0.acordado.visivel})`);
  const wx0 = esp0.largura / 2 - 2.1;
  ok(Math.abs(esp0.acordado.x - (-wx0)) < 0.01 && Math.abs(esp0.acordado.z - esp0.frente * 4.18) < 0.01
    && Math.abs(esp0.acordado.y - (esp0.altura - 1.6 + 0.05)) <= 0.031,
    `silhueta acordada na janela de cima da esquerda (x=${esp0.acordado.x.toFixed(2)} vs ${(-wx0).toFixed(2)}, z=${esp0.acordado.z.toFixed(2)} vs ${(esp0.frente * 4.18).toFixed(2)}, y=${esp0.acordado.y.toFixed(2)})`);
  ok(Math.abs(esp0.acordado.escalaX - JANELA_ROTINA.larguraAcordado) < 0.01
    && Math.abs(esp0.acordado.escalaY - JANELA_ROTINA.alturaAcordado) < 0.01,
    `escala da silhueta acordada ${esp0.acordado.escalaX.toFixed(2)}x${esp0.acordado.escalaY.toFixed(2)} (esperado ${JANELA_ROTINA.larguraAcordado}x${JANELA_ROTINA.alturaAcordado})`);
  ok(esp0.acordado.ordem === 10 && esp0.acordado.depthWrite === false
    && esp0.dormindo.ordem === 10 && esp0.z.ordem === 10,
    `silhuetas com ordem de leitura 10 e sem escrever profundidade (ordem=${esp0.acordado.ordem}, depthWrite=${esp0.acordado.depthWrite})`);
  ok(esp0.dormindo.visivel === false && esp0.z.visivel === false,
    'casa esperando não mostra a silhueta dormindo nem o Z');
  // a respiração mexe: o y do acordado varia ao longo de 60 quadros
  let yMinR = Infinity, yMaxR = -Infinity;
  for (let k = 0; k < 6; k++) {
    rodarFrames(10);
    const yk = teste.estadoRotinaJanelas().casas[esp0.casa].acordado.y;
    if (yk < yMinR) yMinR = yk;
    if (yk > yMaxR) yMaxR = yk;
  }
  ok(yMaxR - yMinR > 0.01, `silhueta acordada respira (y ${yMinR.toFixed(3)}..${yMaxR.toFixed(3)}, faixa > 0,01)`);
  // 0 meshes novas: as silhuetas são sprites (não contam no censo) — o
  // contador de meshes das casas segue na faixa de antes (460–480); se
  // os 24 sprites fossem meshes, as casas marcariam 494
  const cenRot = teste.estadoMeshes();
  ok(!!cenRot && cenRot.casas >= 460 && cenRot.casas <= 480,
    `casas no censo com as silhuetas: ${cenRot && cenRot.casas} meshes (faixa 460–480 — 0 meshes novas)`);
  ok(!!cenRot && cenRot.total < 900, `censo Noite 1 com a rotina: total ${cenRot && cenRot.total} (< 900)`);
  // --- cenário 2: entregar — o aceno esconde as silhuetas, depois a casa dorme ---
  const ent0 = teste.entregarTipo(esp0.pedido);
  ok(!!ent0 && ent0.ganho !== null, `entrega do tipo ${esp0.pedido} valeu +${ent0 && ent0.ganho} ⭐`);
  rodarFrames(2);
  const casaOnda = teste.estadoMorador().casa;
  ok(teste.estadoMorador().ativo && casaOnda !== null, `o morador acena na casa entregue (casa=${casaOnda})`);
  const rOnda = teste.estadoRotinaJanelas().casas[casaOnda];
  ok(!!rOnda && !rOnda.acordado.visivel && !rOnda.dormindo.visivel && !rOnda.z.visivel,
    'durante o aceno as silhuetas somem (o aceno é o momento, a silhueta é o estado)');
  for (let i = 0; i < 40 && teste.estadoMorador().ativo; i++) rodarFrames(10);
  ok(!teste.estadoMorador().ativo, 'o aceno terminou');
  const rDorme = teste.estadoRotinaJanelas().casas[casaOnda];
  ok(!!rDorme && rDorme.estado === 'dormindo' && rDorme.dormindo.visivel && !rDorme.acordado.visivel,
    `depois do aceno a casa dorme (estado=${rDorme && rDorme.estado}, dormindo visível, acordado escondido)`);
  ok(Math.abs(rDorme.dormindo.escalaX - JANELA_ROTINA.larguraDormindo) < 0.01
    && Math.abs(rDorme.dormindo.escalaY - JANELA_ROTINA.alturaDormindo) < 0.01
    && Math.abs(rDorme.dormindo.y - (rDorme.altura - 1.6 - 0.3)) < 0.01,
    `silhueta dormindo deitada na metade de baixo da janela (${rDorme.dormindo.escalaX.toFixed(2)}x${rDorme.dormindo.escalaY.toFixed(2)}, y=${rDorme.dormindo.y.toFixed(2)})`);
  // o "Z": sobe, some em fade e recomeça — 5s de amostras cobrem um ciclo inteiro (4s)
  let zVisto = false, zYMin = Infinity, zYMax = -Infinity, zOpBaixa = false, zReiniciou = false, zYAnt = null;
  for (let k = 0; k < 30; k++) {
    rodarFrames(10);
    const zk = teste.estadoRotinaJanelas().casas[casaOnda].z;
    if (zk.visivel) {
      zVisto = true;
      if (zk.y < zYMin) zYMin = zk.y;
      if (zk.y > zYMax) zYMax = zk.y;
      if (zk.opacidade < 0.5) zOpBaixa = true;
      // o último y visível NÃO zera no intervalo invisível: é ele que
      // prova o reinício, quando o Z novo nasce mais baixo que o fim
      // do anterior (se zerasse no gap, a comparação nunca rodaria)
      if (zYAnt !== null && zk.y < zYAnt - 0.3) zReiniciou = true;
      zYAnt = zk.y;
    }
  }
  ok(zVisto && zYMax - zYMin > 0.5, `o Z sobe da janela (y ${zYMin.toFixed(2)}..${zYMax.toFixed(2)}, subida > 0,5)`);
  ok(zOpBaixa, 'o Z some em fade (opacidade < 0,5 numa amostra)');
  ok(zReiniciou, 'o Z recomeça depois de sumir (um novo Z nasce mais baixo)');
  // a pausa congela o relógio do Z (o atualizarRotinaJanelas não roda parado)
  const zTAntes = teste.estadoRotinaJanelas().casas[casaOnda].zT;
  elementos['btn-pausa'].onclick();
  rodarFrames(10);
  const zTPausa = teste.estadoRotinaJanelas().casas[casaOnda].zT;
  ok(zTPausa === zTAntes, `Z congelado na pausa (zT ${zTAntes} -> ${zTPausa})`);
  elementos['btn-pausa-continuar'].onclick();
  rodarFrames(2);
  ok(teste.estadoRotinaJanelas().casas[casaOnda].zT > zTAntes, 'o Z volta a andar ao retomar');
  // --- cenário 3: menu esconde tudo; Noite 2 nasce limpa ---
  teste.voltarMenu();
  rodarFrames(3);
  const rMenu = teste.estadoRotinaJanelas();
  ok(!!rMenu && rMenu.casas.every(c => !c.acordado.visivel && !c.dormindo.visivel && !c.z.visivel && c.estado === 'nenhum'),
    'no menu nenhuma silhueta fica na janela');
  teste.novaNoite(2);
  rodarFrames(5);
  const r2 = teste.estadoRotinaJanelas();
  const comPedido2 = r2.casas.filter(c => c.pedido);
  ok(comPedido2.length > 0 && r2.casas.filter(c => c.estado === 'esperando' || c.estado === 'trabalhando').length === comPedido2.length
    && r2.casas.filter(c => c.estado === 'dormindo').length === 0,
    `Noite 2 nasce limpa: ${r2.casas.filter(c => c.estado === 'esperando' || c.estado === 'trabalhando').length} esperando/trabalhando, 0 dormindo`);
  // --- cenário 4: o dia tem rotina na janela — do outro lado: o
  // noturno dorme nela (com o "Z") e o morador do dia não mostra
  // ninguém (está no jardim, não na janela) ---
  teste.novaNoite(1);
  rodarFrames(5);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  const dRot = teste.estadoDia();
  ok(!!dRot && dRot.botaoDia === 'block', 'vitória da Noite 1 oferece VER O DIA');
  const msgsRot = diarioMsg.length;
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  // a mensagem da manhã conta por que o dorminhoco dorme de dia
  ok(diarioMsg.slice(msgsRot).some(m => m.texto.includes('trabalha à noite')),
    `a manhã explica o turno (\"${(diarioMsg.slice(msgsRot).find(m => m.texto.includes('trabalha à noite')) || {}).texto || 'nenhuma'}\")`);
  const rDia = teste.estadoRotinaJanelas();
  const dDia = teste.estadoDia();
  const noturnosDia = rDia.casas.filter(c => (MORADORES[c.casa] || {}).turno === 'noite');
  const diurnosDia = rDia.casas.filter(c => (MORADORES[c.casa] || {}).turno !== 'noite');
  ok(!!teste.estadoDia().emDia && !!rDia && noturnosDia.length === 3
    && noturnosDia.every(c => c.estado === 'dormindo' && c.dormindo.visivel && !c.acordado.visivel),
    `de dia os 3 noturnos dormem na janela (${noturnosDia.filter(c => c.estado === 'dormindo').length}/3 em 'dormindo', dormindo visível)`);
  ok(!!rDia && diurnosDia.every(c => c.estado === 'nenhum' && !c.acordado.visivel && !c.dormindo.visivel && !c.z.visivel),
    'de dia nenhum morador do dia mostra silhueta na janela');
  // o dorminhoco é um noturno — e os desejos são só de moradores do dia
  ok(!!dDia && !!dDia.dorminhoco && (MORADORES[dDia.dorminhoco.casa] || {}).turno === 'noite',
    `o dorminhoco é um noturno (casa=${dDia && dDia.dorminhoco ? dDia.dorminhoco.casa : '?'}, ${(MORADORES[dDia && dDia.dorminhoco ? dDia.dorminhoco.casa : 0] || {}).nome})`);
  ok(!!dDia && !!dDia.desejos && dDia.desejos.lista.every(d => (MORADORES[d.casa] || {}).turno !== 'noite'),
    'os desejos são só de moradores do dia (o noturno não está no jardim)');
  // o "Z" do dia: sobe da janela do noturno como à noite (5s de
  // amostras cobrem um ciclo inteiro de 4s)
  let zDiaVisto = false;
  for (let k = 0; k < 30; k++) {
    rodarFrames(10);
    if (teste.estadoRotinaJanelas().casas[noturnosDia[0].casa].z.visivel) { zDiaVisto = true; break; }
  }
  ok(zDiaVisto, 'o Z sobe da janela do noturno de dia também');
  // entregar ao dorminhoco acorda ele de verdade: a janela dele fica
  // vazia (ele agradeceu e está acordado) e os outros noturnos seguem
  // dormindo — a entrega do dia agora se lê no mundo
  teste.voarAteAgencia();
  rodarFrames(3);
  ok(teste.carregarMochila() === 1, 'a recarga do dia carrega o sonho do dorminhoco');
  teste.voarAteDorminhoco();
  rodarFrames(3);
  ok(!!teste.estadoDia().dicaEntregar && teste.estadoDia().dicaEntregar.texto === '💤 ENTREGAR',
    'com o sonho, a dica convida a entregar ao dorminhoco');
  document.getElementById('btn-entregar').click();
  rodarFrames(3);
  const dDiaEnt = teste.estadoDia();
  ok(!!dDiaEnt && !!dDiaEnt.dorminhoco && dDiaEnt.dorminhoco.entregue, 'o dorminhoco acordou com a entrega');
  for (let i = 0; i < 40 && teste.estadoMorador().ativo; i++) rodarFrames(10);
  ok(!teste.estadoMorador().ativo, 'o aceno do dorminhoco terminou');
  const rDiaAcordado = teste.estadoRotinaJanelas();
  const casaDor = dDiaEnt.dorminhoco.casa;
  ok(!!rDiaAcordado && rDiaAcordado.casas[casaDor].estado === 'nenhum' && !rDiaAcordado.casas[casaDor].dormindo.visivel && !rDiaAcordado.casas[casaDor].z.visivel,
    'depois da entrega a janela do dorminhoco fica vazia (ele acordou)');
  ok(!!rDiaAcordado && rDiaAcordado.casas.filter(c => (MORADORES[c.casa] || {}).turno === 'noite' && c.casa !== casaDor).every(c => c.estado === 'dormindo'),
    'os outros noturnos seguem dormindo na janela');
  // a ajuda explica a rotina; os standalones carregam a rotina
  const htmlRot = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlRot.includes('Janelas com vida'), 'a ajuda explica as janelas com vida');
  const stRot = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stRotOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stRot.includes('criarTexturaSilhuetaAcordado') && stRot.includes('atualizarRotinaJanelas') && stRot.includes('JANELA_ROTINA'),
    'standalone.html com as silhuetas e a rotina');
  ok(stRotOff.includes('criarTexturaSilhuetaAcordado') && stRotOff.includes('atualizarRotinaJanelas') && stRotOff.includes('JANELA_ROTINA'),
    'standalone-offline.html com as silhuetas e a rotina');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 🕰️ Rotinas com horários — Fase 2, fatia 2 (2026-12-08) ----------
// Cada morador tem um turno: 5 trabalham de dia e dormem à noite; 3
// (Luna, Seu Zé e Beto) trabalham à noite e dormem de dia. À noite, o
// noturno com pedido pendente trabalha na janela (sentado, com a
// lamparina) em vez de esperar em pé; de dia, ele dorme na janela (com
// o "Z"); o dorminhoco é sempre um noturno e os desejos são sempre de
// moradores do dia. 0 meshes e 0 sprites novas — a textura trabalhando
// só troca a do acordado nas 3 casas noturnas, então o censo não muda.
{
  ok(MORADORES.length === 8 && MORADORES.filter(m => m.turno === 'noite').length === 3
    && MORADORES.filter(m => m.turno === 'dia').length === 5,
    `3 noturnos e 5 do dia (${MORADORES.map(m => m.curto + ':' + m.turno).join(' ')})`);
  ok(['Beto', 'Seu Zé', 'Luna'].every(n => { const m = MORADORES.find(x => x.nome === n); return m && m.turno === 'noite' && !!m.trabalho; })
    && MORADORES.filter(m => m.turno === 'dia').every(m => !m.trabalho),
    `os noturnos são Beto, Seu Zé e Luna, cada um com o trabalho dele (${MORADORES.filter(m => m.turno === 'noite').map(m => m.nome + ': ' + m.trabalho).join(' · ')})`);
  if (teste) {
    // --- cenário 1: Noite 2 (5 pedidos, casas 0–4) — o Beto trabalha na janela ---
    teste.novaNoite(2);
    rodarFrames(5);
    const rT = teste.estadoRotinaJanelas();
    const beto = rT.casas[3];
    const dia = rT.casas.find(c => c.pedido && (MORADORES[c.casa] || {}).turno === 'dia');
    ok(!!beto && beto.pedido && beto.estado === 'trabalhando' && beto.acordado.visivel && beto.trabalhando === true && !beto.dormindo.visivel,
      `o Beto trabalha na janela (estado=${beto && beto.estado}, acordado visível, trabalhando=${beto && beto.trabalhando})`);
    ok(!!dia && dia.estado === 'esperando' && dia.acordado.visivel && dia.trabalhando === false,
      `o morador do dia espera em pé (casa=${dia && dia.casa}, estado=${dia && dia.estado}, trabalhando=${dia && dia.trabalhando})`);
    ok(rT.casas.filter(c => c.pedido).every(c => c.estado === 'esperando' || c.estado === 'trabalhando')
      && rT.casas.filter(c => c.estado === 'trabalhando').length === rT.casas.filter(c => c.pedido && (MORADORES[c.casa] || {}).turno === 'noite').length,
      'toda casa com pedido mostra o estado do turno dela (esperando de dia, trabalhando de noite)');
    // a textura trabalhando não soma nada ao censo: o sprite é o mesmo,
    // só o mapa dele muda — e a Noite 2 segue abaixo do teto
    const cenT = teste.estadoMeshes();
    ok(!!cenT && cenT.total < 900, `censo Noite 2 com o noturno trabalhando: total ${cenT && cenT.total} (< 900)`);
    // --- cenário 2: entregar ao Beto — depois do aceno ele dorme como todo mundo ---
    // (a mochila nível 1 carrega 3 sonhos e o Beto é a 4ª casa com
    // pedido — o tipo dele só entra na mochila depois de entregar as 3
    // primeiras, o mesmo padrão das outras seções da Noite 2)
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    const entB = teste.entregarTipo(beto.pedido);
    ok(!!entB && entB.ganho !== null, `entrega ao Beto valeu +${entB && entB.ganho} ⭐`);
    rodarFrames(2);
    ok(teste.estadoMorador().ativo && teste.estadoMorador().casa === 3, 'o Beto acena na janela dele');
    for (let i = 0; i < 40 && teste.estadoMorador().ativo; i++) rodarFrames(10);
    ok(!teste.estadoMorador().ativo, 'o aceno do Beto terminou');
    const rBeto = teste.estadoRotinaJanelas().casas[3];
    ok(!!rBeto && rBeto.estado === 'dormindo' && rBeto.dormindo.visivel && !rBeto.acordado.visivel,
      'depois da entrega o noturno dorme como todo mundo (o sonho funciona nele também)');
    // --- cenário 3: o sorteio do dia nunca erra o turno (30 sorteios) ---
    // (o sorteio usa Math.random — 30 rodadas cobrem as combinações sem
    // depender de sorte: o dorminhoco tem 3 casas possíveis e os desejos
    // 4–5, então um filtro errado apareceria em poucas rodadas)
    let dormErr = 0, desErr = 0;
    for (let k = 0; k < 30; k++) {
      teste.novaNoite(1);
      rodarFrames(2);
      teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
      for (let j = 0; j < 3; j++) { teste.entregarPrimeira(); rodarFrames(2); }
      esperarFimNoite();
      teste.moverJogador(0, 12, 0);
      document.getElementById('btn-fim-dia').click();
      rodarFrames(3);
      const dd = teste.estadoDia();
      if (!dd || !dd.dorminhoco || (MORADORES[dd.dorminhoco.casa] || {}).turno !== 'noite') dormErr++;
      if (!dd || !dd.desejos || !dd.desejos.lista.every(d => (MORADORES[d.casa] || {}).turno !== 'noite')) desErr++;
      document.getElementById('btn-dia-menu').click();
      rodarFrames(3);
    }
    ok(dormErr === 0, `o dorminhoco foi noturno em 30/30 dias (${dormErr} erros)`);
    ok(desErr === 0, `os desejos foram só do dia em 30/30 dias (${desErr} erros)`);
  }
  // a ajuda explica os turnos; os standalones carregam a textura nova
  const htmlTurno = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlTurno.includes('Quem trabalha à noite dorme de dia'), 'a ajuda explica os turnos');
  ok(htmlTurno.includes('Dorminhoco diurno: de dia, um dos moradores que trabalham à noite'), 'a ajuda diz que o dorminhoco é um noturno');
  const stTurno = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stTurnoOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stTurno.includes('criarTexturaSilhuetaTrabalhando') && stTurno.includes("'trabalhando'"), 'standalone.html com a silhueta trabalhando');
  ok(stTurnoOff.includes('criarTexturaSilhuetaTrabalhando') && stTurnoOff.includes("'trabalhando'"), 'standalone-offline.html com a silhueta trabalhando');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 📖 Histórias dos moradores — Fase 2, fatia 3 (2026-12-08) ----------
// Cada morador tem 3 capítulos curtos, contados em ordem — quem ele é, o
// que ele sonha, o que mudou desde que os sonhos chegam. A entrega
// noturna na casa dele, a descoberta do desejo dele de dia e a entrega
// ao dorminhoco revelam o próximo capítulo; o anúncio é uma linha curta
// na mensagem e o texto completo vive no cartão 📖 HISTÓRIAS do menu.
// Completar os 3 capítulos de um morador paga +10 ⭐ uma só vez.
{
  ok(!!HISTORIAS && HISTORIAS.capitulosPorMorador === 3 && HISTORIAS.bonusCompleta === 10,
    `HISTORIAS: ${HISTORIAS ? HISTORIAS.capitulosPorMorador : '?'} capítulos por morador, +${HISTORIAS ? HISTORIAS.bonusCompleta : '?'} ⭐ ao completar (esperado 3 e 10)`);
  ok(!!Historias, 'módulo Historias existe (historias.js)');
  ok(MORADORES.length === 8 && MORADORES.every(m => Array.isArray(m.historia) && m.historia.length === 3
    && m.historia.every(t => typeof t === 'string' && t.length >= 40)),
    'os 8 moradores têm 3 capítulos cada (textos com pelo menos 40 caracteres)');
  ok(MORADORES.every(m => m.historia.every(t => !/[<>]/.test(t) && !t.includes('&'))),
    'nenhum capítulo tem <, > ou & (o painel monta HTML com o texto)');
  ok(MORADORES.every(m => new Set(m.historia).size === 3),
    'os 3 capítulos de cada morador são diferentes entre si');
  ok(MORADORES.every(m => !/sei quem traz/i.test(m.historia[2]) && !/é o entregador/i.test(m.historia[2])),
    'o capítulo 3 nunca revela o entregador (o mistério continua)');
  if (teste) {
    // --- cenário 1: a entrega noturna revela o capítulo 1 ---
    teste.zerarHistorias();
    const h0 = teste.estadoHistorias();
    ok(!!h0 && h0.descobertos === 0 && h0.total === 24 && h0.completos === 0 && h0.moradores === 8,
      `começa vazio: 0/24 capítulos, 0/8 completas (descobertos=${h0 && h0.descobertos})`);
    teste.novaNoite(1);
    rodarFrames(5);
    teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
    const msgsH1 = diarioMsg.length;
    const moedasH1 = teste.moedas();
    const entH1 = teste.entregarPrimeira();
    rodarFrames(2);
    ok(!!entH1 && entH1.ganho !== null, `a entrega valeu +${entH1 && entH1.ganho} ⭐`);
    const h1 = teste.estadoHistorias();
    const revelado = h1 && h1.porMorador.find(p => p.descobertos === 1);
    ok(!!h1 && h1.descobertos === 1 && !!revelado, `a 1ª entrega revela 1 capítulo (descobertos=${h1 && h1.descobertos})`);
    ok(!!revelado && revelado.textos[0] === MORADORES[revelado.indice].historia[0],
      `o texto revelado é o capítulo 1 dele (${revelado ? revelado.nome : 'ninguém'})`);
    ok(!!revelado && diarioMsg.slice(msgsH1).some(m => m.texto.includes(`História de ${revelado.nome} (1/3)`)),
      `a mensagem anuncia o capítulo ("${(diarioMsg.slice(msgsH1).find(m => m.texto.includes('História de')) || {}).texto || 'nenhuma'}")`);
    ok(teste.moedas() === moedasH1 + entH1.ganho, `o capítulo 1 não paga bônus (${moedasH1} -> ${teste.moedas()}, ganho ${entH1.ganho})`);
    // --- cenário 2: completar pelo gancho paga +10 uma só vez ---
    // (idxH = -1 se nada foi revelado no cenário 1: os checks falham
    // sem quebrar a execução — é o que a prova de sensibilidade mede)
    const idxH = revelado ? revelado.indice : -1;
    const moedasH2 = teste.moedas();
    const rH2 = teste.revelarHistoria(idxH);
    ok(!!rH2 && rH2.novo && rH2.capitulo === 2 && !rH2.completo && rH2.recompensa === 0,
      `o 2º capítulo revela sem bônus (capítulo=${rH2 && rH2.capitulo})`);
    const rH3 = teste.revelarHistoria(idxH);
    ok(!!rH3 && rH3.novo && rH3.capitulo === 3 && rH3.completo && rH3.recompensa === 10,
      `o 3º capítulo completa e paga +10 ⭐ (recompensa=${rH3 && rH3.recompensa})`);
    ok(teste.moedas() === moedasH2 + 10, `+10 ⭐ exatos (${moedasH2} -> ${teste.moedas()})`);
    const rH4 = teste.revelarHistoria(idxH);
    ok(!!rH4 && !rH4.novo && rH4.capitulo === 3 && rH4.completo && rH4.recompensa === 0,
      'a 4ª revelação não revela nada (história completa é idempotente)');
    ok(teste.moedas() === moedasH2 + 10, 'o bônus não paga duas vezes');
    const h2 = teste.estadoHistorias();
    ok(!!h2 && h2.descobertos === 3 && h2.completos === 1 && (h2.porMorador[idxH] || {}).recompensaPaga === true,
      `3/24 capítulos, 1/8 completas, recompensa marcada (completos=${h2 && h2.completos})`);
    ok(idxH >= 0 && !!h2 && ((h2.porMorador[idxH] || {}).textos || [])[2] === (MORADORES[idxH] || {}).historia?.[2],
      'o capítulo 3 guardado é o texto certo dele');
    ok(!!h2 && h2.ultima && h2.ultima.morador === idxH && h2.ultima.capitulo === 3,
      'a última revelação fica guardada (para o painel marcar o novo)');
    // --- cenário 3: o painel do menu mostra o texto e tranca o que falta ---
    teste.mostrarHistoriasMenu();
    const htmlHist = document.getElementById('historias-menu').innerHTML;
    ok(htmlHist.includes('HISTÓRIAS DOS MORADORES'), 'o cartão tem o título');
    ok(htmlHist.includes('3/24 capítulos') && htmlHist.includes('1/8 histórias completas'),
      `o cabeçalho conta o progresso ("${(htmlHist.match(/\d+\/24 capítulos/) || ['?'])[0]}")`);
    ok(idxH >= 0 && htmlHist.includes(MORADORES[idxH].historia[2]), 'o capítulo 3 revelado aparece no painel');
    ok(htmlHist.includes('★ NOVO'), 'o capítulo novo vem marcado com a tag NOVO');
    ok(htmlHist.includes('🔒 1. ???'), 'os capítulos que faltam vêm trancados com ???');
    // as estatísticas contam as histórias (a tela é preenchida pelo clique)
    document.getElementById('btn-estatisticas').click();
    rodarFrames(2);
    ok(document.getElementById('estat-historias').textContent === '1 / 8',
      `estatística de histórias: "${document.getElementById('estat-historias').textContent}" (esperado "1 / 8")`);
    ok(document.getElementById('estat-capitulos').textContent === '3 / 24',
      `estatística de capítulos: "${document.getElementById('estat-capitulos').textContent}" (esperado "3 / 24")`);
    document.getElementById('btn-estatisticas-voltar').click();
    rodarFrames(2);
    // --- cenário 4: o desejo do dia revela o capítulo dele ---
    // (zera de novo para o morador do desejo começar do 0 — o cenário 2
    // pode ter completado justo ele; termina a Noite 1 e entra no dia)
    teste.zerarHistorias();
    for (let k = 0; k < 2; k++) { teste.entregarPrimeira(); rodarFrames(2); }
    esperarFimNoite();
    teste.moverJogador(0, 12, 0);
    document.getElementById('btn-fim-dia').click();
    rodarFrames(3);
    const diaH = teste.estadoDia();
    const casaDesejo = diaH.desejos.lista[0].casa;
    const nomeDesejo = MORADORES[casaDesejo].nome;
    const capsAntes = teste.estadoHistorias().porMorador[casaDesejo].descobertos;
    const msgsH4 = diarioMsg.length;
    const posH = diaH.moradoresDiaPos[0];
    teste.moverJogador(posH.x, 12, posH.z);
    rodarFrames(3);
    const diaH2 = teste.estadoDia();
    ok(!!diaH2 && !!diaH2.desejos && diaH2.desejos.descobertos === 1, 'o desejo foi descoberto');
    ok(teste.estadoHistorias().porMorador[casaDesejo].descobertos === capsAntes + 1,
      `descobrir o desejo revela 1 capítulo dele (${nomeDesejo}: ${capsAntes} -> ${capsAntes + 1})`);
    ok(diarioMsg.slice(msgsH4).some(m => m.texto.includes(`História de ${nomeDesejo}`)),
      'a mensagem do desejo anuncia a história também');
    // --- cenário 5: a entrega ao dorminhoco revela o capítulo dele ---
    // (o dorminhoco é sempre um noturno e o desejo é sempre do dia, então
    // são moradores diferentes — o antes dele é 0 depois do zerado)
    const diaH3 = teste.estadoDia();
    const casaDorm = diaH3.dorminhoco.casa;
    const nomeDorm = MORADORES[casaDorm].nome;
    const capsDormAntes = teste.estadoHistorias().porMorador[casaDorm].descobertos;
    const msgsH5 = diarioMsg.length;
    teste.voarAteDorminhoco();
    rodarFrames(3);
    teste.voarAteAgencia();
    rodarFrames(3);
    teste.carregarMochila();
    teste.voarAteDorminhoco();
    rodarFrames(3);
    document.getElementById('btn-entregar').click();
    rodarFrames(3);
    const diaH4 = teste.estadoDia();
    ok(!!diaH4 && !!diaH4.dorminhoco && diaH4.dorminhoco.entregue, 'o dorminhoco acordou');
    ok(teste.estadoHistorias().porMorador[casaDorm].descobertos === capsDormAntes + 1,
      `acordar o dorminhoco revela 1 capítulo dele (${nomeDorm}: ${capsDormAntes} -> ${capsDormAntes + 1})`);
    ok(diarioMsg.slice(msgsH5).some(m => m.texto.includes(`História de ${nomeDorm}`)),
      'a mensagem do dorminhoco anuncia a história também');
  }
  // --- migração: save antigo sem historias carrega vazio, sem tocar no resto ---
  const salvoAntigo = Save.padrao();
  delete salvoAntigo.historias;
  salvoAntigo.moedas = 123;
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify(salvoAntigo));
  const migrado = Save.load();
  ok(!!migrado.historias && !!migrado.historias.caps && Object.keys(migrado.historias.caps).length === 0
    && migrado.historias.ultima === null,
    'save antigo sem historias migra para vazio (caps vazio, ultima null)');
  ok(migrado.moedas === 123, 'a migração não toca no resto do save (moedas 123)');
  if (teste) teste.darMoedas(0); // devolve o save de verdade do jogo para o localStorage
  // a ajuda explica as histórias; os standalones carregam o módulo
  const htmlHist2 = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlHist2.includes('Histórias dos moradores: cada entrega revela um capítulo'),
    'a ajuda explica as histórias dos moradores');
  ok(htmlHist2.includes('id="historias-menu"') && htmlHist2.includes('id="estat-historias"')
    && htmlHist2.includes('id="estat-capitulos"') && htmlHist2.includes('js/historias.js'),
    'index.html com o cartão, as estatísticas e o script das histórias');
  const stHist = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stHistOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stHist.includes('Historias.revelar') && stHist.includes('bonusCompleta: 10'),
    'standalone.html com as histórias');
  ok(stHistOff.includes('Historias.revelar') && stHistOff.includes('bonusCompleta: 10'),
    'standalone-offline.html com as histórias');
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

{
  // --- 📈 Nível de Entregador (Evolução Definitiva, Fase 4, fatia 1,
  // 2026-12-08): XP por tudo o que o jogador já faz, curva 50×L, teto
  // no Nv.10 e 5 desbloqueios reais. O nível nunca paga ⭐ (os Títulos
  // já fazem isso) — paga desbloqueios.
  // config
  ok(!!NIVEL && NIVEL.maximo === 10 && NIVEL.xpPorNivel === 50,
    `NIVEL: maximo=${NIVEL && NIVEL.maximo}, xpPorNivel=${NIVEL && NIVEL.xpPorNivel} (esperado 10 e 50)`);
  ok(!!NIVEL && NIVEL.xp.entrega === 10 && NIVEL.xp.especial === 5 && NIVEL.xp.cadeia === 2
    && NIVEL.xp.dourado === 10 && NIVEL.xp.relampago === 5 && NIVEL.xp.dorminhoco === 10
    && NIVEL.xp.segredo === 5 && NIVEL.xp.meteoro === 3 && NIVEL.xp.essencia === 2
    && NIVEL.xp.investida === 5 && NIVEL.xp.historia === 10 && NIVEL.xp.desafio === 25,
    `NIVEL.xp: entrega=${NIVEL && NIVEL.xp.entrega}, especial=${NIVEL && NIVEL.xp.especial}, cadeia=${NIVEL && NIVEL.xp.cadeia}, dourado=${NIVEL && NIVEL.xp.dourado}, relampago=${NIVEL && NIVEL.xp.relampago}, dorminhoco=${NIVEL && NIVEL.xp.dorminhoco}, segredo=${NIVEL && NIVEL.xp.segredo}, meteoro=${NIVEL && NIVEL.xp.meteoro}, essencia=${NIVEL && NIVEL.xp.essencia}, investida=${NIVEL && NIVEL.xp.investida}, historia=${NIVEL && NIVEL.xp.historia}, desafio=${NIVEL && NIVEL.xp.desafio}`);
  ok(!!NIVEL && NIVEL.desbloqueios.length === 5
    && NIVEL.desbloqueios.map(d => d.nivel).join(',') === '2,3,5,7,10'
    && NIVEL.desbloqueios[0].nome === '4ª Essência da manhã'
    && NIVEL.desbloqueios[1].nome === 'Receita: Aurora Boreal'
    && NIVEL.desbloqueios[2].nome === '4º Segredo por noite'
    && NIVEL.desbloqueios[3].nome === '+1 Pó do Sono por noite'
    && NIVEL.desbloqueios[4].nome === '+1 ❤ na Noite Infinita',
    `NIVEL.desbloqueios: ${NIVEL && NIVEL.desbloqueios.map(d => `Nv.${d.nivel} ${d.nome}`).join(' · ')}`);
  ok(!!Nivel, 'módulo Nivel existe (nivel.js)');
  // curva pura: 25×N×(N−1) acumulados (Nv.2 = 50, Nv.3 = 150, Nv.10 = 2250)
  ok(Nivel.xpAcumulado(1) === 0 && Nivel.xpAcumulado(2) === 50 && Nivel.xpAcumulado(3) === 150
    && Nivel.xpAcumulado(4) === 300 && Nivel.xpAcumulado(5) === 500 && Nivel.xpAcumulado(10) === 2250,
    `xpAcumulado: Nv.1=${Nivel.xpAcumulado(1)}, Nv.2=${Nivel.xpAcumulado(2)}, Nv.3=${Nivel.xpAcumulado(3)}, Nv.5=${Nivel.xpAcumulado(5)}, Nv.10=${Nivel.xpAcumulado(10)}`);
  ok(Nivel.nivelPara(0) === 1 && Nivel.nivelPara(49) === 1 && Nivel.nivelPara(50) === 2
    && Nivel.nivelPara(149) === 2 && Nivel.nivelPara(150) === 3 && Nivel.nivelPara(499) === 4
    && Nivel.nivelPara(500) === 5 && Nivel.nivelPara(2249) === 9 && Nivel.nivelPara(2250) === 10
    && Nivel.nivelPara(99999) === 10,
    'nivelPara: 0→1, 49→1, 50→2, 149→2, 150→3, 499→4, 500→5, 2249→9, 2250→10, 99999→10');
  ok(Nivel.xpParaProximo(1) === 50 && Nivel.xpParaProximo(2) === 100 && Nivel.xpParaProximo(9) === 450
    && Nivel.xpParaProximo(10) === null,
    `xpParaProximo: Nv.1=${Nivel.xpParaProximo(1)}, Nv.2=${Nivel.xpParaProximo(2)}, Nv.9=${Nivel.xpParaProximo(9)}, Nv.10=${Nivel.xpParaProximo(10)}`);
  ok(Nivel.desbloqueioEm(2).nome === '4ª Essência da manhã' && Nivel.desbloqueioEm(3).nome === 'Receita: Aurora Boreal'
    && Nivel.desbloqueioEm(4) === null && Nivel.desbloqueioEm(10).nome === '+1 ❤ na Noite Infinita'
    && Nivel.proximoDesbloqueio(1).nivel === 2 && Nivel.proximoDesbloqueio(3).nivel === 5
    && Nivel.proximoDesbloqueio(10) === null,
    'desbloqueioEm/proximoDesbloqueio: Nv.2 essência, Nv.3 aurora, Nv.4 nada, Nv.10 vida; próximo do 1 é o 2, do 3 é o 5, do 10 não há');
  // estado num save avulso
  const sn = Save.padrao();
  const eNv0 = Nivel.estado(sn);
  ok(eNv0.nivel === 1 && eNv0.xp === 0 && eNv0.xpNoNivel === 0 && eNv0.xpParaProximo === 50
    && eNv0.pct === 0 && eNv0.maximo === false && eNv0.proximo.nivel === 2
    && eNv0.proximo.nome === '4ª Essência da manhã' && eNv0.desbloqueios.every(d => d.desbloqueado === false),
    `estado no save novo: Nv.${eNv0.nivel}, ${eNv0.xp} XP, ${eNv0.xpNoNivel}/${eNv0.xpParaProximo}, próximo Nv.${eNv0.proximo && eNv0.proximo.nivel} ${eNv0.proximo && eNv0.proximo.nome}`);
  // ganhar sem subir — e sem pagar ⭐ (o nível nunca paga moeda)
  const moedasNv0 = sn.moedas;
  const gNv1 = Nivel.ganhar(sn, 10);
  ok(gNv1.ganho === 10 && gNv1.subiu === false && gNv1.nivelNovo === 1 && gNv1.desbloqueios.length === 0
    && sn.nivel.xp === 10 && sn.nivel.nivel === 1 && sn.moedas === moedasNv0,
    `ganhar 10 XP: sem subir (Nv.${sn.nivel.nivel}), sem pagar ⭐ (moedas ${moedasNv0} -> ${sn.moedas})`);
  ok(Nivel.ganhar(sn, 0).ganho === 0 && Nivel.ganhar(sn, -5).ganho === 0 && sn.nivel.xp === 10,
    'ganhar 0 ou negativo não soma nada');
  // cruzar o marco: Nv.2 com o desbloqueio da essência
  const gNv2 = Nivel.ganhar(sn, 40);
  ok(gNv2.subiu === true && gNv2.nivelNovo === 2 && gNv2.desbloqueios.length === 1
    && gNv2.desbloqueios[0].nivel === 2 && gNv2.desbloqueios[0].nome === '4ª Essência da manhã'
    && sn.nivel.nivel === 2,
    `ganhar +40 XP (10 -> 50): subiu para o Nv.${gNv2.nivelNovo} com o desbloqueio "${gNv2.desbloqueios[0] && gNv2.desbloqueios[0].nome}"`);
  const eNv2 = Nivel.estado(sn);
  ok(eNv2.xpNoNivel === 0 && eNv2.pct === 0 && eNv2.proximo.nivel === 3
    && eNv2.desbloqueios[0].desbloqueado === true && eNv2.desbloqueios[1].desbloqueado === false,
    `estado no Nv.2: ${eNv2.xpNoNivel}/${eNv2.xpParaProximo} XP, próximo Nv.${eNv2.proximo && eNv2.proximo.nivel}, essência desbloqueada, aurora trancada`);
  // pulo de vários níveis de uma vez: 50 -> 550 XP = Nv.5, com os 2
  // desbloqueios do caminho (Nv.3 aurora e Nv.5 segredo)
  const gNv5 = Nivel.ganhar(sn, 500);
  ok(gNv5.subiu === true && gNv5.nivelNovo === 5 && gNv5.desbloqueios.length === 2
    && gNv5.desbloqueios[0].nivel === 3 && gNv5.desbloqueios[1].nivel === 5,
    `ganhar +500 XP (50 -> 550): pulou para o Nv.${gNv5.nivelNovo} com ${gNv5.desbloqueios.length} desbloqueios (Nv.${gNv5.desbloqueios.map(d => d.nivel).join(' e Nv.')})`);
  // teto: Nv.10, barra cheia, sem próximo desbloqueio
  const gNv10 = Nivel.ganhar(sn, 99999);
  ok(gNv10.nivelNovo === 10 && Nivel.estado(sn).maximo === true && Nivel.estado(sn).proximo === null
    && Nivel.estado(sn).pct === 100,
    `ganhar +99999 XP: teto no Nv.${gNv10.nivelNovo}, máximo, sem próximo desbloqueio`);
  // os desbloqueios leem o nível certo num save avulso
  const sdNv = Save.padrao();
  ok(Nivel.essenciasQuantidade(sdNv) === 3 && Nivel.segredosQuantidade(sdNv) === 3
    && Nivel.usosPoExtra(sdNv) === 0 && Nivel.vidasInfinitoExtra(sdNv) === 0,
    'Nv.1: 3 essências, 3 segredos, +0 Pó, +0 ❤');
  sdNv.nivel = { xp: Nivel.xpAcumulado(2), nivel: 2 };
  ok(Nivel.essenciasQuantidade(sdNv) === 4, 'Nv.2: 4 essências');
  sdNv.nivel = { xp: Nivel.xpAcumulado(5), nivel: 5 };
  ok(Nivel.segredosQuantidade(sdNv) === 4, 'Nv.5: 4 segredos');
  sdNv.nivel = { xp: Nivel.xpAcumulado(7), nivel: 7 };
  ok(Nivel.usosPoExtra(sdNv) === 1, 'Nv.7: +1 Pó');
  sdNv.nivel = { xp: Nivel.xpAcumulado(10), nivel: 10 };
  ok(Nivel.vidasInfinitoExtra(sdNv) === 1, 'Nv.10: +1 ❤');
  // migração de save antigo sem nível + divergência XP/nível (o XP manda)
  const salvoNvAntigo = Save.padrao(); delete salvoNvAntigo.nivel; salvoNvAntigo.moedas = 77;
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify(salvoNvAntigo));
  const migradoNv = Save.load();
  ok(migradoNv.nivel && migradoNv.nivel.xp === 0 && migradoNv.nivel.nivel === 1 && migradoNv.moedas === 77,
    'save antigo sem nivel migra para Nv.1 com 0 XP (moedas 77 intactas)');
  const salvoNvDiv = Save.padrao(); salvoNvDiv.nivel = { xp: 150, nivel: 1 };
  localStorage.setItem('entregadorSonhosSaveV2', JSON.stringify(salvoNvDiv));
  const migDivNv = Save.load();
  ok(migDivNv.nivel.nivel === 3 && migDivNv.nivel.xp === 150,
    'XP manda: 150 XP com nível 1 salvo migra para Nv.3');
  if (teste) teste.darMoedas(0); // devolve o save de verdade do jogo para o localStorage
  // standalones + sw + html com o módulo novo
  const stNv = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stNvOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stNv.includes('const Nivel = (() =>') && stNv.includes('xpAcumulado') && stNv.includes('Aurora Boreal'),
    'standalone.html com o nível e a Aurora');
  ok(stNvOff.includes('const Nivel = (() =>') && stNvOff.includes('xpAcumulado'),
    'standalone-offline.html com o nível');
  const swNv = fs.readFileSync(path.join(BASE, 'sw.js'), 'utf-8');
  ok(swNv.includes('"./js/nivel.js"'), 'sw.js com js/nivel.js no NUCLEO');
  const htmlNv = fs.readFileSync(path.join(BASE, 'index.html'), 'utf-8');
  ok(htmlNv.includes('js/nivel.js') && htmlNv.includes('id="nivel-menu"') && htmlNv.includes('id="estat-nivel"')
    && htmlNv.includes('id="estat-xp"') && htmlNv.includes('XP e nível:'),
    'index.html com o script, o cartão, as estatísticas e a ajuda do nível');

  // comportamento no jogo: o XP vem das entregas e das ações de bônus.
  // As histórias são completadas antes (revelar 3× cada morador), para
  // nenhuma entrega desta seção fechar uma história no meio (+10 XP) e
  // sujar os deltas exatos — revelar é idempotente depois do 3º capítulo.
  for (let mi = 0; mi < 8; mi++) { teste.revelarHistoria(mi); teste.revelarHistoria(mi); teste.revelarHistoria(mi); }
  // o desafio não pode completar com as entregas desta seção (só 3 na
  // Noite 1): 'entregas-15' é inalcançável aqui — o XP do desafio tem
  // cenário próprio abaixo
  teste.forcarDesafio('entregas-15');
  // 🎯 as missões pagam XP ao concluir (cadeia +25, dourado +25, desvio
  // +25...): este bloco mede o XP puro de cada evento, então as 12 já
  // chegam concluídas aqui — nenhuma missão dispara no meio dos deltas
  for (const m of Missoes.lista) teste.registrarMissaoTeste(m.tipo, m.meta);
  teste.definirXp(0);
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const xpNvBase = teste.estadoNivel();
  ok(xpNvBase.nivel === 1 && xpNvBase.xp === 0 && xpNvBase.xpNoite === 0,
    'save zerado na Noite 2: Nv.1, 0 XP, 0 XP na noite');
  // ☄️ fragmento de meteoro: +3 XP
  ok(teste.forcarEvento('meteoros'), 'forcarEvento(meteoros) para o XP do meteoro');
  rodarFrames(2);
  const xpAntesMet = teste.estadoNivel().xp;
  ok(teste.forcarMeteoro(), 'forcarMeteoro para o XP do meteoro');
  ok(teste.voarAteMeteoro(), 'voarAteMeteoro para o XP do meteoro');
  rodarFrames(2);
  ok(teste.estadoNivel().xp === xpAntesMet + 3 && teste.estadoNivel().xpNoite === 3,
    `meteoro paga +3 XP (xp ${xpAntesMet} -> ${teste.estadoNivel().xp})`);
  // 🔍 segredo do bairro: +5 XP
  const xpAntesSeg = teste.estadoNivel().xp;
  ok(teste.forcarSegredo(), 'forcarSegredo para o XP do segredo');
  ok(teste.voarAteSegredo(), 'voarAteSegredo para o XP do segredo');
  rodarFrames(2);
  ok(teste.estadoNivel().xp === xpAntesSeg + 5 && teste.estadoNivel().xpNoite === 8,
    `segredo paga +5 XP (xp ${xpAntesSeg} -> ${teste.estadoNivel().xp})`);
  // entrega normal: +10 XP
  const xpAntesEnt = teste.estadoNivel().xp;
  teste.entregarPrimeira(); rodarFrames(2);
  ok(teste.estadoNivel().xp === xpAntesEnt + 10 && teste.estadoNivel().xpNoite === 18,
    `entrega normal paga +10 XP (xp ${xpAntesEnt} -> ${teste.estadoNivel().xp})`);
  // 💗 entrega especial: +15 XP (10 + 5) e cria a cadeia
  teste.forcarEspecial();
  const xpAntesEsp = teste.estadoNivel().xp;
  const entEspNv = teste.entregarEspecial();
  rodarFrames(2);
  ok(!!entEspNv && teste.estadoNivel().xp === xpAntesEsp + 15 && teste.estadoNivel().xpNoite === 33,
    `entrega especial paga +15 XP (xp ${xpAntesEsp} -> ${teste.estadoNivel().xp})`);
  // 🔗 entrega em cadeia: +12 XP (10 + 2)
  const xpAntesCad = teste.estadoNivel().xp;
  const entCadNv = teste.entregarCadeia();
  rodarFrames(2);
  ok(!!entCadNv && teste.estadoNivel().xp === xpAntesCad + 12 && teste.estadoNivel().xpNoite === 45,
    `entrega em cadeia paga +12 XP (xp ${xpAntesCad} -> ${teste.estadoNivel().xp})`);
  // ★ entrega dourada: +20 XP (10 + 10) — e cruza os 50: Nv.2, com o
  // desbloqueio da 4ª essência anunciado na mensagem da entrega
  teste.forcarDourado();
  const msgNvAntes = diarioMsg.length;
  const xpAntesDou = teste.estadoNivel().xp;
  const entDouNv = teste.entregarDourada();
  rodarFrames(2);
  const depDouNv = teste.estadoNivel();
  ok(!!entDouNv && depDouNv.xp === xpAntesDou + 20 && depDouNv.xpNoite === 65,
    `entrega dourada paga +20 XP (xp ${xpAntesDou} -> ${depDouNv.xp})`);
  ok(depDouNv.nivel === 2 && depDouNv.niveisSubidos.length === 1 && depDouNv.niveisSubidos[0].nivel === 2
    && depDouNv.niveisSubidos[0].desbloqueios.length === 1
    && depDouNv.niveisSubidos[0].desbloqueios[0].nome === '4ª Essência da manhã',
    `subiu para o Nv.2 na entrega dourada (desbloqueio: ${depDouNv.niveisSubidos[0] && depDouNv.niveisSubidos[0].desbloqueios[0] && depDouNv.niveisSubidos[0].desbloqueios[0].nome})`);
  ok(diarioMsg.slice(msgNvAntes).some(m => m.texto.includes('Nível 2') && m.texto.includes('4ª Essência')),
    'a mensagem da entrega anuncia o Nível 2 e a 4ª Essência');
  // ⚡ entrega relâmpago: +15 XP (10 + 5)
  teste.forcarRelampago();
  const xpAntesRel = teste.estadoNivel().xp;
  const entRelNv = teste.entregarRelampago();
  rodarFrames(2);
  ok(!!entRelNv && teste.estadoNivel().xp === xpAntesRel + 15 && teste.estadoNivel().xpNoite === 80,
    `entrega relâmpago paga +15 XP (xp ${xpAntesRel} -> ${teste.estadoNivel().xp})`);

  // 👹 desvio da investida do Alfa: +5 XP (mesmo cenário da seção da
  // investida — noite nova, fora da zona, Alfa forçado, sem nuvens)
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.sairDaZona(), 'sairDaZona antes da investida do XP');
  ok(teste.forcarEvento('alfa'), 'Alfa novo para o XP do desvio');
  teste.limparNuvens();
  teste.moverAlfaPerto(-15);
  teste.definirInvestidaEspera(7);
  rodarFrames(2);
  const xpAntesInv = teste.estadoNivel().xp;
  teste.segurarTecla('KeyW');
  rodarFrames(20);
  let faseInvNv = '';
  for (let f = 0; f < 60; f++) { rodarFrames(1); faseInvNv = teste.estadoEventos().alfa.investida; if (faseInvNv === 'recuperar') break; }
  teste.soltarTecla('KeyW');
  ok(faseInvNv === 'recuperar', `Alfa recupera o fôlego no cenário do XP (investida=${faseInvNv})`);
  ok(teste.estadoNivel().xp === xpAntesInv + 5,
    `desvio da investida paga +5 XP (xp ${xpAntesInv} -> ${teste.estadoNivel().xp})`);

  // 🎯 desafio diário: 5 entregas pagam +50 XP e a conclusão +25 XP
  teste.novaNoite(2);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  teste.forcarDesafio('entregas-5');
  const xpAntesDes = teste.estadoNivel().xp;
  for (let k = 0; k < 5; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  const depDes = teste.estadoNivel();
  ok(teste.estadoDesafio().feito === true, 'desafio entregas-5 concluído');
  ok(depDes.xp === xpAntesDes + 75 && depDes.xpNoite === 75,
    `5 entregas + desafio pago: +75 XP no total (xp ${xpAntesDes} -> ${depDes.xp}, noite ${depDes.xpNoite})`);
  esperarFimNoite();

  // 🌅 Nv.2 — o dia tem 4 essências (o desbloqueio do Nv.2, vivo): cada
  // uma paga +2 XP, e o dorminhoco +10 XP
  teste.definirNivel(2);
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  const diaNv = teste.estadoDia();
  ok(!!diaNv && !!diaNv.essencias && diaNv.essencias.total === 4,
    `Nv.2: o dia nasce com 4 essências (total=${diaNv && diaNv.essencias && diaNv.essencias.total})`);
  const xpAntesEss = teste.estadoNivel().xp;
  for (let k = 0; k < 4; k++) { teste.voarAteEssenciaDia(); rodarFrames(2); }
  const depEss = teste.estadoNivel();
  ok(teste.estadoDia().essencias.coletadas === 4,
    `4 essências coletadas no dia (coletadas=${teste.estadoDia().essencias.coletadas})`);
  ok(depEss.xp === xpAntesEss + 8,
    `4 essências pagam +8 XP (xp ${xpAntesEss} -> ${depEss.xp})`);
  // 😴 dorminhoco diurno: +10 XP
  const xpAntesDor = teste.estadoNivel().xp;
  teste.voarAteDorminhoco();
  rodarFrames(3);
  teste.voarAteAgencia();
  rodarFrames(3);
  ok(teste.carregarMochila() === 1, 'a recarga do dia carrega 1 sonho (só o do dorminhoco)');
  teste.voarAteDorminhoco();
  rodarFrames(3);
  document.getElementById('btn-entregar').click();
  rodarFrames(2);
  ok(!!teste.estadoDia().dorminhoco && teste.estadoDia().dorminhoco.entregue === true,
    'dorminhoco entregue no dia do Nv.2');
  ok(teste.estadoNivel().xp === xpAntesDor + 10,
    `dorminhoco paga +10 XP (xp ${xpAntesDor} -> ${teste.estadoNivel().xp})`);
  teste.voltarMenu();
  rodarFrames(3);

  // 🔍 Nv.5 — a noite esconde 4 segredos
  teste.definirNivel(5);
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.estadoSegredos().ativos === 4,
    `Nv.5: 4 segredos na noite (ativos=${teste.estadoSegredos().ativos})`);
  teste.voltarMenu();
  rodarFrames(3);
  // 💤 Nv.7 — o Pó do Sono ganha 1 uso por noite (Nv.2 da loja = 1 uso)
  teste.definirNivel(1);
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.definirPo(2) === 1, `Nv.1: Pó Nv.2 da loja dá 1 uso (usos=${teste.estadoPo().usos})`);
  teste.definirNivel(7);
  teste.novaNoite(1);
  rodarFrames(3);
  ok(teste.definirPo(2) === 2 && teste.estadoPo().usos === 2,
    `Nv.7: Pó Nv.2 da loja dá 2 usos com o desbloqueio (usos=${teste.estadoPo().usos})`);
  teste.voltarMenu();
  rodarFrames(3);
  // ❤️ Nv.10 — a Noite Infinita começa com 4 vidas
  teste.definirNivel(1);
  teste.iniciarInfinito();
  rodarFrames(3);
  ok(teste.estadoInfinito().vidas === 3, `Nv.1: Infinita começa com 3 vidas (vidas=${teste.estadoInfinito().vidas})`);
  teste.definirNivel(10);
  teste.iniciarInfinito();
  rodarFrames(3);
  ok(teste.estadoInfinito().vidas === 4, `Nv.10: Infinita começa com 4 vidas (vidas=${teste.estadoInfinito().vidas})`);
  teste.voltarMenu();
  rodarFrames(3);

  // 🌌 Aurora Boreal na Oficina: trancada no Nv.1, aberta no Nv.3
  teste.definirEntregas(0);
  teste.zerarHistorias();
  teste.definirCriados(0);
  teste.definirElementos({ voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
  teste.definirPronto(null);
  teste.definirNivel(1);
  teste.mostrarOficina('menu');
  const htmlAur1 = String(elementos['oficina-criacao'].innerHTML);
  ok(htmlAur1.includes('Aurora Boreal') && htmlAur1.includes('ALCANCE O NÍVEL 3'),
    'Nv.1: a Oficina mostra a Aurora Boreal trancada (ALCANCE O NÍVEL 3)');
  teste.definirNivel(3);
  teste.mostrarOficina('menu');
  const htmlAur3 = String(elementos['oficina-criacao'].innerHTML);
  ok(htmlAur3.includes('Aurora Boreal') && !htmlAur3.includes('ALCANCE O NÍVEL 3'),
    'Nv.3: a Oficina mostra a Aurora Boreal destrancada (sem a tranca de nível)');
  teste.voltarMenu();
  rodarFrames(3);

  // 🌟 cartão do menu e estatísticas do nível
  teste.definirNivel(2);
  const cardNv2 = teste.mostrarNivelMenu();
  ok(String(cardNv2).includes('Nível 2') && String(cardNv2).includes('0/100 XP')
    && String(cardNv2).includes('Nv.3: 🌌 Receita: Aurora Boreal'),
    `cartão do menu no Nv.2: nível, barra 0/100 XP e o próximo desbloqueio`);
  teste.definirNivel(10);
  const cardNv10 = teste.mostrarNivelMenu();
  ok(String(cardNv10).includes('o maior nível da Agência!') && String(cardNv10).includes('Nível 10'),
    'cartão do menu no Nv.10: teto, sem barra');
  teste.definirNivel(2);
  document.getElementById('btn-estatisticas').click();
  rodarFrames(2);
  ok(String(elementos['estat-nivel'].textContent) === 'Nv. 2'
    && String(elementos['estat-xp'].textContent) === '50 XP',
    `estatísticas no Nv.2: nível="${elementos['estat-nivel'].textContent}", xp="${elementos['estat-xp'].textContent}"`);
  teste.voltarMenu();
  rodarFrames(3);

  // 📈 resumo do fim de noite conta o XP da noite (3 entregas normais = +30 XP)
  teste.definirXp(0);
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  ok(String(elementos['fim-detalhe'].textContent).includes('📈 +30 XP'),
    `resumo do fim de noite conta o XP ("${elementos['fim-detalhe'].textContent}")`);
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 🎯 Missões — Evolução Definitiva, Fase 4, fatia 2 (2026-12-08) ----------
// 12 objetivos fixos em ordem, com recompensa em ⭐ e XP (finitos: +300 ⭐ e
// +290 XP, como os Títulos e as histórias). O progresso de TODAS as missões
// incompletas anda em segundo plano — o cartão do menu mostra só as 3
// próximas (foco, não portão), e a primeira é a principal no chip do HUD.
{
  // ⚙️ config — 12 missões, tipos distintos, totais finitos
  ok(!!Missoes && Array.isArray(Missoes.lista) && Missoes.lista.length === 12,
    `Missoes.lista: ${Missoes && Missoes.lista && Missoes.lista.length} missões`);
  const idsMiss = Missoes.lista.map(m => m.id);
  ok(new Set(idsMiss).size === 12, 'ids das missões são únicos');
  const tiposMiss = Missoes.lista.map(m => m.tipo);
  ok(new Set(tiposMiss).size === 12, 'cada missão mede um tipo de evento diferente');
  ok(Missoes.lista.every(m => m.meta > 0 && m.estrelas > 0 && m.xp > 0 && m.texto && m.chip),
    'toda missão tem meta, ⭐, XP, texto e chip');
  const somaEst = Missoes.lista.reduce((s, m) => s + m.estrelas, 0);
  const somaXp = Missoes.lista.reduce((s, m) => s + m.xp, 0);
  ok(somaEst === 300 && somaXp === 290 && Missoes.TOTAL_ESTRELAS === 300 && Missoes.TOTAL_XP === 290,
    `totais finitos: +${somaEst} ⭐ e +${somaXp} XP (TOTAL_ESTRELAS=${Missoes.TOTAL_ESTRELAS}, TOTAL_XP=${Missoes.TOTAL_XP})`);
  ok(Missoes.JANELA_ATIVAS === 3, `janela do cartão: ${Missoes.JANELA_ATIVAS} próximas`);
  const mCombo = Missoes.porId('combo-3'), mRas = Missoes.porId('rasante-10');
  ok(!!mCombo && mCombo.modo === 'max' && !!mRas && mRas.modo === 'max'
    && Missoes.porId('entregas-5').modo === undefined,
    'combo e rasante usam o melhor valor da noite (modo max); as outras acumulam');

  // 💾 save novo nasce com o campo das missões
  const svNovo = Save.padrao();
  ok(!!svNovo.missoes && Array.isArray(svNovo.missoes.feitas) && svNovo.missoes.feitas.length === 0
    && typeof svNovo.missoes.prog === 'object' && svNovo.estatisticas.missoes === 0,
    'save novo: missoes {prog:{}, feitas:[]} e estatisticas.missoes=0');

  // 🧪 módulo puro num save avulso — progresso, conclusão, pagamento único
  const svM = Save.padrao();
  ok(Missoes.estado(svM).concluidas === 0 && Missoes.estado(svM).ativas.length === 3
    && Missoes.estado(svM).principal.id === 'entregas-5'
    && Missoes.estado(svM).ativas[0].id === 'entregas-5'
    && Missoes.estado(svM).ativas[1].id === 'tipo-voar-3'
    && Missoes.estado(svM).ativas[2].id === 'especial-1',
    'estado inicial: 0/12, janela = entregas-5, tipo-voar-3, especial-1');
  Missoes.registrar(svM, 'entregas', 4);
  ok(Missoes.progresso(svM, Missoes.porId('entregas-5')) === 4 && Missoes.estado(svM).concluidas === 0,
    '4 entregas: progresso 4/5, nada concluído');
  const moAntesM = svM.moedas;
  const concl1 = Missoes.registrar(svM, 'entregas', 1);
  ok(Array.isArray(concl1) && concl1.length === 1 && concl1[0].id === 'entregas-5'
    && svM.moedas === moAntesM + 15 && Missoes.estado(svM).concluidas === 1
    && Missoes.estado(svM).principal.id === 'tipo-voar-3',
    `5ª entrega conclui a missão e paga +15 ⭐ (moedas ${moAntesM} -> ${svM.moedas}); a principal passa a ser tipo-voar-3`);
  const moDepois1 = svM.moedas;
  const concl2 = Missoes.registrar(svM, 'entregas', 5);
  ok(Array.isArray(concl2) && concl2.length === 0 && svM.moedas === moDepois1,
    'missão concluída não paga de novo');
  // progresso em segundo plano: a 2ª missão completa sem ser a principal
  // e sem a 1ª ter sido concluída antes (num save novo)
  const svM2 = Save.padrao();
  Missoes.registrar(svM2, 'tipo-voar', 3);
  ok(Missoes.concluida(svM2, Missoes.porId('tipo-voar-3'))
    && Missoes.estado(svM2).principal.id === 'entregas-5',
    'tipo-voar completa em segundo plano (principal continua entregas-5)');
  // modo max: vale o melhor valor numa só noite, nunca soma
  Missoes.registrar(svM2, 'combo', 2);
  ok(Missoes.progresso(svM2, Missoes.porId('combo-3')) === 2, 'combo 2 numa noite: 2/3');
  Missoes.registrar(svM2, 'combo', 1);
  ok(Missoes.progresso(svM2, Missoes.porId('combo-3')) === 2, 'combo 1 depois não diminui o recorde');
  Missoes.registrar(svM2, 'combo', 3);
  ok(Missoes.concluida(svM2, Missoes.porId('combo-3')), 'combo 3 completa a missão');
  // forcar e zerar (só para o teste)
  Missoes.forcar(svM2, 'especial-1');
  ok(Missoes.progresso(svM2, Missoes.porId('especial-1')) === 0,
    'forcar põe a missão especial em meta-1 (0/1)');
  Missoes.zerar(svM2);
  ok(Missoes.estado(svM2).concluidas === 0 && Missoes.progresso(svM2, Missoes.porId('combo-3')) === 0,
    'zerar limpa progresso e conclusões');
  // 💾 migração de save antigo: sem o campo, nasce vazio; progresso
  // inválido (id desconhecido, negativo, acima da meta) é descartado/travado
  {
    const chaveSave = 'entregadorSonhosSaveV2';
    const brutoAtual = localStorage.getItem(chaveSave);
    localStorage.setItem(chaveSave, JSON.stringify({ moedas: 33,
      missoes: { prog: { 'entregas-5': 3, 'invalida-99': 7, 'especial-1': -2, 'combo-3': 99 }, feitas: ['entregas-5', 'inexistente'] } }));
    const svMig = Save.load();
    ok(!!svMig && !!svMig.missoes && svMig.missoes.prog['entregas-5'] === 3
      && !('invalida-99' in svMig.missoes.prog) && !('especial-1' in svMig.missoes.prog)
      && svMig.missoes.prog['combo-3'] === 3 && svMig.missoes.feitas.length === 1
      && svMig.missoes.feitas[0] === 'entregas-5' && svMig.moedas === 33,
      'migração: progresso válido mantido, inválido descartado/travado, conclusão inválida descartada, moedas intactas');
    if (brutoAtual === null) localStorage.removeItem(chaveSave);
    else localStorage.setItem(chaveSave, brutoAtual);
  }
  if (teste) teste.darMoedas(0); // devolve o save de verdade do jogo para o localStorage

  // 📦 standalone + sw + html — o módulo entra no jogo instalado
  const stMiss = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf8');
  const stMissOff = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf8');
  ok(stMiss.includes('const MISSOES = [') && stMissOff.includes('const MISSOES = ['),
    'standalones com o código das missões inlinado (const MISSOES)');
  const swMiss = fs.readFileSync(path.join(BASE, 'sw.js'), 'utf8');
  ok(/NUCLEO\s*=\s*\[[^\]]*"[^"]*js\/missoes\.js"/s.test(swMiss),
    'sw.js inclui js/missoes.js no NUCLEO (cache offline)');
  const htmlMiss = fs.readFileSync(path.join(BASE, 'index.html'), 'utf8');
  ok(htmlMiss.includes('js/missoes.js') && htmlMiss.includes('id="missoes-menu"')
    && htmlMiss.includes('id="hud-missao"') && htmlMiss.includes('id="estat-missoes"')
    && htmlMiss.includes('🎯 Missões:'),
    'index.html: script, cartão do menu, chip do HUD, estatística e ajuda das missões');

  // 🧹 cenário limpo para o jogo: títulos no teto (sem bônus de título no
  // meio), histórias reveladas (sem ⭐/XP de história) e Desafio difícil
  // (inalcançável nos cenários abaixo) — só o efeito da missão é medido
  teste.definirEntregas(10000);
  for (let mi = 0; mi < 8; mi++) { teste.revelarHistoria(mi); teste.revelarHistoria(mi); teste.revelarHistoria(mi); }
  teste.forcarDesafio('entregas-15');

  // 🎯 entrega de verdade completa a missão: 4/5 → 5/5, +15 ⭐ e +15 XP
  teste.definirXp(0);
  teste.zerarMissoes();
  teste.forcarMissao('entregas-5');
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  const moAntesEnt = teste.moedas();
  const xpNoiteAntes = teste.estadoNivel().xpNoite;
  const msgAntesEnt = diarioMsg.length;
  const entM = teste.entregarPrimeira();
  rodarFrames(2);
  ok(!!entM && entM.ganho > 0, `entrega da missão aconteceu (ganho ${entM && entM.ganho} ⭐)`);
  ok(!!teste.estadoMissao('entregas-5') && teste.estadoMissao('entregas-5').feita,
    'a entrega completou a missão entregas-5');
  ok(teste.moedas() >= moAntesEnt + entM.ganho + 15,
    `moedas: entrega +15 ⭐ da missão (antes ${moAntesEnt}, ganho ${entM.ganho}, agora ${teste.moedas()})`);
  ok(teste.estadoNivel().xpNoite === xpNoiteAntes + 25,
    `XP da noite: +10 da entrega e +15 da missão (xpNoite ${xpNoiteAntes} -> ${teste.estadoNivel().xpNoite})`);
  ok(diarioMsg.slice(msgAntesEnt).some(e => e.texto.includes('Missão concluída: Entregue 5 sonhos')
    && e.texto.includes('+15 ⭐') && e.texto.includes('+15 XP')),
    'mensagem da missão concluída no diário');
  // a missão concluída vira um trecho da mensagem da entrega (como o
  // Álbum e o Título) — nunca cobre a mensagem da entrega: a regressão
  // do relâmpago (a missão tipo-voar apagava o "RELÂMPAGO" da linha)
  ok(String(elementos['msg'].textContent).includes('Entrega certa!')
    && String(elementos['msg'].textContent).includes('Missão concluída: Entregue 5 sonhos'),
    `a mensagem da entrega traz a entrega E a missão ("${elementos['msg'].textContent}")`);
  ok(!!teste.estadoMissoes() && teste.estadoMissoes().principal.id === 'tipo-voar-3',
    'depois da 1ª missão, a principal passa a ser tipo-voar-3');
  const chipMiss = document.getElementById('hud-missao');
  ok(!!chipMiss && chipMiss.style.display !== 'none' && String(chipMiss.textContent).includes('🎯')
    && String(chipMiss.textContent).includes('Voar'),
    `chip do HUD mostra a missão principal ("${chipMiss && chipMiss.textContent}")`);
  teste.voltarMenu();
  rodarFrames(3);

  // 🔗 3 entregas seguidas fazem o combo x3 e completam a missão do combo
  teste.zerarMissoes();
  teste.definirXp(0);
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  ok(!!teste.estadoMissao('combo-3') && teste.estadoMissao('combo-3').feita,
    '3 entregas seguidas completaram a missão do combo x3');
  ok(JSON.stringify(teste.missoesFeitas().sort()) === JSON.stringify(['combo-3']),
    `só a missão do combo completou nestas 3 entregas (feitas=${teste.missoesFeitas().join(',')})`);
  ok(teste.estadoNivel().xpNoite === 50,
    `XP da noite: 3 entregas (+30) e a missão do combo (+20) = 50 (xpNoite=${teste.estadoNivel().xpNoite})`);
  teste.voltarMenu();
  rodarFrames(3);

  // 🔮 segredo coletado de verdade completa a missão do segredo
  teste.zerarMissoes();
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparCorrentes();
  ok(teste.voarAteSegredo(), 'voarAteSegredo teleporta para o segredo');
  let segMiss = 0;
  for (let f = 0; f < 40; f++) { rodarFrames(1); segMiss = teste.estadoSegredos().coletados; if (segMiss > 0) break; }
  ok(segMiss > 0, 'segredo coletado na noite');
  ok(!!teste.estadoMissao('segredo-1') && teste.estadoMissao('segredo-1').feita,
    'o segredo completou a missão segredo-1');
  teste.voltarMenu();
  rodarFrames(3);

  // ✨ criar um sonho de verdade completa a missão do sonho criado
  teste.zerarMissoes();
  teste.definirPronto(null);
  teste.definirElementos({ praia: 1, mar: 1 });
  const crMiss = teste.criarSonho('ferias');
  ok(!!crMiss && crMiss.ok === true, 'criarSonho("ferias") com os elementos');
  ok(!!teste.estadoMissao('criado-1') && teste.estadoMissao('criado-1').feita,
    'o sonho criado completou a missão criado-1');
  teste.definirPronto(null);

  // 🌠 um pagamento de rasante de verdade move a missão do rasante (2s)
  teste.zerarMissoes();
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparCorrentes(); teste.limparSegredos();
  teste.moverJogador(-40, 3, 0);
  teste.definirRumo(Math.PI / 2);
  teste.definirJoy(0, -1);
  let pagouMiss = false;
  for (let f = 0; f < 120; f++) { rodarFrames(1); if (teste.estadoRasante().rasantesNoite > 0) { pagouMiss = true; break; } }
  teste.definirJoy(0, 0);
  ok(pagouMiss, 'o rasante pagou uma vez no teste');
  ok(!!teste.estadoMissao('rasante-10') && teste.estadoMissao('rasante-10').progresso === 2,
    `o pagamento registrou 2s na missão do rasante (progresso=${teste.estadoMissao('rasante-10') && teste.estadoMissao('rasante-10').progresso})`);
  teste.voltarMenu();
  rodarFrames(3);

  // 👹 desviar da investida do Alfa de verdade move a missão da investida
  teste.zerarMissoes();
  teste.novaNoite(2);
  rodarFrames(3);
  ok(teste.sairDaZona(), 'sairDaZona antes da mira da investida');
  ok(teste.forcarEvento('alfa'), 'Alfa novo para a investida da missão');
  teste.limparNuvens();
  teste.moverAlfaPerto(-15);
  teste.definirInvestidaEspera(7);
  rodarFrames(2);
  ok(!!teste.estadoEventos().alfa && teste.estadoEventos().alfa.investida === 'mirar',
    'Alfa mira para a investida da missão');
  teste.segurarTecla('KeyW');
  rodarFrames(20);
  let faseMiss = '';
  for (let f = 0; f < 60; f++) { rodarFrames(1); faseMiss = teste.estadoEventos().alfa.investida; if (faseMiss === 'recuperar') break; }
  teste.soltarTecla('KeyW');
  ok(faseMiss === 'recuperar', `Alfa recupera o fôlego (investida=${faseMiss})`);
  ok(!!teste.estadoMissao('investida-2') && teste.estadoMissao('investida-2').progresso === 1,
    `o desvio registrou 1 na missão da investida (progresso=${teste.estadoMissao('investida-2') && teste.estadoMissao('investida-2').progresso})`);
  teste.voltarMenu();
  rodarFrames(3);

  // 🌙 noite limpa de verdade (1/2 → 2/2) completa a missão e entra no resumo
  teste.zerarMissoes();
  teste.forcarMissao('noite-limpa-2');
  teste.definirXp(0);
  teste.novaNoite(1);
  rodarFrames(3);
  teste.limparDourado(); teste.limparRelampago(); teste.limparEspecial();
  for (let k = 0; k < 3; k++) { teste.entregarPrimeira(); rodarFrames(2); }
  esperarFimNoite();
  ok(!!teste.estadoMissao('noite-limpa-2') && teste.estadoMissao('noite-limpa-2').feita,
    'a noite limpa completou a missão noite-limpa-2');
  ok(String(elementos['fim-detalhe'].textContent).includes('Missão concluída: Complete 2 noites sem nenhum roubo')
    && String(elementos['fim-detalhe'].textContent).includes('+40 ⭐'),
    `resumo do fim de noite lista a missão concluída ("${elementos['fim-detalhe'].textContent}")`);
  // ☀️ de dia o chip da missão some do HUD
  ok(document.getElementById('btn-fim-dia') !== null, 'botão VER O DIA no resumo');
  document.getElementById('btn-fim-dia').click();
  rodarFrames(3);
  ok(document.getElementById('hud-missao').style.display === 'none',
    'chip da missão escondido durante o dia');
  document.getElementById('btn-dia-menu').click();
  rodarFrames(3);

  // 🎯 cartão do menu: 0/12, depois as 12 feitas vira troféu com os totais.
  // A estatística é acumulada (outros cenários já concluíram missões),
  // então o que vale aqui é o delta de +12 do laço abaixo.
  teste.zerarMissoes();
  const cardM0 = teste.mostrarMissoesMenu();
  ok(String(cardM0).includes('🎯 MISSÕES — 0/12') && String(cardM0).includes('Entregue 5 sonhos — 0/5')
    && String(cardM0).includes('+15 ⭐ · +15 XP'),
    'cartão do menu zerado: 0/12, a 1ª missão com barra e recompensa');
  document.getElementById('btn-estatisticas').click();
  rodarFrames(2);
  const estMissAntes = parseInt(String(elementos['estat-missoes'].textContent), 10) || 0;
  teste.voltarMenu();
  rodarFrames(3);
  for (const m of Missoes.lista) teste.registrarMissaoTeste(m.tipo, m.meta);
  ok(!!teste.estadoMissoes() && teste.estadoMissoes().concluidas === 12,
    'as 12 missões concluídas pelo jogo');
  const cardM12 = teste.mostrarMissoesMenu();
  ok(String(cardM12).includes('Todas as 12 missões concluídas!') && String(cardM12).includes('+300 ⭐')
    && String(cardM12).includes('+290 XP'),
    'cartão com as 12 feitas vira troféu com +300 ⭐ e +290 XP');
  document.getElementById('btn-estatisticas').click();
  rodarFrames(2);
  ok(parseInt(String(elementos['estat-missoes'].textContent), 10) === estMissAntes + 12,
    `estatísticas: missões ${estMissAntes} -> ${elementos['estat-missoes'].textContent} (+12)`);
  teste.voltarMenu();
  rodarFrames(3);
  // estado limpo no fim da seção: o menu, sem temporizador pendente
  teste.zerarMissoes();
  teste.voltarMenu();
  rodarFrames(3);
}

// ---------- 🏠 Painel da Agência — Evolução Definitiva, Fase 4, fatia 3 (2026-12-08) ----------
// O menu virou um mural de 6 cartões e o jogador não via num olhar só o
// que tem (elementos, sonho criado, preparado) nem chegava à Loja sem
// passar pelo fim de noite — o Super Prompt §13 pede o painel único.
// Agora o cartão no topo do menu resume tudo (⭐, nível e XP, elementos,
// receitas, sonho criado pronto e preparado, próxima noite) e os botões
// 🛒 LOJA e 🧪 OFICINA abrem as telas sem sair do menu. Só leitura:
// nenhuma regra, preço ou recompensa muda. (O stub do teste devolve []
// no querySelectorAll, então os botões do painel são dirigidos pelos
// ganchos — as mesmas funções que os botões chamam — e o clique de
// verdade é verificado no harness da hospedada.)
{
  // estado limpo e noite 1: XP 0, sem elementos, sem pronto, sem preparado
  teste.definirXp(0);
  teste.definirElementos({ voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
  teste.definirPreparadoDia(null, 0);
  teste.novaNoite(1);
  teste.voltarMenu();
  rodarFrames(3);
  const moedas0 = teste.moedas();
  const p0 = teste.mostrarPainelMenu();
  const n0 = teste.estadoNivel();
  const c0 = teste.estadoCriacao();
  const desbloq0 = c0.receitas.filter(r => r.desbloqueada).length;
  ok(String(p0).includes('🏠 PAINEL DA AGÊNCIA'), 'painel com o título');
  ok(String(p0).includes(`⭐ ${moedas0} · 🌟 Nv. ${n0.nivel} — ${n0.xpNoNivel}/${n0.xpParaProximo} XP`),
    `painel zerado: resumo com ⭐ e XP (moedas=${moedas0}, nível=${n0.nivel})`);
  ok(String(p0).includes(`width:${n0.pct}%`), `barra de XP em ${n0.pct}%`);
  ok(String(p0).includes('🌙 Próxima: Noite 1 · 3 pedidos'), 'próxima noite: Noite 1 · 3 pedidos');
  ok(String(p0).includes('✨ Elementos: 🪽 0 · 🌊 0 · 🏖️ 0 · 🎉 0 · 💎 0 · 🌱 0 · 🗺️ 0'),
    'elementos zerados: os 7 tipos com 0');
  ok(String(p0).includes(`✨ Receitas: ${desbloq0}/${c0.receitas.length} desbloqueadas`),
    `receitas: ${desbloq0}/${c0.receitas.length} desbloqueadas no estado atual`);
  ok(!String(p0).includes('pronto — entra primeiro na mochila!'),
    'sem sonho criado: nenhuma linha de pronto');
  ok(!String(p0).includes('preparado para a noite'),
    'sem preparado: nenhuma linha de preparado');
  ok(String(p0).includes('data-painel="loja"') && String(p0).includes('data-painel="oficina"'),
    'atalhos 🛒 LOJA e 🧪 OFICINA no painel');
  // elementos e nível: 2 de Voar, 1 de Mar e XP para o Nv.2
  teste.definirElementos({ voar: 2, mar: 1, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
  teste.definirXp(60);
  const p1 = teste.mostrarPainelMenu();
  const n1 = teste.estadoNivel();
  ok(String(p1).includes('🪽 2 · 🌊 1'), 'elementos com contagem: 🪽 2 · 🌊 1');
  ok(String(p1).includes(`🌟 Nv. ${n1.nivel} — ${n1.xpNoNivel}/${n1.xpParaProximo} XP`),
    `nível ${n1.nivel} com ${n1.xpNoNivel}/${n1.xpParaProximo} XP`);
  ok(String(p1).includes(`width:${n1.pct}%`), `barra de XP em ${n1.pct}%`);
  // dá para criar: Praia+Mar completam as Férias Encantadas
  teste.definirElementos({ voar: 0, mar: 1, praia: 1, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
  const p2 = teste.mostrarPainelMenu();
  ok(String(p2).includes('✨ Dá para criar agora: 🏖️ Férias Encantadas (×1.5)!'),
    'receita craftável: o painel avisa que dá para criar as Férias');
  // sonho criado pronto: a linha do pronto aparece e a de "dá para criar" some
  const crPainel = teste.criarSonho('ferias');
  ok(!!crPainel && crPainel.ok, 'craft das Férias pelo caminho do jogo');
  const p3 = teste.mostrarPainelMenu();
  const c3 = teste.estadoCriacao();
  const desbloq3 = c3.receitas.filter(r => r.desbloqueada).length;
  ok(String(p3).includes('✨ 🏖️ Férias Encantadas pronto — entra primeiro na mochila!'),
    'sonho criado pronto no painel');
  ok(!String(p3).includes('Dá para criar agora'), 'com um pronto, o painel não oferece outro craft');
  ok(String(p3).includes(`✨ Receitas: ${desbloq3}/${c3.receitas.length} desbloqueadas`),
    `com um pronto, a linha das receitas volta a ser a contagem (${desbloq3}/${c3.receitas.length})`);
  // preparado: Voar para a Noite 1 (e o de outra noite não aparece)
  teste.definirPreparadoDia('voar', 1);
  const p4 = teste.mostrarPainelMenu();
  ok(String(p4).includes('★ Voar preparado para a noite (+25%)'), 'sonho preparado no painel');
  teste.definirPreparadoDia('mar', 99);
  const p5 = teste.mostrarPainelMenu();
  ok(!String(p5).includes('preparado para a noite'), 'preparado de outra noite não aparece no painel');
  teste.definirPreparadoDia(null, 0);
  // nível máximo: sem barra, sem XP
  teste.definirNivel(10);
  const pMax = teste.mostrarPainelMenu();
  ok(String(pMax).includes('🌟 Nv. 10 — nível máximo!'), 'nível máximo: resumo sem XP');
  ok(!String(pMax).includes('desafio-barra'), 'nível máximo: nenhuma barra de XP no painel');
  teste.definirNivel(1);
  // 🛒 LOJA pelo painel: abre a tela, o botão vira VOLTAR AO MENU e o
  // fechar devolve ao menu com o painel redesenhado
  teste.voltarMenu();
  rodarFrames(3);
  const dispLoja = teste.abrirLojaDoMenu();
  rodarFrames(2);
  ok(dispLoja === 'flex' && elementos['tela-loja'].style.display === 'flex', 'LOJA do painel abre a tela da loja');
  ok(document.getElementById('btn-loja-continuar').textContent === 'VOLTAR AO MENU',
    'na Loja aberta pelo painel, o botão é VOLTAR AO MENU');
  document.getElementById('btn-loja-continuar').click();
  rodarFrames(2);
  ok(elementos['tela-inicial'].style.display === 'flex', 'VOLTAR AO MENU devolve ao menu');
  ok(String(document.getElementById('painel-menu').innerHTML).includes('🏠 PAINEL DA AGÊNCIA'),
    'o painel redesenha ao voltar ao menu');
  // 🧪 OFICINA pelo painel: abre e volta ao menu
  const dispOfi = teste.mostrarOficina('menu');
  rodarFrames(2);
  ok(dispOfi === 'flex' && elementos['tela-oficina'].style.display === 'flex', 'OFICINA do painel abre a oficina');
  document.getElementById('btn-oficina-voltar').click();
  rodarFrames(2);
  ok(elementos['tela-inicial'].style.display === 'flex', 'VOLTAR da oficina devolve ao menu');
  // o fim de noite restaura o rótulo: a fonte do acaoFimNoite escreve
  // COMEÇAR A NOITE antes de abrir a Loja por lá
  const srcJogoPainel = fs.readFileSync(path.join(BASE, 'js/jogo.js'), 'utf-8');
  ok(srcJogoPainel.includes("$('btn-loja-continuar').textContent = 'COMEÇAR A NOITE'"),
    'acaoFimNoite restaura COMEÇAR A NOITE antes de abrir a Loja');
  // a mudança viaja nos standalones
  const stPainel = fs.readFileSync(path.join(BASE, 'standalone.html'), 'utf-8');
  const stOffPainel = fs.readFileSync(path.join(BASE, 'standalone-offline.html'), 'utf-8');
  ok(stPainel.includes('id="painel-menu"') && stPainel.includes('PAINEL DA AGÊNCIA') && stPainel.includes('painel-botao'),
    'standalone.html com o painel (div, título e botões)');
  ok(stOffPainel.includes('id="painel-menu"') && stOffPainel.includes('PAINEL DA AGÊNCIA') && stOffPainel.includes('painel-botao'),
    'standalone-offline.html com o painel (div, título e botões)');
  // estado limpo no fim da seção (o pronto fica: é a última seção e o
  // save do teste não vaza para a próxima execução)
  teste.definirElementos({ voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 });
  teste.definirXp(0);
  teste.voltarMenu();
  rodarFrames(3);
}

console.log(falhas.length === 0 ? '\nTESTE DE FUMAÇA: OK' : `\nTESTE DE FUMAÇA: ${falhas.length} FALHA(S)`);
process.exit(falhas.length === 0 ? 0 : 1);
})();
