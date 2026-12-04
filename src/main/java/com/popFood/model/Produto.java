package com.popFood.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import java.math.BigDecimal;

public class Produto {

    private int idProduto;
    private String nome;
    private BigDecimal preco;
    private String cpfFeirante;

    // Jackson 3 escolheria o construtor de 4 argumentos e falharia sem id_produto (Erro 400).
    @JsonCreator
    public Produto() {
    }

    public Produto(int idProduto, String nome, BigDecimal preco, String cpfFeirante) {
        this.idProduto = idProduto;
        this.nome = nome;
        this.preco = preco;
        this.cpfFeirante = cpfFeirante;
    }

    public int getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(int idProduto) {
        this.idProduto = idProduto;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public String getCpfFeirante() {
        return cpfFeirante;
    }

    public void setCpfFeirante(String cpfFeirante) {
        this.cpfFeirante = cpfFeirante;
    }
}
