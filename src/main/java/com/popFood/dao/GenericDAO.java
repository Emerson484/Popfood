package com.popFood.dao;
import java.util.List;

//os 5 DAOs devem implementar essa interfaca
// T é a entidade
// K é  a chave primaria generica
// Todo método lança DAOException (Aula 14): dentro do DAO, capture SQLException
// e faça: throw new DAOException("mensagem", e);
public interface GenericDAO<T, K> {
    boolean inserir(T entidade) throws DAOException;
    List<T> listarTodos() throws DAOException;
    T buscarPorId(K id) throws DAOException;
    boolean atualizar(T entidade) throws DAOException;
    boolean deletar(K id) throws DAOException;
}
