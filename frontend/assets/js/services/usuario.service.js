/* =========================================================
   ClienteService e FeiranteService
   Tabelas: Cliente / Feirante (cpf PK, nome, email UNIQUE, telefone)
   Endpoints sugeridos para o back-end:
     GET  /clientes/{cpf}      PUT /clientes/{cpf}      POST /clientes
     GET  /feirantes           GET /feirantes/{cpf}     PUT /feirantes/{cpf}   POST /feirantes
   ========================================================= */
(function () {
  const { ApiError } = Api;

  /** Validações comuns (NOT NULL, tamanhos do VARCHAR, UNIQUE) */
  function validar(tabela, dados, cpfAtual) {
    const nome = String(dados.nome || '').trim();
    const email = String(dados.email || '').trim().toLowerCase();
    const telefone = String(dados.telefone || '').trim();
    if (!nome) throw new ApiError('Informe o nome.', 'NOME');
    if (nome.length > 100) throw new ApiError('O nome deve ter no máximo 100 caracteres.', 'NOME');
    if (!Utils.isEmail(email)) throw new ApiError('Informe um e-mail válido.', 'EMAIL');
    if (email.length > 100) throw new ApiError('O e-mail deve ter no máximo 100 caracteres.', 'EMAIL');
    if (telefone.length > 20) throw new ApiError('Telefone inválido.', 'TELEFONE');
    const dup = DB.table(tabela).find((r) => r.email.toLowerCase() === email && r.cpf !== cpfAtual);
    if (dup) throw new ApiError('Este e-mail já está cadastrado.', 'EMAIL');
    return { nome, email, telefone: telefone || null };
  }

  function criar(tabela, dados) {
    const cpf = Utils.maskCPF(dados.cpf);
    if (!Utils.isValidCPF(cpf)) throw new ApiError('Hmm, esse CPF não parece certo. Confere os números?', 'CPF');
    if (DB.table(tabela).some((r) => r.cpf === cpf)) throw new ApiError('Já existe uma conta com esse CPF. Que tal entrar?', 'CPF');
    const v = validar(tabela, dados, null);
    const registro = { cpf, nome: v.nome, email: v.email, telefone: v.telefone };
    DB.table(tabela).push(registro);
    DB.save();
    return registro;
  }

  function atualizar(tabela, cpf, dados) {
    const r = DB.table(tabela).find((x) => x.cpf === cpf);
    if (!r) throw new ApiError('Cadastro não encontrado.', 'NAO_ENCONTRADO');
    const v = validar(tabela, dados, cpf);
    Object.assign(r, v); // CPF é chave primária: não é alterado
    DB.save();
    return r;
  }

  function make(tabela) {
    return {
      listar: () => Api.mock(() => DB.table(tabela).slice().sort((a, b) => a.nome.localeCompare(b.nome))),
      buscar: (cpf) => Api.mock(() => DB.table(tabela).find((r) => r.cpf === cpf) || null),
      buscarPorEmail: (email) => Api.mock(() => DB.table(tabela).find((r) => r.email.toLowerCase() === String(email).trim().toLowerCase()) || null),
      criar: (dados) => Api.mock(() => criar(tabela, dados)),
      atualizar: (cpf, dados) => Api.mock(() => atualizar(tabela, cpf, dados))
    };
  }

  window.ClienteService = make('cliente');
  window.FeiranteService = make('feirante');
})();
