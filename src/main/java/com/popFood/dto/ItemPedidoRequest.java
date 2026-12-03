package com.popFood.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;

public class ItemPedidoRequest {

    @JsonProperty("id_produto")
    private int idProduto;

    @JsonProperty("quantidade")
    private BigDecimal quantidade;

    public ItemPedidoRequest() {
    }

    public ItemPedidoRequest(int idProduto, BigDecimal quantidade) {
        this.idProduto = idProduto;
        this.quantidade = quantidade;
    }

    public int getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(int idProduto) {
        this.idProduto = idProduto;
    }

    public BigDecimal getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(BigDecimal quantidade) {
        this.quantidade = quantidade;
    }
}
