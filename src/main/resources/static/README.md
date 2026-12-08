# 🍅 PopFood — Front-end

**PopFood** é o sistema web de uma **feira digital** com dois ambientes:

- **Comprador (Cliente)** — marketplace para buscar produtos, montar o carrinho, finalizar pedidos e acompanhar o status.
- **Feirante (Vendedor)** — painel administrativo para cadastrar produtos e gerenciar pedidos e vendas.

Este é o front-end do projeto. Todos os dados vêm da **API Java (Spring Boot)**, que grava e consulta o **PostgreSQL**. No navegador ficam só a sessão do usuário e o carrinho, que vira `Pedido` + `Item_Pedido` no banco quando a compra é finalizada.

Tecnologias: **HTML5, CSS3 e JavaScript puro**. Sem frameworks e sem dependências; os ícones são SVG próprios.
As fontes *Plus Jakarta Sans* (textos) e *Lilita One* (nome PopFood) vêm do Google Fonts. Sem internet, o sistema usa a fonte padrão do sistema operacional.

---

## ▶️ Como executar

O site é servido pelo próprio back-end. Siga as instruções do [README principal](../../../../README.md), seção "Como executar" (criar o banco, informar as credenciais e rodar `.\mvnw spring-boot:run`) e acesse **http://localhost:8080**.

### Dados iniciais
O banco começa com o **catálogo de produtos** cadastrado pelos scripts de `src/main/resources/db/`. Esses produtos pertencem ao feirante **PopFood**, criado pelo próprio script.

Para usar, **crie uma conta** (comprador ou feirante) na tela inicial. O CPF precisa ser válido. Para testes, use por exemplo `111.444.777-35`.
O login consulta o hash BCrypt no banco e exige a senha correta. A sessão do navegador ainda não protege os endpoints no servidor.

### Roteiro sugerido para a apresentação
1. Crie uma conta de **Comprador**. Pesquise e abra os detalhes de um produto.
2. Adicione produtos ao carrinho, altere quantidades e **finalize o pedido**.
3. Veja o pedido em **Meus pedidos**, com status *Pendente*.
4. Saia e crie uma conta de **Feirante**. **Cadastre**, **edite** e **exclua** produtos da sua banca.
5. Entre de novo como comprador e compre um produto desse feirante.
6. Como feirante, o pedido aparece no dashboard e em **Pedidos**. Clique em **Confirmar** e depois em **Iniciar preparo** para mudar o status.
7. Tente excluir um produto que já foi vendido para ver a regra *ON DELETE RESTRICT* do banco.

---

## 📁 Estrutura de pastas

