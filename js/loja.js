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

  function render() {
    document.getElementById('loja-moedas').textContent = estado.moedas;
    document.getElementById('loja-noite').textContent =
      estado.noite > 3 ? 'Você completou as 3 noites!' : 'Próxima: Noite ' + estado.noite;
    const lista = document.getElementById('loja-itens');
    lista.innerHTML = '';
    Object.keys(LOJA).forEach(chave => {
      const item = LOJA[chave];
      const nv = estado.niveis[chave];
      const card = document.createElement('div');
      card.className = 'loja-card';
      let botao;
      if (nv >= item.max) {
        botao = '<button class="btn-loja" disabled>NÍVEL MÁXIMO</button>';
      } else {
        const preco = item.custos[nv - 1];
        const pode = estado.moedas >= preco;
        botao = `<button class="btn-loja" data-compra="${chave}" ${pode ? '' : 'disabled'}>COMPRAR · ${preco} ⭐</button>`;
      }
      card.innerHTML = `
        <div class="loja-nome">${item.nome} <span class="loja-nv">Nv.${nv}</span></div>
        <div class="loja-desc">${item.desc(nv)}</div>
        <div class="loja-prox">${nv < item.max ? 'Próximo nível: ' + item.desc(nv + 1) : 'Melhoria completa!'}</div>
        ${botao}`;
      lista.appendChild(card);
    });
    lista.querySelectorAll('[data-compra]').forEach(b =>
      b.addEventListener('click', () => comprar(b.getAttribute('data-compra'))));
  }

  return { abrir, fechar };
})();

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-loja-continuar')
    .addEventListener('click', () => Loja.fechar());
});
