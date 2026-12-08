package com.popFood.service;

import java.nio.charset.StandardCharsets;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

final class SenhaService {
    private static final BCryptPasswordEncoder ENCODER = new BCryptPasswordEncoder(12);
    // Executa BCrypt também quando não existe credencial, reduzindo diferenças de tempo no login.
    private static final String HASH_FICTICIO = ENCODER.encode(java.util.UUID.randomUUID().toString());

    private SenhaService() {}

    static String gerarHash(String senha) {
        if (!temMinimo(senha))
            throw new IllegalArgumentException("A senha deve ter pelo menos 4 caracteres.");
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new IllegalArgumentException("A senha é muito longa. Escolha uma senha menor.");
        return ENCODER.encode(senha);
    }

    static boolean confere(String senha, String hash) {
        if (!valida(senha)) return false;
        boolean temHash = hash != null && !hash.isBlank();
        boolean corresponde = ENCODER.matches(senha, temHash ? hash : HASH_FICTICIO);
        return temHash && corresponde;
    }

    private static boolean temMinimo(String senha) {
        return senha != null && !senha.isBlank() && senha.length() >= 4;
    }

    private static boolean valida(String senha) {
        return temMinimo(senha) && senha.getBytes(StandardCharsets.UTF_8).length <= 72;
    }
}
