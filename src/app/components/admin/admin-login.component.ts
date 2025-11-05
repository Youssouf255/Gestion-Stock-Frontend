import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../../services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
      <div class="card shadow-lg" style="width: 450px;">
        <div class="card-body p-5">
          <div class="text-center mb-4">
            <div class="mb-3">
              <i class="fas fa-shield-alt fa-3x text-primary"></i>
            </div>
            <h2 class="fw-bold">Espace Admin</h2>
            <p class="text-muted">KANBAN Stock Management</p>
          </div>
          
          <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show" role="alert">
            <i class="fas fa-exclamation-circle me-2"></i>
            {{ errorMessage }}
            <button type="button" class="btn-close" (click)="errorMessage = ''" aria-label="Close"></button>
          </div>
          
          <form (ngSubmit)="onLogin()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Email Administrateur</label>
              <div class="input-group">
                <span class="input-group-text"><i class="fas fa-envelope"></i></span>
                <input 
                  type="email" 
                  class="form-control" 
                  [(ngModel)]="email" 
                  name="email"
                  placeholder="admin@kanban.com"
                  required
                  [disabled]="isLoading">
              </div>
            </div>
            
            <div class="mb-4">
              <label class="form-label fw-semibold">Mot de passe</label>
              <div class="input-group">
                <span class="input-group-text"><i class="fas fa-lock"></i></span>
                <input 
                  [type]="showPassword ? 'text' : 'password'" 
                  class="form-control" 
                  [(ngModel)]="password" 
                  name="password"
                  placeholder="••••••••"
                  required
                  [disabled]="isLoading">
                <button 
                  class="btn btn-outline-secondary" 
                  type="button" 
                  (click)="showPassword = !showPassword"
                  [disabled]="isLoading">
                  <i [class]="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>
            </div>
            
            <div class="d-grid mb-3">
              <button type="submit" class="btn btn-primary btn-lg" [disabled]="isLoading">
                <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                <i *ngIf="!isLoading" class="fas fa-sign-in-alt me-2"></i>
                {{ isLoading ? 'Connexion...' : 'Se connecter' }}
              </button>
            </div>
            
            <div class="text-center">
              <button type="button" class="btn btn-link text-decoration-none" (click)="goBack()">
                <i class="fas fa-arrow-left me-2"></i>
                Retour à l'accueil
              </button>
            </div>
          </form>
          
          <div class="mt-4 p-3 bg-light rounded">
            <small class="text-muted d-block mb-2"><i class="fas fa-info-circle me-1"></i> Comptes de test :</small>
            <small class="d-block"><strong>Super Admin:</strong> admin&#64;kanban.com / password123</small>
            <small class="d-block"><strong>Admin:</strong> user&#64;kanban.com / password123</small>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      border-radius: 15px;
      border: none;
    }
    
    .form-control:focus, .input-group-text {
      border-color: #667eea;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
    }
    
    .btn-primary:hover {
      background: linear-gradient(135deg, #5568d3 0%, #65408b 100%);
    }
  `]
})
export class AdminLoginComponent {
  email = '';
  password = '';
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AdminAuthService,
    private router: Router
  ) {}

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.router.navigate(['/admin/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Identifiants incorrects. Veuillez réessayer.';
      }
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }
}

