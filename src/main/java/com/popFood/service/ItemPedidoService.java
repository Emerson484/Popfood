package com.popFood.service;

import com.popFood.dao.ItemPedidoDAO;
import com.popFood.model.ItemPedido;
import java.util.List;

public class ItemPedidoService {

    private ItemPedidoDAO itemPedidoDAO;

    public ItemPedidoService() {
        this.itemPedidoDAO = new ItemPedidoDAO();
    }

    public ItemPedidoService(ItemPedidoDAO itemPedidoDAO) {
        this.itemPedidoDAO = itemPedidoDAO;
    }

    public boolean inserir(ItemPedido itemPedido) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public List<ItemPedido> listarTodos() {
        // TODO: Implementar regras de negócio
        return null;
    }

    public ItemPedido buscarPorId(int idPedidoProduto) {
        // TODO: Implementar regras de negócio
        return null;
    }

    public boolean atualizar(ItemPedido itemPedido) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public boolean deletar(int idPedidoProduto) {
        // TODO: Implementar regras de negócio
        return false;
    }
}
