// titulos.js — 🏅 Títulos de Entregador: a carreira do entregador.
// Cada entrega conta para sempre (save.estatisticas.entregas); ao
// cruzar o marco de um título, o jogador sobe de título e ganha o
// bônus em ⭐ uma única vez. O título atual e a barra até o próximo
// aparecem no cartão do menu; o resumo do fim de noite anuncia a subida.
// Os bônus são finitos (7 títulos, 785 ⭐ no total da carreira), então
// não inflam a economia — e subir nunca muda regra nenhuma do jogo.
const Titulos = (() => {
  // Garante o título salvo (saves antigos não têm: começam no 0).
  // Não salva sozinho: quem sobe de título salva (verificar).
  function garantir(save) {
    if (typeof save.titulo !== 'number' || save.titulo < 0) save.titulo = 0;
    if (save.titulo >= TITULOS.length) save.titulo = TITULOS.length - 1;
    return save.titulo;
  }

  // Índice do título que N entregas totais alcançam (0 = Aprendiz).
  // Puro (sem tocar no save), para o teste e para o menu usarem.
  function indicePara(entregas) {
    let indice = 0;
    for (let k = 0; k < TITULOS.length; k++) {
      if (entregas >= TITULOS[k].entregas) indice = k;
    }
    return indice;
  }

  // Estado pronto para mostrar no menu e nas estatísticas: o título
  // atual, as entregas totais e o próximo título (null no máximo).
  function estado(save) {
    const total = (save.estatisticas && save.estatisticas.entregas) || 0;
    const indice = indicePara(total);
    const atual = TITULOS[indice];
    const prox = TITULOS[indice + 1] || null;
    return {
      indice,
      icone: atual.icone,
      nome: atual.nome,
      entregas: total,
      proximo: prox ? {
        icone: prox.icone,
        nome: prox.nome,
        entregas: prox.entregas,
        bonus: prox.bonus,
        faltam: prox.entregas - total,
      } : null,
      maximo: !prox,
      tituloSalvo: garantir(save),
    };
  }

  // Verifica se as entregas totais subiram de título. Devolve
  // { subiu, titulo, bonus }: subiu = subiu agora · titulo = o título
  // novo (ou o atual, se não subiu) · bonus = ⭐ pagos agora.
  // Se o save pular vários títulos de uma vez (save antigo com muitas
  // entregas, ou o primeiro título depois da migração), paga a soma
  // dos bônus de todos os títulos novos — cada um uma só vez — e o
  // título salvo vai direto para o alcançado. Sem subir, não paga nada
  // e não salva (chamar a cada entrega é barato e seguro).
  function verificar(save) {
    const total = (save.estatisticas && save.estatisticas.entregas) || 0;
    const indice = indicePara(total);
    const salvo = garantir(save);
    if (indice <= salvo) return { subiu: false, titulo: TITULOS[salvo], bonus: 0 };
    let bonus = 0;
    for (let k = salvo + 1; k <= indice; k++) bonus += TITULOS[k].bonus;
    save.titulo = indice;
    save.moedas += bonus;
    Save.save(save);
    return { subiu: true, titulo: TITULOS[indice], bonus };
  }

  return { garantir, indicePara, estado, verificar };
})();
