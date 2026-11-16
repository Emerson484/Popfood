package com.popFood.service;

import com.popFood.dao.ClienteDAO;
import com.popFood.model.Cliente;
import java.util.List;

public class ClienteService {

    private ClienteDAO clienteDAO;

    public ClienteService() {
        this.clienteDAO = new ClienteDAO();
    }

    public ClienteService(ClienteDAO clienteDAO) {
        this.clienteDAO = clienteDAO;
    }

    public boolean inserir(Cliente cliente) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public List<Cliente> listarTodos() {
        // TODO: Implementar regras de negócio
        return null;
    }

    public Cliente buscarPorCpf(String cpf) {
        // TODO: Implementar regras de negócio
        return null;
    }

    public boolean atualizar(Cliente cliente) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public boolean deletar(String cpf) {
        // TODO: Implementar regras de negócio
        return false;
    }
}
