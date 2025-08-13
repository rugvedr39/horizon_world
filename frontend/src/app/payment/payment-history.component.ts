import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService, HelpHistory, HelpHistoryResponse } from '../services/payment.service';
import { NotificationService } from '../services/notification.service';

interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
  has_next: boolean;
  has_prev: boolean;
}

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="payment-history-container">
      <div class="history-header">
        <h1>🤝 Helps History</h1>
        <p>Track all the helps you've given and received</p>
      </div>

      <!-- Help Summary Cards -->
      <div class="help-summary" *ngIf="summary">
        <div class="summary-card given">
          <div class="summary-icon">📤</div>
          <div class="summary-content">
            <h3>Given Helps</h3>
            <div class="summary-stats">
              <span class="count">{{ summary.given.count }} helps</span>
              <span class="amount">₹{{ summary.given.total_amount }}</span>
            </div>
          </div>
        </div>
        
        <div class="summary-card received">
          <div class="summary-icon">📥</div>
          <div class="summary-content">
            <h3>Received Helps</h3>
            <div class="summary-stats">
              <span class="count">{{ summary.received.count }} helps</span>
              <span class="amount">₹{{ summary.received.total_amount }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="history-content">
        <!-- Search and Filter Controls -->
        <div class="search-filters" *ngIf="!loading">
          <div class="search-box">
            <input 
              type="text" 
              [(ngModel)]="searchTerm" 
              (ngModelChange)="onSearchChange()"
              placeholder="Search by name, username, UTR..."
              class="search-input"
            >
            <i class="bi bi-search search-icon"></i>
          </div>
          
          <div class="filter-controls">
            <select [(ngModel)]="selectedStatus" (ngModelChange)="onFilterChange()" class="filter-select">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            
            <select [(ngModel)]="selectedType" (ngModelChange)="onFilterChange()" class="filter-select">
              <option value="">All Types</option>
              <option value="direct">Direct Help</option>
              <option value="upline">Upline help</option>
              <option value="company">Company fees</option>
              <!-- <option value="level_plan_upline">All Helps</option> -->
              <option value="level4_bonus">Level 4 help</option>
              <option value="level5_bonus">Level 5 help</option>
            </select>

            <select [(ngModel)]="selectedHelpType" (ngModelChange)="onFilterChange()" class="filter-select">
              <option value="all">All Helps</option>
              <option value="given">Given Helps</option>
              <option value="received">Received Helps</option>
            </select>
          </div>
        </div>

        <div class="loading-section" *ngIf="loading">
          <div class="spinner">
            <i class="bi bi-arrow-clockwise"></i>
          </div>
          <p>Loading helps history...</p>
        </div>

        <div class="no-payments" *ngIf="!loading && helps.length === 0">
          <div class="empty-state">
            <i class="bi bi-heart"></i>
            <h3>No Helps History</h3>
            <p>No help transactions found</p>
          </div>
        </div>

        <div class="payments-list" *ngIf="!loading && helps.length > 0">
          <div class="payment-card" *ngFor="let help of helps" [ngClass]="help.help_type">
            <div class="payment-header">
              <div class="payment-info">
                <h4>{{ help.help_description }}</h4>
                <span class="amount">₹{{ help.amount }}</span>
              </div>
              <div class="help-type-badge" [ngClass]="help.help_type">
                {{ help.help_type === 'given' ? '📤 Given' : '📥 Received' }}
              </div>
              <div class="payment-status" [ngClass]="help.status">
                <i [class]="getStatusIcon(help.status)"></i>
                <span>{{ getStatusLabel(help.status) }}</span>
              </div>
            </div>

            <div class="payment-details">
              <div class="detail-row">
                <span class="label">From:</span>
                <span class="value">{{ help.payer_name }} ({{ help.payer_username }})</span>
              </div>
              <div class="detail-row" *ngIf="help.recipient_name">
                <span class="label">To:</span>
                <span class="value">{{ help.recipient_name }} ({{ help.recipient_username }})</span>
              </div>
              <div class="detail-row" *ngIf="help.utr_number">
                <span class="label">UTR Number:</span>
                <span class="value utr-number">{{ help.utr_number }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Date:</span>
                <span class="value">{{ formatDate(help.payment_date) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination Controls -->
        <div class="pagination-container" *ngIf="!loading && pagination && pagination.total_pages > 1">
          <div class="pagination-info">
            <span>Showing {{ (pagination.current_page - 1) * pagination.per_page + 1 }} - {{ Math.min(pagination.current_page * pagination.per_page, pagination.total_count) }} of {{ pagination.total_count }} helps</span>
          </div>
          
          <div class="pagination-controls">
            <button 
              class="pagination-btn" 
              [disabled]="!pagination.has_prev"
              (click)="goToPage(pagination.current_page - 1)"
            >
              <i class="bi bi-chevron-left"></i>
              Previous
            </button>
            
            <div class="page-numbers">
              <button 
                *ngFor="let page of getPageNumbers()" 
                class="page-btn" 
                [class.active]="page === pagination.current_page"
                [class.disabled]="page === '...'"
                (click)="page !== '...' ? goToPage(Number(page)) : null"
              >
                {{ page }}
              </button>
            </div>
            
            <button 
              class="pagination-btn" 
              [disabled]="!pagination.has_next"
              (click)="goToPage(pagination.current_page + 1)"
            >
              Next
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-history-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #6f42c1, #a855f7);
      padding: 2rem;
    }

    .history-header {
      text-align: center;
      margin-bottom: 3rem;
      color: white;
    }

    .history-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    }

    .history-header p {
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .history-content {
      max-width: 1000px;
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
      backdrop-filter: blur(10px);
    }

    .empty-state i {
      font-size: 4rem;
      color: #6f42c1;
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
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      transition: all 0.3s ease;
    }

    .payment-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
    }

    .payment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(111, 66, 193, 0.1);
    }

    .payment-info h4 {
      margin: 0;
      color: #333;
      font-weight: 600;
      font-size: 1.2rem;
    }

    .amount {
      color: #6f42c1;
      font-weight: 700;
      font-size: 1.1rem;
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

    .payment-status.pending {
      background: linear-gradient(145deg, #fbbf24, #f59e0b);
      color: white;
    }

    .payment-status.paid {
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: white;
    }

    .payment-status.approved {
      background: linear-gradient(145deg, #10b981, #059669);
      color: white;
    }

    .payment-status.rejected {
      background: linear-gradient(145deg, #ef4444, #dc2626);
      color: white;
    }

    .payment-details {
      display: grid;
      gap: 1rem;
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

    .search-filters {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 15px;
      padding: 1.5rem;
      margin-bottom: 2rem;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .search-box {
      position: relative;
      margin-bottom: 1rem;
    }

    .search-input {
      width: 100%;
      padding: 1rem 1rem 1rem 3rem;
      border: none;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.9);
      font-size: 1rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .search-input:focus {
      outline: none;
      box-shadow: 0 4px 20px rgba(111, 66, 193, 0.3);
      background: white;
    }

    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #6f42c1;
      font-size: 1.2rem;
    }

    .filter-controls {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .filter-select {
      padding: 0.75rem 1rem;
      border: none;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.9);
      color: #333;
      font-size: 0.9rem;
      cursor: pointer;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .filter-select:focus {
      outline: none;
      box-shadow: 0 2px 15px rgba(111, 66, 193, 0.3);
    }

    .pagination-container {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 15px;
      padding: 1.5rem;
      margin-top: 2rem;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .pagination-info {
      text-align: center;
      color: white;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .pagination-controls {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .pagination-btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.9);
      color: #333;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .pagination-btn:hover:not(:disabled) {
      background: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    .pagination-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-numbers {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .page-btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.8);
      color: #333;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 40px;
    }

    .page-btn:hover:not(.disabled) {
      background: rgba(111, 66, 193, 0.1);
      color: #6f42c1;
    }

    .page-btn.active {
      background: #6f42c1;
      color: white;
    }

    .page-btn.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .help-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 15px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      border-radius: 15px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(5px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .summary-card.given {
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: white;
    }

    .summary-card.received {
      background: linear-gradient(145deg, #fbbf24, #f59e0b);
      color: white;
    }

    .summary-icon {
      font-size: 2.5rem;
      color: white;
    }

    .summary-content h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .summary-stats {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }

    .summary-stats .count {
      font-size: 1.8rem;
      font-weight: 700;
      color: white;
    }

    .summary-stats .amount {
      font-size: 1.2rem;
      font-weight: 600;
      color: white;
    }

    .help-type-badge {
      padding: 0.4rem 0.8rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
      color: white;
      display: inline-block;
      margin-left: 1rem;
    }

    .help-type-badge.given {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .help-type-badge.received {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .payment-card.given {
      border-left: 4px solid #22c55e;
    }

    .payment-card.received {
      border-left: 4px solid #f59e0b;
    }

    @media (max-width: 768px) {
      .payment-history-container {
        padding: 1rem;
      }

      .history-header h1 {
        font-size: 2rem;
      }

      .payment-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .detail-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .filter-controls {
        flex-direction: column;
      }

      .pagination-controls {
        flex-direction: column;
        gap: 1rem;
      }

      .page-numbers {
        justify-content: center;
      }
    }
  `]
})
export class PaymentHistoryComponent implements OnInit {
  helps: HelpHistory[] = [];
  loading = false;
  pagination?: PaginationInfo;
  summary: { given: { count: number; total_amount: number }, received: { count: number; total_amount: number } } | null = null;
  
  // Search and filter properties
  searchTerm = '';
  selectedStatus = '';
  selectedType = '';
  selectedHelpType: 'all' | 'given' | 'received' = 'all'; // 'all', 'given', 'received'
  
  // Debounce timer for search
  private searchTimeout: any;
  
  // Math object for template
  Math = Math;
  Number = Number;

  constructor(
    private paymentService: PaymentService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadHelpHistory();
  }

  loadHelpHistory(page: number = 1): void {
    this.loading = true;
    this.paymentService.getUserHelpHistory(page, 10, this.searchTerm, this.selectedStatus, this.selectedType, this.selectedHelpType).subscribe({
      next: (response: HelpHistoryResponse) => {
        if (response.success) {
          this.helps = response.helps || [];
          // Convert backend pagination format to frontend format
          if (response.pagination) {
            this.pagination = {
              current_page: response.pagination.page,
              total_pages: response.pagination.totalPages,
              total_count: response.pagination.total,
              per_page: response.pagination.limit,
              has_next: response.pagination.page < response.pagination.totalPages,
              has_prev: response.pagination.page > 1
            };
          }
          this.summary = response.summary || null;
        } else {
          this.notificationService.show({
            type: 'error',
            message: 'Failed to load help history',
            duration: 3000
          });
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading help history:', error);
        this.notificationService.show({
          type: 'error',
          message: 'Failed to load help history',
          duration: 3000
        });
        this.loading = false;
      }
    });
  }

  onSearchChange(): void {
    // Debounce search to avoid too many API calls
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.loadHelpHistory(1);
    }, 500);
  }

  onFilterChange(): void {
    this.loadHelpHistory(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && this.pagination && page <= this.pagination.total_pages) {
      this.loadHelpHistory(page);
    }
  }

  getPageNumbers(): (number | string)[] {
    if (!this.pagination) return [];
    
    const current = this.pagination.current_page;
    const total = this.pagination.total_pages;
    const pages: (number | string)[] = [];
    
    if (total <= 7) {
      // Show all pages if total is 7 or less
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      // Show first page, last page, current page, and pages around current
      pages.push(1);
      
      if (current > 3) {
        pages.push('...');
      }
      
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (current < total - 2) {
        pages.push('...');
      }
      
      if (total > 1) {
        pages.push(total);
      }
    }
    
    return pages;
  }

  getPaymentTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'direct': 'Direct Referral Help',
      'upline': 'Upline Help',
      'company': 'Company Help',
      'level_plan_upline': 'Level Plan Help',
      'level4_bonus': 'Level 4 Help',
      'level5_bonus': 'Level 5 Help'
    };
    return labels[type] || type;
  }

  getPaymentDescription(help: HelpHistory): string {
    return help.help_description;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'Pending',
      'paid': 'Paid',
      'approved': 'Approved',
      'rejected': 'Rejected'
    };
    return labels[status] || status;
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'pending': 'bi bi-clock',
      'paid': 'bi bi-currency-rupee',
      'approved': 'bi bi-check-circle',
      'rejected': 'bi bi-x-circle'
    };
    return icons[status] || 'bi bi-question-circle';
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
} 