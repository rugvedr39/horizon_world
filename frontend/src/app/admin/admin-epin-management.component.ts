import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EpinService, EpinGenerationRequest, EpinStatsResponse, EpinUsageReport } from '../services/epin.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

interface GenerationForm {
  quantity: number;
  allocated_to?: number;
  allocated_username: string;
  expires_days?: number;
  notes: string;
}

interface UsageReportFilters {
  start_date: string;
  end_date: string;
  status: string;
}

@Component({
  selector: 'app-admin-epin-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid my-4">
      <div class="row">
        <div class="col-12">
          <!-- Header -->
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2><i class="bi bi-shield-check me-2"></i>Admin E-PIN Management</h2>
              <p class="text-muted">Generate, manage, and monitor E-PINs across the system</p>
            </div>
            <button class="btn btn-outline-primary" (click)="refreshData()">
              <i class="bi bi-arrow-clockwise me-2"></i>Refresh
            </button>
          </div>

          <!-- Stats Cards -->
          <div class="row mb-4" *ngIf="epinStats">
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-primary text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.overall_stats.total_epins }}</h4>
                      <p class="mb-0">Total E-PINs</p>
                    </div>
                    <i class="bi bi-ticket-perforated display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-success text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.overall_stats.unused_epins }}</h4>
                      <p class="mb-0">Unused</p>
                    </div>
                    <i class="bi bi-check-circle display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-secondary text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.overall_stats.used_epins }}</h4>
                      <p class="mb-0">Used</p>
                    </div>
                    <i class="bi bi-check-circle-fill display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-warning text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.overall_stats.expired_epins }}</h4>
                      <p class="mb-0">Expired</p>
                    </div>
                    <i class="bi bi-clock display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-danger text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.overall_stats.blocked_epins }}</h4>
                      <p class="mb-0">Blocked</p>
                    </div>
                    <i class="bi bi-x-circle display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-xl-2 col-md-4 col-sm-6 mb-3">
              <div class="card bg-info text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinStats.today_generated }}</h4>
                      <p class="mb-0">Today Generated</p>
                    </div>
                    <i class="bi bi-plus-circle display-6"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <ul class="nav nav-tabs" id="adminEpinTabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                [class.active]="activeTab === 'generate'"
                (click)="activeTab = 'generate'"
                type="button"
              >
                <i class="bi bi-plus-circle me-2"></i>Generate E-PINs
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                [class.active]="activeTab === 'manage'"
                (click)="activeTab = 'manage'; loadAllEpins()"
                type="button"
              >
                <i class="bi bi-list-ul me-2"></i>Manage E-PINs
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                [class.active]="activeTab === 'reports'"
                (click)="activeTab = 'reports'; loadUsageReport()"
                type="button"
              >
                <i class="bi bi-graph-up me-2"></i>Usage Reports
              </button>
            </li>
          </ul>

          <div class="tab-content mt-4">
            <!-- Generate E-PINs Tab -->
            <div class="tab-pane" [class.show]="activeTab === 'generate'" [class.active]="activeTab === 'generate'">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0"><i class="bi bi-plus-circle me-2"></i>Generate New E-PINs</h5>
                </div>
                <div class="card-body">
                  <form (ngSubmit)="generateEpins()" #generateForm="ngForm">
                    <div class="row">
                      <div class="col-md-3">
                        <label class="form-label">Quantity *</label>
                        <input 
                          type="number" 
                          class="form-control" 
                          [(ngModel)]="generationForm.quantity"
                          name="quantity"
                          min="1" 
                          max="1000" 
                          required
                          placeholder="1-1000"
                        >
                      </div>
                      <div class="col-md-3">
                        <label class="form-label">Allocate to Username</label>
                        <input 
                          type="text" 
                          class="form-control" 
                          [(ngModel)]="generationForm.allocated_username"
                          name="allocated_username"
                          placeholder="H12345678 (optional)"
                          pattern="H[0-9]{8}"
                        >
                      </div>
                      <div class="col-md-3">
                        <label class="form-label">Expires in Days</label>
                        <input 
                          type="number" 
                          class="form-control" 
                          [(ngModel)]="generationForm.expires_days"
                          name="expires_days"
                          min="1" 
                          placeholder="Optional"
                        >
                      </div>
                      <div class="col-md-3">
                        <label class="form-label">Notes</label>
                        <input 
                          type="text" 
                          class="form-control" 
                          [(ngModel)]="generationForm.notes"
                          name="notes"
                          placeholder="Optional notes"
                        >
                      </div>
                    </div>
                    <div class="mt-3">
                      <button 
                        type="submit" 
                        class="btn btn-primary" 
                        [disabled]="isLoading || !isGenerationFormValid()"
                      >
                        <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                        <i *ngIf="!isLoading" class="bi bi-plus-circle me-2"></i>
                        Generate E-PINs
                      </button>
                    </div>
                  </form>

                  <!-- Generated E-PINs Display -->
                  <div class="mt-4" *ngIf="generatedEpins.length > 0">
                    <h6><i class="bi bi-check-circle-fill text-success me-2"></i>Generated E-PINs</h6>
                    <div class="bg-light p-3 rounded">
                      <div class="row">
                        <div class="col-md-6">
                          <strong>Quantity:</strong> {{ generatedEpins.length }}<br>
                          <strong>Allocated to:</strong> {{ generationForm.allocated_username || 'Admin' }}<br>
                          <strong>Expires:</strong> {{ generationForm.expires_days ? (generationForm.expires_days + ' days') : 'Never' }}
                        </div>
                        <div class="col-md-6">
                          <button class="btn btn-outline-primary btn-sm" (click)="copyEpinCodes()">
                            <i class="bi bi-clipboard me-2"></i>Copy All Codes
                          </button>
                          <button class="btn btn-outline-success btn-sm ms-2" (click)="downloadEpinCodes()">
                            <i class="bi bi-download me-2"></i>Download
                          </button>
                        </div>
                      </div>
                      <div class="mt-3">
                        <div class="row">
                          <div *ngFor="let epin of generatedEpins" class="col-md-3 col-sm-4 col-6 mb-2">
                            <span class="badge bg-dark font-monospace">{{ epin.epin_code }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Manage E-PINs Tab -->
            <div class="tab-pane" [class.show]="activeTab === 'manage'" [class.active]="activeTab === 'manage'">
              <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h5 class="mb-0"><i class="bi bi-list-ul me-2"></i>All E-PINs</h5>
                  <div class="d-flex gap-2">
                    <select class="form-select form-select-sm" [(ngModel)]="manageStatusFilter" (change)="loadAllEpins()">
                      <option value="">All Statuses</option>
                      <option value="unused">Unused</option>
                      <option value="used">Used</option>
                      <option value="expired">Expired</option>
                      <option value="blocked">Blocked</option>
                    </select>
                    <button class="btn btn-outline-primary btn-sm" (click)="loadAllEpins()">
                      <i class="bi bi-arrow-clockwise"></i>
                    </button>
                  </div>
                </div>
                <div class="card-body">
                  <!-- Loading -->
                  <div *ngIf="isLoading" class="text-center py-4">
                    <div class="spinner-border text-primary me-2"></div>
                    <span>Loading E-PINs...</span>
                  </div>

                  <!-- E-PINs Table -->
                  <div class="table-responsive" *ngIf="!isLoading && allEpins.length > 0">
                    <table class="table table-hover">
                      <thead>
                        <tr>
                          <th>E-PIN Code</th>
                          <th>Status</th>
                          <th>Generated By</th>
                          <th>Allocated To</th>
                          <th>Used By</th>
                          <th>Created</th>
                          <th>Used At</th>
                          <th>Expires</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr *ngFor="let epin of allEpins">
                          <td>
                            <span class="badge bg-dark font-monospace">{{ epin.epin_code }}</span>
                          </td>
                          <td>
                            <span 
                              class="badge"
                              [class]="'bg-' + epinService.getEpinStatusColor(epin.status)"
                            >
                              <i [class]="epinService.getEpinStatusIcon(epin.status)" class="me-1"></i>
                              {{ epin.status | titlecase }}
                            </span>
                          </td>
                          <td>{{ epin.generated_by_name }}</td>
                          <td>{{ epin.allocated_to_name || '-' }}</td>
                          <td>{{ epin.used_by_name || '-' }}</td>
                          <td>{{ epin.created_at | date:'short' }}</td>
                          <td>{{ epin.used_at ? (epin.used_at | date:'short') : '-' }}</td>
                          <td>{{ epin.expires_at ? (epin.expires_at | date:'short') : 'Never' }}</td>
                          <td>
                            <div class="btn-group" role="group">
                              <button 
                                class="btn btn-outline-info btn-sm"
                                (click)="viewEpinHistory(epin.epin_code)"
                                title="View History"
                              >
                                <i class="bi bi-clock-history"></i>
                              </button>
                              <button 
                                class="btn btn-outline-warning btn-sm"
                                (click)="toggleEpinStatus(epin.epin_code, epin.status === 'blocked' ? 'unblock' : 'block')"
                                [disabled]="epin.status === 'used'"
                                [title]="epin.status === 'blocked' ? 'Unblock' : 'Block'"
                              >
                                <i [class]="epin.status === 'blocked' ? 'bi bi-unlock' : 'bi bi-lock'"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Pagination -->
                  <nav *ngIf="!isLoading && totalPages > 1">
                    <ul class="pagination justify-content-center">
                      <li class="page-item" [class.disabled]="currentPage === 1">
                        <button class="page-link" (click)="loadAllEpins(currentPage - 1)" [disabled]="currentPage === 1">Previous</button>
                      </li>
                      <li class="page-item" *ngFor="let page of getPageNumbers()" [class.active]="page === currentPage">
                        <button class="page-link" (click)="loadAllEpins(page)">{{ page }}</button>
                      </li>
                      <li class="page-item" [class.disabled]="currentPage === totalPages">
                        <button class="page-link" (click)="loadAllEpins(currentPage + 1)" [disabled]="currentPage === totalPages">Next</button>
                      </li>
                    </ul>
                  </nav>

                  <!-- Empty State -->
                  <div *ngIf="!isLoading && allEpins.length === 0" class="text-center py-5">
                    <i class="bi bi-ticket-perforated display-1 text-muted mb-3"></i>
                    <h5 class="text-muted">No E-PINs Found</h5>
                    <p class="text-muted">No E-PINs match the selected criteria.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Usage Reports Tab -->
            <div class="tab-pane" [class.show]="activeTab === 'reports'" [class.active]="activeTab === 'reports'">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0"><i class="bi bi-graph-up me-2"></i>E-PIN Usage Reports</h5>
                </div>
                <div class="card-body">
                  <!-- Report Filters -->
                  <div class="row mb-4">
                    <div class="col-md-3">
                      <label class="form-label">Start Date</label>
                      <input 
                        type="date" 
                        class="form-control" 
                        [(ngModel)]="reportFilters.start_date"
                      >
                    </div>
                    <div class="col-md-3">
                      <label class="form-label">End Date</label>
                      <input 
                        type="date" 
                        class="form-control" 
                        [(ngModel)]="reportFilters.end_date"
                      >
                    </div>
                    <div class="col-md-3">
                      <label class="form-label">Status</label>
                      <select class="form-select" [(ngModel)]="reportFilters.status">
                        <option value="">All Statuses</option>
                        <option value="unused">Unused</option>
                        <option value="used">Used</option>
                        <option value="expired">Expired</option>
                        <option value="blocked">Blocked</option>
                      </select>
                    </div>
                    <div class="col-md-3 d-flex align-items-end">
                      <button class="btn btn-primary w-100" (click)="loadUsageReport()">
                        <i class="bi bi-search me-2"></i>Generate Report
                      </button>
                    </div>
                  </div>

                  <!-- Report Results -->
                  <div *ngIf="usageReport.length > 0">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                      <h6 class="mb-0">Report Results ({{ usageReport.length }} records)</h6>
                      <button class="btn btn-outline-success btn-sm" (click)="exportReport()">
                        <i class="bi bi-download me-2"></i>Export CSV
                      </button>
                    </div>

                    <div class="table-responsive">
                      <table class="table table-striped table-sm">
                        <thead>
                          <tr>
                            <th>E-PIN Code</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Generated By</th>
                            <th>Allocated To</th>
                            <th>Used By</th>
                            <th>Used At</th>
                            <th>Expires</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr *ngFor="let record of usageReport">
                            <td><span class="badge bg-dark font-monospace">{{ record.epin_code }}</span></td>
                            <td>
                              <span class="badge" [class]="'bg-' + epinService.getEpinStatusColor(record.status)">
                                {{ record.status | titlecase }}
                              </span>
                            </td>
                            <td>{{ record.created_at | date:'short' }}</td>
                            <td>{{ record.generated_by_name }}</td>
                            <td>{{ record.allocated_to_name || '-' }}</td>
                            <td>{{ record.used_by_name || '-' }}</td>
                            <td>{{ record.used_at ? (record.used_at | date:'short') : '-' }}</td>
                            <td>{{ record.expires_at ? (record.expires_at | date:'short') : 'Never' }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <!-- Empty State -->
                  <div *ngIf="!isLoading && usageReport.length === 0 && activeTab === 'reports'" class="text-center py-5">
                    <i class="bi bi-graph-up display-1 text-muted mb-3"></i>
                    <h5 class="text-muted">No Report Data</h5>
                    <p class="text-muted">Set filters and click "Generate Report" to view usage data.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Success/Error Messages -->
          <div class="alert alert-success mt-3" *ngIf="successMessage">
            <i class="bi bi-check-circle me-2"></i>{{ successMessage }}
          </div>
          
          <div class="alert alert-danger mt-3" *ngIf="errorMessage">
            <i class="bi bi-exclamation-triangle me-2"></i>{{ errorMessage }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      border-radius: 15px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .nav-tabs .nav-link {
      border-radius: 10px 10px 0 0;
    }

    .badge {
      font-size: 0.85em;
    }

    .font-monospace {
      font-family: 'Courier New', monospace;
      letter-spacing: 1px;
    }

    .table th {
      border-top: none;
      font-weight: 600;
      color: #495057;
    }

    .table-hover tbody tr:hover {
      background-color: rgba(0, 123, 255, 0.05);
    }

    .display-6 {
      opacity: 0.7;
    }

    .btn-group .btn {
      padding: 0.25rem 0.5rem;
    }
  `]
})
export class AdminEpinManagementComponent implements OnInit {
  activeTab = 'generate';
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  // Stats
  epinStats: any = null;

  // Generation
  generationForm: GenerationForm = {
    quantity: 10,
    allocated_username: '',
    expires_days: undefined,
    notes: ''
  };
  generatedEpins: any[] = [];

  // Management
  allEpins: any[] = [];
  manageStatusFilter = '';
  currentPage = 1;
  totalPages = 1;
  itemsPerPage = 50;

  // Reports
  reportFilters: UsageReportFilters = {
    start_date: '',
    end_date: '',
    status: ''
  };
  usageReport: EpinUsageReport[] = [];

  constructor(
    public epinService: EpinService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadEpinStats();
  }

  refreshData(): void {
    this.loadEpinStats();
    if (this.activeTab === 'manage') {
      this.loadAllEpins();
    } else if (this.activeTab === 'reports') {
      this.loadUsageReport();
    }
  }

  loadEpinStats(): void {
    this.epinService.getEpinStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.epinStats = response.data;
        }
      },
      error: (error) => {
        this.errorMessage = 'Failed to load E-PIN statistics';
      }
    });
  }

  generateEpins(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.generatedEpins = [];

    // If username is provided, resolve it to user ID first
    if (this.generationForm.allocated_username && this.generationForm.allocated_username.trim()) {
      this.resolveUsernameAndGenerate();
    } else {
      this.performEpinGeneration(null);
    }
  }

  private resolveUsernameAndGenerate(): void {
    const username = this.generationForm.allocated_username.trim();
    
    // Validate username format
    if (!/^H[0-9]{8}$/.test(username)) {
      this.isLoading = false;
      this.errorMessage = 'Invalid username format. Please use H + 8 digits (e.g., H12345678)';
      return;
    }

    // Use admin user lookup endpoint that bypasses referral restrictions
    this.http.get<any>(`${environment.apiUrl}/admin/user/${username}`).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.performEpinGeneration(response.data.id);
        } else {
          this.isLoading = false;
          this.errorMessage = 'User not found. Please check the username and try again.';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 404) {
          this.errorMessage = 'User not found. Please check the username and try again.';
        } else {
          this.errorMessage = error.error?.message || 'Failed to resolve username';
        }
      }
    });
  }

  private performEpinGeneration(allocatedToUserId: number | null): void {
    const generationData: EpinGenerationRequest = {
      quantity: this.generationForm.quantity,
      expires_days: this.generationForm.expires_days,
      notes: this.generationForm.notes
    };

    // Add allocated_to if user ID is resolved
    if (allocatedToUserId) {
      generationData.allocated_to = allocatedToUserId;
    }

    this.epinService.generateEpins(generationData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.generatedEpins = response.data.epins || [];
          const allocatedMessage = allocatedToUserId 
            ? ` and allocated to ${this.generationForm.allocated_username}` 
            : '';
          this.successMessage = `Successfully generated ${response.data.generated_count} E-PINs${allocatedMessage}`;
          this.loadEpinStats(); // Refresh stats
          
          // Clear the form for next use
          this.generationForm = {
            quantity: 10,
            allocated_username: '',
            expires_days: undefined,
            notes: ''
          };
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to generate E-PINs';
      }
    });
  }

  loadAllEpins(page: number = 1): void {
    this.isLoading = true;
    this.currentPage = page;

    this.epinService.getAllEpins(page, this.itemsPerPage, this.manageStatusFilter).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.allEpins = response.data.epins || [];
          this.totalPages = response.data.total_pages || 1;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load E-PINs';
      }
    });
  }

  loadUsageReport(): void {
    this.isLoading = true;

    const filters = {
      start_date: this.reportFilters.start_date || undefined,
      end_date: this.reportFilters.end_date || undefined,
      status: this.reportFilters.status || undefined
    };

    this.epinService.getEpinUsageReport(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.usageReport = response.data.report;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load usage report';
      }
    });
  }

  toggleEpinStatus(epinCode: string, action: 'block' | 'unblock'): void {
    this.epinService.toggleEpinStatus(epinCode, action).subscribe({
      next: (response) => {
        if (response.success) {
          this.successMessage = `E-PIN ${action}ed successfully`;
          this.loadAllEpins(this.currentPage); // Refresh current page
          this.loadEpinStats(); // Refresh stats
        }
      },
      error: (error) => {
        this.errorMessage = error.error?.message || `Failed to ${action} E-PIN`;
      }
    });
  }

  viewEpinHistory(epinCode: string): void {
    this.epinService.getEpinHistory(epinCode).subscribe({
      next: (response) => {
        if (response.success) {
          // You could open a modal here to show the history
          console.log('E-PIN History:', response.data);
        }
      },
      error: (error) => {
        this.errorMessage = 'Failed to load E-PIN history';
      }
    });
  }

  getPageNumbers(): number[] {
    const pages = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  copyEpinCodes(): void {
    const codes = this.generatedEpins.map(epin => epin.epin_code).join('\n');
    navigator.clipboard.writeText(codes).then(() => {
      this.successMessage = 'E-PIN codes copied to clipboard';
    });
  }

  downloadEpinCodes(): void {
    const codes = this.generatedEpins.map(epin => epin.epin_code).join('\n');
    const blob = new Blob([codes], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `epins-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  exportReport(): void {
    const csvHeader = 'E-PIN Code,Status,Created,Generated By,Allocated To,Used By,Used At,Expires\n';
    const csvData = this.usageReport.map(record => 
      `${record.epin_code},${record.status},${record.created_at},${record.generated_by_name},${record.allocated_to_name || ''},${record.used_by_name || ''},${record.used_at || ''},${record.expires_at || ''}`
    ).join('\n');
    
    const blob = new Blob([csvHeader + csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `epin-usage-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  isGenerationFormValid(): boolean {
    return this.generationForm.quantity > 0 && 
           this.generationForm.quantity <= 1000 &&
           (!this.generationForm.allocated_username || /^H[0-9]{8}$/.test(this.generationForm.allocated_username));
  }
}
