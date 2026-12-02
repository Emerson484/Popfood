package com.popFood.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * ConnectionFactory do projeto (padrão da Aula 14, slide 14).
 *
 * Usuário e senha NÃO ficam no código: são lidos das variáveis de ambiente
 * DB_URL, DB_USER e DB_PASS. Se não existirem, usa os valores padrão abaixo.
 *
 * No PowerShell, antes de rodar o projeto:
 *   $env:DB_USER = "postgres"
 *   $env:DB_PASS = "sua_senha"
 *
 * Uso nos DAOs (sempre com try-with-resources, para fechar a conexão sozinho):
 *   try (Connection con = ConexaoDB.getConnection();
 *        PreparedStatement ps = con.prepareStatement(sql)) { ... }
 */
public final class ConexaoDB {

    private static final String URL  = env("DB_URL", "jdbc:postgresql://localhost:5432/popfood");
    private static final String USER = env("DB_USER", "postgres");
    private static final String PASS = env("DB_PASS", "");

    private ConexaoDB() {
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASS);
    }

    private static String env(String nome, String padrao) {
        String valor = System.getenv(nome);
        return (valor == null || valor.isBlank()) ? padrao : valor;
    }
}
