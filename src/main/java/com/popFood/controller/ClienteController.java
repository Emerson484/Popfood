package com.popFood.controller;

import com.popFood.dao.DAOException;
import com.popFood.dto.CadastroUsuarioRequest;
import com.popFood.model.Cliente;
import com.popFood.service.ClienteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {
    private final ClienteService clienteService;

    public ClienteController() { this(new ClienteService()); }
    public ClienteController(ClienteService clienteService) { this.clienteService = clienteService; }

    @PostMapping
    public ResponseEntity<?> salvar(@RequestBody CadastroUsuarioRequest request) throws DAOException {
        if (request == null) throw new IllegalArgumentException("Informe os dados do cadastro.");
        Cliente entidade = new Cliente(request.cpf(), request.nome(), request.email(), request.telefone());
        if (!clienteService.inserir(entidade, request.senha()))
            return UsuarioApiErros.erro(HttpStatus.INTERNAL_SERVER_ERROR, "Cadastro não realizado.");
        return ResponseEntity.status(HttpStatus.CREATED).body(entidade);
    }

    @GetMapping
    public ResponseEntity<?> listarTodos(@RequestParam(value = "email", required = false) String email) throws DAOException {
        if (email != null) {
            Cliente entidade = clienteService.buscarPorEmail(email);
            return entidade == null ? UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.") : ResponseEntity.ok(entidade);
        }
        return ResponseEntity.ok(clienteService.listarTodos());
    }

    @GetMapping("/{cpf}")
    public ResponseEntity<?> buscarPorCpf(@PathVariable("cpf") String cpf) throws DAOException {
        Cliente entidade = clienteService.buscarPorCpf(cpf);
        return entidade == null ? UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.") : ResponseEntity.ok(entidade);
    }

    @PutMapping("/{cpf}")
    public ResponseEntity<?> atualizar(@PathVariable("cpf") String cpf, @RequestBody Cliente entidade) throws DAOException {
        entidade.setCpf(cpf); // CPF da URL é a chave primária e não pode ser alterado.
        return clienteService.atualizar(entidade) ? ResponseEntity.ok(entidade)
                : UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.");
    }

    @DeleteMapping("/{cpf}")
    public ResponseEntity<?> excluir(@PathVariable("cpf") String cpf) throws DAOException {
        return clienteService.deletar(cpf) ? ResponseEntity.noContent().build()
                : UsuarioApiErros.erro(HttpStatus.NOT_FOUND, "Cadastro não encontrado.");
    }
}
