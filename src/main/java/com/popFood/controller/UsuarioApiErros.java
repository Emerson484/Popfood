package com.popFood.controller;

import com.popFood.dao.DAOException;
import com.popFood.service.CadastroConflitoException;
import java.sql.SQLException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = {ClienteController.class, FeiranteController.class, AuthController.class})
public class UsuarioApiErros {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> invalido(IllegalArgumentException ex) {
        return erro(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(CadastroConflitoException.class)
    public ResponseEntity<?> conflito(CadastroConflitoException ex) {
        return erro(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(DAOException.class)
    public ResponseEntity<?> banco(DAOException ex) {
        if (ex.getCause() instanceof SQLException sql) {
            if ("23505".equals(sql.getSQLState()))
                return erro(HttpStatus.CONFLICT, "CPF ou e-mail já cadastrado.");
            if ("23503".equals(sql.getSQLState()))
                return erro(HttpStatus.CONFLICT, "Operação impedida por registros relacionados.");
        }
        return erro(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage());
    }

    static ResponseEntity<Map<String, String>> erro(HttpStatus status, String mensagem) {
        String texto = mensagem == null ? "Erro ao processar cadastro." : mensagem;
        return ResponseEntity.status(status).body(Map.of("erro", texto, "message", texto));
    }
}
