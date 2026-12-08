// save.js — save no aparelho (localStorage) ou no estado do widget (quando embutido no chat)
const Save = (() => {
  const KEY = 'entregadorSonhosSaveV2';
  const padrao = () => ({
    moedas: 0,
    niveis: { mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 },
    noite: 1,          // próxima noite a jogar (1..4); 5 = jogo completo
    infinitoDesbloqueado: false, // Noite Infinita libera ao completar as 4 noites
    estrelasTotal: 0,
    // 🏅 Títulos de Entregador: maior título já alcançado (0 = Aprendiz
    // de Sonhos); sobe com as entregas totais e paga o bônus uma só vez
    titulo: 0,
    // 📈 XP + Nível de Entregador: XP total e nível atual (o nível é
    // derivado do XP — 50×L por subida, teto no Nv.10); subir nunca
    // paga ⭐, paga desbloqueios (ver js/nivel.js)
    nivel: { xp: 0, nivel: 1 },
    // estatísticas da tela de estatísticas do menu (zeram com "apagar save")
    estatisticas: { entregas: 0, melhorCombo: 0, noites: 0, dourados: 0, roubos: 0, melhorInfinito: 0, relampagos: 0, fragmentos: 0, correntes: 0, rasantes: 0, nuvens: 0, luasCheias: 0, aneis: 0, especiais: 0, cadeias: 0, segredos: 0, acenos: 0, eventos: 0, raspoes: 0, postes: 0, corujas: 0, investidas: 0, dorminhocos: 0, essencias: 0, criados: 0, missoes: 0 },
    // 🎯 Missões: objetivos de médio prazo com recompensa em ⭐ e XP
    // (progresso por missão e as já concluídas); saves antigos começam
    // com a lista vazia — nenhuma missão vem concluída de graça
    missoes: { prog: {}, feitas: [] },
    // desafio diário: null até o primeiro acesso sortear o de hoje
    desafio: null,
    // Asas de Sonho: asas compradas na loja e a equipada no voo
    asas: { compradas: ['padrao'], equipada: 'padrao' },
    // Rastros de Sonho: rastros comprados na loja e o equipado no voo
    rastros: { comprados: ['padrao'], equipado: 'padrao' },
    // Álbum de Sonhos: tipos de sonho já entregues (coleção) e se a
    // recompensa de completar os 7 já foi paga (uma só vez)
    album: { tipos: [], recompensa: false },
    // 📖 Histórias dos Moradores: capítulos descobertos por morador
    // (caps = { indice: 0..3 }), quem já pagou o +10 de completar
    // (recompensa = { indice: true }) e o último capítulo revelado
    // (ultima = { morador, capitulo } — o cartão do menu marca o novo)
    historias: { caps: {}, recompensa: {}, ultima: null },
    // Oficina de Sonhos: nível de cada tipo (1..3), entregas por tipo
    // na última noite (base para lapidar) e o tipo lapidado esperando
    // entrega (null = nenhum)
    oficina: { niveis: { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 }, ultimaNoite: {}, lapidado: null },
    // ✨ Criação de Sonhos: elementos colhidos nas entregas (um por
    // tipo, teto 9), o sonho criado esperando entrega (null = nenhum)
    // e quantos sonhos já foram criados (desbloqueio das receitas)
    criacao: { elementos: { voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 }, pronto: null, criados: 0 },
    // 🌅 Preparação da manhã: o tipo de sonho preparado de dia para a
    // noite seguinte ({ tipo, noite } — null = nenhum preparado). Vive
    // no save (não no estado da noite) porque o jogador pode sair do
    // dia para o menu e voltar: a preparação é da noite, não do dia.
    preparadoDia: null,
    config: { musica: true, sons: true, sombras: true, minimapa: true, vagalume: true, qualidadeAuto: true, mostrarFps: false },
    // Introdução e tutorial guiado: o que já foi explicado ao jogador
    // (intro = abertura vista; turbo/comedor/mergulho = dicas de 1ª vez)
    guias: { intro: false, turbo: false, comedor: false, mergulho: false },
  });

  function mesclar(base, salvo) {
    const out = Object.assign(base, salvo || {});
    out.niveis = Object.assign({ mochila: 1, asa: 1, po: 1, lanterna: 1, bolha: 1, ima: 1 }, (salvo && salvo.niveis) || {});
    // saves antigos não têm estatísticas: completam com zeros
    out.estatisticas = Object.assign({ entregas: 0, melhorCombo: 0, noites: 0, dourados: 0, roubos: 0, melhorInfinito: 0, relampagos: 0, fragmentos: 0, correntes: 0, rasantes: 0, nuvens: 0, luasCheias: 0, aneis: 0, especiais: 0, cadeias: 0, segredos: 0, acenos: 0, eventos: 0, raspoes: 0, postes: 0, corujas: 0, investidas: 0, dorminhocos: 0, essencias: 0, criados: 0, missoes: 0 }, (salvo && salvo.estatisticas) || {});
    // saves antigos não têm o desbloqueio da Noite Infinita: começa bloqueada
    if (typeof out.infinitoDesbloqueado !== 'boolean') out.infinitoDesbloqueado = false;
    // saves antigos não têm o título de entregador: começam como Aprendiz
    if (typeof out.titulo !== 'number' || out.titulo < 0) out.titulo = 0;
    // saves antigos não têm o nível de entregador: começam no Nv.1 com
    // 0 XP; se o XP e o nível divergirem, o XP manda (o nível é
    // recalculado — nunca um nível sem o XP dele)
    if (!out.nivel || typeof out.nivel !== 'object'
      || typeof out.nivel.xp !== 'number' || out.nivel.xp < 0) {
      out.nivel = { xp: 0, nivel: 1 };
    } else {
      out.nivel.xp = Math.floor(out.nivel.xp);
      out.nivel.nivel = Nivel.nivelPara(out.nivel.xp);
    }
    // saves antigos não têm as Missões: começam vazias; progressos de
    // missões que não existem e conclusões inválidas são descartados,
    // para nunca pagar bônus por engano nem mostrar missão que não existe
    if (!out.missoes || typeof out.missoes !== 'object'
      || !out.missoes.prog || typeof out.missoes.prog !== 'object'
      || !Array.isArray(out.missoes.feitas)) {
      out.missoes = { prog: {}, feitas: [] };
    } else {
      const prog = {};
      Object.keys(out.missoes.prog).forEach(id => {
        const m = Missoes.porId(id);
        const n = out.missoes.prog[id];
        if (m && typeof n === 'number' && n >= 0) prog[id] = Math.min(Math.floor(n), m.meta);
      });
      out.missoes = { prog, feitas: out.missoes.feitas.filter(id => !!Missoes.porId(id)) };
    }
    // saves antigos não têm o desafio diário: começa sem desafio (o primeiro acesso sorteia o de hoje)
    if (!out.desafio || typeof out.desafio !== 'object') out.desafio = null;
    // saves antigos não têm as Asas de Sonho: começam com a padrão comprada e equipada
    if (!out.asas || typeof out.asas !== 'object' || !Array.isArray(out.asas.compradas)) {
      out.asas = { compradas: ['padrao'], equipada: 'padrao' };
    } else {
      if (!out.asas.compradas.includes('padrao')) out.asas.compradas.unshift('padrao');
      if (!ASAS.some(a => a.id === out.asas.equipada)) out.asas.equipada = 'padrao';
    }
    // saves antigos não têm os Rastros de Sonho: começam com o padrão comprado e equipado
    if (!out.rastros || typeof out.rastros !== 'object' || !Array.isArray(out.rastros.comprados)) {
      out.rastros = { comprados: ['padrao'], equipado: 'padrao' };
    } else {
      if (!out.rastros.comprados.includes('padrao')) out.rastros.comprados.unshift('padrao');
      if (!RASTROS.some(r => r.id === out.rastros.equipado)) out.rastros.equipado = 'padrao';
    }
    // saves antigos não têm o Álbum de Sonhos: começa vazio, sem
    // recompensa; tipos que não existem mais são descartados
    if (!out.album || typeof out.album !== 'object' || !Array.isArray(out.album.tipos)) {
      out.album = { tipos: [], recompensa: false };
    } else {
      out.album.tipos = out.album.tipos.filter(id => SONHOS.some(s => s.id === id));
      if (typeof out.album.recompensa !== 'boolean') out.album.recompensa = false;
    }
    // saves antigos não têm a Oficina de Sonhos: níveis em 1, nada
    // lapidado e nenhuma entrega na última noite; níveis inválidos voltam a 1
    if (!out.oficina || typeof out.oficina !== 'object') {
      out.oficina = { niveis: { voar: 1, mar: 1, praia: 1, festa: 1, tesouro: 1, jovem: 1, aventura: 1 }, ultimaNoite: {}, lapidado: null };
    } else {
      if (!out.oficina.niveis || typeof out.oficina.niveis !== 'object') out.oficina.niveis = {};
      SONHOS.forEach(s => {
        const nv = out.oficina.niveis[s.id];
        out.oficina.niveis[s.id] = (typeof nv === 'number' && nv >= 1 && nv <= 3) ? Math.floor(nv) : 1;
      });
      if (!out.oficina.ultimaNoite || typeof out.oficina.ultimaNoite !== 'object') out.oficina.ultimaNoite = {};
      if (out.oficina.lapidado && !SONHOS.some(s => s.id === out.oficina.lapidado)) out.oficina.lapidado = null;
    }
    // saves antigos não têm as Histórias dos Moradores: começam vazias;
    // caps inválidos (morador que não existe, mais de 3 capítulos) e
    // recompensas de morador inexistente são descartados, para nunca
    // pagar bônus por engano nem mostrar capítulo que não existe
    if (!out.historias || typeof out.historias !== 'object'
      || typeof out.historias.caps !== 'object' || typeof out.historias.recompensa !== 'object') {
      out.historias = { caps: {}, recompensa: {}, ultima: null };
    } else {
      const caps = {};
      Object.keys(out.historias.caps).forEach(k => {
        const i = Number(k);
        const n = out.historias.caps[k];
        if (Number.isInteger(i) && i >= 0 && i < MORADORES.length && typeof n === 'number' && n >= 0) {
          caps[i] = Math.min(Math.floor(n), HISTORIAS.capitulosPorMorador);
        }
      });
      const recompensa = {};
      Object.keys(out.historias.recompensa).forEach(k => {
        const i = Number(k);
        if (Number.isInteger(i) && i >= 0 && i < MORADORES.length && out.historias.recompensa[k] === true) recompensa[i] = true;
      });
      const u = out.historias.ultima;
      out.historias = {
        caps, recompensa,
        ultima: (u && typeof u === 'object' && Number.isInteger(u.morador) && u.morador >= 0 && u.morador < MORADORES.length
          && Number.isInteger(u.capitulo) && u.capitulo >= 1 && u.capitulo <= HISTORIAS.capitulosPorMorador)
          ? { morador: u.morador, capitulo: u.capitulo } : null,
      };
    }
    // saves antigos não têm a preparação da manhã: começa sem sonho
    // preparado; um preparado inválido (tipo que não existe, noite que
    // não é número) é descartado, para nunca pagar bônus por engano
    if (!out.preparadoDia || typeof out.preparadoDia !== 'object'
      || !SONHOS.some(s => s.id === out.preparadoDia.tipo)
      || typeof out.preparadoDia.noite !== 'number') out.preparadoDia = null;
    // saves antigos não têm a Criação de Sonhos: começam sem elementos,
    // sem sonho pronto e sem criações; contagens inválidas voltam para
    // dentro do intervalo e um pronto que não é receita some, para
    // nunca pagar multiplicador por engano nem travar a Oficina
    if (!out.criacao || typeof out.criacao !== 'object') {
      out.criacao = { elementos: { voar: 0, mar: 0, praia: 0, festa: 0, tesouro: 0, jovem: 0, aventura: 0 }, pronto: null, criados: 0 };
    } else {
      if (!out.criacao.elementos || typeof out.criacao.elementos !== 'object') out.criacao.elementos = {};
      SONHOS.forEach(s => {
        const n = out.criacao.elementos[s.id];
        out.criacao.elementos[s.id] = (typeof n === 'number' && n >= 0) ? Math.min(Math.floor(n), CRIACAO.tetoElemento) : 0;
      });
      if (out.criacao.pronto && !CRIACAO.receitas.some(r => r.id === out.criacao.pronto)) out.criacao.pronto = null;
      if (typeof out.criacao.criados !== 'number' || out.criacao.criados < 0) out.criacao.criados = 0;
      out.criacao.criados = Math.floor(out.criacao.criados);
    }
    // saves antigos não têm a opção do minimapa: começa ligado
    out.config = Object.assign({ musica: true, sons: true, sombras: true, minimapa: true, vagalume: true, qualidadeAuto: true, mostrarFps: false }, (salvo && salvo.config) || {});
    if (typeof out.config.minimapa !== 'boolean') out.config.minimapa = true;
    // saves antigos não têm a opção do vaga-lume: começa ligado
    if (typeof out.config.vagalume !== 'boolean') out.config.vagalume = true;
    // saves antigos não têm a qualidade automática: começa ligada (o
    // jogo baixa a resolução sozinho se o celular engasgar) nem o
    // mostrador de FPS: começa desligado (só quem quer medir liga)
    if (typeof out.config.qualidadeAuto !== 'boolean') out.config.qualidadeAuto = true;
    if (typeof out.config.mostrarFps !== 'boolean') out.config.mostrarFps = false;
    // saves antigos não têm as guias do tutorial: nada foi explicado ainda
    if (!out.guias || typeof out.guias !== 'object') {
      out.guias = { intro: false, turbo: false, comedor: false, mergulho: false };
    } else {
      if (typeof out.guias.intro !== 'boolean') out.guias.intro = false;
      if (typeof out.guias.turbo !== 'boolean') out.guias.turbo = false;
      if (typeof out.guias.comedor !== 'boolean') out.guias.comedor = false;
      if (typeof out.guias.mergulho !== 'boolean') out.guias.mergulho = false;
    }
    return out;
  }

  function load() {
    try {
      if (window.hatchWidget && window.hatchWidget.getState) {
        const s = window.hatchWidget.getState({ saveSonhos: null });
        if (s && s.saveSonhos) return mesclar(padrao(), s.saveSonhos);
        return padrao();
      }
    } catch (e) { /* segue para localStorage */ }
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return mesclar(padrao(), JSON.parse(raw));
    } catch (e) { /* sem save */ }
    return padrao();
  }

  function save(estado) {
    try {
      if (window.hatchWidget && window.hatchWidget.setState) {
        const atual = window.hatchWidget.getState({});
        window.hatchWidget.setState(Object.assign({}, atual, { saveSonhos: estado }));
        return;
      }
    } catch (e) { /* segue para localStorage */ }
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { /* ignora */ }
  }

  function apagar() {
    const p = padrao();
    save(p);
    try { localStorage.removeItem(KEY); } catch (e) { /* ignora */ }
    return p;
  }

  return { load, save, apagar, padrao };
})();
