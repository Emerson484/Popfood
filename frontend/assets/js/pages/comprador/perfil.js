/* =========================================================
   Comprador — Perfil (tabela Cliente) + resumo de compras.
   ========================================================= */
(function () {
  const sessao = Shop.init('perfil');
  if (!sessao) return;

  const { qs, escape: esc } = Utils;
  const S = APP_CONFIG.STATUS;
  Icons.hydrate();

  async function renderCard(usuario) {
    const pedidos = await PedidoService.listarPorCliente(sessao.cpf);
    const validos = pedidos.filter((p) => p.status !== S.CANCELADO);
    const gasto = validos.reduce((s, p) => s + p.valor_total, 0);
    const andamento = pedidos.filter((p) => PedidoService.emAndamento(p.status)).length;
    const entregues = pedidos.filter((p) => p.status === S.ENTREGUE).length;

    qs('#profile-card').innerHTML =
      '<div class="avatar avatar-lg">' + esc(Utils.initials(usuario.nome)) + '</div>' +
      '<h2>' + esc(usuario.nome) + '</h2>' +
      '<p class="small muted">' + esc(usuario.email) + '</p>' +
      '<div class="role"><span class="badge badge-brand">Comprador</span></div>' +
      '<div class="profile-stats">' +
        '<div><strong>' + pedidos.length + '</strong><span>Pedidos</span></div>' +
        '<div><strong>' + Utils.money(gasto) + '</strong><span>Total em compras</span></div>' +
        '<div><strong>' + andamento + '</strong><span>Em andamento</span></div>' +
        '<div><strong>' + entregues + '</strong><span>Entregues</span></div>' +
      '</div>' +
      '<a class="btn btn-soft btn-block mt-16" href="pedidos.html">' + Icons.get('bag') + ' Ver meus pedidos</a>';
  }

  PerfilForm.init({
    service: ClienteService,
    sessao: sessao,
    onSaved: (u) => {
      renderCard(u);
      // Atualiza nome no header
      Utils.qsa('.user-trigger .name').forEach((el) => { el.textContent = Utils.firstName(u.nome); });
      Utils.qsa('.user-trigger .avatar').forEach((el) => { el.textContent = Utils.initials(u.nome); });
      const head = qs('.dropdown-head');
      if (head) head.innerHTML = '<strong>' + esc(u.nome) + '</strong><span>' + esc(u.email) + '</span>';
    }
  }).then(renderCard);
})();
