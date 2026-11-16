package com.popFood.service;

import com.popFood.dao.PedidoDAO;
import com.popFood.model.Pedido;
import java.util.List;

public class PedidoService {

    private PedidoDAO pedidoDAO;

    public PedidoService() {
        this.pedidoDAO = new PedidoDAO();
    }

    public PedidoService(PedidoDAO pedidoDAO) {
        this.pedidoDAO = pedidoDAO;
    }

    public boolean inserir(Pedido pedido) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public List<Pedido> listarTodos() {
        // TODO: Implementar regras de negócio
        return null;
    }

    public Pedido buscarPorId(int idPedido) {
        // TODO: Implementar regras de negócio
        return null;
    }

    public boolean atualizar(Pedido pedido) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public boolean deletar(int idPedido) {
        // TODO: Implementar regras de negócio
        return false;
    }
}
