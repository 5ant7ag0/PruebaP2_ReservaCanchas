import { Cancha } from './cancha.model';
import { Cliente } from './cliente.model';

export interface Reserva {
  id?: number;
  cancha: Cancha;
  cliente: Cliente;
  fechaReserva: string; // yyyy-MM-dd
  horaInicio: string;   // HH:mm:ss or HH:mm
  horaFin: string;      // HH:mm:ss or HH:mm
  fechaCreacion?: string;
  precioTotal?: number;
  estado?: string;      // CONFIRMADA, CANCELADA
}
