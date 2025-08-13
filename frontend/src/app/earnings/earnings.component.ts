import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EarningsService, EarningsOverview, LevelProgress, Transaction, LevelTransaction, LevelTransactionsResponse, LevelTransactionsPaginatedResponse } from '../services/earnings.service';

@Component({
  selector: 'app-earnings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mt-5">
      <div class="row">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 class="display-4 text-white mb-2">💰 My Helps</h1>
              <p class="lead text-white-75">Track your help history.</p>
            </div>
            <button class="btn btn-primary" routerLink="/dashboard">
              <i class="bi bi-arrow-left me-2"></i>Back to Dashboard
            </button>
          </div>

          <!-- Earnings Overview -->
          <div class="row g-4 mb-5">
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-success">₹{{ earningsOverview?.totalEarnings || 0 }}</h3>
                  <p class="mb-0">Total Helps</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-primary">₹{{ earningsOverview?.thisMonth || 0 }}</h3>
                  <p class="mb-0">This Month</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-info">₹{{ earningsOverview?.pending || 0 }}</h3>
                  <p class="mb-0">Pending</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-warning">₹{{ earningsOverview?.withdrawn || 0 }}</h3>
                  <p class="mb-0">Withdrawn</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Level Progress -->
          <div class="row mb-5">
            <div class="col-12">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Level Progress</h5>
                  <small class="text-muted">Click on any level to see detailed transactions</small>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-6 mb-3" *ngFor="let level of levels; let i = index">
                      <div class="level-card" 
                           [class.clickable]="level.earnings > 0 || level.achieved > 0"
                           (click)="showLevelTransactions(level)"
                           [title]="level.earnings > 0 || level.achieved > 0 ? 'Click to view transactions' : 'No transactions yet'">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                          <h6 class="mb-0">Level {{ level.level }}</h6>
                          <span class="badge" [class]="getLevelBadgeClass(level)">
                            {{ level.status }}
                          </span>
                        </div>
                        <div class="progress mb-2">
                          <div 
                            class="progress-bar" 
                            [class]="getProgressBarClass(level)"
                            [style.width.%]="level.progress"
                          ></div>
                        </div>
                        <small class="text-muted">
                          {{ level.achieved }}/{{ level.required }} people • ₹{{ level.earnings }}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Transaction History -->
          <div class="row">
            <div class="col-12">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Transaction History</h5>
                </div>
                <div class="card-body">
                  <div *ngIf="loading" class="text-center py-5">
                    <div class="spinner-border text-primary" role="status">
                      <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="mt-3">Loading transactions...</p>
                  </div>
                  
                  <div *ngIf="!loading && transactions.length === 0" class="text-center py-5">
                    <i class="bi bi-receipt display-1 text-muted"></i>
                    <h4 class="mt-3">No Transactions Yet</h4>
                    <p class="text-muted">Your transaction history will appear here once you start earning.</p>
                  </div>
                  
                  <div *ngIf="!loading && transactions.length > 0">
                    <div class="table-responsive">
                      <table class="table table-hover">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr *ngFor="let transaction of transactions">
                            <td>
                              <span class="badge" [class]="getTransactionTypeClass(transaction.type)">
                                {{ transaction.type }}
                              </span>
                            </td>
                            <td class="fw-bold">₹{{ transaction.amount }}</td>
                            <td>{{ formatDate(transaction.date) }}</td>
                            <td>
                              <span class="badge" [class]="getTransactionStatusClass(transaction.status)">
                                {{ transaction.status }}
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Level Transactions Modal -->
    <div class="modal fade" id="levelTransactionsModal" tabindex="-1" aria-labelledby="levelTransactionsModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="levelTransactionsModalLabel">
              {{ selectedLevelData?.levelDescription || 'Level Transactions' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div *ngIf="levelTransactionsLoading" class="text-center py-3">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-2">Loading transactions...</p>
            </div>
            
            <div *ngIf="!levelTransactionsLoading && selectedLevelTransactions.length === 0" class="text-center py-3">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <h5 class="mt-3">No Transactions</h5>
              <p class="text-muted">No transactions found for this level yet.</p>
            </div>
            
            <div *ngIf="!levelTransactionsLoading && selectedLevelTransactions.length > 0">
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Amount</th>
                      <th>From User</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let tx of selectedLevelTransactions">
                      <td class="fw-bold">{{ formatAmount(tx.amount) }}</td>
                      <td>
                        <div>
                          <strong>{{ tx.from_user_name || 'System' }}</strong>
                          <br>
                          <small class="text-muted">
                            <span *ngIf="tx.from_username">{{ tx.from_username }}</span>
                            <span *ngIf="tx.from_phone"> • {{ tx.from_phone }}</span>
                            <span *ngIf="!tx.from_username && !tx.from_phone">No contact info</span>
                          </small>
                        </div>
                      </td>
                      <td>
                        <span class="badge" [class]="getTransactionStatusClass(tx.status)">
                          {{ tx.status }}
                        </span>
                      </td>
                      <td>{{ formatDate(tx.date) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div class="mt-3 p-3 bg-light rounded">
                <h6>Level Summary:</h6>
                <ul class="list-unstyled mb-0">
                  <li><strong>Total Transactions:</strong> {{ selectedLevelTransactions.length }}</li>
                  <li><strong>Total Amount:</strong> {{ formatAmount(getLevelTotalAmount()) }}</li>
                  <li><strong>Status Breakdown:</strong> 
                    <span *ngFor="let status of getLevelStatusBreakdown(); let last = last">
                      {{ status.count }} {{ status.status }}{{ !last ? ', ' : '' }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Level Transactions Advanced Modal -->
    <div class="modal fade" id="levelTransactionsAdvancedModal" tabindex="-1" aria-labelledby="levelTransactionsAdvancedModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="levelTransactionsAdvancedModalLabel">
              {{ selectedLevelData?.levelDescription || 'Level Transactions' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div *ngIf="levelTransactionsLoading" class="text-center py-3">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-2">Loading transactions...</p>
            </div>
            
            <div *ngIf="!levelTransactionsLoading && selectedLevelTransactions.length === 0" class="text-center py-3">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <h5 class="mt-3">No Transactions</h5>
              <p class="text-muted">No transactions found for this level yet.</p>
            </div>
            
            <div *ngIf="!levelTransactionsLoading && selectedLevelTransactions.length > 0">
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Amount</th>
                      <th>From User</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let tx of selectedLevelTransactions">
                      <td class="fw-bold">{{ formatAmount(tx.amount) }}</td>
                      <td>
                        <div>
                          <strong>{{ tx.from_user_name || 'System' }}</strong>
                          <br>
                          <small class="text-muted">
                            <span *ngIf="tx.from_username">{{ tx.from_username }}</span>
                            <span *ngIf="tx.from_phone"> • {{ tx.from_phone }}</span>
                            <span *ngIf="!tx.from_username && !tx.from_phone">No contact info</span>
                          </small>
                        </div>
                      </td>
                      <td>
                        <span class="badge" [class]="getTransactionStatusClass(tx.status)">
                          {{ tx.status }}
                        </span>
                      </td>
                      <td>{{ formatDate(tx.date) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div class="mt-3 p-3 bg-light rounded">
                <h6>Level Summary:</h6>
                <ul class="list-unstyled mb-0">
                  <li><strong>Total Transactions:</strong> {{ selectedLevelTransactions.length }}</li>
                  <li><strong>Total Amount:</strong> ₹{{ getLevelTotalAmount() }}</li>
                  <li><strong>Status Breakdown:</strong> 
                    <span *ngFor="let status of getLevelStatusBreakdown(); let last = last">
                      {{ status.count }} {{ status.status }}{{ !last ? ', ' : '' }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      border-radius: 15px;
      border: none;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(15px);
    }
    
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
    }

    .btn {
      border-radius: 10px;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }

    .level-card {
      padding: 1rem;
      border: 1px solid #dee2e6;
      border-radius: 10px;
      background: #f8f9fa;
      transition: all 0.3s ease;
    }

    .level-card.clickable {
      cursor: pointer;
      border-color: #007bff;
    }

    .level-card.clickable:hover {
      background: #e3f2fd;
      border-color: #0056b3;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 123, 255, 0.15);
    }

    .progress {
      height: 8px;
      border-radius: 4px;
    }

    .progress-bar {
      border-radius: 4px;
    }

    .badge {
      font-size: 0.75rem;
      padding: 0.5rem 0.75rem;
    }

    .badge.completed {
      background-color: #d4edda;
      color: #155724;
    }

    .badge.in-progress {
      background-color: #fff3cd;
      color: #856404;
    }

    .badge.pending {
      background-color: #f8d7da;
      color: #721c24;
    }

    .progress-bar.bg-success {
      background-color: #28a745 !important;
    }

    .progress-bar.bg-warning {
      background-color: #ffc107 !important;
    }

    .progress-bar.bg-secondary {
      background-color: #6c757d !important;
    }
  `]
})
export class EarningsComponent implements OnInit {
  
  earningsOverview: EarningsOverview | null = null;
  levels: LevelProgress[] = [];
  transactions: Transaction[] = [];
  loading = false;
  
  // Level transactions modal data
  selectedLevelData: any = null;
  selectedLevelTransactions: LevelTransaction[] = [];
  levelTransactionsLoading = false;

  constructor(private earningsService: EarningsService) {}

  ngOnInit(): void {
    this.loadEarningsData();
  }

  loadEarningsData(): void {
    this.loading = true;
    
    // Load earnings overview
    this.earningsService.getEarningsOverview().subscribe({
      next: (overview) => {
        this.earningsOverview = overview;
      },
      error: (error) => {
        console.error('Failed to load earnings overview:', error);
      }
    });

    // Load level progress
    this.earningsService.getLevelProgress().subscribe({
      next: (levels) => {
        this.levels = levels;
      },
      error: (error) => {
        console.error('Failed to load level progress:', error);
      }
    });

    // Load transactions
    this.earningsService.getTransactionHistory().subscribe({
      next: (result) => {
        this.transactions = result.transactions;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load transactions:', error);
        this.loading = false;
      }
    });
  }

  showLevelTransactions(level: LevelProgress): void {
    if (level.earnings === 0 && level.achieved === 0) {
      return; // Don't show modal for levels with no activity
    }

    // For levels 4 and 5, use paginated endpoint for better performance
    if (level.level >= 4) {
      this.showLevelTransactionsPaginated(level);
    } else {
      this.showLevelTransactionsSimple(level);
    }
  }

  showLevelTransactionsSimple(level: LevelProgress): void {
    this.selectedLevelData = level;
    this.levelTransactionsLoading = true;
    this.selectedLevelTransactions = [];

    // Load transactions for this specific level
    this.earningsService.getLevelTransactions(level.level).subscribe({
      next: (response: LevelTransactionsResponse) => {
        this.selectedLevelTransactions = response.data.transactions;
        this.levelTransactionsLoading = false;
        
        // Show the modal
        const modal = new (window as any).bootstrap.Modal(document.getElementById('levelTransactionsModal'));
        modal.show();
      },
      error: (error) => {
        console.error(`Failed to load level ${level.level} transactions:`, error);
        this.levelTransactionsLoading = false;
        alert(`Failed to load level ${level.level} transactions. Please try again.`);
      }
    });
  }

  showLevelTransactionsPaginated(level: LevelProgress): void {
    this.selectedLevelData = level;
    this.levelTransactionsLoading = true;
    this.selectedLevelTransactions = [];

    // Load paginated transactions for big data levels
    this.earningsService.getLevelTransactionsPaginated(level.level, 1, 20).subscribe({
      next: (response: LevelTransactionsPaginatedResponse) => {
        this.selectedLevelTransactions = response.data.transactions;
        this.levelTransactionsLoading = false;
        
        // Show the advanced modal for big data levels
        const modal = new (window as any).bootstrap.Modal(document.getElementById('levelTransactionsAdvancedModal'));
        modal.show();
      },
      error: (error) => {
        console.error(`Failed to load level ${level.level} transactions (paginated):`, error);
        this.levelTransactionsLoading = false;
        alert(`Failed to load level ${level.level} transactions. Please try again.`);
      }
    });
  }

  formatAmount(amount: any): string {
    // Convert to number and format properly
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '₹0.00';
    return `₹${numAmount.toFixed(2)}`;
  }

  getLevelTotalAmount(): number {
    console.log('Calculating total amount from transactions:', this.selectedLevelTransactions);
    
    const total = this.selectedLevelTransactions.reduce((total, tx) => {
      // Convert amount to number before adding
      const amount = typeof tx.amount === 'string' ? parseFloat(tx.amount) : tx.amount;
      console.log(`Transaction ${tx.id}: amount=${tx.amount} (type: ${typeof tx.amount}), parsed=${amount}`);
      return total + (amount || 0);
    }, 0);
    
    console.log('Total calculated:', total);
    return total;
  }

  getLevelStatusBreakdown(): any[] {
    const statusCounts: { [key: string]: number } = {};
    this.selectedLevelTransactions.forEach(tx => {
      statusCounts[tx.status] = (statusCounts[tx.status] || 0) + 1;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
  }

  getLevelBadgeClass(level: any): string {
    switch (level.status) {
      case 'Completed': return 'badge completed';
      case 'In Progress': return 'badge in-progress';
      default: return 'badge pending';
    }
  }

  getProgressBarClass(level: any): string {
    if (level.progress === 100) return 'bg-success';
    if (level.progress > 0) return 'bg-warning';
    return 'bg-secondary';
  }

  getTransactionTypeClass(type: string): string {
    switch (type) {
      case 'commission': return 'bg-success';
      case 'bonus': return 'bg-info';
      case 'withdrawal': return 'bg-warning';
      default: return 'bg-secondary';
    }
  }

  getTransactionStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'bg-success';
      case 'pending': return 'bg-warning';
      case 'failed': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
} 