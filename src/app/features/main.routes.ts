import { Routes } from '@angular/router';
import { LayoutComponent } from '../shared/components/layout/layout.component';

export const MAIN_ROUTES: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'dashboard',    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'transactions', loadComponent: () => import('./transactions/transactions.component').then(m => m.TransactionsComponent) },
      { path: 'categories',   loadComponent: () => import('./categories/categories.component').then(m => m.CategoriesComponent) },
      { path: 'goals',        loadComponent: () => import('./goals/goals.component').then(m => m.GoalsComponent) },
      { path: 'budgets',      loadComponent: () => import('./budgets/budgets.component').then(m => m.BudgetsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
