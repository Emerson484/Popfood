package com.popFood.controller;

import com.popFood.model.ItemPedido;
import com.popFood.service.ItemPedidoService;
import java.util.List;

public class ItemPedidoController {

    private ItemPedidoService itemPedidoService;

    public ItemPedidoController() {
        this.itemPedidoService = new ItemPedidoService();
    }

    public ItemPedidoController(ItemPedidoService itemPedidoService) {
        this.itemPedidoService = itemPedidoService;
    }

    public boolean salvar(ItemPedido itemPedido) {
        // TODO: Implementar controle
        return false;
    }

    public List<ItemPedido> listarTodos() {
        // TODO: Implementar controle
        return null;
    }

    public ItemPedido buscarPorId(int idPedidoProduto) {
        // TODO: Implementar controle
        return null;
    }

    public boolean atualizar(ItemPedido itemPedido) {
        // TODO: Implementar controle
        return false;
    }

    public boolean excluir(int idPedidoProduto) {
        // TODO: Implementar controle
        return false;
    }
}
