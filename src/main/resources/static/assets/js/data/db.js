/* =========================================================
   "Banco" local do protótipo (localStorage).
   Simula as 5 tabelas do PostgreSQL e as sequências SERIAL.

   ⚠ Este arquivo existe somente enquanto não há back-end.
   Na integração, os services passam a chamar a API Java e
   este módulo deixa de ser usado.
   ========================================================= */
(function () {
  const KEY = APP_CONFIG.STORAGE.DB;
  const TABLES = ['cliente', 'feirante', 'produto', 'pedido', 'item_pedido'];
  let cache = null;

  // Remove dados da versão antiga (Feira Digital, com contas de exemplo)
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(APP_CONFIG.STORAGE.LEGACY_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* localStorage indisponível */ }

  function load() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (TABLES.every((t) => Array.isArray(parsed[t]))) { cache = parsed; return cache; }
      }
    } catch (e) { console.warn('[DB] dados locais inválidos, recriando.', e); }
    cache = window.buildSeed();
    persist();
    return cache;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(cache)); }
    catch (e) { console.warn('[DB] não foi possível salvar no localStorage.', e); }
  }

  const DB = {
    /** Retorna o array (referência) de uma tabela */
    table(name) { return load()[name]; },

    /** Próximo valor de uma coluna SERIAL */
    nextId(table, pk) {
      return load()[table].reduce((max, r) => Math.max(max, r[pk]), 0) + 1;
    },

    save() { persist(); },

    /** Restaura os dados fictícios originais */
    reset() {
      cache = window.buildSeed();
      persist();
      Object.keys(localStorage).filter((k) => k.startsWith(APP_CONFIG.STORAGE.CART_PREFIX)).forEach((k) => localStorage.removeItem(k));
    }
  };

  // Mantém várias abas sincronizadas
  window.addEventListener('storage', (e) => { if (e.key === KEY) cache = null; });

  window.DB = DB;
})();
