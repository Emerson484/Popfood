/* =========================================================
   PedidoService
   Tabelas:
     Pedido      (id_pedido SERIAL, data_pedido TIMESTAMP, status, valor_total, cpf_cliente FK)
     Item_Pedido (id_pedido_produto SERIAL, quantidade DECIMAL(10,3), preco_unitario,
                  id_pedido FK ON DELETE CASCADE, id_produto FK ON DELETE RESTRICT)
   Regras simuladas: CHECK quantidade > 0; valor_total = Σ quantidade × preco_unitario.
   Endpoints sugeridos:
     POST /pedidos                    GET /pedidos?cliente={cpf}
     GET  /pedidos?feirante={cpf}     GET /pedidos/{id}
     PATCH /pedidos/{id}/status
   ========================================================= */
(function () {
  const { ApiError } = Api;
  const S = APP_CONFIG.STATUS;

  const byId = (tabela, campo, valor) => DB.table(tabela).find((r) => r[campo] === valor);

  /** Itens de um pedido já com dados do produto e do feirante (JOIN) */
  function itensDo(idPedido) {
    return DB.table('item_pedido').filter((i) => i.id_pedido === idPedido).map((i) => {
      const p = byId('produto', 'id_produto', i.id_produto) || { nome: 'Produto removido', cpf_feirante: null };
      const f = p.cpf_feirante ? byId('feirante', 'cpf', p.cpf_feirante) : null;
      return Object.assign({}, i, {
        produto_nome: p.nome,
        cpf_feirante: p.cpf_feirante,
        feirante_nome: f ? f.nome : APP_CONFIG.APP_NAME,
        subtotal: Api.round2(Number(i.quantidade) * Number(i.preco_unitario))
      });
    });
  }

  function completo(pedido) {
    const c = byId('cliente', 'cpf', pedido.cpf_cliente);
    return Object.assign({}, pedido, { cliente: c || null, itens: itensDo(pedido.id_pedido) });
  }

  const desc = (a, b) => new Date(b.data_pedido) - new Date(a.data_pedido);

  const PedidoService = {
    /**
     * Cria Pedido + Item_Pedido.
     * itens: [{ id_produto, quantidade }]
     */
    criar(cpf_cliente, itens) {
      return Api.mock(() => {
        if (!byId('cliente', 'cpf', cpf_cliente)) throw new ApiError('Cliente inválido.', 'FK');
        if (!itens || !itens.length) throw new ApiError('O carrinho está vazio.', 'VAZIO');

        const id_pedido = DB.nextId('pedido', 'id_pedido');
        let idItem = DB.nextId('item_pedido', 'id_pedido_produto');
        let total = 0;
        const novosItens = itens.map((it) => {
          const p = byId('produto', 'id_produto', Number(it.id_produto));
          if (!p) throw new ApiError('Um dos produtos não está mais disponível.', 'FK');
          const quantidade = Api.round3(it.quantidade);
          if (!(quantidade > 0)) throw new ApiError('Quantidade deve ser maior que zero.', 'CHECK');
          total += quantidade * p.preco;
          return { id_pedido_produto: idItem++, quantidade, preco_unitario: p.preco, id_pedido, id_produto: p.id_produto };
        });

        const pedido = {
          id_pedido,
          data_pedido: new Date().toISOString(),
          status: S.PENDENTE,
          valor_total: Api.round2(total),
          cpf_cliente
        };
        DB.table('pedido').push(pedido);
        novosItens.forEach((i) => DB.table('item_pedido').push(i));
        DB.save();
        return completo(pedido);
      });
    },

    /** Pedidos do comprador (mais recentes primeiro) */
    listarPorCliente(cpf) {
      return Api.mock(() => DB.table('pedido').filter((p) => p.cpf_cliente === cpf).sort(desc).map(completo));
    },

    /**
     * Pedidos que contêm produtos do feirante.
     * Cada pedido traz também itens_feirante e subtotal_feirante
     * (parte do pedido que pertence a este feirante).
     */
    listarPorFeirante(cpf) {
      return Api.mock(() => DB.table('pedido').map(completo).filter((p) => p.itens.some((i) => i.cpf_feirante === cpf))
        .map((p) => {
          const meus = p.itens.filter((i) => i.cpf_feirante === cpf);
          return Object.assign(p, { itens_feirante: meus, subtotal_feirante: Api.round2(meus.reduce((s, i) => s + i.subtotal, 0)) });
        })
        .sort(desc));
    },

    detalhes(id) {
      return Api.mock(() => {
        const p = byId('pedido', 'id_pedido', Number(id));
        if (!p) throw new ApiError('Pedido não encontrado.', 'NAO_ENCONTRADO');
        return completo(p);
      });
    },

    atualizarStatus(id, status) {
      return Api.mock(() => {
        if (!APP_CONFIG.STATUS_META[status]) throw new ApiError('Status inválido.', 'STATUS');
        const p = byId('pedido', 'id_pedido', Number(id));
        if (!p) throw new ApiError('Pedido não encontrado.', 'NAO_ENCONTRADO');
        p.status = status;
        DB.save();
        return completo(p);
      });
    },

    /** O comprador só pode cancelar enquanto o pedido estiver Pendente */
    cancelarPeloCliente(id, cpf_cliente) {
      return Api.mock(() => {
        const p = byId('pedido', 'id_pedido', Number(id));
        if (!p || p.cpf_cliente !== cpf_cliente) throw new ApiError('Pedido não encontrado.', 'NAO_ENCONTRADO');
        if (p.status !== S.PENDENTE) throw new ApiError('Só é possível cancelar pedidos pendentes.', 'STATUS');
        p.status = S.CANCELADO;
        DB.save();
        return completo(p);
      });
    },

    /** Próximo status no fluxo (ou null se finalizado/cancelado) */
    proximoStatus(status) {
      const f = APP_CONFIG.STATUS_FLUXO;
      const i = f.indexOf(status);
      return i >= 0 && i < f.length - 1 ? f[i + 1] : null;
    },

    emAndamento(status) { return status !== S.ENTREGUE && status !== S.CANCELADO; }
  };

  window.PedidoService = PedidoService;
})();
