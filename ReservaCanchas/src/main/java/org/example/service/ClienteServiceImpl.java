package org.example.service;

import org.example.entity.Cliente;
import org.example.repository.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ClienteServiceImpl implements ClienteService {

    @Autowired
    private ClienteRepository repository;

    @Override
    public List<Cliente> listarClientes() {
        return repository.findAll();
    }

    @Override
    public Cliente obtenerClientePorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("El cliente con ID " + id + " no existe."));
    }

    @Override
    public Cliente guardarCliente(Cliente cliente) {
        validarCliente(cliente, null);
        return repository.save(cliente);
    }

    @Override
    public Cliente actualizarCliente(Long id, Cliente clienteInfo) {
        Cliente cliente = obtenerClientePorId(id);
        
        cliente.setNombre(clienteInfo.getNombre());
        cliente.setEmail(clienteInfo.getEmail());
        cliente.setTelefono(clienteInfo.getTelefono());
        cliente.setDireccion(clienteInfo.getDireccion());

        validarCliente(cliente, id);
        return repository.save(cliente);
    }

    @Override
    public void eliminarCliente(Long id) {
        Cliente cliente = obtenerClientePorId(id);
        repository.delete(cliente);
    }

    private void validarCliente(Cliente cliente, Long currentId) {
        if (cliente.getNombre() == null || cliente.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre del cliente es obligatorio.");
        }
        if (cliente.getEmail() == null || cliente.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("El email del cliente es obligatorio.");
        }
        if (!cliente.getEmail().contains("@")) {
            throw new IllegalArgumentException("El email ingresado no es válido.");
        }

        // Validar que el email sea único en la BD
        Optional<Cliente> duplicado = repository.findByEmail(cliente.getEmail());
        if (duplicado.isPresent()) {
            // Si estamos guardando uno nuevo (currentId es null) o actualizando y el ID del duplicado es diferente
            if (currentId == null || !duplicado.get().getId().equals(currentId)) {
                throw new IllegalArgumentException("El correo electrónico ya se encuentra registrado por otro cliente.");
            }
        }
    }
}
