import { Routes } from '@angular/router';

export const routes: Routes = [
  // --- TEAMS ---
  {
    path: 'teams',
    loadComponent: () => import('./pages/teams/team-list/team-list.page').then(m => m.TeamListPage)
  },
  {
    path: 'teams/new',
    loadComponent: () => import('./pages/teams/team-form/team-form.page').then(m => m.TeamFormPage)
  },
  {
    path: 'teams/:id',
    loadComponent: () => import('./pages/teams/team-detail/team-detail.page').then(m => m.TeamDetailPage)
  },
  {
    path: 'teams/:id/edit',
    loadComponent: () => import('./pages/teams/team-form/team-form.page').then(m => m.TeamFormPage)
  },

  // --- PLAYERS ---
  {
    path: 'players',
    loadComponent: () => import('./pages/players/player-list/player-list.page').then(m => m.PlayerListPage)
  },
  {
    path: 'players/new',
    loadComponent: () => import('./pages/players/player-form/player-form.page').then(m => m.PlayerFormPage)
  },
  {
    path: 'players/:id',
    loadComponent: () => import('./pages/players/player-detail/player-detail.page').then(m => m.PlayerDetailPage)
  },
  {
    path: 'players/:id/edit',
    loadComponent: () => import('./pages/players/player-form/player-form.page').then(m => m.PlayerFormPage)
  },

  // Redireciona para a lista principal quando a rota não existe.
  { path: '', redirectTo: '/teams', pathMatch: 'full' },
  { path: '**', redirectTo: '/teams' },
];
