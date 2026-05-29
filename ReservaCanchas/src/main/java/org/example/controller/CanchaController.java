package org.example.controller;

import org.example.entity.Cancha;
import org.example.service.CanchaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/canchas")
public class CanchaController {

    @Autowired
    private CanchaService service;

    // GET: http://localhost:8080/api/canchas
    @GetMapping
    public List<Cancha> listar() {
        return service.listarCanchas();
    }

    // GET: http://localhost:8080/api/canchas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        try {
            Cancha cancha = service.obtenerCanchaPorId(id);
            return ResponseEntity.ok(cancha);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    // POST: http://localhost:8080/api/canchas
    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Cancha cancha) {
        try {
            Cancha nueva = service.guardarCancha(cancha);
            return ResponseEntity.status(HttpStatus.CREATED).body(nueva);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error interno al crear la cancha.\"}");
        }
    }

    // PUT: http://localhost:8080/api/canchas/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody Cancha canchaInfo) {
        try {
            Cancha actualizada = service.actualizarCancha(id, canchaInfo);
            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error interno al actualizar la cancha.\"}");
        }
    }

    // DELETE: http://localhost:8080/api/canchas/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            service.eliminarCancha(id);
            return ResponseEntity.ok("{\"mensaje\": \"Cancha eliminada con éxito.\"}");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error al eliminar la cancha. Podría estar asociada a una reserva existente.\"}");
        }
    }
}
