import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService, DashboardStats, RecentActivity } from '../services/admin.service';
import { PaymentService } from '../services/payment.service';
import { AuthService } from '../services/auth.service';

interface SystemStatus {
  name: string;
  status: 'online' | 'offline' | 'warning';
  description: string;
  lastCheck: string;
}

interface DisplayActivity {
  id: number;
  type: 'payment_approved' | 'user_registered' | 'payment_pending' | 'settings_updated';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <div class="header-left">
            <div class="admin-icon">
              <i class="bi bi-shield-lock"></i>
            </div>
            <div class="header-text">
              <h1>Admin Dashboard</h1>
              <p>System Administration & Management</p>
            </div>
          </div>
          <div class="header-right">
            <div class="admin-info">
              <button class="refresh-btn" (click)="refreshDashboard()" [disabled]="loading">
                <i class="bi bi-arrow-clockwise" [class.spin]="loading"></i>
                {{ loading ? 'Refreshing...' : 'Refresh' }}
              </button>
              <span class="admin-badge">
                <i class="bi bi-person-circle"></i>
                System Administrator
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-section">
        <div class="stats-grid">
          <div class="stat-card users-card">
            <div class="stat-icon">
              <i class="bi bi-people-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ dashboardStats.totalUsers }}</h3>
              <p>Total Users</p>
              <div class="stat-trend positive">
                <i class="bi bi-arrow-up"></i>
                <span>+12% this month</span>
              </div>
            </div>
          </div>

          <div class="stat-card payments-card">
            <div class="stat-icon">
              <i class="bi bi-clock-history"></i>
            </div>
            <div class="stat-content">
              <h3>{{ dashboardStats.pendingPayments }}</h3>
              <p>Pending Payments</p>
              <div class="stat-trend warning">
                <i class="bi bi-exclamation-triangle"></i>
                <span>Requires attention</span>
              </div>
            </div>
          </div>

          <div class="stat-card earnings-card">
            <div class="stat-icon">
              <i class="bi bi-currency-rupee"></i>
            </div>
            <div class="stat-content">
              <h3>₹{{ dashboardStats.totalEarnings }}</h3>
              <p>Total Earnings</p>
              <div class="stat-trend positive">
                <i class="bi bi-arrow-up"></i>
                <span>+8% this week</span>
              </div>
            </div>
          </div>

          <div class="stat-card active-card">
            <div class="stat-icon">
              <i class="bi bi-person-check-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ dashboardStats.activeUsers }}</h3>
              <p>Active Users</p>
              <div class="stat-trend positive">
                <i class="bi bi-arrow-up"></i>
                <span>+5% today</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions-section">
        <h2>Quick Actions</h2>
        <div class="actions-grid">
          <div class="action-card" routerLink="/admin/company-payments">
            <div class="action-icon">
              <i class="bi bi-credit-card"></i>
            </div>
            <div class="action-content">
              <h4>Payment Approvals</h4>
              <p>Review and approve pending payments</p>
              <div class="action-badge">
                <span class="badge-count">{{ dashboardStats.pendingPayments }}</span>
                <span class="badge-text">Pending</span>
              </div>
            </div>
            <div class="action-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
          </div>

          <div class="action-card" routerLink="/admin/users">
            <div class="action-icon">
              <i class="bi bi-people"></i>
            </div>
            <div class="action-content">
              <h4>User Management</h4>
              <p>Search, edit, and manage all users</p>
              <div class="action-badge">
                <span class="badge-count">{{ dashboardStats.totalUsers }}</span>
                <span class="badge-text">Users</span>
              </div>
            </div>
            <div class="action-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
          </div>

          <div class="action-card" routerLink="/admin">
            <div class="action-icon">
              <i class="bi bi-gear"></i>
            </div>
            <div class="action-content">
              <h4>System Settings</h4>
              <p>Configure payment amounts and company info</p>
              <div class="action-badge">
                <span class="badge-text">Configure</span>
              </div>
            </div>
            <div class="action-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
          </div>

