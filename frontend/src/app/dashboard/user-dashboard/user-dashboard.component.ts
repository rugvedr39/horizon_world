import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EarningsService } from '../../services/earnings.service';
import { NetworkService } from '../../services/network.service';
import { NotificationService } from '../../services/notification.service';
import { KYCService, KYCStatus } from '../../services/kyc.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="user-dashboard">
      <!-- KYC Notification Banner -->
      <div class="kyc-notification" *ngIf="kycStatus && !kycNotificationDismissed">
        <div class="container-fluid">
          <div class="kyc-banner" [ngClass]="getKYCBannerClass()">
            <div class="kyc-content">
              <div class="kyc-icon">
                <i class="bi" [ngClass]="getKYCIcon()"></i>
            </div>
              <div class="kyc-message">
                <h5 class="kyc-title">{{ getKYCTitle() }}</h5>
                <p class="kyc-description">{{ getKYCDescription() }}</p>
                <div class="kyc-timer" *ngIf="kycStatus.grace_period_active && kycStatus.hours_left > 0">
                  <i class="bi bi-clock"></i>
                  <span class="timer-text">{{ formatRemainingTime(kycStatus.hours_left) }}</span>
                </div>
              </div>
              <div class="kyc-action" *ngIf="kycStatus.kyc_status === 'pending'">
                <a routerLink="/kyc" class="btn btn-primary btn-sm">
                  <i class="bi bi-shield-check"></i> Complete KYC
                </a>
              </div>
              <div class="kyc-action" *ngIf="kycStatus.kyc_status === 'rejected'">
                <a routerLink="/kyc" class="btn btn-warning btn-sm">
                  <i class="bi bi-exclamation-triangle"></i> Resubmit KYC
                </a>
              </div>
            </div>
            <!-- Close Button -->
            <button class="kyc-close-btn" (click)="dismissKYCNotification()" type="button" title="Dismiss notification">
              <i class="bi bi-x"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- KYC Status Indicator -->
      <div class="kyc-status-indicator" *ngIf="kycStatus && !isFeatureAccessible('earnings')">
        <div class="container-fluid">
          <div class="row">
            <div class="col-12">
              <div class="kyc-features-card">
                <h6 class="kyc-features-title">
                  <i class="bi bi-shield-check me-2"></i>
                  Feature Access Status
                </h6>
                <div class="kyc-features-grid">
                  <div class="feature-item" [ngClass]="{'feature-blocked': !isFeatureAccessible('earnings')}">
                    <i class="bi" [ngClass]="isFeatureAccessible('earnings') ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'"></i>
                    <span>Earnings</span>
                  </div>
                  <div class="feature-item" [ngClass]="{'feature-blocked': !isFeatureAccessible('network')}">
                    <i class="bi" [ngClass]="isFeatureAccessible('network') ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'"></i>
                    <span>Team Work</span>
                    </div>
                  <div class="feature-item" [ngClass]="{'feature-blocked': !isFeatureAccessible('payment_approval')}">
                    <i class="bi" [ngClass]="isFeatureAccessible('payment_approval') ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'"></i>
                    <span>Helps Approval</span>
                  </div>
                  <div class="feature-item" [ngClass]="{'feature-blocked': !isFeatureAccessible('payment_history')}">
                    <i class="bi" [ngClass]="isFeatureAccessible('payment_history') ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'"></i>
                    <span>Helps History</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
                    </div>
                  </div>

      <!-- Header -->
      <div class="dashboard-header">
        <div class="container-fluid">
          <div class="header-content">
            <div class="header-left">
              <div class="welcome-section">
                <div class="welcome-icon">
                  <i class="bi bi-stars"></i>
                </div>
                <div class="welcome-text">
                  <h1 class="welcome-title">Welcome back, {{ currentUser?.name }}! 👋</h1>
                  <p class="welcome-subtitle">Here's what's happening with your teamwork today</p>
                </div>
              </div>
            </div>
            
            <div class="header-right">
              <div class="user-status">
                <div class="status-item">
                  <span class="status-label">Current Level</span>
                  <span class="status-value level">{{ networkStats?.currentLevel || 0 }}</span>
                </div>
                <div class="status-item">
                  <span class="status-label">Username</span>
                  <span class="status-value username">{{ currentUser?.username }}</span>
                </div>
              </div>
              
              <div class="user-menu">
                <div class="user-avatar">
                  <i class="bi bi-person-circle"></i>
                </div>
                <div class="user-dropdown">
                  <button class="menu-trigger" type="button" (click)="toggleDropdown($event)">
                    <span class="user-name">{{ currentUser?.name }}</span>
                    <i class="bi bi-chevron-down"></i>
                  </button>
                  <div class="dropdown-menu" [class.show]="isDropdownOpen">
                    <div class="menu-header">
                      <div class="menu-user-info">
                        <div class="menu-avatar">
                          <i class="bi bi-person-circle"></i>
                        </div>
                        <div class="menu-user-details">
                          <div class="menu-user-name">{{ currentUser?.name }}</div>
                          <div class="menu-user-role">{{ currentUser?.role === 'admin' ? 'Administrator' : 'Member' }}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div class="menu-section">
                      <div class="menu-title">Quick Actions</div>
                      <a class="menu-item" routerLink="/dashboard" (click)="closeDropdown()">
                        <i class="bi bi-speedometer2"></i>
                        <span>Dashboard</span>
                      </a>
                      <a class="menu-item" routerLink="/settings" (click)="closeDropdown()">
                        <i class="bi bi-gear"></i>
                        <span>Settings</span>
                      </a>
                    </div>
                    
                    <div class="menu-section" *ngIf="currentUser?.role === 'admin'">
                      <div class="menu-title">Admin Panel</div>
                      <a class="menu-item" routerLink="/admin" (click)="closeDropdown()">
                        <i class="bi bi-shield-check"></i>
                        <span>Admin Dashboard</span>
                      </a>
                      <a class="menu-item" routerLink="/admin/epins" (click)="closeDropdown()">
                        <i class="bi bi-ticket-perforated"></i>
                        <span>E-PIN Management</span>
                      </a>
                      <a class="menu-item" routerLink="/admin/users" (click)="closeDropdown()">
                        <i class="bi bi-people"></i>
                        <span>User Management</span>
                      </a>
                    </div>
                    
                    <div class="menu-section" *ngIf="currentUser?.role === 'user'">
                      <div class="menu-title">My Account</div>
                      <a class="menu-item" routerLink="/epins" (click)="closeDropdown()">
                        <i class="bi bi-ticket-perforated"></i>
                        <span>My E-PINs</span>
                      </a>
                      <a class="menu-item" routerLink="/earnings" (click)="closeDropdown()">
                        <i class="bi bi-cash-stack"></i>
                        <span>Earnings</span>
                      </a>
                      <a class="menu-item" routerLink="/network" (click)="closeDropdown()">
                        <i class="bi bi-diagram-3"></i>
                        <span>TeamWork</span>
                      </a>
                    </div>
                    
                    <div class="menu-divider"></div>
                    
                    <a class="menu-item logout" href="#" (click)="logout(); closeDropdown()">
                      <i class="bi bi-box-arrow-right"></i>
                      <span>Sign Out</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="dashboard-content">
        <div class="container-fluid">
          <!-- Stats Cards Row -->
          <div class="row g-4 mb-5">
            <div class="col-xl-3 col-lg-4 col-md-6">
              <div class="stat-card earnings-card">
                <div class="stat-header">
                  <div class="stat-icon">
                    <i class="bi bi-currency-rupee"></i>
                  </div>
                  <div class="stat-trend positive">
                    <i class="bi bi-arrow-up"></i>
                    <span>+{{ formatAmount(earningsOverview?.thisMonth || 0) }}</span>
                  </div>
                </div>
                <div class="stat-content">
                  <h3 class="stat-value">₹{{ formatAmount(earningsOverview?.totalEarnings || 0) }}</h3>
                  <p class="stat-label">Total Helps</p>
                  <div class="stat-meta">
                    <span class="meta-item">
                      <i class="bi bi-clock"></i>
                      This Month: ₹{{ formatAmount(earningsOverview?.thisMonth || 0) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="col-xl-3 col-lg-4 col-md-6">
              <div class="stat-card network-card">
                <div class="stat-header">
                  <div class="stat-icon">
                    <i class="bi bi-people"></i>
                  </div>
                  <div class="stat-trend positive">
                    <i class="bi bi-arrow-up"></i>
                    <span>+{{ networkStats?.directReferrals || 0 }}</span>
                  </div>
                </div>
                <div class="stat-content">
                  <h3 class="stat-value">{{ networkStats?.totalTeamSize || 0 }}</h3>
                  <p class="stat-label">Team Size</p>
                  <div class="stat-meta">
                    <span class="meta-item">
                      <i class="bi bi-person-plus"></i>
                      Direct: {{ networkStats?.directReferrals || 0 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="col-xl-3 col-lg-4 col-md-6">
              <div class="stat-card level-card">
                <div class="stat-header">
                  <div class="stat-icon">
                    <i class="bi bi-trophy"></i>
                  </div>
                  <div class="stat-trend neutral">
                    <i class="bi bi-info-circle"></i>
                    <span>Level {{ networkStats?.currentLevel || 0 }}</span>
                  </div>
                </div>
                <div class="stat-content">
                  <h3 class="stat-value">Level {{ networkStats?.currentLevel || 0 }}</h3>
                  <p class="stat-label">Current Level</p>
                  <div class="stat-meta">
                    <span class="meta-item">
                      <i class="bi bi-star"></i>
                      Achievement Unlocked
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="col-xl-3 col-lg-4 col-md-6">
              <div class="stat-card pending-card">
                <div class="stat-header">
                  <div class="stat-icon">
                    <i class="bi bi-clock"></i>
                  </div>
                  <div class="stat-trend neutral">
                    <i class="bi bi-hourglass-split"></i>
                    <span>Pending</span>
                  </div>
                </div>
                <div class="stat-content">
                  <h3 class="stat-value">₹{{ formatAmount(earningsOverview?.pending || 0) }}</h3>
                  <p class="stat-label">Pending Helps</p>
                  <div class="stat-meta">
                    <span class="meta-item">
                      <i class="bi bi-check-circle"></i>
                      Awaiting Approval
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Actions Section -->
          <div class="row mb-5">
            <div class="col-12">
              <div class="card">
                <div class="card-body">
                  <div class="quick-actions">
                    <div class="section-header">
                      <h5 class="section-title">
                        <i class="bi bi-lightning"></i>
                        Quick Actions
                      </h5>
                      <p class="section-subtitle">Access your most important features quickly</p>
                    </div>
                    
                    <div class="actions-grid">
                      <a routerLink="/earnings" class="action-card earnings-action" [ngClass]="{'action-blocked': !isFeatureAccessible('earnings')}" (click)="!isFeatureAccessible('earnings') && $event.preventDefault()">
                        <div class="action-icon">
                          <i class="bi bi-cash-stack"></i>
                        </div>
                        <div class="action-content">
                          <h6>Help</h6>
                          <small>{{ isFeatureAccessible('earnings') ? 'View your income & rewards' : 'KYC verification required' }}</small>
                          <div class="action-status" *ngIf="!isFeatureAccessible('earnings')">
                            <i class="bi bi-lock"></i>
                            <span>Locked</span>
                          </div>
                        </div>
                      </a>
                      
                      <a routerLink="/network" class="action-card network-action" [ngClass]="{'action-blocked': !isFeatureAccessible('network')}" (click)="!isFeatureAccessible('network') && $event.preventDefault()">
                        <div class="action-icon">
                          <i class="bi bi-diagram-3"></i>
                        </div>
                        <div class="action-content">
                          <h6>TeamWork</h6>
                          <small>{{ isFeatureAccessible('network') ? 'Team structure & hierarchy' : 'KYC verification required' }}</small>
                          <div class="action-status" *ngIf="!isFeatureAccessible('network')">
                            <i class="bi bi-lock"></i>
                            <span>Locked</span>
                          </div>
                        </div>
                      </a>
                      
                      <a routerLink="/payment/history" class="action-card history-action" [ngClass]="{'action-blocked': !isFeatureAccessible('payment_history')}" (click)="!isFeatureAccessible('payment_history') && $event.preventDefault()">
                        <div class="action-icon">
                          <i class="bi bi-clock-history"></i>
                        </div>
                        <div class="action-content">
                          <h6>Helps History</h6>
                          <small>{{ isFeatureAccessible('payment_history') ? 'Given & received helps' : 'KYC verification required' }}</small>
                          <div class="action-status" *ngIf="!isFeatureAccessible('payment_history')">
                            <i class="bi bi-lock"></i>
                            <span>Locked</span>
                          </div>
                        </div>
                      </a>
                      
                      <a routerLink="/settings" class="action-card settings-action">
                        <div class="action-icon">
                          <i class="bi bi-gear"></i>
                        </div>
                        <div class="action-content">
                          <h6>Settings</h6>
                          <small>Profile & preferences</small>
                          <div class="action-status">
                            <i class="bi bi-check-circle"></i>
                            <span>Available</span>
                          </div>
                        </div>
                      </a>
                      
                      <a routerLink="/payment/approval" class="action-card payment-action" [ngClass]="{'action-blocked': !isFeatureAccessible('payment_approval')}" (click)="!isFeatureAccessible('payment_approval') && $event.preventDefault()">
                        <div class="action-icon">
                          <i class="bi bi-credit-card"></i>
                        </div>
                        <div class="action-content">
                          <h6>Helps Approvals</h6>
                          <small>{{ isFeatureAccessible('payment_approval') ? 'Manage transactions' : 'KYC verification required' }}</small>
                          <div class="action-status" *ngIf="!isFeatureAccessible('payment_approval')">
                            <i class="bi bi-lock"></i>
                            <span>Locked</span>
                          </div>
                        </div>
                      </a>
                      
                      <a routerLink="/epins" class="action-card epins-action">
                        <div class="action-icon">
                          <i class="bi bi-ticket-perforated"></i>
                        </div>
                        <div class="action-content">
                          <h6>E-PINs</h6>
                          <small>Manage your E-PINs</small>
                          <div class="action-status">
                            <i class="bi bi-check-circle"></i>
                            <span>Available</span>
                          </div>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Referral Link Section -->
          <div class="row">
            <div class="col-12">
              <div class="card">
                <div class="card-body">
                  <div class="referral-section">
                    <div class="section-header">
                      <h5 class="section-title">
                        <i class="bi bi-share"></i>
                        Your Referral Link
                      </h5>
                      <p class="section-subtitle">Share this link with others to grow your TeamWork and earn rewards</p>
                    </div>
                    
                    <div class="referral-content">
                      <div class="referral-input-group">
                        <div class="input-wrapper">
                          <input 
                            type="text" 
                            class="form-control" 
                            [value]="referralLink" 
                            readonly
                            placeholder="Your referral link will appear here"
                          >
                          <div class="input-icon">
                            <i class="bi bi-link-45deg"></i>
                          </div>
                        </div>
                        <button class="btn btn-primary btn-copy" (click)="copyReferralLink()">
                          <i class="bi bi-clipboard me-2"></i>Copy Link
                        </button>
                      </div>
                      
                      <div class="referral-info">
                        <div class="info-item">
                          <i class="bi bi-info-circle"></i>
                          <span>Share this link with friends and family to start building your network</span>
                        </div>
                        <div class="info-item">
                          <i class="bi bi-gift"></i>
                          <span>Earn rewards for every successful referral</span>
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
    .user-dashboard {
      min-height: 100vh;
      background: #f8f9fa;
    }

    /* KYC Notification Banner */
    .kyc-notification {
      position: sticky;
      top: 0;
      z-index: 1000;
      margin-bottom: 1rem;
    }

    .kyc-banner {
      background: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 10px;
      padding: 1rem;
      margin: 1rem 0;
      border-left: 4px solid;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
    }

    .kyc-banner.kyc-approved {
      background: linear-gradient(135deg, #d4edda, #c3e6cb);
      border-left-color: #28a745;
      color: #155724;
    }

    .kyc-banner.kyc-rejected {
      background: linear-gradient(135deg, #f8d7da, #f5c6cb);
      border-left-color: #dc3545;
      color: #721c24;
    }

    .kyc-banner.kyc-submitted {
      background: linear-gradient(135deg, #fff3cd, #ffeaa7);
      border-left-color: #ffc107;
      color: #856404;
    }

    .kyc-banner.kyc-grace {
      background: linear-gradient(135deg, #d1ecf1, #bee5eb);
      border-left-color: #17a2b8;
      color: #0c5460;
    }

    .kyc-banner.kyc-expired {
      background: linear-gradient(135deg, #f8d7da, #f5c6cb);
      border-left-color: #6c757d;
      color: #495057;
    }

    .kyc-content {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex: 1;
    }

    .kyc-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .kyc-message {
      flex: 1;
    }

    .kyc-title {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .kyc-description {
      margin: 0 0 0.5rem 0;
      font-size: 0.9rem;
      opacity: 0.9;
    }

    .kyc-timer {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .kyc-timer i {
      color: #dc3545;
    }

    .timer-text {
      background: rgba(220, 53, 69, 0.1);
      padding: 0.25rem 0.5rem;
      border-radius: 15px;
      border: 1px solid rgba(220, 53, 69, 0.3);
    }

    .kyc-action {
      flex-shrink: 0;
    }

    .kyc-action .btn {
      border-radius: 20px;
      font-weight: 500;
      padding: 0.5rem 1rem;
    }

    .kyc-close-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: rgba(0, 0, 0, 0.6);
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 50%;
      transition: all 0.3s ease;
      position: absolute;
      top: 1rem;
      right: 1rem;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kyc-close-btn:hover {
      background-color: rgba(0, 0, 0, 0.1);
      color: rgba(0, 0, 0, 0.8);
    }

    /* KYC Status Indicator */
    .kyc-status-indicator {
      background: #f8f9fa;
      padding: 1.5rem 0;
      margin-top: 1rem;
      border-radius: 15px;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid #e9ecef;
    }

    .kyc-features-card {
      background: white;
      border-radius: 15px;
      padding: 1.5rem;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid #e9ecef;
    }

    .kyc-features-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: #495057;
      margin-bottom: 1.5rem;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kyc-features-title i {
      color: #667eea;
      margin-right: 0.5rem;
    }

    .kyc-features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1.5rem;
      background: #f8f9fa;
      border-radius: 10px;
      border: 1px solid #e9ecef;
      font-size: 0.9rem;
      font-weight: 500;
      color: #495057;
    }

    .feature-item.feature-blocked {
      background: #fff5f5;
      border-color: #dc3545;
      color: #dc3545;
    }

    .feature-item i {
      font-size: 1rem;
      width: 20px;
      text-align: center;
    }

    .dashboard-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem 0;
      position: relative;
      overflow: hidden;
    }

    .dashboard-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/><circle cx="90" cy="40" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      opacity: 0.3;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 2;
    }

    .header-left {
      flex: 1;
    }

    .welcome-section {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .welcome-icon {
      width: 60px;
      height: 60px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .welcome-icon i {
      font-size: 1.8rem;
      color: white;
    }

    .welcome-text {
      flex: 1;
    }

    .welcome-title {
      font-size: 2.2rem;
      font-weight: 700;
      margin: 0 0 0.5rem 0;
      background: linear-gradient(135deg, #ffffff, #f8f9fa);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .welcome-subtitle {
      font-size: 1.1rem;
      margin: 0;
      color: rgba(255, 255, 255, 0.9);
      font-weight: 400;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .user-status {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      align-items: flex-end;
    }

    .status-item {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
    }

    .status-label {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.7);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-value {
      font-size: 1rem;
      font-weight: 700;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .status-value.level {
      background: rgba(255, 193, 7, 0.2);
      color: #ffc107;
      border-color: rgba(255, 193, 7, 0.4);
    }

    .status-value.username {
      background: rgba(255, 255, 255, 0.15);
      color: white;
      border-color: rgba(255, 255, 255, 0.3);
    }

    .user-menu {
      position: relative;
    }

    .user-avatar {
      width: 50px;
      height: 50px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      margin-bottom: 0.5rem;
    }

    .user-avatar i {
      font-size: 1.5rem;
      color: white;
    }

    .menu-trigger {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 0.75rem 1.25rem;
      border-radius: 25px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    }

    .menu-trigger:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
    }

    .user-name {
      font-size: 0.95rem;
    }

    .menu-trigger i {
      font-size: 0.8rem;
      transition: transform 0.3s ease;
    }

    .menu-trigger:hover i {
      transform: rotate(180deg);
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 1rem);
      right: 0;
      width: 280px;
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px) scale(0.95);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 1000;
      border: 1px solid rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .dropdown-menu.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
    }

    .menu-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      
      color: white;
      padding: 1.5rem;
    }

    .menu-user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .menu-avatar {
      width: 45px;
      height: 45px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .menu-avatar i {
      font-size: 1.3rem;
      color: white;
    }

    .menu-user-details {
      flex: 1;
    }

    .menu-user-name {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .menu-user-role {
      font-size: 0.85rem;
      opacity: 0.9;
      font-weight: 400;
    }

    .menu-section {
      padding: 1rem 0;
    }

    .menu-title {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 0 1.5rem 0.75rem;
      margin-bottom: 0.5rem;
      border-bottom: 1px solid #f1f3f4;
    }

    .menu-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1.5rem;
      color: #495057;
      text-decoration: none;
      transition: all 0.2s ease;
      font-weight: 500;
    }

    .menu-item:hover {
      background: #f8f9fa;
      color: #667eea;
      transform: translateX(5px);
    }

    .menu-item i {
      font-size: 1rem;
      width: 20px;
      text-align: center;
    }

    .menu-divider {
      height: 1px;
      background: #f1f3f4;
      margin: 0.5rem 0;
    }

    .menu-item.logout {
      color: #dc3545;
      border-top: 1px solid #f1f3f4;
      margin-top: 0.5rem;
    }

    .menu-item.logout:hover {
      background: #fff5f5;
      color: #dc3545;
    }

    .dashboard-content {
      padding: 2rem 0;
    }

    .stat-card {
      background: white;
      border-radius: 15px;
      padding: 1.5rem;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid #e9ecef;
      transition: all 0.3s ease;
      height: 100%;
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
    }

    .stat-card.earnings-card {
      border-left: 4px solid #28a745;
    }

    .stat-card.network-card {
      border-left: 4px solid #007bff;
    }

    .stat-card.level-card {
      border-left: 4px solid #ffc107;
    }

    .stat-card.pending-card {
      border-left: 4px solid #fd7e14;
    }

    .stat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .stat-icon {
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
      position: relative;
      z-index: 1;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: #28a745; /* Default to positive */
    }

    .stat-trend.positive {
      color: #28a745;
    }

    .stat-trend.neutral {
      color: #6c757d;
    }

    .stat-trend i {
      font-size: 0.75rem;
    }

    .stat-content h3 {
      font-size: 1.8rem;
      font-weight: 700;
      color: #495057;
      margin: 0 0 0.5rem 0;
    }

    .stat-label {
      font-size: 1rem;
      color: #6c757d;
      margin: 0 0 0.75rem 0;
      font-weight: 500;
    }

    .stat-meta {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: #6c757d;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .meta-item i {
      font-size: 0.75rem;
    }

    .card {
      border: none;
      border-radius: 15px;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid #e9ecef;
    }

    .card-body {
      padding: 1.5rem;
    }

    .quick-actions {
      padding: 1.5rem;
    }

    .section-header {
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .section-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: #495057;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .section-title i {
      color: #667eea;
    }

    .section-subtitle {
      font-size: 0.875rem;
      color: #6c757d;
      margin-top: 0.5rem;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .action-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 1.25rem;
      background: white;
      border-radius: 15px;
      text-decoration: none;
      color: inherit;
      border: 1px solid #e9ecef;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
      text-align: center;
    }

    .action-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05));
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .action-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      border-color: #667eea;
    }

    .action-card:hover::before {
      opacity: 1;
    }

    .action-card.action-blocked {
      opacity: 0.7;
      cursor: not-allowed;
      pointer-events: none;
    }

    .action-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      color: white;
      position: relative;
      z-index: 1;
    }

    .earnings-action .action-icon {
      background: linear-gradient(135deg, #28a745, #20c997);
    }

    .network-action .action-icon {
      background: linear-gradient(135deg, #007bff, #6610f2);
    }

    .history-action .action-icon {
      background: linear-gradient(135deg, #ffc107, #fd7e14);
    }

    .settings-action .action-icon {
      background: linear-gradient(135deg, #6c757d, #495057);
    }

    .payment-action .action-icon {
      background: linear-gradient(135deg, #dc3545, #e83e8c);
    }

    .epins-action .action-icon {
      background: linear-gradient(135deg, #17a2b8, #6f42c1);
    }

    .action-content {
      flex: 1;
      position: relative;
      z-index: 1;
      text-align: center;
    }

    .action-content h6 {
      font-size: 1rem;
      font-weight: 600;
      color: #495057;
      margin: 0 0 0.25rem 0;
    }

    .action-content small {
      color: #6c757d;
      font-size: 0.875rem;
    }

    .action-status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      margin-top: 0.5rem;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-weight: 500;
    }

    .action-status i {
      font-size: 0.75rem;
    }

    .action-status:has(i.bi-lock) {
      background: rgba(220, 53, 69, 0.1);
      color: #dc3545;
    }

    .action-status:has(i.bi-check-circle) {
      background: rgba(40, 167, 69, 0.1);
      color: #28a745;
    }

    .referral-section {
      text-align: center;
    }

    .referral-section .section-title {
      margin-bottom: 1rem;
    }

    .referral-section .section-title i {
      color: #667eea;
      margin-right: 0.5rem;
    }

    .referral-content {
      max-width: 500px;
      margin: 0 auto;
      text-align: left;
    }

    .referral-input-group {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .input-wrapper {
      flex: 1;
      position: relative;
    }

    .input-wrapper .form-control {
      padding-left: 3.5rem; /* Adjust for icon */
      border: 2px solid #e9ecef;
      border-radius: 10px;
      padding: 0.75rem;
      font-size: 0.9rem;
      background: #f8f9fa;
    }

    .input-wrapper .input-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #6c757d;
      font-size: 1rem;
    }

    .referral-input-group .btn {
      border-radius: 25px;
      padding: 0.75rem 2rem;
      font-weight: 600;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      white-space: nowrap;
    }

    .referral-input-group .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    .referral-info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      font-size: 0.875rem;
      color: #6c757d;
      margin-top: 1rem;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .info-item i {
      font-size: 0.8rem;
      color: #667eea;
    }

    @media (max-width: 768px) {
      .welcome-title {
        font-size: 1.8rem;
      }
      
      .header-content {
        flex-direction: column;
        gap: 1.5rem;
        text-align: center;
      }
      
      .user-status {
        align-items: center;
      }
      
      .actions-grid {
        grid-template-columns: 1fr;
      }
      
      .referral-input-group {
        flex-direction: column;
      }
      
      .stat-header {
        flex-direction: column;
        gap: 0.75rem;
        align-items: flex-start;
      }
    }
  `]
})
export class UserDashboardComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  earningsOverview: any = null;
  networkStats: any = null;
  referralLink: string = '';
  loading = false;
  isDropdownOpen = false;
  kycStatus: KYCStatus | null = null;
  kycNotificationDismissed = false; // New property to track dismissal

  constructor(
    private authService: AuthService,
    private earningsService: EarningsService,
    private networkService: NetworkService,
    private notificationService: NotificationService,
    private kycService: KYCService,
    private router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
    this.referralLink = `${window.location.origin}/auth/register?ref=${this.currentUser?.username}`;
  }

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadKYCStatus();
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }

  loadDashboardData(): void {
    this.loading = true;
    
    // Load earnings overview
    this.earningsService.getEarningsOverview().subscribe({
      next: (response: any) => {
        console.log('Earnings API Response:', response);
        this.earningsOverview = response;
        console.log('Earnings Overview set to:', this.earningsOverview);
        console.log('Total Earnings value:', this.earningsOverview?.totalEarnings);
      },
      error: (error: any) => {
        console.error('Error loading earnings:', error);
        // Set default values on error
        this.earningsOverview = {
          totalEarnings: 0,
          thisMonth: 0,
          pending: 0,
          withdrawn: 0
        };
      }
    });

    // Load network stats - use the current user's network
    const currentUserId = this.networkService.getCurrentUserId();
    this.networkService.getUserNetwork(currentUserId).subscribe({
      next: (response: any) => {
        if (response && response.success && response.data.downline) {
          this.networkStats = this.networkService.calculateNetworkStats(response.data.downline);
        }
      },
      error: (error: any) => {
        console.error('Error loading network stats:', error);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  loadKYCStatus(): void {
    this.kycService.getKYCStatus().subscribe({
      next: (response) => {
        if (response.success) {
          this.kycStatus = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading KYC status:', error);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }

  toggleDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  formatAmount(amount: any): string {
    const num = parseFloat(amount) || 0;
    return `${num.toFixed(2)}`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  copyReferralLink(): void {
    navigator.clipboard.writeText(this.referralLink).then(() => {
      this.notificationService.show({
        type: 'success',
        message: 'Referral link copied to clipboard!',
        duration: 3000
      });
    });
  }

  // KYC-related methods
  getKYCBannerClass(): string {
    if (!this.kycStatus) return '';
    
    switch (this.kycStatus.kyc_status) {
      case 'approved':
        return 'kyc-approved';
      case 'rejected':
        return 'kyc-rejected';
      case 'submitted':
        return 'kyc-submitted';
      default:
        return this.kycStatus.grace_period_active ? 'kyc-grace' : 'kyc-expired';
    }
  }

  getKYCIcon(): string {
    if (!this.kycStatus) return '';
    
    switch (this.kycStatus.kyc_status) {
      case 'approved':
        return 'bi-check-circle-fill';
      case 'rejected':
        return 'bi-exclamation-triangle-fill';
      case 'submitted':
        return 'bi-hourglass-split';
      default:
        return this.kycStatus.grace_period_active ? 'bi-clock' : 'bi-x-circle-fill';
    }
  }

  getKYCTitle(): string {
    if (!this.kycStatus) return '';
    
    switch (this.kycStatus.kyc_status) {
      case 'approved':
        return 'KYC Verification Complete!';
      case 'rejected':
        return 'KYC Verification Rejected';
      case 'submitted':
        return 'KYC Under Review';
      default:
        return this.kycStatus.grace_period_active ? 'Complete KYC Verification' : 'KYC Verification Required';
    }
  }

  getKYCDescription(): string {
    if (!this.kycStatus) return '';
    
    switch (this.kycStatus.kyc_status) {
      case 'approved':
        return 'Your KYC has been verified. You have full access to all features.';
      case 'rejected':
        return `KYC rejected: ${this.kycStatus.kyc_rejection_reason || 'Please check the details and resubmit.'}`;
      case 'submitted':
        return 'Your KYC is under review. Please wait for admin approval.';
      default:
        if (this.kycStatus.grace_period_active) {
          return 'Complete your KYC verification within the grace period to access all features.';
        } else {
          return 'KYC verification is required to access earnings, network, and payment features.';
        }
    }
  }

  formatRemainingTime(hoursLeft: number): string {
    if (hoursLeft <= 0) {
      return 'Expired';
    }
    
    const hours = Math.floor(hoursLeft);
    const minutes = Math.floor((hoursLeft - hours) * 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  }

  dismissKYCNotification(): void {
    this.kycNotificationDismissed = true;
    this.notificationService.show({
      type: 'info',
      message: 'KYC notification dismissed.',
      duration: 3000
    });
  }

  isFeatureAccessible(feature: string): boolean {
    if (!this.kycStatus) return false;

    // Check if KYC is approved or within grace period
    const hasAccess = this.kycStatus.kyc_status === 'approved' || 
                     (this.kycStatus.grace_period_active && this.kycStatus.hours_left > 0);

    // All features have the same access rules
    return hasAccess;
  }
} 