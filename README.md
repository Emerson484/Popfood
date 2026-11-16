# popFood — Sistema de Gestão de Feira

Aplicação desktop desenvolvida em Java para o gerenciamento de clientes, feirantes, produtos e pedidos de uma feira livre / mercadinho local, integrada ao banco de dados PostgreSQL.

Projeto desenvolvido para a disciplina de **Banco de Dados I (BD1)**.

---

## Tecnologias Utilizadas

- **Linguagem:** Java (JDK 21+)
- **Interface Gráfica:** Java Swing
- **Banco de Dados:** PostgreSQL
- **Arquitetura:** MVC + Service / DAO

---

## Estrutura do Projeto

O código-fonte está organizado dentro de `src/main/java/com/popFood/`:

- **`model/`** — Entidades do sistema (`Cliente`, `Feirante`, `Produto`, `Pedido`, `ItemPedido`).
- **`dao/`** — Camada de acesso a dados e comandos SQL (JDBC).
- **`service/`** — Camada de regras de negócio e validações.
- **`controller/`** — Intermediação entre a interface gráfica e os serviços.
- **`view/`** — Telas do sistema em Java Swing (`TelaPrincipal`).
- **`util/`** — Configurações auxiliares e conexão com o banco (`ConexaoDB`).
- **`Main.java`** — Ponto de entrada para iniciar a aplicação.

---

## Status Atual

- [x] Modelagem do banco de dados (DER, Modelo Lógico e Script SQL)
- [x] Estrutura base da arquitetura MVC + Service/DAO
- [x] Layout inicial da interface gráfica (`TelaPrincipal`)
- [ ] Conexão JDBC com PostgreSQL (`ConexaoDB`)
- [ ] Implementação das operações CRUD nos DAOs
- [ ] Integração dos eventos da tela com os Controllers

---

## Como Executar

1. Clone este repositório:
   ```bash
   git clone <url-do-repositorio>
