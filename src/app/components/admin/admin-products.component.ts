import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AdminAuthService } from '../../services/admin-auth.service';
import { AdminApiService } from '../../services/admin-api.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-products',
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
              Gestion des Produits
            </h2>
            <p class="text-muted">Gérez tous vos produits</p>
          </div>
          <div class="col-md-6 text-end">
            <button class="btn btn-success me-2" (click)="exportProducts()">
              <i class="fas fa-download me-2"></i>
              Export CSV
            </button>
            <button class="btn btn-primary" (click)="openBulkUpdateModal()">
              <i class="fas fa-edit me-2"></i>
              Mise à jour en masse
            </button>
          </div>
        </div>

        <!-- Filters -->
        <div class="card shadow-sm mb-4">
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-4">
                <input 
                  type="text" 
                  class="form-control" 
                  placeholder="Rechercher..."
                  [(ngModel)]="searchQuery"
                  (input)="loadProducts()">
              </div>
              <div class="col-md-3">
                <select class="form-select" [(ngModel)]="selectedCategory" (change)="loadProducts()">
                  <option value="">Toutes les catégories</option>
                  <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
                </select>
              </div>
              <div class="col-md-3">
                <select class="form-select" [(ngModel)]="stockFilter" (change)="loadProducts()">
                  <option value="">Tous les statuts</option>
                  <option value="low">Stock bas</option>
                  <option value="out">Rupture</option>
                  <option value="in_stock">En stock</option>
                </select>
              </div>
              <div class="col-md-2">
                <button class="btn btn-outline-secondary w-100" (click)="resetFilters()">
                  <i class="fas fa-redo me-2"></i>
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Products Table -->
        <div class="card shadow-sm">
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th><input type="checkbox" (change)="toggleSelectAll($event)"></th>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Prix Achat</th>
                  <th>Prix Vente</th>
                  <th>Stock Actuel</th>
                  <th>Seuil</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let product of products" [class.table-warning]="product.remaining_stock <= product.threshold_value">
                  <td><input type="checkbox" [checked]="selectedProducts.has(product.id)" (change)="toggleProduct(product.id)"></td>
                  <td>{{ product.product_id }}</td>
                  <td><strong>{{ product.name }}</strong></td>
                  <td>{{ product.category?.name }}</td>
                  <td>{{ product.buying_price | number:'1.2-2' }} FCFA</td>
                  <td>{{ product.selling_price | number:'1.2-2' }} FCFA</td>
                  <td>
                    <strong [class.text-danger]="product.remaining_stock <= product.threshold_value">
                      {{ product.remaining_stock }} {{ product.unit }}
                    </strong>
                  </td>
                  <td>{{ product.threshold_value }}</td>
                  <td>
                    <span [class]="'badge ' + getStatusClass(product)">
                      {{ getStatusText(product) }}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="editStock(product)" title="Modifier stock">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="deleteProduct(product)" title="Supprimer">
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

          <div *ngIf="!isLoading && products.length === 0" class="text-center py-5 text-muted">
            Aucun produit trouvé
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Bulk Update -->
    <div class="modal fade" id="bulkUpdateModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Mise à jour en masse du stock</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div *ngIf="selectedProducts.size === 0" class="alert alert-info">
              Veuillez sélectionner au moins un produit
            </div>
            <div *ngIf="selectedProducts.size > 0">
              <p><strong>{{ selectedProducts.size }}</strong> produit(s) sélectionné(s)</p>
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Stock Actuel</th>
                    <th>Nouveau Stock</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let product of getSelectedProductsArray()">
                    <td>{{ product.name }}</td>
                    <td>{{ product.remaining_stock }}</td>
                    <td>
                      <input 
                        type="number" 
                        class="form-control form-control-sm" 
                        [(ngModel)]="bulkStockValues[product.id]"
                        [value]="product.remaining_stock"
                        min="0">
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="saveBulkUpdate()" [disabled]="selectedProducts.size === 0">
              Sauvegarder
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Edit Stock -->
    <div class="modal fade" id="editStockModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Modifier le stock</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body" *ngIf="editingProduct">
            <div class="mb-3">
              <label class="form-label"><strong>{{ editingProduct.name }}</strong></label>
              <p class="text-muted">Stock actuel: {{ editingProduct.remaining_stock }} {{ editingProduct.unit }}</p>
            </div>
            <div class="mb-3">
              <label class="form-label">Nouveau stock</label>
              <input 
                type="number" 
                class="form-control" 
                [(ngModel)]="newStock"
                min="0">
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="saveStock()">
              Sauvegarder
            </button>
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
export class AdminProductsComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  currentAdmin: any = null;
  isLoading = true;
  
  searchQuery = '';
  selectedCategory = '';
  stockFilter = '';
  
  selectedProducts = new Set<number>();
  bulkStockValues: { [key: number]: number } = {};
  
  editingProduct: any = null;
  newStock: number = 0;

  constructor(
    private authService: AdminAuthService,
    private adminApiService: AdminApiService,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/login']);
      return;
    }

    this.currentAdmin = this.authService.getCurrentAdmin();
    
    // Check query params
    this.route.queryParams.subscribe(params => {
      if (params['stock'] === 'low') {
        this.stockFilter = 'low';
      }
    });
    
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.apiService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
      }
    });
  }

  loadProducts() {
    this.isLoading = true;
    const params: any = {};
    
    if (this.searchQuery) params.search = this.searchQuery;
    if (this.selectedCategory) params.category_id = this.selectedCategory;
    if (this.stockFilter) params.stock_status = this.stockFilter;

    this.adminApiService.getProducts(params).subscribe({
      next: (data) => {
        this.products = data.data || data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.isLoading = false;
      }
    });
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.stockFilter = '';
    this.loadProducts();
  }

  getStatusText(product: any): string {
    if (product.remaining_stock <= 0) return 'Rupture';
    if (product.remaining_stock <= product.threshold_value) return 'Stock bas';
    return 'En stock';
  }

  getStatusClass(product: any): string {
    if (product.remaining_stock <= 0) return 'bg-danger';
    if (product.remaining_stock <= product.threshold_value) return 'bg-warning';
    return 'bg-success';
  }

  toggleSelectAll(event: any) {
    if (event.target.checked) {
      this.products.forEach(p => {
        this.selectedProducts.add(p.id);
        this.bulkStockValues[p.id] = p.remaining_stock;
      });
    } else {
      this.selectedProducts.clear();
      this.bulkStockValues = {};
    }
  }

  toggleProduct(id: number) {
    if (this.selectedProducts.has(id)) {
      this.selectedProducts.delete(id);
      delete this.bulkStockValues[id];
    } else {
      this.selectedProducts.add(id);
      const product = this.products.find(p => p.id === id);
      if (product) {
        this.bulkStockValues[id] = product.remaining_stock;
      }
    }
  }

  getSelectedProductsArray() {
    return this.products.filter(p => this.selectedProducts.has(p.id));
  }

  openBulkUpdateModal() {
    const modal = new (window as any).bootstrap.Modal(document.getElementById('bulkUpdateModal'));
    modal.show();
  }

  saveBulkUpdate() {
    const productsToUpdate = Array.from(this.selectedProducts).map(id => ({
      id,
      remaining_stock: this.bulkStockValues[id] || 0
    }));

    this.adminApiService.bulkUpdateStock(productsToUpdate).subscribe({
      next: () => {
        alert('Stock mis à jour avec succès!');
        this.selectedProducts.clear();
        this.bulkStockValues = {};
        const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('bulkUpdateModal'));
        modal?.hide();
        this.loadProducts();
      },
      error: (error) => {
        console.error('Error:', error);
        alert('Erreur lors de la mise à jour');
      }
    });
  }

  editStock(product: any) {
    this.editingProduct = product;
    this.newStock = product.remaining_stock;
    const modal = new (window as any).bootstrap.Modal(document.getElementById('editStockModal'));
    modal.show();
  }

  saveStock() {
    if (!this.editingProduct) return;

    const formData = new FormData();
    formData.append('remaining_stock', this.newStock.toString());

    this.adminApiService.updateProduct(this.editingProduct.id, formData).subscribe({
      next: () => {
        alert('Stock mis à jour avec succès!');
        const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('editStockModal'));
        modal?.hide();
        this.loadProducts();
      },
      error: (error) => {
        console.error('Error:', error);
        alert('Erreur lors de la mise à jour');
      }
    });
  }

  deleteProduct(product: any) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${product.name}?`)) {
      this.adminApiService.deleteProduct(product.id).subscribe({
        next: () => {
          alert('Produit supprimé!');
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error:', error);
          alert('Erreur lors de la suppression');
        }
      });
    }
  }

  exportProducts() {
    this.adminApiService.exportProducts().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error:', error);
        alert('Erreur lors de l\'export');
      }
    });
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




