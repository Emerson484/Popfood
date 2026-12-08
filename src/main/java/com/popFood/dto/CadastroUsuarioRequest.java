package com.popFood.dto;

// A senha só entra pelo cadastro; os modelos de resposta não recebem a senha original.
public record CadastroUsuarioRequest(String cpf, String nome, String email, String telefone, String senha) {
    @Override
    public String toString() { return "CadastroUsuarioRequest[senha e dados omitidos]"; }
}
