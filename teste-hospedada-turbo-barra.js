// teste-hospedada-turbo-barra.js — verifica a 📏 BARRA DO TURBO FORA DO
// MINIMAPA na versão HOSPEDADA (artifact entregador-de-sonhos-3d):
// o terceiro teste real no navegador (GitHub Pages, desktop 1920×1000,
// 2026-12-08) achou que a barra do turbo dos ARQUIVOS passa por trás
// do minimapa — faixa de largura total no topo do HUD, que desliza para
// dentro da faixa vertical do mapa quando um chip do contexto aparece.
// Na hospedada o defeito NÃO existe por desenho: a barrinha de stamina
// (#stamWrap, 158px) vive dentro da coluna de botões (#btnsRight,
// embaixo à direita), e o minimapa vive no topo — duas faixas verticais
// que nunca se cruzam. Este harness prova isso: estrutura (a barrinha
// mora na coluna, não no HUD do topo) + geometria (a coluna começa
// abaixo do fim do minimapa nos 5 viewports documentados, com folga).
// A correção dos arquivos (margin-right na #turbo-wrap) não se aplica
// aqui — não há #turbo-wrap na hospedada. Uso:
// node teste-hospedada-turbo-barra.js (sai com código 0 se passar)
// HOSTED_DIR=... permite rodar contra uma cópia (prova de sensibilidade).
const fs = require('fs');

const DIR = process.env.HOSTED_DIR || '/home/hatch/workspace/ts-spaces/entregador-de-sonhos-3d';
const html = fs.readFileSync(DIR + '/index.html', 'utf-8');
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

let falhas = 0;
function ok(cond, descricao) { console.log(`${cond ? 'PASS' : 'FAIL'}  ${descricao}`); if (!cond) falhas++; }

// ---------- 1. a barrinha vive na coluna de botões, não no HUD do topo ----------
ok(!html.includes('id="turbo-wrap"'),
  'a hospedada não tem a barra de largura total dos arquivos (#turbo-wrap ausente)');
const iControles = html.indexOf('<div id="controls"');
const iBtns = html.indexOf('id="btnsRight"');
const iStam = html.indexOf('id="stamWrap"');
const iDeliver = html.indexOf('id="btnDeliver"');
ok(iControles > 0 && iBtns > iControles && iStam > iBtns && iDeliver > iStam,
  '#stamWrap vive dentro de #btnsRight (coluna de botões, embaixo à direita)');
const iHud = html.indexOf('<div id="hud"');
const iMinimap = html.indexOf('id="minimap"');
ok(iHud > 0 && iMinimap > iHud && iMinimap < iControles,
  'o minimapa vive no #hud do topo, antes dos controles');

// ---------- 2. geometria: a coluna começa abaixo do fim do minimapa ----------
// Fatias de CSS: a base é o bloco <style> principal com os @media
// REMOVIDOS (há @media intercalados — prefers-reduced-motion aparece
// antes das regras do minimapa — então "até o 1º @media" cortaria a
// base). A última regra aplicável vence, como no navegador.
const blocosEstilo = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]);
const blocoPrincipal = blocosEstilo.find(b => b.includes('@media (max-width:480px)')) || '';
const tirarMedias = css => {
  let fora = '', i = 0;
  while (i < css.length) {
    const m = css.indexOf('@media', i);
    if (m < 0) { fora += css.slice(i); break; }
    fora += css.slice(i, m);
    let prof = 0, j = m;
    for (; j < css.length; j++) {
      if (css[j] === '{') prof++;
      else if (css[j] === '}') { prof--; if (prof === 0) break; }
    }
    i = j + 1;
  }
  return fora;
};
const baseCss = tirarMedias(blocoPrincipal);
const blocoMedia = cab => {
  const i = blocoPrincipal.indexOf(cab);
  if (i < 0) return '';
  let prof = 0;
  for (let j = i; j < blocoPrincipal.length; j++) {
    if (blocoPrincipal[j] === '{') prof++;
    else if (blocoPrincipal[j] === '}') { prof--; if (prof === 0) return blocoPrincipal.slice(i, j + 1); }
  }
  return '';
};
const b480 = blocoMedia('@media (max-width:480px)');
const b540 = blocoMedia('@media (orientation:landscape) and (max-height:540px)');
const b500 = blocoMedia('@media (orientation:landscape) and (max-height:500px)');
const b360 = blocoMedia('@media (orientation:landscape) and (max-height:360px)');
ok(b480.length > 0 && b540.length > 0 && b500.length > 0 && b360.length > 0,
  'os 4 blocos @media do layout existem (480px, 540px, 500px, 360px)');
