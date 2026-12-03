/* =========================================================
   PedidoService (integração HTTP com a API REST /api/pedidos)
   ========================================================= */
(function () {
  const { ApiError } = Api;
  const S = APP_CONFIG.STATUS;

  const PedidoService = {
    /**
     * Cria Pedido + Item_Pedido em transação atômica no back-end.
     * itens: [{ id_produto, quantidade }]
     */
    criar(cpf_cliente, itens) {
      if (!cpf_cliente) return Promise.reject(new ApiError('Cliente inválido.', 'FK'));
      if (!itens || !itens.length) return Promise.reject(new ApiError('O carrinho está vazio.', 'VAZIO'));
      return Api.http('POST', '/pedidos', {
        cpf_cliente: cpf_cliente,
        itens: itens.map((it) => ({
          id_produto: Number(it.id_produto),
          quantidade: Api.round3(it.quantidade)
        }))
      });
    },

    /** Pedidos do comprador (mais recentes primeiro) */
    listarPorCliente(cpf) {
      return Api.http('GET', '/pedidos?cliente=' + encodeURIComponent(cpf));
    },

    /** Pedidos que contêm produtos do feirante (com itens_feirante e subtotal_feirante) */
    listarPorFeirante(cpf) {
      return Api.http('GET', '/pedidos?feirante=' + encodeURIComponent(cpf));
    },

    detalhes(id) {
      return Api.http('GET', '/pedidos/' + encodeURIComponent(Number(id)));
    },

    atualizarStatus(id, status) {
      if (!APP_CONFIG.STATUS_META[status]) {
        return Promise.reject(new ApiError('Status inválido.', 'STATUS'));
      }
      return Api.http('PATCH', '/pedidos/' + encodeURIComponent(Number(id)) + '/status', { status: status });
    },

    /** O comprador só pode cancelar enquanto o pedido estiver Pendente */
    cancelarPeloCliente(id, cpf_cliente) {
      return Api.http('PATCH', '/pedidos/' + encodeURIComponent(Number(id)) + '/status', {
        status: S.CANCELADO,
        cpf_cliente: cpf_cliente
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
