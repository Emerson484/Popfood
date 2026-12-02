package com.popFood.dao;

/**
 * Exceção da camada DAO (padrão da Aula 14, slide 15).
 * Os DAOs capturam SQLException e lançam DAOException,
 * assim o SQLException não "vaza" para o service/controller.
 */
public class DAOException extends Exception {

    public DAOException(String msg) {
        super(msg);
    }

    public DAOException(String msg, Throwable causa) {
        super(msg, causa);
    }
}
