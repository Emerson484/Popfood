/* =========================================================
   ProdutoService — integração REST com o PostgreSQL.
   Tabela Produto (id_produto SERIAL, nome, preco, cpf_feirante FK)
   Regras garantidas pelo banco e pela API:
   - NOT NULL em nome e preco
   - CHECK preco > 0
   - Item_Pedido → Produto: ON DELETE RESTRICT
     (produto com histórico de vendas não pode ser excluído)
   Endpoints:
     GET /produtos?feirante=   GET /produtos/{id}   GET /produtos/{id}/vendas
     POST /produtos   PUT /produtos/{id}   DELETE /produtos/{id}
   ========================================================= */
(function () {
  const ProdutoService = {
    /** filtros: { busca, cpf_feirante, ordem: 'relevancia'|'menor'|'maior'|'az' } */
    async listar(filtros) {
      filtros = filtros || {};
      // O filtro por feirante é feito no banco; busca e ordenação, aqui no navegador
      const query = filtros.cpf_feirante ? '?feirante=' + encodeURIComponent(filtros.cpf_feirante) : '';
      let lista = await Api.http('GET', '/produtos' + query);
      lista.forEach((p) => {
        p.preco = Number(p.preco);
        p.vendidos = Api.round3(p.vendidos);
        p.receita = Api.round2(p.receita);
        if (!p.feirante_nome) p.feirante_nome = APP_CONFIG.APP_NAME;
      });
      if (filtros.busca) {
        const q = Utils.norm(filtros.busca);
        lista = lista.filter((p) => Utils.norm(p.nome + ' ' + p.feirante_nome).includes(q));
      }
      const ordem = filtros.ordem || 'relevancia';
      if (ordem === 'menor') lista.sort((a, b) => a.preco - b.preco);
      else if (ordem === 'maior') lista.sort((a, b) => b.preco - a.preco);
      else if (ordem === 'az') lista.sort((a, b) => a.nome.localeCompare(b.nome));
      else if (ordem === 'recentes') lista.sort((a, b) => b.id_produto - a.id_produto);
      else lista.sort((a, b) => b.vendidos - a.vendidos || a.nome.localeCompare(b.nome));
      return lista;
    },

    async buscar(id) {
      try { return await Api.http('GET', '/produtos/' + id); }
      catch (err) { if (err.code === 404) return null; throw err; }
    },

    criar(dados) {
      return Api.http('POST', '/produtos', dados);
    },

    atualizar(id, dados) {
      return Api.http('PUT', '/produtos/' + id, dados);
    },

    excluir(id) {
      return Api.http('DELETE', '/produtos/' + Number(id));
    },

    /** Verifica se o produto possui historico de vendas por chamada API.
 *  Retorna uma promise que resolve com true (possui vendas) ou false (não possui).
 *  Utiliza o endpoint GET /api/produtos/{id}/vendas criado no controller. */
    possuiVendas(id) {
      return Api.http('GET', '/produtos/' + Number(id) + '/vendas');
    }
  };

  window.ProdutoService = ProdutoService;
})();