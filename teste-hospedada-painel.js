// teste-hospedada-painel.js — verifica o 🏠 PAINEL DA AGÊNCIA
// (Evolução Definitiva, Fase 4, fatia 3, 2026-12-08) na versão HOSPEDADA
// (artifact entregador-de-sonhos-3d): o cartão no meio do menu que resume
// tudo num olhar só — ⭐, nível e XP, próxima noite, elementos colhidos,
// receitas, sonho criado pronto e sonho preparado — com os atalhos
// 🛒 LOJA e 🧪 OFICINA. (Antes morava no topo da coluna do progresso;
// foi para o fim da coluna da ação no ciclo das colunas flex, 2026-12-08,
// para equilibrar as alturas; e para a coluna do meio no ciclo das três
// colunas, 2026-12-08, para o menu caber em 1920×1000.) A Loja pelo
// "VOLTAR AO MENU" e devolve ao menu; o caminho do fim de noite continua
// com "COMEÇAR A NOITE" e começando a próxima noite. Só leitura: nenhuma
// regra, preço ou recompensa muda — os botões só abrem telas que já
// existem. 0 meshes novas. Carrega o Three.js que o próprio artifact
// embarca (assets/three.min.js) + o script do jogo extraído do index.html,
// com stubs de DOM/WebGL.
// Prova de sensibilidade (PAINEL_SEM_RENDER=1): neutraliza o render do
// painel (o corpo de refreshPainelCard vira um return) antes de carregar
// — o painel fica vazio apesar do XP e dos elementos, enquanto a
// estrutura (HTML, ganchos, fonte) continua intacta.
// Uso: node teste-hospedada-painel.js (sai com código 0 se tudo passar)
const fs = require('fs');
const vm = require('vm');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const threeSrc = fs.readFileSync(DIR + '/assets/three.min.js', 'utf-8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 1) { console.log('FAIL  não achei o script do jogo no index.html'); process.exit(1); }
const gameSrc = scripts[0];
/* Prova de sensibilidade (PAINEL_SEM_RENDER=1): neutraliza o render do
   painel — o corpo de refreshPainelCard vira um return, antes de
   carregar. O painel fica vazio (os stubs não parseiam o HTML estático),
   e só os checks de conteúdo falham: a estrutura não muda. */
let gameSrcFinal = gameSrc;
if (process.env.PAINEL_SEM_RENDER) {
  gameSrcFinal = gameSrc.replace('function refreshPainelCard(){', 'function refreshPainelCard(){return;');
  if (gameSrcFinal === gameSrc) { console.log('FAIL  PAINEL_SEM_RENDER: não achei refreshPainelCard no script'); process.exit(1); }
}
// ---------- relógio falso + timers virtuais ----------
let tempoFake = 100000;
global.performance = { now: () => (tempoFake += 16) };
global.Date.now = () => tempoFake;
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
    width: 132, height: 132,
    classList: classListStub(),
    parentNode: null,
    appendChild(c) { this.children.push(c); if (c) c.parentNode = this; return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); },
    remove() {},
    setAttribute() {}, getAttribute: () => null,
    /* o querySelector real desce na árvore: o #hud-segredo tem
       <div><span class="v"> dentro, e o refreshSegredoChip escreve
       o contador nesse span — o stub precisa achá-lo como o navegador */
    querySelector(sel) {
      const cls = sel.startsWith('.') ? sel.slice(1) : null;
      const andar = (el) => {
        for (const c of el.children) {
          if (cls && c.className && c.className.split(' ').includes(cls)) return c;
          const achado = andar(c); if (achado) return achado;
        }
        return null;
      };
      return andar(this);
    },
    querySelectorAll: () => [],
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
vm.runInThisContext(gameSrcFinal, { filename: 'game.js' });

