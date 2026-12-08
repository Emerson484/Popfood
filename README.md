# 🍅 PopFood — Marketplace de feira livre

Sistema web que conecta **compradores** e **feirantes** de uma feira livre. O comprador navega pela loja, monta o carrinho e acompanha o pedido. O feirante cadastra os produtos da banca e gerencia os pedidos recebidos.

O back-end é uma **API REST em Java 21 + Spring Boot**. O acesso ao **PostgreSQL** é feito com **JDBC puro e SQL escrito à mão**, sem ORM. A ideia foi entender e controlar o que acontece no banco: consultas com JOIN, constraints, transações e tratamento de erros de integridade.

> Projeto desenvolvido em equipe na faculdade. Este README descreve as decisões técnicas e o que cada integrante desenvolveu.

<!-- Prints da aplicação: adicionar aqui (loja, carrinho, painel do feirante) -->

---

## ✨ Destaques técnicos

- **Transação atômica no fechamento do pedido.**
  - O pedido e todos os seus itens são gravados numa única transação (`setAutoCommit(false)` → `commit` / `rollback`).
  - Se um item falha, nada é gravado. Não existe pedido "pela metade".
- **Preço calculado no servidor.**
  - O valor total não vem do navegador: o back-end consulta o preço atual de cada produto no banco e calcula o total com `BigDecimal`.
  - Isso impede que alguém altere o preço pela requisição.
- **Regras de negócio garantidas também no banco.**
  - `CHECK` (preço > 0, quantidade > 0, valor total ≥ 0), `UNIQUE` em e-mail e chaves estrangeiras com `ON DELETE RESTRICT` / `CASCADE`.
  - A API traduz os erros do PostgreSQL pelo SQLState (`23505` duplicidade, `23503` integridade referencial) em respostas HTTP claras (`409 Conflict`), em vez de erro 500.
- **Arquitetura em camadas, com o padrão DAO.**
  - Controller → Service → DAO → banco.
  - Cada camada tem uma responsabilidade, e a `DAOException` isola o SQL do resto da aplicação.
- **Consultas com JOIN devolvidas como DTOs.**
  - Pedidos chegam ao front já com o nome do cliente, os itens, o produto e o feirante, em uma única chamada.
- **Validação de dados no back-end.**
  - CPF com dígitos verificadores, formato de e-mail, tamanhos compatíveis com as colunas `VARCHAR` e status de pedido controlado.
  - Ex.: o comprador só pode cancelar um pedido enquanto ele está "Pendente".
- **Segurança básica de configuração.**
  - Credenciais do banco lidas de variáveis de ambiente (nunca no código).
  - `PreparedStatement` em todas as consultas, o que evita SQL Injection.
- **Trabalho em equipe com fluxo profissional de Git.**
  - Cada funcionalidade numa branch própria, integrada por Pull Request com revisão de código antes do merge.

---

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Back-end | Java 21, Spring Boot (Spring Web MVC), Maven |
| Banco de dados | PostgreSQL, JDBC, SQL (DDL com constraints, JOIN, GROUP BY, transações) |
| Front-end | HTML5, CSS3 e JavaScript puro (sem frameworks), consumindo a API com `fetch` |
| Ferramentas | Git e GitHub (branches + Pull Requests), StarUML (modelagem), pgAdmin |

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
    subgraph Navegador
        UI["Front-end<br/>HTML · CSS · JS"]
    end
    subgraph "API REST (Spring Boot)"
        C["Controller<br/>rotas /api/..."]
        S["Service<br/>regras de negócio<br/>e validações"]
        D["DAO<br/>SQL com JDBC"]
        F["ConexaoDB<br/>Connection Factory"]
    end
    DB[("PostgreSQL")]

    UI -- "JSON via fetch" --> C
    C --> S --> D
    D --> F --> DB
