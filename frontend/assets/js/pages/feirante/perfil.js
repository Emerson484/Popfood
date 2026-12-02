/* =========================================================
   Feirante — Perfil e informações da banca (tabela Feirante).
   ========================================================= */
(function () {
  const sessao = Admin.init('perfil', { title: 'Minha banca', subtitle: 'Seus dados de feirante e resumo da loja' });
  if (!sessao) return;
  Icons.hydrate();

  const { qs, escape: esc } = Utils;
  const S = APP_CONFIG.STATUS;

  async function renderCard(usuario) {
    const [pedidos, produtos] = await Promise.all([
      PedidoService.listarPorFeirante(sessao.cpf),
      ProdutoService.listar({ cpf_feirante: sessao.cpf, ordem: 'relevancia' })
    ]);
    const validos = pedidos.filter((p) => p.status !== S.CANCELADO);
    const faturamento = validos.reduce((s, p) => s + p.subtotal_feirante, 0);
    const clientes = new Set(pedidos.map((p) => p.cpf_cliente)).size;

    qs('#profile-card').innerHTML =
      '<div class="avatar avatar-lg">' + esc(Utils.initials(usuario.nome)) + '</div>' +
      '<h2>' + esc(usuario.nome) + '</h2>' +
      '<p class="small muted">' + esc(usuario.email) + '</p>' +
      '<div class="role"><span class="badge badge-brand">Feirante</span></div>' +
      '<div class="profile-stats">' +
        '<div><strong>' + produtos.length + '</strong><span>Produtos</span></div>' +
        '<div><strong>' + pedidos.length + '</strong><span>Pedidos</span></div>' +
        '<div><strong>' + Utils.money(faturamento) + '</strong><span>Faturamento</span></div>' +
        '<div><strong>' + clientes + '</strong><span>Clientes atendidos</span></div>' +
      '</div>' +
      '<div class="info-list mt-24" style="text-align:left">' +
        '<div class="info-item"><span class="icon-box">' + Icons.get('id-card') + '</span><div><small>CPF</small><span>' + esc(usuario.cpf) + '</span></div></div>' +
        '<div class="info-item"><span class="icon-box">' + Icons.get('phone') + '</span><div><small>Telefone</small><span>' + esc(usuario.telefone || '—') + '</span></div></div>' +
      '</div>';

    const box = qs('#mini-products');
    if (!produtos.length) {
      box.innerHTML = UI.empty({ icon: 'package', title: 'Nenhum produto cadastrado', text: 'Cadastre produtos para que apareçam na loja.', action: '<a class="btn btn-primary" href="produtos.html?novo=1">' + Icons.get('plus') + ' Novo produto</a>' });
      return;
    }
    box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px">' +
      produtos.slice(0, 8).map((p) => {
        const n = Visuals.parseNome(p.nome);
        return '<div class="preview-card" style="display:block">' + Visuals.html(p.nome) +
          '<div class="pv-body"><div class="pv-name" style="font-size:14px">' + esc(n.titulo) + '</div>' +
          '<div class="pv-price" style="font-size:15px">' + Utils.money(p.preco) + ' <small>/' + esc(n.unidade) + '</small></div></div></div>';
      }).join('') + '</div>' +
      (produtos.length > 8 ? '<p class="small muted mt-16">e mais ' + (produtos.length - 8) + ' produtos.</p>' : '');
  }

  PerfilForm.init({
    service: FeiranteService,
    sessao: sessao,
    onSaved: (u) => {
      renderCard(u);
      Utils.qsa('[data-user-name]').forEach((el) => { el.textContent = u.nome; });
      Utils.qsa('.sb-user .avatar').forEach((el) => { el.textContent = Utils.initials(u.nome); });
    }
  }).then(renderCard);
})();
