package org.example.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "canchas")
public class Cancha {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String tipo; // Sintética, Parquet, Césped, etc.

    @Column(name = "precio_por_hora", nullable = false)
    private Double precioPorHora;

    private Integer capacidad;
    private String descripcion;

    @Column(nullable = false)
    private String estado = "DISPONIBLE"; // DISPONIBLE, MANTENIMIENTO, OCUPADA

    public Cancha() {}

    public Cancha(String nombre, String tipo, Double precioPorHora, Integer capacidad, String descripcion, String estado) {
        this.nombre = nombre;
        this.tipo = tipo;
        this.precioPorHora = precioPorHora;
        this.capacidad = capacidad;
        this.descripcion = descripcion;
        if (estado != null) {
            this.estado = estado;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public Double getPrecioPorHora() { return precioPorHora; }
    public void setPrecioPorHora(Double precioPorHora) { this.precioPorHora = precioPorHora; }

    public Integer getCapacidad() { return capacidad; }
    public void setCapacidad(Integer capacidad) { this.capacidad = capacidad; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
}
