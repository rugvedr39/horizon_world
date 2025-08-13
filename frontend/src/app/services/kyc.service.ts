import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface KYCData {
  aadhaar_number: string;
  pan_number: string;
  full_name: string;
  date_of_birth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  city: string;
  state: string;
  pincode: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  nominee_name?: string;
  nominee_relationship?: string;
  nominee_phone?: string;
}

export interface KYCStatus {
  kyc_status: 'pending' | 'submitted' | 'approved' | 'rejected';
  kyc_submitted_at?: string;
  kyc_approved_at?: string;
  kyc_rejected_at?: string;
  kyc_rejection_reason?: string;
  registration_time: string;
  hours_left: number;
  grace_period_active: boolean;
  kyc_details?: any;
}

export interface KYCSubmission {
  id: number;
  name: string;
  email: string;
  username: string;
  kyc_status: string;
  kyc_submitted_at?: string;
  kyc_approved_at?: string;
  kyc_rejected_at?: string;
  kyc_rejection_reason?: string;
  created_at: string;
  aadhaar_number?: string;
  pan_number?: string;
  full_name?: string;
  city?: string;
  state?: string;
}

export interface KYCSubmissionsResponse {
  success: boolean;
  data: KYCSubmission[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class KYCService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Submit KYC form
  submitKYC(kycData: KYCData): Observable<any> {
    return this.http.post(`${this.API_URL}/kyc/submit`, kycData);
  }

  // Get KYC status
  getKYCStatus(): Observable<any> {
    return this.http.get(`${this.API_URL}/kyc/status`);
  }

  // Admin: Get all KYC submissions
  getAllKYCSubmissions(page: number = 1, limit: number = 20, status: string = '', search: string = ''): Observable<KYCSubmissionsResponse> {
    const params: { [key: string]: string } = { 
      page: page.toString(), 
      limit: limit.toString() 
    };
    if (status) params['status'] = status;
    if (search) params['search'] = search;
    
    return this.http.get<KYCSubmissionsResponse>(`${this.API_URL}/kyc/admin/submissions`, { params });
  }

  // Admin: Update KYC status
  updateKYCStatus(userId: number, status: 'approved' | 'rejected', rejection_reason?: string): Observable<any> {
    return this.http.put(`${this.API_URL}/kyc/admin/status`, {
      userId,
      status,
      rejection_reason
    });
  }

  // Check if user has access to restricted features
  hasAccess(): Observable<boolean> {
    return new Observable(observer => {
      this.getKYCStatus().subscribe({
        next: (response) => {
          if (response.success) {
            const data = response.data;
            const hasAccess = data.kyc_status === 'approved' || data.grace_period_active;
            observer.next(hasAccess);
          } else {
            observer.next(false);
          }
          observer.complete();
        },
        error: () => {
          observer.next(false);
          observer.complete();
        }
      });
    });
  }

  // Format remaining time for display
  formatRemainingTime(hoursLeft: number): string {
    if (hoursLeft <= 0) {
      return 'Expired';
    }
    
    const hours = Math.floor(hoursLeft);
    const minutes = Math.floor((hoursLeft - hours) * 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  }
}
