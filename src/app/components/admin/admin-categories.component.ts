import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../services/admin-auth.service';
import { ApiService, Category } from '../../services/api.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="admin-container">
      <!-- Navbar -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container-fluid">
          <a class="navbar-brand" routerLink="/admin/dashboard">
            <i class="fas fa-shield-alt me-2"></i>
            Admin KANBAN
          </a>
          <div class="d-flex align-items-center">
            <span class="text-white me-3">
              <i class="fas fa-user-circle me-2"></i>
              {{ currentAdmin?.name }}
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
          <div class="col-md-6">
            <h2 class="fw-bold">
              <button class="btn btn-outline-secondary me-3" routerLink="/admin/dashboard">
                <i class="fas fa-arrow-left"></i>
              </button>
              Gestion des Catégories
            </h2>
            <p class="text-muted">Gérez toutes vos catégories</p>
          </div>
          <div class="col-md-6 text-end">
            <button class="btn btn-primary" (click)="openAddCategoryModal()">
              <i class="fas fa-plus me-2"></i>
              Ajouter une Catégorie
            </button>
          </div>
        </div>

        <!-- Search Filter -->
        <div class="card shadow-sm mb-4">
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-10">
                <input 
                  type="text" 
                  class="form-control" 
                  placeholder="Rechercher une catégorie..."
                  [(ngModel)]="searchQuery"
                  (input)="filterCategories()">
              </div>
              <div class="col-md-2">
                <button class="btn btn-outline-secondary w-100" (click)="resetFilter()">
                  <i class="fas fa-redo me-2"></i>
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Categories Table -->
        <div class="card shadow-sm">
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Nombre de Produits</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let category of filteredCategories">
                  <td>{{ category.id }}</td>
                  <td><strong>{{ category.name }}</strong></td>
                  <td>{{ category.description || 'Aucune description' }}</td>
                  <td>
                    <span class="badge bg-info">
                      {{ category.products_count || 0 }}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="editCategory(category)" title="Modifier">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="deleteCategory(category)" title="Supprimer">
                      <i class="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div *ngIf="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary"></div>
          </div>

          <div *ngIf="!isLoading && filteredCategories.length === 0" class="text-center py-5 text-muted">
            <i class="fas fa-inbox fa-3x mb-3 d-block text-muted"></i>
            <p>Aucune catégorie trouvée</p>
            <button class="btn btn-primary" (click)="openAddCategoryModal()">
              <i class="fas fa-plus me-2"></i>
              Ajouter une Catégorie
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Add/Edit Category -->
    <div class="modal fade" id="categoryModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingCategory ? 'Modifier la Catégorie' : 'Ajouter une Catégorie' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="saveCategory()">
              <div class="mb-3">
                <label class="form-label">Nom de la Catégorie <span class="text-danger">*</span></label>
                <input 
                  type="text" 
                  class="form-control" 
                  [(ngModel)]="categoryForm.name"
                  name="name"
                  placeholder="Ex: Électronique, Alimentaire..."
                  required>
              </div>
              <div class="mb-3">
                <label class="form-label">Description (optionnel)</label>
                <textarea 
                  class="form-control" 
                  [(ngModel)]="categoryForm.description"
                  name="description"
                  rows="3"
                  placeholder="Description de la catégorie..."></textarea>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                <button type="submit" class="btn btn-primary" [disabled]="!categoryForm.name">
                  {{ editingCategory ? 'Modifier' : 'Ajouter' }}
                </button>
              </div>
            </form>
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
  `]
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  currentAdmin: any = null;
  isLoading = true;
  searchQuery = '';
  
  editingCategory: Category | null = null;
  categoryForm = {
    name: '',
    description: ''
  };

  constructor(
    private authService: AdminAuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/login']);
      return;
    }

    this.currentAdmin = this.authService.getCurrentAdmin();
    this.loadCategories();
  }

  loadCategories() {
    this.isLoading = true;
    this.apiService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.filteredCategories = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
        this.isLoading = false;
        alert('Erreur lors du chargement des catégories');
      }
    });
  }

  filterCategories() {
    if (!this.searchQuery.trim()) {
      this.filteredCategories = this.categories;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredCategories = this.categories.filter(cat =>
      cat.name.toLowerCase().includes(query) ||
      (cat.description && cat.description.toLowerCase().includes(query))
    );
  }

  resetFilter() {
    this.searchQuery = '';
    this.filteredCategories = this.categories;
  }

  openAddCategoryModal() {
    this.editingCategory = null;
    this.categoryForm = {
      name: '',
      description: ''
    };
    const modal = new (window as any).bootstrap.Modal(document.getElementById('categoryModal'));
    modal.show();
  }

  editCategory(category: Category) {
    this.editingCategory = category;
    this.categoryForm = {
      name: category.name,
      description: category.description || ''
    };
    const modal = new (window as any).bootstrap.Modal(document.getElementById('categoryModal'));
    modal.show();
  }

  saveCategory() {
    if (!this.categoryForm.name.trim()) {
      alert('Le nom de la catégorie est requis');
      return;
    }

    if (this.editingCategory) {
      // Update existing category
      this.apiService.updateCategory(this.editingCategory.id, this.categoryForm).subscribe({
        next: () => {
          alert('Catégorie modifiée avec succès!');
          const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
          modal?.hide();
          this.loadCategories();
        },
        error: (error) => {
          console.error('Erreur lors de la modification:', error);
          let errorMessage = 'Erreur lors de la modification de la catégorie.';
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.error && typeof error.error === 'object') {
            const errors = Object.values(error.error).flat();
            errorMessage = errors.join(', ');
          }
          alert(errorMessage);
        }
      });
    } else {
      // Create new category
      this.apiService.createCategory(this.categoryForm).subscribe({
        next: () => {
          alert('Catégorie ajoutée avec succès!');
          const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
          modal?.hide();
          this.loadCategories();
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout:', error);
          let errorMessage = 'Erreur lors de l\'ajout de la catégorie.';
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.error && typeof error.error === 'object') {
            const errors = Object.values(error.error).flat();
            errorMessage = errors.join(', ');
          }
          alert(errorMessage);
        }
      });
    }
  }

  deleteCategory(category: Category) {
    if (category.products_count && category.products_count > 0) {
      alert(`Impossible de supprimer cette catégorie car elle contient ${category.products_count} produit(s). Veuillez d'abord supprimer ou déplacer les produits.`);
      return;
    }

    if (confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${category.name}"?`)) {
      this.apiService.deleteCategory(category.id).subscribe({
        next: () => {
          alert('Catégorie supprimée avec succès!');
          this.loadCategories();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          let errorMessage = 'Erreur lors de la suppression de la catégorie.';
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          }
          alert(errorMessage);
        }
      });
    }
  }

  logout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout().subscribe({
        next: () => this.router.navigate(['/admin/login']),
        error: () => {
          this.authService.clearSession();
          this.router.navigate(['/admin/login']);
        }
      });
    }
  }
}




