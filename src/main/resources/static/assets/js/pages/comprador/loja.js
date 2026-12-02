/* =========================================================
   Comprador — Página inicial + catálogo
   Pesquisa, filtro por feirante, ordenação, detalhes e carrinho.
   ========================================================= */
(function () {
  const sessao = Shop.init('loja');
  if (!sessao) return;

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const params = Utils.params();
  const state = {
    busca: params.get('busca') || '',
    cpf_feirante: params.get('feirante') || '',
    ordem: params.get('ordem') || 'relevancia'
  };
  let feirantes = [];
  let todos = [];
  let topIds = [];

  const grid = qs('#product-grid');
  const searchInput = qs('#catalog-search');
  const headerInput = qs('#header-search input');
  const selFeirante = qs('#filter-feirante');
  const selSort = qs('#sort');

  Icons.hydrate();

  /* ---------------- Inicialização ---------------- */
  async function init() {
    qs('#hero-title').textContent = 'Olá, ' + Utils.firstName(sessao.nome) + '! O que vai levar hoje?';
    grid.innerHTML = Array.from({ length: 8 }, () => '<div class="skeleton product-skeleton"></div>').join('');

    const [fs, ps, pedidos] = await Promise.all([
      FeiranteService.listar(),
      ProdutoService.listar({}),
      PedidoService.listarPorCliente(sessao.cpf)
    ]);
    feirantes = fs;
    todos = ps;
    topIds = ps.filter((p) => p.vendidos > 0).slice(0, 4).map((p) => p.id_produto);

    const andamento = pedidos.filter((p) => PedidoService.emAndamento(p.status)).length;
    qs('#hero-stats').innerHTML =
      stat(feirantes.length, 'feirantes') + stat(todos.length, 'produtos') + stat(andamento, andamento === 1 ? 'pedido em andamento' : 'pedidos em andamento');

    selFeirante.innerHTML = '<option value="">Todos os feirantes</option>' +
      feirantes.map((f) => '<option value="' + esc(f.cpf) + '">' + esc(f.nome) + '</option>').join('');

    searchInput.value = state.busca;
    selFeirante.value = state.cpf_feirante;
    selSort.value = state.ordem;

    renderFeirantes();
    await renderProdutos();
    if (location.hash === '#catalogo') qs('#catalogo').scrollIntoView({ behavior: 'smooth' });
  }

  function stat(n, label) { return '<div><strong>' + n + '</strong><span>' + label + '</span></div>'; }

  /* ---------------- Feirantes ---------------- */
  function renderFeirantes() {
    // Sem feirantes cadastrados, a seção e o filtro não fazem sentido
    const vazio = !feirantes.length;
    qs('#feirantes-section').classList.toggle('hidden', vazio);
    selFeirante.classList.toggle('hidden', vazio);
    if (vazio) return;

    const row = qs('#feirantes-row');
    const card = (cpf, nome, sub, emojis, avatar) =>
      '<button class="feirante-card ' + (state.cpf_feirante === cpf ? 'active' : '') + '" data-cpf="' + esc(cpf) + '">' +
        '<span class="avatar">' + avatar + '</span>' +
        '<div><strong>' + esc(nome) + '</strong><span>' + sub + '</span><div class="emojis">' + emojis + '</div></div></button>';

    row.innerHTML = card('', 'Todas as bancas', todos.length + ' produtos', '🧺🌽🍎', I('store')) +
      feirantes.map((f) => {
        const prods = todos.filter((p) => p.cpf_feirante === f.cpf);
        const emojis = prods.slice(0, 4).map((p) => Visuals.match(p.nome).emoji).join('');
        return card(f.cpf, f.nome, prods.length + (prods.length === 1 ? ' produto' : ' produtos'), emojis || '—', esc(Utils.initials(f.nome)));
      }).join('');

    qsa('.feirante-card', row).forEach((b) => b.addEventListener('click', () => {
      state.cpf_feirante = b.dataset.cpf;
      selFeirante.value = state.cpf_feirante;
      update();
      qs('#catalogo').scrollIntoView({ behavior: 'smooth' });
    }));
  }

  /* ---------------- Produtos ---------------- */
  let reqId = 0;
  async function renderProdutos() {
    const atual = ++reqId;
    const lista = await ProdutoService.listar(state);
    if (atual !== reqId) return; // ignora respostas antigas (digitação rápida)
    renderInfo(lista.length);

    if (!lista.length) {
      grid.innerHTML = '<div style="grid-column:1/-1">' + UI.empty({
        icon: 'search', title: 'Nenhum produto encontrado',
        text: 'Tente outro termo de pesquisa ou remova os filtros aplicados.',
        action: '<button class="btn btn-soft" id="clear-filters">' + I('refresh') + ' Limpar filtros</button>'
      }) + '</div>';
      qs('#clear-filters').addEventListener('click', clearFilters);
      return;
    }

    grid.innerHTML = lista.map((p, i) => {
      const n = Visuals.parseNome(p.nome);
      const top = topIds.includes(p.id_produto);
      return '<article class="product-card" data-id="' + p.id_produto + '" style="animation-delay:' + Math.min(i * 30, 400) + 'ms" tabindex="0">' +
        '<div style="position:relative">' + (top ? '<span class="pc-badge">' + I('trending-up') + ' Mais vendido</span>' : '') + Visuals.html(p.nome) + '</div>' +
        '<div class="pc-body">' +
          '<div class="pc-seller">' + I('store') + '<span>' + esc(p.feirante_nome) + '</span></div>' +
          '<h3 class="pc-name">' + esc(n.titulo) + '</h3>' +
          '<div class="pc-foot">' +
            '<div class="pc-price">' + Utils.money(p.preco) + ' <small>/' + esc(n.unidade) + '</small></div>' +
            '<button class="pc-add" data-add="' + p.id_produto + '" aria-label="Adicionar ' + esc(n.titulo) + ' ao carrinho">' + I('plus') + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    qsa('.product-card', grid).forEach((card) => {
      const open = () => Shop.openProduct(card.dataset.id);
      card.addEventListener('click', (e) => { if (!e.target.closest('[data-add]')) open(); });
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
    });
    qsa('[data-add]', grid).forEach((btn) => btn.addEventListener('click', () => {
      const p = lista.find((x) => x.id_produto === Number(btn.dataset.add));
      Shop.addToCart(p, 1);
      btn.classList.add('added');
      btn.innerHTML = I('check');
      setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = I('plus'); }, 1200);
    }));
  }

  function renderInfo(total) {
    const tags = [];
    if (state.busca) tags.push(['busca', 'Busca: “' + esc(state.busca) + '”']);
    if (state.cpf_feirante) {
      const f = feirantes.find((x) => x.cpf === state.cpf_feirante);
      tags.push(['cpf_feirante', 'Feirante: ' + esc(f ? f.nome : '')]);
    }
    qs('#results-info').innerHTML = '<span><strong>' + total + '</strong> ' + (total === 1 ? 'produto encontrado' : 'produtos encontrados') + '</span>' +
      tags.map(([k, t]) => '<span class="filter-tag">' + t + '<button data-remove="' + k + '" aria-label="Remover filtro">' + I('x') + '</button></span>').join('');
    qsa('[data-remove]', qs('#results-info')).forEach((b) => b.addEventListener('click', () => {
      state[b.dataset.remove] = '';
      if (b.dataset.remove === 'busca') { searchInput.value = ''; headerInput.value = ''; }
      else selFeirante.value = '';
      update();
    }));
  }

  function clearFilters() {
    state.busca = ''; state.cpf_feirante = '';
    searchInput.value = ''; headerInput.value = ''; selFeirante.value = '';
    update();
  }

  /** Atualiza URL, cards de feirante e grade */
  function update() {
    const p = new URLSearchParams();
    if (state.busca) p.set('busca', state.busca);
    if (state.cpf_feirante) p.set('feirante', state.cpf_feirante);
    if (state.ordem !== 'relevancia') p.set('ordem', state.ordem);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    qsa('.feirante-card').forEach((c) => c.classList.toggle('active', c.dataset.cpf === state.cpf_feirante));
    renderProdutos();
  }

  /* ---------------- Eventos ---------------- */
  searchInput.addEventListener('input', Utils.debounce(() => {
    state.busca = searchInput.value.trim();
    headerInput.value = state.busca;
    update();
  }, 250));
  document.addEventListener('shop:search', (e) => {
    state.busca = e.detail;
    searchInput.value = state.busca;
    update();
    if (window.scrollY < qs('#catalogo').offsetTop - 200) qs('#catalogo').scrollIntoView({ behavior: 'smooth' });
  });
  selFeirante.addEventListener('change', () => { state.cpf_feirante = selFeirante.value; update(); });
  selSort.addEventListener('change', () => { state.ordem = selSort.value; update(); });

  init();
})();
