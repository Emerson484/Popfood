package com.popFood.controller;

import com.popFood.model.Produto;
import com.popFood.service.ProdutoService;
import java.util.List;

public class ProdutoController {

    private ProdutoService produtoService;

    public ProdutoController() {
        this.produtoService = new ProdutoService();
    }

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    public boolean salvar(Produto produto) {
        // TODO: Implementar controle
        return false;
    }

    public List<Produto> listarTodos() {
        // TODO: Implementar controle
        return null;
    }

    public Produto buscarPorId(int idProduto) {
        // TODO: Implementar controle
        return null;
    }

    public boolean atualizar(Produto produto) {
        // TODO: Implementar controle
        return false;
    }

    public boolean excluir(int idProduto) {
        // TODO: Implementar controle
        return false;
    }
}