// último valor aplicável de uma propriedade, na ordem dos blocos
const efetivo = (blocos, re, grupo) => {
  let v = null;
  for (const b of blocos) {
    const m = b.match(re);
    if (m) v = +(m[grupo || 1]);
  }
  return v;
};
const topoMapa = blocos => {
  let v = null;
  for (const b of blocos) {
    const m = b.match(/#minimap[^{]*\{[^}]*top:\s*(?:calc\((\d+)px|(\d+)px)/);
    if (m) v = +(m[1] || m[2]);
  }
  return v;
};
const coluna = blocos => {
  const gap = efetivo(blocos, /#btnsRight[^{]*\{[^}]*gap:\s*(\d+)px/);
  const bottom = efetivo(blocos, /#btnsRight[^{]*\{[^}]*bottom:\s*calc\((\d+)px/);
  const stamH = efetivo(blocos, /#stamWrap[^{]*\{[^}]*height:\s*(\d+)px/);
  const r1 = Math.max(
    efetivo(blocos, /#btnDash[^{]*\{[^}]*height:\s*(\d+)px/),
    efetivo(blocos, /#btnUp[^{]*\{[^}]*height:\s*(\d+)px/));
  const r2 = Math.max(
    efetivo(blocos, /#btnPowder[^{]*\{[^}]*height:\s*(\d+)px/),
    efetivo(blocos, /#btnDeliver[^{]*\{[^}]*height:\s*(\d+)px/));
  return { altura: stamH + gap + r1 + gap + r2, bottom, gap, r1, r2, stamH };
};
const mapa = blocos => {
  const top = topoMapa(blocos);
  const alt = efetivo(blocos, /#minimap[^{]*\{[^}]*height:\s*(\d+)px/);
  return { top, alt, fim: top + alt };
};
// valores de referência lidos do CSS (a conta abaixo usa os efetivos)
const cenarios = [
  { nome: 'desktop 1920×1000', H: 1000, blocos: [baseCss], mapaFim: 196, colAltura: 182 },
  { nome: 'mobile 390×844', H: 844, blocos: [baseCss, b480], mapaFim: 168, colAltura: 182 },
  { nome: 'paisagem 844×390', H: 390, blocos: [baseCss, b540, b500], mapaFim: 188, colAltura: 158 },
  { nome: 'paisagem 844×360', H: 360, blocos: [baseCss, b540, b500, b360], mapaFim: 156, colAltura: 134 },
  { nome: 'paisagem 844×320', H: 320, blocos: [baseCss, b540, b500, b360], mapaFim: 156, colAltura: 134 },
];
for (const c of cenarios) {
  const mp = mapa(c.blocos);
  const col = coluna(c.blocos);
  ok(mp.fim === c.mapaFim, `${c.nome}: o minimapa termina em ${mp.fim}px (esperado ${c.mapaFim}px)`);
  ok(col.altura === c.colAltura,
    `${c.nome}: a coluna mede ${col.altura}px (stam ${col.stamH} + gap ${col.gap} + fileira ${col.r1} + gap ${col.gap} + fileira ${col.r2} — esperado ${c.colAltura}px)`);
  const topoColuna = c.H - col.bottom - col.altura;
  const folga = topoColuna - mp.fim;
  ok(folga >= 10,
    `${c.nome}: a coluna começa ${folga}px abaixo do fim do minimapa (topo ${topoColuna}px, mapa até ${mp.fim}px)`);
}
// a barrinha é curta e fixa (158px no desktop, 132px na paisagem) —
// nunca uma faixa de largura total como a dos arquivos
const larguraStam = efetivo([baseCss], /#stamWrap[^{]*\{[^}]*width:\s*(\d+)px/);
ok(larguraStam === 158, `a barrinha tem 158px de largura no desktop (não é faixa total)`);
ok(efetivo([b540], /#stamWrap[^{]*\{[^}]*width:\s*(\d+)px/) === 132,
  'a barrinha tem 132px na paisagem (continua curta)');

console.log(falhas === 0 ? '\nTESTE HOSPEDADA TURBO-BARRA: OK' : `\nTESTE HOSPEDADA TURBO-BARRA: ${falhas} FALHA(S)`);
process.exit(falhas === 0 ? 0 : 1);
