package com.popFood.service;

import java.util.Locale;

final class UsuarioValidacao {
    private UsuarioValidacao() {}

    static String cpf(String valor) {
        String original = valor == null ? "" : valor.trim();
        if (!original.matches("[0-9]{11}|[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2}"))
            throw new IllegalArgumentException("Informe um CPF válido.");
        String c = original.replaceAll("[^0-9]", "");
        if (c.chars().distinct().count() == 1 || digito(c, 9) != c.charAt(9) - '0'
                || digito(c, 10) != c.charAt(10) - '0')
            throw new IllegalArgumentException("Informe um CPF válido.");
        return c.substring(0,3) + "." + c.substring(3,6) + "." + c.substring(6,9) + "-" + c.substring(9);
    }

    private static int digito(String c, int tamanho) {
        int soma = 0;
        for (int i = 0; i < tamanho; i++) soma += (c.charAt(i) - '0') * (tamanho + 1 - i);
        int r = (soma * 10) % 11;
        return r == 10 ? 0 : r;
    }

    static String nome(String valor) {
        String nome = valor == null ? "" : valor.trim();
        if (nome.isEmpty() || nome.length() > 100)
            throw new IllegalArgumentException("Informe um nome de até 100 caracteres.");
        return nome;
    }

    static String email(String valor) {
        String email = valor == null ? "" : valor.trim().toLowerCase(Locale.ROOT);
        if (email.length() > 100 || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}"))
            throw new IllegalArgumentException("Informe um e-mail válido de até 100 caracteres.");
        return email;
    }

    static String telefone(String valor) {
        String tel = valor == null ? "" : valor.trim();
        if (tel.length() > 20) throw new IllegalArgumentException("Telefone inválido.");
        return tel.isEmpty() ? null : tel;
    }
}
