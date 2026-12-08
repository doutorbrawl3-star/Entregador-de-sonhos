// teste-hospedada-telas-linguagem.js — verifica a AUDITORIA de "telas numa
// só linguagem" (Missão 02, Fase B, 2026-12-07) na versão HOSPEDADA
// (artifact entregador-de-sonhos-3d): a auditoria nos arquivos achou 2
// divergências — a pausa era a única tela com cartão interno e título h2,
// e o erro era a única tela sem botão de ação. Na hospedada as 12 telas
// JÁ falam a mesma língua (.panel + h1.title + bigbtn/ghostbtn) e o
// boot/erro JÁ tem o botão TENTAR DE NOVO com o gradiente do bigbtn —
// então aqui não há o que mudar, só o que travar: este harness é o
// contrato da linguagem. (A 12ª tela é a scrHistorias, criada no ciclo
// das colunas flex, 2026-12-08.) Se uma tela futura destoar (título com
// outra tag, sem painel, sem ação primária), ele aponta. Só estrutura/CSS:
// nenhuma regra do jogo muda, 0 malhas novas.
// Uso: node teste-hospedada-telas-linguagem.js (sai com código 0 se passar)
const fs = require('fs');

const DIR = '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');

let falhas = 0;
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas++; }

// ---------- as 12 telas ----------
const ESPERADAS = ['scrMenu', 'tela-intro', 'scrHow', 'scrHistorias', 'scrSettings', 'scrStats',
  'scrShop', 'scrOficina', 'scrEnd', 'scrPause', 'scrOver', 'scrInfEnd'];
const idsTela = [...html.matchAll(/<div class="screen[^"]*" id="([^"]+)">/g)].map(m => m[1]);
ok(idsTela.length === 12, `12 telas na hospedada (${idsTela.length}: ${idsTela.join(', ')})`);
const faltando = ESPERADAS.filter(e => !idsTela.includes(e));
ok(faltando.length === 0, `todas as telas esperadas presentes${faltando.length ? ` (faltando ${faltando.join(', ')})` : ''}`);

// fatia de cada tela: do seu <div class="screen" até o próximo (ou o #errBox)
const fatia = id => {
  const ini = html.indexOf(`id="${id}"`);
  const prox = html.indexOf('<div class="screen', ini + 1);
  return html.slice(ini, prox < 0 ? html.indexOf('<div id="errBox">') : prox);
};

// ---------- o contrato: painel + título h1 + ação primária, em todas ----------
// (o mesmo contrato que o teste de fumaça trava nos arquivos, traduzido
// para os nomes da hospedada: .panel / h1.title / .bigbtn / .ghostbtn)
const semPainel = ESPERADAS.filter(id => !fatia(id).includes('class="panel"'));
ok(semPainel.length === 0, `toda tela tem .panel (${semPainel.length ? 'faltando em ' + semPainel.join(', ') : '11/11'})`);
const semTitulo = ESPERADAS.filter(id => (fatia(id).match(/<h1 class="title"/g) || []).length !== 1);
ok(semTitulo.length === 0, `toda tela tem exatamente um h1.title (${semTitulo.length ? 'fora em ' + semTitulo.join(', ') : '11/11'})`);
const semPrimaria = ESPERADAS.filter(id => !fatia(id).includes('class="bigbtn"'));
ok(semPrimaria.length === 0, `toda tela tem ação primária .bigbtn (${semPrimaria.length ? 'faltando em ' + semPrimaria.join(', ') : '11/11'})`);
// nenhum título de tela com outra tag: zero h2 no arquivo inteiro
const h2s = (html.match(/<h2/g) || []).length;
ok(h2s === 0, `nenhum h2 no arquivo (título de tela é sempre h1.title — ${h2s} encontrados)`);

// ---------- a pausa, tela por tela: igual às outras, não exceção ----------
const pausa = fatia('scrPause');
ok(pausa.includes('<h1 class="title" style="font-size:30px">PAUSADO</h1>'),
  'pausa com título h1.title 30px (PAUSADO)');
ok(pausa.includes('<p class="subtitle" id="pausaSub">A noite está te esperando — o tempo está congelado.</p>'),
  'pausa com subtítulo .subtitle com id pausaSub (o aviso de confirmação escreve nele)');
ok(pausa.includes('id="btnResume"') && pausa.includes('id="btnPauseRetry"') && pausa.includes('id="btnPauseMenu"'),
  'pausa com os 3 botões (CONTINUAR, REINICIAR, MENU)');
ok((pausa.match(/class="bigbtn"/g) || []).length === 1 && (pausa.match(/class="ghostbtn"/g) || []).length === 2,
  'pausa com 1 ação primária e 2 secundárias (hierarquia das outras telas)');
// o título da pausa tem o mesmo tamanho dos outros títulos de fim de noite
// (o do menu não tem tamanho inline: herda a regra h1.title, mínimo 30px)
const tamanhos = ESPERADAS.map(id => (fatia(id).match(/<h1 class="title" style="font-size:(\d+)px"/) || [])[1]);
ok(tamanhos.every((t, i) => t === '27' || t === '28' || t === '30' || (ESPERADAS[i] === 'scrMenu' && t === undefined)),
  `títulos das telas em 27/28/30px, o do menu na regra base (${tamanhos.join(', ')})`);
ok(/h1\.title\{[^}]*font-size:clamp\(30px,8\.5vw,46px\)/.test(html),
  'regra base h1.title com mínimo de 30px (o título do menu vive nela)');

// ---------- o erro/boot: botão de ação com a língua do botão primário ----------
// (o equivalente do RECARREGAR dos arquivos: a hospedada já tinha o
// TENTAR DE NOVO — o contrato é que ele continue falando a mesma língua)
ok(html.includes('<button id="bootRetry" onclick="location.reload()">'),
  'boot/erro tem o botão TENTAR DE NOVO com reload');
ok(/\.bigbtn,.buybtn,#bootRetry\{background:linear-gradient\(180deg,var\(--dourado-claro\),var\(--dourado-escuro\)\)/.test(html),
  'TENTAR DE NOVO usa o gradiente dourado do .bigbtn (mesma língua do primário)');
ok(/#bootRetry\{[^}]*display:none/.test(html),
  'TENTAR DE NOVO escondido até o boot falhar (display:none)');

// ---------- preservados: divergências conhecidas entre as versões ----------
ok(html.includes("id: 'juventude'") || html.includes('"juventude"') || html.includes('juventude'),
  'divergência preservada: o tipo Jovem continua com id juventude na hospedada');
ok(!html.includes('class="painel"'),
  'a hospedada nunca usou .painel (só .panel) — nada a remover aqui');

console.log(falhas === 0 ? '\nHARNESS TELAS-LINGUAGEM: OK' : `\nHARNESS TELAS-LINGUAGEM: ${falhas} FALHA(S)`);
process.exit(falhas === 0 ? 0 : 1);
