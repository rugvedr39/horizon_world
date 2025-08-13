import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Payment {
  id: number;
  user_id: number;
  payment_type: 'direct' | 'upline' | 'company';
  recipient_user_id?: number;
  amount: number;
  upi_id: string;
  recipient_name: string;
  description: string;
  status: 'pending' | 'paid' | 'approved' | 'rejected';
  utr_number?: string;
  payment_date?: string;
  approved_by?: number;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  qrLoading?: boolean;
}

export interface PaymentForApproval extends Payment {
  payer_name: string;
  payer_username: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  payments?: Payment[];
}

export interface HelpHistory {
  id: number;
  payment_type: string;
  amount: number;
  status: string;
  payment_date: string;
  utr_number?: string;
  help_type: 'given' | 'received';
  payer_name: string;
  payer_username: string;
  recipient_name?: string;
  recipient_username?: string;
  help_description: string;
}

export interface HelpHistoryResponse {
  success: boolean;
  message?: string;
  helps?: HelpHistory[];
  summary?: {
    given: { count: number; total_amount: number };
    received: { count: number; total_amount: number };
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private readonly API_URL = 'https://api.horizonworld.online/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getPendingPayments(userId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.API_URL}/payments/pending`, 
      { user_id: userId }
    );
  }

  submitUtr(paymentId: number, utrNumber: string): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.API_URL}/payments/submit-utr`, 
      {
        payment_id: paymentId,
        utr_number: utrNumber
      }
    );
  }

  getPaymentsForApproval(userId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.API_URL}/payments/for-approval`, 
      { user_id: userId }
    );
  }

  approvePayment(paymentId: number, approved: boolean, approverId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.API_URL}/payments/approve`, 
      {
        payment_id: paymentId,
        approved: approved,
        approver_id: approverId
      }
    );
  }

  getCompanyPaymentsForApproval(): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(
      `${this.API_URL}/payments/company-for-approval`
    );
  }

  approveCompanyPayment(paymentId: number, approved: boolean): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.API_URL}/payments/approve-company`, 
      {
        payment_id: paymentId,
        approved: approved,
        admin_id: this.getCurrentUserId()
      }
    );
  }

  getPaymentHistory(page: number = 1, limit: number = 10, search: string = '', status: string = '', type: string = ''): Observable<PaymentResponse> {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('limit', limit.toString());
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    
    return this.http.get<PaymentResponse>(
      `${this.API_URL}/payments/history?${params.toString()}`
    );
  }

  getUserHelpHistory(
    page: number = 1, 
    limit: number = 10, 
    search: string = '', 
    status: string = '', 
    type: string = '', 
    helpType: 'all' | 'given' | 'received' = 'all'
  ): Observable<HelpHistoryResponse> {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('limit', limit.toString());
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    if (helpType !== 'all') params.set('helpType', helpType);
    
    return this.http.get<HelpHistoryResponse>(
      `${this.API_URL}/payments/help-history?${params.toString()}`
    );
  }

  private getCurrentUserId(): number {
    // Get user ID from auth service
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.id || 1; // Default to 1 if not found
  }
} 