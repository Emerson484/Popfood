package com.popFood.dao;

import com.popFood.dto.ItemPedidoDetalhadoDTO;
import com.popFood.model.ItemPedido;
import com.popFood.util.ConexaoDB;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class ItemPedidoDAO implements GenericDAO<ItemPedido, Integer> {

    @Override
    public boolean inserir(ItemPedido item) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection()) {
            return inserir(item, conn);
        } catch (SQLException e) {
            throw new DAOException("Erro ao inserir item do pedido.", e);
        }
    }

    // Reutiliza a mesma Connection para manter a atomicidade da transação do pedido
    public boolean inserir(ItemPedido item, Connection conn) throws DAOException {
        String sql = "INSERT INTO Item_Pedido (quantidade, preco_unitario, id_pedido, id_produto) VALUES (?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setBigDecimal(1, item.getQuantidade());
            ps.setBigDecimal(2, item.getPrecoUnitario());
            ps.setInt(3, item.getIdPedido());
            ps.setInt(4, item.getIdProduto());

            int linhas = ps.executeUpdate();
            if (linhas > 0) {
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        item.setIdPedidoProduto(keys.getInt(1));
                    }
                }
                return true;
            }
            return false;
        } catch (SQLException e) {
            throw new DAOException("Erro ao inserir item do pedido.", e);
        }
    }

    @Override
    public List<ItemPedido> listarTodos() throws DAOException {
        String sql = "SELECT id_pedido_produto, quantidade, preco_unitario, id_pedido, id_produto "
                + "FROM Item_Pedido ORDER BY id_pedido_produto";
        List<ItemPedido> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapear(rs));
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar itens de pedido.", e);
        }
    }

    @Override
    public ItemPedido buscarPorId(Integer id) throws DAOException {
        if (id == null) {
            return null;
        }
        String sql = "SELECT id_pedido_produto, quantidade, preco_unitario, id_pedido, id_produto "
                + "FROM Item_Pedido WHERE id_pedido_produto = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao buscar item do pedido por ID.", e);
        }
    }

    @Override
    public boolean atualizar(ItemPedido item) throws DAOException {
        String sql = "UPDATE Item_Pedido SET quantidade = ?, preco_unitario = ?, id_pedido = ?, id_produto = ? "
                + "WHERE id_pedido_produto = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBigDecimal(1, item.getQuantidade());
            ps.setBigDecimal(2, item.getPrecoUnitario());
            ps.setInt(3, item.getIdPedido());
            ps.setInt(4, item.getIdProduto());
            ps.setInt(5, item.getIdPedidoProduto());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao atualizar item do pedido.", e);
        }
    }

    @Override
    public boolean deletar(Integer id) throws DAOException {
        if (id == null) {
            return false;
        }
        String sql = "DELETE FROM Item_Pedido WHERE id_pedido_produto = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao excluir item do pedido.", e);
        }
    }

    public List<ItemPedido> listarPorPedido(int idPedido) throws DAOException {
        String sql = "SELECT id_pedido_produto, quantidade, preco_unitario, id_pedido, id_produto "
                + "FROM Item_Pedido WHERE id_pedido = ? ORDER BY id_pedido_produto";
        List<ItemPedido> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, idPedido);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapear(rs));
                }
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar itens do pedido " + idPedido + ".", e);
        }
    }

    public List<ItemPedidoDetalhadoDTO> listarDetalhadosPorPedido(int idPedido) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection()) {
            return listarDetalhadosPorPedido(idPedido, conn);
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar itens detalhados do pedido " + idPedido + ".", e);
        }
    }

    public List<ItemPedidoDetalhadoDTO> listarDetalhadosPorPedido(int idPedido, Connection conn) throws DAOException {
        String sql = "SELECT ip.id_pedido_produto, ip.id_pedido, ip.id_produto, ip.quantidade, ip.preco_unitario, "
                + "COALESCE(p.nome, 'Produto removido') AS produto_nome, "
                + "p.cpf_feirante, "
                + "COALESCE(f.nome, 'PopFood') AS feirante_nome "
                + "FROM Item_Pedido ip "
                + "LEFT JOIN Produto p ON p.id_produto = ip.id_produto "
                + "LEFT JOIN Feirante f ON f.cpf = p.cpf_feirante "
                + "WHERE ip.id_pedido = ? "
                + "ORDER BY ip.id_pedido_produto";

        List<ItemPedidoDetalhadoDTO> itens = new ArrayList<>();
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, idPedido);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    itens.add(mapearDetalhado(rs));
                }
            }
            return itens;
        } catch (SQLException e) {
            throw new DAOException("Erro ao consultar itens detalhados do pedido " + idPedido + ".", e);
        }
    }

    private ItemPedido mapear(ResultSet rs) throws SQLException {
        ItemPedido item = new ItemPedido();
        item.setIdPedidoProduto(rs.getInt("id_pedido_produto"));
        item.setQuantidade(rs.getBigDecimal("quantidade"));
        item.setPrecoUnitario(rs.getBigDecimal("preco_unitario"));
        item.setIdPedido(rs.getInt("id_pedido"));
        item.setIdProduto(rs.getInt("id_produto"));
        return item;
    }

    private ItemPedidoDetalhadoDTO mapearDetalhado(ResultSet rs) throws SQLException {
        ItemPedidoDetalhadoDTO dto = new ItemPedidoDetalhadoDTO();
        BigDecimal quantidade = rs.getBigDecimal("quantidade");
        BigDecimal precoUnitario = rs.getBigDecimal("preco_unitario");
        BigDecimal subtotal = quantidade.multiply(precoUnitario).setScale(2, RoundingMode.HALF_UP);

        dto.setIdPedidoProduto(rs.getInt("id_pedido_produto"));
        dto.setIdPedido(rs.getInt("id_pedido"));
        dto.setIdProduto(rs.getInt("id_produto"));
        dto.setProdutoNome(rs.getString("produto_nome"));
        dto.setQuantidade(quantidade);
        dto.setPrecoUnitario(precoUnitario);
        dto.setSubtotal(subtotal);
        dto.setCpfFeirante(rs.getString("cpf_feirante"));
        dto.setFeiranteNome(rs.getString("feirante_nome"));
        return dto;
    }
}
