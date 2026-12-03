package com.popFood.controller;

import com.popFood.dao.DAOException;
import com.popFood.dto.AtualizarStatusRequest;
import com.popFood.dto.CriarPedidoRequest;
import com.popFood.dto.PedidoDetalhadoDTO;
import com.popFood.service.PedidoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController() {
        this.pedidoService = new PedidoService();
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody(required = false) CriarPedidoRequest request) {
        try {
            PedidoDetalhadoDTO criado = pedidoService.criarPedido(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(criado);
        } catch (IllegalArgumentException e) {
            return erro(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (DAOException e) {
            return erro(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> listar(
            @RequestParam(value = "cliente", required = false) String cliente,
            @RequestParam(value = "feirante", required = false) String feirante) {
        try {
            List<PedidoDetalhadoDTO> lista;
            if (cliente != null && !cliente.isBlank()) {
                lista = pedidoService.listarPorCliente(cliente);
            } else if (feirante != null && !feirante.isBlank()) {
                lista = pedidoService.listarPorFeirante(feirante);
            } else {
                lista = pedidoService.listarTodos();
            }
            return ResponseEntity.ok(lista);
        } catch (IllegalArgumentException e) {
            return erro(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (DAOException e) {
            return erro(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable("id") int id) {
        try {
            PedidoDetalhadoDTO pedido = pedidoService.buscarPorId(id);
            if (pedido == null) {
                return erro(HttpStatus.NOT_FOUND, "Pedido não encontrado.");
            }
            return ResponseEntity.ok(pedido);
        } catch (IllegalArgumentException e) {
            return erro(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (DAOException e) {
            return erro(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> atualizarStatus(
            @PathVariable("id") int id,
            @RequestBody(required = false) AtualizarStatusRequest request) {
        try {
            String novoStatus = request != null ? request.getStatus() : null;
            String cpfCliente = request != null ? request.getCpfCliente() : null;
            PedidoDetalhadoDTO atualizado = pedidoService.atualizarStatus(id, novoStatus, cpfCliente);
            if (atualizado == null) {
                return erro(HttpStatus.NOT_FOUND, "Pedido não encontrado.");
            }
            return ResponseEntity.ok(atualizado);
        } catch (IllegalArgumentException e) {
            return erro(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (DAOException e) {
            return erro(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    private ResponseEntity<Map<String, String>> erro(HttpStatus status, String mensagem) {
        String texto = mensagem != null ? mensagem : "Erro interno ao processar pedido.";
        Map<String, String> corpo = new LinkedHashMap<>();
        corpo.put("erro", texto);
        corpo.put("message", texto);
        return ResponseEntity.status(status).body(corpo);
    }
}
