import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NetworkService, NetworkData, NetworkMember, NetworkStats } from '../services/network.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-network',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 class="display-4 text-white mb-2">🌐 My TeamWork</h1>
              <p class="lead text-white-75">View your helping TeamWork structure and team volenteers</p>
            </div>
            <button class="btn btn-primary" routerLink="/dashboard">
              <i class="bi bi-arrow-left me-2"></i>Back to Dashboard
            </button>
          </div>

          <!-- Loading State -->
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-white">Loading your network data...</p>
          </div>

          <!-- Network Stats -->
          <div *ngIf="!loading && networkStats" class="row g-4 mb-5">
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-primary">{{ networkStats?.directReferrals || 0 }}</h3>
                  <p class="mb-0">Direct Referrals</p>
                </div>
              </div>
            </div>
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-success">{{ networkStats?.totalTeamSize || 0 }}</h3>
                  <p class="mb-0">Total Team Size</p>
                </div>
              </div>
            </div>
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-info">Level {{ networkStats?.currentLevel || 0 }}</h3>
                  <p class="mb-0">Current Level</p>
                </div>
              </div>
            </div>
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-success">{{ getActiveUsersCount() }}</h3>
                  <p class="mb-0">Active Volenteers</p>
                </div>
              </div>
            </div>
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-warning">{{ getInactiveUsersCount() }}</h3>
                  <p class="mb-0">Inactive Volenteers</p>
                </div>
              </div>
            </div>
            <div class="col-md-2 col-sm-6">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-warning">₹{{ networkStats?.teamEarnings || 0 }}</h3>
                  <p class="mb-0">Team Helps</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Upline Information -->
          <div *ngIf="!loading && networkData?.upline" class="row mb-4">
            <div class="col-12">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">👆 Your Upline</h5>
                </div>
                <div class="card-body">
                  <div class="d-flex align-items-center">
                    <div class="flex-shrink-0">
                      <div class="avatar-placeholder">
                        <i class="bi bi-person-fill"></i>
                      </div>
                    </div>
                    <div class="flex-grow-1 ms-3">
                      <h6 class="mb-1">{{ networkData?.upline?.name || 'Unknown' }}</h6>
                      <p class="text-muted mb-0">Username: {{ networkData?.upline?.username || 'Unknown' }}</p>
                      <small class="text-muted">Level: {{ networkData?.upline?.level || 0 }}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Network Structure -->
          <div class="row">
            <div class="col-12">
              <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h5 class="mb-0">TeamWork Structure</h5>
                  <div class="d-flex align-items-center gap-3">
                    <!-- Level Filter -->
                    <select class="form-select form-select-sm" style="width: auto;" [(ngModel)]="selectedLevel" (change)="filterByLevel()">
                      <option value="">All Levels</option>
                      <option value="1">Level 1</option>
                      <option value="2">Level 2</option>
                      <option value="3">Level 3</option>
                      <option value="4">Level 4</option>
                      <option value="5">Level 5</option>
                    </select>
                    <!-- Items per page -->
                    <select class="form-select form-select-sm" style="width: auto;" [(ngModel)]="itemsPerPage" (change)="onItemsPerPageChange()">
                      <option value="10">10 per page</option>
                      <option value="25">25 per page</option>
                      <option value="50">50 per page</option>
                      <option value="100">100 per page</option>
                    </select>
                  </div>
                </div>
                <div class="card-body">
                  <div *ngIf="!loading && hasDownline">
                    <!-- Network Summary -->
                    <div class="row mb-3">
                      <div class="col-12">
                        <div class="alert alert-info">
                          <strong>Showing {{ paginatedDownline.length }} of {{ totalFilteredMembers }} volenteers</strong>
                          <span *ngIf="selectedLevel" class="ms-2">(Level {{ selectedLevel }})</span>
                        </div>
                      </div>
                    </div>

                    <div class="table-responsive">
                      <table class="table table-hover">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Username</th>
                            <th>Level</th>
                            <th>Active</th>
                            <th>Joined Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr *ngFor="let member of paginatedDownline">
                            <td>
                              <span class="clickable-name" (click)="showUserProfile(member)">
                                {{ member?.name || 'Unknown' }}
                              </span>
                            </td>
                            <td>
                              <span class="badge bg-primary clickable-username" (click)="showUserProfile(member)">
                                {{ member?.username || 'Unknown' }}
                              </span>
                            </td>
                            <td>
                              <span class="badge bg-info">Level {{ member?.level || 0 }}</span>
                            </td>
                            <td>
                              <span class="badge" 
                                    [class.bg-success]="member?.is_active === 1" 
                                    [class.bg-warning]="member?.is_active === 0">
                                {{ member?.is_active === 1 ? 'Active' : 'Inactive' }}
                              </span>
                            </td>
                            <td>{{ member?.created_at | date:'short' }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <!-- Pagination -->
                    <div *ngIf="totalPages > 1" class="d-flex justify-content-between align-items-center mt-4">
                      <div class="text-muted">
                        Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ totalFilteredMembers }} members
                      </div>
                      <nav aria-label="Network pagination">
                        <ul class="pagination pagination-sm mb-0">
                          <!-- First Page -->
                          <li class="page-item" [class.disabled]="currentPage === 1">
                            <button class="page-link" (click)="goToPage(1)" [disabled]="currentPage === 1">
                              <i class="bi bi-chevron-double-left"></i>
                            </button>
                          </li>
                          
                          <!-- Previous Page -->
                          <li class="page-item" [class.disabled]="currentPage === 1">
                            <button class="page-link" (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 1">
                              <i class="bi bi-chevron-left"></i>
                            </button>
                          </li>
                          
                          <!-- Page Numbers -->
                          <li *ngFor="let page of visiblePages" class="page-item" [class.active]="page === currentPage">
                            <button class="page-link" (click)="goToPage(page)">{{ page }}</button>
                          </li>
                          
                          <!-- Next Page -->
                          <li class="page-item" [class.disabled]="currentPage === totalPages">
                            <button class="page-link" (click)="goToPage(currentPage + 1)" [disabled]="currentPage === totalPages">
                              <i class="bi bi-chevron-right"></i>
                            </button>
                          </li>
                          
                          <!-- Last Page -->
                          <li class="page-item" [class.disabled]="currentPage === totalPages">
                            <button class="page-link" (click)="goToPage(totalPages)" [disabled]="currentPage === totalPages">
                              <i class="bi bi-chevron-double-right"></i>
                            </button>
                          </li>
                        </ul>
                      </nav>
                    </div>
                  </div>
                  
                  <div *ngIf="!loading && !hasDownline" class="text-center py-5">
                    <i class="bi bi-people display-1 text-muted"></i>
                    <h4 class="mt-3">No Network Members Yet</h4>
                    <p class="text-muted">Start building your network by inviting people to join under you.</p>
                    <button class="btn btn-primary" (click)="copyReferralLink()">
                      <i class="bi bi-share me-2"></i>Share Referral Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Referral Link -->
          <div class="row mt-4">
            <div class="col-12">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Your Referral Link</h5>
                </div>
                <div class="card-body">
                  <div class="input-group">
                    <input 
                      type="text" 
                      class="form-control" 
                      [value]="referralLink" 
                      readonly
                    >
                    <button class="btn btn-outline-primary" type="button" (click)="copyReferralLink()">
                      <i class="bi bi-copy me-2"></i>Copy
                    </button>
                  </div>
                  <small class="text-muted mt-2 d-block">
                    Share this link with others to build your Team
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Profile Modal -->
    <div class="modal fade" id="userProfileModal" tabindex="-1" aria-labelledby="userProfileModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="userProfileModalLabel">
              <i class="bi bi-person-circle me-2"></i>User Profile
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" *ngIf="selectedUser">
            <div class="row">
              <div class="col-12 text-center mb-4">
                <div class="user-avatar">
                  <i class="bi bi-person-fill"></i>
                </div>
                <h4 class="mt-3 mb-1">{{ selectedUser.name }}</h4>
                <p class="text-muted mb-0">{{ selectedUser.username }}</p>
              </div>
            </div>
            
            <div class="row">
              <div class="col-12">
                <div class="profile-info-card">
                  <div class="info-icon">
                    <i class="bi bi-calendar-check"></i>
                  </div>
                  <div class="info-content">
                    <h6 class="mb-1">Joined Date</h6>
                    <p class="mb-0 text-success">{{ selectedUser.created_at | date:'mediumDate' }}</p>
                  </div>
                </div>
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

    .form-control, .form-select {
      border-radius: 10px;
      border: 1px solid #dee2e6;
    }

    .form-control:focus, .form-select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .avatar-placeholder {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
    }

    .table {
      border-radius: 10px;
      overflow: hidden;
    }

    .table th {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      font-weight: 600;
    }

    .badge {
      font-size: 0.8rem;
      padding: 0.5rem 0.75rem;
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

    .pagination .page-item.disabled .page-link {
      color: #6c757d;
      background-color: transparent;
    }

    .alert-info {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
      border: 1px solid rgba(102, 126, 234, 0.2);
      color: #667eea;
    }

    .clickable-name, .clickable-username {
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .clickable-name:hover {
      color: #667eea;
      text-decoration: underline;
    }

    .clickable-username:hover {
      transform: scale(1.05);
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
    }

    .user-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2.5rem;
      margin: 0 auto;
    }

    .profile-info-card {
      display: flex;
      align-items: center;
      padding: 1rem;
      background: rgba(102, 126, 234, 0.05);
      border-radius: 10px;
      border: 1px solid rgba(102, 126, 234, 0.1);
    }

    .info-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.2rem;
      margin-right: 1rem;
    }

    .info-content h6 {
      font-size: 0.8rem;
      color: #6c757d;
      margin-bottom: 0.25rem;
    }

    .info-content p {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0;
    }

    .modal-content {
      border-radius: 15px;
      border: none;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 15px 15px 0 0;
    }

    .modal-header .btn-close {
      filter: invert(1);
    }
  `]
})
export class NetworkComponent implements OnInit {
  loading = true;
  networkData: NetworkData | null = null;
  networkStats: NetworkStats | null = null;
  referralLink = '';

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 25;
  selectedLevel = '';
  filteredDownline: NetworkMember[] = [];
  paginatedDownline: NetworkMember[] = [];

  // User profile modal
  selectedUser: NetworkMember | null = null;

  constructor(
    private networkService: NetworkService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadNetworkData();
    this.referralLink = this.networkService.getReferralLink();
  }

  loadNetworkData(): void {
    const userId = this.networkService.getCurrentUserId();
    if (!userId) {
      this.notificationService.show({
        type: 'error',
        message: 'User not authenticated',
        duration: 3000
      });
      this.loading = false;
      return;
    }

    this.networkService.getUserNetwork(userId).subscribe({
      next: (response) => {
        if (response.success) {
          this.networkData = response.data;
          this.networkStats = this.networkService.calculateNetworkStats(response.data.downline);
          this.filteredDownline = [...response.data.downline];
          this.updatePagination();
          console.log('✅ Network data loaded:', this.networkData);
        } else {
          console.error('❌ Failed to load network data');
          this.notificationService.show({
            type: 'error',
            message: 'Failed to load network data',
            duration: 3000
          });
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Network data error:', error);
        this.notificationService.show({
          type: 'error',
          message: 'Error loading network data',
          duration: 3000
        });
        this.loading = false;
      }
    });
  }

  get downlineLength(): number {
    return this.networkData?.downline?.length || 0;
  }

  get hasDownline(): boolean {
    return this.downlineLength > 0;
  }

  get totalFilteredMembers(): number {
    return this.filteredDownline.length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalFilteredMembers / this.itemsPerPage);
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.itemsPerPage;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.itemsPerPage, this.totalFilteredMembers);
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  filterByLevel(): void {
    if (!this.selectedLevel) {
      this.filteredDownline = [...(this.networkData?.downline || [])];
    } else {
      this.filteredDownline = (this.networkData?.downline || []).filter(
        member => member.level === parseInt(this.selectedLevel)
      );
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  updatePagination(): void {
    const start = this.startIndex;
    const end = this.endIndex;
    this.paginatedDownline = this.filteredDownline.slice(start, end);
  }

  showUserProfile(user: NetworkMember): void {
    this.selectedUser = user;
    // Use Bootstrap modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('userProfileModal'));
    modal.show();
  }



  copyReferralLink(): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(this.referralLink).then(() => {
        this.notificationService.show({
          type: 'success',
          message: 'Referral link copied to clipboard!',
          duration: 3000
        });
      }).catch(err => {
        console.error('Failed to copy referral link:', err);
        this.notificationService.show({
          type: 'error',
          message: 'Failed to copy referral link',
          duration: 3000
        });
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = this.referralLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      this.notificationService.show({
        type: 'success',
        message: 'Referral link copied to clipboard!',
        duration: 3000
      });
    }
  }

  // Helper methods for active status
  getActiveUsersCount(): number {
    return this.filteredDownline.filter(member => member.is_active === 1).length;
  }

  getInactiveUsersCount(): number {
    return this.filteredDownline.filter(member => member.is_active === 0).length;
  }

  getActivePercentage(): number {
    const total = this.filteredDownline.length;
    if (total === 0) return 0;
    return Math.round((this.getActiveUsersCount() / total) * 100);
  }
} 