import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking.service';
import { CourtService } from '../../services/court.service';
import { ClientService } from '../../services/client.service';
import { Cancha } from '../../models/cancha.model';
import { Cliente } from '../../models/cliente.model';
import { Reserva } from '../../models/reserva.model';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reservas-container">
      <!-- Section Header -->
      <div class="section-header">
        <div>
          <h1>Gestión de Reservas</h1>
          <p>Organiza los horarios de juego, valida disponibilidad en tiempo real y calcula cotizaciones.</p>
        </div>
        <button (click)="openCreateForm()" class="btn btn-primary">
          <span class="btn-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </span>
          Nueva Reserva
        </button>
      </div>

      <!-- Main Content Grid -->
      <div class="content-layout">
        <!-- List Column -->
        <div class="list-column" [ngClass]="{'shrink-list': showForm()}">
          <div *ngIf="bookings.length === 0" class="no-data glass-panel">
            <p>No hay reservas registradas. ¡Crea una nueva reserva en el botón superior!</p>
          </div>
          <div class="bookings-grid">
            <div *ngFor="let b of bookings" class="booking-card glass-panel animate-fade-in" [ngClass]="{'cancelled-card': b.estado === 'CANCELADA'}">
              <div class="card-glow"></div>
              
              <div class="booking-card-header">
                <div>
                  <h3>{{ b.cancha.nombre }}</h3>
                  <span class="cancha-subinfo">{{ b.cancha.tipo }} | \${{ b.cancha.precioPorHora }}/hr</span>
                </div>
                <span class="badge" [ngClass]="{
                  'badge-success': b.estado === 'CONFIRMADA',
                  'badge-danger': b.estado === 'CANCELADA'
                }">{{ b.estado }}</span>
              </div>

              <div class="booking-card-body">
                <!-- User Row -->
                <div class="info-row">
                  <span class="info-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </span>
                  <div>
                    <label>Cliente</label>
                    <strong>{{ b.cliente.nombre }}</strong>
                    <span class="client-email">{{ b.cliente.email }}</span>
                  </div>
                </div>

                <!-- Date Row -->
                <div class="info-row">
                  <span class="info-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </span>
                  <div>
                    <label>Fecha de Juego</label>
                    <strong>{{ b.fechaReserva }}</strong>
                  </div>
                </div>

                <!-- Clock Row -->
                <div class="info-row">
                  <span class="info-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  </span>
                  <div>
                    <label>Horario</label>
                    <strong>{{ b.horaInicio.substring(0, 5) }} - {{ b.horaFin.substring(0, 5) }}</strong>
                  </div>
                </div>

                <div class="price-row mt-4">
                  <span>Costo Total</span>
                  <strong class="price-val">\${{ b.precioTotal | number:'1.2-2' }}</strong>
                </div>
              </div>

              <!-- Actions row -->
              <div class="booking-card-actions mt-3">
                <div class="actions-flex" *ngIf="b.estado === 'CONFIRMADA'">
                  <button (click)="openEditForm(b)" class="btn btn-secondary btn-sm flex-grow-1">
                    Editar
                  </button>
                  <button (click)="cancelBooking(b.id!)" class="btn btn-danger btn-sm flex-grow-1">
                    Cancelar
                  </button>
                </div>
                <div *ngIf="b.estado === 'CANCELADA'" class="cancelled-badge-text">
                  Reserva Liberada
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Slide-in Form Panel -->
        <div *ngIf="showForm()" class="form-panel glass-panel animate-slide-in">
          <div class="form-panel-header">
            <h2>{{ editingBookingId ? 'Editar Reserva' : 'Nueva Reserva' }}</h2>
            <button (click)="closeForm()" class="close-btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="close-svg">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <form (submit)="saveBooking($event)" class="booking-form">
            <!-- Court Select -->
            <div class="form-group">
              <label class="form-label">Seleccionar Cancha</label>
              <select name="canchaId" [(ngModel)]="formCanchaId" (change)="onFormChange()" class="form-control" required>
                <option value="" disabled selected>Selecciona cancha...</option>
                <option *ngFor="let c of courts" [value]="c.id" [disabled]="c.estado !== 'DISPONIBLE' && c.id !== originalCanchaId">
                  {{ c.nombre }} ({{ c.tipo }} - \${{ c.precioPorHora }}/hr) {{ c.estado === 'MANTENIMIENTO' ? '[EN MANTENIMIENTO]' : '' }}
                </option>
              </select>
            </div>

            <!-- Client Select -->
            <div class="form-group">
              <label class="form-label">Seleccionar Cliente</label>
              <select name="clienteId" [(ngModel)]="formClienteId" class="form-control" required>
                <option value="" disabled selected>Selecciona cliente...</option>
                <option *ngFor="let cl of clients" [value]="cl.id">
                  {{ cl.nombre }} ({{ cl.email }})
                </option>
              </select>
            </div>

            <!-- Date Input -->
            <div class="form-group">
              <label class="form-label">Fecha del Partido</label>
              <input type="date" name="fechaReserva" [(ngModel)]="formFechaReserva" (change)="onFormChange()" class="form-control" required />
            </div>

            <!-- Time Slots -->
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Hora Inicio</label>
                <input type="time" name="horaInicio" [(ngModel)]="formHoraInicio" (change)="onFormChange()" class="form-control" required />
              </div>
              <div class="form-group">
                <label class="form-label">Hora Fin</label>
                <input type="time" name="horaFin" [(ngModel)]="formHoraFin" (change)="onFormChange()" class="form-control" required />
              </div>
            </div>

            <!-- Live Overlap Warning Badge -->
            <div class="live-availability-container">
              <div *ngIf="availabilityStatus() === 'checking'" class="availability-status checking">
                <span class="loader-dot"></span> Comprobando disponibilidad...
              </div>
              <div *ngIf="availabilityStatus() === 'available'" class="availability-status success">
                <span class="status-dot success-dot"></span> ✓ Horario Disponible
              </div>
              <div *ngIf="availabilityStatus() === 'overlap'" class="availability-status danger">
                <span class="status-dot danger-dot"></span> ⚠ Conflicto: Horario ya reservado
              </div>
            </div>

            <!-- Price Quote Widget -->
            <div *ngIf="estimatedPrice() > 0" class="price-quote-widget animate-fade-in">
              <div class="quote-header">Estimación de Costo</div>
              <div class="quote-body">
                <div>
                  <p class="quote-hours">Duración: {{ calculatedHours().toFixed(1) }} hr(s)</p>
                  <p class="quote-rate">Tarifa: \${{ selectedCourtHourlyRate() }}/hr</p>
                </div>
                <div class="quote-total">\${{ estimatedPrice().toFixed(2) }}</div>
              </div>
            </div>

            <div class="form-actions mt-4">
              <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="availabilityStatus() !== 'available'">
                {{ editingBookingId ? 'Actualizar Reserva' : 'Confirmar Reserva' }}
              </button>
              <button type="button" (click)="closeForm()" class="btn btn-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Custom Glassmorphism Dialog Modal (Confirm & Alert) -->
      <div *ngIf="showModal" class="confirm-modal-overlay animate-fade-in">
        <div class="confirm-modal-box glass-panel animate-scale-up">
          <div class="confirm-modal-icon" [ngClass]="{'info-modal-icon': !isConfirm}">
            {{ isConfirm ? '⚠️' : 'ℹ️' }}
          </div>
          <h3>{{ modalTitle }}</h3>
          <p>{{ modalMessage }}</p>
          <div class="confirm-modal-actions">
            <button *ngIf="isConfirm" (click)="onModalSuccess()" class="btn btn-danger">Confirmar</button>
            <button *ngIf="!isConfirm" (click)="closeModal()" class="btn btn-primary">Aceptar</button>
            <button *ngIf="isConfirm" (click)="closeModal()" class="btn btn-secondary">Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reservas-container {
      padding: 10px 0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .section-header h1 {
      font-size: 2.2rem;
      margin-bottom: 6px;
      background: linear-gradient(90deg, #fff, var(--text-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .section-header p {
      color: var(--text-secondary);
    }

    .content-layout {
      display: flex;
      gap: 30px;
      align-items: flex-start;
      position: relative;
    }

    .btn-icon {
      width: 16px;
      height: 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-icon svg {
      width: 100%;
      height: 100%;
    }

    /* List Column */
    .list-column {
      flex-grow: 1;
      transition: all 0.35s ease;
    }

    .bookings-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }

    .booking-card {
      padding: 24px;
      border-radius: var(--radius-lg);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: all var(--transition-fast);
    }

    .booking-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
      border-color: rgba(255, 255, 255, 0.12);
    }

    .booking-card.cancelled-card {
      opacity: 0.55;
    }

    .card-glow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--color-primary), #3b82f6);
    }

    .cancelled-card .card-glow {
      background: var(--color-danger);
    }

    .booking-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }

    .booking-card-header h3 {
      font-size: 1.15rem;
      color: #fff;
    }

    .cancha-subinfo {
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .info-row {
      display: flex;
      gap: 15px;
      margin-bottom: 12px;
      align-items: flex-start;
    }

    .info-icon {
      width: 32px;
      height: 32px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
      color: var(--color-primary-hover);
    }

    .info-icon svg {
      width: 100%;
      height: 100%;
    }

    .info-row label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 2px;
    }

    .info-row strong {
      font-size: 0.9rem;
      color: #fff;
    }

    .client-email {
      display: block;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid var(--border-glass);
    }

    .price-row span {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .price-val {
      font-family: var(--font-display);
      font-size: 1.3rem;
      color: #38bdf8;
    }

    /* Actions styles */
    .actions-flex {
      display: flex;
      gap: 10px;
      width: 100%;
    }

    .btn-cancel-booking {
      background: rgba(239, 68, 68, 0.05);
      border: 1px solid rgba(239, 68, 68, 0.15);
      color: #f87171;
    }

    .btn-cancel-booking:hover {
      background: rgba(239, 68, 68, 0.15);
      border-color: rgba(239, 68, 68, 0.3);
      color: #fff;
      transform: none;
    }

    .cancelled-badge-text {
      text-align: center;
      font-size: 0.8rem;
      color: var(--text-muted);
      font-weight: 500;
      padding: 6px 0;
    }

    /* Form Panel */
    .form-panel {
      width: 380px;
      padding: 24px;
      position: sticky;
      top: 20px;
      flex-shrink: 0;
      z-index: 10;
    }

    @media (max-width: 992px) {
      .form-panel {
        width: 100%;
        position: relative;
        top: 0;
      }
    }

    .form-panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--border-glass);
      padding-bottom: 12px;
    }

    .form-panel-header h2 {
      font-size: 1.4rem;
      color: #fff;
    }

    .close-btn {
      background: none;
      border: none;
      color: var(--text-secondary);
      font-size: 1.2rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      transition: color var(--transition-fast);
    }

    .close-svg {
      width: 18px;
      height: 18px;
    }

    .close-btn:hover {
      color: #fff;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
    }

    .flex-grow-1 {
      flex-grow: 1;
    }

    .mt-3 {
      margin-top: 15px;
    }

    .mt-4 {
      margin-top: 20px;
    }

    .no-data {
      padding: 60px 40px;
      text-align: center;
      color: var(--text-secondary);
    }

    /* Live Availability checking styles */
    .live-availability-container {
      margin: 12px 0 20px 0;
    }

    .availability-status {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      font-weight: 500;
      border: 1px solid transparent;
    }

    .availability-status.checking {
      background: rgba(255, 255, 255, 0.02);
      border-color: var(--border-glass);
      color: var(--text-secondary);
    }

    .availability-status.success {
      background: rgba(16, 185, 129, 0.08);
      border-color: rgba(16, 185, 129, 0.25);
      color: #34d399;
    }

    .availability-status.danger {
      background: rgba(239, 68, 68, 0.08);
      border-color: rgba(239, 68, 68, 0.25);
      color: #f87171;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .success-dot {
      background-color: var(--color-success);
      box-shadow: 0 0 8px var(--color-success);
    }

    .danger-dot {
      background-color: var(--color-danger);
      box-shadow: 0 0 8px var(--color-danger);
    }

    /* Quote widget styles */
    .price-quote-widget {
      background: rgba(37, 99, 235, 0.08);
      border: 1px solid rgba(37, 99, 235, 0.25);
      border-radius: var(--radius-md);
      padding: 16px;
      margin-bottom: 20px;
    }

    .quote-header {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 0.05em;
      margin-bottom: 8px;
    }

    .quote-body {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .quote-hours {
      font-size: 0.85rem;
      color: #fff;
      font-weight: 500;
    }

    .quote-rate {
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .quote-total {
      font-family: var(--font-display);
      font-size: 1.6rem;
      font-weight: 700;
      color: #38bdf8;
    }

    /* Loader elements */
    .loader-dot {
      width: 6px;
      height: 6px;
      background: var(--text-secondary);
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out both;
    }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }

    /* Animations */
    .animate-fade-in {
      animation: fadeIn var(--transition-fast) ease-out;
    }

    .animate-slide-in {
      animation: slideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(30px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class ReservasComponent implements OnInit {
  protected bookings: Reserva[] = [];
  protected courts: Cancha[] = [];
  protected clients: Cliente[] = [];

  protected readonly showForm = signal(false);
  protected editingBookingId: number | null = null;
  protected originalCanchaId: number | null = null;

  // Form selections
  protected formCanchaId = '';
  protected formClienteId = '';
  protected formFechaReserva = new Date().toISOString().substring(0, 10);
  protected formHoraInicio = '12:00';
  protected formHoraFin = '13:00';

  // State calculations signals
  protected readonly availabilityStatus = signal<'idle' | 'checking' | 'available' | 'overlap'>('idle');
  protected readonly estimatedPrice = signal(0.0);
  protected readonly calculatedHours = signal(0.0);
  protected readonly selectedCourtHourlyRate = signal(0.0);

  // Custom Modal Properties
  protected showModal = false;
  protected modalTitle = 'Confirmar Acción';
  protected modalMessage = '';
  protected isConfirm = false;
  private pendingAction: (() => void) | null = null;

  constructor(
    private bookingService: BookingService,
    private courtService: CourtService,
    private clientService: ClientService
  ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.loadCourts();
    this.loadClients();
  }

  loadBookings(): void {
    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.bookings = data.sort((x, y) => {
          if (x.estado !== y.estado) {
            return x.estado === 'CONFIRMADA' ? -1 : 1;
          }
          return y.fechaReserva.localeCompare(x.fechaReserva);
        });
      },
      error: (err) => console.error('Error cargando reservas', err)
    });
  }

  loadCourts(): void {
    this.courtService.getCourts().subscribe({
      next: (data) => this.courts = data,
      error: (err) => console.error('Error cargando canchas', err)
    });
  }

  loadClients(): void {
    this.clientService.getClients().subscribe({
      next: (data) => this.clients = data,
      error: (err) => console.error('Error cargando clientes', err)
    });
  }

  openCreateForm(): void {
    this.editingBookingId = null;
    this.originalCanchaId = null;
    this.formCanchaId = '';
    this.formClienteId = '';
    this.formFechaReserva = new Date().toISOString().substring(0, 10);
    this.formHoraInicio = '12:00';
    this.formHoraFin = '13:00';
    
    this.availabilityStatus.set('idle');
    this.estimatedPrice.set(0.0);
    this.calculatedHours.set(0.0);
    this.selectedCourtHourlyRate.set(0.0);
    this.showForm.set(true);
  }

  openEditForm(booking: Reserva): void {
    this.editingBookingId = booking.id!;
    this.originalCanchaId = booking.cancha.id!;
    this.formCanchaId = booking.cancha.id!.toString();
    this.formClienteId = booking.cliente.id!.toString();
    this.formFechaReserva = booking.fechaReserva;
    this.formHoraInicio = booking.horaInicio.substring(0, 5);
    this.formHoraFin = booking.horaFin.substring(0, 5);

    this.calculateEstimatedPrice();
    this.checkAvailability();
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingBookingId = null;
    this.originalCanchaId = null;
  }

  onFormChange(): void {
    this.calculateEstimatedPrice();
    this.checkAvailability();
  }

  calculateEstimatedPrice(): void {
    if (!this.formCanchaId || !this.formHoraInicio || !this.formHoraFin) {
      this.estimatedPrice.set(0.0);
      return;
    }

    const court = this.courts.find(c => c.id === Number(this.formCanchaId));
    if (!court) {
      this.estimatedPrice.set(0.0);
      return;
    }

    this.selectedCourtHourlyRate.set(court.precioPorHora);

    try {
      const [startH, startM] = this.formHoraInicio.split(':').map(Number);
      const [endH, endM] = this.formHoraFin.split(':').map(Number);

      const totalStartMin = startH * 60 + startM;
      const totalEndMin = endH * 60 + endM;

      if (totalEndMin > totalStartMin) {
        const hours = (totalEndMin - totalStartMin) / 60.0;
        this.calculatedHours.set(hours);
        this.estimatedPrice.set(hours * court.precioPorHora);
      } else {
        this.estimatedPrice.set(0.0);
        this.calculatedHours.set(0.0);
      }
    } catch {
      this.estimatedPrice.set(0.0);
      this.calculatedHours.set(0.0);
    }
  }

  checkAvailability(): void {
    if (!this.formCanchaId || !this.formFechaReserva || !this.formHoraInicio || !this.formHoraFin) {
      this.availabilityStatus.set('idle');
      return;
    }

    const [startH, startM] = this.formHoraInicio.split(':').map(Number);
    const [endH, endM] = this.formHoraFin.split(':').map(Number);
    if ((endH * 60 + endM) <= (startH * 60 + startM)) {
      this.availabilityStatus.set('idle');
      return;
    }

    this.availabilityStatus.set('checking');

    this.bookingService.checkAvailability(
      Number(this.formCanchaId),
      this.formFechaReserva,
      this.formHoraInicio,
      this.formHoraFin,
      this.editingBookingId || undefined
    ).subscribe({
      next: (res) => {
        this.availabilityStatus.set(res.disponible ? 'available' : 'overlap');
      },
      error: (err) => {
        console.error('Error checking slot availability', err);
        this.availabilityStatus.set('idle');
      }
    });
  }

  saveBooking(event: Event): void {
    event.preventDefault();

    if (this.availabilityStatus() !== 'available') {
      this.triggerAlert('Imposible Guardar', 'El horario seleccionado no está disponible o la información está incompleta.');
      return;
    }

    const selectedCourt = this.courts.find(c => c.id === Number(this.formCanchaId));
    const selectedClient = this.clients.find(cl => cl.id === Number(this.formClienteId));

    if (!selectedCourt || !selectedClient) return;

    const formatTime = (time: string) => {
      return time.length === 5 ? time + ':00' : time;
    };

    const bookingData: Reserva = {
      cancha: selectedCourt,
      cliente: selectedClient,
      fechaReserva: this.formFechaReserva,
      horaInicio: formatTime(this.formHoraInicio),
      horaFin: formatTime(this.formHoraFin),
      estado: 'CONFIRMADA'
    };

    if (this.editingBookingId) {
      bookingData.id = this.editingBookingId;
      this.bookingService.updateBooking(this.editingBookingId, bookingData).subscribe({
        next: () => {
          this.loadBookings();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    } else {
      this.bookingService.createBooking(bookingData).subscribe({
        next: () => {
          this.loadBookings();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    }
  }

  cancelBooking(id: number): void {
    this.triggerConfirm('¿Estás seguro de que deseas cancelar esta reserva? El horario se liberará de forma inmediata.', () => {
      this.bookingService.cancelBooking(id).subscribe({
        next: () => this.loadBookings(),
        error: (err) => {
          console.error('Error al cancelar la reserva', err);
          this.triggerAlert('Aviso del Sistema', 'Ocurrió un error al intentar cancelar la reserva.');
        }
      });
    });
  }

  // Unified Modal Helper Methods
  triggerConfirm(message: string, action: () => void): void {
    this.modalTitle = '¿Confirmar Acción?';
    this.modalMessage = message;
    this.isConfirm = true;
    this.pendingAction = action;
    this.showModal = true;
  }

  triggerAlert(title: string, message: string): void {
    this.modalTitle = title;
    this.modalMessage = message;
    this.isConfirm = false;
    this.pendingAction = null;
    this.showModal = true;
  }

  onModalSuccess(): void {
    if (this.pendingAction) {
      this.pendingAction();
    }
    this.closeModal();
  }

  closeModal(): void {
    this.showModal = false;
    this.pendingAction = null;
  }

  private handleError(err: any): void {
    console.error('Error guardando reserva', err);
    if (err.error && err.error.error) {
      this.triggerAlert('Error', err.error.error);
    } else {
      this.triggerAlert('Error', 'Ocurrió un error al procesar la reserva. Verifica los campos.');
    }
  }
}
