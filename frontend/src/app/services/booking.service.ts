import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reserva } from '../models/reserva.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private apiUrl = 'http://localhost:8080/api/reservas';

  constructor(private http: HttpClient) {}

  getBookings(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiUrl);
  }

  getBooking(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/${id}`);
  }

  createBooking(booking: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>(this.apiUrl, booking);
  }

  updateBooking(id: number, booking: Reserva): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}`, booking);
  }

  cancelBooking(id: number): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  checkAvailability(canchaId: number, fecha: string, horaInicio: string, horaFin: string, excludeId?: number): Observable<{ disponible: boolean }> {
    let params = new HttpParams()
      .set('canchaId', canchaId.toString())
      .set('fecha', fecha)
      .set('horaInicio', horaInicio)
      .set('horaFin', horaFin);

    if (excludeId) {
      params = params.set('excludeId', excludeId.toString());
    }

    return this.http.get<{ disponible: boolean }>(`${this.apiUrl}/disponibilidad`, { params });
  }
}
