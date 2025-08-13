import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  username: string;
  phone: string;
  address: string;
  upi_id: string;
  is_active: number;
  network_level: number;
  direct_referrals: number;
  created_at: string;
  updated_at: string;
}

interface UserDetails {
  user: User;
  network: {
    level: number;
    upline_id: number;
    joined_network: string;
    upline_name: string;
    upline_username: string;
  } | null;
  referrals_count: number;
  payments: Array<{
    payment_type: string;
    amount: number;
    status: string;
    created_at: string;
    utr_number: string;
    payment_date: string;
  }>;
  earnings: Array<{
    current_earnings: number;
    cycle_number: number;
    completed_at: string;
  }>;
}

interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

@Component({
  selector: 'app-admin-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container-fluid mt-4">
      <div class="row">
        <div class="col-12">
          <!-- Header -->
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 class="display-5 fw-bold text-white mb-2">👥 User Management</h1>
              <p class="lead text-white-75">Manage all users, search, edit, and login as users</p>
            </div>
            <button class="btn btn-primary" [routerLink]="'/admin'">
              <i class="bi bi-arrow-left me-2"></i>Back to Dashboard
            </button>
          </div>

          <!-- Search and Filters -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">🔍 Search & Filters</h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <!-- Search Input -->
                <div class="col-md-4">
                  <label for="search" class="form-label">Search Users</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="search"
                    [(ngModel)]="searchTerm" 
                    (input)="onSearchChange()"
                    placeholder="Name, email, username, phone..."
                  >
                </div>
                

                
                <!-- Status Filter -->
                <div class="col-md-2">
                  <label for="statusFilter" class="form-label">Status</label>
                  <select 
                    class="form-select" 
                    id="statusFilter"
                    [(ngModel)]="statusFilter" 
                    (change)="onFilterChange()"
                  >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                
                <!-- Per Page -->
                <div class="col-md-2">
                  <label for="perPage" class="form-label">Per Page</label>
                  <select 
                    class="form-select" 
                    id="perPage"
                    [(ngModel)]="perPage" 
                    (change)="onPerPageChange()"
                  >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>
                
                <!-- Actions -->
                <div class="col-md-2 d-flex align-items-end">
                  <button 
                    class="btn btn-outline-secondary w-100" 
                    (click)="resetFilters()"
                  >
                    <i class="bi bi-arrow-clockwise me-1"></i>Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Loading State -->
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-white">Loading users...</p>
          </div>

          <!-- Users Table -->
          <div *ngIf="!loading" class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Users ({{ pagination.total }} total)</h5>
              <span class="badge bg-primary">Page {{ pagination.current_page }} of {{ pagination.total_pages }}</span>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead class="table-dark">
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Referrals</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let user of users" [class.table-success]="user.is_active === 1">
                      <td>
                        <div class="d-flex align-items-center">
                          <div class="avatar-sm me-2">
                            <img 
                              [src]="getUserAvatar(user.name)" 
                              [alt]="user.name"
                              class="rounded-circle"
                              width="32"
                              height="32"
                            >
                          </div>
                          <div>
                            <div class="fw-bold">{{ user.name }}</div>
                            <small class="text-muted">{{ user.phone }}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="badge bg-info">{{ user.username }}</span>
                      </td>
                      <td>{{ user.email }}</td>
                      <td>
                        <span class="badge" 
                              [class.bg-success]="user.is_active === 1"
                              [class.bg-warning]="user.is_active === 0">
                          {{ user.is_active === 1 ? 'Active' : 'Inactive' }}
                        </span>
                      </td>
                      <td>
                        <span class="badge bg-info">{{ user.direct_referrals }}</span>
                      </td>
                      <td>{{ user.created_at | date:'short' }}</td>
                      <td>
                        <div class="btn-group btn-group-sm" role="group">
                          <button 
                            class="btn btn-outline-primary" 
                            (click)="viewUser(user)"
                            title="View Details"
                          >
                            <i class="bi bi-eye"></i>
                          </button>
                          <button 
                            class="btn btn-outline-success" 
                            (click)="editUser(user)"
                            title="Edit User"
                          >
                            <i class="bi bi-pencil"></i>
                          </button>
                          <button 
                            *ngIf="user.role === 'user'"
                            class="btn btn-outline-warning" 
                            (click)="loginAsUser(user)"
                            title="Login as User"
                          >
                            <i class="bi bi-person-check"></i>
                          </button>
                          <button 
                            *ngIf="user.role === 'user'"
                            class="btn btn-outline-info" 
                            (click)="changePassword(user)"
                            title="Change Password"
                          >
                            <i class="bi bi-key"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- No Results -->
              <div *ngIf="users.length === 0" class="text-center py-5">
                <i class="bi bi-people display-1 text-muted"></i>
                <h4 class="mt-3">No Users Found</h4>
                <p class="text-muted">Try adjusting your search or filters.</p>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div *ngIf="!loading && pagination.total_pages > 1" class="d-flex justify-content-between align-items-center mt-4">
            <div class="text-muted">
              Showing {{ getStartIndex() }} to {{ getEndIndex() }} of {{ pagination.total }} users
            </div>
            <nav aria-label="Users pagination">
              <ul class="pagination pagination-sm mb-0">
                <!-- First Page -->
                <li class="page-item" [class.disabled]="pagination.current_page === 1">
                  <button class="page-link" (click)="goToPage(1)" [disabled]="pagination.current_page === 1">
                    <i class="bi bi-chevron-double-left"></i>
                  </button>
                </li>
                
                <!-- Previous Page -->
                <li class="page-item" [class.disabled]="pagination.current_page === 1">
                  <button class="page-link" (click)="goToPage(pagination.current_page - 1)" [disabled]="pagination.current_page === 1">
                    <i class="bi bi-chevron-left"></i>
                  </button>
                </li>
                
                <!-- Page Numbers -->
                <li *ngFor="let page of getVisiblePages()" class="page-item" [class.active]="page === pagination.current_page">
                  <button class="page-link" (click)="goToPage(page)">{{ page }}</button>
                </li>
                
                <!-- Next Page -->
                <li class="page-item" [class.disabled]="pagination.current_page === pagination.total_pages">
                  <button class="page-link" (click)="goToPage(pagination.current_page + 1)" [disabled]="pagination.current_page === pagination.total_pages">
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </li>
                
                <!-- Last Page -->
                <li class="page-item" [class.disabled]="pagination.current_page === pagination.total_pages">
                  <button class="page-link" (click)="goToPage(pagination.total_pages)" [disabled]="pagination.current_page === pagination.total_pages">
                    <i class="bi bi-chevron-double-right"></i>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>

    <!-- User Details Modal -->
    <div class="modal fade" id="userDetailsModal" tabindex="-1" aria-labelledby="userDetailsModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="userDetailsModalLabel">
              <i class="bi bi-person-circle me-2"></i>User Details
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" *ngIf="selectedUserDetails">
            <div class="row">
              <!-- Basic Info -->
              <div class="col-md-6">
                <div class="card h-100">
                  <div class="card-header">
                    <h6 class="mb-0">👤 Basic Information</h6>
                  </div>
                  <div class="card-body">
                    <div class="row g-3">
                      <div class="col-12 text-center">
                        <img 
                          [src]="getUserAvatar(selectedUserDetails.user.name)" 
                          [alt]="selectedUserDetails.user.name"
                          class="rounded-circle mb-3"
                          width="80"
                          height="80"
                        >
                        <h5>{{ selectedUserDetails.user.name }}</h5>
                        <span class="badge bg-primary">{{ selectedUserDetails.user.username }}</span>
                      </div>
                      <div class="col-6">
                        <strong>Email:</strong><br>
                        <span class="text-muted">{{ selectedUserDetails.user.email }}</span>
                      </div>
                      <div class="col-6">
                        <strong>Phone:</strong><br>
                        <span class="text-muted">{{ selectedUserDetails.user.phone }}</span>
                      </div>

                      <div class="col-6">
                        <strong>Status:</strong><br>
                        <span class="badge" 
                              [class.bg-success]="selectedUserDetails.user.is_active === 1"
                              [class.bg-warning]="selectedUserDetails.user.is_active === 0">
                          {{ selectedUserDetails.user.is_active === 1 ? 'Active' : 'Inactive' }}
                        </span>
                      </div>
                      <div class="col-12">
                        <strong>Address:</strong><br>
                        <span class="text-muted">{{ selectedUserDetails.user.address || 'Not provided' }}</span>
                      </div>
                      <div class="col-12">
                        <strong>UPI ID:</strong><br>
                        <span class="text-muted">{{ selectedUserDetails.user.upi_id || 'Not provided' }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Network Info -->
              <div class="col-md-6">
                <div class="card h-100">
                  <div class="card-header">
                    <h6 class="mb-0">🌐 Network Information</h6>
                  </div>
                  <div class="card-body">
                    <div *ngIf="selectedUserDetails.network; else noNetwork">
                      <div class="row g-3">
                        <div class="col-6">
                          <strong>Network Level:</strong><br>
                          <span class="badge bg-info">Level {{ selectedUserDetails.network.level }}</span>
                        </div>
                        <div class="col-6">
                          <strong>Direct Referrals:</strong><br>
                          <span class="badge bg-success">{{ selectedUserDetails.referrals_count }}</span>
                        </div>
                        <div class="col-12" *ngIf="selectedUserDetails.network.upline_name">
                          <strong>Upline:</strong><br>
                          <span class="text-muted">{{ selectedUserDetails.network.upline_name }}</span>
                          <br>
                          <span class="badge bg-secondary">{{ selectedUserDetails.network.upline_username }}</span>
                        </div>
                        <div class="col-12">
                          <strong>Joined Network:</strong><br>
                          <span class="text-muted">{{ selectedUserDetails.network.joined_network | date:'medium' }}</span>
                        </div>
                      </div>
                    </div>
                    <ng-template #noNetwork>
                      <div class="text-center py-3">
                        <i class="bi bi-diagram-3 display-4 text-muted"></i>
                        <p class="mt-2 text-muted">Not part of network yet</p>
                      </div>
                    </ng-template>
                  </div>
                </div>
              </div>

              <!-- Payments -->
              <div class="col-12 mt-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="mb-0">💳 Payment History</h6>
                  </div>
                  <div class="card-body">
                    <div *ngIf="selectedUserDetails.payments.length > 0; else noPayments">
                      <div class="table-responsive">
                        <table class="table table-sm">
                          <thead>
                            <tr>
                              <th>Type</th>
                              <th>Amount</th>
                              <th>Status</th>
                              <th>UTR</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr *ngFor="let payment of selectedUserDetails.payments">
                              <td>{{ payment.payment_type | titlecase }}</td>
                              <td>₹{{ payment.amount }}</td>
                              <td>
                                <span class="badge" 
                                      [class.bg-success]="payment.status === 'approved'"
                                      [class.bg-warning]="payment.status === 'pending'"
                                      [class.bg-info]="payment.status === 'paid'"
                                      [class.bg-danger]="payment.status === 'rejected'">
                                  {{ payment.status | titlecase }}
                                </span>
                              </td>
                              <td>{{ payment.utr_number || '-' }}</td>
                              <td>{{ payment.created_at | date:'short' }}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <ng-template #noPayments>
                      <div class="text-center py-3">
                        <i class="bi bi-credit-card display-4 text-muted"></i>
                        <p class="mt-2 text-muted">No payments yet</p>
                      </div>
                    </ng-template>
                  </div>
                </div>
              </div>

              <!-- Earnings -->
              <div class="col-12 mt-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="mb-0">💰 Earnings History</h6>
                  </div>
                  <div class="card-body">
                    <div *ngIf="selectedUserDetails.earnings.length > 0; else noEarnings">
                      <div class="table-responsive">
                        <table class="table table-sm">
                          <thead>
                            <tr>
                              <th>Cycle</th>
                              <th>Earnings</th>
                              <th>Completed</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr *ngFor="let earning of selectedUserDetails.earnings">
                              <td>{{ earning.cycle_number }}</td>
                              <td>₹{{ earning.current_earnings }}</td>
                              <td>{{ earning.completed_at | date:'short' }}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <ng-template #noEarnings>
                      <div class="text-center py-3">
                        <i class="bi bi-graph-up display-4 text-muted"></i>
                        <p class="mt-2 text-muted">No earnings yet</p>
                      </div>
                    </ng-template>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button type="button" class="btn btn-primary" (click)="editUser(selectedUserDetails?.user)">
              <i class="bi bi-pencil me-1"></i>Edit User
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit User Modal -->
    <div class="modal fade" id="editUserModal" tabindex="-1" aria-labelledby="editUserModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="editUserModalLabel">
              <i class="bi bi-pencil me-2"></i>Edit User
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" *ngIf="editingUser">
            <form #editForm="ngForm">
              <div class="row g-3">
                <div class="col-12">
                  <label for="editName" class="form-label">Name *</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="editName"
                    [(ngModel)]="editingUser.name"
                    name="name"
                    required
                  >
                </div>
                <div class="col-12">
                  <label for="editEmail" class="form-label">Email *</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    id="editEmail"
                    [(ngModel)]="editingUser.email"
                    name="email"
                    required
                  >
                </div>
                <div class="col-12">
                  <label for="editPhone" class="form-label">Phone</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="editPhone"
                    [(ngModel)]="editingUser.phone"
                    name="phone"
                  >
                </div>
                <div class="col-12">
                  <label for="editAddress" class="form-label">Address</label>
                  <textarea 
                    class="form-control" 
                    id="editAddress"
                    [(ngModel)]="editingUser.address"
                    name="address"
                    rows="3"
                  ></textarea>
                </div>
                <div class="col-12">
                  <label for="editUpiId" class="form-label">UPI ID</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="editUpiId"
                    [(ngModel)]="editingUser.upi_id"
                    name="upi_id"
                  >
                </div>

              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button 
              type="button" 
              class="btn btn-primary" 
              (click)="saveUser()"
              [disabled]="isLoading"
            >
              <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
              <i *ngIf="!isLoading" class="bi bi-check me-1"></i>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div class="modal fade" id="changePasswordModal" tabindex="-1" aria-labelledby="changePasswordModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-info text-white">
            <h5 class="modal-title" id="changePasswordModalLabel">
              <i class="bi bi-key me-2"></i>Change Password
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" *ngIf="passwordChangeUser">
            <div class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              You are about to change the password for <strong>{{ passwordChangeUser.name }}</strong> ({{ passwordChangeUser.username }})
            </div>
            
            <form #passwordForm="ngForm">
              <div class="mb-3">
                <label for="newPassword" class="form-label">New Password *</label>
                <input 
                  type="password" 
                  class="form-control" 
                  id="newPassword"
                  [(ngModel)]="newPassword"
                  name="newPassword"
                  minlength="6"
                  required
                  placeholder="Enter new password (min 6 characters)"
                >
                <div class="form-text">Password must be at least 6 characters long</div>
              </div>
              
              <div class="mb-3">
                <label for="confirmPassword" class="form-label">Confirm Password *</label>
                <input 
                  type="password" 
                  class="form-control" 
                  id="confirmPassword"
                  [(ngModel)]="confirmPassword"
                  name="confirmPassword"
                  required
                  placeholder="Confirm new password"
                >
              </div>
              
              <div *ngIf="passwordChangeError" class="alert alert-danger">
                <i class="bi bi-exclamation-triangle me-2"></i>{{ passwordChangeError }}
              </div>
              
              <div *ngIf="passwordChangeSuccess" class="alert alert-success">
                <i class="bi bi-check-circle me-2"></i>{{ passwordChangeSuccess }}
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button 
              type="button" 
              class="btn btn-info" 
              (click)="confirmPasswordChange()"
              [disabled]="isLoading || !isPasswordFormValid()"
            >
              <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
              <i *ngIf="!isLoading" class="bi bi-key me-1"></i>
              Change Password
            </button>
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
      transform: translateY(-2px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
    }

    .btn {
      border-radius: 10px;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn:hover {
      transform: translateY(-1px);
    }

    .form-control, .form-select {
      border-radius: 10px;
      border: 1px solid #dee2e6;
    }

    .form-control:focus, .form-select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .table {
      border-radius: 10px;
      overflow: hidden;
    }

    .badge {
      font-size: 0.75rem;
      padding: 0.35rem 0.65rem;
    }

    .pagination .page-link {
      border-radius: 8px;
      margin: 0 2px;
      border: none;
      color: #667eea;
      font-weight: 600;
    }

    .pagination .page-item.active .page-link {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-color: #667eea;
    }

    .modal-content {
      border-radius: 15px;
      border: none;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      border-radius: 15px 15px 0 0;
    }

    .table-success {
      background-color: rgba(25, 135, 84, 0.1) !important;
    }

    .avatar-sm img {
      object-fit: cover;
    }

    .btn-group-sm > .btn {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
    }
  `]
})
export class AdminUserManagementComponent implements OnInit {
  users: User[] = [];
  selectedUserDetails: UserDetails | null = null;
  editingUser: User | null = null;
  passwordChangeUser: User | null = null;
  
  // Search and filtering
  searchTerm = '';
  statusFilter = '';
  perPage = 20;
  
  // Pagination
  pagination: Pagination = {
    current_page: 1,
    per_page: 20,
    total: 0,
    total_pages: 0
  };
  
  // Loading states
  loading = false;
  isLoading = false;
  
  // Password change form
  newPassword = '';
  confirmPassword = '';
  passwordChangeError = '';
  passwordChangeSuccess = '';
  
  // Debounce timer
  private searchTimeout: any;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    
    const params = new URLSearchParams({
      page: this.pagination.current_page.toString(),
      limit: this.perPage.toString(),
      search: this.searchTerm,
      status: this.statusFilter
    });

    this.http.get<{success: boolean, data: {users: User[], pagination: Pagination}}>
      (`${environment.apiUrl}/admin/users/all?${params}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.users = response.data.users;
          this.pagination = response.data.pagination;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.loading = false;
      }
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.pagination.current_page = 1;
      this.loadUsers();
    }, 500);
  }

  onFilterChange(): void {
    this.pagination.current_page = 1;
    this.loadUsers();
  }

  onPerPageChange(): void {
    this.pagination.current_page = 1;
    this.loadUsers();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.perPage = 20;
    this.pagination.current_page = 1;
    this.loadUsers();
  }

  goToPage(page: number): void {
    this.pagination.current_page = page;
    this.loadUsers();
  }

  getVisiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.pagination.current_page - Math.floor(maxVisible / 2));
    let end = Math.min(this.pagination.total_pages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getStartIndex(): number {
    return (this.pagination.current_page - 1) * this.pagination.per_page + 1;
  }

  getEndIndex(): number {
    return Math.min(
      this.pagination.current_page * this.pagination.per_page,
      this.pagination.total
    );
  }

  getUserAvatar(name: string): string {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=ffffff`;
  }

  viewUser(user: User): void {
    this.http.get<{success: boolean, data: UserDetails}>
      (`${environment.apiUrl}/admin/users/${user.id}/details`).subscribe({
      next: (response) => {
        if (response.success) {
          this.selectedUserDetails = response.data;
          const modal = new (window as any).bootstrap.Modal(document.getElementById('userDetailsModal'));
          modal.show();
        }
      },
      error: (error) => {
        console.error('Error loading user details:', error);
      }
    });
  }

  editUser(user: User | undefined): void {
    if (!user) return;
    
    this.editingUser = { ...user };
    const modal = new (window as any).bootstrap.Modal(document.getElementById('editUserModal'));
    modal.show();
  }

  saveUser(): void {
    if (!this.editingUser) return;
    
    this.isLoading = true;
    
    this.http.put<{success: boolean, message: string}>
      (`${environment.apiUrl}/admin/users/${this.editingUser.id}`, this.editingUser).subscribe({
      next: (response) => {
        if (response.success) {
          // Close modal
          const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
          modal.hide();
          
          // Reload users
          this.loadUsers();
          
          // Show success message
          alert('User updated successfully!');
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error updating user:', error);
        alert('Error updating user: ' + (error.error?.message || 'Unknown error'));
        this.isLoading = false;
      }
    });
  }

  loginAsUser(user: User): void {
    if (confirm(`Are you sure you want to login as ${user.name}? You will be redirected to their dashboard.`)) {
      console.log('Attempting to login as user:', user);
      console.log('API URL:', `${environment.apiUrl}/admin/users/${user.id}/login-as`);
      
      this.http.post<{success: boolean, data: {token: string, user: any}}>
        (`${environment.apiUrl}/admin/users/${user.id}/login-as`, {}).subscribe({
        next: (response) => {
          console.log('Login as user response:', response);
          if (response.success) {
            console.log('Setting token and user in auth service');
            console.log('New token:', response.data.token);
            console.log('New user:', response.data.user);
            
            // Update auth service with new user token
            this.authService.setToken(response.data.token);
            this.authService.setUser(response.data.user);
            
            console.log('Token stored in localStorage:', localStorage.getItem('authToken'));
            console.log('User stored in localStorage:', localStorage.getItem('currentUser'));
            console.log('Is authenticated check:', this.authService.isAuthenticated());
            
            // Add flag to localStorage to indicate admin login in progress
            localStorage.setItem('adminLoginInProgress', 'true');
            
            // Add a small delay to ensure authentication state is fully updated
            setTimeout(() => {
              console.log('Final authentication check before redirect:', this.authService.isAuthenticated());
              console.log('Current user before redirect:', this.authService.getCurrentUser());
              
              // Use window.location to force a complete page refresh with new context
              console.log('Redirecting to dashboard...');
              window.location.href = '/dashboard';
            }, 100);
            
          } else {
            console.error('Response indicates failure:', response);
            alert('Failed to login as user: ' + (response as any).message);
          }
        },
        error: (error) => {
          console.error('Error logging in as user:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.error);
          
          if (error.status === 0) {
            alert('Network error: Unable to connect to server. Please check if the backend is running.');
          } else if (error.status === 401) {
            alert('Authentication error: You are not authorized to perform this action.');
          } else if (error.status === 404) {
            alert('User not found or not accessible for login.');
          } else {
            alert('Error logging in as user: ' + (error.error?.message || `HTTP ${error.status}: ${error.statusText}`));
          }
        }
      });
    }
  }

  // Password change functionality
  changePassword(user: User): void {
    this.passwordChangeUser = user;
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordChangeError = '';
    this.passwordChangeSuccess = '';
    
    const modal = new (window as any).bootstrap.Modal(document.getElementById('changePasswordModal'));
    modal.show();
  }

  isPasswordFormValid(): boolean {
    return this.newPassword.length >= 6 && 
           this.confirmPassword.length >= 6 && 
           this.newPassword === this.confirmPassword;
  }

  confirmPasswordChange(): void {
    if (!this.passwordChangeUser) return;
    
    // Reset messages
    this.passwordChangeError = '';
    this.passwordChangeSuccess = '';
    
    // Validate passwords
    if (this.newPassword.length < 6) {
      this.passwordChangeError = 'Password must be at least 6 characters long';
      return;
    }
    
    if (this.newPassword !== this.confirmPassword) {
      this.passwordChangeError = 'Passwords do not match';
      return;
    }
    
    this.isLoading = true;
    
    this.http.post<{success: boolean, message: string, data?: any}>
      (`${environment.apiUrl}/admin/users/${this.passwordChangeUser.id}/change-password`, {
        newPassword: this.newPassword
      }).subscribe({
      next: (response) => {
        if (response.success) {
          this.passwordChangeSuccess = response.message;
          console.log('Password changed successfully:', response.data);
          
          // Close modal after 2 seconds
          setTimeout(() => {
            const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('changePasswordModal'));
            modal.hide();
            this.passwordChangeSuccess = '';
          }, 2000);
        } else {
          this.passwordChangeError = response.message || 'Failed to change password';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error changing password:', error);
        this.passwordChangeError = error.error?.message || 'Failed to change password';
        this.isLoading = false;
      }
    });
  }

}
