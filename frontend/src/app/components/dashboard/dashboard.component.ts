import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourtService } from '../../services/court.service';
import { ClientService } from '../../services/client.service';
import { BookingService } from '../../services/booking.service';
import { Cancha } from '../../models/cancha.model';
import { Reserva } from '../../models/reserva.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-wrapper">
      <!-- Welcome Header -->
      <div class="welcome-header animate-fade-in">
        <h1>Dashboard Analítico</h1>
        <p>Estadísticas y reportes gráficos en tiempo real del club deportivo.</p>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid animate-fade-in">
        <!-- Courts Stat -->
        <div class="stat-card glass-panel">
          <div class="stat-icon-svg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 22h20"></path>
              <path d="M5 22V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18"></path>
              <path d="M9 14h6"></path>
            </svg>
          </div>
          <div class="stat-info">
            <h3>Canchas Activas</h3>
            <div class="stat-number">{{ totalCourts() }}</div>
            <span class="stat-trend">Registradas</span>
          </div>
        </div>

        <!-- Clients Stat -->
        <div class="stat-card glass-panel">
          <div class="stat-icon-svg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            </svg>
          </div>
          <div class="stat-info">
            <h3>Clientes Activos</h3>
            <div class="stat-number">{{ totalClients() }}</div>
            <span class="stat-trend">Miembros del club</span>
          </div>
        </div>

        <!-- Bookings Stat -->
        <div class="stat-card glass-panel">
          <div class="stat-icon-svg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <div class="stat-info">
            <h3>Reservas Totales</h3>
            <div class="stat-number">{{ activeBookings() }}</div>
            <span class="stat-trend">Confirmadas</span>
          </div>
        </div>

        <!-- Revenue Stat -->
        <div class="stat-card glass-panel">
          <div class="stat-icon-svg text-success-svg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div class="stat-info">
            <h3>Ingresos Totales</h3>
            <div class="stat-number">\${{ totalRevenue() | number:'1.2-2' }}</div>
            <span class="stat-trend text-success">✓ Facturación activa</span>
          </div>
        </div>
      </div>

      <!-- Charts Column Layout -->
      <div class="charts-layout animate-fade-in">
        <!-- Left: Bar Chart Panel (Ingresos por Cancha) -->
        <div class="chart-panel glass-panel">
          <div class="chart-header">
            <h2>📊 Ingresos por Cancha</h2>
            <p>Facturación total calculada por cada cancha deportiva activa.</p>
          </div>
          
          <div class="bar-chart-container">
            <div *ngIf="barChartData.length === 0" class="no-chart-data">
              No hay ingresos registrados actualmente.
            </div>
            
            <div class="bar-chart-content" *ngIf="barChartData.length > 0">
              <div *ngFor="let item of barChartData" class="bar-column">
                <div class="bar-pill-wrapper">
                  <div class="bar-value-label">\${{ item.value | number:'1.0-0' }}</div>
                  <div class="bar-pill" [style.height.%]="item.percent > 0 ? item.percent : 4">
                    <div class="bar-pill-glow"></div>
                  </div>
                </div>
                <div class="bar-label-name">{{ item.name }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Donut Chart Panel (Reservas por Cancha) -->
        <div class="chart-panel glass-panel">
          <div class="chart-header">
            <h2>🍩 Distribución de Reservas</h2>
            <p>Popularidad y volumen de reservas confirmadas según cancha.</p>
          </div>

          <div class="donut-chart-container">
            <div *ngIf="donutChartData.length === 0" class="no-chart-data">
              No hay reservas confirmadas para graficar.
            </div>

            <div class="donut-chart-content" *ngIf="donutChartData.length > 0">
              <!-- SVG Donut Circle -->
              <div class="donut-svg-wrapper">
                <svg viewBox="0 0 100 100" class="donut-svg">
                  <!-- Base circular track -->
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255, 255, 255, 0.02)" stroke-width="8"></circle>
                  
                  <!-- Slices -->
                  <circle *ngFor="let slice of donutChartData"
                          cx="50" cy="50" r="40"
                          fill="transparent"
                          [attr.stroke]="slice.color"
                          stroke-width="8"
                          [attr.stroke-dasharray]="slice.strokeArray"
                          [attr.stroke-dashoffset]="slice.strokeOffset"
                          transform="rotate(-90 50 50)"
                          stroke-linecap="round"
                          class="donut-slice">
                  </circle>
                  
                  <!-- Inner glass circle center -->
                  <circle cx="50" cy="50" r="28" fill="#0A0F1D" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1"></circle>
                  <text x="50" y="47" text-anchor="middle" fill="#94A3B8" font-size="5.5" font-family="Plus Jakarta Sans" letter-spacing="0.05em">RESERVAS</text>
                  <text x="50" y="59" text-anchor="middle" fill="#FFF" font-size="12" font-family="Outfit" font-weight="700">{{ activeBookings() }}</text>
                </svg>
              </div>

              <!-- Legends -->
              <div class="donut-legends">
                <div *ngFor="let legend of donutChartData" class="legend-item">
                  <span class="legend-bullet" [style.background-color]="legend.color"></span>
                  <div class="legend-text">
                    <span class="legend-name">{{ legend.name }}</span>
                    <span class="legend-meta">{{ legend.count }} reserva(s) ({{ legend.percent.toFixed(0) }}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-wrapper {
      padding: 10px 0;
    }

    .welcome-header {
      margin-bottom: 30px;
    }

    .welcome-header h1 {
      font-size: 2.2rem;
      margin-bottom: 6px;
      background: linear-gradient(90deg, #fff, var(--text-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .welcome-header p {
      color: var(--text-secondary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px;
      position: relative;
      overflow: hidden;
    }

    .stat-icon-svg {
      width: 48px;
      height: 48px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      color: var(--color-primary-hover);
    }

    .stat-icon-svg svg {
      width: 100%;
      height: 100%;
    }

    .text-success-svg {
      color: var(--color-success) !important;
      background: rgba(16, 185, 129, 0.05) !important;
      border-color: rgba(16, 185, 129, 0.15) !important;
    }

    .stat-number {
      font-family: var(--font-display);
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.1;
      margin: 4px 0;
    }

    .stat-info h3 {
      font-size: 0.9rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .stat-trend {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    /* Charts Layout Grid */
    .charts-layout {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 30px;
    }

    @media (max-width: 900px) {
      .charts-layout {
        grid-template-columns: 1fr;
      }
    }

    .chart-panel {
      padding: 30px;
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      height: 460px;
    }

    .chart-header {
      margin-bottom: 30px;
    }

    .chart-header h2 {
      font-size: 1.4rem;
      color: #fff;
      margin-bottom: 4px;
    }

    .chart-header p {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .no-chart-data {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 250px;
      color: var(--text-muted);
      font-size: 0.9rem;
      border: 1px dashed var(--border-glass);
      border-radius: var(--radius-md);
    }

    /* Vertical Bar Chart styling */
    .bar-chart-container {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }

    .bar-chart-content {
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      height: 260px;
      padding-top: 20px;
      border-bottom: 1px solid var(--border-glass);
    }

    .bar-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 80px;
      height: 100%;
      justify-content: flex-end;
    }

    .bar-pill-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      height: 80%;
      justify-content: flex-end;
      position: relative;
    }

    .bar-value-label {
      font-family: var(--font-display);
      font-size: 0.85rem;
      font-weight: 600;
      color: #38bdf8;
      margin-bottom: 8px;
      opacity: 0.8;
      transition: opacity var(--transition-fast);
    }

    .bar-column:hover .bar-value-label {
      opacity: 1;
    }

    .bar-pill {
      width: 32px;
      background: linear-gradient(180deg, var(--color-primary-hover) 0%, var(--color-primary) 100%);
      border-radius: var(--radius-sm) var(--radius-sm) 0 0;
      position: relative;
      transition: height 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform var(--transition-fast);
      box-shadow: 0 0 15px rgba(37, 99, 235, 0.2);
    }

    .bar-column:hover .bar-pill {
      transform: scaleX(1.08);
      background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
      box-shadow: 0 0 25px rgba(37, 99, 235, 0.45);
    }

    .bar-pill-glow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background-color: #60a5fa;
      border-radius: var(--radius-sm) var(--radius-sm) 0 0;
    }

    .bar-label-name {
      font-family: var(--font-display);
      font-size: 0.8rem;
      color: var(--text-secondary);
      text-align: center;
      margin-top: 14px;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
      width: 100%;
    }

    /* Circular Donut Chart styling */
    .donut-chart-container {
      flex-grow: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .donut-chart-content {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      align-items: center;
      gap: 20px;
      width: 100%;
    }

    @media (max-width: 1100px) {
      .donut-chart-content {
        grid-template-columns: 1fr;
        justify-items: center;
      }
      .donut-legends {
        margin-top: 15px;
      }
    }

    .donut-svg-wrapper {
      width: 180px;
      height: 180px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .donut-svg {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 0 10px rgba(0, 0, 0, 0.3));
    }

    .donut-slice {
      transition: stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .donut-legends {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 220px;
      overflow-y: auto;
      padding-right: 5px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .legend-bullet {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: 0 0 8px rgba(255, 255, 255, 0.1);
    }

    .legend-text {
      display: flex;
      flex-direction: column;
    }

    .legend-name {
      font-size: 0.85rem;
      font-weight: 500;
      color: #fff;
      line-height: 1.2;
    }

    .legend-meta {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .animate-fade-in {
      animation: fadeIn var(--transition-fast) ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  protected readonly totalCourts = signal(0);
  protected readonly totalClients = signal(0);
  protected readonly activeBookings = signal(0);
  protected readonly totalRevenue = signal(0.0);

  protected courts: Cancha[] = [];
  protected bookings: Reserva[] = [];

  constructor(
    private courtService: CourtService,
    private clientService: ClientService,
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    // Load courts
    this.courtService.getCourts().subscribe({
      next: (data) => {
        this.courts = data;
        this.totalCourts.set(data.length);
      },
      error: (err) => console.error('Error cargando canchas', err)
    });

    // Load clients
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.totalClients.set(data.length);
      },
      error: (err) => console.error('Error cargando clientes', err)
    });

    // Load bookings
    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.bookings = data;
        
        // Calculate stats
        const activeCount = data.filter(b => b.estado === 'CONFIRMADA').length;
        this.activeBookings.set(activeCount);

        const revenue = data
          .filter(b => b.estado === 'CONFIRMADA')
          .reduce((sum, b) => sum + (b.precioTotal || 0.0), 0.0);
        this.totalRevenue.set(revenue);
      },
      error: (err) => console.error('Error cargando reservas', err)
    });
  }

  // Getter for Bar Chart Data (Ingresos por Cancha)
  get barChartData() {
    const dataMap: { [key: string]: number } = {};
    
    // Inicializar todas las canchas para que aparezcan en el gráfico aunque sea con 0 ingresos
    this.courts.forEach(c => {
      dataMap[c.nombre] = 0.0;
    });

    // Sumar ingresos de reservas confirmadas
    this.bookings
      .filter(b => b.estado === 'CONFIRMADA')
      .forEach(b => {
        dataMap[b.cancha.nombre] = (dataMap[b.cancha.nombre] || 0.0) + (b.precioTotal || 0.0);
      });

    const list = Object.keys(dataMap).map(name => ({
      name,
      value: dataMap[name]
    }));

    // Calcular el valor máximo para estimar las alturas porcentuales
    const max = Math.max(...list.map(d => d.value), 1.0);

    return list.map(d => ({
      ...d,
      percent: (d.value / max) * 100.0
    }));
  }

  // Getter for Donut Chart Data (Distribución de Reservas)
  get donutChartData() {
    const active = this.bookings.filter(b => b.estado === 'CONFIRMADA');
    const total = active.length;
    if (total === 0) return [];

    const dataMap: { [key: string]: number } = {};
    active.forEach(b => {
      dataMap[b.cancha.nombre] = (dataMap[b.cancha.nombre] || 0) + 1;
    });

    let accumulatedPercent = 0.0;
    // Colores modernos de la paleta
    const colors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

    return Object.keys(dataMap).map((name, i) => {
      const count = dataMap[name];
      const percent = (count / total) * 100.0;
      // Perímetro del círculo con r=40 es 2 * PI * 40 ≈ 251.3
      const strokeLength = 251.3 * (percent / 100.0);
      const strokeOffset = - (251.3 * (accumulatedPercent / 100.0));

      accumulatedPercent += percent;

      return {
        name,
        count,
        percent,
        strokeArray: `${strokeLength} 251.3`,
        strokeOffset,
        color: colors[i % colors.length]
      };
    });
  }
}
