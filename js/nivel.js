// nivel.js — 📈 XP + Nível de Entregador: a segunda régua de
// progressão do jogo (Evolução Definitiva, Fase 4, fatia 1, 2026-12-08).
// O XP vem de tudo o que o jogador já faz (entregas e ações de bônus —
// os valores vivem em NIVEL.xp); subir de nível NUNCA paga ⭐ — paga
// desbloqueios reais, um por sistema que já existe (a lista vive em
// NIVEL.desbloqueios). A curva é 50×L: subir do nível L para L+1 custa
// 50×L XP, então o nível N pede 25×N×(N−1) XP acumulados (Nv.2 = 50,
// Nv.3 = 150, Nv.10 = 2250). O nível é derivado do XP total — o save
// guarda os dois, mas o XP manda: se divergirem, o nível é recalculado
// (a migração de saves antigos faz o mesmo). Puro como Titulos: sem
// tocar na cena, só no save — o jogo chama ganhar() nos eventos e lê
// estado() no menu, no resumo e nos sistemas que os desbloqueios mexem.
const Nivel = (() => {
  // Garante o nível salvo (saves antigos não têm: começam no 1, com 0
  // XP). Não salva sozinho: quem ganha XP salva (ver ganhar).
  function garantir(save) {
    if (!save.nivel || typeof save.nivel !== 'object') save.nivel = { xp: 0, nivel: 1 };
    if (typeof save.nivel.xp !== 'number' || save.nivel.xp < 0) save.nivel.xp = 0;
    save.nivel.xp = Math.floor(save.nivel.xp);
    save.nivel.nivel = nivelPara(save.nivel.xp);
    return save.nivel;
  }

  // XP acumulado para ALCANÇAR o nível N (N=1 pede 0): 25×N×(N−1).
  function xpAcumulado(nivel) {
    const n = Math.max(1, Math.min(Math.floor(nivel) || 1, NIVEL.maximo));
    return 25 * n * (n - 1);
  }

  // XP que falta para subir do nível L para L+1 (50×L); null no máximo.
  function xpParaProximo(nivel) {
    const n = Math.max(1, Math.min(Math.floor(nivel) || 1, NIVEL.maximo));
    return n >= NIVEL.maximo ? null : NIVEL.xpPorNivel * n;
  }

  // O nível que X XP totais alcançam (1..maximo). Puro, para o teste e
  // para a migração usarem sem tocar no save.
  function nivelPara(xp) {
    const total = Math.max(0, Math.floor(xp) || 0);
    let nivel = 1;
    for (let n = 2; n <= NIVEL.maximo; n++) {
      if (total >= xpAcumulado(n)) nivel = n;
    }
    return nivel;
  }

  // O desbloqueio do nível N (null quando o nível não destrava nada).
  function desbloqueioEm(nivel) {
    return NIVEL.desbloqueios.find(d => d.nivel === nivel) || null;
  }

  // O próximo desbloqueio a partir do nível atual (null quando não há
  // mais nenhum — o último é o do Nv.10).
  function proximoDesbloqueio(nivel) {
    const n = Math.max(1, Math.min(Math.floor(nivel) || 1, NIVEL.maximo));
    return NIVEL.desbloqueios.find(d => d.nivel > n) || null;
  }

  // Estado pronto para mostrar no menu, no resumo e nas estatísticas:
  // o nível atual, o XP total e no nível, o que falta para o próximo e
  // o próximo desbloqueio (null no máximo, quando a barra some).
  function estado(save) {
    const nv = garantir(save);
    const nivel = nv.nivel;
    const total = nv.xp;
    const base = xpAcumulado(nivel);
    const falta = xpParaProximo(nivel);
    const prox = proximoDesbloqueio(nivel);
    return {
      nivel,
      xp: total,
      xpNoNivel: total - base,
      xpParaProximo: falta,
      pct: falta === null ? 100 : Math.min(100, Math.round(((total - base) / falta) * 100)),
      maximo: nivel >= NIVEL.maximo,
      proximo: prox ? { nivel: prox.nivel, icone: prox.icone, nome: prox.nome, desc: prox.desc } : null,
      desbloqueios: NIVEL.desbloqueios.map(d => ({
        nivel: d.nivel, icone: d.icone, nome: d.nome, desc: d.desc,
        desbloqueado: nivel >= d.nivel,
      })),
    };
  }

  // Ganha XP e sobe de nível quando cruzar o marco. Devolve { ganho,
  // subiu, nivelNovo, desbloqueios }: subiu = subiu agora · nivelNovo
  // = o nível novo (ou o atual, se não subiu) · desbloqueios = os
  // desbloqueios destravados nesta subida (vazio sem subida — o do
  // nível novo, quando houver). Se o ganho pular vários níveis de uma
  // vez, todos os desbloqueios do caminho entram na lista — cada um
  // uma só vez — e o nível vai direto para o alcançado. Sem XP, não
  // paga nada e não salva (chamar a cada evento é barato e seguro).
  // O nível nunca paga ⭐: a recompensa é o desbloqueio em si.
  function ganhar(save, qtd) {
    const ganho = Math.max(0, Math.floor(qtd) || 0);
    if (ganho <= 0) return { ganho: 0, subiu: false, nivelNovo: garantir(save).nivel, desbloqueios: [] };
    const nv = garantir(save);
    const antes = nv.nivel;
    nv.xp += ganho;
    nv.nivel = nivelPara(nv.xp);
    Save.save(save);
    if (nv.nivel <= antes) return { ganho, subiu: false, nivelNovo: nv.nivel, desbloqueios: [] };
    const desbloqueios = [];
    for (let n = antes + 1; n <= nv.nivel; n++) {
      const d = desbloqueioEm(n);
      if (d) desbloqueios.push({ nivel: d.nivel, icone: d.icone, nome: d.nome, desc: d.desc });
    }
    return { ganho, subiu: true, nivelNovo: nv.nivel, desbloqueios };
  }

  // --- Os desbloqueios, lidos pelos sistemas que eles mexem. Cada um
  // é uma fiação de 1 linha no sistema dele — o nível só diz quantos. ---

  // Nv.2 — quantas essências douradas o dia tem (3, ou 4 no Nv.2+).
  function essenciasQuantidade(save) {
    return DIA.essencias.quantidade + (garantir(save).nivel >= 2 ? 1 : 0);
  }

  // Nv.5 — quantos segredos a noite esconde (3, ou 4 no Nv.5+; a
  // Infinita não muda — 1 por onda, como sempre).
  function segredosQuantidade(save) {
    return SEGREDOS.quantidade + (garantir(save).nivel >= 5 ? 1 : 0);
  }

  // Nv.7 — usos extras de Pó do Sono por noite (0, ou 1 no Nv.7+ —
  // soma aos usos que o nível da loja já dá).
  function usosPoExtra(save) {
    return garantir(save).nivel >= 7 ? 1 : 0;
  }

  // Nv.10 — vidas extras na Noite Infinita (0, ou 1 no Nv.10 — a
  // corrida começa com 4 ❤ em vez de 3).
  function vidasInfinitoExtra(save) {
    return garantir(save).nivel >= 10 ? 1 : 0;
  }

  return {
    garantir, xpAcumulado, xpParaProximo, nivelPara, desbloqueioEm,
    proximoDesbloqueio, estado, ganhar, essenciasQuantidade,
    segredosQuantidade, usosPoExtra, vidasInfinitoExtra,
  };
})();
