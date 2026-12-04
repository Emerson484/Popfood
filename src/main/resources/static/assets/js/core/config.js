/* =========================================================
   Configurações gerais do front-end.
   Todos os dados vêm da API Java (Spring Boot), que grava
   no PostgreSQL. No navegador ficam só a sessão e o carrinho.
   ========================================================= */
window.APP_CONFIG = {
  APP_NAME: 'PopFood',

  /** Endereço da API Java (Spring Boot) */
  API_BASE_URL: 'http://localhost:8080/api',

  /** Chaves do localStorage: sessão do usuário e carrinho (antes de virar Pedido) */
  STORAGE: {
    SESSION: 'popfood_sessao',
    CART_PREFIX: 'popfood_carrinho_'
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
