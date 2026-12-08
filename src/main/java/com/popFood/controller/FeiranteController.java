package com.popFood.controller;

import com.popFood.dao.DAOException;
import com.popFood.dto.CadastroUsuarioRequest;
import com.popFood.model.Feirante;
import com.popFood.service.FeiranteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feirantes")
public class FeiranteController {
    private final FeiranteService feiranteService;

    public FeiranteController() { this(new FeiranteService()); }
    public FeiranteController(FeiranteService feiranteService) { this.feiranteService = feiranteService; }

    @PostMapping
    public ResponseEntity<?> salvar(@RequestBody CadastroUsuarioRequest request) throws DAOException {
        if (request == null) throw new IllegalArgumentException("Informe os dados do cadastro.");
        Feirante entidade = new Feirante(request.cpf(), request.nome(), request.email(), request.telefone());
        if (!feiranteService.inserir(entidade, request.senha()))
            return UsuarioApiErros.erro(HttpStatus.INTERNAL_SERVER_ERROR, "Cadastro não realizado.");
        return ResponseEntity.status(HttpStatus.CREATED).body(entidade);
    }

    @GetMapping
    public ResponseEntity<?> listarTodos(@RequestParam(value = "email", required = false) String email) throws DAOException {
        if (email != null) {
            Feirante entidade = feiranteService.buscarPorEmail(email);
            return entidade == null ? UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.") : ResponseEntity.ok(entidade);
        }
        return ResponseEntity.ok(feiranteService.listarTodos());
    }

    @GetMapping("/{cpf}")
    public ResponseEntity<?> buscarPorCpf(@PathVariable("cpf") String cpf) throws DAOException {
        Feirante entidade = feiranteService.buscarPorCpf(cpf);
        return entidade == null ? UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.") : ResponseEntity.ok(entidade);
    }

    @PutMapping("/{cpf}")
    public ResponseEntity<?> atualizar(@PathVariable("cpf") String cpf, @RequestBody Feirante entidade) throws DAOException {
        entidade.setCpf(cpf); // CPF da URL é a chave primária e não pode ser alterado.
        return feiranteService.atualizar(entidade) ? ResponseEntity.ok(entidade)
                : UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.");
    }

    @DeleteMapping("/{cpf}")
    public ResponseEntity<?> excluir(@PathVariable("cpf") String cpf) throws DAOException {
        return feiranteService.deletar(cpf) ? ResponseEntity.noContent().build()
                : UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.");
    }
}
