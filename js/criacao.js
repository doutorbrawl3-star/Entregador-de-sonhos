// criacao.js — Criação de Sonhos: combinar elementos em sonhos novos.
// Cada entrega rende 1 elemento do tipo entregue (teto 9 por tipo); na
// Oficina, 2 elementos viram 1 sonho criado — um curinga que serve em
// qualquer pedido pendente e paga o multiplicador da receita. Só há 1
// sonho criado por vez (ele some ao ser entregue, como o lapidado).
// As receitas são dados (CRIACAO.receitas): id, nome, emoji, os 2
// elementos, o multiplicador, o desbloqueio e o desbloqueioTipo
// ('criados', 'entregas', 'historias', 'nivel' ou 'historia' — o que
// o desbloqueio conta; 'historia' pede ainda desbloqueioMorador, o
// índice do morador em MORADORES).
// O craft é atômico: verifica tudo antes de consumir qualquer elemento
// (sem ingredientes ou com um sonho pronto, nada muda no save).
const Criacao = (() => {
  // Elementos zerados: um contador por tipo de sonho.
  function elementosPadrao() {
    const o = {};
    SONHOS.forEach(s => { o[s.id] = 0; });
    return o;
  }

  // Garante a criação no save (saves antigos não têm: começa zerada).
  // Não salva sozinho: quem muda a criação salva (coletar/criar).
  function garantir(save) {
    if (!save.criacao || typeof save.criacao !== 'object') {
      save.criacao = { elementos: elementosPadrao(), pronto: null, criados: 0 };
    } else {
      if (!save.criacao.elementos || typeof save.criacao.elementos !== 'object') {
        save.criacao.elementos = elementosPadrao();
      }
      // contagens inválidas (negativas, acima do teto ou de tipo que não
      // existe) voltam para dentro do intervalo — nunca pagam elemento
      // por engano nem travam uma receita
      SONHOS.forEach(s => {
        const n = save.criacao.elementos[s.id];
        save.criacao.elementos[s.id] = (typeof n === 'number' && n >= 0)
          ? Math.min(Math.floor(n), CRIACAO.tetoElemento) : 0;
      });
      if (save.criacao.pronto && !CRIACAO.receitas.some(r => r.id === save.criacao.pronto)) {
        save.criacao.pronto = null;
      }
      if (typeof save.criacao.criados !== 'number' || save.criacao.criados < 0) {
        save.criacao.criados = 0;
      }
      save.criacao.criados = Math.floor(save.criacao.criados);
    }
    return save.criacao;
  }

  // A receita pelo id (null quando não existe).
  function receita(id) {
    return CRIACAO.receitas.find(r => r.id === id) || null;
  }

  // true quando o id é de uma receita (um sonho criado na mochila).
  function ehCriado(id) {
    return CRIACAO.receitas.some(r => r.id === id);
  }

  // A receita já apareceu para o jogador? O desbloqueio conta o que
  // o desbloqueioTipo dela pede: 'criados' (sonhos criados — o padrão,
  // quando o campo falta), 'entregas' (entregas totais da carreira,
  // o mesmo contador dos Títulos), 'historias' (histórias de
  // moradores completas, os 3 capítulos — o mesmo contador do cartão
  // 📖 HISTÓRIAS), 'historia' (a história de UM morador específico —
  // os 3 capítulos dele, pelo desbloqueioMorador) ou 'nivel' (o Nível
  // de Entregador — o mesmo contador do cartão 🌟 NÍVEL). Um save sem
  // Historias/Nivel carregado (só por segurança) nunca desbloqueia uma
  // receita de história/nível.
  function desbloqueada(save, rec) {
    const tipo = rec.desbloqueioTipo || 'criados';
    if (tipo === 'entregas') {
      return ((save.estatisticas && save.estatisticas.entregas) || 0) >= rec.desbloqueio;
    }
    if (tipo === 'historias') {
      const completos = (typeof Historias !== 'undefined' && Historias.estado)
        ? Historias.estado(save).completos : 0;
      return completos >= rec.desbloqueio;
    }
    if (tipo === 'historia') {
      const idx = rec.desbloqueioMorador;
      const caps = (typeof idx === 'number' && typeof Historias !== 'undefined' && Historias.capsDe)
        ? Historias.capsDe(save, idx) : 0;
      return caps >= (rec.desbloqueio || HISTORIAS.capitulosPorMorador);
    }
    if (tipo === 'nivel') {
      const nivel = (typeof Nivel !== 'undefined' && Nivel.estado)
        ? Nivel.estado(save).nivel : 1;
      return nivel >= rec.desbloqueio;
    }
    return garantir(save).criados >= rec.desbloqueio;
  }

  // O texto da tranca, no mesmo idioma do botão da Oficina ("CRIE 3
  // SONHOS PARA DESBLOQUEAR" — o plural segue o número, 1 fica no
  // singular; a receita por história diz DE QUEM é a história:
  // "COMPLETE A HISTÓRIA DE LUNA PARA DESBLOQUEAR"). O jogo usa este
  // texto; o teste confere o desbloqueio por ele.
  function requisito(rec) {
    const tipo = rec.desbloqueioTipo || 'criados';
    const n = rec.desbloqueio;
    if (tipo === 'entregas') return `FAÇA ${n} ENTREGA${n > 1 ? 'S' : ''} PARA DESBLOQUEAR`;
    if (tipo === 'historias') return `COMPLETE ${n} HISTÓRIA${n > 1 ? 'S' : ''} PARA DESBLOQUEAR`;
    if (tipo === 'historia') {
      const m = MORADORES[rec.desbloqueioMorador];
      return `COMPLETE A HISTÓRIA DE ${m ? m.curto : 'UM MORADOR'} PARA DESBLOQUEAR`;
    }
    if (tipo === 'nivel') return `ALCANCE O NÍVEL ${n} PARA DESBLOQUEAR`;
    return `CRIE ${n} SONHO${n > 1 ? 'S' : ''} PARA DESBLOQUEAR`;
  }

  // Quantos elementos faltam para a receita (0 = dá para criar).
  // Receitas com o mesmo elemento 2 vezes não existem — cada par tem
  // 2 tipos diferentes, então basta 1 de cada.
  function falta(save, rec) {
    const c = garantir(save);
    return rec.elementos.reduce((n, id) => n + ((c.elementos[id] || 0) < 1 ? 1 : 0), 0);
  }

  // Dá para criar esta receita agora? Precisa estar desbloqueada, ter
  // os 2 elementos e não haver um sonho criado esperando entrega.
  function podeCriar(save, receitaId) {
    const rec = receita(receitaId);
    if (!rec) return false;
    const c = garantir(save);
    return c.pronto === null && desbloqueada(save, rec) && falta(save, rec) === 0;
  }

  // Cria o sonho: consome 1 de cada elemento, marca o pronto e conta
  // mais um criado (o que pode desbloquear a próxima receita). Devolve
  // { ok, receita } ou { ok: false, motivo } — sem os elementos, sem
  // desbloqueio ou com um sonho pronto, não consome nada.
  function criar(save, receitaId) {
    const rec = receita(receitaId);
    if (!rec) return { ok: false, motivo: 'receita inválida' };
    const c = garantir(save);
    if (c.pronto !== null) return { ok: false, motivo: 'já há um sonho criado esperando entrega' };
    if (!desbloqueada(save, rec)) return { ok: false, motivo: 'receita ainda trancada' };
    if (falta(save, rec) > 0) return { ok: false, motivo: 'faltam elementos' };
    rec.elementos.forEach(id => { c.elementos[id] -= 1; });
    c.pronto = rec.id;
    c.criados += 1;
    if (save.estatisticas) save.estatisticas.criados = (save.estatisticas.criados || 0) + 1;
    Save.save(save);
    return { ok: true, receita: rec };
  }

  // A entrega rende 1 elemento do tipo entregue — colher é entregar.
  // No teto, não soma (o elemento já está cheio). Devolve a contagem
  // nova do elemento, ou null quando o tipo não existe.
  function coletarElemento(save, tipoId) {
    if (!SONHOS.some(s => s.id === tipoId)) return null;
    const c = garantir(save);
    if (c.elementos[tipoId] >= CRIACAO.tetoElemento) return c.elementos[tipoId];
    c.elementos[tipoId] += 1;
    Save.save(save);
    return c.elementos[tipoId];
  }

  // Consome o sonho criado (na entrega): o pronto some e a mochila
  // volta a carregar só os sonhos dos pedidos.
  function consumirPronto(save) {
    const c = garantir(save);
    c.pronto = null;
    Save.save(save);
    return true;
  }

  // Estado pronto para mostrar na tela da Oficina (elementos, receitas
  // com o que falta e se dá para criar) e para o teste verificar.
  function estado(save) {
    const c = garantir(save);
    return {
      elementos: Object.assign({}, c.elementos),
      pronto: c.pronto,
      criados: c.criados,
      tetoElemento: CRIACAO.tetoElemento,
      receitas: CRIACAO.receitas.map(r => ({
        id: r.id, nome: r.nome, emoji: r.emoji, desc: r.desc,
        elementos: r.elementos.slice(), mult: r.mult,
        desbloqueio: r.desbloqueio,
        desbloqueioTipo: r.desbloqueioTipo || 'criados',
        desbloqueioMorador: r.desbloqueioMorador,
        requisito: requisito(r),
        desbloqueada: desbloqueada(save, r),
        falta: falta(save, r),
        podeCriar: podeCriar(save, r.id),
      })),
    };
  }

  return { garantir, receita, ehCriado, desbloqueada, requisito, falta, podeCriar, criar, coletarElemento, consumirPronto, estado };
})();
