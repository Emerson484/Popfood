/* =========================================================
   AuthService — cadastro e consulta de login via API (login demonstrativo).
   O banco de dados do projeto não possui coluna de senha;
   por isso a senha é apenas validada quanto ao tamanho (mín. 4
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
    async login(tipo, email, senha) {
      if (!Object.hasOwn(TIPOS, tipo)) throw new ApiError('Tipo de usuário inválido.', 'TIPO');
      if (!Utils.isEmail(email)) throw new ApiError('Informe um e-mail válido.', 'EMAIL');
      if (!senha || senha.length < 4) throw new ApiError('A senha deve ter pelo menos 4 caracteres.', 'SENHA');
      const usuario = await Api.http('POST', '/auth/login', { tipo, email: email.trim(), senha });
      return salvarSessao(tipo, usuario);
    },

    /** Cadastra Cliente ou Feirante e já inicia a sessão */
    async cadastrar(tipo, dados) {
      if (!Object.hasOwn(TIPOS, tipo)) throw new ApiError('Tipo de usuário inválido.', 'TIPO');
      if (!dados.senha || dados.senha.length < 4) throw new ApiError('A senha deve ter pelo menos 4 caracteres.', 'SENHA');
      if (dados.senha !== dados.confirmar) throw new ApiError('As senhas não conferem.', 'CONFIRMAR');
      const service = tipo === 'feirante' ? FeiranteService : ClienteService;
      const usuario = await service.criar({ cpf: dados.cpf, nome: dados.nome, email: dados.email, telefone: dados.telefone });
      return salvarSessao(tipo, usuario);
    },

    /** Recuperação indisponível até o banco possuir autenticação real. */
    async recuperarSenha(tipo, email) {
      if (!Utils.isEmail(email)) throw new ApiError('Esse e-mail não parece certo. Dá uma conferida?', 'EMAIL');
      throw new ApiError('Recuperação indisponível: o banco não armazena senhas.', 'SENHA');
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
      // Verificação local apenas para navegação, não autorização de servidor.
      if (!s || !s.cpf || !Object.hasOwn(TIPOS, s.tipo) || s.tipo !== tipo) {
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
