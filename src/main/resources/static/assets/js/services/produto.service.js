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
    listar(filtros) {
      filtros = filtros || {};
      return Api.http('GET', '/produtos?busca=' + (filtros.busca || '') + '&feirante=' + (filtros.cpf_feirante || ''));
    },

    buscar(id) {
      return Api.http('GET', '/produtos/' + id);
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