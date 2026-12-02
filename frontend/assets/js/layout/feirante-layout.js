/* =========================================================
   Layout do painel do feirante: sidebar + topbar.
   Uso:  const sessao = Admin.init('dashboard', { title, subtitle });
   ========================================================= */
(function () {
  const I = (n) => Icons.get(n);
  const esc = Utils.escape;
  const NAV = [
    { key: 'dashboard', href: 'dashboard.html', label: 'Dashboard', icon: 'dashboard' },
    { key: 'produtos', href: 'produtos.html', label: 'Produtos', icon: 'package' },
    { key: 'pedidos', href: 'pedidos.html', label: 'Pedidos', icon: 'clipboard', badge: true },
    { key: 'perfil', href: 'perfil.html', label: 'Minha banca', icon: 'store' }
  ];

  function sidebar(sessao, active) {
    return '<aside class="sidebar" id="sidebar">' +
      '<a class="sb-brand" href="dashboard.html"><img src="' + Utils.root() + 'assets/img/logo.svg" alt=""><span><b class="wordmark">PopFood</b><small>Painel do feirante</small></span></a>' +
      '<div class="sb-label">Menu</div>' +
      '<nav class="sb-nav">' + NAV.map((n) =>
        '<a class="sb-link ' + (n.key === active ? 'active' : '') + '" href="' + n.href + '">' + I(n.icon) + n.label +
        (n.badge ? '<span class="sb-badge" data-pending title="Pedidos pendentes"></span>' : '') + '</a>').join('') +
      '</nav>' +
      '<div class="sb-spacer"></div>' +
      '<div class="sb-tip"><strong>Dica do dia</strong>Quem responde rápido ganha cliente fiel. Que tal dar uma olhada nos pedidos que estão esperando?' +
        '<a href="pedidos.html?status=Pendente">Ver pendentes ' + I('arrow-right') + '</a></div>' +
      '<div class="sb-user"><span class="avatar">' + esc(Utils.initials(sessao.nome)) + '</span>' +
        '<div><strong data-user-name>' + esc(sessao.nome) + '</strong><span>Feirante</span></div>' +
        '<button data-logout title="Sair" aria-label="Sair">' + I('logout') + '</button></div>' +
    '</aside><div class="sb-overlay" id="sb-overlay"></div>';
  }

  function topbar(opts) {
    const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return '<header class="topbar" id="topbar">' +
      '<button class="btn btn-secondary btn-icon menu-btn" id="menu-btn" aria-label="Abrir menu">' + I('menu') + '</button>' +
      '<div><h1>' + esc(opts.title) + '</h1>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div>' +
      '<div class="topbar-right">' +
        '<span class="date-chip">' + I('calendar') + esc(hoje) + '</span>' +
        (opts.action || '') +
      '</div></header>';
  }

  const Admin = {
    init(active, opts) {
      const sessao = AuthService.exigir('feirante');
      if (!sessao) return null;
      opts = opts || {};

      document.body.classList.add('admin');
      const shell = Utils.qs('.admin-shell');
      shell.insertAdjacentHTML('afterbegin', sidebar(sessao, active));
      Utils.qs('.admin-main').insertAdjacentHTML('afterbegin', topbar(opts));
      Icons.hydrate();

      // Menu mobile
      const toggle = (open) => document.body.classList.toggle('sb-open', open);
      Utils.qs('#menu-btn').addEventListener('click', () => toggle(true));
      Utils.qs('#sb-overlay').addEventListener('click', () => toggle(false));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });

      // Sombra da topbar ao rolar
      const tb = Utils.qs('#topbar');
      window.addEventListener('scroll', () => tb.classList.toggle('scrolled', window.scrollY > 4), { passive: true });

      Utils.qsa('[data-logout]').forEach((b) => b.addEventListener('click', async () => {
        const ok = await UI.confirm({ title: 'Sair do painel?', message: 'Você voltará para a tela de acesso.', confirmText: 'Sair', icon: 'logout' });
        if (ok) AuthService.logout();
      }));

      Admin.sessao = sessao;
      Admin.refreshBadge();
      return sessao;
    },

    /** Atualiza o contador de pedidos pendentes na sidebar */
    async refreshBadge() {
      const pedidos = await PedidoService.listarPorFeirante(Admin.sessao.cpf);
      const n = pedidos.filter((p) => p.status === APP_CONFIG.STATUS.PENDENTE).length;
      Utils.qsa('[data-pending]').forEach((b) => { b.textContent = n ? n : ''; });
    }
  };

  window.Admin = Admin;
})();
