import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Supplier } from '../../services/api.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Suppliers Content -->
    <div class="suppliers-container">
      <!-- Header Section -->
      <div class="suppliers-header">
        <h1 class="page-title">Fournisseurs</h1>
        <div class="search-container">
          <i class="search-icon">🔍</i>
          <input type="text" placeholder="Rechercher fournisseur, produit, catégorie..." class="search-input" [(ngModel)]="searchTerm" (input)="onSearch()">
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" (click)="openAddSupplierModal()">
            <i class="icon">➕</i>
            Ajouter Fournisseur
          </button>
          <button class="btn btn-secondary">
            <i class="icon">🔽</i>
            Filtres
          </button>
          <button class="btn btn-secondary">Télécharger tout</button>
        </div>
      </div>

      <!-- Suppliers Table -->
      <div class="table-container">
        <table class="suppliers-table">
          <thead>
            <tr>
              <th>Nom du Fournisseur</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let supplier of filteredSuppliers">
              <td class="supplier-name">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <img *ngIf="supplier.image" [src]="getSupplierImageUrl(supplier.image)" alt="{{ supplier.name }}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                  <span>{{ supplier.name || '-' }}</span>
                </div>
              </td>
              <td class="supplier-email">{{ supplier.email || '-' }}</td>
              <td class="supplier-phone">{{ supplier.phone || '-' }}</td>
              <td class="supplier-product">{{ supplier.product || '-' }}</td>
              <td class="supplier-category">{{ getSupplierCategory(supplier) || '-' }}</td>
              <td class="supplier-type">
                <span class="type-badge" [class.taking-return]="supplier.return_policy === 'taking_return'" 
                      [class.not-taking-return]="supplier.return_policy === 'not_taking_return'">
                  {{ getReturnPolicyText(supplier.return_policy) }}
                </span>
              </td>
              <td class="supplier-actions">
                <button class="btn-edit" (click)="openEditSupplierModal(supplier)" title="Modifier">
                  <i class="icon">✏️</i>
                  Modifier
                </button>
              </td>
            </tr>
            <tr *ngIf="filteredSuppliers.length === 0">
              <td colspan="7" style="text-align: center; padding: 40px; color: #666;">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
                  <span style="font-size: 48px;">🔍</span>
                  <span style="font-size: 16px; font-weight: 500;">Aucun fournisseur trouvé</span>
                  <span style="font-size: 14px; color: #999;" *ngIf="searchTerm.trim()">
                    Aucun résultat pour "{{ searchTerm }}"
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <button class="btn btn-secondary" [disabled]="currentPage === 1" (click)="previousPage()">Précédent</button>
        <span class="page-info">Page {{ currentPage }} sur {{ totalPages }}</span>
        <button class="btn btn-secondary" [disabled]="currentPage === totalPages" (click)="nextPage()">Suivant</button>
      </div>
    </div>

    <!-- Edit Supplier Modal -->
    <div *ngIf="showEditSupplierModal" class="modal-overlay" (click)="closeEditSupplierModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <!-- Modal Header -->
        <div class="modal-header">
          <h2 class="modal-title">Modifier Fournisseur</h2>
          <button class="modal-close-btn" (click)="closeEditSupplierModal()">×</button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <!-- Image Upload Section -->
          <div class="image-upload-section">
            <div class="image-upload-area" (click)="triggerImageUpload()">
              <div class="upload-placeholder" *ngIf="!imagePreview && !editingSupplier.image">
                <i class="upload-icon">👤</i>
              </div>
              <div class="image-preview" *ngIf="imagePreview || editingSupplier.image">
                <img [src]="imagePreview || editingSupplier.image" alt="Preview" class="preview-img">
              </div>
              <span class="upload-text" *ngIf="!imagePreview && !editingSupplier.image">Glisser l'image ici ou <a href="#" (click)="triggerImageUpload()">Parcourir l'image</a></span>
              <span class="upload-text" *ngIf="imagePreview || editingSupplier.image">Cliquer pour changer l'image</span>
            </div>
            <input type="file" #imageInput accept="image/*" (change)="onImageSelected($event)" style="display: none;">
          </div>

          <!-- Form -->
          <form class="supplier-form" (ngSubmit)="updateSupplier()">
            <!-- Supplier Name -->
            <div class="form-group">
              <label for="editSupplierName">Nom du Fournisseur</label>
              <input type="text" id="editSupplierName" [(ngModel)]="editingSupplier.name" name="name" placeholder="Entrer le nom du fournisseur" required>
            </div>

            <!-- Email -->
            <div class="form-group">
              <label for="editEmail">Email</label>
              <input type="email" id="editEmail" [(ngModel)]="editingSupplier.email" name="email" placeholder="Entrer l'email" required>
            </div>

            <!-- Product -->
            <div class="form-group">
              <label for="editProduct">Produit</label>
              <input type="text" id="editProduct" [(ngModel)]="editingSupplier.product" name="product" placeholder="Entrer le produit">
            </div>

            <!-- Category -->
            <div class="form-group">
              <label for="editCategory">Catégorie</label>
              <select id="editCategory" [(ngModel)]="editingSupplier.category_id" name="category_id" (change)="onEditCategoryChange()">
                <option [ngValue]="null">Sélectionner une catégorie</option>
                <option *ngFor="let category of categories" [ngValue]="category.id">{{ category.name }}</option>
              </select>
            </div>

            <!-- Buying Price -->
            <div class="form-group">
              <label for="editBuyingPrice">Prix d'Achat</label>
              <input type="number" id="editBuyingPrice" [(ngModel)]="editingSupplier.buying_price" name="buying_price" placeholder="Entrer le prix d'achat" step="0.01">
            </div>

            <!-- Contact Number -->
            <div class="form-group">
              <label for="editContactNumber">Numéro de Contact</label>
              <input type="tel" id="editContactNumber" [(ngModel)]="editingSupplier.phone" name="phone" placeholder="Entrer le numéro du fournisseur" required>
            </div>

            <!-- Type (Return Policy) -->
            <div class="form-group">
              <label>Type</label>
              <div class="type-buttons">
                <button type="button" class="type-btn" 
                        [class.active]="editingSupplier.return_policy === 'not_taking_return'"
                        (click)="editingSupplier.return_policy = 'not_taking_return'">
                  N'accepte pas les retours
                </button>
                <button type="button" class="type-btn" 
                        [class.active]="editingSupplier.return_policy === 'taking_return'"
                        (click)="editingSupplier.return_policy = 'taking_return'">
                  Accepte les retours
                </button>
              </div>
            </div>

            <!-- Success/Error Messages -->
            <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
            <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

            <!-- Modal Actions -->
            <div class="modal-actions">
              <button type="button" class="btn btn-discard" (click)="closeEditSupplierModal()">Annuler</button>
              <button type="submit" class="btn btn-add-supplier" [disabled]="isLoading">
                <span *ngIf="!isLoading">Enregistrer</span>
                <span *ngIf="isLoading">Enregistrement en cours...</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Add Supplier Modal -->
    <div *ngIf="showAddSupplierModal" class="modal-overlay" (click)="closeAddSupplierModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <!-- Modal Header -->
        <div class="modal-header">
          <h2 class="modal-title">Nouveau Fournisseur</h2>
          <button class="modal-close-btn" (click)="closeAddSupplierModal()">×</button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <!-- Image Upload Section -->
          <div class="image-upload-section">
            <div class="image-upload-area" (click)="triggerImageUpload()">
              <div class="upload-placeholder" *ngIf="!imagePreview">
                <i class="upload-icon">👤</i>
              </div>
              <div class="image-preview" *ngIf="imagePreview">
                <img [src]="imagePreview" alt="Preview" class="preview-img">
              </div>
              <span class="upload-text" *ngIf="!imagePreview">Glisser l'image ici ou <a href="#" (click)="triggerImageUpload()">Parcourir l'image</a></span>
              <span class="upload-text" *ngIf="imagePreview">Cliquer pour changer l'image</span>
            </div>
            <input type="file" #imageInput accept="image/*" (change)="onImageSelected($event)" style="display: none;">
          </div>

          <!-- Form -->
          <form class="supplier-form" (ngSubmit)="addSupplier()">
            <!-- Supplier Name -->
            <div class="form-group">
              <label for="supplierName">Nom du Fournisseur</label>
              <input type="text" id="supplierName" [(ngModel)]="newSupplier.name" name="name" placeholder="Entrer le nom du fournisseur" required>
            </div>

            <!-- Email -->
            <div class="form-group">
              <label for="email">Email</label>
              <input type="email" id="email" [(ngModel)]="newSupplier.email" name="email" placeholder="Entrer l'email" required>
            </div>

            <!-- Product -->
            <div class="form-group">
              <label for="product">Produit</label>
              <input type="text" id="product" [(ngModel)]="newSupplier.product" name="product" placeholder="Entrer le produit">
            </div>

            <!-- Category -->
            <div class="form-group">
              <label for="category">Catégorie</label>
              <select id="category" [(ngModel)]="newSupplier.category_id" name="category_id" (change)="onCategoryChange()">
                <option [ngValue]="null">Sélectionner une catégorie</option>
                <option *ngFor="let category of categories" [ngValue]="category.id">{{ category.name }}</option>
              </select>
            </div>

            <!-- Buying Price -->
            <div class="form-group">
              <label for="buyingPrice">Prix d'Achat</label>
              <input type="number" id="buyingPrice" [(ngModel)]="newSupplier.buying_price" name="buying_price" placeholder="Entrer le prix d'achat" step="0.01">
            </div>

            <!-- Contact Number -->
            <div class="form-group">
              <label for="contactNumber">Numéro de Contact</label>
              <input type="tel" id="contactNumber" [(ngModel)]="newSupplier.phone" name="phone" placeholder="Entrer le numéro du fournisseur" required>
            </div>

            <!-- Type (Return Policy) -->
            <div class="form-group">
              <label>Type</label>
              <div class="type-buttons">
                <button type="button" class="type-btn" 
                        [class.active]="newSupplier.return_policy === 'not_taking_return'"
                        (click)="newSupplier.return_policy = 'not_taking_return'">
                  N'accepte pas les retours
                </button>
                <button type="button" class="type-btn" 
                        [class.active]="newSupplier.return_policy === 'taking_return'"
                        (click)="newSupplier.return_policy = 'taking_return'">
                  Accepte les retours
                </button>
              </div>
            </div>

            <!-- Success/Error Messages -->
            <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>
            <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

            <!-- Modal Actions -->
            <div class="modal-actions">
              <button type="button" class="btn btn-discard" (click)="closeAddSupplierModal()">Annuler</button>
              <button type="submit" class="btn btn-add-supplier" [disabled]="isLoading">
                <span *ngIf="!isLoading">Ajouter Fournisseur</span>
                <span *ngIf="isLoading">Ajout en cours...</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .suppliers-container {
      padding: 20px;
      background-color: #f8f9fa;
      min-height: 100vh;
    }

    .suppliers-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      gap: 20px;
    }

    .search-container {
      position: relative;
      display: flex;
      align-items: center;
      flex: 1;
      max-width: 400px;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      color: #666;
      font-size: 16px;
    }

    .search-input {
      padding: 10px 40px;
      border: 2px solid #007bff;
      border-radius: 6px;
      width: 100%;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: #0056b3;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
    }

    .page-title {
      font-size: 28px;
      font-weight: bold;
      color: #333;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background-color: #0056b3;
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
    }

    .btn-secondary {
      background-color: white;
      color: #666;
      border: 1px solid #ddd;
    }

    .btn-secondary:hover {
      background-color: #f8f9fa;
    }

    .btn-secondary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .table-container {
      background-color: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin-bottom: 20px;
    }

    .suppliers-table {
      width: 100%;
      border-collapse: collapse;
    }

    .suppliers-table th {
      background-color: #f8f9fa;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 1px solid #e9ecef;
    }

    .suppliers-table td {
      padding: 15px;
      border-bottom: 1px solid #f1f3f4;
    }

    .suppliers-table tr:hover {
      background-color: #f8f9fa;
    }

    .supplier-name {
      font-weight: 500;
      color: #333;
    }

    .supplier-email {
      color: #666;
    }

    .supplier-phone {
      color: #666;
      font-family: monospace;
    }

    .supplier-product {
      color: #333;
      font-weight: 500;
    }

    .supplier-category {
      color: #666;
      font-style: italic;
    }

    .supplier-actions {
      text-align: center;
    }

    .btn-edit {
      padding: 6px 12px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;
    }

    .btn-edit:hover {
      background-color: #0056b3;
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(0, 123, 255, 0.3);
    }

    .btn-edit .icon {
      font-size: 14px;
    }

    .type-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .type-badge.taking-return {
      background-color: #d4edda;
      color: #155724;
    }

    .type-badge.not-taking-return {
      background-color: #f8d7da;
      color: #721c24;
    }

    .on-the-way {
      text-align: center;
      color: #666;
      font-weight: 500;
    }

    .pagination-container {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      background: white;
      padding: 15px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .page-info {
      color: #666;
      font-size: 14px;
      font-weight: 500;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 99999;
    }

    .modal-content {
      background-color: white;
      border-radius: 12px;
      width: 90%;
      max-width: 600px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      border-bottom: 1px solid #e9ecef;
    }

    .modal-title {
      font-size: 24px;
      font-weight: bold;
      color: #333;
      margin: 0;
    }

    .modal-close-btn {
      background: none;
      border: none;
      font-size: 28px;
      cursor: pointer;
      color: #666;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.2s;
    }

    .modal-close-btn:hover {
      background-color: #f0f0f0;
      color: #333;
    }

    .modal-body {
      padding: 30px;
    }

    .image-upload-section {
      display: flex;
      justify-content: center;
      margin-bottom: 30px;
    }

    .image-upload-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 120px;
      height: 120px;
      border: 2px dashed #ddd;
      border-radius: 50%;
      cursor: pointer;
      transition: all 0.2s;
    }

    .image-upload-area:hover {
      border-color: #007bff;
      background-color: #f8f9fa;
    }

    .upload-placeholder {
      margin-bottom: 8px;
    }

    .upload-icon {
      font-size: 32px;
      color: #666;
    }

    .upload-text {
      font-size: 12px;
      color: #666;
      text-align: center;
    }

    .upload-text a {
      color: #007bff;
      text-decoration: none;
    }

    .image-preview {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
    }

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .supplier-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-weight: 500;
      color: #333;
      font-size: 14px;
    }

    .form-group input,
    .form-group select {
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #007bff;
    }

    .type-buttons {
      display: flex;
      gap: 8px;
    }

    .type-btn {
      flex: 1;
      padding: 12px 16px;
      border: 1px solid #ddd;
      background-color: white;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 14px;
      font-weight: 500;
    }

    .type-btn.active {
      background-color: #6c757d;
      color: white;
      border-color: #6c757d;
    }

    .type-btn:not(.active) {
      background-color: white;
      color: #6c757d;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 30px;
    }

    .btn-discard {
      background-color: white;
      color: #6c757d;
      border: 1px solid #ddd;
    }

    .btn-discard:hover {
      background-color: #f8f9fa;
    }

    .btn-add-supplier {
      background-color: #007bff;
      color: white;
    }

    .btn-add-supplier:hover {
      background-color: #0056b3;
    }

    .btn-add-supplier:disabled {
      background-color: #a0c8f5;
      cursor: not-allowed;
    }

    .alert {
      padding: 12px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
    }

    .alert-success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
  `]
})
export class SuppliersComponent implements OnInit {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  categories: any[] = [];
  searchTerm = '';
  currentPage = 1;
  totalPages = 10;
  showAddSupplierModal = false;
  showEditSupplierModal = false;
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  newSupplier = {
    name: '',
    email: '',
    phone: '',
    product: '',
    category_id: null as number | null,
    category: '',
    buying_price: 0,
    return_policy: 'not_taking_return' as 'taking_return' | 'not_taking_return',
    on_the_way: 0
  };

  editingSupplier: any = {
    id: null,
    name: '',
    email: '',
    phone: '',
    product: '',
    category_id: null as number | null,
    category: '',
    buying_price: 0,
    return_policy: 'not_taking_return' as 'taking_return' | 'not_taking_return',
    on_the_way: 0,
    image: null
  };

  selectedImage: File | null = null;
  imagePreview: string | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadCategories();
    this.loadSuppliers();
  }
  
  loadCategories() {
    this.apiService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        console.log('Catégories chargées:', this.categories);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  loadSuppliers() {
    console.log('Loading suppliers...');
    const params: any = {
      per_page: 15,
      page: this.currentPage
    };
    
    if (this.searchTerm.trim()) {
      params.search = this.searchTerm.trim();
    }
    
    this.apiService.getSuppliers(params).subscribe({
      next: (response: any) => {
        console.log('Raw API response:', response);
        
        // Gérer la réponse paginée de Laravel
        let suppliersList = [];
        let paginationInfo = null;
        
        if (response && response.data && Array.isArray(response.data)) {
          // Format paginé Laravel
          suppliersList = response.data;
          paginationInfo = {
            current_page: response.current_page || 1,
            last_page: response.last_page || 1,
            per_page: response.per_page || 15,
            total: response.total || 0
          };
        } else if (Array.isArray(response)) {
          // Format simple array
          suppliersList = response;
          paginationInfo = {
            current_page: 1,
            last_page: 1,
            per_page: suppliersList.length,
            total: suppliersList.length
          };
        }
        
        // Mapper les données pour s'assurer que toutes les colonnes sont présentes
        suppliersList = suppliersList.map((supplier: any) => {
          return {
            id: supplier.id,
            name: supplier.name || '-',
            email: supplier.email || '-',
            phone: supplier.phone || '-',
            product: supplier.product || '-',
            category_id: supplier.category_id || null,
            category_name: supplier.category_name || supplier.category?.name || null,
            category: supplier.category || null,
            return_policy: supplier.return_policy || 'not_taking_return',
            on_the_way: supplier.on_the_way || 0,
            image: supplier.image || null,
            products: supplier.products || []
          };
        });
        
        console.log('✅ Suppliers loaded successfully:', suppliersList.length, 'suppliers');
        console.log('Premier fournisseur avec détails:', suppliersList[0]);
        
        this.suppliers = suppliersList;
        this.filteredSuppliers = [...this.suppliers];
        
        // Mettre à jour la pagination
        if (paginationInfo) {
          this.currentPage = paginationInfo.current_page;
          this.totalPages = paginationInfo.last_page;
        }
      },
      error: (error) => {
        console.error('❌ Error loading suppliers:', error);
        console.error('Error details:', error.error, error.status, error.message);
        this.errorMessage = 'Erreur lors du chargement des fournisseurs. Veuillez réessayer.';
        setTimeout(() => this.errorMessage = '', 3000);
        this.suppliers = [];
        this.filteredSuppliers = [];
      }
    });
  }

  openAddSupplierModal() {
    this.showAddSupplierModal = true;
    this.resetForm();
  }

  closeAddSupplierModal() {
    this.showAddSupplierModal = false;
    this.resetForm();
  }

  openEditSupplierModal(supplier: Supplier) {
    console.log('Opening edit modal for supplier:', supplier);
    const categoryName = this.getSupplierCategory(supplier);
    
    // Trouver category_id depuis le supplier ou depuis la catégorie trouvée
    let categoryId = null;
    if ((supplier as any).category_id) {
      categoryId = (supplier as any).category_id;
    } else if (categoryName && categoryName !== '-') {
      const category = this.categories.find(c => c.name === categoryName);
      if (category) {
        categoryId = category.id;
      }
    }
    
    this.editingSupplier = {
      id: supplier.id,
      name: supplier.name || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      product: supplier.product || '',
      category_id: categoryId,
      category: categoryName || '',
      buying_price: 0,
      return_policy: supplier.return_policy || 'not_taking_return',
      on_the_way: supplier.on_the_way || 0,
      image: supplier.image || null
    };
    
    this.imagePreview = supplier.image ? (supplier.image.startsWith('http') ? supplier.image : `http://localhost:8000/storage/${supplier.image}`) : null;
    this.selectedImage = null;
    this.showEditSupplierModal = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeEditSupplierModal() {
    this.showEditSupplierModal = false;
    this.editingSupplier = {
      id: null,
      name: '',
      email: '',
      phone: '',
      product: '',
      category_id: null,
      category: '',
      buying_price: 0,
      return_policy: 'not_taking_return',
      on_the_way: 0,
      image: null
    };
    this.selectedImage = null;
    this.imagePreview = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onEditCategoryChange() {
    if (this.editingSupplier.category_id) {
      const selectedCategory = this.categories.find(c => c.id === this.editingSupplier.category_id);
      if (selectedCategory) {
        this.editingSupplier.category = selectedCategory.name;
      }
    } else {
      this.editingSupplier.category = '';
    }
  }

  resetForm() {
    this.newSupplier = {
      name: '',
      email: '',
      phone: '',
      product: '',
      category_id: null,
      category: '',
      buying_price: 0,
      return_policy: 'not_taking_return',
      on_the_way: 0
    };
    this.selectedImage = null;
    this.imagePreview = null;
    this.isLoading = false;
    this.successMessage = '';
    this.errorMessage = '';
  }
  
  onCategoryChange() {
    if (this.newSupplier.category_id) {
      const selectedCategory = this.categories.find(c => c.id === this.newSupplier.category_id);
      if (selectedCategory) {
        this.newSupplier.category = selectedCategory.name;
      }
    } else {
      this.newSupplier.category = '';
    }
  }
  
  getSupplierCategory(supplier: any): string {
    // Priorité 1: Catégorie depuis category_name (ajouté par le backend)
    if (supplier.category_name && supplier.category_name.trim() !== '') {
      return supplier.category_name;
    }
    
    // Priorité 2: Catégorie depuis category_id via la liste des catégories
    if (supplier.category_id && this.categories.length > 0) {
      const category = this.categories.find(c => c.id === supplier.category_id);
      if (category) {
        return category.name;
      }
    }
    
    // Priorité 3: Catégorie directe (objet category)
    if (supplier.category) {
      if (typeof supplier.category === 'string') {
        return supplier.category;
      } else if (supplier.category.name) {
        return supplier.category.name;
      }
    }
    
    // Priorité 3: Depuis les produits associés
    if (supplier.products && Array.isArray(supplier.products) && supplier.products.length > 0) {
      const firstProduct = supplier.products[0];
      
      if (firstProduct.category) {
        if (typeof firstProduct.category === 'string') {
          return firstProduct.category;
        } else if (firstProduct.category.name) {
          return firstProduct.category.name;
        }
      }
    }
    
    // Si aucune catégorie trouvée, retourner '-'
    return '-';
  }

  triggerImageUpload() {
    const fileInput = document.getElementById('imageInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  addSupplier() {
    console.log('addSupplier() called');
    console.log('Form data:', this.newSupplier);
    
    // Validation
    if (!this.newSupplier.name || !this.newSupplier.phone || !this.newSupplier.email) {
      console.log('Validation failed - missing required fields');
      this.errorMessage = 'Le nom du fournisseur, l\'email et le numéro de contact sont requis.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const supplierData: any = {
      name: this.newSupplier.name,
      email: this.newSupplier.email,
      phone: this.newSupplier.phone,
      product: this.newSupplier.product,
      return_policy: this.newSupplier.return_policy,
      on_the_way: this.newSupplier.on_the_way
    };
    
    // Ajouter category_id si sélectionné
    if (this.newSupplier.category_id) {
      supplierData.category_id = this.newSupplier.category_id;
    }

    console.log('Sending supplier data to API:', supplierData);

    this.apiService.addSupplier(supplierData).subscribe({
      next: (response) => {
        console.log('✅ Supplier added successfully:', response);
        this.successMessage = 'Fournisseur ajouté avec succès!';
        this.isLoading = false;
        
        // Reload the list
        this.loadSuppliers();
        
        // Close modal after success
        setTimeout(() => {
          this.closeAddSupplierModal();
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Error adding supplier:', error);
        console.error('Error details:', error.error);
        console.error('Error status:', error.status);
        this.errorMessage = `Erreur lors de l'ajout du fournisseur: ${error.error?.message || error.message || 'Erreur inconnue'}`;
        this.isLoading = false;
        
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  updateSupplier() {
    console.log('updateSupplier() called');
    console.log('Form data:', this.editingSupplier);
    
    // Validation
    if (!this.editingSupplier.name || !this.editingSupplier.phone || !this.editingSupplier.email) {
      console.log('Validation failed - missing required fields');
      this.errorMessage = 'Le nom du fournisseur, l\'email et le numéro de contact sont requis.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    if (!this.editingSupplier.id) {
      this.errorMessage = 'ID du fournisseur manquant.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const supplierData: any = {
      name: this.editingSupplier.name,
      email: this.editingSupplier.email,
      phone: this.editingSupplier.phone,
      product: this.editingSupplier.product,
      return_policy: this.editingSupplier.return_policy,
      on_the_way: this.editingSupplier.on_the_way
    };
    
    // Ajouter category_id si sélectionné
    if (this.editingSupplier.category_id) {
      supplierData.category_id = this.editingSupplier.category_id;
    } else {
      supplierData.category_id = null;
    }

    console.log('Sending supplier update data to API:', supplierData);

    this.apiService.updateSupplier(this.editingSupplier.id, supplierData).subscribe({
      next: (response) => {
        console.log('✅ Supplier updated successfully:', response);
        this.successMessage = 'Fournisseur modifié avec succès!';
        this.isLoading = false;
        
        // Reload the list
        this.loadSuppliers();
        
        // Close modal after success
        setTimeout(() => {
          this.closeEditSupplierModal();
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Error updating supplier:', error);
        console.error('Error details:', error.error);
        console.error('Error status:', error.status);
        this.errorMessage = `Erreur lors de la modification du fournisseur: ${error.error?.message || error.message || 'Erreur inconnue'}`;
        this.isLoading = false;
        
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadSuppliers();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadSuppliers();
    }
  }

  getReturnPolicyText(returnPolicy: string): string {
    if (returnPolicy === 'taking_return') {
      return 'Accepte les Retours';
    } else if (returnPolicy === 'not_taking_return') {
      return 'N\'accepte pas les Retours';
    }
    return 'Non défini';
  }

  getSupplierImageUrl(image: string | null): string {
    if (!image) {
      return 'assets/default-avatar.svg';
    }
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    return `http://localhost:8000/storage/${image}`;
  }

  onSearch() {
    // Réinitialiser à la page 1 lors d'une nouvelle recherche
    this.currentPage = 1;
    // Recharger les fournisseurs depuis l'API avec le terme de recherche
    // La recherche sera effectuée côté serveur via le paramètre 'search'
    this.loadSuppliers();
  }
}