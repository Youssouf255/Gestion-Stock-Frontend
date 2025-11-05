import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

export interface AdminDashboardStats {
  overview: {
    total_products: number;
    total_categories: number;
    total_suppliers: number;
    total_orders: number;
    total_admins: number;
  };
  products: {
    total: number;
    low_stock: number;
    out_of_stock: number;
    total_value: number;
  };
  orders: {
    total: number;
    pending: number;
    delivered: number;
    total_value: number;
  };
  recent: {
    products: any[];
    orders: any[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminApiService {
  private apiUrl = 'http://localhost:8000/api/admin';

  constructor(
    private http: HttpClient,
    private authService: AdminAuthService
  ) { }

  // Dashboard
  getDashboardStats(): Observable<AdminDashboardStats> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<AdminDashboardStats>(`${this.apiUrl}/dashboard/stats`, { headers });
  }

  // Products
  getProducts(params?: any): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/products`, { headers, params });
  }

  createProduct(product: FormData): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post<any>(`${this.apiUrl}/products`, product, { headers });
  }

  updateProduct(id: number, product: FormData): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.put<any>(`${this.apiUrl}/products/${id}`, product, { headers });
  }

  deleteProduct(id: number): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.delete<any>(`${this.apiUrl}/products/${id}`, { headers });
  }

  bulkUpdateStock(products: { id: number, remaining_stock: number }[]): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post<any>(`${this.apiUrl}/products/bulk-update-stock`, { products }, { headers });
  }

  getLowStockProducts(): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/products/low-stock`, { headers });
  }

  getOutOfStockProducts(): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/products/out-of-stock`, { headers });
  }

  getExpiringSoonProducts(): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/products/expiring-soon`, { headers });
  }

  exportProducts(): Observable<Blob> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get(`${this.apiUrl}/products/export`, { 
      headers, 
      responseType: 'blob' 
    });
  }

  // Admins (Super Admin only)
  getAdmins(params?: any): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/admins`, { headers, params });
  }

  createAdmin(admin: any): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post<any>(`${this.apiUrl}/admins`, admin, { headers });
  }

  updateAdmin(id: number, admin: any): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.put<any>(`${this.apiUrl}/admins/${id}`, admin, { headers });
  }

  deleteAdmin(id: number): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.delete<any>(`${this.apiUrl}/admins/${id}`, { headers });
  }

  toggleAdminStatus(id: number): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post<any>(`${this.apiUrl}/admins/${id}/toggle-status`, {}, { headers });
  }
}











