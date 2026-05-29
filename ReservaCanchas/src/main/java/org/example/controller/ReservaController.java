package org.example.controller;

import org.example.entity.Reserva;
import org.example.service.ReservaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    @Autowired
    private ReservaService service;

    // GET: http://localhost:8080/api/reservas
    @GetMapping
    public List<Reserva> listar() {
        return service.listarReservas();
    }

    // GET: http://localhost:8080/api/reservas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        try {
            Reserva reserva = service.obtenerReservaPorId(id);
            return ResponseEntity.ok(reserva);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    // POST: http://localhost:8080/api/reservas
    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Reserva reserva) {
        try {
            Reserva nueva = service.registrarReserva(reserva);
            return ResponseEntity.status(HttpStatus.CREATED).body(nueva);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error interno al registrar la reserva: " + e.getMessage() + "\"}");
        }
    }

    // PUT: http://localhost:8080/api/reservas/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody Reserva reservaInfo) {
        try {
            Reserva actualizada = service.actualizarReserva(id, reservaInfo);
            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error interno al actualizar la reserva.\"}");
        }
    }

    // PUT: http://localhost:8080/api/reservas/{id}/cancelar
    @PutMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelar(@PathVariable Long id) {
        try {
            Reserva cancelada = service.cancelarReserva(id);
            return ResponseEntity.ok(cancelada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Error interno al cancelar la reserva.\"}");
        }
    }

    // GET: http://localhost:8080/api/reservas/disponibilidad?canchaId=1&fecha=2026-06-01&horaInicio=14:00&horaFin=15:00
    @GetMapping("/disponibilidad")
    public ResponseEntity<?> comprobarDisponibilidad(
            @RequestParam Long canchaId,
            @RequestParam String fecha,
            @RequestParam String horaInicio,
            @RequestParam String horaFin,
            @RequestParam(required = false) Long excludeId) {
        try {
            LocalDate d = LocalDate.parse(fecha);
            
            // Soportar formatos HH:mm y HH:mm:ss agregando segundos si es necesario
            LocalTime start = parsearHora(horaInicio);
            LocalTime end = parsearHora(horaFin);

            if (!end.isAfter(start)) {
                return ResponseEntity.badRequest().body("{\"error\": \"La hora de fin debe ser posterior a la de inicio.\"}");
            }

            boolean ocupada = service.validarDisponibilidad(canchaId, d, start, end, excludeId);
            return ResponseEntity.ok("{\"disponible\": " + !ocupada + "}");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"error\": \"Formato de parámetros inválido. Use fecha: yyyy-MM-dd, horaInicio: HH:mm (o HH:mm:ss), horaFin: HH:mm (o HH:mm:ss)\"}");
        }
    }

    private LocalTime parsearHora(String hora) {
        if (hora.length() == 5) { // HH:mm
            return LocalTime.parse(hora + ":00");
        }
        return LocalTime.parse(hora); // HH:mm:ss u otros
    }
}
