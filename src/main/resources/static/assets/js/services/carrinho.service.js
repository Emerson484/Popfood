/* =========================================================
   Carrinho de compras (estado apenas do front-end).
   O carrinho NÃO é uma tabela do banco: ao finalizar, ele vira
   um Pedido + vários Item_Pedido (ver PedidoService.criar).
   Fica salvo no localStorage, separado por comprador (CPF).
   ========================================================= */
(function () {
  const listeners = [];

  function key() {
    const s = AuthService.sessao();
    return APP_CONFIG.STORAGE.CART_PREFIX + (s ? s.cpf : 'anon');
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(key())) || []; } catch (e) { return []; }
  }

  function write(items) {
    localStorage.setItem(key(), JSON.stringify(items));
    listeners.forEach((fn) => fn(items));
  }

  const Carrinho = {
    /** [{ id_produto, quantidade }] */
    itens() { return read(); },

    adicionar(id_produto, quantidade) {
      const items = read();
      const it = items.find((i) => i.id_produto === Number(id_produto));
      if (it) it.quantidade = Api.round3(it.quantidade + Number(quantidade));
      else items.push({ id_produto: Number(id_produto), quantidade: Api.round3(quantidade) });
      write(items);
    },

    definir(id_produto, quantidade) {
      const items = read();
      const it = items.find((i) => i.id_produto === Number(id_produto));
      if (!it) return;
      it.quantidade = Api.round3(quantidade);
      write(items);
    },

    remover(id_produto) { write(read().filter((i) => i.id_produto !== Number(id_produto))); },

    limpar() { write([]); },

    /** Número de produtos distintos no carrinho */
    contagem() { return read().length; },

    onChange(fn) { listeners.push(fn); }
  };

  window.Carrinho = Carrinho;
})();
