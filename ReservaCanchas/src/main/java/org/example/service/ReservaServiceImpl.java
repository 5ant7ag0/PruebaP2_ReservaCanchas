package org.example.service;

import org.example.entity.Cancha;
import org.example.entity.Cliente;
import org.example.entity.Reserva;
import org.example.repository.CanchaRepository;
import org.example.repository.ClienteRepository;
import org.example.repository.ReservaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class ReservaServiceImpl implements ReservaService {

    @Autowired
    private ReservaRepository repository;

    @Autowired
    private CanchaRepository canchaRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Override
    public List<Reserva> listarReservas() {
        return repository.findAll();
    }

    @Override
    public Reserva obtenerReservaPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("La reserva con ID " + id + " no existe."));
    }

    @Override
    @Transactional
    public Reserva registrarReserva(Reserva reserva) {
        // 1. Validar Cancha
        if (reserva.getCancha() == null || reserva.getCancha().getId() == null) {
            throw new IllegalArgumentException("Debe asignar una cancha válida a la reserva.");
        }
        Cancha canchaBD = canchaRepository.findById(reserva.getCancha().getId())
                .orElseThrow(() -> new IllegalArgumentException("La cancha especificada no existe."));
        reserva.setCancha(canchaBD);

        // Validar que la cancha esté disponible
        if (!"DISPONIBLE".equalsIgnoreCase(canchaBD.getEstado())) {
            throw new IllegalArgumentException("La cancha '" + canchaBD.getNombre() + "' no está disponible para reservas actualmente (Estado: " + canchaBD.getEstado() + ").");
        }

        // 2. Validar Cliente
        if (reserva.getCliente() == null || reserva.getCliente().getId() == null) {
            throw new IllegalArgumentException("Debe asignar un cliente válido a la reserva.");
        }
        Cliente clienteBD = clienteRepository.findById(reserva.getCliente().getId())
                .orElseThrow(() -> new IllegalArgumentException("El cliente especificado no existe."));
        reserva.setCliente(clienteBD);

        // 3. Validar Tiempos y Fechas
        validarHorarios(reserva.getFechaReserva(), reserva.getHoraInicio(), reserva.getHoraFin());

        // 4. Validar Overlap (Disponibilidad)
        boolean solapado = validarDisponibilidad(
                reserva.getCancha().getId(),
                reserva.getFechaReserva(),
                reserva.getHoraInicio(),
                reserva.getHoraFin(),
                null
        );
        if (solapado) {
            throw new IllegalArgumentException("Conflicto de horario: La cancha ya se encuentra reservada en el horario solicitado.");
        }

        // 5. Calcular Precio Total
        double precioTotal = calcularPrecio(reserva.getHoraInicio(), reserva.getHoraFin(), canchaBD.getPrecioPorHora());
        reserva.setPrecioTotal(precioTotal);
        reserva.setEstado("CONFIRMADA");

        return repository.save(reserva);
    }

    @Override
    @Transactional
    public Reserva actualizarReserva(Long id, Reserva reservaInfo) {
        Reserva reserva = obtenerReservaPorId(id);

        if ("CANCELADA".equalsIgnoreCase(reserva.getEstado())) {
            throw new IllegalArgumentException("No se puede modificar una reserva que ya ha sido cancelada.");
        }

        // 1. Validar Cancha
        if (reservaInfo.getCancha() == null || reservaInfo.getCancha().getId() == null) {
            throw new IllegalArgumentException("Debe asignar una cancha válida.");
        }
        Cancha canchaBD = canchaRepository.findById(reservaInfo.getCancha().getId())
                .orElseThrow(() -> new IllegalArgumentException("La cancha especificada no existe."));

        // 2. Validar Cliente
        if (reservaInfo.getCliente() == null || reservaInfo.getCliente().getId() == null) {
            throw new IllegalArgumentException("Debe asignar un cliente válido.");
        }
        Cliente clienteBD = clienteRepository.findById(reservaInfo.getCliente().getId())
                .orElseThrow(() -> new IllegalArgumentException("El cliente especificado no existe."));

        // 3. Validar Tiempos y Fechas
        validarHorarios(reservaInfo.getFechaReserva(), reservaInfo.getHoraInicio(), reservaInfo.getHoraFin());

        // 4. Validar Overlap (Disponibilidad) excluyendo el ID actual
        boolean solapado = validarDisponibilidad(
                canchaBD.getId(),
                reservaInfo.getFechaReserva(),
                reservaInfo.getHoraInicio(),
                reservaInfo.getHoraFin(),
                id
        );
        if (solapado) {
            throw new IllegalArgumentException("Conflicto de horario: La cancha ya se encuentra reservada en el horario solicitado.");
        }

        // 5. Asignar nuevos datos
        reserva.setCancha(canchaBD);
        reserva.setCliente(clienteBD);
        reserva.setFechaReserva(reservaInfo.getFechaReserva());
        reserva.setHoraInicio(reservaInfo.getHoraInicio());
        reserva.setHoraFin(reservaInfo.getHoraFin());
        if (reservaInfo.getEstado() != null) {
            reserva.setEstado(reservaInfo.getEstado());
        }

        // 6. Recalcular Precio Total
        double precioTotal = calcularPrecio(reserva.getHoraInicio(), reserva.getHoraFin(), canchaBD.getPrecioPorHora());
        reserva.setPrecioTotal(precioTotal);

        return repository.save(reserva);
    }

    @Override
    @Transactional
    public Reserva cancelarReserva(Long id) {
        Reserva reserva = obtenerReservaPorId(id);
        reserva.setEstado("CANCELADA");
        return repository.save(reserva);
    }

    @Override
    public boolean validarDisponibilidad(Long canchaId, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin, Long excludeId) {
        if (canchaId == null || fecha == null || horaInicio == null || horaFin == null) {
            throw new IllegalArgumentException("Todos los campos para verificar disponibilidad son obligatorios.");
        }
        return repository.existsOverlappingBooking(canchaId, fecha, horaInicio, horaFin, excludeId);
    }

    private void validarHorarios(LocalDate fecha, LocalTime inicio, LocalTime fin) {
        if (fecha == null) {
            throw new IllegalArgumentException("La fecha de reserva es obligatoria.");
        }
        if (inicio == null) {
            throw new IllegalArgumentException("La hora de inicio es obligatoria.");
        }
        if (fin == null) {
            throw new IllegalArgumentException("La hora de fin es obligatoria.");
        }
        if (fecha.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("La fecha de reserva no puede ser anterior al día de hoy.");
        }
        if (!fin.isAfter(inicio)) {
            throw new IllegalArgumentException("La hora de fin debe ser posterior a la hora de inicio.");
        }
    }

    private double calcularPrecio(LocalTime inicio, LocalTime fin, double precioPorHora) {
        Duration duracion = Duration.between(inicio, fin);
        double minutos = duracion.toMinutes();
        double horas = minutos / 60.0;
        return horas * precioPorHora;
    }
}
