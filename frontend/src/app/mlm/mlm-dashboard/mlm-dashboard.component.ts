import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';

interface LevelInfo {
  level: number;
  peopleRequired: number;
  peopleAchieved: number;
  earningsPerPerson: number;
  totalEarnings: number;
  earningsAchieved: number;
  isCompleted: boolean;
  progressPercentage: number;
}

interface MatrixNode {
  id: number;
  username: string;
  name: string;
  level: number;
  isActive: boolean;
  children: MatrixNode[];
}

@Component({
  selector: 'app-mlm-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mlm-dashboard">
      <!-- Header -->
      <div class="bg-white shadow-sm border-bottom">
        <div class="container-fluid">
          <div class="row align-items-center py-3">
            <div class="col">
              <h1 class="h3 mb-0 text-gradient">Network Dashboard</h1>
              <p class="text-muted mb-0">Welcome back, {{ currentUser?.name }} ({{ userProfile?.username }})</p>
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
        <!-- User Stats -->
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
                    <h6 class="card-title text-muted mb-1">Total Downline</h6>
                    <h3 class="mb-0 fw-bold">{{ totalDownline }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> +{{ newMembers }} this month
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
                      <i class="bi bi-cash-stack text-success fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Total Earnings</h6>
                    <h3 class="mb-0 fw-bold">₹{{ totalEarnings | number }}</h3>
                    <small class="text-success">
                      <i class="bi bi-arrow-up"></i> ₹{{ monthlyEarnings | number }} this month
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
                      <i class="bi bi-trophy text-warning fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Current Level</h6>
                    <h3 class="mb-0 fw-bold">Level {{ currentLevel }}</h3>
                    <small class="text-info">
                      <i class="bi bi-star"></i> {{ levelsCompleted }}/5 completed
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
                      <i class="bi bi-graph-up text-info fs-4"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="card-title text-muted mb-1">Pending Payments</h6>
                    <h3 class="mb-0 fw-bold">₹{{ pendingPayments | number }}</h3>
                    <small class="text-warning">
                      <i class="bi bi-clock"></i> {{ pendingInstallments }} installments
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="row g-4">
          <!-- Level Progress -->
          <div class="col-lg-8">
            <div class="card card-custom">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-layers me-2"></i>
                  Level Progress
                </h5>
              </div>
              <div class="card-body">
                <div class="level-progress">
                  <div class="level-item" *ngFor="let level of levels">
                    <div class="level-header">
                      <div class="d-flex justify-content-between align-items-center">
                        <h6 class="mb-0">Level {{ level.level }}</h6>
                        <span class="badge" [class]="level.isCompleted ? 'bg-success' : 'bg-secondary'">
                          {{ level.isCompleted ? 'Completed' : 'In Progress' }}
                        </span>
                      </div>
                      <div class="level-details mt-2">
                        <div class="row">
                          <div class="col-md-6">
                            <small class="text-muted">People: {{ level.peopleAchieved }}/{{ level.peopleRequired }}</small>
                            <div class="progress mt-1" style="height: 6px;">
                              <div class="progress-bar" [style.width.%]="(level.peopleAchieved / level.peopleRequired) * 100"></div>
                            </div>
                          </div>
                          <div class="col-md-6">
                            <small class="text-muted">Earnings: ₹{{ level.earningsAchieved | number }}/₹{{ level.totalEarnings | number }}</small>
                            <div class="progress mt-1" style="height: 6px;">
                              <div class="progress-bar bg-success" [style.width.%]="(level.earningsAchieved / level.totalEarnings) * 100"></div>
                            </div>
                          </div>
                        </div>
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
                  <button class="btn btn-outline-primary">
                    <i class="bi bi-person-plus me-2"></i>
                    Invite New Member
                  </button>
                  <button class="btn btn-outline-success">
                    <i class="bi bi-share me-2"></i>
                    Share Referral Link
                  </button>
                  <button class="btn btn-outline-warning">
                    <i class="bi bi-cash me-2"></i>
                    Request Payment
                  </button>
                  <button class="btn btn-outline-info">
                    <i class="bi bi-graph-up me-2"></i>
                    View Matrix
                  </button>
                </div>
              </div>
            </div>

            <!-- Recent Transactions -->
            <div class="card card-custom mt-4">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-clock-history me-2"></i>
                  Recent Transactions
                </h5>
              </div>
              <div class="card-body">
                <div class="transaction-item d-flex align-items-start mb-3" *ngFor="let transaction of recentTransactions">
                  <div class="flex-shrink-0">
                    <div class="bg-success bg-opacity-10 rounded-circle p-2">
                      <i class="bi bi-arrow-down-circle text-success"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1 ms-3">
                    <h6 class="mb-1">{{ transaction.description }}</h6>
                    <p class="text-muted mb-0 small">₹{{ transaction.amount | number }}</p>
                    <small class="text-muted">{{ transaction.date }}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Matrix Visualization -->
        <div class="row mt-4">
          <div class="col-12">
            <div class="card card-custom">
              <div class="card-header bg-transparent border-bottom">
                <h5 class="card-title mb-0">
                  <i class="bi bi-diagram-3 me-2"></i>
                  Your Network Structure
                </h5>
              </div>
              <div class="card-body">
                <div class="matrix-container">
                  <div class="matrix-level" *ngFor="let level of matrixLevels; let i = index">
                    <div class="level-label">Level {{ i + 1 }}</div>
                    <div class="matrix-nodes">
                      <div class="matrix-node" 
                           *ngFor="let node of level" 
                           [class.active]="node.isActive"
                           [class.empty]="!node.isActive">
                        <div class="node-content">
                          <div class="node-avatar">
                            <i class="bi bi-person"></i>
                          </div>
                          <div class="node-info" *ngIf="node.isActive">
                            <small class="node-name">{{ node.name }}</small>
                            <small class="node-username">{{ node.username }}</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mlm-dashboard {
      background: #f8f9fa;
      min-height: 100vh;
    }
    
    .text-gradient {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .level-progress {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .level-item {
      border: 1px solid #e9ecef;
      border-radius: 10px;
      padding: 1rem;
      background: white;
    }
    
    .level-header h6 {
      color: var(--bs-primary);
      font-weight: 600;
    }
    
    .transaction-item:not(:last-child) {
      border-bottom: 1px solid #f1f3f4;
      padding-bottom: 1rem;
    }
    
    .matrix-container {
      overflow-x: auto;
    }
    
    .matrix-level {
      display: flex;
      align-items: center;
      margin-bottom: 2rem;
    }
    
    .level-label {
      width: 80px;
      font-weight: 600;
      color: var(--bs-primary);
    }
    
    .matrix-nodes {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
    
    .matrix-node {
      width: 80px;
      height: 80px;
      border: 2px solid #e9ecef;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
      transition: all 0.3s ease;
    }
    
    .matrix-node.active {
      border-color: var(--bs-success);
      background: var(--bs-success);
      color: white;
    }
    
    .matrix-node.empty {
      border-style: dashed;
      color: #6c757d;
    }
    
    .node-content {
      text-align: center;
    }
    
    .node-avatar {
      font-size: 1.5rem;
      margin-bottom: 0.25rem;
    }
    
    .node-info {
      font-size: 0.7rem;
    }
    
    .node-name {
      display: block;
      font-weight: 600;
    }
    
    .node-username {
      display: block;
      opacity: 0.8;
    }
  `]
})
export class MlmDashboardComponent implements OnInit {
  currentUser: User | null = null;
  userProfile: any = null;
  
  // Stats
  totalDownline = 0;
  newMembers = 0;
  totalEarnings = 0;
  monthlyEarnings = 0;
  currentLevel = 0;
  levelsCompleted = 0;
  pendingPayments = 0;
  pendingInstallments = 0;

  // Level progress
  levels: LevelInfo[] = [
    {
      level: 1,
      peopleRequired: 3,
      peopleAchieved: 2,
      earningsPerPerson: 200,
      totalEarnings: 600,
      earningsAchieved: 400,
      isCompleted: false,
      progressPercentage: 66.67
    },
    {
      level: 2,
      peopleRequired: 9,
      peopleAchieved: 6,
      earningsPerPerson: 300,
      totalEarnings: 2700,
      earningsAchieved: 1800,
      isCompleted: false,
      progressPercentage: 66.67
    },
    {
      level: 3,
      peopleRequired: 27,
      peopleAchieved: 15,
      earningsPerPerson: 1500,
      totalEarnings: 40500,
      earningsAchieved: 22500,
      isCompleted: false,
      progressPercentage: 55.56
    },
    {
      level: 4,
      peopleRequired: 81,
      peopleAchieved: 0,
      earningsPerPerson: 15000,
      totalEarnings: 1215000,
      earningsAchieved: 0,
      isCompleted: false,
      progressPercentage: 0
    },
    {
      level: 5,
      peopleRequired: 243,
      peopleAchieved: 0,
      earningsPerPerson: 55500,
      totalEarnings: 13486500,
      earningsAchieved: 0,
      isCompleted: false,
      progressPercentage: 0
    }
  ];

  // Matrix data
  matrixLevels: MatrixNode[][] = [
    // Level 1 - 3 positions
    [
      { id: 1, username: 'H12345678', name: 'John Doe', level: 1, isActive: true, children: [] },
      { id: 2, username: 'H87654321', name: 'Jane Smith', level: 1, isActive: true, children: [] },
      { id: 0, username: '', name: '', level: 1, isActive: false, children: [] }
    ],
    // Level 2 - 9 positions
    [
      { id: 3, username: 'H11111111', name: 'User 3', level: 2, isActive: true, children: [] },
      { id: 4, username: 'H22222222', name: 'User 4', level: 2, isActive: true, children: [] },
      { id: 5, username: 'H33333333', name: 'User 5', level: 2, isActive: true, children: [] },
      { id: 6, username: 'H44444444', name: 'User 6', level: 2, isActive: true, children: [] },
      { id: 7, username: 'H55555555', name: 'User 7', level: 2, isActive: true, children: [] },
      { id: 8, username: 'H66666666', name: 'User 8', level: 2, isActive: true, children: [] },
      { id: 0, username: '', name: '', level: 2, isActive: false, children: [] },
      { id: 0, username: '', name: '', level: 2, isActive: false, children: [] },
      { id: 0, username: '', name: '', level: 2, isActive: false, children: [] }
    ]
  ];

  // Recent transactions
  recentTransactions = [
    { description: 'Level 1 Commission', amount: 200, date: '2 hours ago' },
    { description: 'Level 2 Commission', amount: 300, date: '1 day ago' },
    { description: 'Level 1 Commission', amount: 200, date: '2 days ago' },
    { description: 'Level 3 Commission', amount: 1500, date: '1 week ago' }
  ];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUserProfile();
    this.calculateStats();
  }

  loadUserProfile(): void {
    // Mock data - replace with API call
    this.userProfile = {
      username: 'H12345678',
      upi_id: 'user@paytm',
      phone: '9876543210',
      current_level: 3,
      total_earnings: 24700,
      total_paid: 15000
    };
  }

  calculateStats(): void {
    this.totalDownline = this.levels.reduce((sum, level) => sum + level.peopleAchieved, 0);
    this.newMembers = 5; // Mock data
    this.totalEarnings = this.levels.reduce((sum, level) => sum + level.earningsAchieved, 0);
    this.monthlyEarnings = 5000; // Mock data
    this.currentLevel = this.userProfile?.current_level || 0;
    this.levelsCompleted = this.levels.filter(level => level.isCompleted).length;
    this.pendingPayments = 15000; // Mock data
    this.pendingInstallments = 10; // Mock data
  }

  logout(): void {
    this.authService.logout();
  }
} 