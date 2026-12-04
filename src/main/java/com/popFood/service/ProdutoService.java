package com.popFood.service;

import com.popFood.dao.DAOException;
import com.popFood.dao.ProdutoDAO;
import com.popFood.model.Produto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class ProdutoService {

    private final ProdutoDAO produtoDAO;

    public ProdutoService() {
        this.produtoDAO = new ProdutoDAO();
    }

    public ProdutoService(ProdutoDAO produtoDAO) {
        this.produtoDAO = produtoDAO;
    }

    public boolean inserir(Produto produto) throws DAOException {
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
            // Nao lancamos excecao FK aqui; o DAO/BD fera a validacao de integridade se necessario

            return produtoDAO.inserir(produto);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao inserir produto: " + e.getMessage(), e);
        }
    }

    public List<Produto> listarTodos() throws DAOException {
        try {
            return produtoDAO.listarTodos();
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao listar produtos: " + e.getMessage(), e);
        }
    }

    /**
     * Lista produtos com filtro opcional por CPF do feirante.
     * Retorna o nome do feirante, totais de vendidos e receita via aggregation.
     * Produtos sem vendas aparecem com totais zero (ou null), mantendo-se na lista.
     * @param cpfFeirante CPF do feirante para filtro opcional (null ou vazio = todos)
     */
    public List<Map<String, Object>> listarComFiltroFeirante(String cpfFeirante) throws DAOException {
        try {
            return produtoDAO.listarComFiltroFeirante(cpfFeirante);
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao listar produtos com filtro de feirante: " + e.getMessage(), e);
        }
    }

    public Produto buscarPorId(int idProduto) throws DAOException {
        try {
            return produtoDAO.buscarPorId(idProduto);
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao buscar produto por ID: " + e.getMessage(), e);
        }
    }

    public boolean atualizar(Produto produto) throws DAOException {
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
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao atualizar produto: " + e.getMessage(), e);
        }
    }

    public boolean deletar(int idProduto) throws DAOException {
        try {
            // A verificacao final (ON DELETE RESTRICT) ocorre no DAO via captura de excecao SQL.
            // Aqui apenas delegamos; o DAO lancara DAOException com mensagem adequada se houver vendas.
            return produtoDAO.deletar(idProduto);
        } catch (DAOException e) {
            throw e;
        } catch (Exception e) {
            throw new DAOException("Erro ao excluir produto: " + e.getMessage(), e);
        }
    }

    /**
     * Verifica se o produto possui historico de vendas (impede exclusao).
     * Delegacia ao DAO, que consulta a tabela Item_Pedido.
     * Retorna true se houver registros em Item_Pedido.id_produto = idProduto.
     */
    public boolean possuiVendas(int idProduto) {
        try {
            // NOTE: A verificação de vendas foi removida do DAO.deletar() pois a constraint
            // ON DELETE RESTRICT do banco de dados agora trata isso diretamente no DELETE.
            // Este método mantém a consulta para consulta UI/other purposes, mas pode retornar
            // resultados inconsistentes se a constraint ja bloqueou a exclusão.
            return produtoDAO.produtoPossuiVendas(idProduto);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao verificar historico de vendas do produto " + idProduto + ": " + e.getMessage(), e);
        }
    }
}