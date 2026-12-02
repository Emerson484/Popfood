/* =========================================================
   Componentes de interface reutilizáveis:
   toast, modal, confirmação, badges, timeline, estado vazio.
   ========================================================= */
(function () {
  const I = (n, c) => Icons.get(n, c);
  const esc = (s) => Utils.escape(s);

  /* ---------------- Toast ---------------- */
  function toast(message, opts) {
    opts = opts || {};
    const type = opts.type || 'success';
    let stack = document.querySelector('.toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; document.body.appendChild(stack); }
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.setAttribute('role', 'status');
    const icon = { success: 'check', error: 'alert', info: 'info' }[type] || 'info';
    el.innerHTML = '<div class="toast-icon">' + I(icon) + '</div><div class="toast-msg">' + esc(message) + '</div>' +
      (opts.action ? '<button class="toast-action">' + esc(opts.action.label) + '</button>' : '');
    if (opts.action) el.querySelector('.toast-action').addEventListener('click', () => { opts.action.onClick(); remove(); });
    stack.appendChild(el);
    const remove = () => { el.classList.add('leaving'); setTimeout(() => el.remove(), 260); };
    setTimeout(remove, opts.duration || 3200);
  }

  /* ---------------- Modal ---------------- */
  function openModal(opts) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML =
      '<div class="modal ' + (opts.size ? 'modal-' + opts.size : '') + '" role="dialog" aria-modal="true">' +
        (opts.title !== false ? '<div class="modal-header"><h2 class="modal-title">' + esc(opts.title || '') + '</h2>' +
          '<button class="btn btn-ghost btn-icon modal-close" data-close aria-label="Fechar">' + I('x') + '</button></div>' : '') +
        '<div class="modal-body"></div>' +
        (opts.footer ? '<div class="modal-footer"></div>' : '') +
      '</div>';
    const body = backdrop.querySelector('.modal-body');
    if (typeof opts.content === 'string') body.innerHTML = opts.content; else if (opts.content) body.appendChild(opts.content);
    if (opts.footer) {
      const f = backdrop.querySelector('.modal-footer');
      if (typeof opts.footer === 'string') f.innerHTML = opts.footer; else f.appendChild(opts.footer);
    }
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';
    Icons.hydrate(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('open'));

    let closed = false;
    function close() {
      if (closed) return; closed = true;
      backdrop.classList.remove('open');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => {
        backdrop.remove();
        if (!document.querySelector('.modal-backdrop')) document.body.style.overflow = '';
        if (opts.onClose) opts.onClose();
      }, 250);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); });
    backdrop.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });

    const first = backdrop.querySelector('.modal-body input:not([readonly]), .modal-body select');
    if (first && opts.autofocus !== false) setTimeout(() => first.focus(), 120);

    return { el: backdrop, body: body, close: close };
  }

  /* ---------------- Confirmação ---------------- */
  function confirm(opts) {
    return new Promise((resolve) => {
      let answered = false;
      const m = openModal({
        title: false, size: 'sm',
        content:
          '<div class="confirm-icon ' + (opts.danger ? 'danger' : '') + '">' + I(opts.icon || (opts.danger ? 'alert' : 'info')) + '</div>' +
          '<h3 style="font-size:18px;margin-bottom:6px">' + esc(opts.title) + '</h3>' +
          '<p class="muted">' + (opts.html || esc(opts.message || '')) + '</p>',
        footer:
          '<button class="btn btn-secondary" data-close>' + esc(opts.cancelText || 'Cancelar') + '</button>' +
          '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + esc(opts.confirmText || 'Confirmar') + '</button>',
        onClose: () => { if (!answered) resolve(false); }
      });
      m.el.querySelector('[data-ok]').addEventListener('click', () => { answered = true; resolve(true); m.close(); });
    });
  }

  /** Alerta simples (um botão) */
  function alert(opts) {
    return new Promise((resolve) => {
      openModal({
        title: false, size: 'sm',
        content:
          '<div class="confirm-icon ' + (opts.danger ? 'danger' : '') + '">' + I(opts.icon || 'info') + '</div>' +
          '<h3 style="font-size:18px;margin-bottom:6px">' + esc(opts.title) + '</h3>' +
          '<p class="muted">' + (opts.html || esc(opts.message || '')) + '</p>',
        footer: '<button class="btn btn-primary" data-close>Entendi</button>',
        onClose: resolve
      });
    });
  }

  /* ---------------- Status ---------------- */
  function statusBadge(status) {
    const meta = APP_CONFIG.STATUS_META[status] || { cls: '' };
    return '<span class="badge ' + meta.cls + '">' + esc(status) + '</span>';
  }

  /** Linha do tempo do pedido */
  function timeline(status) {
    const S = APP_CONFIG.STATUS;
    if (status === S.CANCELADO) {
      return '<div class="cancel-banner">' + I('x-circle') + '<span>Este pedido foi cancelado.</span></div>';
    }
    const fluxo = APP_CONFIG.STATUS_FLUXO;
    const idx = fluxo.indexOf(status);
    const pct = idx <= 0 ? 0 : (idx / (fluxo.length - 1)) * 100;
    const steps = fluxo.map((s, i) => {
      const cls = i < idx || (i === idx && i === fluxo.length - 1) ? 'done' : i === idx ? 'current' : '';
      const meta = APP_CONFIG.STATUS_META[s];
      return '<div class="timeline-step ' + cls + '"><div class="timeline-dot">' + I(i < idx ? 'check' : meta.icon) + '</div>' +
        '<div class="timeline-label">' + esc(meta.curto) + '</div></div>';
    }).join('');
    return '<div class="timeline"><div class="timeline-progress" style="width:calc((100% - 32px) * ' + (pct / 100) + ')"></div>' + steps + '</div>';
  }

  /* ---------------- Estado vazio ---------------- */
  function empty(o) {
    return '<div class="empty fade-up"><div class="empty-icon">' + I(o.icon || 'package') + '</div>' +
      '<h3>' + esc(o.title) + '</h3><p>' + esc(o.text || '') + '</p>' + (o.action || '') + '</div>';
  }

  /** Visual + texto do produto */
  function productThumb(nome, size) {
    return Visuals.html(nome, 'p-thumb ' + (size === 'sm' ? 'p-thumb-sm' : ''));
  }

  /** Controle de quantidade (+/-) */
  function qtyControl(value, step, cls) {
    return '<div class="qty ' + (cls || '') + '" data-step="' + step + '">' +
      '<button type="button" data-qty="-" aria-label="Diminuir">' + I('minus') + '</button>' +
      '<input type="number" inputmode="decimal" min="' + step + '" step="' + step + '" value="' + value + '" aria-label="Quantidade">' +
      '<button type="button" data-qty="+" aria-label="Aumentar">' + I('plus') + '</button></div>';
  }

  /** Liga os botões +/- de um .qty; onChange(novoValor) */
  function bindQty(el, onChange) {
    const input = el.querySelector('input');
    const step = Number(el.dataset.step) || 1;
    const set = (v) => {
      v = Math.round(Math.max(step, Math.min(999, v)) * 1000) / 1000;
      input.value = v;
      if (onChange) onChange(v);
    };
    el.querySelector('[data-qty="-"]').addEventListener('click', () => set(Number(input.value) - step));
    el.querySelector('[data-qty="+"]').addEventListener('click', () => set(Number(input.value) + step));
    input.addEventListener('change', () => set(Number(String(input.value).replace(',', '.')) || step));
    return { get: () => Number(input.value), set: set };
  }

  window.UI = { toast, openModal, confirm, alert, statusBadge, timeline, empty, productThumb, qtyControl, bindQty };
})();
