package com.popFood.service;

import com.popFood.dao.ProdutoDAO;
import com.popFood.model.Produto;
import java.util.List;

public class ProdutoService {

    private ProdutoDAO produtoDAO;

    public ProdutoService() {
        this.produtoDAO = new ProdutoDAO();
    }

    public ProdutoService(ProdutoDAO produtoDAO) {
        this.produtoDAO = produtoDAO;
    }

    public boolean inserir(Produto produto) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public List<Produto> listarTodos() {
        // TODO: Implementar regras de negócio
        return null;
    }

    public Produto buscarPorId(int idProduto) {
        // TODO: Implementar regras de negócio
        return null;
    }

    public boolean atualizar(Produto produto) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public boolean deletar(int idProduto) {
        // TODO: Implementar regras de negócio
        return false;
    }
}
