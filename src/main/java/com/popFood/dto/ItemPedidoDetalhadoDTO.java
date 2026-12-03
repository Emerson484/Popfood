package com.popFood.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;

public class ItemPedidoDetalhadoDTO {

    @JsonProperty("id_pedido_produto")
    private int idPedidoProduto;

    @JsonProperty("id_pedido")
    private int idPedido;

    @JsonProperty("id_produto")
    private int idProduto;

    @JsonProperty("produto_nome")
    private String produtoNome;

    @JsonProperty("quantidade")
    private BigDecimal quantidade;

    @JsonProperty("preco_unitario")
    private BigDecimal precoUnitario;

    @JsonProperty("subtotal")
    private BigDecimal subtotal;

    @JsonProperty("cpf_feirante")
    private String cpfFeirante;

    @JsonProperty("feirante_nome")
    private String feiranteNome;

    public ItemPedidoDetalhadoDTO() {
    }

    public int getIdPedidoProduto() {
        return idPedidoProduto;
    }

    public void setIdPedidoProduto(int idPedidoProduto) {
        this.idPedidoProduto = idPedidoProduto;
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

    public String getProdutoNome() {
        return produtoNome;
    }

    public void setProdutoNome(String produtoNome) {
        this.produtoNome = produtoNome;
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

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public String getCpfFeirante() {
        return cpfFeirante;
    }

    public void setCpfFeirante(String cpfFeirante) {
        this.cpfFeirante = cpfFeirante;
    }

    public String getFeiranteNome() {
        return feiranteNome;
    }

    public void setFeiranteNome(String feiranteNome) {
        this.feiranteNome = feiranteNome;
    }
}