// ---------- boot ----------
(async () => {
let tentativas = 0;
while (!global.__gameBooted && tentativas++ < 300) { bombearRAF(1); await Promise.resolve(); }
if (!global.__gameBooted) { console.log('FAIL  jogo não iniciou (boot)'); process.exit(1); }
bombearRAF(3);
const teste = global.__jogoTeste;

/* ---------- modo filho: prova de sensibilidade ----------
   Com PAINEL_SEM_RENDER=1 o preâmbulo carregou o jogo com o render do
   painel neutralizado: aqui só se mede o painel com XP e elementos
   montados e imprime o resultado em JSON. Sem o render, o painel fica
   vazio (os stubs não parseiam o HTML estático) — e a estrutura (HTML,
   ganchos, fonte) continua intacta. */
if (process.env.PAINEL_SEM_RENDER) {
  const estrut = [
    /function refreshPainelCard\(\)\{/.test(gameSrc),
    html.includes('id="painelCard"'),
    typeof teste.estadoPainel === 'function',
  ].every(Boolean);
  teste.definirXp(120);
  teste.definirMoedas(77);
  teste.definirElementos({ voar: 2, praia: 1 });
  const pr = teste.estadoPainel();
  console.log('PAINEL_SEM_RENDER_JSON ' + JSON.stringify({ estruturaOk: estrut, resumo: pr.resumo, elementos: pr.elementos }));
  process.exit(0);
}

// ---------- verificações ----------
const falhas = [];
let total = 0;
function ok(cond, descricao) { total++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas.push(descricao); }
function passo(n, dt) { for (let i = 0; i < n; i++) teste.passo(dt || 1 / 60); }
function esperarFimNoite() {
  for (let i = 0; i < 60 && teste.estadoCelebracao().ativa; i++) passo(10);
  passo(40);
}
const el = id => document.getElementById(id);
const telaVisivel = id => el(id).classList.contains('show');
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const menuHtml = html.slice(html.indexOf('id="scrMenu"'), html.indexOf('id="tela-intro"'));
const progHtml = menuHtml.slice(menuHtml.indexOf('menuColProg'));
const howHtml = html.slice(html.indexOf('id="scrHow"'), html.indexOf('id="scrSettings"'));
const LINHA_PAINEL = '🏠 Painel da Agência: o cartão no topo do menu mostra tudo num olhar só — suas ⭐, seu nível e XP, os elementos que você colheu, as receitas desbloqueadas, o sonho criado pronto e o preparado para a noite — e os botões 🛒 LOJA e 🧪 OFICINA abrem a loja e a oficina sem sair do menu!';
// helpers do fluxo da manhã (mesmo padrão do harness da preparação)
function limparSorteios() { teste.limparDourado(); teste.limparRelampago(); teste.limparEspeciais(); }
function entregarTudo() {
  const totalEnt = teste.estadoNoite().entregas;
  for (let k = 0; k < totalEnt; k++) { teste.entregarPrimeira(); passo(2); }
  esperarFimNoite();
}
function entrarNoDia() {
  teste.moverJogador(0, 12, 0);
  el('btnEndDay').click();
  passo(3);
  const d = teste.estadoDia();
  ok(!!d && d.emDia, 'o dia começou (emDia=true)');
  return d;
}
const nomeSonho = {};
[...gameSrc.matchAll(/\{id:'(voar|mar|praia|juventude|festa|tesouro|aventura)',name:'([^']+)'/g)]
  .forEach(m => { nomeSonho[m[1]] = m[2]; });
function botaoPrep(id) {
  const nome = nomeSonho[id];
  let achado = null;
  const andar = e => {
    if (!e || achado) return;
    if (e.textContent === 'PREPARAR' || e.textContent === '★ PREPARADO') {
      const p = e.parentNode;
      if (p && String(p.innerHTML || '').includes('>' + nome + '<')) achado = e;
    }
    (e.children || []).forEach(andar);
  };
  andar(el('ofiPrepList'));
  return achado;
}

/* ---------- A. fonte e estrutura ---------- */
ok(/function refreshPainelCard\(\)\{/.test(gameSrc), 'fonte: refreshPainelCard existe');
const corpoMenu = gameSrc.slice(gameSrc.indexOf('function refreshMenu(){'), gameSrc.indexOf('function refreshStats(){'));
ok(corpoMenu.indexOf('refreshPainelCard();') >= 0 && corpoMenu.indexOf('refreshPainelCard();') < corpoMenu.indexOf('refreshDailyCard();'),
  'fonte: refreshMenu chama refreshPainelCard() antes de refreshDailyCard()');
ok(/var lojaFrom='fim';/.test(gameSrc), "fonte: origem da Loja (lojaFrom='fim')");
ok(/function abrirLojaDoMenu\(\)\{[^}]*lojaFrom='menu'[^}]*buildShop\(\)[^}]*showScreen\('scrShop'\)/.test(gameSrc),
  'fonte: abrirLojaDoMenu marca a origem, reconstrói a Loja e mostra a tela');
ok(/\$\('btnNextNight'\)\.textContent=lojaFrom==='menu'\?'VOLTAR AO MENU':'COMEÇAR A NOITE '\+SAVE\.night\+' →';/.test(gameSrc),
  'fonte: buildShop escreve o rótulo do botão conforme a origem da Loja');
const hNext = gameSrc.slice(gameSrc.indexOf("$('btnNextNight').addEventListener"), gameSrc.indexOf("$('btnNextNight').addEventListener") + 300);
ok(hNext.includes("lojaFrom==='menu'") && hNext.includes("refreshMenu();showScreen('scrMenu')") && hNext.includes('startNight(SAVE.night)'),
  'fonte: btnNextNight volta ao menu quando a Loja veio do painel, senão começa a noite');
const hShop = gameSrc.slice(gameSrc.indexOf("$('btnToShop').addEventListener"), gameSrc.indexOf("$('btnToShop').addEventListener") + 900);
ok(hShop.includes("lojaFrom='fim';buildShop();"),
  'fonte: o caminho do fim de noite declara a origem fim antes de abrir a Loja');
ok(gameSrc.includes("$('btnPainelLoja').addEventListener('click',function(){sfx('click');abrirLojaDoMenu();});"),
  'fonte: botão 🛒 LOJA do painel abre a Loja pelo painel');
ok(gameSrc.includes("$('btnPainelOficina').addEventListener('click',function(){sfx('click');openOficina('menu');});"),
  'fonte: botão 🧪 OFICINA do painel abre a Oficina com origem menu');
const corpoPainel = gameSrc.slice(gameSrc.indexOf('function refreshPainelCard(){'), gameSrc.indexOf('function refreshPainelCard(){') + 2200);
ok(!corpoPainel.includes('THREE.') && !corpoPainel.includes('new THREE'),
  'fonte: o painel é só DOM (nenhuma mesh nova no render)');
ok(typeof teste.estadoPainel === 'function' && typeof teste.abrirLojaDoMenu === 'function',
  'ganchos estadoPainel/abrirLojaDoMenu expostos');
ok(/\{id:'juventude',name:'Jovem'/.test(gameSrc), "divergência preservada: id do tipo Jovem é 'juventude'");
ok(/id:'festa',name:'Festa',color:0xb78bff/.test(gameSrc), 'divergência preservada: cor do tipo Festa é #b78bff');
['painelCard', 'painelResumo', 'painelBarWrap', 'painelBarFill', 'painelProxima', 'painelElementos', 'painelReceitas', 'painelPronto', 'painelPreparado', 'btnPainelLoja', 'btnPainelOficina'].forEach(id =>
  ok(html.includes('id="' + id + '"'), 'HTML: id="' + id + '" existe'));
const acaoHtml = menuHtml.slice(menuHtml.indexOf('menuColAcao'), menuHtml.indexOf('menuColResto'));
const meioHtml = menuHtml.slice(menuHtml.indexOf('menuColMeio'), menuHtml.indexOf('menuColProg'));
ok(acaoHtml.indexOf('id="painelCard"') < 0 && progHtml.indexOf('id="painelCard"') < 0
  && meioHtml.indexOf('id="painelCard"') > meioHtml.indexOf('class="menuMeta"')
  && meioHtml.indexOf('id="painelCard"') < meioHtml.indexOf('id="dailyCard"'),
  'HTML: o painel é o 2º item da coluna do meio, depois do status e antes do desafio (saiu da ação no ciclo das três colunas, 2026-12-08: é o que deixa o menu caber em 1920×1000)');
ok(/#painelCard\{[^}]*border-radius:16px/.test(estilos), 'CSS: #painelCard com a cara dos outros cartões (raio 16px)');
ok(estilos.includes('#scrMenu #painelCard{padding:10px 15px 9px;}'),
  'CSS: o painel respira menos no desktop largo, como os outros cartões');
const parasHow = [...howHtml.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1]);
ok(parasHow.length === 67, `scrHow com 67 parágrafos (66 + a linha do Painel — ${parasHow.length})`);
ok(howHtml.includes(LINHA_PAINEL), 'scrHow tem a linha nova do Painel da Agência');
ok(howHtml.split('Painel da Agência').length - 1 === 1, 'a linha do painel aparece uma só vez na ajuda');

/* ---------- B–F. conteúdo do painel (render) ---------- */
function painel() { return teste.estadoPainel(); }
// B. resumo zerado (save novo)
let p = painel();
ok(p.resumo === '⭐ 0 · 🌟 Nv. 1 — 0/50 XP', `resumo zerado: "${p.resumo}"`);
ok(p.barraVisivel === true && p.barra === '0%', `barra de XP visível em 0% (visível=${p.barraVisivel}, width=${p.barra})`);
ok(p.proxima === '🌙 Próxima: Noite 1 · 3 pedidos', `próxima noite zerada: "${p.proxima}"`);
ok(p.elementos === '✨ Elementos: 🪽 0 · 🌊 0 · 🏖️ 0 · 🌱 0 · 🎉 0 · 💎 0 · 🗺️ 0', `elementos zerados: "${p.elementos}"`);
ok(p.receitas === '✨ Receitas: 2/17 desbloqueadas', `receitas zeradas: "${p.receitas}"`);
ok(p.pronto === null && p.preparado === null, 'sem sonho pronto e sem preparado no save zerado');
// C. XP e nível (inclui o máximo, sem barra)
teste.definirMoedas(123);
teste.definirXp(120);
p = painel();
ok(p.resumo === '⭐ 123 · 🌟 Nv. 2 — 70/100 XP', `resumo com XP: "${p.resumo}"`);
ok(p.barraVisivel === true && p.barra === '70%', `barra em 70% (width=${p.barra})`);
teste.definirXp(2250);
p = painel();
ok(p.resumo === '⭐ 123 · 🌟 Nv. 10 — nível máximo!', `resumo no nível máximo: "${p.resumo}"`);
ok(p.barraVisivel === false, 'barra some no nível máximo');
teste.definirXp(0);
teste.definirMoedas(0);
// E. elementos com contagem (nenhum par completo: nada criável ainda)
teste.definirElementos({ voar: 2, mar: 0, praia: 1, juventude: 3, festa: 0, tesouro: 9, aventura: 0 });
p = painel();
ok(p.elementos === '✨ Elementos: 🪽 2 · 🌊 0 · 🏖️ 1 · 🌱 3 · 🎉 0 · 💎 9 · 🗺️ 0', `elementos com contagem: "${p.elementos}"`);
// F. receitas: contagem, "dá para criar" e sonho pronto
p = painel();
ok(p.receitas === '✨ Receitas: 2/17 desbloqueadas', `receitas sem par completo: "${p.receitas}"`);
teste.definirElementos({ praia: 1, mar: 1 });
p = painel();
ok(p.receitas === '✨ Dá para criar agora: 🏖️ Férias Encantadas (×1.5)!', `receita criável: "${p.receitas}"`);
teste.definirPronto('ferias');
p = painel();
ok(p.pronto === '✨ 🏖️ Férias Encantadas pronto — entra primeiro na mochila!', `sonho pronto: "${p.pronto}"`);
ok(p.receitas === '✨ Receitas: 2/17 desbloqueadas', 'com um pronto, a linha de receitas volta à contagem');
teste.definirPronto(null);
teste.definirElementos({ voar: 0, mar: 0, praia: 0, juventude: 0, festa: 0, tesouro: 0, aventura: 0 });

/* ---------- G. preparado: o fluxo real da manhã ---------- */
// fixa o dia no desenho de Nv.1 (3 essências): missões pré-completas e
// desafio inalcançável, como no harness da preparação — sem isso o XP
// da noite cruzaria o nível e o dia nasceria com 4 essências
[['entregas', 5], ['tipo-voar', 3], ['especial', 1], ['segredo', 1],
 ['combo', 3], ['cadeia', 1], ['dourado', 1], ['rasante', 10],
 ['investida', 2], ['criado', 1], ['historia', 1], ['noiteLimpa', 2]]
.forEach(function(t) { teste.registrarMissaoTeste(t[0], t[1]); });
teste.forcarDesafio('deliver15');
teste.definirNivel(1);
teste.novaNoite(1);
passo(5);
limparSorteios();
entregarTudo();
entrarNoDia();
ok(teste.estadoEssencias().total === 3 && teste.estadoEssencias().coletadas === 0,
  'o dia nasce com 3 essências');
for (let i = 0; i < 3; i++) {
  ok(teste.voarAteEssencia(i), `voarAteEssencia(${i}) teleporta para a essência`);
  passo(3);
}
ok(teste.estadoEssencias().coletadas === 3, '3/3 essências coletadas');
ok(teste.abrirOficinaDia(), 'a Oficina abre pelo dia para preparar');
passo(2);
const bVoar = botaoPrep('voar');
ok(!!bVoar, 'o botão PREPARAR da linha de Voar existe');
bVoar.click();
passo(2);
const pr1 = teste.estadoPreparacao();
ok(!!pr1 && !!pr1.preparado && pr1.preparado.tipo === 'voar' && pr1.preparado.noite === 2,
  `o clique em PREPARAR prepara Voar para a Noite 2 (noite=${pr1 && pr1.preparado && pr1.preparado.noite})`);
ok(teste.voltarAoDia(), 'voltarAoDia volta ao dia');
passo(2);
el('btnDiaMenu').click();
passo(3);
ok(telaVisivel('scrMenu'), 'do dia, MENU volta ao menu');
p = painel();
ok(p.preparado === '★ Voar preparado para a noite (+25%)', `preparado da noite atual no painel: "${p.preparado}"`);
ok(p.proxima === '🌙 Próxima: Noite 2 · 5 pedidos', `próxima Noite 2: "${p.proxima}"`);
// só da noite atual: o preparado de ontem some quando a campanha passa
// dele — jogar a Noite 3 até o fim (pulo pelo gancho) avança SAVE.night
// para 4 SEM expirar o preparado (ele era da Noite 2): órfão, o painel
// esconde. (novaNoite sozinha NÃO move a campanha: SAVE.night só avança
// no fim de noite — por isso o painel ainda mostrava a Noite 2 durante
// a Noite 3 pulada; o painel estava certo e o check anterior, errado.)
teste.novaNoite(3);
passo(3);
p = painel();
ok(p.preparado === '★ Voar preparado para a noite (+25%)' && p.proxima === '🌙 Próxima: Noite 2 · 5 pedidos',
  'novaNoite não move a campanha: durante a Noite 3 pulada o painel ainda mostra o preparado e a Noite 2');
entregarTudo();
teste.voltarMenu();
passo(3);
ok(telaVisivel('scrMenu'), 'voltar ao menu depois da Noite 3 pulada');
p = painel();
ok(p.preparado === null, 'preparado órfão (de outra noite) não aparece no painel');
ok(p.proxima === '🌙 Próxima: Noite 4 · 8 pedidos', `a campanha avançou para a Noite 4: "${p.proxima}"`);

/* ---------- H. botões com CLIQUE REAL ---------- */
const resumoAntes = painel().resumo;
ok(telaVisivel('scrMenu') && !telaVisivel('scrShop'), 'começa no menu');
el('btnPainelLoja').click();
ok(telaVisivel('scrShop') && !telaVisivel('scrMenu'), 'clique em 🛒 LOJA abre a Loja');
ok(el('btnNextNight').textContent === 'VOLTAR AO MENU', `Loja do painel com VOLTAR AO MENU ("${el('btnNextNight').textContent}")`);
// o desvio pela Oficina preserva a origem da Loja
el('btnShopOficina').click();
ok(telaVisivel('scrOficina'), '🧪 OFICINA na Loja abre a Oficina');
el('btnOfiBack').click();
ok(telaVisivel('scrShop') && el('btnNextNight').textContent === 'VOLTAR AO MENU',
  'voltar da Oficina para a Loja do painel mantém VOLTAR AO MENU');
el('btnNextNight').click();
ok(telaVisivel('scrMenu') && !telaVisivel('scrShop'), 'VOLTAR AO MENU devolve ao menu');
ok(painel().resumo === resumoAntes, `de volta ao menu, o painel redesenhou com o mesmo estado ("${painel().resumo}")`);
// a Oficina pelo painel abre e volta
el('btnPainelOficina').click();
ok(telaVisivel('scrOficina') && !telaVisivel('scrMenu'), 'clique em 🧪 OFICINA abre a Oficina');
ok(el('btnOfiBack').textContent === 'VOLTAR', `voltar da Oficina do painel é VOLTAR ("${el('btnOfiBack').textContent}")`);
el('btnOfiBack').click();
ok(telaVisivel('scrMenu'), 'VOLTAR da Oficina devolve ao menu');
// o fim de noite restaura COMEÇAR A NOITE (pelo caminho real: jogar a Noite 1)
teste.novaNoite(1);
passo(3);
entregarTudo();
ok(telaVisivel('scrEnd'), 'fim da Noite 1 abre o resumo');
el('btnToShop').click();
ok(telaVisivel('scrShop') && el('btnNextNight').textContent === 'COMEÇAR A NOITE 2 →',
  `Loja do fim de noite com COMEÇAR A NOITE 2 ("${el('btnNextNight').textContent}")`);
teste.voltarMenu();
passo(3);
ok(telaVisivel('scrMenu'), 'voltar ao menu depois do fim de noite');

/* ---------- I. censo de meshes na Noite 4 ---------- */
teste.novaNoite(4);
passo(3);
const m4 = teste.estadoMalhas();
console.log(`   [censo] Noite 4: total=${m4.total} visíveis=${m4.visiveis}`);
ok(m4.total < 900, `censo Noite 4: total ${m4.total} < 900`);
ok(m4.visiveis < 900, `censo Noite 4: visíveis ${m4.visiveis} < 900`);

/* ---------- D. próxima noite até o jogo completo ---------- */
// a campanha anda uma noite por fim de noite (o pulo novaNoite não
// move): Noite 2 → 3, Noite 3 → 4, Noite 4 → jogo completo
teste.novaNoite(2);
passo(3);
entregarTudo();
teste.voltarMenu();
passo(3);
p = painel();
ok(p.proxima === '🌙 Próxima: Noite 3 · 6 pedidos', `próxima Noite 3: "${p.proxima}"`);
teste.novaNoite(3);
passo(3);
entregarTudo();
teste.voltarMenu();
passo(3);
p = painel();
ok(p.proxima === '🌙 Próxima: Noite 4 · 8 pedidos', `próxima Noite 4: "${p.proxima}"`);
teste.novaNoite(4);
passo(3);
entregarTudo();
teste.voltarMenu();
passo(3);
p = painel();
ok(p.proxima === '🌙 Jogo completo!', `jogo completo: "${p.proxima}"`);

/* ---------- J. prova de sensibilidade ---------- */
const { execFileSync } = require('child_process');
let sensOk = false;
try {
  const saida = execFileSync(process.execPath, [__filename], {
    env: Object.assign({}, process.env, { PAINEL_SEM_RENDER: '1' }), encoding: 'utf-8', timeout: 120000,
  });
  const m = saida.match(/PAINEL_SEM_RENDER_JSON (\{.*\})/);
  const ant = m && JSON.parse(m[1]);
  console.log(`sensibilidade (render neutralizado): estruturaOk=${ant && ant.estruturaOk}, resumo=${JSON.stringify(ant && ant.resumo)} — contra "⭐ 77 · 🌟 Nv. 2 — 70/100 XP" com o render`);
  sensOk = !!ant && ant.estruturaOk === true && ant.resumo === '' && ant.elementos === '';
} catch (e) { console.log('sensibilidade: filho falhou:', (e.message || '').slice(0, 200)); }
ok(sensOk, 'prova de sensibilidade: sem o render, o painel fica vazio apesar do XP 120 e dos elementos, e a estrutura continua intacta');

console.log(falhas.length === 0 ? `\nHARNESS PAINEL (hospedada): OK (${total}/${total})` : `\nHARNESS PAINEL (hospedada): ${falhas.length} FALHA(S) de ${total}`);
process.exit(falhas.length === 0 ? 0 : 1);

})();
