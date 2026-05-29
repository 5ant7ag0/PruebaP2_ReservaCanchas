package org.example.repository;

import org.example.entity.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.cancha.id = :canchaId " +
           "AND r.fechaReserva = :fecha " +
           "AND r.estado != 'CANCELADA' " +
           "AND (:id IS NULL OR r.id != :id) " +
           "AND r.horaInicio < :horaFin " +
           "AND :horaInicio < r.horaFin")
    boolean existsOverlappingBooking(
        @Param("canchaId") Long canchaId,
        @Param("fecha") LocalDate fecha,
        @Param("horaInicio") LocalTime horaInicio,
        @Param("horaFin") LocalTime horaFin,
        @Param("id") Long id
    );

    List<Reserva> findByClienteId(Long clienteId);
    List<Reserva> findByCanchaId(Long canchaId);
}