```

| Camada | Responsabilidade | Exemplo |
|---|---|---|
| **Controller** | Recebe as requisições HTTP, converte JSON ↔ objetos e escolhe o status HTTP de resposta | `PedidoController` |
| **Service** | Regras de negócio e validações, independentes de HTTP e de SQL | `PedidoService` valida as transições de status |
| **DAO** | Todo o SQL da aplicação, com `PreparedStatement`, `try-with-resources` e mapeamento `ResultSet` → objeto | `PedidoDAO.criarPedidoComItens()` |
| **ConexaoDB** | Fábrica de conexões (Connection Factory) que lê a URL, o usuário e a senha do ambiente | `ConexaoDB.getConnection()` |
| **Model / DTO** | Entidades que espelham as tabelas e objetos de resposta com dados de JOIN | `Pedido`, `PedidoDetalhadoDTO` |

**Por que JDBC e não JPA/Hibernate?** O objetivo do projeto era dominar a camada de banco: escrever e otimizar o SQL, controlar transações manualmente e tratar erros de constraint. Com um ORM, essas partes ficariam escondidas. O Spring Boot foi usado só para a camada web (rotas REST e JSON).

---

## 🗄️ Modelo de dados

```mermaid
erDiagram
    CLIENTE  ||--o{ PEDIDO      : faz
    PEDIDO   ||--|{ ITEM_PEDIDO : contem
    PRODUTO  ||--o{ ITEM_PEDIDO : "aparece em"
    FEIRANTE ||--o{ PRODUTO     : vende

    CLIENTE {
        varchar cpf PK
        varchar nome
        varchar email UK
        varchar telefone
        varchar senha_hash
    }
    FEIRANTE {
        varchar cpf PK
        varchar nome
        varchar email UK
        varchar telefone
        varchar senha_hash
    }
    PRODUTO {
        serial id_produto PK
        varchar nome
        decimal preco "CHECK > 0"
        varchar cpf_feirante FK
    }
    PEDIDO {
        serial id_pedido PK
        timestamp data_pedido
        varchar status
        decimal valor_total "CHECK >= 0"
        varchar cpf_cliente FK
    }
    ITEM_PEDIDO {
        serial id_pedido_produto PK
        decimal quantidade "CHECK > 0"
        decimal preco_unitario "CHECK > 0"
        int id_pedido FK
        int id_produto FK
    }
```

Decisões de modelagem:
- **`Item_Pedido.preco_unitario`** guarda o preço no momento da compra. Se o feirante mudar o preço depois, o histórico do pedido não muda.
- **`Quantidade DECIMAL(10,3)`** permite vender por peso (ex.: 1,250 kg de tomate).
- **Excluir um produto que já foi vendido é bloqueado** (`ON DELETE RESTRICT`), o que preserva o histórico de vendas. Já excluir um pedido remove os itens dele junto (`ON DELETE CASCADE`).

O script completo está em [`src/main/resources/db/popFood.sql`](src/main/resources/db/popFood.sql).

---

## 🔌 Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/login` | Entrar como comprador ou feirante com verificação BCrypt |
| `GET` `POST` | `/api/clientes` | Listar (ou buscar por `?email=`) / cadastrar cliente |
| `GET` `PUT` `DELETE` | `/api/clientes/{cpf}` | Consultar / atualizar / excluir cliente |
| `GET` `POST` | `/api/feirantes` | Listar (ou buscar por `?email=`) / cadastrar feirante |
| `GET` `PUT` `DELETE` | `/api/feirantes/{cpf}` | Consultar / atualizar / excluir feirante |
| `POST` | `/api/pedidos` | Fechar pedido com itens (transação) |
| `GET` | `/api/pedidos?cliente=` · `?feirante=` | Pedidos de um cliente ou recebidos por um feirante |
| `GET` | `/api/pedidos/{id}` | Detalhes do pedido com itens |
| `PATCH` | `/api/pedidos/{id}/status` | Avançar ou cancelar o pedido |
| `GET` `POST` `PUT` `DELETE` | `/api/produtos` · `/api/produtos/{id}` | CRUD de produtos |

Exemplo de erro de integridade tratado pela API:
```http
POST /api/clientes        (e-mail já cadastrado)
HTTP/1.1 409 Conflict
{ "message": "Este e-mail já está cadastrado." }
```

---

## ▶️ Como executar

**Pré-requisitos:** Java 21 e PostgreSQL. O Maven não precisa ser instalado, porque o projeto inclui o Maven Wrapper (`mvnw`).

1. **Crie o banco** `popfood` e rode o script:
   ```bash
   psql -U postgres -c "CREATE DATABASE popfood;"
   psql -U postgres -d popfood -f src/main/resources/db/popFood.sql
   ```
   Para um banco `popfood` já existente, execute apenas `src/main/resources/db/migracao_senhas.sql` para adicionar as colunas de senha. Contas anteriores e o feirante de catálogo ficam sem login até que tenham credenciais definidas. Novos cadastros exigem senha com pelo menos 4 caracteres (limite técnico do BCrypt: 72 bytes UTF-8). O hash nunca é devolvido pela API.

2. **Informe as credenciais** do seu PostgreSQL por variável de ambiente:
   ```powershell
   $env:DB_USER = "postgres"
   $env:DB_PASS = "sua_senha"
   # opcional: $env:DB_URL = "jdbc:postgresql://localhost:5432/popfood"
   ```
3. **Suba a aplicação:**
   ```powershell
   .\mvnw spring-boot:run        # Windows
   ./mvnw spring-boot:run        # Linux / macOS
   ```
4. Acesse **http://localhost:8080**. O mesmo servidor entrega o site e a API.

---

## 📁 Estrutura

```
src/main/
├── java/com/popFood/
│   ├── PopfoodApplication.java   # inicialização do Spring Boot
│   ├── controller/               # rotas REST e tratamento de erros HTTP
│   ├── service/                  # regras de negócio e validações
│   ├── dao/                      # SQL (JDBC) + DAOException + interface GenericDAO
│   ├── dto/                      # objetos de entrada/saída com dados de JOIN
│   ├── model/                    # entidades (Cliente, Feirante, Produto, Pedido, ItemPedido)
│   └── util/ConexaoDB.java       # connection factory (credenciais via ambiente)
└── resources/
    ├── application.properties    # porta e formato do JSON (snake_case)
    ├── db/popFood.sql            # criação do banco: tabelas, constraints e dados iniciais
    └── static/                   # front-end (páginas do comprador e do feirante)
```

---

## 👥 Equipe e responsabilidades

Cada parte foi desenvolvida numa branch própria e integrada por Pull Request, com revisão de código antes do merge.

**Emerson** ([@Emerson484](https://github.com/Emerson484)): banco de dados, arquitetura e integração
- Modelagem do banco: modelo conceitual (DER), modelo lógico e script SQL com chaves, constraints `CHECK` e regras de exclusão.
- Base do back-end: Spring Boot com Maven, padrão DAO com interface genérica (`GenericDAO<T, K>`), `DAOException` e a fábrica de conexões com credenciais por variável de ambiente.
- Organização do fluxo de Git da equipe (branches + Pull Requests) e revisão de cada PR antes do merge: compilação, conflitos e aderência ao padrão de camadas.
- Integração do front-end ao projeto Spring Boot, com o JSON padronizado em `snake_case`.

**Maicon** ([@maiconademariops](https://github.com/maiconademariops)): front-end
- Todas as telas do sistema em HTML, CSS e JavaScript puro: loja, carrinho e pedidos do comprador, e painel, produtos e pedidos do feirante.
- Camada de *services* em JavaScript preparada para a API, o que permitiu trocar os dados simulados pelas chamadas HTTP sem mexer nas telas.

**Watson** ([@watsonu](https://github.com/watsonu)): pedidos
- `PedidoDAO` e `ItemPedidoDAO`, com o fechamento do pedido numa transação atômica e o preço calculado no servidor.
- Consultas com JOIN devolvidas em DTOs (pedido com cliente, itens, produto e feirante) e fluxo de status do pedido.
- Integração da tela de pedidos com a API.

**Pablo** ([@PabloGomes04](https://github.com/PabloGomes04)): clientes, feirantes e login
- CRUD completo de clientes e feirantes (DAO, Service e Controller) e a rota de login.
- Validação de CPF (dígitos verificadores) e de e-mail, e tradução dos erros do PostgreSQL (SQLState) em respostas HTTP.
- Integração do cadastro e do login do site com a API.

**Juan** ([@JuanPS999](https://github.com/JuanPS999)): produtos
- CRUD completo de produtos (DAO, Service e Controller), com validação de preço e bloqueio da exclusão de produtos que já foram vendidos.
- Listagem de produtos com JOIN no feirante e totais de vendas, usada pela loja e pelo painel do feirante.
- Script SQL de carga do catálogo inicial de produtos.
- Integração das telas de produtos do site com a API.

---

## 🧭 Próximos passos

- Autorização dos endpoints com sessão de servidor ou token JWT, controle de permissões, limitação de tentativas e recuperação de senha. O login já verifica hash BCrypt, mas os endpoints ainda não são protegidos.
- Pool de conexões (HikariCP) no lugar de abrir uma conexão por operação.
- Testes automatizados dos DAOs e da API (JUnit + banco de teste).
- Paginação e filtros feitos no SQL para listas grandes.
