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

    // Verifica a senha cadastrada, sem emitir token ou autorizar outros endpoints.
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) throws DAOException {
        if (request == null) throw new IllegalArgumentException("Informe as credenciais.");
        Object usuario;
        if ("comprador".equals(request.tipo())) usuario = clientes.autenticar(request.email(), request.senha());
        else if ("feirante".equals(request.tipo())) usuario = feirantes.autenticar(request.email(), request.senha());
        else throw new IllegalArgumentException("Tipo de usuário inválido.");
        return usuario == null ? UsuarioApiErros.erro(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos para este perfil.")
                : ResponseEntity.ok(usuario);
    }
}
