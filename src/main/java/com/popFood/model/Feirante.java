package com.popFood.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

public class Feirante {

    private String cpf;
    private String nome;
    private String email;
    private String telefone;
    @JsonIgnore
    private String senhaHash;

    public Feirante() {
    }

    public Feirante(String cpf, String nome, String email, String telefone) {
        this.cpf = cpf;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
    }

    public String getCpf() {
        return cpf;
    }

    public void setCpf(String cpf) {
        this.cpf = cpf;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    @JsonIgnore
    public String getSenhaHash() { return senhaHash; }

    @JsonIgnore
    public void setSenhaHash(String senhaHash) { this.senhaHash = senhaHash; }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
}
