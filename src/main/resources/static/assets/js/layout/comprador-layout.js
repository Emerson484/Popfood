/* =========================================================
   Layout do comprador: header, menu do usuário, bottom nav
   (mobile), rodapé e o modal de detalhes do produto.
   Uso:  const sessao = Shop.init('loja');
   ========================================================= */
(function () {
  const I = (n) => Icons.get(n);
  const esc = Utils.escape;
  const PAGES = {
    loja: { href: 'loja.html', label: 'Início', icon: 'home' },
    pedidos: { href: 'pedidos.html', label: 'Meus pedidos', icon: 'bag' },
    carrinho: { href: 'carrinho.html', label: 'Carrinho', icon: 'cart' },
    perfil: { href: 'perfil.html', label: 'Perfil', icon: 'user' }
  };

  function header(sessao, active) {
    const busca = Utils.params().get('busca') || '';
    return '' +
      '<header class="shop-header"><div class="container header-inner">' +
        '<a class="shop-brand" href="loja.html"><img src="' + Utils.root() + 'assets/img/logo.svg" alt=""><b class="wordmark">PopFood</b></a>' +
        '<form class="header-search" id="header-search" role="search">' + I('search') +
          '<input class="input" name="busca" type="search" placeholder="Buscar frutas, verduras, feirantes..." value="' + esc(busca) + '" autocomplete="off" aria-label="Buscar produtos">' +
        '</form>' +
        '<nav class="header-nav">' +
          navLink('loja', active) + navLink('pedidos', active) +
          '<a class="nav-link cart-btn ' + (active === 'carrinho' ? 'active' : '') + '" href="carrinho.html" aria-label="Carrinho">' + I('cart') + '<span>Carrinho</span><b class="cart-badge" data-cart-count></b></a>' +
          '<div class="user-menu" id="user-menu">' +
            '<button class="user-trigger" aria-haspopup="true"><span class="avatar">' + esc(Utils.initials(sessao.nome)) + '</span>' +
              '<span class="name">' + esc(Utils.firstName(sessao.nome)) + '</span>' + I('chevron-down') + '</button>' +
            '<div class="dropdown" role="menu">' +
              '<div class="dropdown-head"><strong>' + esc(sessao.nome) + '</strong><span>' + esc(sessao.email) + '</span></div>' +
              '<a href="perfil.html">' + I('user') + 'Meu perfil</a>' +
              '<a href="pedidos.html">' + I('bag') + 'Meus pedidos</a>' +
              '<a href="carrinho.html">' + I('cart') + 'Carrinho</a>' +
              '<button class="danger" data-logout>' + I('logout') + 'Sair</button>' +
            '</div>' +
          '</div>' +
        '</nav>' +
      '</div></header>';
  }

  function navLink(key, active) {
    const p = PAGES[key];
    return '<a class="nav-link ' + (active === key ? 'active' : '') + '" href="' + p.href + '">' + I(p.icon) + '<span>' + p.label + '</span></a>';
  }

  function bottomNav(active) {
    return '<nav class="bottom-nav" aria-label="Navegação">' + Object.keys(PAGES).map((k) => {
      const p = PAGES[k];
      return '<a href="' + p.href + '" class="' + (active === k ? 'active' : '') + '">' + I(p.icon) +
        (k === 'carrinho' ? '<b class="cart-badge" data-cart-count></b>' : '') + (k === 'pedidos' ? 'Pedidos' : p.label) + '</a>';
    }).join('') + '</nav>';
  }

  function footer() {
    return '<footer class="shop-footer"><div class="container">' +
      '<span><b class="wordmark">PopFood</b> · Do produtor para a sua mesa</span>' +
      '<span class="flex items-center gap-8">' + I('heart') + ' Feito com carinho por quem planta, colhe e vende</span>' +
      '</div></footer>';
  }

  function updateCartBadge(bump) {
    const n = Carrinho.contagem();
    Utils.qsa('[data-cart-count]').forEach((b) => {
      b.textContent = n > 0 ? (n > 99 ? '99+' : n) : '';
      if (bump && n > 0) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
  }

  const Shop = {
    init(active) {
      const sessao = AuthService.exigir('comprador');
      if (!sessao) return null;

      document.body.insertAdjacentHTML('afterbegin', header(sessao, active));
      document.body.insertAdjacentHTML('beforeend', footer() + bottomNav(active));
      Icons.hydrate();

      // Menu do usuário
      const menu = Utils.qs('#user-menu');
      menu.querySelector('.user-trigger').addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('open'); });
      document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.classList.remove('open'); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.classList.remove('open'); });
      Utils.qsa('[data-logout]').forEach((b) => b.addEventListener('click', async () => {
        const ok = await UI.confirm({ title: 'Sair da sua conta?', message: 'Seu carrinho continuará salvo para a próxima visita.', confirmText: 'Sair', icon: 'logout' });
        if (ok) AuthService.logout();
      }));

      // Busca do header: na loja filtra ao vivo, nas demais páginas leva para a loja
      const form = Utils.qs('#header-search');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = form.busca.value.trim();
        if (active === 'loja') document.dispatchEvent(new CustomEvent('shop:search', { detail: q }));
        else location.href = 'loja.html' + (q ? '?busca=' + encodeURIComponent(q) : '') + '#catalogo';
      });
      if (active === 'loja') {
        form.busca.addEventListener('input', Utils.debounce(() => document.dispatchEvent(new CustomEvent('shop:search', { detail: form.busca.value.trim() })), 250));
      }

      updateCartBadge(false);
      Carrinho.onChange(() => updateCartBadge(true));
      return sessao;
    },

    /** Adiciona ao carrinho com feedback visual */
    addToCart(produto, quantidade) {
      Carrinho.adicionar(produto.id_produto, quantidade);
      const un = Visuals.parseNome(produto.nome);
      UI.toast(un.titulo + ' adicionado ao carrinho', { action: { label: 'Ver carrinho', onClick: () => { location.href = 'carrinho.html'; } } });
    },

    /** Modal com detalhes do produto */
    async openProduct(id) {
      const produto = await ProdutoService.buscar(id);
      if (!produto) { UI.toast('Produto não encontrado.', { type: 'error' }); return; }
      // Produtos do catálogo inicial não têm feirante (cpf_feirante = null)
      const [feirante, outros] = await Promise.all([
        produto.cpf_feirante ? FeiranteService.buscar(produto.cpf_feirante) : Promise.resolve(null),
        ProdutoService.listar(produto.cpf_feirante ? { cpf_feirante: produto.cpf_feirante } : {})
      ]);
      const n = Visuals.parseNome(produto.nome);
      const step = Visuals.step(produto.nome);
      const mais = outros.filter((p) => p.id_produto !== produto.id_produto).slice(0, 4);
      const seller = feirante
        ? '<div class="pd-seller"><span class="avatar">' + esc(Utils.initials(feirante.nome)) + '</span>' +
            '<div style="flex:1;min-width:0"><span>Vendido por</span><strong>' + esc(feirante.nome) + '</strong>' +
            '<span class="pd-phone">' + I('phone') + esc(feirante.telefone || '—') + '</span></div>' +
            '<a class="btn btn-secondary btn-sm" href="loja.html?feirante=' + encodeURIComponent(feirante.cpf) + '#catalogo">Ver banca</a>' +
          '</div>'
        : '<div class="pd-seller"><span class="avatar">' + I('store') + '</span>' +
            '<div style="flex:1;min-width:0"><span>Vendido por</span><strong>' + esc(APP_CONFIG.APP_NAME) + '</strong></div>' +
          '</div>';
      const maisTitulo = feirante ? 'Mais produtos de ' + esc(Utils.firstName(feirante.nome)) : 'Você também pode gostar';

      const m = UI.openModal({
        title: 'Detalhes do produto', size: 'lg', autofocus: false,
        content:
          '<div class="pd">' +
            Visuals.html(produto.nome) +
            '<div class="pd-info">' +
              '<span class="eyebrow">Produto #' + produto.id_produto + '</span>' +
              '<h2 class="mt-8">' + esc(n.titulo) + '</h2>' +
              '<div class="pd-unit">Vendido por ' + esc(n.unidade) + (Visuals.isPeso(produto.nome) ? ' · aceita frações (0,5 kg)' : '') + '</div>' +
              '<div class="pd-price">' + Utils.money(produto.preco) + ' <small>/ ' + esc(n.unidade) + '</small></div>' +
              seller +
              '<div class="pd-buy">' + UI.qtyControl(1, step) +
                '<button class="btn btn-primary btn-lg" data-add>' + I('cart') + ' Adicionar ao carrinho</button></div>' +
              '<div class="pd-total">Total: <strong data-total>' + Utils.money(produto.preco) + '</strong></div>' +
            '</div>' +
          '</div>' +
          (mais.length ? '<div class="pd-more"><h4>' + maisTitulo + '</h4><div class="mini-grid">' +
            mais.map((p) => '<button class="mini-card" data-open="' + p.id_produto + '">' + Visuals.html(p.nome) +
              '<b>' + esc(Visuals.parseNome(p.nome).titulo) + '</b><span>' + Utils.money(p.preco) + '</span></button>').join('') +
          '</div></div>' : '')
      });

      const total = m.el.querySelector('[data-total]');
      const qty = UI.bindQty(m.el.querySelector('.qty'), (v) => { total.textContent = Utils.money(v * produto.preco); });
      m.el.querySelector('[data-add]').addEventListener('click', () => { Shop.addToCart(produto, qty.get()); m.close(); });
      m.el.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
        m.close();
        setTimeout(() => Shop.openProduct(b.dataset.open), 260);
      }));
    }
  };

  window.Shop = Shop;
})();
