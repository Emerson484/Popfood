package com.popFood.util;

import java.sql.Connection;

public class ConexaoDB {

    private static final String URL = "jdbc:postgresql://localhost:5432/popfood";
    private static final String USER = "postgres";
    private static final String PASSWORD = "";

    public ConexaoDB() {
    }

    public static Connection conectar() {
        // TODO: Implementar conexão
        return null;
    }
}
