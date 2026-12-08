// historias.js — Histórias dos Moradores: a coleção narrativa do bairro.
// Cada morador tem 3 capítulos curtos (MORADORES[i].historia), contados
// em ordem — quem ele é, o que ele sonha, o que mudou desde que os
// sonhos chegam. Revelar um capítulo nunca interrompe o jogo: a entrega
// noturna na casa dele, a descoberta do desejo dele de dia e a entrega
// ao dorminhoco revelam o próximo capítulo; o anúncio é uma linha curta
// na mensagem da entrega e o texto completo vive no cartão 📖 HISTÓRIAS
// do menu. Completar os 3 capítulos de um morador paga +10 ⭐ uma só
// vez (HISTORIAS.bonusCompleta — 80 ⭐ finitos no total, como o Álbum e
// os Títulos). Ideia da Fase 2 do EVOLUCAO-DEFINITIVA.md ("histórias
// descobertas aos poucos por entrega, investigação e eventos") e da
// pesquisa de narrativa ambiental (o objeto do jardim já contava quem
// mora ali sem texto; agora o morador conta, com palavras, sem parar
// o jogo para isso).
const Historias = (() => {
  // Garante as histórias no save (saves antigos não têm: começam vazias).
  // caps = { indiceDoMorador: capítulos descobertos (0..3) } ·
  // recompensa = { indiceDoMorador: true } quando o +10 já foi pago ·
  // ultima = { morador, capitulo } do capítulo revelado por último (para
  // o cartão do menu marcar o texto novo). Não salva sozinho: quem
  // revela salva (revelar).
  function garantir(save) {
    if (!save.historias || typeof save.historias !== 'object'
      || typeof save.historias.caps !== 'object'
      || typeof save.historias.recompensa !== 'object') {
      save.historias = { caps: {}, recompensa: {}, ultima: null };
    }
    if (!('ultima' in save.historias)) save.historias.ultima = null;
    return save.historias;
  }

  // Quantos capítulos um morador já revelou (0..3), com o save validado.
  function capsDe(save, idx) {
    const h = garantir(save);
    const n = h.caps[idx];
    return (typeof n === 'number' && n >= 0 && n <= HISTORIAS.capitulosPorMorador) ? Math.floor(n) : 0;
  }

  // Estado pronto para mostrar no menu e nas estatísticas.
  function estado(save) {
    const h = garantir(save);
    const porMorador = MORADORES.map((m, i) => ({
      indice: i,
      nome: m.nome,
      curto: m.curto,
      descobertos: capsDe(save, i),
      total: HISTORIAS.capitulosPorMorador,
      completo: capsDe(save, i) >= HISTORIAS.capitulosPorMorador,
      recompensaPaga: !!h.recompensa[i],
      // os textos já revelados, na ordem — o que falta não entra aqui
      textos: (m.historia || []).slice(0, capsDe(save, i)),
    }));
    const descobertos = porMorador.reduce((s, p) => s + p.descobertos, 0);
    return {
      porMorador,
      descobertos,
      total: MORADORES.length * HISTORIAS.capitulosPorMorador,
      completos: porMorador.filter(p => p.completo).length,
      moradores: MORADORES.length,
      bonusCompleta: HISTORIAS.bonusCompleta,
      ultima: h.ultima,
    };
  }

  // Revela o próximo capítulo de um morador. Devolve { novo, capitulo,
  // completo, recompensa, texto }: novo = um capítulo foi revelado agora
  // · capitulo = quantos ele tem agora (1..3) · completo = os 3 já estão
  // lá · recompensa = ⭐ pagas agora (só na primeira vez que a história
  // fecha) · texto = o capítulo revelado (null se não houve revelação).
  // Um morador com a história completa não revela mais nada e nunca paga
  // duas vezes — revelar é idempotente depois do 3º capítulo.
  function revelar(save, idxMorador) {
    const m = MORADORES[idxMorador];
    if (!m || !Array.isArray(m.historia) || m.historia.length < HISTORIAS.capitulosPorMorador) {
      return { novo: false, capitulo: capsDe(save, idxMorador), completo: false, recompensa: 0, texto: null };
    }
    const h = garantir(save);
    const atual = capsDe(save, idxMorador);
    if (atual >= HISTORIAS.capitulosPorMorador) {
      return { novo: false, capitulo: atual, completo: true, recompensa: 0, texto: null };
    }
    const n = atual + 1;
    h.caps[idxMorador] = n;
    h.ultima = { morador: idxMorador, capitulo: n };
    let recompensa = 0;
    const completo = n >= HISTORIAS.capitulosPorMorador;
    if (completo && !h.recompensa[idxMorador]) {
      h.recompensa[idxMorador] = true;
      save.moedas += HISTORIAS.bonusCompleta;
      recompensa = HISTORIAS.bonusCompleta;
    }
    Save.save(save);
    return { novo: true, capitulo: n, completo, recompensa, texto: m.historia[n - 1] };
  }

  return { garantir, estado, revelar, capsDe };
})();
