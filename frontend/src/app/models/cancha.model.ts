export interface Cancha {
  id?: number;
  nombre: string;
  tipo: string;
  precioPorHora: number;
  capacidad?: number;
  descripcion?: string;
  estado?: string; // DISPONIBLE, MANTENIMIENTO
}
