/* =========================================================
   Visual dos produtos.
   A tabela Produto NÃO possui campo de imagem nem de unidade,
   então a imagem é derivada do NOME do produto apenas na
   interface (nada disso é salvo no banco).

   Convenção de nome: a unidade de venda vai entre parênteses
   no final do nome. Ex.: "Tomate Italiano (kg)".
   ========================================================= */
(function () {
  const PALETTES = {
    green:  'linear-gradient(140deg, #e8f5ec 0%, #cfe9d9 100%)',
    red:    'linear-gradient(140deg, #fdeceb 0%, #f8d3cf 100%)',
    orange: 'linear-gradient(140deg, #fff1e3 0%, #fddcbc 100%)',
    yellow: 'linear-gradient(140deg, #fff8df 0%, #fbe9ad 100%)',
    purple: 'linear-gradient(140deg, #f3ecfa 0%, #e2d3f2 100%)',
    cream:  'linear-gradient(140deg, #faf6ec 0%, #efe4cc 100%)',
    brown:  'linear-gradient(140deg, #f6efe8 0%, #e6d4c2 100%)',
    blue:   'linear-gradient(140deg, #eef5fb 0%, #d5e6f4 100%)'
  };

  // [palavras-chave, emoji, paleta]
  const RULES = [
    [['alface', 'rucula', 'agriao', 'espinafre', 'couve', 'repolho'], '🥬', 'green'],
    [['brocolis', 'couve-flor'], '🥦', 'green'],
    [['tomate'], '🍅', 'red'],
    [['cenoura'], '🥕', 'orange'],
    [['pimentao', 'pimenta'], '🫑', 'green'],
    [['pepino', 'abobrinha', 'chuchu'], '🥒', 'green'],
    [['berinjela'], '🍆', 'purple'],
    [['batata'], '🥔', 'brown'],
    [['cebola'], '🧅', 'brown'],
    [['alho'], '🧄', 'cream'],
    [['milho'], '🌽', 'yellow'],
    [['cheiro', 'salsa', 'cebolinha', 'manjericao', 'hortela', 'coentro', 'tempero', 'erva'], '🌿', 'green'],
    [['banana'], '🍌', 'yellow'],
    [['maca'], '🍎', 'red'],
    [['morango'], '🍓', 'red'],
    [['abacaxi'], '🍍', 'yellow'],
    [['laranja', 'tangerina', 'mexerica'], '🍊', 'orange'],
    [['limao'], '🍋', 'yellow'],
    [['melancia'], '🍉', 'red'],
    [['melao'], '🍈', 'green'],
    [['uva'], '🍇', 'purple'],
    [['manga'], '🥭', 'orange'],
    [['pera'], '🍐', 'green'],
    [['abacate'], '🥑', 'green'],
    [['coco'], '🥥', 'brown'],
    [['pessego'], '🍑', 'orange'],
    [['kiwi'], '🥝', 'green'],
    [['queijo'], '🧀', 'yellow'],
    [['ovo'], '🥚', 'cream'],
    [['leite', 'iogurte'], '🥛', 'blue'],
    [['manteiga'], '🧈', 'yellow'],
    [['requeijao', 'geleia', 'conserva', 'doce de'], '🫙', 'purple'],
    [['pao', 'broa'], '🍞', 'cream'],
    [['bolo', 'torta'], '🍰', 'cream'],
    [['mel'], '🍯', 'yellow'],
    [['cafe'], '☕', 'brown'],
    [['feijao', 'grao', 'lentilha'], '🫘', 'brown'],
    [['arroz'], '🍚', 'cream'],
    [['amendoim', 'castanha', 'noz'], '🥜', 'brown'],
    [['frango', 'galinha'], '🍗', 'orange'],
    [['carne', 'linguica'], '🥩', 'red'],
    [['peixe', 'tilapia'], '🐟', 'blue'],
    [['flor', 'muda'], '🌻', 'yellow'],
    [['cogumelo'], '🍄', 'brown']
  ];

  function match(nome) {
    const n = Utils.norm(nome);
    for (const [keys, emoji, pal] of RULES) {
      if (keys.some((k) => new RegExp('(^|[^a-z])' + k).test(n))) return { emoji, bg: PALETTES[pal] };
    }
    return { emoji: '🧺', bg: PALETTES.green };
  }

  /** "Tomate Italiano (kg)" → { titulo: "Tomate Italiano", unidade: "kg" } */
  function parseNome(nome) {
    const m = String(nome || '').match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    return m ? { titulo: m[1], unidade: m[2] } : { titulo: String(nome || ''), unidade: 'un' };
  }

  /** Produtos vendidos por peso aceitam quantidades fracionadas (DECIMAL(10,3)) */
  function isPeso(nome) { return /^(kg|g|quilo)$/i.test(parseNome(nome).unidade); }
  function step(nome) { return isPeso(nome) ? 0.5 : 1; }

  /** HTML do "card de imagem" */
  function html(nome, cls) {
    const v = match(nome);
    return '<div class="p-visual ' + (cls || '') + '" style="--visual-bg:' + v.bg + '"><span class="emoji">' + v.emoji + '</span></div>';
  }

  window.Visuals = { match, parseNome, isPeso, step, html };
})();
