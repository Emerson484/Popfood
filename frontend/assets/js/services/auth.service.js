/* =========================================================
   AuthService — login/cadastro SIMULADOS.
   O banco de dados do projeto não possui coluna de senha;
   por isso a senha é apenas validada visualmente (mín. 4
   caracteres) e NÃO é armazenada. O usuário é identificado
   pelo e-mail (UNIQUE) na tabela Cliente ou Feirante.
   ========================================================= */
(function () {
  const KEY = APP_CONFIG.STORAGE.SESSION;
  const { ApiError } = Api;
  const TIPOS = { comprador: 'cliente', feirante: 'feirante' };
  const HOME = { comprador: 'pages/comprador/loja.html', feirante: 'pages/feirante/dashboard.html' };

  function salvarSessao(tipo, usuario) {
    const s = { tipo, cpf: usuario.cpf, nome: usuario.nome, email: usuario.email, inicio: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }

  const AuthService = {
    HOME,

    /** tipo: 'comprador' | 'feirante' */
    login(tipo, email, senha) {
      return Api.mock(() => {
        if (!Utils.isEmail(email)) throw new ApiError('Informe um e-mail válido.', 'EMAIL');
        if (!senha || senha.length < 4) throw new ApiError('A senha deve ter pelo menos 4 caracteres.', 'SENHA');
        const usuario = DB.table(TIPOS[tipo]).find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!usuario) {
          throw new ApiError(tipo === 'feirante'
            ? 'Não achamos nenhuma banca com esse e-mail. Confere se digitou certinho?'
            : 'Não achamos nenhuma conta com esse e-mail. Confere se digitou certinho ou crie uma conta.', 'EMAIL');
        }
        return salvarSessao(tipo, usuario);
      });
    },

    /** Cadastra Cliente ou Feirante e já inicia a sessão */
    async cadastrar(tipo, dados) {
      if (!dados.senha || dados.senha.length < 4) throw new ApiError('A senha deve ter pelo menos 4 caracteres.', 'SENHA');
      if (dados.senha !== dados.confirmar) throw new ApiError('As senhas não conferem.', 'CONFIRMAR');
      const service = tipo === 'feirante' ? FeiranteService : ClienteService;
      const usuario = await service.criar({ cpf: dados.cpf, nome: dados.nome, email: dados.email, telefone: dados.telefone });
      return salvarSessao(tipo, usuario);
    },

    /**
     * "Esqueci minha senha" — SIMULADO.
     * O banco não tem coluna de senha e o front não envia e-mails,
     * então aqui só validamos o e-mail. Na integração, o back-end Java
     * deve gerar um token e enviar o link de redefinição por e-mail.
     * Endpoint sugerido: POST /auth/recuperar-senha { tipo, email }
     *
     * A resposta é sempre a mesma, exista a conta ou não, para não
     * revelar quais e-mails estão cadastrados (boa prática de segurança).
     */
    recuperarSenha(tipo, email) {
      return Api.mock(() => {
        if (!Utils.isEmail(email)) throw new ApiError('Esse e-mail não parece certo. Dá uma conferida?', 'EMAIL');
        return { enviado: true, email: email.trim().toLowerCase() };
      });
    },

    sessao() {
      try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
    },

    /** Atualiza nome/e-mail guardados na sessão (após editar o perfil) */
    atualizarSessao(usuario) {
      const s = AuthService.sessao();
      if (!s) return;
      s.nome = usuario.nome; s.email = usuario.email;
      localStorage.setItem(KEY, JSON.stringify(s));
    },

    logout() {
      localStorage.removeItem(KEY);
      Utils.go('index.html');
    },

    /**
     * Protege as páginas: retorna a sessão ou, se não houver sessão
     * do tipo esperado, redireciona para o login e retorna null.
     */
    exigir(tipo) {
      const s = AuthService.sessao();
      const tabela = s && TIPOS[s.tipo];
      const existe = tabela && DB.table(tabela).some((u) => u.cpf === s.cpf);
      if (!s || !existe || s.tipo !== tipo) {
        localStorage.removeItem(KEY);
        document.documentElement.style.visibility = 'hidden';
        location.replace(Utils.root() + 'index.html#' + tipo);
        return null;
      }
      return s;
    }
  };

  window.AuthService = AuthService;
})();
