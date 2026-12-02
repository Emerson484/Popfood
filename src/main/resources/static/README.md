# 🍅 PopFood — Front-end

**PopFood** é o sistema web de uma **feira digital** com dois ambientes:

- **Comprador (Cliente)** — marketplace para buscar produtos, montar o carrinho, finalizar pedidos e acompanhar o status.
- **Feirante (Vendedor)** — painel administrativo para cadastrar produtos e gerenciar pedidos e vendas.

> ⚠️ **Somente front-end.** Não há back-end, API nem banco de dados nesta etapa.
> Os dados são **fictícios** e ficam salvos no `localStorage` do navegador, simulando as tabelas do PostgreSQL.
> O projeto foi organizado para ser integrado depois ao **Java + PostgreSQL** pelos outros integrantes.

Tecnologias: **HTML5, CSS3 e JavaScript puro**. Sem frameworks e sem dependências; os ícones são SVG próprios.
As fontes *Plus Jakarta Sans* (textos) e *Lilita One* (nome PopFood) vêm do Google Fonts. Sem internet, o sistema usa a fonte padrão do sistema operacional.

---

## ▶️ Como executar

### Opção 1: abrir direto (mais simples)
Dê dois cliques em **`index.html`** para abrir no **Google Chrome** ou no **Microsoft Edge**.

### Opção 2: servidor local (recomendado para apresentar)
- **VS Code:** instale a extensão *Live Server*, clique com o botão direito em `index.html` e escolha **Open with Live Server**.
- **Node.js:** na pasta do projeto, rode:
  ```bash
  npx serve .
  ```
  e acesse o endereço exibido (ex.: `http://localhost:3000`).

### Dados iniciais
O sistema começa **sem nenhum comprador, feirante ou pedido**. Só o **catálogo de 31 produtos** vem cadastrado.
Como ainda não há feirantes, esses produtos ficam com `cpf_feirante = null` e aparecem na loja como vendidos pela **PopFood**.

Para usar, **crie uma conta** (comprador ou feirante) na tela inicial. O CPF precisa ser válido. Para testes, use por exemplo `111.444.777-35`.
Como o banco **não tem coluna de senha**, qualquer senha com **4 ou mais caracteres** é aceita.

> ⚠️ No PostgreSQL, se `Produto.cpf_feirante` for `NOT NULL`, o catálogo inicial precisa de um feirante dono antes de ir para o banco real.

### Restaurar os dados
Para voltar ao estado inicial (só o catálogo), abra o DevTools (**F12**), vá em **Application → Local Storage** e apague a chave `popfood_db_v2`. Os dados iniciais são recriados ao recarregar a página.

### Roteiro sugerido para a apresentação
1. Crie uma conta de **Comprador**. Pesquise e abra os detalhes de um produto.
2. Adicione produtos ao carrinho, altere quantidades e **finalize o pedido**.
3. Veja o pedido em **Meus pedidos**, com status *Pendente*.
4. Saia e crie uma conta de **Feirante**. **Cadastre**, **edite** e **exclua** produtos da sua banca.
5. Entre de novo como comprador e compre um produto desse feirante.
6. Como feirante, o pedido aparece no dashboard e em **Pedidos**. Clique em **Confirmar** e depois em **Iniciar preparo** para mudar o status.
7. Tente excluir um produto que já foi vendido para ver a regra *ON DELETE RESTRICT*.

---

## 📁 Estrutura de pastas

