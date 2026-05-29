import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../services/client.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="clientes-container">
      <!-- Section Header -->
      <div class="section-header">
        <div>
          <h1>Gestión de Clientes</h1>
          <p>Administra los datos de contacto y direcciones de los miembros y clientes del club.</p>
        </div>
        <button (click)="openCreateForm()" class="btn btn-primary">
          <span>➕</span> Nuevo Cliente
        </button>
      </div>

      <!-- Search and Controls Row -->
      <div class="controls-row glass-panel mb-4">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" [(ngModel)]="searchTerm" class="search-input" placeholder="Buscar por nombre, correo electrónico o teléfono..." />
        </div>
      </div>

      <!-- Main Columns -->
      <div class="content-layout">
        <!-- Clients Table -->
        <div class="table-column" [ngClass]="{'shrink-table': showForm()}">
          <div class="glass-table-container">
            <table class="glass-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th style="width: 170px;">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngIf="filteredClients.length === 0">
                  <td colspan="5" class="text-center py-5 text-muted">
                    No se encontraron clientes registrados con ese criterio.
                  </td>
                </tr>
                <tr *ngFor="let c of filteredClients" class="animate-fade-in">
                  <td>
                    <div class="client-name-cell">
                      <div class="avatar">{{ c.nombre.substring(0,2) | uppercase }}</div>
                      <strong>{{ c.nombre }}</strong>
                    </div>
                  </td>
                  <td><a [href]="'mailto:' + c.email" class="email-link">{{ c.email }}</a></td>
                  <td>{{ c.telefono || '—' }}</td>
                  <td>{{ c.direccion || '—' }}</td>
                  <td>
                    <div class="table-actions">
                      <button (click)="openEditForm(c)" class="btn btn-secondary btn-xs">Editar</button>
                      <button (click)="deleteClient(c.id!)" class="btn btn-danger btn-xs">Eliminar</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Slide-in Form Panel -->
        <div *ngIf="showForm()" class="form-panel glass-panel animate-slide-in">
          <div class="form-panel-header">
            <h2>{{ editingClientId ? 'Editar Cliente' : 'Nuevo Cliente' }}</h2>
            <button (click)="closeForm()" class="close-btn">✕</button>
          </div>

          <form (submit)="saveClient($event)" class="client-form">
            <div class="form-group">
              <label class="form-label">Nombre Completo</label>
              <input type="text" name="nombre" [(ngModel)]="clientForm.nombre" class="form-control" placeholder="Ej. Santiago ITQ" required />
            </div>

            <div class="form-group">
              <label class="form-label">Correo Electrónico</label>
              <input type="email" name="email" [(ngModel)]="clientForm.email" class="form-control" placeholder="santiago@example.com" required />
            </div>

            <div class="form-group">
              <label class="form-label">Número de Teléfono</label>
              <input type="text" name="telefono" [(ngModel)]="clientForm.telefono" class="form-control" placeholder="Ej. 0999999999" />
            </div>

            <div class="form-group">
              <label class="form-label">Dirección Domiciliaria</label>
              <input type="text" name="direccion" [(ngModel)]="clientForm.direccion" class="form-control" placeholder="Ej. Av. 10 de Agosto, Quito" />
            </div>

            <div class="form-actions mt-4">
              <button type="submit" class="btn btn-primary flex-grow-1">Guardar Cliente</button>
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
    .clientes-container {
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

    .controls-row {
      padding: 16px 20px;
      border-radius: var(--radius-md);
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(0, 0, 0, 0.15);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      padding: 10px 16px;
      width: 100%;
      max-width: 480px;
    }

    .search-icon {
      font-size: 0.9rem;
      color: var(--text-muted);
    }

    .search-input {
      background: none;
      border: none;
      color: #fff;
      font-family: var(--font-sans);
      font-size: 0.9rem;
      outline: none;
      width: 100%;
    }

    .search-input::placeholder {
      color: var(--text-muted);
    }

    .content-layout {
      display: flex;
      gap: 30px;
      align-items: flex-start;
    }

    .table-column {
      flex-grow: 1;
      transition: all 0.35s ease;
    }

    @media (max-width: 992px) {
      .content-layout {
        flex-direction: column-reverse;
      }
    }

    .client-name-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--color-primary-glow);
      color: var(--color-primary-hover);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
      border: 1px solid rgba(37, 99, 235, 0.2);
    }

    .email-link {
      color: var(--color-primary-hover);
      text-decoration: none;
      transition: color var(--transition-fast);
    }

    .email-link:hover {
      color: #fff;
      text-decoration: underline;
    }

    .table-actions {
      display: flex;
      gap: 8px;
    }

    .btn-xs {
      padding: 6px 12px;
      font-size: 0.8rem;
      border-radius: var(--radius-sm);
    }

    .flex-grow-1 {
      flex-grow: 1;
    }

    .mb-4 {
      margin-bottom: 20px;
    }

    .mt-4 {
      margin-top: 20px;
    }

    .py-5 {
      padding: 40px 0;
    }

    .text-center {
      text-align: center;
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

    .form-actions {
      display: flex;
      gap: 12px;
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
export class ClientesComponent implements OnInit {
  protected clients: Cliente[] = [];
  protected searchTerm = '';
  protected readonly showForm = signal(false);
  protected editingClientId: number | null = null;

  // Form Model
  protected clientForm: Cliente = this.getEmptyForm();

  // Custom Modal Properties
  protected showModal = false;
  protected modalTitle = 'Confirmar Acción';
  protected modalMessage = '';
  protected isConfirm = false;
  private pendingAction: (() => void) | null = null;

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.clientService.getClients().subscribe({
      next: (data) => this.clients = data,
      error: (err) => console.error('Error cargando clientes', err)
    });
  }

  getEmptyForm(): Cliente {
    return {
      nombre: '',
      email: '',
      telefono: '',
      direccion: ''
    };
  }

  get filteredClients(): Cliente[] {
    if (!this.searchTerm.trim()) {
      return this.clients;
    }
    const term = this.searchTerm.toLowerCase();
    return this.clients.filter(c => 
      c.nombre.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      (c.telefono && c.telefono.includes(term))
    );
  }

  openCreateForm(): void {
    this.editingClientId = null;
    this.clientForm = this.getEmptyForm();
    this.showForm.set(true);
  }

  openEditForm(client: Cliente): void {
    this.editingClientId = client.id!;
    this.clientForm = { ...client };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingClientId = null;
  }

  saveClient(event: Event): void {
    event.preventDefault();

    if (this.editingClientId) {
      // Update
      this.clientService.updateClient(this.editingClientId, this.clientForm).subscribe({
        next: () => {
          this.loadClients();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    } else {
      // Create
      this.clientService.createClient(this.clientForm).subscribe({
        next: () => {
          this.loadClients();
          this.closeForm();
        },
        error: (err) => this.handleError(err)
      });
    }
  }

  deleteClient(id: number): void {
    this.triggerConfirm('¿Estás seguro de que deseas eliminar este cliente?', () => {
      this.clientService.deleteClient(id).subscribe({
        next: () => this.loadClients(),
        error: (err) => {
          console.error('Error al eliminar cliente', err);
          this.triggerAlert('Aviso del Sistema', 'No se pudo eliminar el cliente. Podría estar asociado a reservas en la base de datos.');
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
    console.error('Error al guardar cliente', err);
    if (err.error && err.error.error) {
      this.triggerAlert('Error', err.error.error);
    } else {
      this.triggerAlert('Error', 'Ocurrió un error al guardar el cliente. Asegúrate de ingresar un correo electrónico único y válido.');
    }
  }
}
