package com.popFood.model;

import java.math.BigDecimal;

public class ItemPedido {

    private int idPedidoProduto;
    private BigDecimal quantidade;
    private BigDecimal precoUnitario;
    private int idPedido;
    private int idProduto;

    public ItemPedido() {
    }

    public ItemPedido(int idPedidoProduto, BigDecimal quantidade, BigDecimal precoUnitario, int idPedido, int idProduto) {
        this.idPedidoProduto = idPedidoProduto;
        this.quantidade = quantidade;
        this.precoUnitario = precoUnitario;
        this.idPedido = idPedido;
        this.idProduto = idProduto;
    }

    public int getIdPedidoProduto() {
        return idPedidoProduto;
    }

    public void setIdPedidoProduto(int idPedidoProduto) {
        this.idPedidoProduto = idPedidoProduto;
    }

    public BigDecimal getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(BigDecimal quantidade) {
        this.quantidade = quantidade;
    }

    public BigDecimal getPrecoUnitario() {
        return precoUnitario;
    }

    public void setPrecoUnitario(BigDecimal precoUnitario) {
        this.precoUnitario = precoUnitario;
    }

    public int getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(int idPedido) {
        this.idPedido = idPedido;
    }

    public int getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(int idProduto) {
        this.idProduto = idProduto;
    }
}
