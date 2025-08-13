import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PaymentService, PaymentForApproval } from '../services/payment.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-payment-approval',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="text-center mb-5">
            <h1 class="display-4 text-white mb-3">helps Approvals</h1>
            <p class="lead text-white-75">Review and approve incoming helps</p>
          </div>

          <div class="row g-4" *ngIf="payments.length > 0">
            <div class="col-lg-6" *ngFor="let payment of payments">
              <div class="card approval-card h-100">
                <div class="card-body">
                  <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 class="card-title mb-1">{{ payment.payer_name }}</h5>
                      <small class="text-muted">{{ payment.payer_username }}</small>
                    </div>
                    <div class="amount-badge">₹{{ payment.amount }}</div>
                  </div>

                  <div class="payment-info mb-3">
                    <div class="row">
                      <div class="col-6">
                        <strong>Payment Type:</strong><br>
                        <span class="badge" [class]="getPaymentTypeClass(payment.payment_type)">
                          {{ getPaymentTypeLabel(payment.payment_type) }}
                        </span>
                      </div>
                      <div class="col-6">
                        <strong>Date:</strong><br>
                        <small>{{ formatDate(payment.payment_date) }}</small>
                      </div>
                    </div>
                    <div class="mt-2">
                      <strong>UTR Number:</strong><br>
                      <code class="bg-light px-2 py-1 rounded">{{ payment.utr_number || 'N/A' }}</code>
                    </div>
                    <div class="mt-2">
                      <strong>Description:</strong><br>
                      <small>{{ payment.description }}</small>
                    </div>
                  </div>

                  <div class="d-flex gap-2">
                    <button 
                      class="btn btn-success flex-fill"
                      (click)="approvePayment(payment, true)"
                      [disabled]="processing"
                    >
                      Approve
                    </button>
                    <button 
                      class="btn btn-danger flex-fill"
                      (click)="approvePayment(payment, false)"
                      [disabled]="processing"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="text-center" *ngIf="payments.length === 0">
            <div class="card">
              <div class="card-body">
                <h4 class="mt-3">No helps Pending Approval</h4>
                <p class="text-muted">You don't have any helps waiting for your approval.</p>
              </div>
            </div>
          </div>

          <div class="row mt-5" *ngIf="payments.length > 0">
            <div class="col-md-4">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-primary">{{ totalAmount }}</h3>
                  <p class="mb-0">Total Amount</p>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-success">{{ payments.length }}</h3>
                  <p class="mb-0">Pending Approvals</p>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-info">{{ averageAmount }}</h3>
                  <p class="mb-0">Average Payment</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .approval-card {
      border: none;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(15px);
    }

    .approval-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
    }

    .amount-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .payment-info {
      font-size: 0.9rem;
    }

    .badge {
      font-size: 0.8rem;
      padding: 0.5rem 0.75rem;
    }

    .badge.direct {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .badge.upline {
      background-color: #f3e5f5;
      color: #7b1fa2;
    }

    .badge.company {
      background-color: #e8f5e8;
      color: #388e3c;
    }

    .card {
      border-radius: 15px;
      border: none;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }

    .btn {
      border-radius: 10px;
      font-weight: 600;
    }

    .btn:disabled {
      opacity: 0.6;
    }
  `]
})
export class PaymentApprovalComponent implements OnInit {
  payments: PaymentForApproval[] = [];
  processing = false;
  totalAmount = 0;
  averageAmount = 0;

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPaymentsForApproval();
  }

  loadPaymentsForApproval(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.paymentService.getPaymentsForApproval(currentUser.id).subscribe({
      next: (response) => {
        if (response.success && response.payments) {
          this.payments = response.payments as PaymentForApproval[];
          this.calculateStatistics();
        }
      },
      error: (error) => {
        console.error('Error loading payments for approval:', error);
      }
    });
  }

  calculateStatistics(): void {
    this.totalAmount = this.payments.reduce((sum, payment) => sum + payment.amount, 0);
    this.averageAmount = this.payments.length > 0 ? Math.round(this.totalAmount / this.payments.length) : 0;
  }

  getPaymentTypeLabel(type: string): string {
    switch (type) {
      case 'direct': return 'Direct Referrer';
      case 'upline': return 'Upline Payment';
      case 'company': return 'Company Fee';
      default: return type;
    }
  }

  getPaymentTypeClass(type: string): string {
    return `badge ${type}`;
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  approvePayment(payment: PaymentForApproval, approved: boolean): void {
    if (this.processing) return;

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.processing = true;

    this.paymentService.approvePayment(payment.id, approved, currentUser.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.payments = this.payments.filter(p => p.id !== payment.id);
          this.calculateStatistics();
          
          const action = approved ? 'approved' : 'rejected';
          alert(`Payment ${action} successfully!`);
        } else {
          alert('Failed to process payment: ' + response.message);
        }
        this.processing = false;
      },
      error: (error) => {
        console.error('Error processing payment:', error);
        alert('Failed to process payment');
        this.processing = false;
      }
    });
  }
} 