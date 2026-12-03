package com.popFood.service;

import com.popFood.dao.DAOException;
import com.popFood.dao.PedidoDAO;
import com.popFood.dto.CriarPedidoRequest;
import com.popFood.dto.ItemPedidoRequest;
import com.popFood.dto.PedidoDetalhadoDTO;
import com.popFood.model.ItemPedido;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class PedidoService {

    private static final Set<String> STATUS_VALIDOS = Set.of(
            "Pendente",
            "Confirmado",
            "Em preparo",
            "Pronto para retirada",
            "Entregue",
            "Cancelado"
    );

    private final PedidoDAO pedidoDAO;

    public PedidoService() {
        this.pedidoDAO = new PedidoDAO();
    }

    public PedidoService(PedidoDAO pedidoDAO) {
        this.pedidoDAO = pedidoDAO;
    }

    public PedidoDetalhadoDTO criarPedido(CriarPedidoRequest request) throws DAOException {
        if (request == null || request.getCpfCliente() == null || request.getCpfCliente().isBlank()) {
            throw new IllegalArgumentException("CPF do cliente é obrigatório.");
        }
        if (request.getItens() == null || request.getItens().isEmpty()) {
            throw new IllegalArgumentException("O pedido deve conter ao menos um item.");
        }

        List<ItemPedido> itens = new ArrayList<>();
        for (ItemPedidoRequest itemReq : request.getItens()) {
            if (itemReq == null || itemReq.getIdProduto() <= 0) {
                throw new IllegalArgumentException("Produto inválido no pedido.");
            }
            if (itemReq.getQuantidade() == null || itemReq.getQuantidade().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Quantidade deve ser maior que zero.");
            }
            ItemPedido item = new ItemPedido();
            item.setIdProduto(itemReq.getIdProduto());
            item.setQuantidade(itemReq.getQuantidade());
            itens.add(item);
        }

        int idPedido = pedidoDAO.criarPedidoComItens(request.getCpfCliente().trim(), itens);
        return pedidoDAO.buscarDetalhadoPorId(idPedido);
    }

    public List<PedidoDetalhadoDTO> listarTodos() throws DAOException {
        return pedidoDAO.listarTodosDetalhados();
    }

    public List<PedidoDetalhadoDTO> listarPorCliente(String cpfCliente) throws DAOException {
        if (cpfCliente == null || cpfCliente.isBlank()) {
            throw new IllegalArgumentException("CPF do cliente é obrigatório.");
        }
        return pedidoDAO.listarDetalhadosPorCliente(cpfCliente.trim());
    }

    public List<PedidoDetalhadoDTO> listarPorFeirante(String cpfFeirante) throws DAOException {
        if (cpfFeirante == null || cpfFeirante.isBlank()) {
            throw new IllegalArgumentException("CPF do feirante é obrigatório.");
        }
        return pedidoDAO.listarDetalhadosPorFeirante(cpfFeirante.trim());
    }

    public PedidoDetalhadoDTO buscarPorId(int idPedido) throws DAOException {
        if (idPedido <= 0) {
            throw new IllegalArgumentException("ID do pedido inválido.");
        }
        return pedidoDAO.buscarDetalhadoPorId(idPedido);
    }

    public PedidoDetalhadoDTO atualizarStatus(int idPedido, String novoStatus, String cpfClienteSolicitante)
            throws DAOException {
        if (idPedido <= 0) {
            throw new IllegalArgumentException("ID do pedido inválido.");
        }
        if (novoStatus == null || !STATUS_VALIDOS.contains(novoStatus.trim())) {
            throw new IllegalArgumentException("Status inválido.");
        }

        String statusNormalizado = novoStatus.trim();
        PedidoDetalhadoDTO atual = pedidoDAO.buscarDetalhadoPorId(idPedido);
        if (atual == null) {
            return null;
        }

        if (cpfClienteSolicitante != null && !cpfClienteSolicitante.isBlank()) {
            if (!cpfClienteSolicitante.trim().equals(atual.getCpfCliente())) {
                return null;
            }
            if (!"Cancelado".equals(statusNormalizado) || !"Pendente".equals(atual.getStatus())) {
                throw new IllegalArgumentException("Só é possível cancelar pedidos pendentes.");
            }
        }

        pedidoDAO.atualizarStatus(idPedido, statusNormalizado);
        return pedidoDAO.buscarDetalhadoPorId(idPedido);
    }
}
