// loja.js — tela da loja entre as noites
const Loja = (() => {
  let estado = null;
  let aoContinuar = null;

  function abrir(save, callbackContinuar) {
    estado = save;
    aoContinuar = callbackContinuar;
    render();
    document.getElementById('tela-loja').style.display = 'flex';
  }

  function fechar() {
    document.getElementById('tela-loja').style.display = 'none';
    Save.save(estado);
    if (aoContinuar) aoContinuar();
  }

  function comprar(chave) {
    const item = LOJA[chave];
    const nv = estado.niveis[chave];
    if (nv >= item.max) return;
    const preco = item.custos[nv - 1];
    if (estado.moedas < preco) return;
    estado.moedas -= preco;
    estado.niveis[chave] = nv + 1;
    Save.save(estado);
    if (window.__somCompra) window.__somCompra();
    render();
  }

  // Asas de Sonho: compra uma asa com ⭐ (e já equipa) ou equipa uma
  // asa que o jogador já tem. A coleção fica visível mesmo bloqueada:
  // ver o que falta é o motivo para juntar ⭐ e voltar a jogar.
  function comprarAsa(id) {
    const asa = ASAS.find(a => a.id === id);
    if (!asa || estado.asas.compradas.includes(id)) return;
    if (estado.moedas < asa.preco) return;
    estado.moedas -= asa.preco;
    estado.asas.compradas.push(id);
    estado.asas.equipada = id;
    Save.save(estado);
    if (window.__somCompra) window.__somCompra();
    render();
  }

  function equiparAsa(id) {
    if (!estado.asas.compradas.includes(id)) return;
    estado.asas.equipada = id;
    Save.save(estado);
    if (window.__somCompra) window.__somCompra();
    render();
  }

  // Rastros de Sonho: compra um rastro com ⭐ (e já equipa) ou equipa
  // um rastro que o jogador já tem — mesmo padrão das Asas de Sonho.
  function comprarRastro(id) {
    const rastro = RASTROS.find(r => r.id === id);
    if (!rastro || estado.rastros.comprados.includes(id)) return;
    if (estado.moedas < rastro.preco) return;
    estado.moedas -= rastro.preco;
    estado.rastros.comprados.push(id);
    estado.rastros.equipado = id;
    Save.save(estado);
    if (window.__somCompra) window.__somCompra();
    render();
  }

  function equiparRastro(id) {
    if (!estado.rastros.comprados.includes(id)) return;
    estado.rastros.equipado = id;
    Save.save(estado);
    if (window.__somCompra) window.__somCompra();
    render();
  }

  // 🛒 Próxima compra: a loja mostra preços e saldo, mas não diz qual
  // é o próximo objetivo ao alcance do jogador — o jogador junta ⭐ sem
  // saber para quê (achado da auditoria da Fase E, Missão 02). A
  // referência é punchev.com: "show progress before you ask players to
  // pay" e "show locked rewards instead of hiding them — the lock
  // becomes a goal". A próxima compra é a mais barata que ainda falta
  // (próximo nível de melhoria, asa ou rastro ainda não comprado); em
  // empate de preço, vale a ordem da loja (melhorias, depois asas,
  // depois rastros). Sem nada para comprar, devolve null.
  function proximaCompra() {
    if (!estado) return null;
    let melhor = null;
    const considerar = (c) => { if (!melhor || c.preco < melhor.preco) melhor = c; };
    Object.keys(LOJA).forEach(chave => {
      const item = LOJA[chave];
      const nv = estado.niveis[chave];
      if (nv < item.max) {
        const preco = item.custos[nv - 1];
        considerar({ tipo: 'upgrade', chave, nome: item.nome + ' Nv.' + (nv + 1),
          preco, falta: Math.max(0, preco - estado.moedas), pode: estado.moedas >= preco });
      }
    });
    ASAS.forEach(asa => {
      if (!estado.asas.compradas.includes(asa.id) && asa.preco > 0) {
        considerar({ tipo: 'asa', id: asa.id, nome: asa.nome, preco: asa.preco,
          falta: Math.max(0, asa.preco - estado.moedas), pode: estado.moedas >= asa.preco });
      }
    });
    RASTROS.forEach(rastro => {
      if (!estado.rastros.comprados.includes(rastro.id) && rastro.preco > 0) {
        considerar({ tipo: 'rastro', id: rastro.id, nome: rastro.nome, preco: rastro.preco,
          falta: Math.max(0, rastro.preco - estado.moedas), pode: estado.moedas >= rastro.preco });
      }
    });
    return melhor;
  }

  function render() {
    document.getElementById('loja-moedas').textContent = estado.moedas;
    document.getElementById('loja-noite').textContent =
      estado.noite > 3 ? 'Você completou as 3 noites!' : 'Próxima: Noite ' + estado.noite;
    // 🛒 Próxima compra: o banner diz o próximo objetivo e o que falta;
    // quando dá para comprar, ele vira dourado ("pode comprar agora")
    const prox = proximaCompra();
    const banner = document.getElementById('loja-proxima');
    if (!prox) {
      banner.textContent = '🎉 Tudo comprado — você tem tudo da loja!';
      banner.className = 'loja-proxima tudo';
    } else if (prox.pode) {
      banner.textContent = `🛒 PRÓXIMA COMPRA: ${prox.nome} · ${prox.preco} ⭐ — você pode comprar agora!`;
      banner.className = 'loja-proxima pode';
    } else {
      banner.textContent = `🛒 PRÓXIMA COMPRA: ${prox.nome} · ${prox.preco} ⭐ — faltam ${prox.falta} ⭐`;
      banner.className = 'loja-proxima';
    }
    const lista = document.getElementById('loja-itens');
    lista.innerHTML = '';
    Object.keys(LOJA).forEach(chave => {
      const item = LOJA[chave];
      const nv = estado.niveis[chave];
      const card = document.createElement('div');
      const ehProxima = !!prox && prox.tipo === 'upgrade' && prox.chave === chave;
      card.className = 'loja-card' + (ehProxima ? ' proxima' : '');
      let botao;
      if (nv >= item.max) {
        botao = '<button class="btn-loja" disabled>NÍVEL MÁXIMO</button>';
      } else {
        const preco = item.custos[nv - 1];
        const pode = estado.moedas >= preco;
        botao = `<button class="btn-loja" data-compra="${chave}" ${pode ? '' : 'disabled'}>COMPRAR · ${preco} ⭐</button>`;
      }
      card.innerHTML = `
        <div class="loja-nome">${item.nome} <span class="loja-nv">Nv.${nv}</span>${ehProxima ? ' <span class="loja-tag-proxima">⭐ PRÓXIMA</span>' : ''}</div>
        <div class="loja-desc">${item.desc(nv)}</div>
        <div class="loja-prox">${nv < item.max ? 'Próximo nível: ' + item.desc(nv + 1) : 'Melhoria completa!'}</div>
        ${botao}`;
      lista.appendChild(card);
    });
    lista.querySelectorAll('[data-compra]').forEach(b =>
      b.addEventListener('click', () => comprar(b.getAttribute('data-compra'))));
    // Asas de Sonho: uma seção própria, com o contador da coleção
    document.getElementById('loja-colecao').textContent =
      `Coleção: ${estado.asas.compradas.length}/${ASAS.length} asas`;
    const listaAsas = document.getElementById('loja-asas');
    listaAsas.innerHTML = '';
    ASAS.forEach(asa => {
      const tem = estado.asas.compradas.includes(asa.id);
      const equipada = estado.asas.equipada === asa.id;
      const card = document.createElement('div');
      const ehProxima = !!prox && prox.tipo === 'asa' && prox.id === asa.id;
      card.className = 'loja-card' + (equipada ? ' equipada' : '') + (ehProxima ? ' proxima' : '');
      let botao;
      if (equipada) {
        botao = '<button class="btn-loja equipado" disabled>EQUIPADA ✓</button>';
      } else if (tem) {
        botao = `<button class="btn-loja" data-equipar="${asa.id}">EQUIPAR</button>`;
      } else {
        const pode = estado.moedas >= asa.preco;
        botao = `<button class="btn-loja" data-compra-asa="${asa.id}" ${pode ? '' : 'disabled'}>COMPRAR · ${asa.preco} ⭐</button>`;
      }
      card.innerHTML = `
        <div class="loja-nome">${asa.emoji} ${asa.nome}${ehProxima ? ' <span class="loja-tag-proxima">⭐ PRÓXIMA</span>' : ''}</div>
        <div class="loja-desc">${asa.desc}</div>
        <div class="loja-prox">${tem ? (equipada ? 'Em uso no voo' : 'Na sua coleção') : 'Ainda não coletada'}</div>
        ${botao}`;
      listaAsas.appendChild(card);
    });
    listaAsas.querySelectorAll('[data-compra-asa]').forEach(b =>
      b.addEventListener('click', () => comprarAsa(b.getAttribute('data-compra-asa'))));
    listaAsas.querySelectorAll('[data-equipar]').forEach(b =>
      b.addEventListener('click', () => equiparAsa(b.getAttribute('data-equipar'))));
    // Rastros de Sonho: seção própria, com o contador da coleção
    document.getElementById('loja-colecao-rastros').textContent =
      `Coleção: ${estado.rastros.comprados.length}/${RASTROS.length} rastros`;
    const listaRastros = document.getElementById('loja-rastros');
    listaRastros.innerHTML = '';
    RASTROS.forEach(rastro => {
      const tem = estado.rastros.comprados.includes(rastro.id);
      const equipado = estado.rastros.equipado === rastro.id;
      const card = document.createElement('div');
      const ehProxima = !!prox && prox.tipo === 'rastro' && prox.id === rastro.id;
      card.className = 'loja-card' + (equipado ? ' equipada' : '') + (ehProxima ? ' proxima' : '');
      let botao;
      if (equipado) {
        botao = '<button class="btn-loja equipado" disabled>EQUIPADO ✓</button>';
      } else if (tem) {
        botao = `<button class="btn-loja" data-equipar-rastro="${rastro.id}">EQUIPAR</button>`;
      } else {
        const pode = estado.moedas >= rastro.preco;
        botao = `<button class="btn-loja" data-compra-rastro="${rastro.id}" ${pode ? '' : 'disabled'}>COMPRAR · ${rastro.preco} ⭐</button>`;
      }
      card.innerHTML = `
        <div class="loja-nome">${rastro.emoji} ${rastro.nome}${ehProxima ? ' <span class="loja-tag-proxima">⭐ PRÓXIMA</span>' : ''}</div>
        <div class="loja-desc">${rastro.desc}</div>
        <div class="loja-prox">${tem ? (equipado ? 'Em uso no voo' : 'Na sua coleção') : 'Ainda não coletado'}</div>
        ${botao}`;
      listaRastros.appendChild(card);
    });
    listaRastros.querySelectorAll('[data-compra-rastro]').forEach(b =>
      b.addEventListener('click', () => comprarRastro(b.getAttribute('data-compra-rastro'))));
    listaRastros.querySelectorAll('[data-equipar-rastro]').forEach(b =>
      b.addEventListener('click', () => equiparRastro(b.getAttribute('data-equipar-rastro'))));
  }

  return { abrir, fechar, proximaCompra };
})();

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-loja-continuar')
    .addEventListener('click', () => Loja.fechar());
});
