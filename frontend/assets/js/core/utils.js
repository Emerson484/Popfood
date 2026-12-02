/* =========================================================
   Utilitários: formatação, máscaras, validações e navegação.
   ========================================================= */
(function () {
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const NUM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

  const Utils = {
    /** R$ 1.234,56 */
    money(v) { return BRL.format(Number(v) || 0); },

    /** Quantidade com até 3 casas (Item_Pedido.Quantidade é DECIMAL(10,3)) */
    number(v) { return NUM.format(Number(v) || 0); },

    /** 28/11/2026 */
    date(iso) {
      return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    },

    /** 28/11/2026 às 14:32 */
    dateTime(iso) {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
        ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    },

    /** "há 2 horas", "ontem", ... */
    relative(iso) {
      const diff = (Date.now() - new Date(iso).getTime()) / 1000;
      if (diff < 60) return 'agora mesmo';
      if (diff < 3600) return 'há ' + Math.floor(diff / 60) + ' min';
      if (diff < 86400) return 'há ' + Math.floor(diff / 3600) + ' h';
      const days = Math.floor(diff / 86400);
      if (days === 1) return 'ontem';
      if (days < 30) return 'há ' + days + ' dias';
      return Utils.date(iso);
    },

    onlyDigits(v) { return String(v || '').replace(/\D/g, ''); },

    /** 000.000.000-00 (VARCHAR(14)) */
    maskCPF(v) {
      const d = Utils.onlyDigits(v).slice(0, 11);
      return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    },

    /** (00) 00000-0000 */
    maskPhone(v) {
      const d = Utils.onlyDigits(v).slice(0, 11);
      if (d.length <= 10) return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
      return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
    },

    /** Validação real de CPF (dígitos verificadores) */
    isValidCPF(v) {
      const c = Utils.onlyDigits(v);
      if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
      const calc = (len) => {
        let sum = 0;
        for (let i = 0; i < len; i++) sum += Number(c[i]) * (len + 1 - i);
        const r = (sum * 10) % 11;
        return r === 10 ? 0 : r;
      };
      return calc(9) === Number(c[9]) && calc(10) === Number(c[10]);
    },

    isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); },

    escape(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },

    initials(nome) {
      const parts = String(nome || '?').trim().split(/\s+/).filter((p) => p.length > 2 || p === p.toUpperCase());
      const first = parts[0] || '?';
      const last = parts.length > 1 ? parts[parts.length - 1] : '';
      return (first[0] + (last[0] || '')).toUpperCase();
    },

    firstName(nome) { return String(nome || '').trim().split(/\s+/)[0] || ''; },

    /** Normaliza texto para busca (sem acento, minúsculo) */
    norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); },

    debounce(fn, ms) {
      let t;
      return function () { const args = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, args), ms || 250); };
    },

    sleep(ms) { return new Promise((r) => setTimeout(r, ms)); },

    params() { return new URLSearchParams(location.search); },

    /** Caminho relativo até a raiz do projeto (definido em <body data-root="../../">) */
    root() { return document.body.dataset.root || './'; },

    go(path) { location.href = Utils.root() + path; },

    qs(sel, el) { return (el || document).querySelector(sel); },
    qsa(sel, el) { return Array.from((el || document).querySelectorAll(sel)); },

    /** Lê um formulário como objeto simples */
    formData(form) {
      const o = {};
      new FormData(form).forEach((v, k) => { o[k] = typeof v === 'string' ? v.trim() : v; });
      return o;
    },

    /** Marca/limpa erros de campo (.field > .field-error) */
    setFieldError(input, msg) {
      const field = input.closest('.field');
      if (!field) return;
      let err = field.querySelector('.field-error');
      if (!err) { err = document.createElement('div'); err.className = 'field-error'; field.appendChild(err); }
      if (msg) { err.textContent = msg; field.classList.add('has-error'); }
      else field.classList.remove('has-error');
    },

    clearErrors(form) { Utils.qsa('.field.has-error', form).forEach((f) => f.classList.remove('has-error')); },

    /** Aplica máscaras automáticas a inputs com data-mask="cpf|phone" */
    bindMasks(root) {
      Utils.qsa('[data-mask]', root).forEach((inp) => {
        const fn = inp.dataset.mask === 'cpf' ? Utils.maskCPF : Utils.maskPhone;
        inp.addEventListener('input', () => { inp.value = fn(inp.value); });
      });
    }
  };

  window.Utils = Utils;
})();
