package com.popFood.dto;

public record LoginRequest(String tipo, String email, String senha) {
    @Override
    public String toString() { return "LoginRequest[credenciais omitidas]"; }
}
