package org.example.service;

import org.example.entity.Cancha;
import java.util.List;

public interface CanchaService {
    List<Cancha> listarCanchas();
    Cancha obtenerCanchaPorId(Long id);
    Cancha guardarCancha(Cancha cancha);
    Cancha actualizarCancha(Long id, Cancha canchaInfo);
    void eliminarCancha(Long id);
}
