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
      return Api.mock(() => {
        let lista = DB.table('produto').map(comFeirante);
        if (filtros.cpf_feirante) lista = lista.filter((p) => p.cpf_feirante === filtros.cpf_feirante);
        if (filtros.busca) {
          const q = Utils.norm(filtros.busca);
          lista = lista.filter((p) => Utils.norm(p.nome + ' ' + p.feirante_nome).includes(q));
        }
        const vendidos = totaisVendidos();
        lista.forEach((p) => {
          p.vendidos = Api.round3(vendidos[p.id_produto] ? vendidos[p.id_produto].quantidade : 0);
          p.receita = Api.round2(vendidos[p.id_produto] ? vendidos[p.id_produto].receita : 0);
        });
        const ordem = filtros.ordem || 'relevancia';
        if (ordem === 'menor') lista.sort((a, b) => a.preco - b.preco);
        else if (ordem === 'maior') lista.sort((a, b) => b.preco - a.preco);
        else if (ordem === 'az') lista.sort((a, b) => a.nome.localeCompare(b.nome));
        else if (ordem === 'recentes') lista.sort((a, b) => b.id_produto - a.id_produto);
        else lista.sort((a, b) => b.vendidos - a.vendidos || a.nome.localeCompare(b.nome));
        return lista;
      });
    },

    buscar(id) {
      return Api.mock(() => {
        const p = DB.table('produto').find((x) => x.id_produto === Number(id));
        return p ? comFeirante(p) : null;
      });
    },

    criar(dados) {
      return Api.mock(() => {
        const v = validar(dados);
        if (!DB.table('feirante').some((f) => f.cpf === dados.cpf_feirante)) throw new ApiError('Feirante inválido.', 'FK');
        const novo = { id_produto: DB.nextId('produto', 'id_produto'), nome: v.nome, preco: v.preco, cpf_feirante: dados.cpf_feirante };
        DB.table('produto').push(novo);
        DB.save();
        return comFeirante(novo);
      });
    },

    atualizar(id, dados) {
      return Api.mock(() => {
        const p = DB.table('produto').find((x) => x.id_produto === Number(id));
        if (!p) throw new ApiError('Produto não encontrado.', 'NAO_ENCONTRADO');
        const v = validar(dados);
        p.nome = v.nome; p.preco = v.preco;
        DB.save();
        return comFeirante(p);
      });
    },

    excluir(id) {
      return Api.mock(() => {
        id = Number(id);
        const tabela = DB.table('produto');
        const idx = tabela.findIndex((x) => x.id_produto === id);
        if (idx < 0) throw new ApiError('Produto não encontrado.', 'NAO_ENCONTRADO');
        const usado = DB.table('item_pedido').some((i) => i.id_produto === id);
        if (usado) {
          throw new ApiError('Este produto possui histórico de vendas e não pode ser excluído (restrição ON DELETE RESTRICT do banco).', 'RESTRICT');
        }
        tabela.splice(idx, 1);
        DB.save();
        return true;
      });
    },

    /** true se o produto aparece em algum Item_Pedido */
    possuiVendas(id) {
      return Api.mock(() => DB.table('item_pedido').some((i) => i.id_produto === Number(id)));
    }
  };

  window.ProdutoService = ProdutoService;
})();
