/* =========================================================
   Feirante — Gerenciamento de pedidos.
   Lista os pedidos que contêm produtos do feirante, mostra
   detalhes (Cliente, Item_Pedido) e altera Pedido.Status.
   ========================================================= */
(function () {
  const sessao = Admin.init('pedidos', { title: 'Pedidos recebidos', subtitle: 'Acompanhe e atualize o status dos pedidos da sua banca' });
  if (!sessao) return;
  Icons.hydrate();

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const S = APP_CONFIG.STATUS;
  const ACAO = {
    [S.PENDENTE]: { label: 'Confirmar', icon: 'check' },
    [S.CONFIRMADO]: { label: 'Iniciar preparo', icon: 'package' },
    [S.EM_PREPARO]: { label: 'Marcar pronto', icon: 'bag' },
    [S.PRONTO]: { label: 'Marcar entregue', icon: 'check-circle' }
  };
  const params = Utils.params();
  const state = { status: params.get('status') || '', busca: '' };
  let pedidos = [];
  let destacar = null;

  async function load() {
    pedidos = await PedidoService.listarPorFeirante(sessao.cpf);
    render();
  }

  function render() {
    // Abas por status
    const abas = [['', 'Todos']].concat(APP_CONFIG.STATUS_FLUXO.concat([S.CANCELADO]).map((s) => [s, APP_CONFIG.STATUS_META[s].curto]));
    qs('#status-tabs').innerHTML = abas.map(([s, label]) =>
      '<button class="tab ' + (state.status === s ? 'active' : '') + '" data-s="' + esc(s) + '">' + label +
      '<span class="count">' + (s ? pedidos.filter((p) => p.status === s).length : pedidos.length) + '</span></button>').join('');
    qsa('#status-tabs .tab').forEach((t) => t.addEventListener('click', () => {
      state.status = t.dataset.s;
      const u = new URLSearchParams(); if (state.status) u.set('status', state.status);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
      render();
    }));

    // Filtro
    const q = Utils.norm(state.busca.replace('#', ''));
    const lista = pedidos.filter((p) => (!state.status || p.status === state.status) &&
      (!q || String(p.id_pedido) === q || Utils.norm(p.cliente.nome).includes(q)));

    qs('#list-footer').textContent = lista.length + (lista.length === 1 ? ' pedido' : ' pedidos') + ' · ' +
      Utils.money(lista.filter((p) => p.status !== S.CANCELADO).reduce((s, p) => s + p.subtotal_feirante, 0)) + ' em produtos seus (sem cancelados)';

    const body = qs('#order-body');
    if (!lista.length) {
      body.innerHTML = '<tr><td colspan="7">' + UI.empty({ icon: 'clipboard', title: 'Nenhum pedido encontrado', text: 'Não há pedidos para este filtro no momento.' }) + '</td></tr>';
      return;
    }

    body.innerHTML = lista.map((p) => {
      const acao = ACAO[p.status];
      const nomes = p.itens_feirante.map((i) => Visuals.parseNome(i.produto_nome).titulo);
      return '<tr data-id="' + p.id_pedido + '" class="clickable ' + (destacar === p.id_pedido ? 'row-new' : '') + '">' +
        '<td class="td-main"><span class="id-chip">#' + p.id_pedido + '</span></td>' +
        '<td data-label="Cliente"><div class="cell-client"><span class="avatar">' + esc(Utils.initials(p.cliente.nome)) + '</span>' +
          '<div><b>' + esc(p.cliente.nome) + '</b><span>' + esc(p.cliente.telefone || p.cliente.email) + '</span></div></div></td>' +
        '<td data-label="Data"><div class="cell-date"><div>' + Utils.date(p.data_pedido) + '</div><span class="small muted">' + Utils.relative(p.data_pedido) + '</span></div></td>' +
        '<td data-label="Seus itens"><span title="' + esc(nomes.join(', ')) + '">' + p.itens_feirante.length + (p.itens_feirante.length === 1 ? ' item' : ' itens') +
          (p.itens.length > p.itens_feirante.length ? ' <span class="small muted">de ' + p.itens.length + '</span>' : '') + '</span></td>' +
        '<td data-label="Sua parte" class="text-right strong mono">' + Utils.money(p.subtotal_feirante) + '</td>' +
        '<td data-label="Status">' + UI.statusBadge(p.status) + '</td>' +
        '<td><div class="cell-actions">' +
          (acao ? '<button class="btn btn-soft btn-sm" data-advance title="Avançar para ' + esc(PedidoService.proximoStatus(p.status)) + '">' + I(acao.icon) + ' ' + acao.label + '</button>' : '') +
          '<button class="btn btn-secondary btn-icon btn-sm" data-view title="Ver detalhes" aria-label="Ver detalhes">' + I('eye') + '</button>' +
        '</div></td></tr>';
    }).join('');
    destacar = null;

    qsa('tr[data-id]', body).forEach((tr) => {
      const id = Number(tr.dataset.id);
      tr.addEventListener('click', (e) => { if (!e.target.closest('[data-advance]')) openPedido(id); });
      const adv = tr.querySelector('[data-advance]');
      if (adv) adv.addEventListener('click', () => {
        const p = pedidos.find((x) => x.id_pedido === id);
        mudarStatus(id, PedidoService.proximoStatus(p.status));
      });
    });
  }

  /** Altera o status (Pedido.Status) e atualiza a interface */
  async function mudarStatus(id, status, modal) {
    try {
      await PedidoService.atualizarStatus(id, status);
      destacar = id;
      await load();
      Admin.refreshBadge();
      UI.toast('Pedido #' + id + ' agora está “' + status + '”.');
      if (modal) renderModal(modal, id);
    } catch (err) {
      UI.toast(err.message, { type: 'error' });
    }
  }

  /* ---------------- Detalhes ---------------- */
  function openPedido(id) {
    const p = pedidos.find((x) => x.id_pedido === Number(id));
    if (!p) { UI.toast('Pedido não encontrado para a sua banca.', { type: 'error' }); return; }
    const m = UI.openModal({ title: 'Pedido #' + p.id_pedido, size: 'lg', content: '', autofocus: false, footer: '<button class="btn btn-secondary" data-close>Fechar</button>' });
    renderModal(m, p.id_pedido);
  }

  function renderModal(m, id) {
    const p = pedidos.find((x) => x.id_pedido === id);
    if (!p) return;
    const prox = PedidoService.proximoStatus(p.status);
    const outros = p.itens.filter((i) => i.cpf_feirante !== sessao.cpf);
    const finalizado = p.status === S.ENTREGUE || p.status === S.CANCELADO;
    const opcoes = APP_CONFIG.STATUS_FLUXO.concat([S.CANCELADO]);

    m.body.innerHTML =
      '<div style="margin-bottom:22px">' + UI.timeline(p.status) + '</div>' +
      '<div class="od-grid">' +
        '<div>' +
          '<div class="od-section-title">Itens do pedido</div>' +
          '<div class="od-items">' +
            p.itens_feirante.map((it) => itemRow(it, false)).join('') +
            outros.map((it) => itemRow(it, true)).join('') +
            '<div class="od-sum">' +
              '<div><span>Sua parte (' + p.itens_feirante.length + (p.itens_feirante.length === 1 ? ' item' : ' itens') + ')</span><span class="big">' + Utils.money(p.subtotal_feirante) + '</span></div>' +
              (outros.length ? '<div class="muted small"><span>Outros feirantes</span><span>' + Utils.money(p.valor_total - p.subtotal_feirante) + '</span></div>' : '') +
              '<div class="small"><span>Valor total do pedido</span><strong>' + Utils.money(p.valor_total) + '</strong></div>' +
            '</div>' +
          '</div>' +
          (outros.length ? '<p class="small muted mt-8">Itens esmaecidos pertencem a outros feirantes do mesmo pedido.</p>' : '') +
        '</div>' +
        '<div>' +
          '<div class="side-box">' +
            '<div class="od-section-title">Cliente</div>' +
            '<div class="info-list">' +
              info('user', 'Nome', p.cliente.nome) + info('id-card', 'CPF', p.cliente.cpf) +
              info('mail', 'E-mail', p.cliente.email) + info('phone', 'Telefone', p.cliente.telefone || '—') +
              info('calendar', 'Data do pedido', Utils.dateTime(p.data_pedido)) +
            '</div>' +
          '</div>' +
          '<div class="side-box">' +
            '<div class="od-section-title">Status do pedido</div>' +
            '<div>' + UI.statusBadge(p.status) + '</div>' +
            '<div class="status-actions">' +
              (prox ? '<button class="btn btn-primary btn-block" data-next>' + I(ACAO[p.status].icon) + ' ' + ACAO[p.status].label + '</button>' : '') +
              '<div class="field"><label class="label small" for="status-sel">Alterar manualmente</label>' +
                '<div class="flex gap-8"><select class="select" id="status-sel">' +
                  opcoes.map((s) => '<option ' + (s === p.status ? 'selected' : '') + '>' + esc(s) + '</option>').join('') +
                '</select><button class="btn btn-secondary" data-apply>Aplicar</button></div></div>' +
              (!finalizado ? '<button class="btn btn-danger-soft btn-block" data-cancel>' + I('x-circle') + ' Cancelar pedido</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const next = m.body.querySelector('[data-next]');
    if (next) next.addEventListener('click', () => mudarStatus(id, prox, m));
    m.body.querySelector('[data-apply]').addEventListener('click', () => {
      const novo = m.body.querySelector('#status-sel').value;
      if (novo === p.status) { UI.toast('O pedido já está com este status.', { type: 'info' }); return; }
      mudarStatus(id, novo, m);
    });
    const cancel = m.body.querySelector('[data-cancel]');
    if (cancel) cancel.addEventListener('click', async () => {
      const ok = await UI.confirm({ title: 'Cancelar o pedido #' + id + '?', message: 'O cliente verá o pedido como cancelado.', confirmText: 'Cancelar pedido', cancelText: 'Voltar', danger: true });
      if (ok) mudarStatus(id, S.CANCELADO, m);
    });
  }

  function itemRow(it, outro) {
    const n = Visuals.parseNome(it.produto_nome);
    return '<div class="od-item ' + (outro ? 'other' : '') + '">' + UI.productThumb(it.produto_nome) +
      '<div class="info"><b>' + esc(n.titulo) + '</b><span>' + Utils.number(it.quantidade) + ' ' + esc(n.unidade) + ' × ' + Utils.money(it.preco_unitario) +
      (outro ? ' · ' + esc(it.feirante_nome) : '') + '</span></div><span class="strong mono">' + Utils.money(it.subtotal) + '</span></div>';
  }

  function info(icon, label, value) {
    return '<div class="info-item"><span class="icon-box">' + I(icon) + '</span><div><small>' + label + '</small><span>' + esc(value) + '</span></div></div>';
  }

  /* ---------------- Eventos ---------------- */
  qs('#search').addEventListener('input', Utils.debounce((e) => { state.busca = e.target.value.trim(); render(); }, 200));
  qs('#refresh').addEventListener('click', async () => { await load(); Admin.refreshBadge(); UI.toast('Lista de pedidos atualizada.', { type: 'info' }); });

  qs('#order-body').innerHTML = [1, 2, 3, 4].map(() => '<tr><td colspan="7"><div class="skeleton" style="height:44px"></div></td></tr>').join('');
  load().then(() => {
    const id = params.get('id');
    if (id) openPedido(Number(id));
  });
})();
