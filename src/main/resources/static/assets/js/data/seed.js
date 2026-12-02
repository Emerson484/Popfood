/* =========================================================
   DADOS INICIAIS (mock) — espelham as tabelas do banco de
   dados do projeto (PostgreSQL):

   Cliente      (cpf, nome, email, telefone)
   Feirante     (cpf, nome, email, telefone)
   Produto      (id_produto, nome, preco, cpf_feirante)
   Pedido       (id_pedido, data_pedido, status, valor_total, cpf_cliente)
   Item_Pedido  (id_pedido_produto, quantidade, preco_unitario, id_pedido, id_produto)

   O sistema começa SEM compradores, SEM feirantes e SEM pedidos:
   todos são criados pela tela de cadastro.
   Apenas o catálogo de produtos vem pré-cadastrado. Como ainda
   não existe feirante, esses produtos ficam com cpf_feirante = null
   e aparecem na loja como vendidos pela própria PopFood.
   ========================================================= */
(function () {
  window.buildSeed = function () {
    const catalogo = [
      ['Alface Crespa (un)', 3.50], ['Tomate Italiano (kg)', 8.90], ['Cenoura (kg)', 5.49],
      ['Couve Manteiga (maço)', 4.00], ['Pimentão Verde (kg)', 9.90], ['Brócolis Ninja (un)', 7.50],
      ['Pepino Japonês (kg)', 6.90],
      ['Banana Prata (kg)', 6.49], ['Maçã Gala (kg)', 10.90], ['Morango (bandeja)', 12.00],
      ['Abacaxi Pérola (un)', 8.50], ['Laranja Pera (kg)', 4.99], ['Melancia (un)', 18.00],
      ['Uva Niágara (kg)', 14.90], ['Manga Palmer (kg)', 7.90],
      ['Queijo Minas Frescal (un)', 24.90], ['Ovos Caipira (dúzia)', 16.00], ['Leite Fresco (litro)', 6.50],
      ['Manteiga Artesanal (pote)', 19.90], ['Requeijão Caseiro (pote)', 15.00],
      ['Pão Caseiro (un)', 12.00], ['Bolo de Milho (un)', 22.00], ['Mel Silvestre (pote)', 28.00],
      ['Geleia de Morango (pote)', 18.50], ['Café Torrado (500g)', 26.00],
      ['Feijão Carioca (kg)', 8.49], ['Milho Verde (espiga)', 2.50], ['Cheiro-Verde (maço)', 3.00],
      ['Alho Roxo (kg)', 32.00], ['Batata Inglesa (kg)', 5.99], ['Cebola (kg)', 4.79]
    ];
    const produto = catalogo.map(([nome, preco], i) => ({ id_produto: i + 1, nome, preco, cpf_feirante: null }));

    return { cliente: [], feirante: [], produto, pedido: [], item_pedido: [] };
  };
})();
