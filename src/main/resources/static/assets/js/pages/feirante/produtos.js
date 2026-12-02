/* =========================================================
   Feirante — Produtos: listagem, cadastro, edição e exclusão.
   Tabela Produto (id_produto, nome, preco, cpf_feirante).
   A unidade é escolhida em um select e gravada no próprio
   NOME, entre parênteses — sem criar colunas novas no banco.
   ========================================================= */
(function () {
  const sessao = Admin.init('produtos', { title: 'Meus produtos', subtitle: 'Cadastre, edite e gerencie os produtos da sua banca' });
  if (!sessao) return;
  Icons.hydrate();

  const { qs, qsa, escape: esc } = Utils;
  const I = (n) => Icons.get(n);
  const UNIDADES = ['un', 'kg', '500g', 'maço', 'dúzia', 'bandeja', 'pote', 'litro', 'espiga', 'pacote', 'caixa'];
  const state = { busca: '', ordem: 'recentes' };
  let lista = [];
  let destacar = null;

  async function load() {
    const atual = (load.req = (load.req || 0) + 1);
    const todos = await ProdutoService.listar({ cpf_feirante: sessao.cpf, busca: state.busca, ordem: state.ordem });
    if (atual !== load.req) return;
    lista = todos;
    render();
  }

  function render() {
    const body = qs('#product-body');
    qs('#list-footer').textContent = lista.length + (lista.length === 1 ? ' produto' : ' produtos') + (state.busca ? ' encontrados para “' + state.busca + '”' : ' cadastrados');

    if (!lista.length) {
      body.innerHTML = '<tr><td colspan="6">' + UI.empty({
        icon: state.busca ? 'search' : 'package',
        title: state.busca ? 'Nenhum produto encontrado' : 'Você ainda não tem produtos',
        text: state.busca ? 'Tente outro termo de busca.' : 'Cadastre seu primeiro produto para começar a vender na feira.',
        action: state.busca ? '' : '<button class="btn btn-primary" data-new>' + I('plus') + ' Cadastrar produto</button>'
      }) + '</td></tr>';
      const b = body.querySelector('[data-new]');
      if (b) b.addEventListener('click', () => openForm());
      return;
    }

    body.innerHTML = lista.map((p) => {
      const n = Visuals.parseNome(p.nome);
      return '<tr data-id="' + p.id_produto + '" class="' + (destacar === p.id_produto ? 'row-new' : '') + '">' +
        '<td class="td-main"><div class="cell-product">' + UI.productThumb(p.nome) + '<div><b>' + esc(n.titulo) + '</b><span>Vendido por ' + esc(n.unidade) + '</span></div></div></td>' +
        '<td data-label="ID"><span class="id-chip">#' + p.id_produto + '</span></td>' +
        '<td data-label="Preço" class="text-right strong mono">' + Utils.money(p.preco) + '</td>' +
        '<td data-label="Vendidos" class="text-right mono">' + (p.vendidos ? Utils.number(p.vendidos) + ' ' + esc(n.unidade) : '<span class="muted">—</span>') + '</td>' +
        '<td data-label="Faturamento" class="text-right mono">' + (p.receita ? Utils.money(p.receita) : '<span class="muted">—</span>') + '</td>' +
        '<td><div class="cell-actions">' +
          '<button class="btn btn-secondary btn-sm" data-edit>' + I('edit') + ' Editar</button>' +
          '<button class="btn btn-danger-soft btn-icon btn-sm" data-del aria-label="Excluir" title="Excluir">' + I('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');
    destacar = null;

    qsa('tr[data-id]', body).forEach((tr) => {
      const p = lista.find((x) => x.id_produto === Number(tr.dataset.id));
      tr.querySelector('[data-edit]').addEventListener('click', () => openForm(p));
      tr.querySelector('[data-del]').addEventListener('click', () => excluir(p));
    });
  }

  /* ---------------- Formulário (novo / editar) ---------------- */
  function openForm(produto) {
    const editando = !!produto;
    const n = editando ? Visuals.parseNome(produto.nome) : { titulo: '', unidade: 'kg' };
    const unidades = UNIDADES.includes(n.unidade) ? UNIDADES : UNIDADES.concat([n.unidade]);

    const m = UI.openModal({
      title: editando ? 'Editar produto #' + produto.id_produto : 'Novo produto',
      size: 'lg',
      content:
        '<form id="product-form" class="product-form" novalidate>' +
          '<div>' +
            '<div class="field"><label class="label" for="pf-nome">Nome do produto <span class="req">*</span></label>' +
              '<input class="input" id="pf-nome" name="titulo" maxlength="85" placeholder="Ex.: Tomate Italiano" value="' + esc(n.titulo) + '"><div class="field-error"></div></div>' +
            '<div class="field-row">' +
              '<div class="field"><label class="label" for="pf-unidade">Unidade de venda</label>' +
                '<select class="select" id="pf-unidade" name="unidade">' + unidades.map((u) => '<option ' + (u === n.unidade ? 'selected' : '') + '>' + esc(u) + '</option>').join('') + '</select></div>' +
              '<div class="field"><label class="label" for="pf-preco">Preço <span class="req">*</span></label>' +
                '<div class="input-prefix"><span>R$</span><input class="input" id="pf-preco" name="preco" inputmode="decimal" placeholder="0,00" value="' + (editando ? String(produto.preco.toFixed(2)).replace('.', ',') : '') + '"></div><div class="field-error"></div></div>' +
            '</div>' +
            '<div class="field"><label class="label">Feirante responsável</label><input class="input" value="' + esc(sessao.nome) + '" readonly></div>' +
            '<div class="db-note">' + I('info') + '<span>Seus clientes vão ver este produto como <b data-preview-nome></b>. O preço precisa ser maior que zero.</span></div>' +
          '</div>' +
          '<div><div class="preview-label">Pré-visualização</div><div class="preview-card" id="preview"></div></div>' +
        '</form>',
      footer:
        '<button class="btn btn-secondary" data-close>Cancelar</button>' +
        '<button class="btn btn-primary" data-save>' + I('save') + (editando ? ' Salvar alterações' : ' Cadastrar produto') + '</button>'
    });

    const form = m.el.querySelector('#product-form');
    const nomeCompleto = () => {
      const t = form.titulo.value.trim();
      return t ? t + ' (' + form.unidade.value + ')' : '';
    };
    // Aceita "8,90", "1.234,50" e "8.90"
    const precoNum = () => {
      const v = String(form.preco.value).trim();
      return Number(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v);
    };

    function preview() {
      const nome = nomeCompleto() || 'Novo produto';
      const pn = Visuals.parseNome(nome);
      const preco = precoNum();
      m.el.querySelector('#preview').innerHTML = Visuals.html(nome) +
        '<div class="pv-body"><div class="pv-seller">' + esc(sessao.nome) + '</div><div class="pv-name">' + esc(pn.titulo) + '</div>' +
        '<div class="pv-price">' + (preco > 0 ? Utils.money(preco) : 'R$ --') + ' <small>/' + esc(form.unidade.value) + '</small></div></div>';
      m.el.querySelector('[data-preview-nome]').textContent = '“' + (nomeCompleto() || '…') + '”';
    }
    preview();
    form.addEventListener('input', preview);
    form.addEventListener('change', preview);
    form.preco.addEventListener('input', () => { form.preco.value = form.preco.value.replace(/[^\d,.]/g, ''); });

    async function salvar() {
      const btn = m.el.querySelector('[data-save]');
      if (btn.disabled) return; // evita duplo clique
      btn.disabled = true;
      try { await validarESalvar(btn); } finally { if (document.body.contains(btn)) btn.disabled = false; }
    }

    async function validarESalvar(btn) {
      Utils.clearErrors(form);
      const erros = {};
      if (!form.titulo.value.trim()) erros.titulo = 'Informe o nome do produto.';
      if (!(precoNum() > 0)) erros.preco = 'O preço deve ser maior que zero.';
      const meus = await ProdutoService.listar({ cpf_feirante: sessao.cpf });
      const duplicado = meus.some((p) => p.nome.toLowerCase() === nomeCompleto().toLowerCase() && (!editando || p.id_produto !== produto.id_produto));
      if (!erros.titulo && duplicado) erros.titulo = 'Você já tem um produto com este nome e unidade.';
      Object.keys(erros).forEach((k) => Utils.setFieldError(form.elements[k], erros[k]));
      if (Object.keys(erros).length) return;

      try {
        const dados = { nome: nomeCompleto(), preco: precoNum(), cpf_feirante: sessao.cpf };
        const salvo = editando ? await ProdutoService.atualizar(produto.id_produto, dados) : await ProdutoService.criar(dados);
        destacar = salvo.id_produto;
        m.close();
        UI.toast(editando ? 'Produto atualizado!' : 'Produto cadastrado! Já está visível na loja.');
        await load();
      } catch (err) {
        if (err.code === 'PRECO') Utils.setFieldError(form.preco, err.message);
        else if (err.code === 'NOME') Utils.setFieldError(form.titulo, err.message);
        else UI.toast(err.message, { type: 'error' });
      }
    }
    m.el.querySelector('[data-save]').addEventListener('click', salvar);
    form.addEventListener('submit', (e) => { e.preventDefault(); salvar(); });
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); salvar(); } });
  }

  /* ---------------- Exclusão ---------------- */
  async function excluir(p) {
    const titulo = Visuals.parseNome(p.nome).titulo;
    // Regra ON DELETE RESTRICT: avisa antes, sem precisar tentar
    if (await ProdutoService.possuiVendas(p.id_produto)) {
      await UI.alert({
        title: 'Não é possível excluir',
        icon: 'shield', danger: true,
        html: '<strong>' + esc(titulo) + '</strong> já aparece em pedidos (histórico de vendas). Pela regra <b>ON DELETE RESTRICT</b> do banco, produtos com vendas não podem ser excluídos. Você ainda pode editar o nome e o preço.'
      });
      return;
    }
    const ok = await UI.confirm({
      title: 'Excluir “' + titulo + '”?',
      message: 'O produto será removido da sua banca e deixará de aparecer na loja. Esta ação não pode ser desfeita.',
      confirmText: 'Excluir produto', danger: true, icon: 'trash'
    });
    if (!ok) return;
    try {
      await ProdutoService.excluir(p.id_produto);
      const tr = qs('tr[data-id="' + p.id_produto + '"]');
      if (tr) { tr.style.transition = 'opacity .25s'; tr.style.opacity = '0'; }
      UI.toast('Produto excluído.', { type: 'info' });
      setTimeout(load, 250);
    } catch (err) {
      UI.toast(err.message, { type: 'error', duration: 5000 });
    }
  }

  /* ---------------- Eventos ---------------- */
  qs('#search').addEventListener('input', Utils.debounce((e) => { state.busca = e.target.value.trim(); load(); }, 250));
  qs('#sort').addEventListener('change', (e) => { state.ordem = e.target.value; load(); });
  qs('#btn-new').addEventListener('click', () => openForm());

  qs('#product-body').innerHTML = [1, 2, 3, 4].map(() => '<tr><td colspan="6"><div class="skeleton" style="height:44px"></div></td></tr>').join('');
  load().then(() => {
    if (Utils.params().get('novo')) { history.replaceState(null, '', location.pathname); openForm(); }
  });
})();
