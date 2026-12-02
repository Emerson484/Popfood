/* =========================================================
   Configurações gerais do front-end.
   Na integração com o back-end Java, ajuste API_BASE_URL e
   troque USE_MOCK para false nos services.
   ========================================================= */
window.APP_CONFIG = {
  APP_NAME: 'PopFood',

  /** Futuro endereço da API Java (ex.: Spring Boot). Não utilizado no protótipo. */
  API_BASE_URL: 'http://localhost:8080/api',

  /** true = dados fictícios salvos no localStorage do navegador */
  USE_MOCK: true,

  /** Latência simulada (ms) das "requisições" mockadas */
  MOCK_DELAY: 180,

  STORAGE: {
    DB: 'popfood_db_v2',
    SESSION: 'popfood_sessao',
    CART_PREFIX: 'popfood_carrinho_',
    /** Prefixo das chaves antigas (Feira Digital), apagadas automaticamente */
    LEGACY_PREFIX: 'feira_digital_'
  },

  /**
   * Valores possíveis de Pedido.Status (VARCHAR(30)).
   * FLUXO = ordem natural de evolução do pedido.
   */
  STATUS: {
    PENDENTE: 'Pendente',
    CONFIRMADO: 'Confirmado',
    EM_PREPARO: 'Em preparo',
    PRONTO: 'Pronto para retirada',
    ENTREGUE: 'Entregue',
    CANCELADO: 'Cancelado'
  }
};

window.APP_CONFIG.STATUS_FLUXO = [
  APP_CONFIG.STATUS.PENDENTE,
  APP_CONFIG.STATUS.CONFIRMADO,
  APP_CONFIG.STATUS.EM_PREPARO,
  APP_CONFIG.STATUS.PRONTO,
  APP_CONFIG.STATUS.ENTREGUE
];

/** Aparência de cada status na interface */
window.APP_CONFIG.STATUS_META = {
  'Pendente':             { cls: 'badge-pendente',  icon: 'clock',        curto: 'Pendente' },
  'Confirmado':           { cls: 'badge-confirmado', icon: 'check',       curto: 'Confirmado' },
  'Em preparo':           { cls: 'badge-preparo',   icon: 'package',      curto: 'Em preparo' },
  'Pronto para retirada': { cls: 'badge-pronto',    icon: 'bag',          curto: 'Pronto' },
  'Entregue':             { cls: 'badge-entregue',  icon: 'check-circle', curto: 'Entregue' },
  'Cancelado':            { cls: 'badge-cancelado', icon: 'x-circle',     curto: 'Cancelado' }
};
