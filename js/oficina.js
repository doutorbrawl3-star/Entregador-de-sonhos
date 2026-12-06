// oficina.js — Oficina de Sonhos: melhorar e lapidar sonhos.
// Na Agência, cada tipo de sonho tem um nível (Nv.1→3) comprado com ⭐:
// nível maior paga mais na entrega daquele tipo. E um sonho entregue 2
// vezes na última noite pode ser lapidado: a próxima entrega dele vale
// o dobro. Só há 1 sonho lapidado por vez — ele some ao ser entregue.
const Oficina = (() => {
  // Níveis de todos os tipos começam em 1 (save novo ou save antigo).
  function niveisPadrao() {
    const o = {};
    SONHOS.forEach(s => { o[s.id] = 1; });
    return o;
  }

  // Garante a oficina no save (saves antigos não têm: começa zerada).
  // Não salva sozinho: quem muda a oficina salva (melhorar/lapidar).
  function garantir(save) {
    if (!save.oficina || typeof save.oficina !== 'object') {
      save.oficina = { niveis: niveisPadrao(), ultimaNoite: {}, lapidado: null };
    } else {
      if (!save.oficina.niveis || typeof save.oficina.niveis !== 'object') {
        save.oficina.niveis = niveisPadrao();
      }
      // níveis inválidos (fora de 1..3 ou de tipo que não existe) voltam a 1
      SONHOS.forEach(s => {
        const nv = save.oficina.niveis[s.id];
        save.oficina.niveis[s.id] = (typeof nv === 'number' && nv >= 1 && nv <= 3) ? Math.floor(nv) : 1;
      });
      if (!save.oficina.ultimaNoite || typeof save.oficina.ultimaNoite !== 'object') {
        save.oficina.ultimaNoite = {};
      }
      if (save.oficina.lapidado && !SONHOS.some(s => s.id === save.oficina.lapidado)) {
        save.oficina.lapidado = null;
      }
    }
    return save.oficina;
  }

  // Nível atual de um tipo (1 se nunca foi melhorado).
  function nivel(save, tipoId) {
    const o = garantir(save);
    return o.niveis[tipoId] || 1;
  }

  // Multiplicador do ganho da entrega pelo nível do tipo (1 / 1,25 / 1,5).
  function multNivel(nv) {
    return OFICINA.multNivel[Math.min(Math.max(nv || 1, 1), 3) - 1];
  }

  // Preço do próximo nível (null quando já está no máximo).
  function custoMelhoria(nv) {
    return nv >= 3 ? null : OFICINA.custosNivel[nv - 1];
  }

  // Compra o próximo nível de um tipo. Devolve { ok, nivel, custo } ou
  // { ok: false, motivo } — sem ⭐ ou no máximo, não compra nada.
  function melhorar(save, tipoId) {
    if (!SONHOS.some(s => s.id === tipoId)) return { ok: false, motivo: 'tipo inválido' };
    const o = garantir(save);
    const nv = o.niveis[tipoId];
    if (nv >= 3) return { ok: false, motivo: 'nível máximo' };
    const custo = OFICINA.custosNivel[nv - 1];
    if (save.moedas < custo) return { ok: false, motivo: 'sem ⭐ suficientes' };
    save.moedas -= custo;
    o.niveis[tipoId] = nv + 1;
    Save.save(save);
    return { ok: true, nivel: nv + 1, custo };
  }

  // Dá para lapidar este tipo? Precisa de 2 entregas dele na última
  // noite, nenhum sonho lapidado esperando e ⭐ para pagar.
  function podeLapidar(save, tipoId) {
    if (!SONHOS.some(s => s.id === tipoId)) return false;
    const o = garantir(save);
    return (o.ultimaNoite[tipoId] || 0) >= 2 && !o.lapidado && save.moedas >= OFICINA.custoLapidar;
  }

  // Lapida um sonho: cobra as ⭐ e marca o tipo — a próxima entrega
  // dele vale o dobro. Devolve { ok, tipo, custo } ou { ok: false, motivo }.
  function lapidar(save, tipoId) {
    if (!SONHOS.some(s => s.id === tipoId)) return { ok: false, motivo: 'tipo inválido' };
    const o = garantir(save);
    if ((o.ultimaNoite[tipoId] || 0) < 2) {
      return { ok: false, motivo: 'precisa de 2 entregas desse sonho na última noite' };
    }
    if (o.lapidado) return { ok: false, motivo: 'já há um sonho lapidado esperando entrega' };
    if (save.moedas < OFICINA.custoLapidar) return { ok: false, motivo: 'sem ⭐ suficientes' };
    save.moedas -= OFICINA.custoLapidar;
    o.lapidado = tipoId;
    Save.save(save);
    return { ok: true, tipo: tipoId, custo: OFICINA.custoLapidar };
  }

  // Estado pronto para mostrar na tela da Oficina (por tipo, com o que
  // dá para fazer em cada um) e para o teste verificar.
  function estado(save) {
    const o = garantir(save);
    return {
      niveis: Object.assign({}, o.niveis),
      ultimaNoite: Object.assign({}, o.ultimaNoite),
      lapidado: o.lapidado,
      custoLapidar: OFICINA.custoLapidar,
      multLapidado: OFICINA.multLapidado,
      tipos: SONHOS.map(s => ({
        id: s.id, nome: s.nome, cor: s.cor,
        nivel: o.niveis[s.id] || 1,
        mult: multNivel(o.niveis[s.id] || 1),
        custoProximo: custoMelhoria(o.niveis[s.id] || 1),
        entregasUltimaNoite: o.ultimaNoite[s.id] || 0,
        podeLapidar: podeLapidar(save, s.id),
      })),
    };
  }

  return { garantir, nivel, multNivel, custoMelhoria, melhorar, podeLapidar, lapidar, estado };
})();
