package org.example.service;

import org.example.entity.Reserva;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ReservaService {
    List<Reserva> listarReservas();
    Reserva obtenerReservaPorId(Long id);
    Reserva registrarReserva(Reserva reserva);
    Reserva actualizarReserva(Long id, Reserva reservaInfo);
    Reserva cancelarReserva(Long id);
    boolean validarDisponibilidad(Long canchaId, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin, Long excludeId);
}
