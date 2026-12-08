package com.popFood.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SenhaServiceTest {
    @Test
    void hashComSaltESenhaCorreta() {
        String senha = "Teste123!";
        String a = SenhaService.gerarHash(senha);
        String b = SenhaService.gerarHash(senha);
        assertEquals(60, a.length());
        assertNotEquals(a, b);
        assertNotEquals(senha, a);
        assertTrue(SenhaService.confere(senha, a));
        assertTrue(SenhaService.confere(senha, b));
        assertFalse(SenhaService.confere("Errada123!", a));
        assertFalse(SenhaService.confere(senha, null));
    }

    @Test
    void validaLimitesSemTruncarSenha() {
        assertThrows(IllegalArgumentException.class, () -> SenhaService.gerarHash(null));
        assertThrows(IllegalArgumentException.class, () -> SenhaService.gerarHash("123"));
        assertThrows(IllegalArgumentException.class, () -> SenhaService.gerarHash(" ".repeat(4)));
        assertThrows(IllegalArgumentException.class, () -> SenhaService.gerarHash("á".repeat(37)));
        String curta = "1234";
        String hashCurto = SenhaService.gerarHash(curta);
        assertTrue(SenhaService.confere(curta, hashCurto));
        assertFalse(SenhaService.confere("4321", hashCurto));
        String senha = " Teste123! ";
        String hash = SenhaService.gerarHash(senha);
        assertTrue(SenhaService.confere(senha, hash));
        assertFalse(SenhaService.confere(senha.trim(), hash));
    }
}
