import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Admin {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
}

export interface LoginResponse {
  message: string;
  admin: Admin;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminAuthService {
  private apiUrl = 'http://localhost:8000/api/admin';
  private currentAdminSubject = new BehaviorSubject<Admin | null>(null);
  public currentAdmin$ = this.currentAdminSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadAdminFromStorage();
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          localStorage.setItem('admin_token', response.token);
          localStorage.setItem('admin_user', JSON.stringify(response.admin));
          this.currentAdminSubject.next(response.admin);
        })
      );
  }

  logout(): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.post(`${this.apiUrl}/logout`, {}, { headers })
      .pipe(
        tap(() => {
          this.clearSession();
        })
      );
  }

  clearSession(): void {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    this.currentAdminSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('admin_token');
  }

  getCurrentAdmin(): Admin | null {
    return this.currentAdminSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isSuperAdmin(): boolean {
    const admin = this.getCurrentAdmin();
    return admin?.role === 'super_admin';
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  private loadAdminFromStorage(): void {
    const adminStr = localStorage.getItem('admin_user');
    if (adminStr) {
      try {
        const admin = JSON.parse(adminStr);
        this.currentAdminSubject.next(admin);
      } catch (e) {
        this.clearSession();
      }
    }
  }

  changePassword(currentPassword: string, newPassword: string, newPasswordConfirmation: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post(`${this.apiUrl}/change-password`, {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: newPasswordConfirmation
    }, { headers });
  }
}











