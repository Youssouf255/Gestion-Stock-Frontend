import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div class="card shadow-lg" style="width: 400px;">
        <div class="card-body p-5">
          <div class="text-center mb-4">
            <h2 class="fw-bold text-primary">KANBAN</h2>
            <p class="text-muted">Gestion de Stock</p>
          </div>
          
          <form (ngSubmit)="onLogin()">
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input 
                type="email" 
                class="form-control" 
                [(ngModel)]="email" 
                name="email"
                placeholder="email@exemple.com"
                required>
            </div>
            
            <div class="mb-3">
              <label class="form-label">Mot de passe</label>
              <input 
                type="password" 
                class="form-control" 
                [(ngModel)]="password" 
                name="password"
                placeholder="••••••••"
                required>
            </div>
            
            <div class="d-grid">
              <button type="submit" class="btn btn-primary btn-lg">
                <i class="fas fa-sign-in-alt me-2"></i>
                Se connecter
              </button>
            </div>
          </form>
          
          <div class="text-center mt-3">
            <small class="text-muted">
              Version 1.0.0
            </small>
          </div>
          
          <hr class="my-4">
          
          <div class="text-center">
            <button type="button" class="btn btn-outline-dark btn-sm w-100" (click)="goToAdminLogin()">
              <i class="fas fa-shield-alt me-2"></i>
              Accès Espace Administrateur
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .btn-outline-dark:hover {
      background-color: #212529;
      color: white;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(private router: Router) {}

  onLogin() {
    // Pour l'instant, redirection directe vers le dashboard
    // Plus tard, ajouter l'authentification réelle
    if (this.email && this.password) {
      this.router.navigate(['/dashboard']);
    }
  }

  goToAdminLogin() {
    this.router.navigate(['/admin/login']);
  }
}


