/* =========================================================
   Camada de acesso à API.
   Todos os services usam Api.http(), que chama a API REST do
   back-end Java (Spring Boot). As telas não conhecem HTTP:
   só chamam os services, que devolvem Promises.
   ========================================================= */
(function () {
  class ApiError extends Error {
    constructor(message, code) { super(message); this.name = 'ApiError'; this.code = code || 'ERRO'; }
  }

  const Api = {
    ApiError,

    /** Faz a requisição à API Java e devolve o JSON da resposta */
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
      // Respostas sem corpo (204, ou 200 vazio) viram null
      const texto = await res.text();
      return texto ? JSON.parse(texto) : null;
    },

    round2(v) { return Math.round(Number(v) * 100) / 100; },
    round3(v) { return Math.round(Number(v) * 1000) / 1000; }
  };

  window.Api = Api;
})();
