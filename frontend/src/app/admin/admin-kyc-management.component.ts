import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { KYCService, KYCSubmission } from '../services/kyc.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-admin-kyc-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="admin-kyc-container">
      <div class="container-fluid">
        <!-- Header -->
        <div class="row mb-4">
          <div class="col-12">
            <div class="d-flex justify-content-between align-items-center">
              <h2><i class="bi bi-shield-check me-2"></i>KYC Management</h2>
              <div class="header-actions">
                <button class="btn btn-outline-secondary me-2" (click)="refreshData()">
                  <i class="bi bi-arrow-clockwise me-1"></i>Refresh
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Filters -->
        <div class="row mb-4">
          <div class="col-12">
            <div class="card">
              <div class="card-body">
                <div class="row">
                  <div class="col-md-3">
                    <label class="form-label">Status Filter</label>
                    <select class="form-select" [(ngModel)]="statusFilter" (change)="applyFilters()">
                      <option value="">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="submitted">Submitted</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label">Search</label>
                    <input type="text" class="form-control" placeholder="Search by name, Aadhaar, PAN..." 
                           [(ngModel)]="searchTerm" (input)="applyFilters()">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label">Items per page</label>
                    <select class="form-select" [(ngModel)]="limit" (change)="applyFilters()">
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </div>
                  <div class="col-md-3 d-flex align-items-end">
                    <button class="btn btn-primary w-100" (click)="applyFilters()">
                      <i class="bi bi-search me-1"></i>Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- KYC Submissions Table -->
        <div class="row">
          <div class="col-12">
            <div class="card">
              <div class="card-body">
                <!-- Loading State -->
                <div *ngIf="loading" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                  <p class="mt-2 text-muted">Loading KYC submissions...</p>
                </div>

                <!-- Table Content -->
                <div *ngIf="!loading">
                  <div class="table-responsive">
                    <table class="table table-hover">
                      <thead class="table-light">
                        <tr>
                          <th>User</th>
                          <th>Full Name</th>
                          <th>Aadhaar</th>
                          <th>PAN</th>
                          <th>Status</th>
                          <th>Submitted</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr *ngFor="let submission of kycSubmissions" [ngClass]="getStatusClass(submission.kyc_status)">
                          <td>
                            <div class="user-info">
                              <div class="user-name">{{ submission.username }}</div>
                              <small class="text-muted">{{ submission.email }}</small>
                            </div>
                          </td>
                          <td>{{ submission.full_name }}</td>
                          <td>
                            <span class="masked-text">{{ maskAadhaar(submission.aadhaar_number || '') }}</span>
                          </td>
                          <td>{{ submission.pan_number }}</td>
                          <td>
                            <span class="badge" [ngClass]="getStatusBadgeClass(submission.kyc_status)">
                              {{ submission.kyc_status | titlecase }}
                            </span>
                          </td>
                          <td>{{ formatDate(submission.created_at) }}</td>
                          <td>
                            <div class="btn-group" role="group">
                              <button class="btn btn-sm btn-outline-primary" 
                                      (click)="viewKYCDetails(submission)" 
                                      title="View Details">
                                <i class="bi bi-eye"></i>
                              </button>
                              <button class="btn btn-sm btn-success" 
                                      *ngIf="submission.kyc_status === 'submitted'"
                                      (click)="approveKYC(submission.id)" 
                                      title="Approve KYC">
                                <i class="bi bi-check-lg"></i>
                              </button>
                              <button class="btn btn-sm btn-danger" 
                                      *ngIf="submission.kyc_status === 'submitted'"
                                      (click)="rejectKYC(submission.id)" 
                                      title="Reject KYC">
                                <i class="bi bi-x-lg"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr *ngIf="kycSubmissions && kycSubmissions.length === 0">
                          <td colspan="7" class="text-center py-4">
                            <div class="text-muted">
                              <i class="bi bi-inbox display-4"></i>
                              <p class="mt-2">No KYC submissions found</p>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Pagination -->
                  <div class="d-flex justify-content-between align-items-center mt-3" *ngIf="pagination">
                    <div class="pagination-info">
                      Showing {{ (pagination.page - 1) * pagination.limit + 1 }} to 
                      {{ Math.min(pagination.page * pagination.limit, pagination.total) }} 
                      of {{ pagination.total }} entries
                    </div>
                    <nav>
                      <ul class="pagination">
                        <li class="page-item" [class.disabled]="pagination.page <= 1">
                          <button class="page-link" (click)="changePage(pagination.page - 1)" 
                                  [disabled]="pagination.page <= 1">Previous</button>
                        </li>
                        <li class="page-item" *ngFor="let page of getPageNumbers()" 
                            [class.active]="page === pagination.page">
                          <button class="page-link" (click)="changePage(page)">{{ page }}</button>
                        </li>
                        <li class="page-item" [class.disabled]="pagination.page >= pagination.totalPages">
                          <button class="page-link" (click)="changePage(pagination.page + 1)" 
                                  [disabled]="pagination.page >= pagination.totalPages">Next</button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- KYC Details Modal -->
      <div class="modal fade" id="kycDetailsModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">KYC Details</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" *ngIf="selectedSubmission">
              <div class="row">
                <div class="col-md-6">
                  <h6>User Information</h6>
                  <p><strong>Name:</strong> {{ selectedSubmission.name }}</p>
                  <p><strong>Username:</strong> {{ selectedSubmission.username }}</p>
                  <p><strong>Email:</strong> {{ selectedSubmission.email }}</p>
                  <p><strong>Status:</strong> {{ selectedSubmission.kyc_status | titlecase }}</p>
                  <p><strong>Submitted:</strong> {{ formatDate(selectedSubmission.kyc_submitted_at || '') }}</p>
                </div>
                <div class="col-md-6">
                  <h6>KYC Information</h6>
                  <p><strong>Full Name:</strong> {{ selectedSubmission.full_name || 'Not provided' }}</p>
                  <p><strong>Aadhaar:</strong> {{ selectedSubmission.aadhaar_number || 'Not provided' }}</p>
                  <p><strong>PAN:</strong> {{ selectedSubmission.pan_number || 'Not provided' }}</p>
                  <p><strong>City:</strong> {{ selectedSubmission.city || 'Not provided' }}</p>
                  <p><strong>State:</strong> {{ selectedSubmission.state || 'Not provided' }}</p>
                </div>
              </div>
              <div class="row mt-3" *ngIf="selectedSubmission.kyc_rejection_reason">
                <div class="col-12">
                  <h6>Rejection Reason</h6>
                  <p class="text-danger">{{ selectedSubmission.kyc_rejection_reason }}</p>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <button type="button" class="btn btn-success" 
                      *ngIf="selectedSubmission && selectedSubmission.kyc_status === 'submitted'"
                      (click)="approveKYC(selectedSubmission.id); $event.stopPropagation()">
                <i class="bi bi-check-lg me-1"></i>Approve
              </button>
              <button type="button" class="btn btn-danger" 
                      *ngIf="selectedSubmission && selectedSubmission.kyc_status === 'submitted'"
                      (click)="rejectKYC(selectedSubmission.id); $event.stopPropagation()">
                <i class="bi bi-x-lg me-1"></i>Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-kyc-container {
      padding: 2rem 0;
    }

    .user-info .user-name {
      font-weight: 600;
      color: #495057;
    }

    .masked-text {
      font-family: monospace;
      background: #f8f9fa;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      border: 1px solid #dee2e6;
    }

    .badge {
      font-size: 0.75rem;
      padding: 0.5rem 0.75rem;
    }

    .badge.bg-warning {
      background-color: #ffc107 !important;
      color: #000 !important;
    }

    .badge.bg-success {
      background-color: #198754 !important;
    }

    .badge.bg-danger {
      background-color: #dc3545 !important;
    }

    .badge.bg-secondary {
      background-color: #6c757d !important;
    }

    .pagination-info {
      color: #6c757d;
      font-size: 0.9rem;
    }

    .table > tbody > tr.pending {
      background-color: #fff3cd;
    }

    .table > tbody > tr.approved {
      background-color: #d1e7dd;
    }

    .table > tbody > tr.rejected {
      background-color: #f8d7da;
    }

    .btn-group .btn {
      margin-right: 0.25rem;
    }

    .btn-group .btn:last-child {
      margin-right: 0;
    }
  `]
})
export class AdminKYCManagementComponent implements OnInit {
  kycSubmissions: KYCSubmission[] = [];
  pagination: any = null;
  statusFilter: string = '';
  searchTerm: string = '';
  limit: number = 20;
  currentPage: number = 1;
  selectedSubmission: KYCSubmission | null = null;
  loading: boolean = false;

  constructor(
    private kycService: KYCService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadKYCSubmissions();
  }

  loadKYCSubmissions(): void {
    this.loading = true;
    this.kycService.getAllKYCSubmissions(this.currentPage, this.limit, this.statusFilter, this.searchTerm)
      .subscribe({
        next: (response: any) => {
          console.log('KYC API Response:', response); // Debug log
          if (response && response.success && response.data) {
            // API returns data directly as array, not nested under 'submissions'
            this.kycSubmissions = Array.isArray(response.data) ? response.data : [];
            this.pagination = response.pagination || null;
            console.log('KYC Submissions loaded:', this.kycSubmissions); // Debug log
          } else {
            this.kycSubmissions = [];
            this.pagination = null;
          }
        },
        error: (error: any) => {
          console.error('Error loading KYC submissions:', error);
          this.kycSubmissions = [];
          this.pagination = null;
          this.notificationService.show({
            type: 'error',
            message: 'Failed to load KYC submissions',
            duration: 3000
          });
        },
        complete: () => {
          this.loading = false;
        }
      });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadKYCSubmissions();
  }

  changePage(page: number): void {
    if (page >= 1 && page <= (this.pagination?.total_pages || 1)) {
      this.currentPage = page;
      this.loadKYCSubmissions();
    }
  }

  getPageNumbers(): number[] {
    if (!this.pagination) return [];
    
    const totalPages = this.pagination.totalPages;
    const currentPage = this.pagination.page;
    const pages: number[] = [];
    
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  viewKYCDetails(submission: KYCSubmission): void {
    this.selectedSubmission = submission;
    // Show modal using Bootstrap
    const modal = new (window as any).bootstrap.Modal(document.getElementById('kycDetailsModal'));
    modal.show();
  }

  approveKYC(submissionId: number): void {
    if (confirm('Are you sure you want to approve this KYC submission?')) {
      this.kycService.updateKYCStatus(submissionId, 'approved').subscribe({
        next: (response: any) => {
          if (response.success) {
            this.notificationService.show({
              type: 'success',
              message: 'KYC approved successfully',
              duration: 3000
            });
            this.loadKYCSubmissions();
            // Close modal if open
            const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('kycDetailsModal'));
            if (modal) modal.hide();
          }
        },
        error: (error: any) => {
          console.error('Error approving KYC:', error);
          this.notificationService.show({
            type: 'error',
            message: 'Failed to approve KYC',
            duration: 3000
          });
        }
      });
    }
  }

  rejectKYC(submissionId: number): void {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason !== null) {
      this.kycService.updateKYCStatus(submissionId, 'rejected', reason).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.notificationService.show({
              type: 'success',
              message: 'KYC rejected successfully',
              duration: 3000
            });
            this.loadKYCSubmissions();
            // Close modal if open
            const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('kycDetailsModal'));
            if (modal) modal.hide();
          }
        },
        error: (error: any) => {
          console.error('Error rejecting KYC:', error);
          this.notificationService.show({
            type: 'error',
            message: 'Failed to reject KYC',
            duration: 3000
          });
        }
      });
    }
  }

  refreshData(): void {
    this.loadKYCSubmissions();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'pending';
      case 'approved': return 'approved';
      case 'rejected': return 'rejected';
      default: return '';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-warning';
      case 'submitted': return 'bg-primary';
      case 'approved': return 'bg-success';
      case 'rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  maskAadhaar(aadhaar: string): string {
    if (aadhaar && aadhaar.length >= 8) {
      return aadhaar.substring(0, 4) + '****' + aadhaar.substring(8);
    }
    return aadhaar || '';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  // Helper for Math.min in template
  Math = Math;
}


