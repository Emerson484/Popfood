/* =========================================================
   Comprador — Carrinho e finalização (simulada) do pedido.
   Ao finalizar: cria 1 Pedido + N Item_Pedido via PedidoService.
   ========================================================= */
(function () {
  const sessao = Shop.init('carrinho');
  if (!sessao) return;

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const root = qs('#cart-root');
  let produtos = {}; // id_produto → produto

  Icons.hydrate();

  async function init() {
    root.innerHTML = '<div class="cart-layout"><div class="skeleton" style="height:320px;border-radius:20px"></div><div class="skeleton" style="height:260px;border-radius:20px"></div></div>';
    const lista = await ProdutoService.listar({});
    lista.forEach((p) => { produtos[p.id_produto] = p; });

    // Remove do carrinho produtos que o feirante excluiu
    const invalidos = Carrinho.itens().filter((i) => !produtos[i.id_produto]);
    if (invalidos.length) {
      invalidos.forEach((i) => Carrinho.remover(i.id_produto));
      UI.toast('Alguns produtos não estão mais disponíveis e foram removidos.', { type: 'info' });
    }
    render();
  }

  /** Linhas do carrinho com dados do produto */
  function linhas() {
    return Carrinho.itens().map((i) => Object.assign({ produto: produtos[i.id_produto] }, i)).filter((l) => l.produto);
  }

  function render() {
    const ls = linhas();
    qs('#clear-cart').classList.toggle('hidden', !ls.length);

    if (!ls.length) {
      qs('#cart-sub').textContent = 'Seu carrinho está vazio.';
      root.innerHTML = '<div class="card">' + UI.empty({
        icon: 'cart', title: 'Seu carrinho está vazio',
        text: 'Explore o catálogo e adicione produtos fresquinhos dos feirantes.',
        action: '<a class="btn btn-primary" href="loja.html#catalogo">' + I('bag') + ' Ver produtos</a>'
      }) + '</div>';
      return;
    }

    qs('#cart-sub').textContent = ls.length + (ls.length === 1 ? ' produto' : ' produtos') + ' no carrinho · revise antes de finalizar.';

    // Agrupa por feirante
    const grupos = {};
    ls.forEach((l) => { (grupos[l.produto.cpf_feirante] = grupos[l.produto.cpf_feirante] || []).push(l); });

    root.innerHTML =
      '<div class="cart-layout">' +
        '<div>' + Object.keys(grupos).map((cpf) => {
          const g = grupos[cpf];
          return '<section class="card cart-group">' +
            '<div class="cart-group-head"><span class="avatar">' + esc(Utils.initials(g[0].produto.feirante_nome)) + '</span>' +
              '<div><div class="small muted">Banca de</div><strong>' + esc(g[0].produto.feirante_nome) + '</strong></div>' +
              '<span>' + g.length + (g.length === 1 ? ' item' : ' itens') + '</span></div>' +
            g.map(itemHtml).join('') +
          '</section>';
        }).join('') +
        '<a class="btn btn-ghost mt-8" href="loja.html#catalogo">' + I('arrow-left') + ' Continuar comprando</a></div>' +
        '<aside class="card card-pad summary" id="summary"></aside>' +
      '</div>';

    qsa('.cart-item', root).forEach((row) => {
      const id = Number(row.dataset.id);
      UI.bindQty(row.querySelector('.qty'), (v) => {
        Carrinho.definir(id, v);
        row.querySelector('.ci-sub').textContent = Utils.money(v * produtos[id].preco);
        renderSummary();
      });
      row.querySelector('.ci-remove').addEventListener('click', () => {
        row.classList.add('removing');
        setTimeout(() => {
          Carrinho.remover(id);
          UI.toast(Visuals.parseNome(produtos[id].nome).titulo + ' removido do carrinho', { type: 'info' });
          render();
        }, 280);
      });
    });
    renderSummary();
  }

  function itemHtml(l) {
    const n = Visuals.parseNome(l.produto.nome);
    return '<div class="cart-item" data-id="' + l.id_produto + '">' +
      Visuals.html(l.produto.nome) +
      '<div class="ci-info"><div class="ci-name">' + esc(n.titulo) + '</div><div class="ci-unit">' + Utils.money(l.produto.preco) + ' / ' + esc(n.unidade) + '</div></div>' +
      UI.qtyControl(l.quantidade, Visuals.step(l.produto.nome), 'qty-sm') +
      '<div class="ci-sub">' + Utils.money(l.quantidade * l.produto.preco) + '</div>' +
      '<button class="btn btn-ghost btn-icon btn-sm ci-remove" aria-label="Remover">' + I('trash') + '</button>' +
    '</div>';
  }

  function totais() {
    const ls = linhas();
    const total = ls.reduce((s, l) => s + l.quantidade * l.produto.preco, 0);
    return { ls, total: Api.round2(total) };
  }

  function renderSummary() {
    const { ls, total } = totais();
    const porFeirante = {};
    ls.forEach((l) => { porFeirante[l.produto.feirante_nome] = (porFeirante[l.produto.feirante_nome] || 0) + l.quantidade * l.produto.preco; });

    qs('#summary').innerHTML =
      '<h2 class="card-title" style="margin-bottom:14px">Resumo do pedido</h2>' +
      Object.keys(porFeirante).map((nome) => '<div class="summary-row"><span>' + esc(nome) + '</span><span>' + Utils.money(porFeirante[nome]) + '</span></div>').join('') +
      '<div class="summary-row"><span>Produtos</span><span>' + ls.length + '</span></div>' +
      '<div class="summary-total"><span>Total</span><strong>' + Utils.money(total) + '</strong></div>' +
      '<button class="btn btn-primary btn-lg btn-block mt-16" id="checkout">' + I('check-circle') + ' Finalizar pedido</button>' +
      '<div class="summary-note">' + I('info') + '<span>Pagamento e retirada são combinados com os feirantes na feira. Você acompanha o status do pedido em “Meus pedidos”.</span></div>';
    qs('#checkout').addEventListener('click', checkout);
  }

  /* ---------------- Finalização ---------------- */
  async function checkout() {
    const { ls, total } = totais();
    const ok = await UI.confirm({
      title: 'Confirmar pedido?',
      icon: 'bag',
      html: 'Você está finalizando um pedido com <strong>' + ls.length + (ls.length === 1 ? ' produto' : ' produtos') +
        '</strong> no valor de <strong>' + Utils.money(total) + '</strong>. O pedido será enviado aos feirantes com status <strong>Pendente</strong>.',
      confirmText: 'Confirmar pedido'
    });
    if (!ok) return;

    const btn = qs('#checkout');
    btn.disabled = true;
    btn.textContent = 'Enviando pedido...';
    try {
      const pedido = await PedidoService.criar(sessao.cpf, ls.map((l) => ({ id_produto: l.id_produto, quantidade: l.quantidade })));
      Carrinho.limpar();
      success(pedido);
    } catch (err) {
      UI.toast(err.message, { type: 'error' });
      btn.disabled = false;
      btn.innerHTML = I('check-circle') + ' Finalizar pedido';
    }
  }

  function success(pedido) {
    qs('#cart-head').classList.add('hidden');
    root.innerHTML =
      '<div class="card success-box fade-up">' +
        '<div class="success-check">' + I('check') + '</div>' +
        '<h1>Pedido realizado!</h1>' +
        '<p>Obrigado, ' + esc(Utils.firstName(sessao.nome)) + '. Os feirantes já receberam seu pedido e vão confirmá-lo em breve.</p>' +
        '<div class="order-number">Pedido #' + pedido.id_pedido + ' · ' + Utils.money(pedido.valor_total) + ' · ' + pedido.itens.length + (pedido.itens.length === 1 ? ' item' : ' itens') + '</div>' +
        '<div class="flex gap-12" style="justify-content:center;flex-wrap:wrap">' +
          '<a class="btn btn-primary btn-lg" href="pedidos.html?id=' + pedido.id_pedido + '">' + I('truck') + ' Acompanhar pedido</a>' +
          '<a class="btn btn-secondary btn-lg" href="loja.html">' + I('store') + ' Continuar comprando</a>' +
        '</div>' +
      '</div>';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  qs('#clear-cart').addEventListener('click', async () => {
    const ok = await UI.confirm({ title: 'Esvaziar o carrinho?', message: 'Todos os produtos serão removidos do carrinho.', confirmText: 'Esvaziar', danger: true, icon: 'trash' });
    if (!ok) return;
    Carrinho.limpar();
    render();
    UI.toast('Carrinho esvaziado.', { type: 'info' });
  });

  init();
})();
