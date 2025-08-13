import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-dashboard">
      <!-- Header -->
      <div class="bg-white shadow-sm border-bottom">
        <div class="container-fluid">
          <div class="row align-items-center py-3">
            <div class="col">
              <h1 class="h3 mb-0 text-gradient">Admin Dashboard</h1>
              <p class="text-muted mb-0">Welcome back, {{ currentUser?.name }}</p>
            </div>
            <div class="col-auto">
              <div class="d-flex align-items-center">
                <div class="dropdown">
                  <button class="btn btn-link text-decoration-none dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <img [src]="currentUser?.avatar" alt="Avatar" class="rounded-circle me-2" width="32" height="32">
                    {{ currentUser?.name }}
                  </button>
                  <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="#"><i class="bi bi-person me-2"></i>Profile</a></li>
                    <li><a class="dropdown-item" href="#"><i class="bi bi-gear me-2"></i>Settings</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" (click)="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="container-fluid py-4">
        <!-- Statistics Cards -->
        <div class="row g-4 mb-4">
          <div class="col-xl-3 col-md-6">
            <div class="card card-custom h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0">
                    <div class="bg-primary bg-opacity-10 rounded-circle p-3">
                      <i class="bi bi-people-fill text-primary fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Total Users</h6>
                    <h3 class="mb-0 fw-bold">{{ stats.totalUsers }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> +12% from last month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="card card-custom h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0">
                    <div class="bg-success bg-opacity-10 rounded-circle p-3">
                      <i class="bi bi-envelope-fill text-success fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Messages</h6>
                    <h3 class="mb-0 fw-bold">{{ stats.totalMessages }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> +8% from last month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="card card-custom h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0">
                    <div class="bg-warning bg-opacity-10 rounded-circle p-3">
                      <i class="bi bi-graph-up text-warning fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Revenue</h6>
                    <h3 class="mb-0 fw-bold">{{ stats.revenue }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> +15% from last month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="card card-custom h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0">
                    <div class="bg-info bg-opacity-10 rounded-circle p-3">
                      <i class="bi bi-eye-fill text-info fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Page Views</h6>
                    <h3 class="mb-0 fw-bold">{{ stats.pageViews }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> +22% from last month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="row g-4">
          <!-- Recent Activity -->
          <div class="col-lg-8">
            <div class="card card-custom">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-activity me-2"></i>
                  Recent Activity
                </h5>
              </div>
              <div class="card-body">
                <div class="timeline">
                  <div class="timeline-item" *ngFor="let activity of recentActivity; let i = index">
                    <div class="timeline-marker" [class]="activity.type"></div>
                    <div class="timeline-content">
                      <div class="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 class="mb-1">{{ activity.title }}</h6>
                          <p class="text-muted mb-0">{{ activity.description }}</p>
                        </div>
                        <small class="text-muted">{{ activity.time }}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="col-lg-4">
            <div class="card card-custom">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-lightning me-2"></i>
                  Quick Actions
                </h5>
              </div>
              <div class="card-body">
                <div class="d-grid gap-2">
                  <a routerLink="/admin/users" class="btn btn-outline-primary">
                    <i class="bi bi-people me-2"></i>
                    User Management
                  </a>
                  <a routerLink="/admin/kyc" class="btn btn-outline-warning">
                    <i class="bi bi-shield-check me-2"></i>
                    KYC Management
                  </a>
                  <a routerLink="/admin/epins" class="btn btn-outline-success">
                    <i class="bi bi-ticket-perforated me-2"></i>
                    E-PIN Management
                  </a>
                  <a routerLink="/admin/company-payments" class="btn btn-outline-info">
                    <i class="bi bi-credit-card me-2"></i>
                    Company Payments
                  </a>
                </div>
              </div>
            </div>

            <!-- System Status -->
            <div class="card card-custom mt-4">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-server me-2"></i>
                  System Status
                </h5>
              </div>
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span>Server Status</span>
                  <span class="badge bg-success">Online</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span>Database</span>
                  <span class="badge bg-success">Connected</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span>API Services</span>
                  <span class="badge bg-success">Running</span>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <span>SSL Certificate</span>
                  <span class="badge bg-success">Valid</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      background: #f8f9fa;
      min-height: 100vh;
    }
    
    .text-gradient {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .timeline {
      position: relative;
      padding-left: 2rem;
    }
    
    .timeline-item {
      position: relative;
      padding-bottom: 1.5rem;
    }
    
    .timeline-marker {
      position: absolute;
      left: -2rem;
      top: 0.25rem;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 0 0 2px var(--bs-primary);
    }
    
    .timeline-marker.success {
      box-shadow: 0 0 0 2px var(--bs-success);
    }
    
    .timeline-marker.warning {
      box-shadow: 0 0 0 2px var(--bs-warning);
    }
    
    .timeline-marker.info {
      box-shadow: 0 0 0 2px var(--bs-info);
    }
    
    .timeline-item:not(:last-child)::after {
      content: '';
      position: absolute;
      left: -1.4rem;
      top: 1rem;
      width: 2px;
      height: calc(100% - 0.5rem);
      background: #e9ecef;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  currentUser: User | null = null;
  
  stats = {
    totalUsers: 1247,
    totalMessages: 89,
    revenue: '$45,230',
    pageViews: '12,847'
  };

  recentActivity = [
    {
      type: 'success',
      title: 'New user registered',
      description: 'John Doe created a new account',
      time: '2 minutes ago'
    },
    {
      type: 'info',
      title: 'System backup completed',
      description: 'Daily backup completed successfully',
      time: '1 hour ago'
    },
    {
      type: 'warning',
      title: 'High server load',
      description: 'Server load reached 85%',
      time: '3 hours ago'
    },
    {
      type: 'success',
      title: 'Payment received',
      description: 'Payment of $299 received from user #1234',
      time: '5 hours ago'
    },
    {
      type: 'info',
      title: 'Database maintenance',
      description: 'Scheduled maintenance completed',
      time: '1 day ago'
    }
  ];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  logout(): void {
    this.authService.logout();
  }
} 