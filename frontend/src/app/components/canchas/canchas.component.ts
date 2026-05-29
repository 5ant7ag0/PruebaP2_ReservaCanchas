import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourtService } from '../../services/court.service';
import { Cancha } from '../../models/cancha.model';

@Component({
  selector: 'app-canchas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="canchas-container">
      <!-- Section Header -->
      <div class="section-header">
        <div>
          <h1>Gestión de Canchas</h1>
          <p>Administra las canchas disponibles del club deportivo, tarifas y capacidades.</p>
        </div>
        <button (click)="openCreateForm()" class="btn btn-primary">
          <span>➕</span> Nueva Cancha
        </button>
      </div>

      <!-- Main Content Grid -->
      <div class="content-layout">
        <!-- Courts Cards Grid -->
        <div class="courts-grid" [ngClass]="{'shrink-grid': showForm()}">
          <div *ngIf="courts.length === 0" class="no-data glass-panel">
            <p>No hay canchas registradas en el sistema. ¡Crea una nueva para comenzar!</p>
          </div>
          <div *ngFor="let c of courts" class="court-card glass-panel animate-fade-in">
            <div class="court-header">
              <span class="court-emoji">🏟️</span>
              <span class="badge" [ngClass]="{
                'badge-success': c.estado === 'DISPONIBLE',
                'badge-danger': c.estado === 'MANTENIMIENTO'
              }">{{ c.estado }}</span>
            </div>
            
            <div class="court-info">
              <h2>{{ c.nombre }}</h2>
              <span class="court-type">{{ c.tipo }}</span>
              <p class="court-desc">{{ c.descripcion || 'Sin descripción disponible' }}</p>
            </div>

            <div class="court-specs">
              <div class="spec-item">
                <span class="spec-label">Precio/Hora</span>
                <span class="spec-val">\${{ c.precioPorHora }}/hr</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Capacidad</span>
                <span class="spec-val">{{ c.capacidad || 10 }} jug.</span>
              </div>
            </div>

            <div class="court-actions">
              <button (click)="openEditForm(c)" class="btn btn-secondary btn-sm flex-grow-1">Editar</button>
              <button (click)="deleteCourt(c.id!)" class="btn btn-danger btn-sm">Eliminar</button>
            </div>
          </div>
        </div>

        <!-- Slide-in Form Panel -->
        <div *ngIf="showForm()" class="form-panel glass-panel animate-slide-in">
          <div class="form-panel-header">
            <h2>{{ editingCourtId ? 'Editar Cancha' : 'Nueva Cancha' }}</h2>
            <button (click)="closeForm()" class="close-btn">✕</button>
          </div>

          <form (submit)="saveCourt($event)" class="court-form">
            <div class="form-group">
              <label class="form-label">Nombre de Cancha</label>
              <input type="text" name="nombre" [(ngModel)]="courtForm.nombre" class="form-control" placeholder="Ej. Cancha Césped 1" required />
            </div>

            <div class="form-group">
              <label class="form-label">Tipo de Superficie</label>
              <select name="tipo" [(ngModel)]="courtForm.tipo" class="form-control" required>
                <option value="" disabled selected>Selecciona tipo...</option>
                <option value="Sintética">Sintética</option>
                <option value="Césped">Césped Natural</option>
                <option value="Parquet">Parquet / Coliseo</option>
                <option value="Tierra">Tierra / Arcilla</option>
              </select>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Precio por Hora ($)</label>
                <input type="number" step="0.5" name="precioPorHora" [(ngModel)]="courtForm.precioPorHora" class="form-control" min="0" placeholder="Ej. 15.0" required />
              </div>
              <div class="form-group">
                <label class="form-label">Capacidad (Jugadores)</label>
                <input type="number" name="capacidad" [(ngModel)]="courtForm.capacidad" class="form-control" min="2" placeholder="Ej. 10" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Estado de Disponibilidad</label>
              <select name="estado" [(ngModel)]="courtForm.estado" class="form-control" required>
                <option value="DISPONIBLE">DISPONIBLE</option>
                <option value="MANTENIMIENTO">MANTENIMIENTO</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Descripción / Detalles</label>
              <textarea name="descripcion" [(ngModel)]="courtForm.descripcion" rows="3" class="form-control" placeholder="Añade equipamiento, iluminación nocturna u observaciones..."></textarea>
            </div>

            <div class="form-actions mt-4">
              <button type="submit" class="btn btn-primary flex-grow-1">Guardar Cancha</button>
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
    .canchas-container {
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

    /* Cards Grid */
    .courts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 24px;
      flex-grow: 1;
      transition: all 0.35s ease;
    }

    .courts-grid.shrink-grid {
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    }

    @media (max-width: 992px) {
      .content-layout {
        flex-direction: column-reverse;
      }
      .courts-grid.shrink-grid {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      }
    }

    .court-card {
      padding: 24px;
      display: flex;
      flex-direction: column;
      height: 100%;
      border-radius: var(--radius-lg);
      position: relative;
      overflow: hidden;
      transition: transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast);
    }

    .court-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.4);
    }

    .court-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .court-emoji {
      font-size: 1.8rem;
      width: 46px;
      height: 46px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .court-info {
      flex-grow: 1;
      margin-bottom: 20px;
    }

    .court-info h2 {
      font-size: 1.3rem;
      color: #fff;
      margin-bottom: 4px;
    }

    .court-type {
      font-size: 0.8rem;
      color: var(--color-primary-hover);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .court-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin-top: 12px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .court-specs {
      display: flex;
      justify-content: space-between;
      background: rgba(0, 0, 0, 0.15);
      border-radius: var(--radius-md);
      padding: 12px 16px;
      border: 1px solid var(--border-glass);
      margin-bottom: 20px;
    }

    .spec-item {
      display: flex;
      flex-direction: column;
    }

    .spec-label {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .spec-val {
      font-family: var(--font-display);
      font-size: 0.95rem;
      font-weight: 600;
      color: #fff;
    }

    .court-actions {
      display: flex;
      gap: 12px;
    }

    .btn-sm {
      padding: 8px 14px;
      font-size: 0.85rem;
    }

    .flex-grow-1 {
      flex-grow: 1;
    }

    /* Slide-in Form Panel */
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
      transition: color var(--transition-fast);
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

    textarea.form-control {
      resize: vertical;
    }

    .no-data {
      grid-column: 1 / -1;
      padding: 60px 40px;
      text-align: center;
      color: var(--text-secondary);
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
export class CanchasComponent implements OnInit {
  protected courts: Cancha[] = [];
  protected readonly showForm = signal(false);
  protected editingCourtId: number | null = null;

  // Form Model
  protected courtForm: Cancha = this.getEmptyForm();

  // Custom Modal Properties
  protected showModal = false;
  protected modalTitle = 'Confirmar Acción';
  protected modalMessage = '';
  protected isConfirm = false;
  private pendingAction: (() => void) | null = null;

  constructor(private courtService: CourtService) {}

  ngOnInit(): void {
    this.loadCourts();
  }

  loadCourts(): void {
    this.courtService.getCourts().subscribe({
      next: (data) => this.courts = data,
      error: (err) => console.error('Error cargando canchas', err)
    });
  }

  getEmptyForm(): Cancha {
    return {
      nombre: '',
      tipo: '',
      precioPorHora: 15.0,
      capacidad: 10,
      descripcion: '',
      estado: 'DISPONIBLE'
    };
  }

  openCreateForm(): void {
    this.editingCourtId = null;
    this.courtForm = this.getEmptyForm();
    this.showForm.set(true);
  }

  openEditForm(court: Cancha): void {
    this.editingCourtId = court.id!;
    // Clone properties to avoid immediate binding in card before save
    this.courtForm = { ...court };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingCourtId = null;
  }

  saveCourt(event: Event): void {
    event.preventDefault();

    if (this.editingCourtId) {
      // Update
      this.courtService.updateCourt(this.editingCourtId, this.courtForm).subscribe({
        next: () => {
          this.loadCourts();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    } else {
      // Create
      this.courtService.createCourt(this.courtForm).subscribe({
        next: () => {
          this.loadCourts();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    }
  }

  deleteCourt(id: number): void {
    this.triggerConfirm('¿Estás seguro de que deseas eliminar esta cancha?', () => {
      this.courtService.deleteCourt(id).subscribe({
        next: () => this.loadCourts(),
        error: (err) => {
          console.error('Error al eliminar cancha', err);
          this.triggerAlert('Aviso del Sistema', 'No se pudo eliminar la cancha. Podría estar asociada a una reserva existente en la base de datos.');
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
    console.error('Error al guardar cancha', err);
    if (err.error && err.error.error) {
      this.triggerAlert('Error', err.error.error);
    } else {
      this.triggerAlert('Error', 'Ocurrió un error al guardar la cancha. Revisa los datos ingresados.');
    }
  }
}