```
feira-digital/
├── index.html                    # Acesso: escolha de perfil, login e cadastro
├── pages/
│   ├── comprador/
│   │   ├── loja.html             # Página inicial + catálogo (busca, filtro, detalhes)
│   │   ├── carrinho.html         # Carrinho e finalização do pedido
│   │   ├── pedidos.html          # Histórico e acompanhamento de status
│   │   └── perfil.html           # Dados do comprador
│   └── feirante/
│       ├── dashboard.html        # Indicadores, gráfico de vendas, pedidos recentes
│       ├── produtos.html         # Listagem + cadastro/edição/exclusão
│       ├── pedidos.html          # Gerenciamento de pedidos e status
│       └── perfil.html           # Dados do feirante / banca
└── assets/
    ├── css/
    │   ├── base.css              # Cores, tipografia e componentes (botões, modal, tabela...)
    │   ├── auth.css              # Tela de acesso
    │   ├── comprador.css         # Visual de marketplace
    │   └── feirante.css          # Visual de painel administrativo
    ├── img/logo.svg
    └── js/
        ├── core/                 # Utilitários sem regra de negócio
        │   ├── config.js         # Configurações, chaves e STATUS do pedido
        │   ├── utils.js          # Formatação (R$, datas), máscaras, validação de CPF
        │   ├── icons.js          # Ícones SVG
        │   ├── visuals.js        # Imagem do produto derivada do nome
        │   └── ui.js             # Toast, modal, confirmação, badges, timeline
        ├── data/                 # ⚠ Apenas no protótipo (substituído pelo banco)
        │   ├── seed.js           # Dados iniciais: só o catálogo de produtos
        │   └── db.js             # "Banco" em localStorage + SERIAL
        ├── services/             # 🔌 Ponto de integração com o back-end Java
        │   ├── api.js            # Helper mock() e http() (fetch)
        │   ├── auth.service.js
        │   ├── usuario.service.js   # ClienteService / FeiranteService
        │   ├── produto.service.js
        │   ├── pedido.service.js
        │   └── carrinho.service.js  # Estado do carrinho (somente front-end)
        ├── layout/               # Header do comprador e sidebar do feirante
        └── pages/                # Script de cada tela
```

---

## 🗄️ Fidelidade ao banco de dados

Os objetos JavaScript usam **os mesmos nomes das colunas** do script SQL, em minúsculo:

| Tabela        | Campos usados no front-end |
|---------------|----------------------------|
| `Cliente`     | `cpf` (PK), `nome`, `email` (UNIQUE), `telefone` |
| `Feirante`    | `cpf` (PK), `nome`, `email` (UNIQUE), `telefone` |
| `Produto`     | `id_produto` (SERIAL), `nome`, `preco`, `cpf_feirante` (FK) |
| `Pedido`      | `id_pedido` (SERIAL), `data_pedido`, `status`, `valor_total`, `cpf_cliente` (FK) |
| `Item_Pedido` | `id_pedido_produto` (SERIAL), `quantidade` (DECIMAL 10,3), `preco_unitario`, `id_pedido` (FK), `id_produto` (FK) |

**Relacionamentos respeitados:** um feirante tem vários produtos, um cliente faz vários pedidos e um pedido tem vários `Item_Pedido`, cada um ligando o pedido a um produto.
Um pedido pode ter produtos de **feirantes diferentes**. Cada feirante vê os pedidos que contêm seus produtos e a "sua parte" do valor.

**Regras de integridade simuladas no front:**
- `NOT NULL`: nome, CPF, e-mail, preço e quantidade são obrigatórios.
- `UNIQUE`: CPF e e-mail não se repetem (em Cliente e em Feirante).
- `CHECK`: preço e quantidade maiores que zero.
- `ON DELETE RESTRICT`: um produto que já aparece em `Item_Pedido` **não pode ser excluído**.
- `preco_unitario` guarda o preço do produto **no momento da compra**, e `valor_total` = Σ quantidade × preco_unitario.

**Nenhuma entidade ou coluna nova foi criada.** Para isso, foram adotadas três convenções apenas visuais:
1. **Unidade de venda** (kg, un, maço...): fica dentro do próprio `nome`, entre parênteses. Exemplo: `"Tomate Italiano (kg)"`. O formulário do feirante tem um seletor de unidade que monta esse nome. Produtos vendidos por kg aceitam quantidades fracionadas (0,5 kg), aproveitando o `DECIMAL(10,3)`.
2. **Imagem do produto**: é **derivada do nome** (`core/visuals.js`) e não é salva. Se o grupo quiser fotos reais no futuro, basta trocar a função `Visuals.html()`.
3. **Senha**: aparece no login e no cadastro, mas **não é armazenada**, porque o banco não tem esse campo. Pelo mesmo motivo, o **"Esqueci minha senha"** é simulado: a tela valida o e-mail e mostra a confirmação de envio, mas nenhum e-mail é enviado de verdade. A mensagem é sempre a mesma, exista a conta ou não, para não revelar quais e-mails estão cadastrados.