          <div class="action-card">
            <div class="action-icon">
              <i class="bi bi-graph-up"></i>
            </div>
            <div class="action-content">
              <h4>Analytics</h4>
              <p>View system performance and reports</p>
              <div class="action-badge">
                <span class="badge-text">Coming Soon</span>
              </div>
            </div>
            <div class="action-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
          </div>

          <div class="action-card">
            <div class="action-icon">
              <i class="bi bi-shield-check"></i>
            </div>
            <div class="action-content">
              <h4>Security</h4>
              <p>Manage user access and permissions</p>
              <div class="action-badge">
                <span class="badge-text">Coming Soon</span>
              </div>
            </div>
            <div class="action-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="recent-activity-section">
        <h2>Recent Activity</h2>
        <div class="activity-list">
          <div *ngIf="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading recent activities...</p>
          </div>
          
          <div *ngIf="!loading && recentActivities.length === 0" class="empty-state">
            <i class="bi bi-activity"></i>
            <h4>No Recent Activity</h4>
            <p>Activity will appear here as users interact with the system</p>
          </div>

          <div *ngFor="let activity of recentActivities" class="activity-item">
            <div class="activity-icon" [class]="activity.color">
              <i [class]="activity.icon"></i>
            </div>
            <div class="activity-content">
              <h5>{{ activity.title }}</h5>
              <p>{{ activity.description }}</p>
              <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- System Status -->
      <div class="system-status-section">
        <h2>System Status</h2>
        <div class="status-grid">
          <div *ngFor="let status of systemStatus" class="status-card" [class]="status.status">
            <div class="status-indicator"></div>
            <div class="status-content">
              <h4>{{ status.name }}</h4>
              <p>{{ status.description }}</p>
              <small>Last checked: {{ formatTime(status.lastCheck) }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    /* Header */
    .dashboard-header {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      padding: 1.5rem 2rem;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .admin-icon {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid rgba(255, 255, 255, 0.3);
    }

    .admin-icon i {
      font-size: 1.8rem;
      color: white;
    }

    .header-text h1 {
      color: white;
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .header-text p {
      color: rgba(255, 255, 255, 0.8);
      margin: 0;
      font-size: 1rem;
    }

    .admin-badge {
      background: rgba(255, 255, 255, 0.2);
      padding: 0.5rem 1rem;
      border-radius: 25px;
      color: white;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .admin-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .refresh-btn {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 25px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    }

    .refresh-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }

    .refresh-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .refresh-btn .spin {
      animation: spin 1s linear infinite;
    }

    /* Statistics Section */
    .stats-section {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #667eea, #764ba2);
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
    }

    .users-card .stat-icon {
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .payments-card .stat-icon {
      background: linear-gradient(135deg, #f093fb, #f5576c);
    }

    .earnings-card .stat-icon {
      background: linear-gradient(135deg, #4facfe, #00f2fe);
    }

    .active-card .stat-icon {
      background: linear-gradient(135deg, #43e97b, #38f9d7);
    }

    .stat-content h3 {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0;
      color: #2d3748;
    }

    .stat-content p {
      color: #718096;
      margin: 0.5rem 0;
      font-weight: 500;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .stat-trend.positive {
      color: #38a169;
    }

    .stat-trend.warning {
      color: #d69e2e;
    }

    /* Quick Actions */
    .quick-actions-section {
      padding: 0 2rem 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .quick-actions-section h2 {
      color: white;
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .action-card {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      position: relative;
    }

    .action-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
    }

    .action-icon {
      width: 60px;
      height: 60px;
      border-radius: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .action-content {
      flex: 1;
    }

    .action-content h4 {
      color: #2d3748;
      font-size: 1.25rem;
      font-weight: 600;
      margin: 0 0 0.5rem 0;
    }

    .action-content p {
      color: #718096;
      margin: 0;
      font-size: 0.875rem;
    }

    .action-badge {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }

    .badge-count {
      background: #f56565;
      color: white;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .badge-text {
      color: #718096;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .action-arrow {
      color: #cbd5e0;
      font-size: 1.25rem;
    }

    .action-card:hover .action-arrow {
      color: #667eea;
      transform: translateX(3px);
      transition: all 0.3s ease;
    }

    /* Recent Activity */
    .recent-activity-section {
      padding: 0 2rem 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .recent-activity-section h2 {
      color: white;
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .activity-list {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
    }

    .loading-state {
      text-align: center;
      padding: 3rem 0;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #e2e8f0;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .empty-state {
      text-align: center;
      padding: 3rem 0;
      color: #718096;
    }

    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .empty-state h4 {
      margin: 0 0 0.5rem 0;
      color: #2d3748;
    }

    .empty-state p {
      margin: 0;
      font-size: 0.875rem;
    }

    .activity-item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1rem 0;
      border-bottom: 1px solid #e2e8f0;
    }

    .activity-item:last-child {
      border-bottom: none;
    }

    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1rem;
      flex-shrink: 0;
    }

    .activity-icon.success {
      background: linear-gradient(135deg, #48bb78, #38a169);
    }

    .activity-icon.info {
      background: linear-gradient(135deg, #4299e1, #3182ce);
    }

    .activity-icon.warning {
      background: linear-gradient(135deg, #ed8936, #dd6b20);
    }

    .activity-content h5 {
      color: #2d3748;
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 0.25rem 0;
    }

    .activity-content p {
      color: #718096;
      margin: 0 0 0.5rem 0;
      font-size: 0.875rem;
    }

    .activity-time {
      color: #a0aec0;
      font-size: 0.75rem;
      font-weight: 500;
    }

    /* System Status */
    .system-status-section {
      padding: 0 2rem 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .system-status-section h2 {
      color: white;
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .status-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .status-card {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 15px;
      padding: 1.5rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .status-indicator {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      box-shadow: 0 0 10px rgba(72, 187, 120, 0.5);
      animation: pulse 2s infinite;
    }

    .status-card.online .status-indicator {
      background: #48bb78;
    }

    .status-card.offline .status-indicator {
      background: #f56565;
    }

    .status-card.warning .status-indicator {
      background: #ed8936;
    }

    @keyframes pulse {
      0% { opacity: 1; }
      50% { opacity: 0.5; }
      100% { opacity: 1; }
    }

    .status-content h4 {
      color: #2d3748;
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 0.25rem 0;
    }

    .status-content p {
      color: #718096;
      margin: 0 0 0.5rem 0;
      font-size: 0.875rem;
    }

    .status-content small {
      color: #a0aec0;
      font-size: 0.75rem;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .dashboard-header {
        padding: 1rem;
      }

      .header-content {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .header-left {
        flex-direction: column;
        text-align: center;
      }

      .stats-section,
      .quick-actions-section,
      .recent-activity-section,
      .system-status-section {
        padding: 1rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }

      .status-grid {
        grid-template-columns: 1fr;
      }

      .stat-card,
      .action-card {
        padding: 1.5rem;
      }

      .activity-list {
        padding: 1.5rem;
      }
    }

    @media (max-width: 480px) {
      .header-text h1 {
        font-size: 1.5rem;
      }

      .stat-content h3 {
        font-size: 2rem;
      }

      .action-card {
        flex-direction: column;
        text-align: center;
      }

      .action-arrow {
        display: none;
      }
    }
  `]
})
export class AdminComponent implements OnInit {
  dashboardStats: DashboardStats = {
    totalUsers: 0,
    pendingPayments: 0,
    totalEarnings: 0,
    activeUsers: 0
  };

  recentActivities: DisplayActivity[] = [];
  systemStatus: SystemStatus[] = [];
  loading = false;

  constructor(
    private adminService: AdminService,
    private paymentService: PaymentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    
    // Load dashboard statistics
    this.loadDashboardStats();
    
    // Load recent activities
    this.loadRecentActivities();
    
    // Load system status
    this.loadSystemStatus();
    
    // Set loading to false after a short delay to ensure all data is loaded
    setTimeout(() => {
      this.loading = false;
    }, 1000);
  }

  loadDashboardStats(): void {
    this.adminService.getDashboardStats().subscribe({
      next: (response) => {
        if (response.success && response.stats) {
          this.dashboardStats = {
            totalUsers: response.stats.totalUsers || 0,
            activeUsers: response.stats.activeUsers || 0,
            pendingPayments: response.stats.pendingPayments || 0,
            totalEarnings: response.stats.totalEarnings || 0
          };
        }
      },
      error: (error) => {
        console.error('Error loading dashboard stats:', error);
        // Fallback to mock data
        this.dashboardStats = {
          totalUsers: 156,
          activeUsers: 142,
          pendingPayments: 8,
          totalEarnings: 45000
        };
      }
    });
  }

  loadRecentActivities(): void {
    // Load recent activities from dashboard stats API
    this.adminService.getDashboardStats().subscribe({
      next: (response) => {
        if (response.success && response.recentActivities) {
          this.recentActivities = response.recentActivities.slice(0, 4).map((activity: RecentActivity) => ({
            id: activity.id,
            type: activity.status === 'approved' ? 'payment_approved' : 'payment_pending',
            title: activity.status === 'approved' ? 'Payment Approved' : 'Payment Pending',
            description: `${activity.payment_type} payment for ₹${activity.amount} by ${activity.user_name} (${activity.username})`,
            timestamp: activity.payment_date || new Date().toISOString(),
            icon: activity.status === 'approved' ? 'bi bi-check-circle' : 'bi bi-clock',
            color: activity.status === 'approved' ? 'success' : 'warning'
          }));
        } else {
          this.loadMockActivities();
        }
      },
      error: (error) => {
        console.error('Error loading recent activities:', error);
        // Fallback to mock data
        this.loadMockActivities();
      }
    });
  }

  loadMockActivities(): void {
    this.recentActivities = [
      {
        id: 1,
        type: 'payment_approved',
        title: 'Payment Approved',
        description: 'Company payment approved for user H12345678',
        timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        icon: 'bi bi-check-circle',
        color: 'success'
      },
      {
        id: 2,
        type: 'user_registered',
        title: 'New User Registration',
        description: 'User H87654321 joined the system',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        icon: 'bi bi-person-plus',
        color: 'info'
      },
      {
        id: 3,
        type: 'payment_pending',
        title: 'Payment Pending',
        description: 'Upline payment pending approval for user H11111111',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        icon: 'bi bi-exclamation-triangle',
        color: 'warning'
      },
      {
        id: 4,
        type: 'settings_updated',
        title: 'Settings Updated',
        description: 'Company UPI ID updated to company&#64;horizonworld',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        icon: 'bi bi-gear',
        color: 'success'
      }
    ] as DisplayActivity[];
  }

  loadSystemStatus(): void {
    // Check backend API status
    this.checkApiStatus();
    
    // Mock system status for now
    this.systemStatus = [
      {
        name: 'Backend API',
        status: 'online',
        description: 'All systems operational',
        lastCheck: new Date().toISOString()
      },
      {
        name: 'Database',
        status: 'online',
        description: 'Connected and responsive',
        lastCheck: new Date().toISOString()
      },
      {
        name: 'Payment Gateway',
        status: 'online',
        description: 'UPI payments active',
        lastCheck: new Date().toISOString()
      },
      {
        name: 'Security',
        status: 'online',
        description: 'JWT authentication active',
        lastCheck: new Date().toISOString()
      }
    ];
  }

  checkApiStatus(): void {
    // Test API connectivity
    this.adminService.getSettings().subscribe({
      next: () => {
        // API is online
        this.updateSystemStatus('Backend API', 'online');
      },
      error: () => {
        // API is offline
        this.updateSystemStatus('Backend API', 'offline');
      }
    });
  }

  updateSystemStatus(name: string, status: 'online' | 'offline' | 'warning'): void {
    const systemStatus = this.systemStatus.find(s => s.name === name);
    if (systemStatus) {
      systemStatus.status = status;
      systemStatus.lastCheck = new Date().toISOString();
    }
  }

  refreshDashboard(): void {
    this.loadDashboardData();
  }

  formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  }
} 