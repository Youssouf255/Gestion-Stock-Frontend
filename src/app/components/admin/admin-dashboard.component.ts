import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../services/admin-auth.service';
import { AdminApiService, AdminDashboardStats } from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-container">
      <!-- Navbar -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container-fluid">
          <a class="navbar-brand" href="#">
            <i class="fas fa-shield-alt me-2"></i>
            Admin KANBAN
          </a>
          <div class="d-flex align-items-center">
            <span class="text-white me-3">
              <i class="fas fa-user-circle me-2"></i>
              {{ currentAdmin?.name }} 
              <span class="badge bg-info ms-2">{{ currentAdmin?.role === 'super_admin' ? 'Super Admin' : 'Admin' }}</span>
            </span>
            <button class="btn btn-outline-light btn-sm" (click)="logout()">
              <i class="fas fa-sign-out-alt me-1"></i>
              Déconnexion
            </button>
          </div>
        </div>
      </nav>

      <!-- Content -->
      <div class="container-fluid mt-4">
        <div class="row mb-4">
          <div class="col-12">
            <h2 class="fw-bold">Dashboard Administrateur</h2>
            <p class="text-muted">Vue d'ensemble et gestion du système</p>
          </div>
        </div>

        <div *ngIf="isLoading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Chargement...</span>
          </div>
        </div>

        <div *ngIf="!isLoading && stats" class="row g-4">
          <!-- Overview Cards -->
          <div class="col-md-3">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <p class="text-muted mb-1">Produits Total</p>
                    <h3 class="fw-bold mb-0">{{ stats.overview.total_products }}</h3>
                  </div>
                  <div class="text-primary">
                    <i class="fas fa-box fa-2x"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <p class="text-muted mb-1">Catégories</p>
                    <h3 class="fw-bold mb-0">{{ stats.overview.total_categories }}</h3>
                  </div>
                  <div class="text-success">
                    <i class="fas fa-tags fa-2x"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <p class="text-muted mb-1">Fournisseurs</p>
                    <h3 class="fw-bold mb-0">{{ stats.overview.total_suppliers }}</h3>
                  </div>
                  <div class="text-info">
                    <i class="fas fa-truck fa-2x"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <p class="text-muted mb-1">Commandes</p>
                    <h3 class="fw-bold mb-0">{{ stats.overview.total_orders }}</h3>
                  </div>
                  <div class="text-warning">
                    <i class="fas fa-shopping-cart fa-2x"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Products Stats -->
          <div class="col-md-6">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white border-0">
                <h5 class="mb-0"><i class="fas fa-box me-2"></i>Statistiques Produits</h5>
              </div>
              <div class="card-body">
                <div class="row text-center">
                  <div class="col-6 mb-3">
                    <h4 class="fw-bold text-danger">{{ stats.products.low_stock }}</h4>
                    <p class="text-muted mb-0">Stock Bas</p>
                  </div>
                  <div class="col-6 mb-3">
                    <h4 class="fw-bold text-dark">{{ stats.products.out_of_stock }}</h4>
                    <p class="text-muted mb-0">Rupture</p>
                  </div>
                  <div class="col-12 mb-3">
                    <h4 class="fw-bold text-success">{{ stats.products.total_value | number:'1.2-2' }} FCFA</h4>
                    <p class="text-muted mb-0">Valeur Totale Stock</p>
                  </div>
                  <div class="col-12">
                    <button class="btn btn-primary w-100" routerLink="/admin/products">
                      <i class="fas fa-cogs me-2"></i>
                      Gérer les Produits
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Orders Stats -->
          <div class="col-md-6">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white border-0">
                <h5 class="mb-0"><i class="fas fa-shopping-cart me-2"></i>Statistiques Commandes</h5>
              </div>
              <div class="card-body">
                <div class="row text-center">
                  <div class="col-6 mb-3">
                    <h4 class="fw-bold text-warning">{{ stats.orders.pending }}</h4>
                    <p class="text-muted mb-0">En Attente</p>
                  </div>
                  <div class="col-6 mb-3">
                    <h4 class="fw-bold text-info">{{ stats.orders.delivered }}</h4>
                    <p class="text-muted mb-0">Livrées</p>
                  </div>
                  <div class="col-12 mb-3">
                    <h4 class="fw-bold text-success">{{ stats.orders.total_value | number:'1.2-2' }} FCFA</h4>
                    <p class="text-muted mb-0">Valeur Totale</p>
                  </div>
                  <div class="col-12">
                    <button class="btn btn-outline-primary w-100" routerLink="/orders">
                      <i class="fas fa-list me-2"></i>
                      Voir les Commandes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="col-12">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white border-0">
                <h5 class="mb-0"><i class="fas fa-bolt me-2"></i>Actions Rapides</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-md-3">
                    <button class="btn btn-outline-primary w-100" routerLink="/admin/products">
                      <i class="fas fa-box-open d-block mb-2 fa-2x"></i>
                      Gérer Produits
                    </button>
                  </div>
                  <div class="col-md-3">
                    <button class="btn btn-outline-success w-100" routerLink="/admin/categories">
                      <i class="fas fa-tags d-block mb-2 fa-2x"></i>
                      Gérer Catégories
                    </button>
                  </div>
                  <div class="col-md-3">
                    <button class="btn btn-outline-info w-100" (click)="exportProducts()">
                      <i class="fas fa-download d-block mb-2 fa-2x"></i>
                      Export CSV
                    </button>
                  </div>
                  <div class="col-md-3" *ngIf="isSuperAdmin">
                    <button class="btn btn-outline-warning w-100" routerLink="/admin/admins">
                      <i class="fas fa-users-cog d-block mb-2 fa-2x"></i>
                      Gérer Admins
                    </button>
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
    .admin-container {
      min-height: 100vh;
      background-color: #f8f9fa;
    }

    .navbar {
      box-shadow: 0 2px 4px rgba(0,0,0,.1);
    }

    .card {
      transition: transform 0.2s;
    }

    .card:hover {
      transform: translateY(-2px);
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats: AdminDashboardStats | null = null;
  currentAdmin: any = null;
  isLoading = true;
  isSuperAdmin = false;

  constructor(
    private authService: AdminAuthService,
    private apiService: AdminApiService,
    private router: Router
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/login']);
      return;
    }

    this.currentAdmin = this.authService.getCurrentAdmin();
    this.isSuperAdmin = this.authService.isSuperAdmin();
    this.loadDashboardStats();
  }

  loadDashboardStats() {
    this.isLoading = true;
    this.apiService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard:', error);
        this.isLoading = false;
        if (error.status === 401 || error.status === 403) {
          this.authService.clearSession();
          this.router.navigate(['/admin/login']);
        }
      }
    });
  }

  exportProducts() {
    this.apiService.exportProducts().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error exporting products:', error);
        alert('Erreur lors de l\'export');
      }
    });
  }

  logout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout().subscribe({
        next: () => {
          this.router.navigate(['/admin/login']);
        },
        error: () => {
          this.authService.clearSession();
          this.router.navigate(['/admin/login']);
        }
      });
    }
  }
}




