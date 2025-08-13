import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface AdminSetting {
  setting_key: string;
  setting_value: string;
  description: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  pendingPayments: number;
  totalEarnings: number;
}

export interface RecentActivity {
  id: number;
  status: string;
  payment_type: string;
  amount: number;
  user_name: string;
  username: string;
  payment_date: string;
}

export interface AdminResponse {
  success: boolean;
  message: string;
  settings?: AdminSetting[];
  stats?: DashboardStats;
  recentActivities?: RecentActivity[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly API_URL = 'https://api.horizonworld.online/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getAuthToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getSettings(): Observable<AdminResponse> {
    return this.http.get<AdminResponse>(`${this.API_URL}/admin/settings`, {
      headers: this.getAuthHeaders()
    });
  }

  updateSettings(settings: { key: string; value: string }[]): Observable<AdminResponse> {
    return this.http.post<AdminResponse>(`${this.API_URL}/admin/settings`, {
      settings: settings
    }, {
      headers: this.getAuthHeaders()
    });
  }

  getCompanyUpiId(): Observable<{ success: boolean; company_upi_id: string }> {
    return this.http.get<{ success: boolean; company_upi_id: string }>(`${this.API_URL}/admin/company-upi`, {
      headers: this.getAuthHeaders()
    });
  }

  getPaymentAmounts(): Observable<AdminResponse> {
    return this.http.get<AdminResponse>(`${this.API_URL}/admin/payment-amounts`, {
      headers: this.getAuthHeaders()
    });
  }

  getDashboardStats(): Observable<AdminResponse> {
    return this.http.get<AdminResponse>(`${this.API_URL}/admin/dashboard-stats`, {
      headers: this.getAuthHeaders()
    });
  }
} 