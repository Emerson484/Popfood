package com.popFood.service;

import com.popFood.dao.FeiranteDAO;
import com.popFood.dao.DAOException;
import com.popFood.model.Feirante;
import java.util.List;

public class FeiranteService {
    private final FeiranteDAO feiranteDAO;

    public FeiranteService() { this(new FeiranteDAO()); }
    public FeiranteService(FeiranteDAO feiranteDAO) { this.feiranteDAO = feiranteDAO; }

    public boolean inserir(Feirante entidade, String senha) throws DAOException {
        validar(entidade);
        if (feiranteDAO.buscarPorId(entidade.getCpf()) != null)
            throw new CadastroConflitoException("Já existe uma conta com esse CPF.");
        validarEmailDisponivel(entidade);
        entidade.setSenhaHash(SenhaService.gerarHash(senha));
        try {
            return feiranteDAO.inserir(entidade);
        } finally {
            entidade.setSenhaHash(null);
        }
    }

    public List<Feirante> listarTodos() throws DAOException { return feiranteDAO.listarTodos(); }

    public Feirante buscarPorCpf(String cpf) throws DAOException {
        return feiranteDAO.buscarPorId(UsuarioValidacao.cpf(cpf));
    }

    public Feirante buscarPorEmail(String email) throws DAOException {
        return feiranteDAO.buscarPorEmail(UsuarioValidacao.email(email));
    }

    public Feirante autenticar(String email, String senha) throws DAOException {
        Feirante entidade = feiranteDAO.buscarParaLogin(UsuarioValidacao.email(email));
        String hash = entidade == null ? null : entidade.getSenhaHash();
        if (entidade != null) entidade.setSenhaHash(null);
        return SenhaService.confere(senha, hash) ? entidade : null;
    }

    public boolean atualizar(Feirante entidade) throws DAOException {
        validar(entidade);
        if (feiranteDAO.buscarPorId(entidade.getCpf()) == null) return false;
        validarEmailDisponivel(entidade);
        return feiranteDAO.atualizar(entidade);
    }

    public boolean deletar(String cpf) throws DAOException {
        return feiranteDAO.deletar(UsuarioValidacao.cpf(cpf));
    }

    private void validar(Feirante entidade) {
        if (entidade == null) throw new IllegalArgumentException("Informe os dados do cadastro.");
        entidade.setCpf(UsuarioValidacao.cpf(entidade.getCpf()));
        entidade.setNome(UsuarioValidacao.nome(entidade.getNome()));
        entidade.setEmail(UsuarioValidacao.email(entidade.getEmail()));
        entidade.setTelefone(UsuarioValidacao.telefone(entidade.getTelefone()));
    }

    private void validarEmailDisponivel(Feirante entidade) throws DAOException {
        Feirante existente = feiranteDAO.buscarPorEmail(entidade.getEmail());
        if (existente != null && !existente.getCpf().equals(entidade.getCpf()))
            throw new CadastroConflitoException("Este e-mail já está cadastrado.");
    }
}
