import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Store } from '../../services/api.service';

@Component({
  selector: 'app-stores',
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
            <input type="text" placeholder="Rechercher magasin, branche, ville, adresse..." class="search-input" [(ngModel)]="searchTerm" (input)="onSearch()">
          </div>
          <div class="header-actions">
            <i class="notification-icon">🔔</i>
            <div class="user-avatar">
              <img src="assets/default-avatar.svg" alt="User" class="avatar-img">
            </div>
          </div>
        </header>

        <!-- Stores Content -->
        <div class="stores-content">
          <!-- Header Section -->
          <div class="content-header">
            <h1 class="page-title">Gérer Magasin</h1>
            <button class="btn btn-primary" (click)="openAddStoreModal()">Ajouter Magasin</button>
          </div>

          <!-- Stores List -->
          <div class="stores-list">
            <div class="store-card" *ngFor="let store of filteredStores; let i = index">
              <div class="store-branch">
                <span class="branch-name">{{ store.branch_name }}</span>
              </div>
              <div class="store-details">
                <div class="store-info">
                  <div class="store-name">{{ store.store_name }}</div>
                  <div class="store-address">{{ store.address }}</div>
                  <div class="store-location">{{ store.city }} - {{ store.pincode }}</div>
                  <div class="store-phone">{{ store.phone_number }}</div>
                </div>
                <button class="btn btn-edit" (click)="editStore(store)">Modifier</button>
              </div>
            </div>
            <div class="no-results" *ngIf="filteredStores.length === 0">
              <div class="no-results-content">
                <span class="no-results-icon">🔍</span>
                <span class="no-results-text">Aucun magasin trouvé</span>
                <span class="no-results-subtext" *ngIf="searchTerm.trim()">
                  Aucun résultat pour "{{ searchTerm }}"
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Store Modal -->
    <div class="modal-overlay" *ngIf="showAddStoreModal" (click)="closeAddStoreModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2 class="modal-title">Ajouter Magasin</h2>
        
        <form class="store-form" (ngSubmit)="addStore()">
          <div class="form-group">
            <label>Nom de la Branche</label>
            <input type="text" [(ngModel)]="newStore.branch_name" name="branch_name" placeholder="Entrer le nom de la branche" required>
          </div>

          <div class="form-group">
            <label>Nom du Magasin</label>
            <input type="text" [(ngModel)]="newStore.store_name" name="store_name" placeholder="Entrer le nom du magasin" required>
          </div>

          <div class="form-group">
            <label>Adresse</label>
            <input type="text" [(ngModel)]="newStore.address" name="address" placeholder="Entrer l'adresse" required>
          </div>

          <div class="form-group">
            <label>Ville</label>
            <input type="text" [(ngModel)]="newStore.city" name="city" placeholder="Entrer la ville" required>
          </div>

          <div class="form-group">
            <label>Code Postal</label>
            <input type="text" [(ngModel)]="newStore.pincode" name="pincode" placeholder="Entrer le code postal" required>
          </div>

          <div class="form-group">
            <label>Numéro de Téléphone</label>
            <input type="tel" [(ngModel)]="newStore.phone_number" name="phone_number" placeholder="Entrer le numéro de téléphone" required>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeAddStoreModal()">Annuler</button>
            <button type="submit" class="btn btn-primary">Ajouter Magasin</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Edit Store Modal -->
    <div class="modal-overlay" *ngIf="showEditStoreModal" (click)="closeEditStoreModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2 class="modal-title">Modifier Magasin</h2>
        
        <form class="store-form" (ngSubmit)="updateStore()" *ngIf="editingStore">
          <div class="form-group">
            <label>Branch Name</label>
            <input type="text" [(ngModel)]="editingStore.branch_name" name="branch_name" placeholder="Enter branch name" required>
          </div>

          <div class="form-group">
            <label>Store Name</label>
            <input type="text" [(ngModel)]="editingStore.store_name" name="store_name" placeholder="Enter store name" required>
          </div>

          <div class="form-group">
            <label>Address</label>
            <input type="text" [(ngModel)]="editingStore.address" name="address" placeholder="Enter address" required>
          </div>

          <div class="form-group">
            <label>City</label>
            <input type="text" [(ngModel)]="editingStore.city" name="city" placeholder="Enter city" required>
          </div>

          <div class="form-group">
            <label>Pincode</label>
            <input type="text" [(ngModel)]="editingStore.pincode" name="pincode" placeholder="Enter pincode" required>
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" [(ngModel)]="editingStore.phone_number" name="phone_number" placeholder="Enter phone number" required>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeEditStoreModal()">Annuler</button>
            <button type="submit" class="btn btn-primary">Mettre à Jour Magasin</button>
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
      border: 2px solid #007bff;
      border-radius: 6px;
      width: 300px;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: #0056b3;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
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

    /* Stores Content */
    .stores-content {
      flex: 1;
      padding: 30px;
      overflow-y: auto;
    }

    .content-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .page-title {
      font-size: 32px;
      font-weight: bold;
      color: #333;
      margin: 0;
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

    .btn-edit {
      background-color: #28a745;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-edit:hover {
      background-color: #218838;
    }

    /* Stores List */
    .stores-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .store-card {
      display: flex;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
      min-height: 120px;
    }

    .store-branch {
      background-color: #f8f9fa;
      padding: 20px;
      display: flex;
      align-items: center;
      min-width: 200px;
      border-right: 1px solid #e9ecef;
    }

    .branch-name {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .store-details {
      flex: 1;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .store-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .store-name {
      font-size: 18px;
      font-weight: bold;
      color: #333;
    }

    .store-address {
      font-size: 14px;
      color: #666;
      line-height: 1.4;
    }

    .store-location {
      font-size: 14px;
      color: #666;
    }

    .store-phone {
      font-size: 14px;
      color: #666;
    }

    .no-results {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 60px 20px;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .no-results-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .no-results-icon {
      font-size: 48px;
      opacity: 0.5;
    }

    .no-results-text {
      font-size: 18px;
      font-weight: 500;
      color: #333;
    }

    .no-results-subtext {
      font-size: 14px;
      color: #999;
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

    .store-form {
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

    .form-group input {
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
    }

    .form-group input:focus {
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
export class StoresComponent implements OnInit {
  stores: Store[] = [];
  filteredStores: Store[] = [];
  searchTerm = '';
  showAddStoreModal = false;
  showEditStoreModal = false;

  newStore = {
    branch_name: '',
    store_name: '',
    address: '',
    city: '',
    pincode: '',
    phone_number: ''
  };

  editingStore: Store | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadStores();
  }

  loadStores() {
    this.apiService.getStores().subscribe({
      next: (response: any) => {
        if (response.data) {
          this.stores = response.data;
        } else {
          this.stores = response;
        }
        // Initialiser filteredStores avec tous les magasins
        this.filteredStores = [...this.stores];
        // Appliquer le filtre de recherche si nécessaire
        if (this.searchTerm.trim()) {
          this.onSearch();
        }
        console.log('Magasins chargés:', this.stores);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des magasins:', error);
        // Fallback vers les données statiques en cas d'erreur
        this.stores = [
          {
            id: 1,
            store_name: 'Lisy Store',
            address: '1A/Krihnarajapuram, 3 rd street sulur',
            city: 'Coimbatore',
            pincode: '6313403',
            phone_number: '044- 653578',
            branch_name: 'Singanallur Branch'
          }
        ];
      }
    });
  }

  openAddStoreModal() {
    this.showAddStoreModal = true;
    this.resetNewStoreForm();
  }

  closeAddStoreModal() {
    this.showAddStoreModal = false;
    this.resetNewStoreForm();
  }

  resetNewStoreForm() {
    this.newStore = {
      branch_name: '',
      store_name: '',
      address: '',
      city: '',
      pincode: '',
      phone_number: ''
    };
  }

  addStore() {
    const storeData = {
      branch_name: this.newStore.branch_name,
      store_name: this.newStore.store_name,
      address: this.newStore.address,
      city: this.newStore.city,
      pincode: this.newStore.pincode,
      phone_number: this.newStore.phone_number
    };

    this.apiService.createStore(storeData).subscribe({
      next: (createdStore: Store) => {
        // Recharger les magasins depuis l'API pour avoir toutes les données complètes
        this.loadStores();
        this.closeAddStoreModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'ajout du magasin:', error);
        // En cas d'erreur, garder l'état actuel
        this.closeAddStoreModal();
      }
    });
  }

  editStore(store: Store) {
    this.editingStore = { ...store };
    this.showEditStoreModal = true;
  }

  closeEditStoreModal() {
    this.showEditStoreModal = false;
    this.editingStore = null;
  }

  updateStore() {
    if (this.editingStore) {
      const storeData = {
        branch_name: this.editingStore.branch_name,
        store_name: this.editingStore.store_name,
        address: this.editingStore.address,
        city: this.editingStore.city,
        pincode: this.editingStore.pincode,
        phone_number: this.editingStore.phone_number
      };

      this.apiService.updateStore(this.editingStore.id, storeData).subscribe({
        next: (updatedStore: Store) => {
          // Recharger les magasins depuis l'API
          this.loadStores();
          this.closeEditStoreModal();
        },
        error: (error: any) => {
          console.error('Erreur lors de la mise à jour du magasin:', error);
          // En cas d'erreur, fermer quand même la modale
          this.closeEditStoreModal();
        }
      });
    }
  }

  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredStores = [...this.stores];
      return;
    }
    
    const searchLower = this.searchTerm.toLowerCase().trim();
    this.filteredStores = this.stores.filter(store => {
      const branchMatch = store.branch_name?.toLowerCase().includes(searchLower);
      const storeNameMatch = store.store_name?.toLowerCase().includes(searchLower);
      const addressMatch = store.address?.toLowerCase().includes(searchLower);
      const cityMatch = store.city?.toLowerCase().includes(searchLower);
      const pincodeMatch = store.pincode?.toLowerCase().includes(searchLower);
      const phoneMatch = store.phone_number?.toLowerCase().includes(searchLower);
      
      return branchMatch || storeNameMatch || addressMatch || cityMatch || pincodeMatch || phoneMatch;
    });
    
    console.log(`Recherche magasin: "${this.searchTerm}" - ${this.filteredStores.length} résultat(s) trouvé(s)`);
  }

  logout() {
    // Implémentation de la déconnexion
    console.log('Déconnexion...');
    // Redirection vers la page de connexion
    window.location.href = '/login';
  }
}
