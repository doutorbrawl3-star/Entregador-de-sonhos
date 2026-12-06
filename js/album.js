// album.js — Álbum de Sonhos: coleção dos 7 tipos de sonho.
// Cada tipo entregue pela primeira vez entra no álbum; completar os 7
// paga +50 ⭐ uma única vez. Ideia da pesquisa de coleção/retenção
// ("Collection Album"): álbuns de coleção dão um objetivo de longo
// prazo e um motivo para rejogar as noites em busca dos tipos que
// faltam — as ⭐ ganham um destino mesmo depois dos upgrades no máximo.
const Album = (() => {
  const RECOMPENSA = 50; // ⭐ ao completar os 7 tipos (uma só vez)

  // Garante o álbum no save (saves antigos não têm: começa vazio).
  // Não salva sozinho: quem muda o álbum salva (registrar).
  function garantir(save) {
    if (!save.album || typeof save.album !== 'object' || !Array.isArray(save.album.tipos)) {
      save.album = { tipos: [], recompensa: false };
    }
    return save.album;
  }

  // Estado pronto para mostrar no menu (com os tipos que faltam).
  function estado(save) {
    const a = garantir(save);
    const coletados = SONHOS.filter(s => a.tipos.includes(s.id));
    return {
      tipos: a.tipos.slice(),
      coletados: coletados.length,
      total: SONHOS.length,
      completo: coletados.length >= SONHOS.length,
      recompensaPaga: !!a.recompensa,
      recompensa: RECOMPENSA,
      faltam: SONHOS.filter(s => !a.tipos.includes(s.id)).map(s => s.id),
    };
  }

  // Registra a entrega de um tipo. Devolve { novo, completo, recompensa }:
  // novo = o tipo entrou agora no álbum · completo = os 7 já estão lá ·
  // recompensa = ⭐ pagas agora (só na primeira vez que o álbum fecha).
  // Um tipo repetido não conta de novo e nunca paga duas vezes.
  function registrar(save, tipoId) {
    if (!tipoId || !SONHOS.some(s => s.id === tipoId)) return { novo: false, completo: false, recompensa: 0 };
    const a = garantir(save);
    const novo = !a.tipos.includes(tipoId);
    if (novo) a.tipos.push(tipoId);
    let recompensa = 0;
    const completo = a.tipos.length >= SONHOS.length;
    if (completo && !a.recompensa) {
      a.recompensa = true;
      save.moedas += RECOMPENSA;
      recompensa = RECOMPENSA;
    }
    if (novo || recompensa) Save.save(save);
    return { novo, completo, recompensa };
  }

  return { RECOMPENSA, garantir, estado, registrar };
})();
