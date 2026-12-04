/* =========================================================
   ProdutoService
   Tabela Produto (id_produto SERIAL, nome, preco, cpf_feirante FK)
   Regras do banco simuladas:
   - NOT NULL em nome e preco
   - CHECK preco > 0
   - Item_Pedido → Produto: ON DELETE RESTRICT
     (produto com histórico de vendas não pode ser excluído)
   Endpoints sugeridos:
     GET /produtos?busca=&feirante=   GET /produtos/{id}
     POST /produtos   PUT /produtos/{id}   DELETE /produtos/{id}
   ========================================================= */
(function () {
  const { ApiError } = Api;

  /** Junta o nome do feirante (equivalente a um JOIN/DTO no back-end).
   *  Produtos sem feirante (catálogo inicial) aparecem como da PopFood. */
  function comFeirante(p) {
    const f = p.cpf_feirante ? DB.table('feirante').find((x) => x.cpf === p.cpf_feirante) : null;
    return Object.assign({}, p, { feirante_nome: f ? f.nome : APP_CONFIG.APP_NAME });
  }

  function validar(dados) {
    const nome = String(dados.nome || '').trim();
    const preco = Api.round2(String(dados.preco).replace(',', '.'));
    if (!nome) throw new ApiError('Informe o nome do produto.', 'NOME');
    if (nome.length > 100) throw new ApiError('O nome deve ter no máximo 100 caracteres.', 'NOME');
    if (!(preco > 0)) throw new ApiError('O preço deve ser maior que zero.', 'PRECO');
    if (preco >= 1e8) throw new ApiError('Preço acima do permitido.', 'PRECO');
    return { nome, preco };
  }

  /** Quantidade total vendida por produto (exclui pedidos cancelados) */
  function totaisVendidos() {
    const cancelados = new Set(DB.table('pedido').filter((p) => p.status === APP_CONFIG.STATUS.CANCELADO).map((p) => p.id_pedido));
    const map = {};
    DB.table('item_pedido').forEach((i) => {
      if (cancelados.has(i.id_pedido)) return;
      const m = map[i.id_produto] || (map[i.id_produto] = { quantidade: 0, receita: 0 });
      m.quantidade += Number(i.quantidade);
      m.receita += Number(i.quantidade) * Number(i.preco_unitario);
    });
    return map;
  }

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