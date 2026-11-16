package com.popFood.controller;

import com.popFood.model.Cliente;
import com.popFood.service.ClienteService;
import java.util.List;

public class ClienteController {

    private ClienteService clienteService;

    public ClienteController() {
        this.clienteService = new ClienteService();
    }

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    public boolean salvar(Cliente cliente) {
        // TODO: Implementar controle
        return false;
    }

    public List<Cliente> listarTodos() {
        // TODO: Implementar controle
        return null;
    }

    public Cliente buscarPorCpf(String cpf) {
        // TODO: Implementar controle
        return null;
    }

    public boolean atualizar(Cliente cliente) {
        // TODO: Implementar controle
        return false;
    }

    public boolean excluir(String cpf) {
        // TODO: Implementar controle
        return false;
    }
}
