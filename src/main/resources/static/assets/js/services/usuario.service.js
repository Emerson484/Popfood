/* ClienteService e FeiranteService — integração REST com PostgreSQL.
   Usa Api.http como PedidoService, independentemente do mock de produtos. */
(function () {
  async function buscarOuNull(path) {
    try { return await Api.http('GET', path); }
    catch (err) { if (err.code === 404 || err.code === 400) return null; throw err; }
  }

  function make(path) {
    const porCpf = (cpf) => path + '/' + encodeURIComponent(cpf);
    return {
      listar: () => Api.http('GET', path),
      buscar: (cpf) => buscarOuNull(porCpf(cpf)),
      buscarPorEmail: (email) => buscarOuNull(path + '?email=' + encodeURIComponent(String(email).trim())),
      criar: (dados) => Api.http('POST', path, dados),
      atualizar: (cpf, dados) => Api.http('PUT', porCpf(cpf), dados),
      excluir: (cpf) => Api.http('DELETE', porCpf(cpf))
    };
  }

  window.ClienteService = make('/clientes');
  window.FeiranteService = make('/feirantes');
})();
