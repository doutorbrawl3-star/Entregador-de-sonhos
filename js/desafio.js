// desafio.js — Desafio Diário: todo dia um desafio diferente, sorteado pela data.
// Um desafio por dia, sempre o mesmo durante o dia todo e outro no dia
// seguinte. Concluir dá +25 ⭐ e conta na sequência de dias (sem punição
// por faltar um dia: a sequência só recomeça, nada é perdido).
// Ideia da pesquisa de LiveOps: desafios diários rotativos dão um motivo
// para voltar todo dia sem mudar o jogo base.
const Desafio = (() => {
  const RECOMPENSA = 25; // ⭐ ao concluir o desafio do dia

  // Data simulada (só para o teste de fumaça): quando definida, hojeStr()
  // usa ela em vez da data real — permite testar a virada do dia e a
  // sequência sem esperar até amanhã. O jogo nunca define isso.
  let dataSimulada = null;

  // Pool de desafios. tipo = o evento que conta o progresso:
  // entregas = entregas feitas no dia · moedas = ⭐ ganhas no dia
  // (moedas atuais - moedas no início do dia) · combo = maior combo
  // numa noite · dourado = sonhos dourados entregues · noiteLimpa =
  // noites completas sem nenhum roubo · po = usos do Pó do Sono ·
  // onda = ondas completas na Noite Infinita (só aparece com ela
  // desbloqueada, para o desafio nunca ser impossível).
  const DESAFIOS = [
    { id: 'entregas-5', tipo: 'entregas', meta: 5, texto: 'Entregue 5 sonhos' },
    { id: 'moedas-50', tipo: 'moedas', meta: 50, texto: 'Ganhe 50 ⭐ em entregas' },
    { id: 'combo-3', tipo: 'combo', meta: 3, texto: 'Alcance combo x3 numa noite' },
    { id: 'dourado-1', tipo: 'dourado', meta: 1, texto: 'Entregue 1 sonho dourado' },
    { id: 'noite-limpa', tipo: 'noiteLimpa', meta: 1, texto: 'Complete uma noite sem nenhum roubo' },
    { id: 'po-2', tipo: 'po', meta: 2, texto: 'Congele os Comedores 2 vezes com o Pó do Sono' },
    { id: 'entregas-10', tipo: 'entregas', meta: 10, texto: 'Entregue 10 sonhos no dia' },
    { id: 'onda-1', tipo: 'onda', meta: 1, texto: 'Complete 1 onda da Noite Infinita', precisaInfinito: true },
  ];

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

  function disponiveis(infinitoDesbloqueado) {
    return DESAFIOS.filter(d => !d.precisaInfinito || infinitoDesbloqueado);
  }
  // sorteio puro (sem tocar no save): o desafio de uma data é sempre o mesmo
  function escolher(dataStr, infinitoDesbloqueado) {
    const lista = disponiveis(!!infinitoDesbloqueado);
    return lista[hash(dataStr) % lista.length];
  }

  // Garante o desafio de hoje no save (ref = data simulada, só para o teste).
  // Num dia novo, sorteia o desafio do dia; a sequência continua se o
  // desafio de ontem foi concluído, senão recomeça do zero.
  function garantirHoje(save, ref) {
    const hoje = hojeStr(ref);
    if (save.desafio && save.desafio.data === hoje) return save.desafio;
    const anterior = save.desafio;
    const continua = anterior && anterior.feito && anterior.data === ontemStr(ref);
    const sequencia = continua ? anterior.sequencia : 0;
    const def = escolher(hoje, !!save.infinitoDesbloqueado);
    save.desafio = {
      data: hoje, id: def.id, tipo: def.tipo, meta: def.meta, texto: def.texto,
      progresso: 0, feito: false, sequencia, baseMoedas: save.moedas,
    };
    Save.save(save);
    return save.desafio;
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
      save.moedas += RECOMPENSA;
      Save.save(save);
      return { concluiu: true, recompensa: RECOMPENSA, sequencia: d.sequencia, id: d.id };
    }
    if (mudou) Save.save(save);
    return null;
  }

  // Estado pronto para mostrar no menu (com o progresso calculado).
  function estado(save) {
    const d = garantirHoje(save);
    if (!d) return null;
    return {
      data: d.data, id: d.id, texto: d.texto, meta: d.meta,
      progresso: progressoAtual(save), feito: !!d.feito,
      recompensa: RECOMPENSA, sequencia: d.sequencia || 0,
    };
  }

  // Força o desafio de hoje a ser um id do pool (só para o teste de
  // fumaça). manterSequencia = true preserva a sequência (para o teste
  // de dias seguidos); sem ele, a sequência recomeça do zero.
  function forcar(save, id, manterSequencia) {
    const def = DESAFIOS.find(x => x.id === id);
    if (!def) return null;
    const d = garantirHoje(save);
    d.id = def.id; d.tipo = def.tipo; d.meta = def.meta; d.texto = def.texto;
    d.progresso = 0; d.feito = false;
    d.baseMoedas = save.moedas;
    if (!manterSequencia) d.sequencia = 0;
    Save.save(save);
    return d;
  }

  return { RECOMPENSA, lista: DESAFIOS, hojeStr, escolher, garantirHoje, progressoAtual, registrar, estado, forcar, definirDataSimulada: d => { dataSimulada = d; } };
})();
