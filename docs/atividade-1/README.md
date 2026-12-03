# Atividade 1 — Modelagem do banco de dados (PopFood)

Entrega da Atividade 1 da disciplina de Banco de Dados: modelo de classes, DER,
modelo relacional e banco criado no PostgreSQL.

| Arquivo | O que é | Como abrir |
|---|---|---|
| `modelo-conceitual-DER.pdf` | Modelo conceitual (DER) | Qualquer leitor de PDF |
| `modelo-logico-relacional.pdf` | Modelo lógico (relacional) | Qualquer leitor de PDF |
| `PopFood_DER.mdj` | Arquivo-fonte do DER | StarUML |
| `popFood_diagrama_de_classes.mdj` | Diagrama de classes | StarUML |

## Tabelas

- **Cliente** (CPF, Nome, Email, Telefone)
- **Feirante** (CPF, Nome, Email, Telefone)
- **Produto** (ID_Produto, Nome, Preco, CPF_Feirante → Feirante)
- **Pedido** (ID_Pedido, Data_Pedido, Status, Valor_Total, CPF_Cliente → Cliente)
- **Item_Pedido** (ID_Pedido_Produto, Quantidade, Preco_Unitario, ID_Pedido → Pedido, ID_Produto → Produto)

O script de criação do banco fica em `src/main/resources/db/`.
