import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { InventoryComponent } from './components/inventory/inventory.component';
import { SuppliersComponent } from './components/suppliers/suppliers.component';
import { CommandesComponent } from './components/orders/orders.component';
import { StoresComponent } from './components/stores/stores.component';
import { AdminLoginComponent } from './components/admin/admin-login.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard.component';
import { AdminProductsComponent } from './components/admin/admin-products.component';
import { AdminCategoriesComponent } from './components/admin/admin-categories.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  
  // User Routes
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'orders', component: CommandesComponent },
      { path: 'suppliers', component: SuppliersComponent },
      { path: 'stores', component: StoresComponent },
    ]
  },
  
  // Admin Routes
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent },
  { path: 'admin/products', component: AdminProductsComponent },
  { path: 'admin/categories', component: AdminCategoriesComponent },
  
  // Redirection de toutes les routes non définies vers login
  { path: '**', redirectTo: '/login' }
];
