package com.popFood.controller;

import com.popFood.model.Feirante;
import com.popFood.service.FeiranteService;
import java.util.List;

public class FeiranteController {

    private FeiranteService feiranteService;

    public FeiranteController() {
        this.feiranteService = new FeiranteService();
    }

    public FeiranteController(FeiranteService feiranteService) {
        this.feiranteService = feiranteService;
    }

    public boolean salvar(Feirante feirante) {
        // TODO: Implementar controle
        return false;
    }

    public List<Feirante> listarTodos() {
        // TODO: Implementar controle
        return null;
    }

    public Feirante buscarPorCpf(String cpf) {
        // TODO: Implementar controle
        return null;
    }

    public boolean atualizar(Feirante feirante) {
        // TODO: Implementar controle
        return false;
    }

    public boolean excluir(String cpf) {
        // TODO: Implementar controle
        return false;
    }
}