**Status do pedido** (`Pedido.Status`, VARCHAR(30)) seguem este fluxo:
`Pendente → Confirmado → Em preparo → Pronto para retirada → Entregue` (ou `Cancelado`).
Os valores estão em `assets/js/core/config.js`.

**Carrinho:** não é tabela. Fica só no navegador e, ao finalizar, vira `1 Pedido + N Item_Pedido`.

---

## 🔌 Guia de integração com o back-end (Java + PostgreSQL)

As telas **nunca acessam os dados diretamente**: elas sempre chamam os **services** (`assets/js/services/`), que retornam *Promises*.
Para integrar, basta **trocar o corpo das funções dos services** por chamadas HTTP. As telas não precisam mudar.

```js
// Hoje (mock):
listar(filtros) { return Api.mock(() => /* lê do localStorage */); }

// Depois (API Java):
listar(filtros) { return Api.http('GET', '/produtos?busca=' + encodeURIComponent(filtros.busca || '')); }
```

Configure a URL da API em `assets/js/core/config.js` (`API_BASE_URL`). Os endpoints sugeridos estão no topo de cada service:

| Service | Função | Endpoint sugerido |
|---------|--------|-------------------|
| `AuthService` | `login(tipo, email, senha)` | `POST /auth/login` |
| `AuthService` | `recuperarSenha(tipo, email)` | `POST /auth/recuperar-senha` (gera token e envia o link por e-mail) |
| `ClienteService` | `criar`, `buscar`, `atualizar` | `POST /clientes`, `GET/PUT /clientes/{cpf}` |
| `FeiranteService` | `listar`, `criar`, `buscar`, `atualizar` | `GET/POST /feirantes`, `GET/PUT /feirantes/{cpf}` |
| `ProdutoService` | `listar`, `buscar`, `criar`, `atualizar`, `excluir` | `GET/POST /produtos`, `GET/PUT/DELETE /produtos/{id}` |
| `PedidoService` | `criar(cpf_cliente, itens)` | `POST /pedidos` (cria Pedido + Item_Pedido em uma transação) |
| `PedidoService` | `listarPorCliente`, `listarPorFeirante` | `GET /pedidos?cliente={cpf}`, `GET /pedidos?feirante={cpf}` |
| `PedidoService` | `detalhes`, `atualizarStatus` | `GET /pedidos/{id}`, `PATCH /pedidos/{id}/status` |

Os JSON esperados usam os mesmos nomes das colunas (`id_produto`, `cpf_feirante`, `valor_total`...).
Algumas respostas trazem também campos de *JOIN* para exibição: `feirante_nome` em produtos; `cliente` e `itens[]` (com `produto_nome` e `subtotal`) em pedidos.
No Java, esses campos podem vir de DTOs.

Depois da integração, os arquivos `assets/js/data/seed.js` e `assets/js/data/db.js` podem ser removidos.

---

## ✅ Funcionalidades

**Acesso:** escolha de perfil, login simulado para cada tipo de usuário, "Esqueci minha senha" (envio simulado), cadastro de comprador e de feirante (com validação de CPF, e-mail e senha), redirecionamento para o ambiente certo e proteção das páginas por perfil.

**Comprador:** página inicial com destaque, feirantes e catálogo; busca (no topo e no catálogo); filtro por feirante; ordenação; cards com imagem, nome, preço e feirante; modal de detalhes; carrinho agrupado por feirante (adicionar, remover, alterar quantidade, esvaziar); finalização simulada; histórico de pedidos com filtros; linha do tempo do status; cancelamento de pedido pendente; "comprar novamente"; edição do perfil.

**Feirante:** dashboard (produtos cadastrados, pedidos recebidos, faturamento, ticket médio, gráfico de vendas por dia em 7/14/30 dias com versão em tabela, pedidos por status, pedidos recentes, mais vendidos); CRUD de produtos com pré-visualização; gerenciamento de pedidos com abas por status, busca, detalhes do cliente e dos itens, avanço rápido do status, alteração manual e cancelamento; perfil da banca.

**Interface:** visual com vermelho-tomate, laranja e off-white, cards arredondados, sombras leves, animações suaves, toasts de feedback, modais e telas responsivas para computador, tablet e celular. No celular, o comprador tem barra de navegação inferior e o feirante tem menu lateral recolhível.
