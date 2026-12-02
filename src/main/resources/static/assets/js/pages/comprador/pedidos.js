/* =========================================================
   Comprador — Histórico e acompanhamento de pedidos.
   ========================================================= */
(function () {
  const sessao = Shop.init('pedidos');
  if (!sessao) return;

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const S = APP_CONFIG.STATUS;
  const FILTROS = [
    { key: 'todos', label: 'Todos', test: () => true },
    { key: 'andamento', label: 'Em andamento', test: (p) => PedidoService.emAndamento(p.status) },
    { key: 'entregues', label: 'Entregues', test: (p) => p.status === S.ENTREGUE },
    { key: 'cancelados', label: 'Cancelados', test: (p) => p.status === S.CANCELADO }
  ];
  let filtro = 'todos';
  let pedidos = [];

  Icons.hydrate();

  async function load(silent) {
    if (!silent) qs('#order-list').innerHTML = [1, 2, 3].map(() => '<div class="skeleton" style="height:150px;border-radius:20px"></div>').join('');
    pedidos = await PedidoService.listarPorCliente(sessao.cpf);
    render();
  }

  function render() {
    qs('#status-tabs').innerHTML = FILTROS.map((f) =>
      '<button class="tab ' + (f.key === filtro ? 'active' : '') + '" data-f="' + f.key + '">' + f.label +
      '<span class="count">' + pedidos.filter(f.test).length + '</span></button>').join('');
    qsa('#status-tabs .tab').forEach((t) => t.addEventListener('click', () => { filtro = t.dataset.f; render(); }));

    const lista = pedidos.filter(FILTROS.find((f) => f.key === filtro).test);
    const box = qs('#order-list');
    if (!lista.length) {
      box.innerHTML = '<div class="card">' + UI.empty({
        icon: 'bag',
        title: pedidos.length ? 'Nenhum pedido neste filtro' : 'Você ainda não fez pedidos',
        text: pedidos.length ? 'Selecione outro filtro para ver mais pedidos.' : 'Que tal começar pelos produtos mais vendidos da feira?',
        action: pedidos.length ? '' : '<a class="btn btn-primary" href="loja.html#catalogo">' + I('store') + ' Ir para a loja</a>'
      }) + '</div>';
      return;
    }

    box.innerHTML = lista.map((p, i) => {
      const fluxoIdx = APP_CONFIG.STATUS_FLUXO.indexOf(p.status);
      const pct = p.status === S.CANCELADO ? 0 : ((fluxoIdx + 1) / APP_CONFIG.STATUS_FLUXO.length) * 100;
      const nomes = p.itens.map((it) => Visuals.parseNome(it.produto_nome).titulo);
      return '<article class="card order-card" data-id="' + p.id_pedido + '" tabindex="0" style="animation-delay:' + Math.min(i * 40, 400) + 'ms">' +
        '<div class="order-top"><span class="order-id">Pedido #' + p.id_pedido + '</span>' +
          '<span class="order-date">' + I('calendar') + Utils.dateTime(p.data_pedido) + '</span>' + UI.statusBadge(p.status) + '</div>' +
        '<div class="order-mid">' +
          '<div class="order-thumbs">' + p.itens.slice(0, 4).map((it) => Visuals.html(it.produto_nome)).join('') +
            (p.itens.length > 4 ? '<span class="more">+' + (p.itens.length - 4) + '</span>' : '') + '</div>' +
          '<div class="order-items-text">' + esc(nomes.slice(0, 3).join(', ')) + (nomes.length > 3 ? ' e mais ' + (nomes.length - 3) : '') + '</div>' +
          '<div class="order-total"><small>' + p.itens.length + (p.itens.length === 1 ? ' item' : ' itens') + '</small><strong>' + Utils.money(p.valor_total) + '</strong></div>' +
        '</div>' +
        (p.status !== S.CANCELADO ? '<div class="order-progress"><span style="width:' + pct + '%"></span></div>' : '') +
      '</article>';
    }).join('');

    qsa('.order-card', box).forEach((c) => {
      c.addEventListener('click', () => openPedido(c.dataset.id));
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter') openPedido(c.dataset.id); });
    });
  }

  /* ---------------- Detalhes ---------------- */
  async function openPedido(id) {
    let p;
    try { p = await PedidoService.detalhes(id); } catch (e) { UI.toast(e.message, { type: 'error' }); return; }
    if (p.cpf_cliente !== sessao.cpf) { UI.toast('Pedido não encontrado.', { type: 'error' }); return; }

    const feirantes = Array.from(new Set(p.itens.map((i) => i.feirante_nome)));
    const footer = document.createElement('div');
    footer.className = 'flex gap-8 w-full';
    footer.style.justifyContent = 'flex-end';
    footer.style.flexWrap = 'wrap';
    footer.innerHTML =
      (p.status === S.PENDENTE ? '<button class="btn btn-danger-soft" data-cancel>' + I('x-circle') + ' Cancelar pedido</button>' : '') +
      '<button class="btn btn-secondary" data-again>' + I('refresh') + ' Comprar novamente</button>' +
      '<button class="btn btn-primary" data-close>Fechar</button>';

    const m = UI.openModal({
      title: 'Pedido #' + p.id_pedido, size: 'lg', footer: footer,
      content:
        '<div class="flex items-center justify-between gap-12" style="flex-wrap:wrap;margin-bottom:20px">' +
          '<div><div class="small muted">Status atual</div><div class="mt-8">' + UI.statusBadge(p.status) + '</div></div>' +
          '<div class="small muted">' + Utils.relative(p.data_pedido) + '</div></div>' +
        UI.timeline(p.status) +
        '<div class="od-meta">' +
          '<div><small>Data do pedido</small><strong>' + Utils.dateTime(p.data_pedido) + '</strong></div>' +
          '<div><small>Feirante' + (feirantes.length > 1 ? 's' : '') + '</small><strong>' + esc(feirantes.join(', ')) + '</strong></div>' +
          '<div><small>Valor total</small><strong>' + Utils.money(p.valor_total) + '</strong></div>' +
        '</div>' +
        '<div class="od-items">' + p.itens.map((it) => {
          const n = Visuals.parseNome(it.produto_nome);
          return '<div class="od-item">' + UI.productThumb(it.produto_nome) +
            '<div class="info"><b>' + esc(n.titulo) + '</b><span>' + Utils.number(it.quantidade) + ' ' + esc(n.unidade) + ' × ' + Utils.money(it.preco_unitario) + ' · ' + esc(it.feirante_nome) + '</span></div>' +
            '<span class="sub">' + Utils.money(it.subtotal) + '</span></div>';
        }).join('') +
        '<div class="od-total"><span class="strong">Total</span><strong>' + Utils.money(p.valor_total) + '</strong></div></div>'
    });

    const btnCancel = m.el.querySelector('[data-cancel]');
    if (btnCancel) btnCancel.addEventListener('click', async () => {
      const ok = await UI.confirm({ title: 'Cancelar o pedido #' + p.id_pedido + '?', message: 'Os feirantes serão avisados e o pedido não poderá ser reativado.', confirmText: 'Cancelar pedido', cancelText: 'Voltar', danger: true });
      if (!ok) return;
      try {
        await PedidoService.cancelarPeloCliente(p.id_pedido, sessao.cpf);
        m.close();
        UI.toast('Pedido #' + p.id_pedido + ' cancelado.', { type: 'info' });
        load(true);
      } catch (e) { UI.toast(e.message, { type: 'error' }); }
    });

    m.el.querySelector('[data-again]').addEventListener('click', async () => {
      const disponiveis = await ProdutoService.listar({});
      const ids = new Set(disponiveis.map((x) => x.id_produto));
      let n = 0;
      p.itens.forEach((it) => { if (ids.has(it.id_produto)) { Carrinho.adicionar(it.id_produto, it.quantidade); n++; } });
      m.close();
      if (n) UI.toast(n + (n === 1 ? ' produto adicionado' : ' produtos adicionados') + ' ao carrinho', { action: { label: 'Ver carrinho', onClick: () => { location.href = 'carrinho.html'; } } });
      else UI.toast('Os produtos deste pedido não estão mais disponíveis.', { type: 'error' });
    });
  }

  qs('#refresh').addEventListener('click', async () => { await load(); UI.toast('Status dos pedidos atualizado.', { type: 'info' }); });

  load().then(() => {
    const id = Utils.params().get('id');
    if (id) openPedido(id);
  });
})();
