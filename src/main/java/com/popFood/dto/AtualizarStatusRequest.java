package com.popFood.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AtualizarStatusRequest {

    @JsonProperty("status")
    private String status;

    @JsonProperty("cpf_cliente")
    private String cpfCliente;

    public AtualizarStatusRequest() {
    }

    public AtualizarStatusRequest(String status, String cpfCliente) {
        this.status = status;
        this.cpfCliente = cpfCliente;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCpfCliente() {
        return cpfCliente;
    }

    public void setCpfCliente(String cpfCliente) {
        this.cpfCliente = cpfCliente;
    }
}
