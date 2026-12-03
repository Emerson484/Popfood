package com.popFood.dao;

import com.popFood.model.Produto;
import com.popFood.util.ConexaoDB;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ProdutoDAO implements GenericDAO<Produto, Integer> {

    private static final String SELECT_ALL = "SELECT id_produto, nome, preco, cpf_feirante FROM Produto ORDER BY nome";
    private static final String SELECT_BY_ID = "SELECT id_produto, nome, preco, cpf_feirante FROM Produto WHERE id_produto = ?";
    private static final String INSERT = "INSERT INTO Produto (nome, preco, cpf_feirante) VALUES (?, ?, ?)";
    private static final String UPDATE = "UPDATE Produto SET nome = ?, preco = ?, cpf_feirante = ? WHERE id_produto = ?";
    private static final String DELETE = "DELETE FROM Produto WHERE id_produto = ?";

    // Constraint específica que impede exclusão de produto com vendas
    private static final String FK_CONSTRAINT_ITEM_PEDIDO_PRODUTO = "fk_item_pedido_produto";

    @Override
    public boolean inserir(Produto produto) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(INSERT, java.sql.Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, produto.getNome());
            ps.setBigDecimal(2, produto.getPreco());
            ps.setString(3, produto.getCpfFeirante());

            int linhas = ps.executeUpdate();
            if (linhas > 0) {
                try (ResultSet rs = ps.getGeneratedKeys()) {
                    if (rs.next()) {
                        produto.setIdProduto(rs.getInt(1));
                    }
                }
                return true;
            }
            return false;
        } catch (DAOException e) {
            throw e;
        } catch (SQLException e) {
            throw new DAOException("Erro ao inserir produto: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Produto> listarTodos() throws DAOException {
        List<Produto> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(SELECT_ALL);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Produto p = new Produto();
                p.setIdProduto(rs.getInt("id_produto"));
                p.setNome(rs.getString("nome"));
                p.setPreco(rs.getBigDecimal("preco"));
                p.setCpfFeirante(rs.getString("cpf_feirante"));
                lista.add(p);
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar produtos: " + e.getMessage(), e);
        }
        return lista;
    }

    @Override
    public Produto buscarPorId(Integer id) throws DAOException {
        if (id == null) {
            return null;
        }
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(SELECT_BY_ID)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    Produto p = new Produto();
                    p.setIdProduto(rs.getInt("id_produto"));
                    p.setNome(rs.getString("nome"));
                    p.setPreco(rs.getBigDecimal("preco"));
                    p.setCpfFeirante(rs.getString("cpf_feirante"));
                    return p;
                }
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao buscar produto por ID: " + e.getMessage(), e);
        }
        return null;
    }

    @Override
    public boolean atualizar(Produto produto) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(UPDATE)) {
            ps.setString(1, produto.getNome());
            ps.setBigDecimal(2, produto.getPreco());
            ps.setString(3, produto.getCpfFeirante());
            ps.setInt(4, produto.getIdProduto());

            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao atualizar produto: " + e.getMessage(), e);
        }
    }

    /**
     * Verifica se o produto possui registros em Item_Pedido.
     * Retorna true se houver vendas (impede exclusão).
     */
    public boolean produtoPossuiVendas(int idProduto) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection()) {
            String sql = "SELECT COUNT(*) FROM Item_Pedido WHERE id_produto = ?";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setInt(1, idProduto);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        int count = rs.getInt(1);
                        return count > 0;
                    }
                }
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao verificar se produto possui vendas.", e);
        }
        return false;
    }

    @Override
    public boolean deletar(Integer id) throws DAOException {
        if (id == null) {
            return false;
        }

        // Primeiro, verificar se o produto possui vendas (consulta ao banco)
        try {
            boolean temVendas = produtoPossuiVendas(id);
            if (temVendas) {
                throw new DAOException(
                    "Não é possível excluir produto com histórico de vendas. " +
                    "A constraint '" + FK_CONSTRAINT_ITEM_PEDIDO_PRODUTO + "' (ON DELETE RESTRICT) impede a exclusão " +
                    "pois este produto possui registros na tabela Item_Pedido."
                );
            }
        } catch (DAOException e) {
            // Se erro na verificação, relança
            throw e;
        } catch (Exception e) {
            // Erro inesperado na verificação, trata como erro interno
            throw new DAOException("Erro ao verificar restrição de exclusão do produto.", e);
        }

        // Agora tentar o DELETE real
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(DELETE)) {
            ps.setInt(1, id);
            int linhas = ps.executeUpdate();

            if (linhas > 0) {
                return true;
            }

            // Se o DELETE falhou no banco (ex: corrida de outra transação ou constraint triggers)
            String sqlState = null;
            try {
                // Tentar capturar o SQLState do erro já lancado ou re-executar
                // Nota: ja verificamos possuiVendas acima, mas FK RESTRICT pode disparar de qualquer forma
                // Vamos capturar SQLException se ocorrer durante executeUpdate
                // Como ja verificamos, aqui tentamos apenas retornar o resultado
                return false;
            } catch (SQLException sqle) {
                // Capturar o SQLState específico para diferenciar constraint de FK de outras violações
                sqlState = sqle.getSQLState();

                // A constraint fk_item_pedido_produto tem SQLState 23503 (foreign key violation)
                if ("23503".equals(sqlState)) {
                    // Verificar se é especifica fk_item_pedido_produto ou uma FK geral
                    // Para diferenciarmos, podemos tentar obter o nome da constraint da excecao
                    String constraintName = null;
                    try {
                        // Alguns drivers PostgreSQL fornecem o nome da constraint na mensagem
                        constraintName = sqle.getMessage();
                        // Extrair nome da constraint se estiver na mensagem
                        if (constraintName != null && constraintName.contains("FK")) {
                            // O driver pode vir com mensagens variadas; tentamos identificar
                        }
                    } catch (Exception ex) {
                        // Ignore - nao conseguimos extrair o nome
                    }

                    // Se tivermos certeza que e a constraint esperada, mensagem especifica
                    // Caso contrario, mensagem genérica
                    throw new DAOException(
                        "Não é possível excluir produto com histórico de vendas. " +
                        "A constraint '" + FK_CONSTRAINT_ITEM_PEDIDO_PRODUTO + "' (ON DELETE RESTRICT) do banco de dados impede a exclusão " +
                        "pois este produto possui itens em pedidos (histórico de vendas). " +
                        "Remova os pedidos associados antes de tentar excluir novamente.",
                        sqle
                    );
                }

                // Outras violações de FK recebem tratamento genérico
                throw new DAOException("Erro de integridade referencial ao excluir produto. " +
                    "Verifique se não existem dependências. Detalhe: " + sqle.getMessage(), sqle);
            }
            return false;

        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro inesperado ao excluir produto.", e);
        }
    }
}