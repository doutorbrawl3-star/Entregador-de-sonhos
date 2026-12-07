// desafio.js — Desafio Diário: todo dia um desafio diferente, sorteado pela data.
// Um desafio por dia, sempre o mesmo durante o dia todo e outro no dia
// seguinte. Concluir dá ⭐ e conta na sequência de dias (sem punição
// por faltar um dia: a sequência só recomeça, nada é perdido).
// Ideia da pesquisa de LiveOps: desafios diários rotativos dão um motivo
// para voltar todo dia sem mudar o jogo base.
// 🎯 Dificuldade (2026-12-07): o jogador escolhe o nível do dia no cartão
// do menu — Fácil 15 ⭐, Normal 25 ⭐ (o valor de sempre) e Difícil 40 ⭐.
// Cada nível tem seu próprio pool, sorteado por data + nível (estável o dia
// todo); a recompensa é visível ANTES da escolha (a pesquisa pede risco e
// recompensa alinhados e visíveis na hora de escolher: buxquarry.com,
// pulsegeek.com). A troca só vale com progresso 0 — com progresso, a
// escolha trava no nível escolhido. Sem escolha, vale o Normal: o
// comportamento de hoje, preservado. E os desafios de Pó só entram no
// sorteio quando o jogador tem usos de Pó (Nv.2+): antes, o 'po-2' podia
// ser sorteado para quem tem Pó Nv.1 (0 usos) e o desafio do dia era
// impossível sem comprar o Nv.2.
const Desafio = (() => {
  const RECOMPENSA = 25; // ⭐ do nível Normal (o padrão; Fácil 15, Difícil 40)

  // Níveis de dificuldade do desafio do dia, na ordem em que o cartão
  // do menu mostra as opções.
  const NIVEIS = {
    facil: { nome: 'Fácil', emoji: '🌱', recompensa: 15 },
    normal: { nome: 'Normal', emoji: '●', recompensa: 25 },
    dificil: { nome: 'Difícil', emoji: '🔥', recompensa: 40 },
  };
  const ORDEM_NIVEIS = ['facil', 'normal', 'dificil'];

  // Pool de desafios por nível. tipo = o evento que conta o progresso:
  // entregas = entregas feitas no dia · moedas = ⭐ ganhas no dia
  // (moedas atuais - moedas no início do dia) · combo = maior combo
  // numa noite · dourado = sonhos dourados entregues · noiteLimpa =
  // noites completas sem nenhum roubo · po = usos do Pó do Sono ·
  // onda = ondas completas na Noite Infinita (só aparece com ela
  // desbloqueada, para o desafio nunca ser impossível).
  // O pool Normal é o de sempre (os 8 desafios de antes, inalterados);
  // o Fácil tem metas menores e o Difícil, metas maiores — nenhum
  // desafio muda de meta dentro do seu nível.
  const DESAFIOS = {
    facil: [
      { id: 'entregas-3', tipo: 'entregas', meta: 3, texto: 'Entregue 3 sonhos' },
      { id: 'moedas-30', tipo: 'moedas', meta: 30, texto: 'Ganhe 30 ⭐ em entregas' },
      { id: 'combo-2', tipo: 'combo', meta: 2, texto: 'Alcance combo x2 numa noite' },
      { id: 'po-1', tipo: 'po', meta: 1, texto: 'Congele os Comedores 1 vez com o Pó do Sono', precisaPo: true },
    ],
    normal: [
      { id: 'entregas-5', tipo: 'entregas', meta: 5, texto: 'Entregue 5 sonhos' },
      { id: 'moedas-50', tipo: 'moedas', meta: 50, texto: 'Ganhe 50 ⭐ em entregas' },
      { id: 'combo-3', tipo: 'combo', meta: 3, texto: 'Alcance combo x3 numa noite' },
      { id: 'dourado-1', tipo: 'dourado', meta: 1, texto: 'Entregue 1 sonho dourado' },
      { id: 'noite-limpa', tipo: 'noiteLimpa', meta: 1, texto: 'Complete uma noite sem nenhum roubo' },
      { id: 'po-2', tipo: 'po', meta: 2, texto: 'Congele os Comedores 2 vezes com o Pó do Sono', precisaPo: true },
      { id: 'entregas-10', tipo: 'entregas', meta: 10, texto: 'Entregue 10 sonhos no dia' },
      { id: 'onda-1', tipo: 'onda', meta: 1, texto: 'Complete 1 onda da Noite Infinita', precisaInfinito: true },
    ],
    dificil: [
      { id: 'entregas-15', tipo: 'entregas', meta: 15, texto: 'Entregue 15 sonhos no dia' },
      { id: 'moedas-100', tipo: 'moedas', meta: 100, texto: 'Ganhe 100 ⭐ em entregas' },
      { id: 'combo-4', tipo: 'combo', meta: 4, texto: 'Alcance combo x4 numa noite' },
      { id: 'dourado-2', tipo: 'dourado', meta: 2, texto: 'Entregue 2 sonhos dourados' },
      { id: 'noite-limpa-2', tipo: 'noiteLimpa', meta: 2, texto: 'Complete 2 noites sem nenhum roubo' },
      { id: 'po-3', tipo: 'po', meta: 3, texto: 'Congele os Comedores 3 vezes com o Pó do Sono', precisaPo: true },
      { id: 'onda-2', tipo: 'onda', meta: 2, texto: 'Complete 2 ondas da Noite Infinita', precisaInfinito: true },
    ],
  };
  // lista plana (os 3 pools juntos) — para checar unicidade dos ids;
  // o pool Normal continua sendo o de sempre (os 8 de antes).
  const TODOS = ORDEM_NIVEIS.flatMap(nivel => DESAFIOS[nivel]);

  // Data simulada (só para o teste de fumaça): quando definida, hojeStr()
  // usa ela em vez da data real — permite testar a virada do dia e a
  // sequência sem esperar até amanhã. O jogo nunca define isso.
  let dataSimulada = null;

  // data local no formato AAAA-MM-DD (o desafio muda à meia-noite local)
  function hojeStr(ref) {
    const d = ref instanceof Date ? ref : (dataSimulada || new Date());
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${dia}`;
  }
  function ontemStr(ref) {
    const d = ref instanceof Date ? new Date(ref) : (dataSimulada ? new Date(dataSimulada) : new Date());
    d.setDate(d.getDate() - 1);
    return hojeStr(d);
  }
  // hash simples e estável: a mesma data sempre sorteia o mesmo desafio
  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  // O jogador tem usos de Pó do Sono? Pó Nv.1 tem 0 usos (por desenho);
  // só Nv.2+ congela Comedores — sem usos, nenhum desafio de Pó pode
  // ser sorteado (antes, o 'po-2' podia cair para quem tinha 0 usos e
  // o desafio do dia era impossível).
  function poComUsos(save) {
    return !!save && !!save.niveis && (save.niveis.po || 1) >= 2;
  }

  // Desafios disponíveis num nível: fora os que pedem Infinita sem ela
  // desbloqueada e os que pedem Pó sem usos — para o desafio sorteado
  // nunca ser impossível para quem está jogando.
  function disponiveis(nivel, infinitoDesbloqueado, temPo) {
    const pool = DESAFIOS[nivel] || DESAFIOS.normal;
    return pool.filter(d => (!d.precisaInfinito || infinitoDesbloqueado) && (!d.precisaPo || temPo));
  }
  // sorteio puro (sem tocar no save): o desafio de uma data + nível é
  // sempre o mesmo — estável o dia todo, em qualquer nível.
  function escolher(dataStr, nivel, infinitoDesbloqueado, temPo) {
    const nv = NIVEIS[nivel] ? nivel : 'normal';
    const lista = disponiveis(nv, !!infinitoDesbloqueado, !!temPo);
    return lista[hash(dataStr + ':' + nv) % lista.length];
  }

  // Garante o desafio de hoje no save (ref = data simulada, só para o teste).
  // Num dia novo, sorteia o desafio do dia no nível Normal (o padrão);
  // a sequência continua se o desafio de ontem foi concluído, senão
  // recomeça do zero. Desafios guardados antes dos níveis valem como
  // Normal/25 ⭐ (migração em memória — o próximo save persiste).
  function garantirHoje(save, ref) {
    const hoje = hojeStr(ref);
    if (save.desafio && save.desafio.data === hoje) {
      if (!save.desafio.dificuldade) save.desafio.dificuldade = 'normal';
      if (!save.desafio.recompensa) save.desafio.recompensa = NIVEIS.normal.recompensa;
      return save.desafio;
    }
    const anterior = save.desafio;
    const continua = anterior && anterior.feito && anterior.data === ontemStr(ref);
    const sequencia = continua ? anterior.sequencia : 0;
    const def = escolher(hoje, 'normal', !!save.infinitoDesbloqueado, poComUsos(save));
    save.desafio = {
      data: hoje, id: def.id, tipo: def.tipo, meta: def.meta, texto: def.texto,
      dificuldade: 'normal', recompensa: NIVEIS.normal.recompensa,
      progresso: 0, feito: false, sequencia, baseMoedas: save.moedas,
    };
    Save.save(save);
    return save.desafio;
  }

  // Troca o nível do desafio do dia (só enquanto o progresso for 0 e o
  // desafio não estiver concluído — com progresso, a escolha trava, para
  // ninguém trocar para o Fácil depois de já ter andado no Difícil, nem
  // trocar para o Difícil com o progresso do Fácil quase pronto). O
  // desafio do nível novo é o sorteio daquele nível para a mesma data
  // (estável o dia todo); o progresso recomeça do zero. Devolve o
  // desafio novo, ou null quando a troca não vale (nível inválido,
  // concluído, travado ou já é o nível atual — nesse último caso devolve
  // o próprio desafio).
  function escolherDificuldade(save, nivel) {
    if (!NIVEIS[nivel]) return null;
    const d = garantirHoje(save);
    if (!d || d.feito) return null;
    if (d.dificuldade === nivel) return d;
    if (progressoAtual(save) > 0) return null;
    const def = escolher(d.data, nivel, !!save.infinitoDesbloqueado, poComUsos(save));
    d.id = def.id; d.tipo = def.tipo; d.meta = def.meta; d.texto = def.texto;
    d.dificuldade = nivel; d.recompensa = NIVEIS[nivel].recompensa;
    d.progresso = 0; d.baseMoedas = save.moedas;
    Save.save(save);
    return d;
  }

  // As 3 opções do dia (uma por nível), para o cartão do menu mostrar a
  // recompensa antes da escolha. O nível atual mostra o desafio guardado
  // no save (não um sorteio novo — o sorteio muda se o jogador comprar
  // o Pó ou desbloquear a Infinita no meio do dia, e o desafio do dia
  // não pode mudar depois de sorteado); os outros mostram o sorteio do
  // nível para a mesma data.
  function opcoes(save, ref) {
    const hoje = hojeStr(ref);
    const d = garantirHoje(save, ref);
    return ORDEM_NIVEIS.map(nivel => {
      if (nivel === d.dificuldade) {
        return { nivel, nome: NIVEIS[nivel].nome, emoji: NIVEIS[nivel].emoji, recompensa: NIVEIS[nivel].recompensa, id: d.id, texto: d.texto, meta: d.meta, atual: true };
      }
      const def = escolher(hoje, nivel, !!save.infinitoDesbloqueado, poComUsos(save));
      return { nivel, nome: NIVEIS[nivel].nome, emoji: NIVEIS[nivel].emoji, recompensa: NIVEIS[nivel].recompensa, id: def.id, texto: def.texto, meta: def.meta, atual: false };
    });
  }

  // Progresso atual do desafio do dia. O de moedas é calculado (moedas de
  // hoje = moedas atuais - moedas no início do dia); os outros acumulam
  // em save.desafio.progresso a cada evento registrado.
  function progressoAtual(save) {
    const d = save.desafio;
    if (!d) return 0;
    if (d.tipo === 'moedas') return Math.max(0, save.moedas - (d.baseMoedas || 0));
    return d.progresso || 0;
  }

  // Registra um evento do jogo (tipo, valor) e conclui o desafio se a meta
  // foi batida. Qualquer evento reavalia a conclusão, então o desafio de
  // moedas se conclui sozinho quando as moedas chegam à meta.
  // Devolve { concluiu, recompensa, sequencia, id } ao concluir, ou null.
  // A recompensa é a do nível escolhido (15/25/40), não mais um valor fixo.
  function registrar(save, tipo, valor) {
    const d = garantirHoje(save);
    if (!d || d.feito) return null;
    let mudou = false;
    if (d.tipo === tipo) {
      if (tipo === 'combo') {
        const novo = Math.max(d.progresso || 0, valor || 0);
        mudou = novo !== d.progresso;
        d.progresso = novo;
      } else {
        d.progresso = (d.progresso || 0) + (valor || 1);
        mudou = true;
      }
    }
    if (progressoAtual(save) >= d.meta) {
      d.feito = true;
      d.sequencia = (d.sequencia || 0) + 1;
      const recompensa = d.recompensa || RECOMPENSA;
      save.moedas += recompensa;
      Save.save(save);
      return { concluiu: true, recompensa, sequencia: d.sequencia, id: d.id };
    }
    if (mudou) Save.save(save);
    return null;
  }

  // Estado pronto para mostrar no menu (com o progresso calculado e as
  // 3 opções do dia, para o cartão mostrar a recompensa antes da escolha).
  function estado(save) {
    const d = garantirHoje(save);
    if (!d) return null;
    return {
      data: d.data, id: d.id, texto: d.texto, meta: d.meta,
      progresso: progressoAtual(save), feito: !!d.feito,
      recompensa: d.recompensa || RECOMPENSA, sequencia: d.sequencia || 0,
      dificuldade: d.dificuldade || 'normal', opcoes: opcoes(save),
    };
  }

  // Força o desafio de hoje a ser um id do pool (só para o teste de
  // fumaça). manterSequencia = true preserva a sequência (para o teste
  // de dias seguidos); sem ele, a sequência recomeça do zero. O nível
  // vem do pool onde o id vive (o id decide o nível, não o contrário).
  function forcar(save, id, manterSequencia) {
    let nivelAchado = null, def = null;
    for (const nivel of ORDEM_NIVEIS) {
      const achado = DESAFIOS[nivel].find(x => x.id === id);
      if (achado) { nivelAchado = nivel; def = achado; break; }
    }
    if (!def) return null;
    const d = garantirHoje(save);
    d.id = def.id; d.tipo = def.tipo; d.meta = def.meta; d.texto = def.texto;
    d.dificuldade = nivelAchado; d.recompensa = NIVEIS[nivelAchado].recompensa;
    d.progresso = 0; d.feito = false;
    d.baseMoedas = save.moedas;
    if (!manterSequencia) d.sequencia = 0;
    Save.save(save);
    return d;
  }

  return { RECOMPENSA, NIVEIS, POOLS: DESAFIOS, lista: DESAFIOS.normal, todos: TODOS, hojeStr, escolher, disponiveis, garantirHoje, escolherDificuldade, opcoes, progressoAtual, registrar, estado, forcar, definirDataSimulada: d => { dataSimulada = d; } };
})();