```
static/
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
        │   ├── config.js         # URL da API, chaves e STATUS do pedido
        │   ├── utils.js          # Formatação (R$, datas), máscaras, validação de CPF
        │   ├── icons.js          # Ícones SVG
        │   ├── visuals.js        # Imagem do produto derivada do nome
        │   └── ui.js             # Toast, modal, confirmação, badges, timeline
        ├── services/             # 🔌 Comunicação com a API Java
        │   ├── api.js            # Api.http(): fetch + tratamento de erros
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

**Regras de integridade garantidas pelo banco** (e validadas também pela API, para mostrar mensagens claras):
- `NOT NULL`: nome, CPF, e-mail, preço e quantidade são obrigatórios.
- `UNIQUE`: CPF e e-mail não se repetem (em Cliente e em Feirante).
- `CHECK`: preço e quantidade maiores que zero; valor total não negativo.
- `ON DELETE RESTRICT`: um produto que já aparece em `Item_Pedido` **não pode ser excluído**.
- `preco_unitario` guarda o preço do produto **no momento da compra**, e `valor_total` = Σ quantidade × preco_unitario, calculado no servidor.

**Produtos e pedidos preservam a modelagem original.** A autenticação acrescenta `senha_hash` a Cliente e Feirante. As convenções são:
1. **Unidade de venda** (kg, un, maço...): fica dentro do próprio `nome`, entre parênteses. Exemplo: `"Tomate Italiano (kg)"`. O formulário do feirante tem um seletor de unidade que monta esse nome. Produtos vendidos por kg aceitam quantidades fracionadas (0,5 kg), aproveitando o `DECIMAL(10,3)`.
2. **Imagem do produto**: é **derivada do nome** (`core/visuals.js`) e não é salva. Se o grupo quiser fotos reais no futuro, basta trocar a função `Visuals.html()`.
3. **Senha**: é enviada ao backend, que guarda apenas o hash BCrypt no banco. O cadastro exige pelo menos 4 caracteres (limite técnico do BCrypt: 72 bytes UTF-8). A recuperação de senha ainda está indisponível.

**Status do pedido** (`Pedido.Status`, VARCHAR(30)) seguem este fluxo:
`Pendente → Confirmado → Em preparo → Pronto para retirada → Entregue` (ou `Cancelado`).
Os valores estão em `assets/js/core/config.js`.

**Carrinho:** não é tabela. Fica só no navegador e, ao finalizar, vira `1 Pedido + N Item_Pedido` no banco, numa única transação.

---

## 🔌 Integração com o back-end

As telas **nunca acessam os dados diretamente**: elas sempre chamam os **services** (`assets/js/services/`), que usam `Api.http()` para falar com a API Java. A URL da API fica em `assets/js/core/config.js` (`API_BASE_URL`).

| Service | Função | Endpoint |
|---------|--------|----------|
| `AuthService` | `login(tipo, email, senha)` | `POST /api/auth/login` |
| `ClienteService` | `criar`, `buscar`, `buscarPorEmail`, `atualizar`, `excluir` | `POST /api/clientes`, `GET /api/clientes?email=`, `GET/PUT/DELETE /api/clientes/{cpf}` |
| `FeiranteService` | `listar`, `criar`, `buscar`, `atualizar`, `excluir` | `GET/POST /api/feirantes`, `GET/PUT/DELETE /api/feirantes/{cpf}` |
| `ProdutoService` | `listar`, `buscar`, `criar`, `atualizar`, `excluir`, `possuiVendas` | `GET /api/produtos?feirante=`, `POST /api/produtos`, `GET/PUT/DELETE /api/produtos/{id}`, `GET /api/produtos/{id}/vendas` |
| `PedidoService` | `criar(cpf_cliente, itens)` | `POST /api/pedidos` (cria Pedido + Item_Pedido em uma transação) |
| `PedidoService` | `listarPorCliente`, `listarPorFeirante` | `GET /api/pedidos?cliente={cpf}`, `GET /api/pedidos?feirante={cpf}` |
| `PedidoService` | `detalhes`, `atualizarStatus` | `GET /api/pedidos/{id}`, `PATCH /api/pedidos/{id}/status` |

Os JSON usam os mesmos nomes das colunas (`id_produto`, `cpf_feirante`, `valor_total`...).
Algumas respostas trazem também campos de *JOIN* para exibição: `feirante_nome`, `vendidos` e `receita` em produtos; `cliente` e `itens[]` (com `produto_nome` e `subtotal`) em pedidos.
Quando a API recusa uma operação (por exemplo, e-mail repetido ou produto com vendas), ela devolve `{ "message": "..." }` e a tela mostra essa mensagem.

---

## ✅ Funcionalidades

**Acesso:** escolha de perfil, login com verificação BCrypt para cada tipo de usuário, cadastro de comprador e de feirante (com validação de CPF, e-mail e senha), redirecionamento para o ambiente certo e proteção das páginas por perfil.

**Comprador:** página inicial com destaque, feirantes e catálogo; busca (no topo e no catálogo); filtro por feirante; ordenação; cards com imagem, nome, preço e feirante; modal de detalhes; carrinho agrupado por feirante (adicionar, remover, alterar quantidade, esvaziar); finalização do pedido; histórico de pedidos com filtros; linha do tempo do status; cancelamento de pedido pendente; "comprar novamente"; edição do perfil.

**Feirante:** dashboard (produtos cadastrados, pedidos recebidos, faturamento, ticket médio, gráfico de vendas por dia em 7/14/30 dias com versão em tabela, pedidos por status, pedidos recentes, mais vendidos); CRUD de produtos com pré-visualização; gerenciamento de pedidos com abas por status, busca, detalhes do cliente e dos itens, avanço rápido do status, alteração manual e cancelamento; perfil da banca.

**Interface:** visual com vermelho-tomate, laranja e off-white, cards arredondados, sombras leves, animações suaves, toasts de feedback, modais e telas responsivas para computador, tablet e celular. No celular, o comprador tem barra de navegação inferior e o feirante tem menu lateral recolhível.
