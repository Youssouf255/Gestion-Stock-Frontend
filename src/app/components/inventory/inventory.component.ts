import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Product } from '../../services/api.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="layout-container">
      <!-- Main Content -->
      <div class="main-content">
        <!-- Header -->
        <header class="header">
          <div class="search-container">
            <i class="search-icon">🔍</i>
            <input type="text" placeholder="Rechercher produit, fournisseur, commande" class="search-input" [(ngModel)]="searchTerm" (input)="onSearch()">
          </div>
          <div class="header-actions">
            <i class="notification-icon">🔔</i>
            <div class="user-avatar">
              <img src="assets/default-avatar.svg" alt="User" class="avatar-img">
            </div>
          </div>
        </header>

        <!-- Inventory Content -->
        <div class="inventory-content">
          <!-- Inventaire Général Section -->
          <div class="overall-inventory-section">
            <h2 class="section-title">Inventaire Général</h2>
            <div class="stats-grid">
              <!-- Catégories Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label blue">Catégories</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ inventoryStats.categories }}</div>
                  <div class="stat-period">7 derniers jours</div>
                </div>
              </div>

              <!-- Total Produits Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label orange">Total Produits</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ inventoryStats.totalProduits }}</div>
                  <div class="stat-period">7 derniers jours</div>
                  <div class="stat-revenue">
                    <span class="revenue-amount">{{ inventoryStats.revenue }} FCFA</span>
                    <span class="revenue-label">Revenus</span>
                  </div>
                </div>
              </div>

              <!-- Plus Vendu Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label purple">Plus Vendu</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ inventoryStats.topSelling }}</div>
                  <div class="stat-period">7 derniers jours</div>
                  <div class="stat-cost">
                    <span class="cost-amount">{{ inventoryStats.cost }} FCFA</span>
                    <span class="cost-label">Coût</span>
                  </div>
        </div>
      </div>

              <!-- Stocks Faibles Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label red">Stocks Faibles</span>
            </div>
                <div class="stat-content">
                  <div class="stat-value">{{ inventoryStats.lowStocks }}</div>
                  <div class="stat-details">
                    <span class="detail-item">
                      <span class="detail-value">{{ inventoryStats.ordered }}</span>
                      <span class="detail-label">Commandé</span>
                    </span>
                    <span class="detail-item">
                      <span class="detail-value">{{ inventoryStats.notInStock }}</span>
                      <span class="detail-label">En rupture</span>
                    </span>
            </div>
            </div>
          </div>
        </div>
      </div>

          <!-- Produits Section -->
          <div class="products-section">
            <div class="section-header">
              <h2 class="section-title">Produits</h2>
              <div class="action-buttons">
                <button class="btn btn-primary" (click)="openAddProductModal()">Ajouter Produit</button>
                <button class="btn btn-secondary">
                  <i class="icon">🔽</i>
                  Filtres
                </button>
                <button class="btn btn-secondary">Télécharger tout</button>
              </div>
            </div>

            <!-- Produits Table -->
            <div class="products-table-container">
              <table class="products-table">
                <thead>
                  <tr>
                    <th>Produits</th>
                    <th>Prix d'Achat</th>
                    <th>Quantité</th>
                    <th>Valeur Seuil</th>
                    <th>Date d'Expiration</th>
                    <th>Disponibilité</th>
              </tr>
            </thead>
            <tbody>
                  <tr *ngFor="let product of filteredProducts">
                    <td class="product-name">{{ product.name }}</td>
                    <td class="buying-price">{{ product.buying_price }} FCFA</td>
                    <td class="quantity">{{ product.remaining_stock }} {{ product.unit }}</td>
                    <td class="threshold">{{ product.threshold_value }} {{ product.unit }}</td>
                    <td class="expiry-date">{{ formatExpiryDate(product.expiry_date) }}</td>
                    <td class="availability">
                      <span class="availability-badge" [class]="getAvailabilityClass(product)">
                        {{ getAvailabilityText(product) }}
                  </span>
                </td>
              </tr>
                  <tr *ngIf="filteredProducts.length === 0">
                    <td colspan="6" style="text-align: center; padding: 40px; color: #666;">
                      Aucun produit trouvé
                    </td>
                  </tr>
            </tbody>
          </table>
        </div>

            <!-- Pagination -->
            <div class="pagination">
              <button class="btn btn-secondary" [disabled]="currentPage === 1" (click)="previousPage()">Précédent</button>
              <span class="page-info">Page {{ currentPage }} sur {{ totalPages }}</span>
              <button class="btn btn-secondary" [disabled]="currentPage === totalPages" (click)="nextPage()">Suivant</button>
            </div>
      </div>
        </div>
      </div>
    </div>

    <!-- Ajouter Produit Modal -->
    <div class="modal-overlay" *ngIf="showAddProductModal" (click)="closeAddProductModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2 class="modal-title">Ajouter Produit</h2>
        
        <form class="product-form" (ngSubmit)="addProduct()">
          <div class="form-group">
            <label>Nom du Produit</label>
            <input type="text" [(ngModel)]="newProduct.name" name="name" placeholder="Entrer le nom du produit" required>
          </div>

          <div class="form-group">
            <label>Catégorie</label>
            <select [(ngModel)]="newProduct.category_id" name="category_id" required>
              <option [value]="0">Sélectionner une catégorie</option>
              <option *ngFor="let category of categories" [value]="category.id">{{ category.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Fournisseur</label>
            <select [(ngModel)]="newProduct.supplier_id" name="supplier_id" required>
              <option [value]="0">Sélectionner un fournisseur</option>
              <option *ngFor="let supplier of suppliers" [value]="supplier.id">{{ supplier.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Prix d'Achat</label>
            <input type="number" [(ngModel)]="newProduct.buying_price" name="buying_price" placeholder="Entrer le prix d'achat" step="0.01" required>
          </div>

          <div class="form-group">
            <label>Prix de Vente (optionnel, calculé automatiquement si vide)</label>
            <input type="number" [(ngModel)]="newProduct.selling_price" name="selling_price" placeholder="Entrer le prix de vente" step="0.01">
          </div>

          <div class="form-group">
            <label>Quantité</label>
            <input type="number" [(ngModel)]="newProduct.quantity" name="quantity" placeholder="Entrer la quantité" required>
                </div>

          <div class="form-group">
            <label>Unité</label>
            <select [(ngModel)]="newProduct.unit" name="unit" required>
              <option value="">Sélectionner l'unité</option>
              <option value="Paquets">Paquets</option>
              <option value="pieces">Pièces</option>
              <option value="kg">Kg</option>
              <option value="L">Litre</option>
                  </select>
                </div>

          <div class="form-group">
            <label>Valeur Seuil</label>
            <input type="number" [(ngModel)]="newProduct.threshold_value" name="threshold_value" placeholder="Entrer la valeur seuil" required>
                </div>

          <div class="form-group">
            <label>Date d'Expiration (optionnel)</label>
            <input type="date" [(ngModel)]="newProduct.expiry_date" name="expiry_date">
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeAddProductModal()">Annuler</button>
            <button type="submit" class="btn btn-primary">Ajouter Produit</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .layout-container {
      display: flex;
      height: 100vh;
      background-color: #f5f5f5;
    }


    /* Main Content */
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      background-color: white;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      background-color: white;
      border-bottom: 1px solid #e9ecef;
    }

    .search-container {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      color: #666;
    }

    .search-input {
      padding: 10px 40px;
      border: 1px solid #ddd;
      border-radius: 6px;
      width: 300px;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .notification-icon {
      font-size: 20px;
      color: #666;
      cursor: pointer;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
    }

    .avatar-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
    }

    .btn-logout {
      background-color: #dc3545;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-logout:hover {
      background-color: #c82333;
    }

    .btn-logout .icon {
      font-size: 16px;
    }

    /* Inventory Content */
    .inventory-content {
      flex: 1;
      padding: 30px;
      overflow-y: auto;
    }

    /* Inventaire Général Section */
    .overall-inventory-section {
      margin-bottom: 40px;
    }

    .section-title {
      font-size: 28px;
      font-weight: bold;
      color: #333;
      margin-bottom: 20px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .stat-card {
      background-color: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .stat-header {
      margin-bottom: 15px;
    }

    .stat-label {
      font-size: 14px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .stat-label.blue {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .stat-label.orange {
      background-color: #fff3e0;
      color: #f57c00;
    }

    .stat-label.purple {
      background-color: #f3e5f5;
      color: #7b1fa2;
    }

    .stat-label.red {
      background-color: #ffebee;
      color: #d32f2f;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .stat-value {
      font-size: 32px;
      font-weight: bold;
      color: #333;
    }

    .stat-period {
      font-size: 12px;
      color: #666;
    }

    .stat-revenue, .stat-cost {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 8px;
    }

    .revenue-amount, .cost-amount {
      font-size: 18px;
      font-weight: bold;
      color: #333;
    }

    .revenue-label, .cost-label {
      font-size: 12px;
      color: #666;
    }

    .stat-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 8px;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .detail-value {
      font-size: 18px;
      font-weight: bold;
      color: #333;
    }

    .detail-label {
      font-size: 12px;
      color: #666;
    }

    /* Produits Section */
    .products-section {
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      border-bottom: 1px solid #e9ecef;
    }

    .action-buttons {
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
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background-color: #0056b3;
    }

    .btn-secondary {
      background-color: white;
      color: #666;
      border: 1px solid #ddd;
    }

    .btn-secondary:hover {
      background-color: #f8f9fa;
    }

    /* Produits Table */
    .products-table-container {
      overflow-x: auto;
    }

    .products-table {
      width: 100%;
      border-collapse: collapse;
    }

    .products-table th {
      background-color: #f8f9fa;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 1px solid #e9ecef;
    }

    .products-table td {
      padding: 15px;
      border-bottom: 1px solid #f1f3f4;
    }

    .products-table tr:hover {
      background-color: #f8f9fa;
    }

    .product-name {
      font-weight: 500;
      color: #333;
    }

    .buying-price, .quantity, .threshold, .expiry-date {
      color: #666;
    }

    .availability-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .availability-badge.in-stock {
      background-color: #d4edda;
      color: #155724;
    }

    .availability-badge.out-of-stock {
      background-color: #f8d7da;
      color: #721c24;
    }

    .availability-badge.low-stock {
      background-color: #fff3cd;
      color: #856404;
    }

    /* Pagination */
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      padding: 20px 30px;
      border-top: 1px solid #e9ecef;
    }

    .page-info {
      color: #666;
      font-size: 14px;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background-color: white;
      border-radius: 8px;
      padding: 30px;
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-title {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 20px;
      color: #333;
    }

    .product-form {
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
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #007bff;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 20px;
    }
  `]
})
export class InventoryComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm = '';
  showAddProductModal = false;
  currentPage = 1;
  totalPages = 1;
  perPage = 15;
  totalItems = 0;

  inventoryStats = {
    categories: 0,
    totalProduits: 0,
    revenue: 0,
    topSelling: 0,
    cost: 0,
    lowStocks: 0,
    ordered: 0,
    notInStock: 0
  };

  newProduct = {
    name: '',
    buying_price: 0,
    selling_price: 0,
    quantity: 0,
    unit: '',
    threshold_value: 0,
    expiry_date: '',
    category_id: 0,
    supplier_id: 0
  };

  categories: any[] = [];
  suppliers: any[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadProducts();
    this.loadInventoryStats();
    this.loadCategories();
    this.loadSuppliers();
  }

  loadCategories() {
    this.apiService.getCategories().subscribe({
      next: (categories: any) => {
        this.categories = categories.data || categories;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  loadSuppliers() {
    this.apiService.getSuppliers().subscribe({
      next: (suppliers: any) => {
        this.suppliers = suppliers.data || suppliers;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des fournisseurs:', error);
      }
    });
  }

  loadInventoryStats() {
    this.apiService.getInventoryStats().subscribe({
      next: (stats: any) => {
        this.inventoryStats = {
          categories: stats.categories || 0,
          totalProduits: stats.totalProduits || 0,
          revenue: stats.revenue || 0,
          topSelling: stats.topSelling || 0,
          cost: stats.cost || 0,
          lowStocks: stats.lowStocks || 0,
          ordered: stats.ordered || 0,
          notInStock: stats.notInStock || 0
        };
        console.log('Statistiques d\'inventaire chargées:', this.inventoryStats);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des statistiques d\'inventaire:', error);
        // Garder les valeurs par défaut (0) en cas d'erreur
      }
    });
  }

  loadProducts() {
    const params = {
      page: this.currentPage,
      per_page: this.perPage
    };

    this.apiService.getProducts(params).subscribe({
      next: (response: any) => {
        // Gérer la réponse paginée de Laravel
        if (response.data && Array.isArray(response.data)) {
          // Réponse paginée Laravel standard
          this.products = response.data;
          this.totalItems = response.total || response.data.length;
          this.totalPages = response.last_page || Math.ceil(this.totalItems / this.perPage);
          this.currentPage = response.current_page || this.currentPage;
        } else if (Array.isArray(response)) {
          // Réponse non paginée (tableau direct)
          this.products = response;
          this.totalItems = response.length;
          this.totalPages = 1;
          this.currentPage = 1;
        } else {
          this.products = [];
          this.totalItems = 0;
          this.totalPages = 1;
        }
        
        // Appliquer les filtres de recherche si nécessaire
        if (this.searchTerm.trim()) {
          this.onSearch();
        } else {
          this.filteredProducts = [...this.products];
        }
        
        console.log('Produits chargés:', this.products);
        console.log('Pagination:', { currentPage: this.currentPage, totalPages: this.totalPages, totalItems: this.totalItems });
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des produits:', error);
        // Garder les produits existants en cas d'erreur de pagination
        this.products = [];
        this.filteredProducts = [];
      }
    });
  }

  loadMockProducts() {
    // Données de fallback
    this.products = [
      {
        id: 1,
        name: 'Maggi',
        product_id: 'PROD-001',
        category_id: 1,
        supplier_id: 1,
        buying_price: 430,
        selling_price: 500,
        quantity: 43,
        opening_stock: 50,
        remaining_stock: 43,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '11/12/22',
        threshold_value: 12,
        availability: 'in-stock'
      },
      {
        id: 2,
        name: 'Bru',
        product_id: 'PROD-002',
        category_id: 2,
        supplier_id: 2,
        buying_price: 257,
        selling_price: 300,
        quantity: 22,
        opening_stock: 25,
        remaining_stock: 0,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '21/12/22',
        threshold_value: 12,
        availability: 'out-of-stock'
      },
      {
        id: 3,
        name: 'Red Bull',
        product_id: 'PROD-003',
        category_id: 3,
        supplier_id: 3,
        buying_price: 405,
        selling_price: 450,
        quantity: 36,
        opening_stock: 40,
        remaining_stock: 36,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '5/12/22',
        threshold_value: 9,
        availability: 'in-stock'
      },
      {
        id: 4,
        name: 'Bourn Vita',
        product_id: 'PROD-004',
        category_id: 4,
        supplier_id: 4,
        buying_price: 502,
        selling_price: 550,
        quantity: 14,
        opening_stock: 20,
        remaining_stock: 0,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '8/12/22',
        threshold_value: 6,
        availability: 'out-of-stock'
      },
      {
        id: 5,
        name: 'Horlicks',
        product_id: 'PROD-005',
        category_id: 5,
        supplier_id: 5,
        buying_price: 530,
        selling_price: 580,
        quantity: 5,
        opening_stock: 10,
        remaining_stock: 5,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '9/1/23',
        threshold_value: 5,
        availability: 'in-stock'
      },
      {
        id: 6,
        name: 'Harpic',
        product_id: 'PROD-006',
        category_id: 6,
        supplier_id: 6,
        buying_price: 605,
        selling_price: 650,
        quantity: 10,
        opening_stock: 15,
        remaining_stock: 10,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '9/1/23',
        threshold_value: 5,
        availability: 'in-stock'
      },
      {
        id: 7,
        name: 'Ariel',
        product_id: 'PROD-007',
        category_id: 7,
        supplier_id: 7,
        buying_price: 408,
        selling_price: 450,
        quantity: 23,
        opening_stock: 25,
        remaining_stock: 0,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '15/12/23',
        threshold_value: 7,
        availability: 'out-of-stock'
      },
      {
        id: 8,
        name: 'Scotch Brite',
        product_id: 'PROD-008',
        category_id: 8,
        supplier_id: 8,
        buying_price: 359,
        selling_price: 400,
        quantity: 43,
        opening_stock: 50,
        remaining_stock: 43,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '6/6/23',
        threshold_value: 8,
        availability: 'in-stock'
      },
      {
        id: 9,
        name: 'Coca cola',
        product_id: 'PROD-009',
        category_id: 9,
        supplier_id: 9,
        buying_price: 205,
        selling_price: 250,
        quantity: 41,
        opening_stock: 50,
        remaining_stock: 10,
        on_the_way: 0,
        unit: 'Paquets',
        expiry_date: '11/11/22',
        threshold_value: 10,
        availability: 'low-stock'
      }
    ];
    this.filteredProducts = [...this.products];
  }

  getAvailabilityClass(product: Product): string {
    // Utiliser l'attribut availability du backend ou calculer localement
    if (product.availability) {
      return product.availability;
    }
    
    // Calculer localement si non disponible
    const remainingStock = product.remaining_stock;
    const threshold = product.threshold_value;
    
    if (remainingStock <= 0) {
      return 'out-of-stock';
    } else if (remainingStock <= threshold) {
      return 'low-stock';
    }
    return 'in-stock';
  }

  getAvailabilityText(product: Product): string {
    const availability = this.getAvailabilityClass(product);
    switch (availability) {
      case 'out-of-stock': return 'Rupture de Stock';
      case 'low-stock': return 'Stock Faible';
      default: return 'En Stock';
    }
  }

  formatExpiryDate(date: string | null | undefined): string {
    if (!date) {
      return 'N/A';
    }
    
    try {
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) {
        // Si ce n'est pas une date valide, retourner tel quel ou essayer un autre format
        return date;
      }
      
      // Formater en DD/MM/YY
      const day = String(dateObj.getDate()).padStart(2, '0');
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const year = String(dateObj.getFullYear()).slice(-2);
      
      return `${day}/${month}/${year}`;
    } catch (e) {
      return date;
    }
  }

  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredProducts = [...this.products];
      // Réinitialiser la pagination lors de la recherche
      this.currentPage = 1;
    } else {
      // Recherche locale dans les produits chargés
      this.filteredProducts = this.products.filter(product =>
        product.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        product.product_id?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        product.unit?.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  openAddProductModal() {
    this.showAddProductModal = true;
  }

  closeAddProductModal() {
    this.showAddProductModal = false;
    this.resetNewProductForm();
  }

  resetNewProductForm() {
    this.newProduct = {
      name: '',
      buying_price: 0,
      selling_price: 0,
      quantity: 0,
      unit: '',
      threshold_value: 0,
      expiry_date: '',
      category_id: 0,
      supplier_id: 0
    };
  }

  addProduct() {
    // Vérifier que les champs requis sont remplis
    if (!this.newProduct.category_id || !this.newProduct.supplier_id) {
      alert('Veuillez sélectionner une catégorie et un fournisseur');
      return;
    }

    const productData: any = {
      name: this.newProduct.name,
      category_id: this.newProduct.category_id,
      supplier_id: this.newProduct.supplier_id,
      buying_price: this.newProduct.buying_price,
      quantity: this.newProduct.quantity,
      unit: this.newProduct.unit,
      threshold_value: this.newProduct.threshold_value,
      remaining_stock: this.newProduct.quantity,
      opening_stock: this.newProduct.quantity
    };

    // Ajouter expiry_date seulement si fourni
    if (this.newProduct.expiry_date) {
      productData.expiry_date = this.newProduct.expiry_date;
    }

    // Ajouter selling_price seulement si fourni (sinon calculé côté backend)
    if (this.newProduct.selling_price > 0) {
      productData.selling_price = this.newProduct.selling_price;
    }

    this.apiService.createProduct(productData).subscribe({
      next: (createdProduct: Product) => {
        // Recharger les produits depuis l'API pour avoir toutes les données complètes
        // Réinitialiser à la première page pour voir le nouveau produit
        this.currentPage = 1;
        this.loadProducts();
        this.loadInventoryStats(); // Recharger les statistiques
        this.closeAddProductModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'ajout du produit:', error);
        let errorMessage = 'Erreur lors de l\'ajout du produit.';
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

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProducts(); // Recharger les produits depuis l'API
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadProducts(); // Recharger les produits depuis l'API
    }
  }

  logout() {
    // Implémentation de la déconnexion
    console.log('Déconnexion...');
    // Redirection vers la page de connexion
    window.location.href = '/login';
  }
}