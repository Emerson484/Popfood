package com.popFood.dao;
import java.util.List;

//os 5 DAOs devem implementar essa interfaca
// T é a entidade
// K é  a chave primaria generica 
public interface GenericDAO<T, K> {
    boolean inserir(T entidade);
    List<T> listarTodos();
    T buscarPorId(K id);
    boolean atualizar(T entidade);
    boolean deletar(K id);
}
