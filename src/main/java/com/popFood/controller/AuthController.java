package com.popFood.controller;

import com.popFood.dao.DAOException;
import com.popFood.dto.LoginRequest;
import com.popFood.service.ClienteService;
import com.popFood.service.FeiranteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final ClienteService clientes = new ClienteService();
    private final FeiranteService feirantes = new FeiranteService();

    // Login exclusivamente demonstrativo: o modelo do projeto não armazena senhas.
    // Não há autenticação real nem autorização no servidor.
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) throws DAOException {
        if (request == null || request.senha() == null || request.senha().length() < 4)
            throw new IllegalArgumentException("A senha deve ter pelo menos 4 caracteres (simulação).");
        Object usuario;
        if ("comprador".equals(request.tipo())) usuario = clientes.buscarPorEmail(request.email());
        else if ("feirante".equals(request.tipo())) usuario = feirantes.buscarPorEmail(request.email());
        else throw new IllegalArgumentException("Tipo de usuário inválido.");
        return usuario == null ? UsuarioApiErros.erro(HttpStatus.UNAUTHORIZED, "Conta não encontrada para este perfil.")
                : ResponseEntity.ok(usuario);
    }
}
