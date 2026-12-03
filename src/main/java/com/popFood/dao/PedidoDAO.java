package com.popFood.dao;

import com.popFood.dto.ClienteResumoDTO;
import com.popFood.dto.ItemPedidoDetalhadoDTO;
import com.popFood.dto.PedidoDetalhadoDTO;
import com.popFood.model.ItemPedido;
import com.popFood.model.Pedido;
import com.popFood.util.ConexaoDB;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class PedidoDAO implements GenericDAO<Pedido, Integer> {

    private static final String SELECT_PEDIDO_COM_CLIENTE =
            "SELECT p.id_pedido, p.data_pedido, p.status, p.valor_total, p.cpf_cliente, "
            + "c.nome AS cliente_nome, c.email AS cliente_email, c.telefone AS cliente_telefone "
            + "FROM Pedido p "
            + "LEFT JOIN Cliente c ON c.cpf = p.cpf_cliente ";

    private final ItemPedidoDAO itemPedidoDAO;

    public PedidoDAO() {
        this.itemPedidoDAO = new ItemPedidoDAO();
    }

    public PedidoDAO(ItemPedidoDAO itemPedidoDAO) {
        this.itemPedidoDAO = itemPedidoDAO;
    }

    @Override
    public boolean inserir(Pedido pedido) throws DAOException {
        String sql = "INSERT INTO Pedido (data_pedido, status, valor_total, cpf_cliente) VALUES (?, ?, ?, ?)";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            LocalDateTime data = pedido.getDataPedido() != null ? pedido.getDataPedido() : LocalDateTime.now();
            ps.setTimestamp(1, Timestamp.valueOf(data));
            ps.setString(2, pedido.getStatus());
            ps.setBigDecimal(3, pedido.getValorTotal());
            ps.setString(4, pedido.getCpfCliente());

            int linhas = ps.executeUpdate();
            if (linhas > 0) {
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        pedido.setIdPedido(keys.getInt(1));
                    }
                }
                return true;
            }
            return false;
        } catch (SQLException e) {
            throw new DAOException("Erro ao inserir pedido.", e);
        }
    }

    @Override
    public List<Pedido> listarTodos() throws DAOException {
        String sql = "SELECT id_pedido, data_pedido, status, valor_total, cpf_cliente "
                + "FROM Pedido ORDER BY data_pedido DESC, id_pedido DESC";
        List<Pedido> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapear(rs));
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar pedidos.", e);
        }
    }

    @Override
    public Pedido buscarPorId(Integer id) throws DAOException {
        if (id == null) {
            return null;
        }
        String sql = "SELECT id_pedido, data_pedido, status, valor_total, cpf_cliente "
                + "FROM Pedido WHERE id_pedido = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao buscar pedido por ID.", e);
        }
    }

    @Override
    public boolean atualizar(Pedido pedido) throws DAOException {
        String sql = "UPDATE Pedido SET data_pedido = ?, status = ?, valor_total = ?, cpf_cliente = ? "
                + "WHERE id_pedido = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            LocalDateTime data = pedido.getDataPedido() != null ? pedido.getDataPedido() : LocalDateTime.now();
            ps.setTimestamp(1, Timestamp.valueOf(data));
            ps.setString(2, pedido.getStatus());
            ps.setBigDecimal(3, pedido.getValorTotal());
            ps.setString(4, pedido.getCpfCliente());
            ps.setInt(5, pedido.getIdPedido());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao atualizar pedido.", e);
        }
    }

    @Override
    public boolean deletar(Integer id) throws DAOException {
        if (id == null) {
            return false;
        }
        String sql = "DELETE FROM Pedido WHERE id_pedido = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao deletar pedido.", e);
        }
    }

    /**
     * Cria o Pedido e seus Item_Pedido em uma única transação atômica.
     * Preços são sempre consultados do banco para garantir integridade do valor total.
     */
    public int criarPedidoComItens(String cpfCliente, List<ItemPedido> itensSolicitados) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection()) {
            conn.setAutoCommit(false);
            try {
                if (!clienteExiste(cpfCliente, conn)) {
                    throw new IllegalArgumentException("Cliente inválido.");
                }

                BigDecimal valorTotal = BigDecimal.ZERO;
                List<ItemPedido> itensPreparados = new ArrayList<>();

                for (ItemPedido solicitado : itensSolicitados) {
                    BigDecimal precoAtual = buscarPrecoProduto(solicitado.getIdProduto(), conn);
                    if (precoAtual == null) {
                        throw new IllegalArgumentException(
                                "Produto indisponível ou não encontrado (ID: " + solicitado.getIdProduto() + ").");
                    }

                    BigDecimal quantidade = solicitado.getQuantidade().setScale(3, RoundingMode.HALF_UP);
                    BigDecimal precoUnitario = precoAtual.setScale(2, RoundingMode.HALF_UP);
                    valorTotal = valorTotal.add(quantidade.multiply(precoUnitario));

                    ItemPedido item = new ItemPedido();
                    item.setIdProduto(solicitado.getIdProduto());
                    item.setQuantidade(quantidade);
                    item.setPrecoUnitario(precoUnitario);
                    itensPreparados.add(item);
                }

                valorTotal = valorTotal.setScale(2, RoundingMode.HALF_UP);
                int idPedido = inserirCabecalhoPedido(cpfCliente, valorTotal, conn);

                for (ItemPedido item : itensPreparados) {
                    item.setIdPedido(idPedido);
                    itemPedidoDAO.inserir(item, conn);
                }

                conn.commit();
                return idPedido;
            } catch (IllegalArgumentException e) {
                executarRollback(conn);
                throw e;
            } catch (DAOException e) {
                executarRollback(conn);
                throw e;
            } catch (SQLException e) {
                executarRollback(conn);
                throw new DAOException("Erro ao criar pedido com itens.", e);
            } catch (RuntimeException e) {
                executarRollback(conn);
                throw new DAOException("Erro inesperado ao criar pedido.", e);
            } finally {
                restaurarAutoCommit(conn);
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao gerenciar conexão da transação do pedido.", e);
        }
    }

    public PedidoDetalhadoDTO buscarDetalhadoPorId(int idPedido) throws DAOException {
        String sql = SELECT_PEDIDO_COM_CLIENTE + "WHERE p.id_pedido = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, idPedido);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapearDetalhado(rs, conn) : null;
            }
        } catch (SQLException e) {
            throw new DAOException("Erro ao buscar detalhes do pedido " + idPedido + ".", e);
        }
    }

    public List<PedidoDetalhadoDTO> listarTodosDetalhados() throws DAOException {
        String sql = SELECT_PEDIDO_COM_CLIENTE + "ORDER BY p.data_pedido DESC, p.id_pedido DESC";
        List<PedidoDetalhadoDTO> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapearDetalhado(rs, conn));
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar pedidos detalhados.", e);
        }
    }

    public List<PedidoDetalhadoDTO> listarDetalhadosPorCliente(String cpfCliente) throws DAOException {
        String sql = SELECT_PEDIDO_COM_CLIENTE
                + "WHERE p.cpf_cliente = ? "
                + "ORDER BY p.data_pedido DESC, p.id_pedido DESC";
        List<PedidoDetalhadoDTO> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cpfCliente);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapearDetalhado(rs, conn));
                }
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar pedidos do cliente.", e);
        }
    }

    public List<PedidoDetalhadoDTO> listarDetalhadosPorFeirante(String cpfFeirante) throws DAOException {
        String sql = SELECT_PEDIDO_COM_CLIENTE
                + "WHERE EXISTS ("
                + "  SELECT 1 FROM Item_Pedido ip "
                + "  JOIN Produto pr ON pr.id_produto = ip.id_produto "
                + "  WHERE ip.id_pedido = p.id_pedido AND pr.cpf_feirante = ?"
                + ") "
                + "ORDER BY p.data_pedido DESC, p.id_pedido DESC";

        List<PedidoDetalhadoDTO> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cpfFeirante);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    PedidoDetalhadoDTO pedido = mapearDetalhado(rs, conn);
                    preencherVisaoFeirante(pedido, cpfFeirante);
                    lista.add(pedido);
                }
            }
            return lista;
        } catch (SQLException e) {
            throw new DAOException("Erro ao listar pedidos do feirante.", e);
        }
    }

    public boolean atualizarStatus(int idPedido, String novoStatus) throws DAOException {
        String sql = "UPDATE Pedido SET status = ? WHERE id_pedido = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, novoStatus);
            ps.setInt(2, idPedido);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DAOException("Erro ao atualizar status do pedido " + idPedido + ".", e);
        }
    }

    private boolean clienteExiste(String cpfCliente, Connection conn) throws SQLException {
        String sql = "SELECT 1 FROM Cliente WHERE cpf = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cpfCliente);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    private BigDecimal buscarPrecoProduto(int idProduto, Connection conn) throws SQLException {
        String sql = "SELECT preco FROM Produto WHERE id_produto = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, idProduto);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getBigDecimal("preco") : null;
            }
        }
    }

    private int inserirCabecalhoPedido(String cpfCliente, BigDecimal valorTotal, Connection conn) throws SQLException, DAOException {
        String sql = "INSERT INTO Pedido (data_pedido, status, valor_total, cpf_cliente) VALUES (?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setTimestamp(1, Timestamp.valueOf(LocalDateTime.now()));
            ps.setString(2, "Pendente");
            ps.setBigDecimal(3, valorTotal);
            ps.setString(4, cpfCliente);
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getInt(1);
                }
            }
            throw new DAOException("Falha ao recuperar o ID gerado para o pedido.");
        }
    }

    private void preencherVisaoFeirante(PedidoDetalhadoDTO pedido, String cpfFeirante) {
        List<ItemPedidoDetalhadoDTO> itensFeirante = new ArrayList<>();
        BigDecimal subtotalFeirante = BigDecimal.ZERO;

        for (ItemPedidoDetalhadoDTO item : pedido.getItens()) {
            if (cpfFeirante.equals(item.getCpfFeirante())) {
                itensFeirante.add(item);
                if (item.getSubtotal() != null) {
                    subtotalFeirante = subtotalFeirante.add(item.getSubtotal());
                }
            }
        }

        pedido.setItensFeirante(itensFeirante);
        pedido.setSubtotalFeirante(subtotalFeirante.setScale(2, RoundingMode.HALF_UP));
    }

    private Pedido mapear(ResultSet rs) throws SQLException {
        Pedido pedido = new Pedido();
        pedido.setIdPedido(rs.getInt("id_pedido"));
        Timestamp data = rs.getTimestamp("data_pedido");
        pedido.setDataPedido(data != null ? data.toLocalDateTime() : null);
        pedido.setStatus(rs.getString("status"));
        pedido.setValorTotal(rs.getBigDecimal("valor_total"));
        pedido.setCpfCliente(rs.getString("cpf_cliente"));
        return pedido;
    }

    private PedidoDetalhadoDTO mapearDetalhado(ResultSet rs, Connection conn) throws SQLException, DAOException {
        PedidoDetalhadoDTO dto = new PedidoDetalhadoDTO();
        int idPedido = rs.getInt("id_pedido");
        Timestamp data = rs.getTimestamp("data_pedido");

        dto.setIdPedido(idPedido);
        dto.setDataPedido(data != null ? data.toLocalDateTime() : null);
        dto.setStatus(rs.getString("status"));
        dto.setValorTotal(rs.getBigDecimal("valor_total"));

        String cpfCliente = rs.getString("cpf_cliente");
        dto.setCpfCliente(cpfCliente);

        String clienteNome = rs.getString("cliente_nome");
        if (clienteNome != null) {
            dto.setCliente(new ClienteResumoDTO(
                    cpfCliente,
                    clienteNome,
                    rs.getString("cliente_email"),
                    rs.getString("cliente_telefone")
            ));
        }

        dto.setItens(itemPedidoDAO.listarDetalhadosPorPedido(idPedido, conn));
        return dto;
    }

    private void executarRollback(Connection conn) {
        try {
            conn.rollback();
        } catch (SQLException ignored) {
            // Exceção original da transação será relançada pelo chamador
        }
    }

    private void restaurarAutoCommit(Connection conn) {
        try {
            conn.setAutoCommit(true);
        } catch (SQLException ignored) {
            // Conexão será encerrada logo em seguida pelo try-with-resources
        }
    }
}
