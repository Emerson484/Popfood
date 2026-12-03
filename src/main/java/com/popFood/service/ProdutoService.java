package com.popFood.service;

import com.popFood.dao.ProdutoDAO;
import com.popFood.model.Produto;
import java.math.BigDecimal;
import java.util.List;

public class ProdutoService {

    private final ProdutoDAO produtoDAO;

    public ProdutoService() {
        this.produtoDAO = new ProdutoDAO();
    }

    public ProdutoService(ProdutoDAO produtoDAO) {
        this.produtoDAO = produtoDAO;
    }

    public boolean inserir(Produto produto) {
        try {
            // Validacao: nome nao pode ser nulo ou vazio
            if (produto.getNome() == null || produto.getNome().trim().isEmpty()) {
                throw new IllegalArgumentException("Nome do produto nao pode ser vazio.");
            }
            // Validacao: preco deve ser maior que zero
            if (produto.getPreco() == null || produto.getPreco().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Preco deve ser maior que zero.");
            }
            // Validacao: cpf_feirante pode ser NULL (catálogo inicial) ou '00000000000' (PopFood)
            // Nao lancamos excecao FK aqui; o DAO/BD fara a validacao de integridade se necessario

            return produtoDAO.inserir(produto);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao inserir produto: " + e.getMessage(), e);
        }
    }

    public List<Produto> listarTodos() {
        try {
            return produtoDAO.listarTodos();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao listar produtos: " + e.getMessage(), e);
        }
    }

    public Produto buscarPorId(int idProduto) {
        try {
            return produtoDAO.buscarPorId(idProduto);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao buscar produto por ID: " + e.getMessage(), e);
        }
    }

    public boolean atualizar(Produto produto) {
        try {
            // Validacoes similares ao inserir
            if (produto.getNome() == null || produto.getNome().trim().isEmpty()) {
                throw new IllegalArgumentException("Nome do produto nao pode ser vazio.");
            }
            if (produto.getPreco() == null || produto.getPreco().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Preco deve ser maior que zero.");
            }
            return produtoDAO.atualizar(produto);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao atualizar produto: " + e.getMessage(), e);
        }
    }

    public boolean deletar(int idProduto) {
        try {
            // A verificacao final (ON DELETE RESTRICT) ocorre no DAO via consulta e captura de excecao.
            // Aqui apenas delegamos; o DAO lancara DAOException com mensagem adequada se houver vendas.
            return produtoDAO.deletar(idProduto);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao excluir produto: " + e.getMessage(), e);
        }
    }

    /**
     * Verifica se o produto possui historico de vendas (impede exclusao).
     * Delegacia ao DAO, que consulta a tabela Item_Pedido.
     * Retorna true se houver registros em Item_Pedido.id_produto = idProduto.
     */
    public boolean possuiVendas(int idProduto) {
        try {
            return produtoDAO.produtoPossuiVendas(idProduto);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao verificar historico de vendas do produto " + idProduto + ": " + e.getMessage(), e);
        }
    }
}