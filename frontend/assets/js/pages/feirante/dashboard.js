/* =========================================================
   Feirante — Dashboard: indicadores, vendas por dia,
   pedidos por status, pedidos recentes e mais vendidos.
   Tudo calculado a partir de Pedido / Item_Pedido / Produto.
   ========================================================= */
(function () {
  const sessao = Admin.init('dashboard', {
    title: 'Olá, ' + Utils.firstName((AuthService.sessao() || {}).nome) + ' 👋',
    subtitle: 'Aqui está o resumo da sua banca',
    action: '<a class="btn btn-primary" href="produtos.html?novo=1"><i data-icon="plus"></i><span>Novo produto</span></a>'
  });
  if (!sessao) return;
  Icons.hydrate();

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const S = APP_CONFIG.STATUS;
  let pedidos = [];
  let produtos = [];
  let dias = 7;

  const dayKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); };

  async function init() {
    [pedidos, produtos] = await Promise.all([
      PedidoService.listarPorFeirante(sessao.cpf),
      ProdutoService.listar({ cpf_feirante: sessao.cpf })
    ]);
    renderKpis();
    renderChart();
    renderStatus();
    renderRecent();
    renderTop();
  }

  /* ---------------- Indicadores ---------------- */
  function renderKpis() {
    const validos = pedidos.filter((p) => p.status !== S.CANCELADO);
    const faturamento = validos.reduce((s, p) => s + p.subtotal_feirante, 0);
    const pendentes = pedidos.filter((p) => p.status === S.PENDENTE).length;
    const limite = Date.now() - 7 * 86400000;
    const semana = validos.filter((p) => new Date(p.data_pedido) >= limite).reduce((s, p) => s + p.subtotal_feirante, 0);
    const semVenda = produtos.filter((p) => !p.vendidos).length;
    const ticket = validos.length ? faturamento / validos.length : 0;

    const kpi = (label, icon, color, value, sub) =>
      '<div class="card kpi"><div class="kpi-top"><span class="kpi-label">' + label + '</span><span class="kpi-ic ' + color + '">' + I(icon) + '</span></div>' +
      '<div class="kpi-value">' + value + '</div><div class="kpi-sub">' + sub + '</div></div>';

    qs('#kpis').innerHTML =
      kpi('Produtos cadastrados', 'package', 'green', produtos.length,
        semVenda ? semVenda + (semVenda === 1 ? ' ainda sem vendas' : ' ainda sem vendas') : 'todos com vendas') +
      kpi('Pedidos recebidos', 'clipboard', 'orange', pedidos.length,
        pendentes ? '<span class="warn">' + pendentes + (pendentes === 1 ? ' pendente' : ' pendentes') + '</span> aguardando' : 'nenhum pendente') +
      kpi('Faturamento', 'wallet', 'blue', Utils.money(faturamento),
        '<span class="up">' + Utils.money(semana) + '</span> nos últimos 7 dias') +
      kpi('Ticket médio', 'trending-up', 'purple', Utils.money(ticket), 'por pedido não cancelado');
  }

  /* ---------------- Vendas por dia (barras) ---------------- */
  function serie() {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const out = [];
    for (let i = dias - 1; i >= 0; i--) {
      const d = new Date(hoje); d.setDate(d.getDate() - i);
      out.push({ data: d, key: dayKey(d), valor: 0, pedidos: 0 });
    }
    const map = {};
    out.forEach((o) => { map[o.key] = o; });
    pedidos.forEach((p) => {
      if (p.status === S.CANCELADO) return;
      const o = map[dayKey(p.data_pedido)];
      if (o) { o.valor += p.subtotal_feirante; o.pedidos++; }
    });
    return out;
  }

  /** Teto "redondo" do eixo Y, divisível em 4 faixas iguais */
  function niceMax(v, ticks) {
    if (v <= 0) return 20 * ticks;
    const raw = v / ticks;
    const exp = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / exp;
    const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s) * exp;
    return step * ticks;
  }

  function renderChart() {
    const data = serie();
    const total = data.reduce((s, d) => s + d.valor, 0);
    const nPed = data.reduce((s, d) => s + d.pedidos, 0);
    qs('#chart-total').innerHTML = '<strong>' + Utils.money(total) + '</strong><span>em ' + nPed + (nPed === 1 ? ' pedido' : ' pedidos') + ' · últimos ' + dias + ' dias</span>';

    // Tabela (alternativa acessível)
    qs('#chart-table').innerHTML = '<table class="table"><thead><tr><th>Dia</th><th class="text-right">Pedidos</th><th class="text-right">Vendas</th></tr></thead><tbody>' +
      data.slice().reverse().map((d) => '<tr><td>' + d.data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + '</td>' +
        '<td class="text-right mono">' + d.pedidos + '</td><td class="text-right mono">' + Utils.money(d.valor) + '</td></tr>').join('') + '</tbody></table>';

    const svg = qs('#chart');
    const W = svg.clientWidth || 600;
    const H = svg.clientHeight || 260;
    const pad = { l: 56, r: 4, t: 10, b: 28 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const ticks = 4;
    const max = niceMax(Math.max.apply(null, data.map((d) => d.valor)), ticks);
    const colW = iw / data.length;
    const barW = Math.max(4, Math.min(36, colW * 0.62));
    const labelEvery = data.length > 14 ? Math.ceil(data.length / 10) : 1;
    const base = pad.t + ih;

    let g = '<g class="grid">';
    for (let i = 0; i <= ticks; i++) {
      const v = (max / ticks) * i;
      const y = base - (v / max) * ih;
      g += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y + '" y2="' + y + '"/>' +
        '<text x="' + (pad.l - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + 'R$ ' + (v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'k' : v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })) + '</text>';
    }
    g += '</g>';

    const cols = data.map((d, i) => {
      const cx = pad.l + colW * i + colW / 2;
      const h = (d.valor / max) * ih;
      const x = cx - barW / 2;
      const y = base - h;
      const r = Math.min(4, h);
      const path = h > 0
        ? 'M' + x + ',' + base + ' L' + x + ',' + (y + r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y +
          ' L' + (x + barW - r) + ',' + y + ' Q' + (x + barW) + ',' + y + ' ' + (x + barW) + ',' + (y + r) + ' L' + (x + barW) + ',' + base + ' Z'
        : '';
      const lab = i % labelEvery === 0 || i === data.length - 1
        ? '<text class="xlab" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' +
          (dias <= 7 ? d.data.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') + ' ' + d.data.getDate() : d.data.getDate() + '/' + (d.data.getMonth() + 1)) + '</text>'
        : '';
      return '<g class="col" data-i="' + i + '">' +
        '<rect class="hl" x="' + (pad.l + colW * i) + '" y="' + pad.t + '" width="' + colW + '" height="' + ih + '" rx="6"/>' +
        (path ? '<path class="bar" d="' + path + '"/>' : '') + lab +
        '<rect class="hit" x="' + (pad.l + colW * i) + '" y="' + pad.t + '" width="' + colW + '" height="' + (ih + pad.b) + '"/></g>';
    }).join('');

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = g + '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + base + '" y2="' + base + '" stroke="var(--line-strong)"/>' + cols;

    // Tooltip
    const tip = qs('#chart-tip');
    qsa('.col', svg).forEach((col) => {
      const d = data[Number(col.dataset.i)];
      const show = () => {
        qsa('.col', svg).forEach((c) => c.classList.remove('hover'));
        col.classList.add('hover');
        const i = Number(col.dataset.i);
        const cx = pad.l + colW * i + colW / 2;
        const y = base - (d.valor / max) * ih;
        tip.innerHTML = '<span>' + d.data.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'short' }) + '</span>' +
          '<strong>' + Utils.money(d.valor) + '</strong><span>' + d.pedidos + (d.pedidos === 1 ? ' pedido' : ' pedidos') + '</span>';
        const scale = svg.getBoundingClientRect().width / W;
        tip.style.left = (22 + cx * scale) + 'px';
        tip.style.top = (8 + Math.min(y, base - 4) * scale) + 'px';
        tip.classList.add('show');
      };
      col.addEventListener('mouseenter', show);
      col.addEventListener('click', show);
    });
    svg.addEventListener('mouseleave', () => { tip.classList.remove('show'); qsa('.col', svg).forEach((c) => c.classList.remove('hover')); });
  }

  qsa('#range-seg button').forEach((b) => b.addEventListener('click', () => {
    qsa('#range-seg button').forEach((x) => x.classList.toggle('active', x === b));
    dias = Number(b.dataset.days);
    renderChart();
  }));
  qsa('#view-seg button').forEach((b) => b.addEventListener('click', () => {
    qsa('#view-seg button').forEach((x) => x.classList.toggle('active', x === b));
    const table = b.dataset.view === 'table';
    qs('#chart-wrap').classList.toggle('hidden', table);
    qs('#chart-table').classList.toggle('hidden', !table);
    if (!table) renderChart();
  }));
  window.addEventListener('resize', Utils.debounce(() => { if (pedidos.length || produtos.length) renderChart(); }, 150));

  /* ---------------- Status ---------------- */
  function renderStatus() {
    const todos = APP_CONFIG.STATUS_FLUXO.concat([S.CANCELADO]);
    const max = Math.max(1, ...todos.map((s) => pedidos.filter((p) => p.status === s).length));
    qs('#status-list').innerHTML = todos.map((s) => {
      const n = pedidos.filter((p) => p.status === s).length;
      return '<a class="status-row" href="pedidos.html?status=' + encodeURIComponent(s) + '">' + UI.statusBadge(s) + '<strong>' + n + '</strong>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + (n / max) * 100 + '%"></div></div></a>';
    }).join('');
  }

  /* ---------------- Pedidos recentes ---------------- */
  function renderRecent() {
    const body = qs('#recent-body');
    const recentes = pedidos.slice(0, 6);
    if (!recentes.length) {
      body.innerHTML = '<tr><td colspan="5">' + UI.empty({ icon: 'clipboard', title: 'Nenhum pedido ainda', text: 'Quando um cliente comprar seus produtos, o pedido aparece aqui.' }) + '</td></tr>';
      return;
    }
    body.innerHTML = recentes.map((p) =>
      '<tr class="clickable" data-id="' + p.id_pedido + '">' +
        '<td class="td-main"><span class="id-chip">#' + p.id_pedido + '</span></td>' +
        '<td data-label="Cliente"><div class="cell-client"><span class="avatar">' + esc(Utils.initials(p.cliente.nome)) + '</span><b>' + esc(p.cliente.nome) + '</b></div></td>' +
        '<td data-label="Data" class="muted">' + Utils.relative(p.data_pedido) + '</td>' +
        '<td data-label="Sua parte" class="text-right strong mono">' + Utils.money(p.subtotal_feirante) + '</td>' +
        '<td data-label="Status">' + UI.statusBadge(p.status) + '</td>' +
      '</tr>').join('');
    qsa('tr[data-id]', body).forEach((tr) => tr.addEventListener('click', () => { location.href = 'pedidos.html?id=' + tr.dataset.id; }));
  }

  /* ---------------- Mais vendidos ---------------- */
  function renderTop() {
    const top = produtos.filter((p) => p.receita > 0).sort((a, b) => b.receita - a.receita).slice(0, 5);
    if (!top.length) {
      qs('#top-list').innerHTML = UI.empty({ icon: 'trending-up', title: 'Sem vendas ainda', text: 'Seus produtos mais vendidos aparecerão aqui.' });
      return;
    }
    const max = top[0].receita;
    qs('#top-list').innerHTML = top.map((p, i) => {
      const n = Visuals.parseNome(p.nome);
      return '<div class="top-item"><span class="top-rank">' + (i + 1) + '</span>' + UI.productThumb(p.nome, 'sm') +
        '<div class="info"><b>' + esc(n.titulo) + '</b><div class="bar-track"><div class="bar-fill" style="width:' + (p.receita / max) * 100 + '%"></div></div></div>' +
        '<div class="val"><strong>' + Utils.money(p.receita) + '</strong><span class="muted">' + Utils.number(p.vendidos) + ' ' + esc(n.unidade) + '</span></div></div>';
    }).join('');
  }

  init();
})();
