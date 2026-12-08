// missoes.js — 🎯 Missões: objetivos de médio prazo com recompensa em ⭐ e XP
// (Evolução Definitiva, Fase 4, fatia 2, 2026-12-08). O Desafio Diário é
// 1 por dia e os Títulos são de longo prazo (só entregas totais) — entre
// os dois não havia nada que dissesse "nesta noite, faça X" além de
// entregar tudo. As missões preenchem esse meio: 12 objetivos fixos, em
// ordem, cada um celebrando um sistema que o jogador já conhece
// (entregar, especial, segredo, combo, cadeia, dourado, rasante,
// investida, criação, história, noite limpa). O cartão do menu mostra as
// 3 próximas (a 1ª é a principal e aparece no HUD durante a noite); a
// recompensa é ⭐ + XP, paga uma só vez ao concluir, com mensagem e som
// de vitória na hora — e a linha entra no resumo do fim de noite.
// O progresso de TODAS as missões incompletas anda em segundo plano
// (como os Títulos): o jogador nunca perde esforço feito antes de a
// missão aparecer no cartão — a janela de 3 é foco, não portão. As de
// modo 'max' (combo, rasante) valem o melhor numa só noite, como o
// combo do Desafio Diário. Quando as 12 acabam, o cartão vira troféu:
// 300 ⭐ e 290 XP no total, finitos como os Títulos e as histórias.
// Puro como Titulos/Nivel: sem tocar na cena — o jogo chama registrar()
// nos eventos e lê estado() no menu, no HUD e no resumo.
const Missoes = (() => {
  // A lista, na ordem: cada missão tem o evento que conta (tipo), a
  // meta, o texto do cartão, o nome curto do chip do HUD e a recompensa.
  // modo 'max' = vale o melhor valor numa só noite (combo, rasante);
  // sem modo, o progresso acumula entre as noites.
  const MISSOES = [
    { id: 'entregas-5', tipo: 'entregas', meta: 5, texto: 'Entregue 5 sonhos', chip: 'sonhos', estrelas: 15, xp: 15 },
    { id: 'tipo-voar-3', tipo: 'tipo-voar', meta: 3, texto: 'Entregue 3 sonhos de Voar', chip: 'Voar', estrelas: 15, xp: 15 },
    { id: 'especial-1', tipo: 'especial', meta: 1, texto: 'Entregue 1 Pedido Especial', chip: 'especiais', estrelas: 20, xp: 20 },
    { id: 'segredo-1', tipo: 'segredo', meta: 1, texto: 'Encontre 1 segredo do bairro', chip: 'segredos', estrelas: 20, xp: 20 },
    { id: 'combo-3', tipo: 'combo', meta: 3, texto: 'Alcance combo x3 numa noite', chip: 'combo', estrelas: 20, xp: 20, modo: 'max' },
    { id: 'cadeia-1', tipo: 'cadeia', meta: 1, texto: 'Complete 1 entrega em cadeia', chip: 'cadeia', estrelas: 25, xp: 25 },
    { id: 'dourado-1', tipo: 'dourado', meta: 1, texto: 'Entregue 1 sonho dourado', chip: 'dourados', estrelas: 25, xp: 25 },
    { id: 'rasante-10', tipo: 'rasante', meta: 10, texto: 'Voe 10s em Voo Rasante numa noite', chip: 'rasante', estrelas: 25, xp: 25, modo: 'max' },
    { id: 'investida-2', tipo: 'investida', meta: 2, texto: 'Desvie 2 investidas do Alfa', chip: 'desvios', estrelas: 30, xp: 25 },
    { id: 'criado-1', tipo: 'criado', meta: 1, texto: 'Crie 1 sonho na Oficina', chip: 'criado', estrelas: 30, xp: 30 },
    { id: 'historia-1', tipo: 'historia', meta: 1, texto: 'Complete 1 história de morador', chip: 'histórias', estrelas: 35, xp: 30 },
    { id: 'noite-limpa-2', tipo: 'noiteLimpa', meta: 2, texto: 'Complete 2 noites sem nenhum roubo', chip: 'noites limpas', estrelas: 40, xp: 40 },
  ];
  const JANELA_ATIVAS = 3; // quantas missões o cartão do menu mostra por vez

  // Totais finitos da lista inteira (o teto do que as missões pagam).
  const TOTAL_ESTRELAS = MISSOES.reduce((s, m) => s + m.estrelas, 0);
  const TOTAL_XP = MISSOES.reduce((s, m) => s + m.xp, 0);

  function porId(id) {
    return MISSOES.find(m => m.id === id) || null;
  }

  // Garante o estado das missões no save (saves antigos não têm: começam
  // vazios). Progressos de missões que não existem são descartados, para
  // nunca pagar bônus por engano nem mostrar missão que não existe.
  function garantir(save) {
    if (!save.missoes || typeof save.missoes !== 'object') save.missoes = { prog: {}, feitas: [] };
    if (!save.missoes.prog || typeof save.missoes.prog !== 'object') save.missoes.prog = {};
    if (!Array.isArray(save.missoes.feitas)) save.missoes.feitas = [];
    Object.keys(save.missoes.prog).forEach(id => {
      const m = porId(id);
      if (!m || typeof save.missoes.prog[id] !== 'number' || save.missoes.prog[id] < 0) {
        delete save.missoes.prog[id];
      } else {
        save.missoes.prog[id] = Math.min(Math.floor(save.missoes.prog[id]), m.meta);
      }
    });
    save.missoes.feitas = save.missoes.feitas.filter(id => !!porId(id));
    return save.missoes;
  }

  // Progresso atual de uma missão (0 sem nada; no teto quando concluída).
  function progresso(save, missao) {
    const st = garantir(save);
    if (st.feitas.includes(missao.id)) return missao.meta;
    return st.prog[missao.id] || 0;
  }

  function concluida(save, missao) {
    return garantir(save).feitas.includes(missao.id);
  }

  // As próximas missões incompletas, na ordem — a janela que o cartão
  // do menu mostra (a 1ª é a principal, a do chip do HUD).
  function ativas(save) {
    garantir(save);
    return MISSOES.filter(m => !concluida(save, m)).slice(0, JANELA_ATIVAS)
      .map(m => Object.assign({}, m, { progresso: progresso(save, m) }));
  }

  function principal(save) {
    const a = ativas(save);
    return a.length ? a[0] : null;
  }

  // Registra um evento do jogo (tipo, valor) nas missões incompletas
  // daquele tipo — todas elas, não só as da janela (o esforço feito
  // antes de a missão aparecer no cartão também conta). No modo 'max',
  // o progresso é o melhor valor numa só noite; sem ele, acumula. Ao
  // bater a meta, paga as ⭐ na hora (o XP é pago pelo jogo, no aviso —
  // como o Desafio paga as ⭐ e o jogo paga o XP dele) e marca a missão
  // como feita, uma só vez. Devolve as missões concluídas agora
  // (vazio quando nenhuma concluiu — o normal).
  function registrar(save, tipo, valor) {
    const st = garantir(save);
    const concluidas = [];
    let mudou = false;
    MISSOES.forEach(m => {
      if (m.tipo !== tipo || st.feitas.includes(m.id)) return;
      const v = Math.max(0, Math.floor(valor) || 0);
      const antes = st.prog[m.id] || 0;
      const novo = m.modo === 'max' ? Math.max(antes, v) : antes + v;
      const travado = Math.min(novo, m.meta);
      if (travado !== antes) { st.prog[m.id] = travado; mudou = true; }
      if (travado >= m.meta) {
        st.feitas.push(m.id);
        save.moedas += m.estrelas;
        concluidas.push({ id: m.id, texto: m.texto, estrelas: m.estrelas, xp: m.xp });
      }
    });
    if (mudou || concluidas.length) Save.save(save);
    return concluidas;
  }

  // Estado pronto para o menu, o HUD e as estatísticas: as ativas com
  // progresso, quantas já foram feitas e os totais (pagos e a pagar).
  function estado(save) {
    const st = garantir(save);
    const feitas = MISSOES.filter(m => st.feitas.includes(m.id));
    return {
      total: MISSOES.length,
      concluidas: feitas.length,
      concluidasTotal: feitas.length,
      ativas: ativas(save),
      principal: principal(save),
      todasConcluidas: feitas.length >= MISSOES.length,
      totalEstrelas: TOTAL_ESTRELAS,
      totalXp: TOTAL_XP,
      estrelasGanhas: feitas.reduce((s, m) => s + m.estrelas, 0),
      xpGanho: feitas.reduce((s, m) => s + m.xp, 0),
    };
  }

  // Força o progresso de uma missão para meta − 1 (só para o teste de
  // fumaça): o próximo evento daquele tipo a conclui — sem zerar as
  // outras nem pagar nada antes da hora. Devolve a missão, ou null.
  function forcar(save, id) {
    const m = porId(id);
    if (!m) return null;
    const st = garantir(save);
    if (st.feitas.includes(id)) return null;
    st.prog[id] = Math.max(0, m.meta - 1);
    Save.save(save);
    return Object.assign({}, m, { progresso: st.prog[id] });
  }

  // Zera todas as missões (só para o teste de fumaça).
  function zerar(save) {
    save.missoes = { prog: {}, feitas: [] };
    Save.save(save);
    return estado(save);
  }

  return {
    lista: MISSOES, JANELA_ATIVAS, TOTAL_ESTRELAS, TOTAL_XP,
    porId, garantir, progresso, concluida, ativas, principal,
    registrar, estado, forcar, zerar,
  };
})();
