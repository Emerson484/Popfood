package com.popFood.dao;

import com.popFood.model.Cliente;
import com.popFood.util.ConexaoDB;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ClienteDAO implements GenericDAO<Cliente, String> {

    @Override
    public boolean inserir(Cliente entidade) throws DAOException {
        String sql = "INSERT INTO Cliente (cpf, nome, email, telefone, senha_hash) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, entidade.getCpf());
            ps.setString(2, entidade.getNome());
            ps.setString(3, entidade.getEmail());
            ps.setString(4, entidade.getTelefone());
            ps.setString(5, entidade.getSenhaHash());
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao inserir cliente.", ex);
        }
    }

    @Override
    public List<Cliente> listarTodos() throws DAOException {
        String sql = "SELECT cpf, nome, email, telefone FROM Cliente ORDER BY nome, cpf";
        List<Cliente> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) lista.add(mapear(rs));
            return lista;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao listar clientes.", ex);
        }
    }

    @Override
    public Cliente buscarPorId(String cpf) throws DAOException {
        return buscar("SELECT cpf, nome, email, telefone FROM Cliente WHERE cpf = ?", cpf);
    }

    public Cliente buscarPorEmail(String email) throws DAOException {
        return buscar("SELECT cpf, nome, email, telefone FROM Cliente WHERE LOWER(email) = LOWER(?)", email);
    }

    // Somente o login consulta a credencial; as consultas de perfil não leem o hash.
    public Cliente buscarParaLogin(String email) throws DAOException {
        String sql = "SELECT cpf, nome, email, telefone, senha_hash FROM Cliente WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                Cliente entidade = mapear(rs);
                entidade.setSenhaHash(rs.getString("senha_hash"));
                return entidade;
            }
        } catch (SQLException ex) {
            throw new DAOException("Erro ao consultar credenciais.", ex);
        }
    }

    private Cliente buscar(String sql, String valor) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, valor);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        } catch (SQLException ex) {
            throw new DAOException("Erro ao buscar cliente.", ex);
        }
    }

    @Override
    public boolean atualizar(Cliente entidade) throws DAOException {
        String sql = "UPDATE Cliente SET nome = ?, email = ?, telefone = ? WHERE cpf = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, entidade.getNome());
            ps.setString(2, entidade.getEmail());
            ps.setString(3, entidade.getTelefone());
            ps.setString(4, entidade.getCpf());
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao atualizar cliente.", ex);
        }
    }

    @Override
    public boolean deletar(String cpf) throws DAOException {
        String sql = "DELETE FROM Cliente WHERE cpf = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cpf);
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao excluir cliente.", ex);
        }
    }

    private Cliente mapear(ResultSet rs) throws SQLException {
        return new Cliente(rs.getString("cpf"), rs.getString("nome"),
                rs.getString("email"), rs.getString("telefone"));
    }
}
