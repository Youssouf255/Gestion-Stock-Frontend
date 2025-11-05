import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Order } from '../../services/api.service';

@Component({
  selector: 'app-orders',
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

        <!-- Commandes Content -->
        <div class="orders-content">
          <!-- Commandes Générales Section -->
          <div class="overall-orders-section">
            <h2 class="section-title">Commandes Générales</h2>
            <div class="stats-grid">
              <!-- Total Commandes Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label blue">Total Commandes</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ ordersStats.totalCommandes }}</div>
                  <div class="stat-period">7 derniers jours</div>
                </div>
              </div>

              <!-- Total Reçues Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label orange">Total Reçues</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ ordersStats.totalReceived }}</div>
                  <div class="stat-period">7 derniers jours</div>
                  <div class="stat-revenue">
                    <span class="revenue-amount">{{ ordersStats.revenue | number:'1.0-0' }} FCFA</span>
                    <span class="revenue-label">Revenus</span>
                  </div>
                </div>
              </div>

              <!-- Total Retournées Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label purple">Total Retournées</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ ordersStats.totalReturned }}</div>
                  <div class="stat-period">7 derniers jours</div>
                  <div class="stat-cost">
                    <span class="cost-amount">{{ ordersStats.cost | number:'1.0-0' }} FCFA</span>
                    <span class="cost-label">Coût</span>
                  </div>
                </div>
              </div>

              <!-- En transit Card -->
              <div class="stat-card">
                <div class="stat-header">
                  <span class="stat-label red">En transit</span>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ ordersStats.onTheWay }}</div>
                  <div class="stat-period">Commandé</div>
                  <div class="stat-cost">
                    <span class="cost-amount">{{ ordersStats.onTheWayCost | number:'1.0-0' }} FCFA</span>
                    <span class="cost-label">Coût</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Commandes Section -->
          <div class="orders-section">
            <div class="section-header">
              <h2 class="section-title">Commandes</h2>
              <div class="action-buttons">
                <button class="btn btn-primary" (click)="openAddOrderModal()">Ajouter Commande</button>
                <button class="btn btn-secondary">
                  <i class="icon">🔽</i>
                  Filtres
                </button>
                <button class="btn btn-secondary">Historique des Commandes</button>
              </div>
            </div>

            <!-- Commandes Table -->
            <div class="orders-table-container">
              <table class="orders-table">
                <thead>
                  <tr>
                    <th>Produits</th>
                    <th>Prix</th>
                    <th>Quantité</th>
                    <th>ID Commande</th>
                    <th>Livraison Prévue</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let order of filteredOrders">
                    <td class="product-name">{{ order.product?.name || 'N/D' }}</td>
                    <td class="order-value">{{ order.order_value }} FCFA</td>
                    <td class="quantity">{{ order.quantity }} {{ order.unit }}</td>
                    <td class="order-id">{{ order.order_id }}</td>
                    <td class="expected-delivery">{{ order.expected_delivery | date:'shortDate' }}</td>
                    <td class="status">
                      <span class="status-badge" [class]="getStatutClass(order.status)">
                        {{ getStatutText(order.status) }}
                      </span>
                    </td>
                  </tr>
                  <tr *ngIf="filteredOrders.length === 0">
                    <td colspan="6" style="text-align: center; padding: 20px; color: #666;">
                      Aucune commande trouvée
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

    <!-- Ajouter Commande Modal -->
    <div class="modal-overlay" *ngIf="showAddOrderModal" (click)="closeAddOrderModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2 class="modal-title">Ajouter Commande</h2>
        
        <form class="order-form" (ngSubmit)="addOrder()">
          <div class="form-group">
            <label>Produit</label>
            <select [(ngModel)]="newOrder.product_id" name="product_id" required (change)="onProductChange()">
              <option [ngValue]="null">Sélectionner un produit</option>
              <option *ngFor="let product of products" [ngValue]="product.id">{{ product.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Quantité</label>
            <input type="number" [(ngModel)]="newOrder.quantity" name="quantity" placeholder="Entrer la quantité" required (input)="onQuantityChange()">
          </div>

          <div class="form-group">
            <label for="price-input">Prix</label>
            <input id="price-input" type="number" [value]="getCalculatedPrice()" placeholder="Calculé automatiquement" step="0.01" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
            <small class="text-muted">Prix calculé automatiquement (Prix d'achat × Quantité)</small>
            <small *ngIf="newOrder.product_id && newOrder.quantity > 0 && getCalculatedPrice() === 0" class="text-warning" style="color: #ff9800; display: block; margin-top: 4px;">
              ⚠️ Le prix d'achat n'est pas disponible pour ce produit
            </small>
          </div>

          <div class="form-group">
            <label>Unité</label>
            <select [(ngModel)]="newOrder.unit" name="unit" required>
              <option value="">Sélectionner l'unité</option>
              <option value="Packets">Paquets</option>
              <option value="pieces">Pièces</option>
              <option value="kg">Kg</option>
              <option value="L">Litre</option>
            </select>
          </div>

          <!-- ID Commande généré automatiquement -->
          <div class="form-group" style="display: none;">
            <label>ID Commande</label>
            <input type="text" [(ngModel)]="newOrder.order_id" name="order_id" readonly>
          </div>

          <div class="form-group">
            <label>Livraison Prévue</label>
            <input type="date" [(ngModel)]="newOrder.expected_delivery" name="expected_delivery" required>
          </div>

          <div class="form-group">
            <label>Statut</label>
            <select [(ngModel)]="newOrder.status" name="status" required>
              <option value="">Sélectionner le statut</option>
              <option value="confirmed">Confirmée</option>
              <option value="delayed">Retardée</option>
              <option value="out_for_delivery">En livraison</option>
              <option value="returned">Retournée</option>
            </select>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeAddOrderModal()">Annuler</button>
            <button type="submit" class="btn btn-primary">Ajouter Commande</button>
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

    /* Commandes Content */
    .orders-content {
      flex: 1;
      padding: 30px;
      overflow-y: auto;
    }

    /* Commandes Générales Section */
    .overall-orders-section {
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

    /* Commandes Section */
    .orders-section {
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

    /* Commandes Table */
    .orders-table-container {
      overflow-x: auto;
    }

    .orders-table {
      width: 100%;
      border-collapse: collapse;
    }

    .orders-table th {
      background-color: #f8f9fa;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 1px solid #e9ecef;
    }

    .orders-table td {
      padding: 15px;
      border-bottom: 1px solid #f1f3f4;
    }

    .orders-table tr:hover {
      background-color: #f8f9fa;
    }

    .product-name {
      font-weight: 500;
      color: #333;
    }

    .order-value, .quantity, .order-id, .expected-delivery {
      color: #666;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.confirmed {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .status-badge.delayed {
      background-color: #fff3e0;
      color: #f57c00;
    }

    .status-badge.returned {
      background-color: #f5f5f5;
      color: #666;
    }

    .status-badge.out_for_delivery {
      background-color: #e8f5e8;
      color: #2e7d32;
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

    .order-form {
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
export class CommandesComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  products: any[] = [];
  stores: any[] = [];
  searchTerm = '';
  showAddOrderModal = false;
  currentPage = 1;
  totalPages = 10;

  ordersStats = {
    totalCommandes: 0,
    totalReceived: 0,
    revenue: 0,
    totalReturned: 0,
    cost: 0,
    onTheWay: 0,
    onTheWayCost: 0
  };

  newOrder = {
    product_id: null as number | null,
    order_value: 0,
    quantity: 0,
    unit: '',
    order_id: '',
    expected_delivery: '',
    status: 'confirmed' as 'confirmed' | 'delayed' | 'out_for_delivery' | 'returned'
  };

  calculatedPrice = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    console.log('Initialisation du composant Commandes');
    this.loadStores();
    this.loadProducts();
    this.loadCommandes();
    // Charger aussi les stats immédiatement au démarrage
    this.loadOrdersStats();
  }
  
  loadStores() {
    this.apiService.getStores().subscribe({
      next: (response: any) => {
        if (Array.isArray(response)) {
          this.stores = response;
        } else if (response && Array.isArray(response.data)) {
          this.stores = response.data;
        } else {
          this.stores = [];
        }
        console.log('Stores chargés:', this.stores);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des stores:', error);
        this.stores = [];
      }
    });
  }

  loadOrdersStats() {
    console.log('Chargement des statistiques des commandes...');
    this.apiService.getOrdersStats().subscribe({
      next: (stats: any) => {
        console.log('Réponse brute de l\'API orders-stats:', stats);
        if (stats) {
          this.ordersStats = {
            totalCommandes: stats.totalCommandes || stats.total_orders || 0,
            totalReceived: stats.totalReceived || stats.total_received || 0,
            revenue: stats.revenue || 0,
            totalReturned: stats.totalReturned || stats.total_returned || 0,
            cost: stats.cost || 0,
            onTheWay: stats.onTheWay || stats.on_the_way || 0,
            onTheWayCost: stats.onTheWayCost || stats.on_the_way_cost || 0
          };
          console.log('Statistiques des commandes mises à jour:', this.ordersStats);
        } else {
          console.warn('Aucune statistique reçue de l\'API');
        }
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des statistiques des commandes:', error);
        console.error('Détails de l\'erreur:', error.error, error.status, error.message);
        // Réinitialiser les stats en cas d'erreur
        this.ordersStats = {
          totalCommandes: 0,
          totalReceived: 0,
          revenue: 0,
          totalReturned: 0,
          cost: 0,
          onTheWay: 0,
          onTheWayCost: 0
        };
      }
    });
  }

  loadCommandes() {
    console.log('Chargement des commandes...');
    this.apiService.getOrders().subscribe({
      next: (response: any) => {
        console.log('Réponse brute de l\'API orders:', response);
        // Gérer la réponse paginée de Laravel
        if (response && response.data && Array.isArray(response.data)) {
          this.orders = response.data;
        } else if (Array.isArray(response)) {
          this.orders = response;
        } else {
          this.orders = [];
        }
        this.filteredOrders = [...this.orders];
        console.log(`Nombre de commandes chargées: ${this.orders.length}`, this.orders);
        
        // Recharger les stats après avoir chargé les commandes (avec un petit délai pour s'assurer que les données sont sauvegardées)
        setTimeout(() => {
          this.loadOrdersStats();
        }, 500);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des commandes:', error);
        console.error('Détails de l\'erreur:', error.error, error.status, error.message);
        // Fallback vers les données statiques en cas d'erreur
        this.loadMockOrders();
      }
    });
  }

  loadMockOrders() {
    // Données de fallback
    this.orders = [
      {
        id: 1,
        product_id: 1,
        supplier_id: 1,
        store_id: 1,
        order_id: '7535',
        order_value: 4306,
        quantity: 43,
        unit: 'Packets',
        buying_price: 100,
        expected_delivery: '11/12/22',
        status: 'delayed',
        notify_on_delivery: false,
        product: { id: 1, name: 'Maggi' } as any
      },
      {
        id: 2,
        product_id: 2,
        supplier_id: 2,
        store_id: 1,
        order_id: '5724',
        order_value: 2557,
        quantity: 22,
        unit: 'Packets',
        buying_price: 116,
        expected_delivery: '21/12/22',
        status: 'confirmed',
        notify_on_delivery: false,
        product: { id: 2, name: 'Bru' } as any
      },
      {
        id: 3,
        product_id: 3,
        supplier_id: 3,
        store_id: 1,
        order_id: '2775',
        order_value: 4075,
        quantity: 36,
        unit: 'Packets',
        buying_price: 113,
        expected_delivery: '5/12/22',
        status: 'returned',
        notify_on_delivery: false,
        product: { id: 3, name: 'Red Bull' } as any
      },
      {
        id: 4,
        product_id: 4,
        supplier_id: 4,
        store_id: 1,
        order_id: '2275',
        order_value: 5052,
        quantity: 14,
        unit: 'Packets',
        buying_price: 361,
        expected_delivery: '8/12/22',
        status: 'out_for_delivery',
        notify_on_delivery: false,
        product: { id: 4, name: 'Bourn Vita' } as any
      },
      {
        id: 5,
        product_id: 5,
        supplier_id: 5,
        store_id: 1,
        order_id: '2427',
        order_value: 5370,
        quantity: 5,
        unit: 'Packets',
        buying_price: 1074,
        expected_delivery: '9/1/23',
        status: 'returned',
        notify_on_delivery: false,
        product: { id: 5, name: 'Horlicks' } as any
      },
      {
        id: 6,
        product_id: 6,
        supplier_id: 6,
        store_id: 1,
        order_id: '2578',
        order_value: 6065,
        quantity: 10,
        unit: 'Packets',
        buying_price: 607,
        expected_delivery: '9/1/23',
        status: 'out_for_delivery',
        notify_on_delivery: false,
        product: { id: 6, name: 'Harpic' } as any
      },
      {
        id: 7,
        product_id: 7,
        supplier_id: 7,
        store_id: 1,
        order_id: '2757',
        order_value: 4078,
        quantity: 23,
        unit: 'Packets',
        buying_price: 177,
        expected_delivery: '15/12/23',
        status: 'delayed',
        notify_on_delivery: false,
        product: { id: 7, name: 'Ariel' } as any
      },
      {
        id: 8,
        product_id: 8,
        supplier_id: 8,
        store_id: 1,
        order_id: '3757',
        order_value: 3559,
        quantity: 43,
        unit: 'Packets',
        buying_price: 83,
        expected_delivery: '6/6/23',
        status: 'confirmed',
        notify_on_delivery: false,
        product: { id: 8, name: 'Scotch Brite' } as any
      },
      {
        id: 9,
        product_id: 9,
        supplier_id: 9,
        store_id: 1,
        order_id: '2474',
        order_value: 2055,
        quantity: 41,
        unit: 'Packets',
        buying_price: 50,
        expected_delivery: '11/11/22',
        status: 'delayed',
        notify_on_delivery: false,
        product: { id: 9, name: 'Coca cola' } as any
      }
    ];
    this.filteredOrders = [...this.orders];
  }

  loadProducts() {
    this.apiService.getProducts().subscribe({
      next: (response: any) => {
        if (response.data) {
          this.products = response.data;
        } else {
          this.products = response;
        }
        console.log('Produits chargés pour les commandes:', this.products);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des produits:', error);
        // Fallback vers les données statiques en cas d'erreur
        this.loadMockProducts();
      }
    });
  }

  loadMockProducts() {
    // Données de fallback
    this.products = [
      { id: 1, name: 'Maggi' },
      { id: 2, name: 'Bru' },
      { id: 3, name: 'Red Bull' },
      { id: 4, name: 'Bourn Vita' },
      { id: 5, name: 'Horlicks' },
      { id: 6, name: 'Harpic' },
      { id: 7, name: 'Ariel' },
      { id: 8, name: 'Scotch Brite' },
      { id: 9, name: 'Coca cola' }
    ];
  }

  getStatutClass(status: string): string {
    return status;
  }

  getStatutText(status: string): string {
    switch (status) {
      case 'confirmed': return 'Confirmé';
      case 'delayed': return 'Retardé';
      case 'returned': return 'Retourné';
      case 'out_for_delivery': return 'En livraison';
      default: return status;
    }
  }

  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredOrders = [...this.orders];
    } else {
      this.filteredOrders = this.orders.filter(order =>
        order.product?.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.order_id?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.unit?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.status?.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  openAddOrderModal() {
    this.generateOrderId();
    this.showAddOrderModal = true;
  }

  generateOrderId() {
    // Générer un ID unique basé sur la date et l'heure
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    // Format: ORD-YYYYMMDD-HHMMSS
    this.newOrder.order_id = `ORD-${year}${month}${day}-${hours}${minutes}${seconds}`;
  }

  closeAddOrderModal() {
    this.showAddOrderModal = false;
    this.resetNewOrderForm();
  }

  resetNewOrderForm() {
    this.newOrder = {
      product_id: null,
      order_value: 0,
      quantity: 0,
      unit: '',
      order_id: '',
      expected_delivery: '',
      status: 'confirmed'
    };
    this.calculatedPrice = 0;
  }

  onProductChange() {
    // Convertir product_id en nombre si c'est une string
    if (this.newOrder.product_id != null && typeof this.newOrder.product_id === 'string') {
      const parsed = parseInt(this.newOrder.product_id, 10);
      if (!isNaN(parsed)) {
        this.newOrder.product_id = parsed;
      }
    }
    
    // Mettre à jour l'unité automatiquement si le produit a une unité définie
    if (this.newOrder.product_id != null) {
      const selectedProduct = this.products.find(p => p.id === this.newOrder.product_id);
      if (selectedProduct && selectedProduct.unit) {
        this.newOrder.unit = selectedProduct.unit;
      }
    }
    this.calculatePrice();
  }

  onQuantityChange() {
    this.calculatePrice();
  }

  calculatePrice(): number {
    // Convertir product_id en nombre si nécessaire
    let productId: number | null = this.newOrder.product_id;
    
    // Vérifier que product_id n'est pas null ou undefined
    if (productId == null) {
      this.calculatedPrice = 0;
      this.newOrder.order_value = 0;
      return 0;
    }
    
    // Convertir en nombre si c'est une string (peut arriver avec ngValue)
    if (typeof productId === 'string') {
      const parsed = parseInt(productId, 10);
      if (isNaN(parsed)) {
        this.calculatedPrice = 0;
        this.newOrder.order_value = 0;
        return 0;
      }
      productId = parsed;
    }
    
    // Vérifier que productId est un nombre valide et que la quantité est valide
    if (productId > 0 && this.newOrder.quantity > 0) {
      const selectedProduct = this.products.find(p => p.id === productId);
      if (selectedProduct) {
        const buyingPrice = selectedProduct.buying_price;
        if (buyingPrice != null && buyingPrice > 0) {
          this.calculatedPrice = buyingPrice * this.newOrder.quantity;
          this.newOrder.order_value = this.calculatedPrice;
          return this.calculatedPrice;
        }
      }
    }
    this.calculatedPrice = 0;
    this.newOrder.order_value = 0;
    return 0;
  }

  getCalculatedPrice(): number {
    return this.calculatePrice();
  }

  addOrder() {
    // Convertir product_id en nombre si nécessaire
    let productId: number | null = this.newOrder.product_id;
    
    // Convertir en nombre si c'est une string (peut arriver avec ngValue)
    if (typeof productId === 'string') {
      const parsed = parseInt(productId, 10);
      if (isNaN(parsed)) {
        alert('ID produit invalide');
        return;
      }
      productId = parsed;
      this.newOrder.product_id = productId;
    }
    
    // Vérifier que un produit est sélectionné
    if (!productId || productId <= 0) {
      alert('Veuillez sélectionner un produit');
      return;
    }
    
    // Calculer le prix si nécessaire
    const price = this.calculatePrice();
    
    const selectedProduct = this.products.find(p => p.id === productId);
    if (!selectedProduct) {
      alert('Produit introuvable. Veuillez sélectionner un produit valide.');
      return;
    }
    
    // Vérifier que buying_price existe
    if (!selectedProduct.buying_price || selectedProduct.buying_price <= 0) {
      alert('Ce produit n\'a pas de prix d\'achat défini. Veuillez sélectionner un autre produit.');
      return;
    }
    
    // Vérifier que la quantité est valide
    if (!this.newOrder.quantity || this.newOrder.quantity <= 0) {
      alert('Veuillez entrer une quantité valide');
      return;
    }
    
    // Vérifier que l'unité est sélectionnée
    if (!this.newOrder.unit) {
      alert('Veuillez sélectionner une unité');
      return;
    }

    // Vérifier que la date de livraison est valide
    if (!this.newOrder.expected_delivery) {
      alert('Veuillez sélectionner une date de livraison');
      return;
    }
    
    // Vérifier que le statut est valide
    if (!this.newOrder.status) {
      alert('Veuillez sélectionner un statut');
      return;
    }
    
    // Générer un order_id unique s'il n'existe pas
    let orderId = this.newOrder.order_id;
    if (!orderId) {
      orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // S'assurer que la date est au bon format (YYYY-MM-DD)
    let expectedDelivery = this.newOrder.expected_delivery;
    console.log('Date originale:', expectedDelivery, typeof expectedDelivery);
    
    // Le champ input type="date" retourne déjà YYYY-MM-DD, mais on s'assure qu'il est valide
    if (!expectedDelivery) {
      alert('Veuillez sélectionner une date de livraison valide');
      return;
    }
    
    // Si la date contient des slashes (formatage d'affichage), la convertir
    if (typeof expectedDelivery === 'string' && expectedDelivery.includes('/')) {
      const parts = expectedDelivery.split('/');
      if (parts.length === 3) {
        // Convertir de YYYY/MM/DD ou DD/MM/YYYY vers YYYY-MM-DD
        if (parts[0].length === 4) {
          // Format YYYY/MM/DD
          expectedDelivery = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
        } else {
          // Format DD/MM/YYYY
          expectedDelivery = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        }
      }
    }
    
    // S'assurer que supplier_id existe
    const supplierId = selectedProduct.supplier_id;
    if (!supplierId || supplierId <= 0) {
      alert('Le produit sélectionné n\'a pas de fournisseur associé. Veuillez sélectionner un autre produit.');
      return;
    }
    
    // Vérifier que le store_id existe
    let storeId = 1; // Valeur par défaut
    if (this.stores && this.stores.length > 0) {
      storeId = this.stores[0].id;
    } else {
      // Si aucun store n'est chargé, essayer de charger les stores maintenant
      console.warn('Aucun store disponible, utilisation de store_id = 1 par défaut');
    }
    
    const finalPrice = price || (selectedProduct.buying_price * this.newOrder.quantity);
    
    const orderData: any = {
      product_id: Number(productId),
      order_value: Number(finalPrice),
      quantity: Number(this.newOrder.quantity),
      unit: String(this.newOrder.unit).trim(),
      order_id: String(orderId).trim(),
      expected_delivery: String(expectedDelivery).trim(),
      status: String(this.newOrder.status).trim(),
      supplier_id: Number(supplierId),
      store_id: Number(storeId),
      buying_price: Number(selectedProduct.buying_price),
      notify_on_delivery: false
    };
    
    console.log('Store ID utilisé:', storeId, 'Stores disponibles:', this.stores);
    
    console.log('Données de la commande à envoyer:', orderData);
    console.log('Vérification des types:');
    console.log('- product_id:', orderData.product_id, typeof orderData.product_id);
    console.log('- supplier_id:', orderData.supplier_id, typeof orderData.supplier_id);
    console.log('- store_id:', orderData.store_id, typeof orderData.store_id);
    console.log('- expected_delivery:', orderData.expected_delivery, typeof orderData.expected_delivery);
    console.log('- quantity:', orderData.quantity, typeof orderData.quantity);
    console.log('- order_value:', orderData.order_value, typeof orderData.order_value);
    console.log('- buying_price:', orderData.buying_price, typeof orderData.buying_price);

    this.apiService.createOrder(orderData).subscribe({
      next: (createdOrder: Order) => {
        console.log('Commande créée avec succès:', createdOrder);
        // Recharger les commandes depuis l'API
        this.loadCommandes();
        // Les statistiques seront rechargées automatiquement dans loadCommandes()
        this.closeAddOrderModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'ajout de la commande:', error);
        console.error('Status:', error.status);
        console.error('Error object complet:', JSON.stringify(error, null, 2));
        
        // Afficher les messages d'erreur de validation Laravel
        let errorMessage = 'Erreur lors de l\'ajout de la commande';
        let details = [];
        
        if (error.error) {
          if (error.error.message) {
            details.push(error.error.message);
          }
          if (error.error.errors) {
            // Laravel renvoie les erreurs de validation dans error.errors
            Object.keys(error.error.errors).forEach(key => {
              error.error.errors[key].forEach((msg: string) => {
                details.push(`${key}: ${msg}`);
              });
            });
          }
        }
        
        if (details.length > 0) {
          errorMessage += ':\n' + details.join('\n');
        } else if (error.message) {
          errorMessage += ': ' + error.message;
        }
        
        console.error('Message d\'erreur final:', errorMessage);
        alert(errorMessage);
      }
    });
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  logout() {
    // Implémentation de la déconnexion
    console.log('Déconnexion...');
    // Redirection vers la page de connexion
    window.location.href = '/login';
  }
}



