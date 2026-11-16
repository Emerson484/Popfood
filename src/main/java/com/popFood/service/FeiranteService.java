package com.popFood.service;

import com.popFood.dao.FeiranteDAO;
import com.popFood.model.Feirante;
import java.util.List;

public class FeiranteService {

    private FeiranteDAO feiranteDAO;

    public FeiranteService() {
        this.feiranteDAO = new FeiranteDAO();
    }

    public FeiranteService(FeiranteDAO feiranteDAO) {
        this.feiranteDAO = feiranteDAO;
    }

    public boolean inserir(Feirante feirante) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public List<Feirante> listarTodos() {
        // TODO: Implementar regras de negócio
        return null;
    }

    public Feirante buscarPorCpf(String cpf) {
        // TODO: Implementar regras de negócio
        return null;
    }

    public boolean atualizar(Feirante feirante) {
        // TODO: Implementar regras de negócio
        return false;
    }

    public boolean deletar(String cpf) {
        // TODO: Implementar regras de negócio
        return false;
    }
}
