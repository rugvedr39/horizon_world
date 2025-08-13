import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface EpinValidationResponse {
  success: boolean;
  message: string;
  data?: {
    epin_code: string;
    status: string;
    expires_at: string | null;
    created_at: string;
  };
}

export interface UserEpin {
  id: number;
  epin_code: string;
  status: 'unused' | 'used' | 'expired' | 'blocked';
  used_by: number | null;
  used_by_name: string | null;
  used_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface UserEpinsResponse {
  success: boolean;
  data: {
    total_epins: number;
    unused_epins: number;
    used_epins: number;
    epins: UserEpin[];
  };
}

export interface EpinGenerationRequest {
  quantity: number;
  allocated_to?: number;
  expires_days?: number;
  notes?: string;
}

export interface EpinTransferRequest {
  epin_codes: string[];
  to_user_id: number;
  notes?: string;
}

export interface EpinTransferResponse {
  success: boolean;
  message: string;
  data: {
    transferred_count: number;
    failed_count: number;
    target_user: string;
    transferred_epins: any[];
    failed_epins: any[];
  };
}

export interface EpinStats {
  total_epins: number;
  unused_epins: number;
  used_epins: number;
  expired_epins: number;
  blocked_epins: number;
}

export interface EpinStatsResponse {
  success: boolean;
  data: {
    overall_stats: EpinStats;
    today_generated: number;
    today_used: number;
    top_allocators: any[];
  };
}

export interface EpinUsageReport {
  epin_code: string;
  status: string;
  created_at: string;
  used_at: string | null;
  expires_at: string | null;
  generated_by_name: string;
  allocated_to_name: string | null;
  used_by_name: string | null;
  allocated_to_username: string | null;
  used_by_username: string | null;
}

export interface EpinUsageReportResponse {
  success: boolean;
  data: {
    total_records: number;
    filters_applied: {
      start_date: string | null;
      end_date: string | null;
      status: string | null;
    };
    report: EpinUsageReport[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class EpinService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Public methods
  validateEpin(epinCode: string): Observable<EpinValidationResponse> {
    return this.http.post<EpinValidationResponse>(`${this.apiUrl}/epins/validate`, {
      epin_code: epinCode
    });
  }

  // User methods (require authentication)
  getUserEpins(userId?: number): Observable<UserEpinsResponse> {
    const url = userId 
      ? `${this.apiUrl}/epins/my-epins/${userId}`
      : `${this.apiUrl}/epins/my-epins`;
    return this.http.get<UserEpinsResponse>(url);
  }

  transferEpins(transferData: EpinTransferRequest): Observable<EpinTransferResponse> {
    return this.http.post<EpinTransferResponse>(`${this.apiUrl}/epins/transfer`, transferData);
  }

  // Resolve username to user ID for transfers (no referral limits)
  resolveUsername(username: string): Observable<{success: boolean, data?: {id: number, name: string}, message?: string}> {
    return this.http.get<{success: boolean, data?: {id: number, name: string}, message?: string}>(`${this.apiUrl}/users/username/${username}`);
  }

  // Admin methods (require admin authentication)
  generateEpins(generationData: EpinGenerationRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/epins/generate`, generationData);
  }

  getAllEpins(page: number = 1, limit: number = 50, status?: string): Observable<any> {
    let params = `page=${page}&limit=${limit}`;
    if (status) {
      params += `&status=${status}`;
    }
    return this.http.get(`${this.apiUrl}/epins/all?${params}`);
  }

  getEpinHistory(epinCode: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/epins/history/${epinCode}`);
  }

  getEpinStats(): Observable<EpinStatsResponse> {
    return this.http.get<EpinStatsResponse>(`${this.apiUrl}/admin/epins/stats`);
  }

  toggleEpinStatus(epinCode: string, action: 'block' | 'unblock'): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/epins/toggle-status`, {
      epin_code: epinCode,
      action: action
    });
  }

  getEpinUsageReport(filters?: {
    start_date?: string;
    end_date?: string;
    status?: string;
  }): Observable<EpinUsageReportResponse> {
    let params = '';
    if (filters) {
      const queryParams = [];
      if (filters.start_date) queryParams.push(`start_date=${filters.start_date}`);
      if (filters.end_date) queryParams.push(`end_date=${filters.end_date}`);
      if (filters.status) queryParams.push(`status=${filters.status}`);
      params = queryParams.length > 0 ? '?' + queryParams.join('&') : '';
    }
    return this.http.get<EpinUsageReportResponse>(`${this.apiUrl}/admin/epins/usage-report${params}`);
  }

  // Utility methods
  isEpinExpired(expiresAt: string | null): boolean {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  }

  getEpinStatusColor(status: string): string {
    switch (status) {
      case 'unused': return 'success';
      case 'used': return 'secondary';
      case 'expired': return 'warning';
      case 'blocked': return 'danger';
      default: return 'primary';
    }
  }

  getEpinStatusIcon(status: string): string {
    switch (status) {
      case 'unused': return 'bi-check-circle';
      case 'used': return 'bi-check-circle-fill';
      case 'expired': return 'bi-clock';
      case 'blocked': return 'bi-x-circle';
      default: return 'bi-circle';
    }
  }
}
