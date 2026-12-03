package com.popFood.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class CriarPedidoRequest {

    @JsonProperty("cpf_cliente")
    private String cpfCliente;

    @JsonProperty("itens")
    private List<ItemPedidoRequest> itens;

    public CriarPedidoRequest() {
    }

    public CriarPedidoRequest(String cpfCliente, List<ItemPedidoRequest> itens) {
        this.cpfCliente = cpfCliente;
        this.itens = itens;
    }

    public String getCpfCliente() {
        return cpfCliente;
    }

    public void setCpfCliente(String cpfCliente) {
        this.cpfCliente = cpfCliente;
    }

    public List<ItemPedidoRequest> getItens() {
        return itens;
    }

    public void setItens(List<ItemPedidoRequest> itens) {
        this.itens = itens;
    }
}
