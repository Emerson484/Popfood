package com.popFood.service;

import com.popFood.dao.ClienteDAO;
import com.popFood.dao.DAOException;
import com.popFood.model.Cliente;
import java.util.List;

public class ClienteService {
    private final ClienteDAO clienteDAO;

    public ClienteService() { this(new ClienteDAO()); }
    public ClienteService(ClienteDAO clienteDAO) { this.clienteDAO = clienteDAO; }

    public boolean inserir(Cliente entidade, String senha) throws DAOException {
        validar(entidade);
        if (clienteDAO.buscarPorId(entidade.getCpf()) != null)
            throw new CadastroConflitoException("Já existe uma conta com esse CPF.");
        validarEmailDisponivel(entidade);
        entidade.setSenhaHash(SenhaService.gerarHash(senha));
        try {
            return clienteDAO.inserir(entidade);
        } finally {
            entidade.setSenhaHash(null);
        }
    }

    public List<Cliente> listarTodos() throws DAOException { return clienteDAO.listarTodos(); }

    public Cliente buscarPorCpf(String cpf) throws DAOException {
        return clienteDAO.buscarPorId(UsuarioValidacao.cpf(cpf));
    }

    public Cliente buscarPorEmail(String email) throws DAOException {
        return clienteDAO.buscarPorEmail(UsuarioValidacao.email(email));
    }

    public Cliente autenticar(String email, String senha) throws DAOException {
        Cliente entidade = clienteDAO.buscarParaLogin(UsuarioValidacao.email(email));
        String hash = entidade == null ? null : entidade.getSenhaHash();
        if (entidade != null) entidade.setSenhaHash(null);
        return SenhaService.confere(senha, hash) ? entidade : null;
    }

    public boolean atualizar(Cliente entidade) throws DAOException {
        validar(entidade);
        if (clienteDAO.buscarPorId(entidade.getCpf()) == null) return false;
        validarEmailDisponivel(entidade);
        return clienteDAO.atualizar(entidade);
    }

    public boolean deletar(String cpf) throws DAOException {
        return clienteDAO.deletar(UsuarioValidacao.cpf(cpf));
    }

    private void validar(Cliente entidade) {
        if (entidade == null) throw new IllegalArgumentException("Informe os dados do cadastro.");
        entidade.setCpf(UsuarioValidacao.cpf(entidade.getCpf()));
        entidade.setNome(UsuarioValidacao.nome(entidade.getNome()));
        entidade.setEmail(UsuarioValidacao.email(entidade.getEmail()));
        entidade.setTelefone(UsuarioValidacao.telefone(entidade.getTelefone()));
    }

    private void validarEmailDisponivel(Cliente entidade) throws DAOException {
        Cliente existente = clienteDAO.buscarPorEmail(entidade.getEmail());
        if (existente != null && !existente.getCpf().equals(entidade.getCpf()))
            throw new CadastroConflitoException("Este e-mail já está cadastrado.");
    }
}
