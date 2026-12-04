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
import java.util.LinkedHashMap;
import java.util.Map;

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
     * Lista produtos com filtro opcional por CPF do feirante,
     * incluindo nome do feirante e totais de vendidos/receita via aggregation.
     * Usa subqueries para evitar multiplicação de linhas por JOIN.
     * Produtos sem vendas aparecem com totais zerados.
     */
    public List<Map<String, Object>> listarComFiltroFeirante(String cpfFeirante) throws DAOException {
        List<Map<String, Object>> resultado = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection()) {
            // Base do produto
            String sqlBase = "SELECT p.id_produto, p.nome, p.preco, p.cpf_feirante ";
            // Subquery para nome do feirante
            String sqlFeirante = ", (SELECT f.nome FROM Feirante f WHERE f.cpf = p.cpf_feirante) AS feirante_nome ";
            // Subquery para totais de vendas
            String sqlVendas = ", ";
            sqlVendas += "(SELECT SUM(i.quantidade) FROM Item_Pedido i JOIN Pedido pe ON pe.id_pedido = i.id_pedido "
                       + "WHERE i.id_produto = p.id_produto AND pe.status <> 'Cancelado') AS quant_vendidos ";
            sqlVendas += ", (SELECT SUM(i.quantidade * i.preco_unitario) FROM Item_Pedido i JOIN Pedido pe ON pe.id_pedido = i.id_pedido "
                       + "WHERE i.id_produto = p.id_produto AND pe.status <> 'Cancelado') AS receita ";

            String sql = sqlBase + sqlFeirante + sqlVendas +
                    "FROM Produto p " +
                    (cpfFeirante != null && !cpfFeirante.isEmpty() ?
                            "WHERE p.cpf_feirante = ? " : "") +
                    "ORDER BY p.nome";

            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                int idx = 1;
                if (cpfFeirante != null && !cpfFeirante.isEmpty()) {
                    ps.setString(idx, cpfFeirante);
                    idx++;
                }
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> mapa = new LinkedHashMap<>();
                        mapa.put("id_produto", rs.getInt("id_produto"));
                        mapa.put("nome", rs.getString("nome"));
                        mapa.put("preco", rs.getBigDecimal("preco"));
                        mapa.put("cpf_feirante", rs.getString("cpf_feirante"));
                        mapa.put("feirante_nome", rs.getString("feirante_nome"));
                        // Vendidos pode ser null se não houver vendas
                        Object vendidos = rs.getObject("quant_vendidos");
                        mapa.put("vendidos", vendidos != null ? vendidos : 0);
                        Object receita = rs.getObject("receita");
                        mapa.put("receita", receita != null ? receita : BigDecimal.ZERO);
                        resultado.add(mapa);
                    }
                }
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar produtos com filtro de feirante: " + e.getMessage(), e);
        }
        return resultado;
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

    /**
     * Deleta o produto pelo ID diretamente no banco de dados.
     * A constraint ON DELETE RESTRICT da FK impedirá a exclusão se houver
     * registros dependentes na tabela Item_Pedido.
     * Em caso de violação de constraint foreign key (SQLState 23503),
     * lançará DAOException com mensagem amigável para produto associado a vendas.
     */
    @Override
    public boolean deletar(Integer id) throws DAOException {
        if (id == null) {
            throw new DAOException("ID do produto é nulo.");
        }

        // Tenta executar o DELETE diretamente.
        // A constraint ON DELETE RESTRICT da FK impedirá a exclusão
        // se houver registros dependentes na tabela Item_Pedido.
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(DELETE)) {
            ps.setInt(1, id);
            int linhas = ps.executeUpdate();
            return linhas > 0;

        } catch (SQLException e) {
            // A constraint foreign key tem SQLState 23503 (foreign key violation)
            if ("23503".equals(e.getSQLState())) {
                throw new DAOException(
                    "Não é possível excluir este produto. " +
                    "A constraint do banco de dados (ON DELETE RESTRICT) impede a exclusão " +
                    "pois este produto possui itens em pedidos (histórico de vendas). " +
                    "Remova os pedidos associados antes de tentar excluir novamente.",
                    e
                );
            }

            // Outras violações de FK recebem tratamento genérico
            throw new DAOException("Erro de integridade referencial ao excluir produto. " +
                "Verifique se não existem dependências. Detalhe: " + e.getMessage(), e);
        }
    }
}