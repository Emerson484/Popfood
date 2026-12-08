package com.popFood.dao;

import com.popFood.model.Feirante;
import com.popFood.util.ConexaoDB;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class FeiranteDAO implements GenericDAO<Feirante, String> {

    @Override
    public boolean inserir(Feirante entidade) throws DAOException {
        String sql = "INSERT INTO Feirante (cpf, nome, email, telefone, senha_hash) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, entidade.getCpf());
            ps.setString(2, entidade.getNome());
            ps.setString(3, entidade.getEmail());
            ps.setString(4, entidade.getTelefone());
            ps.setString(5, entidade.getSenhaHash());
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao inserir feirante.", ex);
        }
    }

    @Override
    public List<Feirante> listarTodos() throws DAOException {
        String sql = "SELECT cpf, nome, email, telefone FROM Feirante ORDER BY nome, cpf";
        List<Feirante> lista = new ArrayList<>();
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) lista.add(mapear(rs));
            return lista;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao listar feirantes.", ex);
        }
    }

    @Override
    public Feirante buscarPorId(String cpf) throws DAOException {
        return buscar("SELECT cpf, nome, email, telefone FROM Feirante WHERE cpf = ?", cpf);
    }

    public Feirante buscarPorEmail(String email) throws DAOException {
        return buscar("SELECT cpf, nome, email, telefone FROM Feirante WHERE LOWER(email) = LOWER(?)", email);
    }

    // Somente o login consulta a credencial; as consultas de perfil não leem o hash.
    public Feirante buscarParaLogin(String email) throws DAOException {
        String sql = "SELECT cpf, nome, email, telefone, senha_hash FROM Feirante WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                Feirante entidade = mapear(rs);
                entidade.setSenhaHash(rs.getString("senha_hash"));
                return entidade;
            }
        } catch (SQLException ex) {
            throw new DAOException("Erro ao consultar credenciais.", ex);
        }
    }

    private Feirante buscar(String sql, String valor) throws DAOException {
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, valor);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        } catch (SQLException ex) {
            throw new DAOException("Erro ao buscar feirante.", ex);
        }
    }

    @Override
    public boolean atualizar(Feirante entidade) throws DAOException {
        String sql = "UPDATE Feirante SET nome = ?, email = ?, telefone = ? WHERE cpf = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, entidade.getNome());
            ps.setString(2, entidade.getEmail());
            ps.setString(3, entidade.getTelefone());
            ps.setString(4, entidade.getCpf());
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao atualizar feirante.", ex);
        }
    }

    @Override
    public boolean deletar(String cpf) throws DAOException {
        String sql = "DELETE FROM Feirante WHERE cpf = ?";
        try (Connection conn = ConexaoDB.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cpf);
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            throw new DAOException("Erro ao excluir feirante.", ex);
        }
    }

    private Feirante mapear(ResultSet rs) throws SQLException {
        return new Feirante(rs.getString("cpf"), rs.getString("nome"),
                rs.getString("email"), rs.getString("telefone"));
    }
}
