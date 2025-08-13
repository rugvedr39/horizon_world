import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../services/payment.service';
import { NotificationService } from '../services/notification.service';

interface CompanyPayment {
  id: number;
  user_id: number;
  payment_type: string;
  amount: number;
  upi_id: string;
  utr_number: string;
  status: string;
  payment_date: string;
  payer_name: string;
  payer_username: string;
}

interface CompanyPaymentResponse {
  success: boolean;
  message: string;
  payments?: CompanyPayment[];
}

@Component({
  selector: 'app-company-payment-approval',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="company-approval-container">
      <div class="approval-header">
        <h1>Default Payment Approval</h1>
        <p>Approve or reject default payments (company fees + upline payments with no upline)</p>
      </div>

      <div class="approval-content">
        <div class="loading-section" *ngIf="loading">
          <div class="spinner">
            <i class="bi bi-arrow-clockwise"></i>
          </div>
          <p>Loading company payments...</p>
        </div>

        <div class="no-payments" *ngIf="!loading && payments.length === 0">
          <div class="empty-state">
            <i class="bi bi-check-circle"></i>
            <h3>No Pending Payments</h3>
            <p>All default payments have been processed</p>
          </div>
        </div>

        <div class="payments-list" *ngIf="!loading && payments.length > 0">
          <div class="payment-card" *ngFor="let payment of payments">
            <div class="payment-header">
              <div class="payer-info">
                <h4>{{ payment.payer_name }}</h4>
                <span class="username">{{ payment.payer_username }}</span>
              </div>
              <div class="payment-status paid">
                <i class="bi bi-currency-rupee"></i>
                <span>Paid</span>
              </div>
            </div>

            <div class="payment-details">
              <div class="detail-row">
                <span class="label">Payment Type:</span>
                <span class="value payment-type" [class]="getPaymentTypeClass(payment.payment_type)">
                  {{ getPaymentTypeLabel(payment.payment_type) }}
                </span>
              </div>
              <div class="detail-row">
                <span class="label">Amount:</span>
                <span class="value">₹{{ payment.amount }}</span>
              </div>
              <div class="detail-row">
                <span class="label">UPI ID:</span>
                <span class="value upi-id">{{ payment.upi_id }}</span>
              </div>
              <div class="detail-row">
                <span class="label">UTR Number:</span>
                <span class="value utr-number">{{ payment.utr_number }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Payment Date:</span>
                <span class="value">{{ formatDate(payment.payment_date) }}</span>
              </div>
            </div>

            <div class="payment-actions">
              <button 
                class="btn-approve" 
                (click)="approvePayment(payment.id)"
                [disabled]="processing"
              >
                <i class="bi bi-check-circle"></i>
                Approve
              </button>
              <button 
                class="btn-reject" 
                (click)="rejectPayment(payment.id)"
                [disabled]="processing"
              >
                <i class="bi bi-x-circle"></i>
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .company-approval-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #6f42c1, #a855f7);
      padding: 2rem;
    }

    .approval-header {
      text-align: center;
      margin-bottom: 3rem;
      color: white;
    }

    .approval-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .approval-header p {
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .approval-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .loading-section {
      text-align: center;
      color: white;
      padding: 3rem;
    }

    .spinner {
      font-size: 3rem;
      margin-bottom: 1rem;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .no-payments {
      text-align: center;
      color: white;
      padding: 3rem;
    }

    .empty-state {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 3rem;
    }

    .empty-state i {
      font-size: 4rem;
      color: #4ade80;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .payments-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .payment-card {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .payment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(111, 66, 193, 0.1);
    }

    .payer-info h4 {
      margin: 0;
      color: #333;
      font-weight: 600;
      font-size: 1.2rem;
    }

    .username {
      color: #6f42c1;
      font-weight: 500;
      font-size: 0.9rem;
    }

    .payment-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .payment-status.paid {
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: white;
    }

    .payment-details {
      display: grid;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: rgba(111, 66, 193, 0.05);
      border-radius: 10px;
      border: 1px solid rgba(111, 66, 193, 0.1);
    }

    .label {
      font-weight: 600;
      color: #333;
    }

    .value {
      font-weight: 500;
      color: #6f42c1;
    }

    .upi-id, .utr-number {
      font-family: 'Courier New', monospace;
      background: rgba(111, 66, 193, 0.1);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .payment-type {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .payment-type.company-fee {
      background: linear-gradient(145deg, rgba(220, 53, 69, 0.2), rgba(220, 53, 69, 0.1));
      color: #dc3545;
      border: 1px solid rgba(220, 53, 69, 0.3);
    }

    .payment-type.upline-default {
      background: linear-gradient(145deg, rgba(255, 193, 7, 0.2), rgba(255, 193, 7, 0.1));
      color: #ffc107;
      border: 1px solid rgba(255, 193, 7, 0.3);
    }

    .payment-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    .btn-approve, .btn-reject {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-approve {
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: white;
    }

    .btn-approve:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(74, 222, 128, 0.4);
    }

    .btn-reject {
      background: linear-gradient(145deg, #ef4444, #dc2626);
      color: white;
    }

    .btn-reject:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(239, 68, 68, 0.4);
    }

    .btn-approve:disabled, .btn-reject:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .company-approval-container {
        padding: 1rem;
      }

      .approval-header h1 {
        font-size: 2rem;
      }

      .payment-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .payment-actions {
        flex-direction: column;
      }

      .btn-approve, .btn-reject {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class CompanyPaymentApprovalComponent implements OnInit {
  payments: CompanyPayment[] = [];
  loading = false;
  processing = false;

  constructor(
    private paymentService: PaymentService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCompanyPayments();
  }

  loadCompanyPayments(): void {
    this.loading = true;
    this.paymentService.getCompanyPaymentsForApproval().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.payments = response.payments || [];
        } else {
          this.notificationService.show({
            type: 'error',
            message: 'Failed to load company payments',
            duration: 3000
          });
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading company payments:', error);
        this.notificationService.show({
          type: 'error',
          message: 'Failed to load company payments',
          duration: 3000
        });
        this.loading = false;
      }
    });
  }

  approvePayment(paymentId: number): void {
    this.processing = true;
    this.paymentService.approveCompanyPayment(paymentId, true).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.show({
            type: 'success',
            message: 'Company payment approved successfully',
            duration: 3000
          });
          this.loadCompanyPayments();
        } else {
          this.notificationService.show({
            type: 'error',
            message: response.message,
            duration: 3000
          });
        }
        this.processing = false;
      },
      error: (error) => {
        console.error('Error approving payment:', error);
        this.notificationService.show({
          type: 'error',
          message: 'Failed to approve payment',
          duration: 3000
        });
        this.processing = false;
      }
    });
  }

  rejectPayment(paymentId: number): void {
    this.processing = true;
    this.paymentService.approveCompanyPayment(paymentId, false).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.show({
            type: 'success',
            message: 'Company payment rejected successfully',
            duration: 3000
          });
          this.loadCompanyPayments();
        } else {
          this.notificationService.show({
            type: 'error',
            message: response.message,
            duration: 3000
          });
        }
        this.processing = false;
      },
      error: (error) => {
        console.error('Error rejecting payment:', error);
        this.notificationService.show({
          type: 'error',
          message: 'Failed to reject payment',
          duration: 3000
        });
        this.processing = false;
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getPaymentTypeLabel(paymentType: string): string {
    switch (paymentType) {
      case 'company':
        return 'Company Fee';
      case 'upline':
        return 'Upline Payment (Default)';
      default:
        return paymentType.charAt(0).toUpperCase() + paymentType.slice(1);
    }
  }

  getPaymentTypeClass(paymentType: string): string {
    switch (paymentType) {
      case 'company':
        return 'company-fee';
      case 'upline':
        return 'upline-default';
      default:
        return 'other';
    }
  }
} 