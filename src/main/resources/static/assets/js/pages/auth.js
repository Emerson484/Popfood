/* =========================================================
   Tela de acesso: escolha de perfil, login e cadastro.
   Rotas por hash:
     #inicio | #comprador | #feirante | #cadastro-comprador | #cadastro-feirante
     #recuperar-comprador | #recuperar-feirante  (esqueci minha senha)
   ========================================================= */
(function () {
  const { qs, qsa } = Utils;
  const ROLE = {
    comprador: { label: 'Comprador', icon: 'cart', title: 'Que bom que você voltou!', sub: 'Entre para ver o que tem de fresquinho hoje.' },
    feirante: { label: 'Feirante', icon: 'store', title: 'Bom te ver, feirante!', sub: 'Entre para cuidar da sua banca.' }
  };
  let loginTipo = 'comprador';
  let cadastroTipo = 'comprador';

  Icons.hydrate();
  Utils.bindMasks(document);

  /* ---------------- Navegação entre as views ---------------- */
  function show(view) {
    qsa('.auth-view').forEach((v) => v.classList.toggle('active', v.dataset.view === view));
    window.scrollTo({ top: 0 });
  }

  function route() {
    const h = location.hash.replace('#', '');
    if (h === 'comprador' || h === 'feirante') { setupLogin(h); show('login'); }
    else if (h.startsWith('cadastro')) { setCadastroTipo(h.split('-')[1] || cadastroTipo); show('cadastro'); }
    else if (h.startsWith('recuperar')) { setupRecuperar(h.split('-')[1] || loginTipo); show('recuperar'); }
    else { renderResume(); show('inicio'); }
  }
  window.addEventListener('hashchange', route);
  qsa('[data-goto]').forEach((b) => b.addEventListener('click', () => {
    location.hash = b.dataset.goto === 'cadastro' ? 'cadastro-comprador' : b.dataset.goto;
  }));
  qs('#login-to-signup').addEventListener('click', () => { location.hash = 'cadastro-' + loginTipo; });
  qs('#forgot-link').addEventListener('click', () => { location.hash = 'recuperar-' + loginTipo; });
  qs('#signup-to-login').addEventListener('click', () => { location.hash = cadastroTipo; });

  /* ---------------- Sessão existente ---------------- */
  function renderResume() {
    const old = qs('#session-resume');
    if (old) old.remove();
    const s = AuthService.sessao();
    if (!s) return;
    const div = document.createElement('div');
    div.id = 'session-resume';
    div.className = 'card card-pad fade-up';
    div.style.cssText = 'display:flex;align-items:center;gap:14px;margin-bottom:18px;padding:16px';
    div.innerHTML =
      '<div class="avatar">' + Utils.escape(Utils.initials(s.nome)) + '</div>' +
      '<div style="flex:1;min-width:0"><div class="small muted">Você já está conectado como ' + ROLE[s.tipo].label.toLowerCase() + '</div>' +
      '<strong>' + Utils.escape(s.nome) + '</strong></div>' +
      '<a class="btn btn-primary btn-sm" href="' + AuthService.HOME[s.tipo] + '">Continuar ' + Icons.get('arrow-right') + '</a>';
    qs('[data-view="inicio"] .role-cards').before(div);
  }

  /* ---------------- Login ---------------- */
  function setupLogin(tipo) {
    loginTipo = tipo;
    const r = ROLE[tipo];
    qs('#login-pill').innerHTML = Icons.get(r.icon) + ' ' + r.label;
    qs('#login-title').textContent = r.title;
    qs('#login-sub').textContent = r.sub;
    qs('#login-alert').classList.remove('show');
  }

  qs('[data-toggle-pass]').addEventListener('click', (e) => {
    const inp = qs('#login-senha');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    e.currentTarget.innerHTML = Icons.get(show ? 'eye-off' : 'eye');
  });

  qs('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type=submit]');
    const alertBox = qs('#login-alert');
    alertBox.classList.remove('show');
    btn.disabled = true;
    btn.innerHTML = 'Entrando...';
    try {
      const s = await AuthService.login(loginTipo, qs('#login-email').value, qs('#login-senha').value);
      UI.toast('Bem-vindo(a), ' + Utils.firstName(s.nome) + '!');
      setTimeout(() => Utils.go(AuthService.HOME[loginTipo]), 400);
    } catch (err) {
      qs('span', alertBox).textContent = err.message;
      alertBox.classList.add('show');
      btn.disabled = false;
      btn.innerHTML = Icons.get('login') + ' Entrar';
    }
  });

  /* ---------------- Esqueci minha senha ---------------- */
  let recuperarTipo = 'comprador';

  function recoverStep(done) {
    qs('#recover-step-form').classList.toggle('hidden', done);
    qs('#recover-step-done').classList.toggle('hidden', !done);
  }

  function setupRecuperar(tipo) {
    recuperarTipo = ROLE[tipo] ? tipo : 'comprador';
    loginTipo = recuperarTipo;
    qs('#recover-back').setAttribute('href', '#' + recuperarTipo);
    qs('#recover-done-back').setAttribute('href', '#' + recuperarTipo);
    qs('#recover-alert').classList.remove('show');
    // Aproveita o e-mail que a pessoa já tinha digitado no login
    const emailLogin = qs('#login-email').value.trim();
    if (emailLogin) qs('#recover-email').value = emailLogin;
    recoverStep(false);
  }

  qs('#recover-again').addEventListener('click', () => { recoverStep(false); qs('#recover-email').focus(); });

  qs('#recover-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = qs('#recover-submit');
    const alertBox = qs('#recover-alert');
    alertBox.classList.remove('show');
    btn.disabled = true;
    btn.textContent = 'Enviando...';
    try {
      const r = await AuthService.recuperarSenha(recuperarTipo, qs('#recover-email').value);
      qs('#recover-sent-to').textContent = r.email;
      recoverStep(true);
    } catch (err) {
      qs('span', alertBox).textContent = err.message;
      alertBox.classList.add('show');
    } finally {
      btn.disabled = false;
      btn.innerHTML = Icons.get('mail') + ' Enviar link';
    }
  });

  /* ---------------- Cadastro ---------------- */
  function setCadastroTipo(tipo) {
    if (!ROLE[tipo]) tipo = 'comprador';
    cadastroTipo = tipo;
    qsa('.segmented button').forEach((b) => b.classList.toggle('active', b.dataset.tipo === tipo));
    qs('#signup-submit').innerHTML = Icons.get('user-plus') + ' Criar conta de ' + ROLE[tipo].label.toLowerCase();
    qs('#signup-alert').classList.remove('show');
  }
  qsa('.segmented button').forEach((b) => b.addEventListener('click', () => {
    history.replaceState(null, '', '#cadastro-' + b.dataset.tipo);
    setCadastroTipo(b.dataset.tipo);
  }));

  const FIELD_BY_CODE = { NOME: 'nome', CPF: 'cpf', EMAIL: 'email', TELEFONE: 'telefone', SENHA: 'senha', CONFIRMAR: 'confirmar' };

  qs('#signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const d = Utils.formData(form);
    // Senhas não devem ser normalizadas ou perder espaços pelo trim do formulário.
    d.senha = form.elements.senha.value;
    d.confirmar = form.elements.confirmar.value;
    Utils.clearErrors(form);
    qs('#signup-alert').classList.remove('show');

    // Validação no front (o back-end também deve validar)
    const erros = {};
    if (!d.nome) erros.nome = 'Como podemos te chamar?';
    if (!Utils.isValidCPF(d.cpf)) erros.cpf = 'Hmm, esse CPF não parece certo. Confere os números?';
    if (d.telefone && Utils.onlyDigits(d.telefone).length < 10) erros.telefone = 'Parece que falta algum número no telefone.';
    if (!Utils.isEmail(d.email)) erros.email = 'Esse e-mail não parece certo. Dá uma conferida?';
    if (!d.senha || !d.senha.trim() || d.senha.length < 4) erros.senha = 'Use pelo menos 4 caracteres.';
    else if (new TextEncoder().encode(d.senha).length > 72) erros.senha = 'A senha é muito longa. Escolha uma senha menor.';
    if (d.senha !== d.confirmar) erros.confirmar = 'As senhas ficaram diferentes.';
    Object.keys(erros).forEach((k) => Utils.setFieldError(form.elements[k], erros[k]));
    if (Object.keys(erros).length) { form.querySelector('.has-error input').focus(); return; }

    const btn = qs('#signup-submit');
    btn.disabled = true;
    btn.textContent = 'Criando conta...';
    try {
      const s = await AuthService.cadastrar(cadastroTipo, d);
      UI.toast('Conta criada! Seja muito bem-vindo(a), ' + Utils.firstName(s.nome) + ' 🧡');
      setTimeout(() => Utils.go(AuthService.HOME[cadastroTipo]), 500);
    } catch (err) {
      setCadastroTipo(cadastroTipo); // restaura o texto do botão
      btn.disabled = false;
      const campo = FIELD_BY_CODE[err.code];
      if (campo) Utils.setFieldError(form.elements[campo], err.message);
      else { qs('#signup-alert span').textContent = err.message; qs('#signup-alert').classList.add('show'); }
    }
  });

  route();
})();
