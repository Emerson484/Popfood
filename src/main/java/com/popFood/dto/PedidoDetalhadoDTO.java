package com.popFood.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PedidoDetalhadoDTO {

    @JsonProperty("id_pedido")
    private int idPedido;

    @JsonProperty("data_pedido")
    private LocalDateTime dataPedido;

    @JsonProperty("status")
    private String status;

    @JsonProperty("valor_total")
    private BigDecimal valorTotal;

    @JsonProperty("cpf_cliente")
    private String cpfCliente;

    @JsonProperty("cliente")
    private ClienteResumoDTO cliente;

    @JsonProperty("itens")
    private List<ItemPedidoDetalhadoDTO> itens;

    @JsonProperty("itens_feirante")
    private List<ItemPedidoDetalhadoDTO> itensFeirante;

    @JsonProperty("subtotal_feirante")
    private BigDecimal subtotalFeirante;

    public PedidoDetalhadoDTO() {
    }

    public int getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(int idPedido) {
        this.idPedido = idPedido;
    }

    public LocalDateTime getDataPedido() {
        return dataPedido;
    }

    public void setDataPedido(LocalDateTime dataPedido) {
        this.dataPedido = dataPedido;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getValorTotal() {
        return valorTotal;
    }

    public void setValorTotal(BigDecimal valorTotal) {
        this.valorTotal = valorTotal;
    }

    public String getCpfCliente() {
        return cpfCliente;
    }

    public void setCpfCliente(String cpfCliente) {
        this.cpfCliente = cpfCliente;
    }

    public ClienteResumoDTO getCliente() {
        return cliente;
    }

    public void setCliente(ClienteResumoDTO cliente) {
        this.cliente = cliente;
    }

    public List<ItemPedidoDetalhadoDTO> getItens() {
        return itens;
    }

    public void setItens(List<ItemPedidoDetalhadoDTO> itens) {
        this.itens = itens;
    }

    public List<ItemPedidoDetalhadoDTO> getItensFeirante() {
        return itensFeirante;
    }

    public void setItensFeirante(List<ItemPedidoDetalhadoDTO> itensFeirante) {
        this.itensFeirante = itensFeirante;
    }

    public BigDecimal getSubtotalFeirante() {
        return subtotalFeirante;
    }

    public void setSubtotalFeirante(BigDecimal subtotalFeirante) {
        this.subtotalFeirante = subtotalFeirante;
    }
}
