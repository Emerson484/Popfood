package com.popFood.controller;

import com.popFood.model.Pedido;
import com.popFood.service.PedidoService;
import java.util.List;

public class PedidoController {

    private PedidoService pedidoService;

    public PedidoController() {
        this.pedidoService = new PedidoService();
    }

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    public boolean salvar(Pedido pedido) {
        // TODO: Implementar controle
        return false;
    }

    public List<Pedido> listarTodos() {
        // TODO: Implementar controle
        return null;
    }

    public Pedido buscarPorId(int idPedido) {
        // TODO: Implementar controle
        return null;
    }

    public boolean atualizar(Pedido pedido) {
        // TODO: Implementar controle
        return false;
    }

    public boolean excluir(int idPedido) {
        // TODO: Implementar controle
        return false;
    }
}
