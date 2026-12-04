package com.popFood.controller;

import com.popFood.model.Produto;
import com.popFood.service.ProdutoService;
import java.util.List;
import java.util.Map;
import com.popFood.dao.DAOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController() {
        this.produtoService = new ProdutoService();
    }

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listarTodos(
            @RequestParam(value = "feirante", required = false) String feirante) throws DAOException {
        return ResponseEntity.ok(produtoService.listarComFiltroFeirante(feirante));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produto> buscarPorId(@PathVariable("id") int id) throws DAOException {
        Produto produto = produtoService.buscarPorId(id);
        if (produto == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(produto);
    }

    @PostMapping
    public ResponseEntity<Produto> criar(@RequestBody(required = false) Produto produto) throws DAOException {
        if (produto == null) {
            return ResponseEntity.badRequest().build();
        }
        boolean criado = produtoService.inserir(produto);
        if (criado) {
            return ResponseEntity.status(HttpStatus.CREATED).body(produto);
        }
        return ResponseEntity.badRequest().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produto> atualizar(@PathVariable("id") int id, @RequestBody(required = false) Produto produto) throws DAOException {
        if (produto == null) {
            return ResponseEntity.badRequest().build();
        }
        produto.setIdProduto(id);
        boolean atualizado = produtoService.atualizar(produto);
        if (atualizado) {
            return ResponseEntity.ok(produto);
        }
        // Produto nao encontrado (ID nao corresponde a nenhum registro)
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable("id") int id) {
        try {
            boolean removido = produtoService.deletar(id);
            if (removido) {
                return ResponseEntity.noContent().build();
            }
            // Se deletar retornou false ou produto nao encontrado
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        } catch (com.popFood.dao.DAOException e) {
            // Tratamento especifico para violao de constraint (ex: ON DELETE RESTRICT)
            String mensagemUsuario = "Não é possível excluir este produto.";
            if (e.getMessage() != null && e.getMessage().contains("histórico de vendas")) {
                mensagemUsuario = e.getMessage();
            }
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", mensagemUsuario));
        } catch (IllegalArgumentException e) {
            // Dados invalidos (nome vazio, preco invalido, etc.)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            // Erro inesperado - nao expor detalhes internos do banco
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Ocorreu um problema ao processar a exclusão do produto."));
        }
    }

    @GetMapping("/{id}/vendas")
    public ResponseEntity<Boolean> verificarVendas(@PathVariable("id") int id) {
        try {
            boolean temVendas = produtoService.possuiVendas(id);
            return ResponseEntity.ok(temVendas);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}