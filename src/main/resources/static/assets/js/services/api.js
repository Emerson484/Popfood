/* =========================================================
   Camada de acesso a dados.
   Todos os services retornam Promises — exatamente como fariam
   com fetch() para uma API REST. Assim, na integração com o
   Java, basta trocar o corpo das funções por chamadas HTTP,
   sem mexer nas telas.

   Exemplo de troca (ProdutoService.listar):
     return Api.http('GET', '/produtos?busca=' + busca);
   ========================================================= */
(function () {
  class ApiError extends Error {
    constructor(message, code) { super(message); this.name = 'ApiError'; this.code = code || 'ERRO'; }
  }

  const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

  const Api = {
    ApiError,

    /** Executa uma operação mockada com latência simulada */
    async mock(fn) {
      await Utils.sleep(APP_CONFIG.MOCK_DELAY);
      const result = fn();
      return clone(result);
    },

    /** Pronto para uso futuro com o back-end Java (não usado no protótipo) */
    async http(method, path, body) {
      const res = await fetch(APP_CONFIG.API_BASE_URL + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      if (!res.ok) {
        let msg = 'Erro ' + res.status;
        try { msg = (await res.json()).message || msg; } catch (e) { /* sem corpo */ }
        throw new ApiError(msg, res.status);
      }
      return res.status === 204 ? null : res.json();
    },

    round2(v) { return Math.round(Number(v) * 100) / 100; },
    round3(v) { return Math.round(Number(v) * 1000) / 1000; }
  };

  window.Api = Api;
})();
