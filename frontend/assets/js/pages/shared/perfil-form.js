/* =========================================================
   Formulário de perfil compartilhado (Cliente e Feirante).
   Os dois têm os mesmos campos: cpf, nome, email, telefone.
   ========================================================= */
window.PerfilForm = {
  /**
   * @param {object}   opts.service   ClienteService | FeiranteService
   * @param {object}   opts.sessao    sessão atual
   * @param {Function} opts.onSaved   callback(usuario)
   */
  async init(opts) {
    const { qs } = Utils;
    const form = qs('#profile-form');
    let usuario = await opts.service.buscar(opts.sessao.cpf);

    function fill() {
      form.nome.value = usuario.nome;
      form.cpf.value = usuario.cpf;
      form.email.value = usuario.email;
      form.telefone.value = usuario.telefone || '';
      Utils.clearErrors(form);
    }
    fill();
    Utils.bindMasks(form);

    qs('#discard').addEventListener('click', () => { fill(); UI.toast('Alterações descartadas.', { type: 'info' }); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      Utils.clearErrors(form);
      const d = Utils.formData(form);
      const erros = {};
      if (!d.nome) erros.nome = 'Como podemos te chamar?';
      if (!Utils.isEmail(d.email)) erros.email = 'Esse e-mail não parece certo. Dá uma conferida?';
      if (d.telefone && Utils.onlyDigits(d.telefone).length < 10) erros.telefone = 'Parece que falta algum número no telefone.';
      Object.keys(erros).forEach((k) => Utils.setFieldError(form.elements[k], erros[k]));
      if (Object.keys(erros).length) return;

      const btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        usuario = await opts.service.atualizar(usuario.cpf, { nome: d.nome, email: d.email, telefone: d.telefone });
        AuthService.atualizarSessao(usuario);
        fill();
        UI.toast('Pronto! Seus dados foram atualizados.');
        if (opts.onSaved) opts.onSaved(usuario);
      } catch (err) {
        const campo = { NOME: 'nome', EMAIL: 'email', TELEFONE: 'telefone' }[err.code];
        if (campo) Utils.setFieldError(form.elements[campo], err.message);
        else UI.toast(err.message, { type: 'error' });
      } finally {
        btn.disabled = false;
      }
    });

    return usuario;
  }
};
