import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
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
            <input type="text" placeholder="Rechercher produit, fournisseur, commande" class="search-input">
          </div>
          <div class="header-actions">
            <i class="notification-icon">🔔</i>
            <div class="user-avatar">
              <img src="assets/default-avatar.svg" alt="User" class="avatar-img">
            </div>
          </div>
        </header>

        <!-- Dashboard Content -->
        <div class="dashboard-content">
          <!-- Row 1: Ventes Overview & Résumé de l'Inventaire -->
          <div class="dashboard-row">
            <!-- Ventes Overview -->
            <div class="dashboard-card">
              <h3 class="card-title">Aperçu des Ventes</h3>
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-icon purple">
                    <i class="icon">📊</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.sales }} FCFA</div>
                    <div class="stat-label">Ventes</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon purple">
                    <i class="icon">📊</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.revenue | number:'1.0-0' }} FCFA</div>
                    <div class="stat-label">Revenus</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon orange">
                    <i class="icon">📊</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.profit | number:'1.0-0' }} FCFA</div>
                    <div class="stat-label">Profit</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon green">
                    <i class="icon">🏠</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.cost | number:'1.0-0' }} FCFA</div>
                    <div class="stat-label">Coût</div>
                  </div>
                </div>
        </div>
      </div>

            <!-- Résumé de l'Inventaire -->
            <div class="dashboard-card">
              <h3 class="card-title">Résumé de l'Inventaire</h3>
              <div class="stats-grid-vertical">
                <div class="stat-item-large">
                  <div class="stat-icon orange">
                    <i class="icon">📦</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.quantityOnHand }}</div>
                    <div class="stat-label">Quantité en Main</div>
                  </div>
                </div>
                <div class="stat-item-large">
                  <div class="stat-icon purple">
                    <i class="icon">👁️</i>
                </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.toReceive }}</div>
                    <div class="stat-label">À recevoir</div>
                </div>
              </div>
            </div>
          </div>
        </div>

          <!-- Row 2: Aperçu des Achats & Résumé des Produits -->
          <div class="dashboard-row">
            <!-- Aperçu des Achats -->
            <div class="dashboard-card">
              <h3 class="card-title">Aperçu des Achats</h3>
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-icon blue">
                    <i class="icon">🛍️</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.purchaseCount }}</div>
                    <div class="stat-label">Achat</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon green">
                    <i class="icon">🏠</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.purchaseCost | number:'1.0-0' }} FCFA</div>
                    <div class="stat-label">Coût</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon purple">
                    <i class="icon">❌</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.cancelled }}</div>
                    <div class="stat-label">Annuler</div>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-icon orange">
                    <i class="icon">📊</i>
                </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.returnValue | number:'1.0-0' }} FCFA</div>
                    <div class="stat-label">Retour</div>
                </div>
              </div>
            </div>
            </div>

            <!-- Résumé des Produits -->
            <div class="dashboard-card">
              <h3 class="card-title">Résumé des Produits</h3>
              <div class="stats-grid-vertical">
                <div class="stat-item-large">
                  <div class="stat-icon blue">
                    <i class="icon">👥</i>
                  </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.suppliersCount }}</div>
                    <div class="stat-label">Nombre de Fournisseurs</div>
          </div>
        </div>
                <div class="stat-item-large">
                  <div class="stat-icon purple">
                    <i class="icon">📋</i>
                </div>
                  <div class="stat-content">
                    <div class="stat-value">{{ dashboardStats.categoriesCount }}</div>
                    <div class="stat-label">Nombre de Catégories</div>
                </div>
              </div>
            </div>
          </div>
        </div>

          <!-- Row 3: Charts -->
          <div class="dashboard-row">
            <!-- Ventes & Achat Chart -->
            <div class="dashboard-card chart-card">
              <div class="chart-header">
                <h3 class="card-title">Ventes & Achat</h3>
                <div class="chart-controls">
                  <button class="btn btn-sm btn-outline">Hebdomadaire</button>
                </div>
              </div>
              <div class="chart-container">
                <div class="chart-legend">
                  <div class="legend-item">
                    <div class="legend-color blue"></div>
                    <span>Achat</span>
                  </div>
                  <div class="legend-item">
                    <div class="legend-color green"></div>
                    <span>Ventes</span>
                  </div>
                </div>
                <div class="chart-placeholder">
                  <div class="chart-bars">
                    <div class="bar-group" *ngFor="let month of chartData.months">
                      <div class="bar blue" [style.height]="month.purchase + '%'"></div>
                      <div class="bar green" [style.height]="month.sales + '%'"></div>
                    </div>
                </div>
                  <div class="chart-labels">
                    <span *ngFor="let month of chartData.months">{{ month.name }}</span>
                </div>
              </div>
            </div>
          </div>

            <!-- Résumé des Commandes Chart -->
            <div class="dashboard-card chart-card">
              <h3 class="card-title">Résumé des Commandes</h3>
              <div class="chart-container">
                <div class="chart-legend center">
                  <div class="legend-item">
                    <div class="legend-color orange"></div>
                    <span>Commandé</span>
        </div>
                  <div class="legend-item">
                    <div class="legend-color lightblue"></div>
                    <span>Livré</span>
            </div>
                </div>
                <div class="chart-placeholder line-chart">
                  <div class="line-chart-container">
                    <svg viewBox="0 0 400 200" class="line-svg">
                      <polyline 
                        fill="none" 
                        stroke="#ff9800" 
                        stroke-width="3"
                        points="0,150 100,120 200,90 300,60 400,40">
                      </polyline>
                      <polyline 
                        fill="none" 
                        stroke="#87ceeb" 
                        stroke-width="3"
                        points="0,180 100,160 200,140 300,120 400,100">
                      </polyline>
                    </svg>
                </div>
                  <div class="chart-labels">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                </div>
              </div>
            </div>
          </div>
        </div>

          <!-- Row 4: Tables -->
          <div class="dashboard-row">
            <!-- Stock le Plus Vendu -->
            <div class="dashboard-card">
              <div class="table-header">
                <h3 class="card-title">Stock le Plus Vendu</h3>
                <a href="#" class="see-all-link">Voir Tout</a>
              </div>
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Quantité Vendue</th>
                      <th>Quantité Restante</th>
                      <th>Prix</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let product of bestSellingProducts">
                      <td>{{ product.name }}</td>
                      <td>{{ product.quantity_sold }}</td>
                      <td>{{ product.remaining_quantity }}</td>
                      <td>{{ product.price | number:'1.0-0' }} FCFA</td>
                    </tr>
                    <tr *ngIf="bestSellingProducts.length === 0">
                      <td colspan="4" style="text-align: center; color: #666;">Aucun produit vendu</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Stock à Faible Quantité -->
            <div class="dashboard-card">
              <div class="table-header">
                <h3 class="card-title">Stock à Faible Quantité</h3>
                <a href="#" class="see-all-link">Voir Tout</a>
              </div>
              <div class="stock-list">
                <div class="stock-item" *ngFor="let product of lowStockProducts">
                  <div class="stock-image">
                    <div class="product-placeholder">{{ product.name.substring(0, 4) }}</div>
                  </div>
                  <div class="stock-details">
                    <div class="stock-name">{{ product.name }}</div>
                    <div class="stock-quantity">Quantité Restante: {{ product.remaining_quantity }} {{ product.unit }}</div>
                  </div>
                  <div class="stock-status">
                    <span class="low-badge">Faible</span>
                  </div>
                </div>
                <div class="stock-item" *ngIf="lowStockProducts.length === 0">
                  <div class="stock-details" style="flex: 1; text-align: center; color: #666;">
                    Aucun stock faible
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

    /* Dashboard Content */
    .dashboard-content {
      flex: 1;
      padding: 30px;
      overflow-y: auto;
      background-color: #f5f5f5;
    }

    .dashboard-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }

    .dashboard-card {
      background-color: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .card-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin-bottom: 15px;
    }

    /* Stats Grids */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 15px;
    }

    .stats-grid-vertical {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .stat-item-large {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .stat-icon.purple {
      background-color: #e1bee7;
      color: #7b1fa2;
    }

    .stat-icon.orange {
      background-color: #ffe0b2;
      color: #f57c00;
    }

    .stat-icon.green {
      background-color: #c8e6c9;
      color: #388e3c;
    }

    .stat-icon.blue {
      background-color: #bbdefb;
      color: #1976d2;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 20px;
      font-weight: bold;
      color: #333;
    }

    .stat-label {
      font-size: 12px;
      color: #666;
    }

    /* Charts */
    .chart-card {
      min-height: 300px;
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .chart-controls .btn {
      padding: 6px 12px;
      font-size: 12px;
      border: 1px solid #ddd;
      background-color: white;
      border-radius: 4px;
    }

    .chart-container {
      height: 200px;
      display: flex;
      flex-direction: column;
    }

    .chart-legend {
      display: flex;
      gap: 15px;
      margin-bottom: 10px;
      font-size: 12px;
    }

    .chart-legend.center {
      justify-content: center;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 2px;
    }

    .legend-color.blue {
      background-color: #1976d2;
    }

    .legend-color.green {
      background-color: #4caf50;
    }

    .legend-color.orange {
      background-color: #ff9800;
    }

    .legend-color.lightblue {
      background-color: #87ceeb;
    }

    .chart-placeholder {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .chart-bars {
      display: flex;
      align-items: end;
      gap: 8px;
      height: 120px;
      padding: 10px 0;
    }

    .bar-group {
      display: flex;
      align-items: end;
      gap: 2px;
      flex: 1;
    }

    .bar {
      width: 15px;
      border-radius: 2px;
      transition: height 0.3s ease;
    }

    .bar.blue {
      background-color: #1976d2;
    }

    .bar.green {
      background-color: #4caf50;
    }

    .chart-labels {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #666;
    }

    /* Line Chart */
    .line-chart {
      justify-content: center;
    }

    .line-chart-container {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .line-svg {
      width: 100%;
      height: 100%;
    }

    /* Tables */
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .see-all-link {
      color: #007bff;
      text-decoration: none;
      font-size: 14px;
    }

    .see-all-link:hover {
      text-decoration: underline;
    }

    .table-container {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      background-color: #f8f9fa;
      padding: 10px;
      text-align: left;
      font-weight: 600;
      color: #333;
      font-size: 14px;
      border-bottom: 1px solid #e9ecef;
    }

    .data-table td {
      padding: 10px;
      border-bottom: 1px solid #f1f3f4;
      font-size: 14px;
      color: #666;
    }

    .data-table tr:hover {
      background-color: #f8f9fa;
    }

    /* Stock List */
    .stock-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .stock-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 10px;
      border: 1px solid #f1f3f4;
      border-radius: 6px;
    }

    .stock-image {
      width: 40px;
      height: 40px;
    }

    .product-placeholder {
      width: 100%;
      height: 100%;
      background-color: #f8f9fa;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: bold;
      color: #666;
    }

    .product-placeholder.blue {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .product-placeholder.yellow {
      background-color: #fff8e1;
      color: #f57c00;
    }

    .stock-details {
      flex: 1;
    }

    .stock-name {
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }

    .stock-quantity {
      font-size: 12px;
      color: #666;
    }

    .low-badge {
      background-color: #dc3545;
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
  `]
})
export class DashboardComponent implements OnInit {
  dashboardStats = {
    sales: 0,
    revenue: 0,
    profit: 0,
    cost: 0,
    quantityOnHand: 0,
    toReceive: 0,
    purchaseCount: 0,
    purchaseCost: 0,
    cancelled: 0,
    returnValue: 0,
    suppliersCount: 0,
    categoriesCount: 0
  };

  bestSellingProducts: any[] = [];
  lowStockProducts: any[] = [];

  chartData = {
    months: [
      { name: 'Jan', purchase: 60, sales: 70 },
      { name: 'Feb', purchase: 80, sales: 90 },
      { name: 'Mar', purchase: 70, sales: 80 },
      { name: 'Apr', purchase: 90, sales: 100 },
      { name: 'May', purchase: 85, sales: 95 },
      { name: 'Jun', purchase: 75, sales: 85 },
      { name: 'Jul', purchase: 95, sales: 105 },
      { name: 'Aug', purchase: 80, sales: 90 }
    ]
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats() {
    this.apiService.getDashboardStats().subscribe({
      next: (response: any) => {
        if (response.sales_overview) {
          this.dashboardStats.sales = response.sales_overview.sales || 0;
          this.dashboardStats.revenue = response.sales_overview.revenue || 0;
          this.dashboardStats.profit = response.sales_overview.profit || 0;
          this.dashboardStats.cost = response.sales_overview.cost || 0;
        }

        if (response.inventory_summary) {
          this.dashboardStats.quantityOnHand = response.inventory_summary.quantity_on_hand || 0;
          this.dashboardStats.toReceive = response.inventory_summary.to_receive || 0;
        }

        if (response.purchases_overview) {
          this.dashboardStats.purchaseCount = response.purchases_overview.purchase_count || 0;
          this.dashboardStats.purchaseCost = response.purchases_overview.purchase_cost || 0;
          this.dashboardStats.cancelled = response.purchases_overview.cancelled || 0;
          this.dashboardStats.returnValue = response.purchases_overview.return_value || 0;
        }

        if (response.product_summary) {
          this.dashboardStats.suppliersCount = response.product_summary.suppliers_count || 0;
          this.dashboardStats.categoriesCount = response.product_summary.categories_count || 0;
        }

        this.bestSellingProducts = response.best_selling_products || [];
        this.lowStockProducts = response.low_stock_products || [];

        console.log('Dashboard stats chargées:', this.dashboardStats);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des statistiques du dashboard:', error);
      }
    });
  }

  logout() {
    // Implémentation de la déconnexion
    console.log('Déconnexion...');
    // Redirection vers la page de connexion
    window.location.href = '/login';
  }
}