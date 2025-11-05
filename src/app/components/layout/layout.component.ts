import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
    <div class="d-flex">
      <!-- Sidebar -->
      <nav class="bg-dark text-white d-flex flex-column" style="width: 250px; min-height: 100vh;">
        <div class="p-3 flex-grow-1">
          <h4 class="fw-bold text-center mb-4">KANBAN</h4>
          <ul class="nav flex-column">
            <li class="nav-item mb-2">
              <a routerLink="/dashboard" routerLinkActive="active" class="nav-link text-white">
                <i class="fas fa-chart-line me-2"></i>
                Tableau de bord
              </a>
            </li>
            <li class="nav-item mb-2">
              <a routerLink="/inventory" routerLinkActive="active" class="nav-link text-white">
                <i class="fas fa-box me-2"></i>
                Inventaire
              </a>
            </li>
            <li class="nav-item mb-2">
              <a routerLink="/orders" routerLinkActive="active" class="nav-link text-white">
                <i class="fas fa-shopping-cart me-2"></i>
                Commandes
              </a>
            </li>
            <li class="nav-item mb-2">
              <a routerLink="/suppliers" routerLinkActive="active" class="nav-link text-white">
                <i class="fas fa-truck me-2"></i>
                Fournisseurs
              </a>
            </li>
            <li class="nav-item mb-2">
              <a routerLink="/stores" routerLinkActive="active" class="nav-link text-white">
                <i class="fas fa-store me-2"></i>
                Magasins
              </a>
            </li>
          </ul>
        </div>
        <div class="p-3 border-top border-secondary mt-auto">
          <a routerLink="/login" class="nav-link text-white logout-button">
            <i class="fas fa-door-open me-2"></i>
            Déconnexion
          </a>
        </div>
      </nav>

      <!-- Main Content -->
      <div class="flex-grow-1 bg-light">
        <header class="bg-white border-bottom p-3 mb-4">
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Système de Gestion de Stock</h5>
            <div>
              <span class="text-muted me-3">
                <i class="far fa-user me-1"></i>
                Administrateur
              </span>
            </div>
          </div>
        </header>
        <main class="p-4">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.1);
      border-radius: 5px;
    }
    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.05);
      border-radius: 5px;
    }
    .logout-button {
      background-color: #dc3545;
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      transition: background-color 0.3s ease;
    }
    .logout-button:hover {
      background-color: #c82333;
      text-decoration: none;
    }
    .logout-button i {
      font-size: 18px;
    }
  `]
})
export class LayoutComponent {}





