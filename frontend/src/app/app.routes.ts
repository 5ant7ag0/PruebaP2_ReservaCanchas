import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'canchas',
    loadComponent: () => import('./components/canchas/canchas.component').then(m => m.CanchasComponent)
  },
  {
    path: 'clientes',
    loadComponent: () => import('./components/clientes/clientes.component').then(m => m.ClientesComponent)
  },
  {
    path: 'reservas',
    loadComponent: () => import('./components/reservas/reservas.component').then(m => m.ReservasComponent)
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
