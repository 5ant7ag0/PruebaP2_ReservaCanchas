package org.example.service;

import org.example.entity.Cancha;
import org.example.repository.CanchaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CanchaServiceImpl implements CanchaService {

    @Autowired
    private CanchaRepository repository;

    @Override
    public List<Cancha> listarCanchas() {
        return repository.findAll();
    }

    @Override
    public Cancha obtenerCanchaPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("La cancha con ID " + id + " no existe."));
    }

    @Override
    public Cancha guardarCancha(Cancha cancha) {
        validarCancha(cancha);
        return repository.save(cancha);
    }

    @Override
    public Cancha actualizarCancha(Long id, Cancha canchaInfo) {
        Cancha cancha = obtenerCanchaPorId(id);
        
        cancha.setNombre(canchaInfo.getNombre());
        cancha.setTipo(canchaInfo.getTipo());
        cancha.setPrecioPorHora(canchaInfo.getPrecioPorHora());
        cancha.setCapacidad(canchaInfo.getCapacidad());
        cancha.setDescripcion(canchaInfo.getDescripcion());
        if (canchaInfo.getEstado() != null) {
            cancha.setEstado(canchaInfo.getEstado());
        }

        validarCancha(cancha);
        return repository.save(cancha);
    }

    @Override
    public void eliminarCancha(Long id) {
        Cancha cancha = obtenerCanchaPorId(id);
        repository.delete(cancha);
    }

    private void validarCancha(Cancha cancha) {
        if (cancha.getNombre() == null || cancha.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre de la cancha es obligatorio.");
        }
        if (cancha.getTipo() == null || cancha.getTipo().trim().isEmpty()) {
            throw new IllegalArgumentException("El tipo de cancha es obligatorio.");
        }
        if (cancha.getPrecioPorHora() == null || cancha.getPrecioPorHora() < 0.0) {
            throw new IllegalArgumentException("El precio por hora no puede ser negativo ni nulo.");
        }
        if (cancha.getCapacidad() != null && cancha.getCapacidad() < 0) {
            throw new IllegalArgumentException("La capacidad no puede ser negativa.");
        }
    }
}
