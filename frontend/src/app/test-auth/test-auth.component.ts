import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { PaymentService } from '../services/payment.service';
import { EarningsService } from '../services/earnings.service';

@Component({
  selector: 'app-test-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row">
        <div class="col-md-8 offset-md-2">
          <div class="card">
            <div class="card-header">
              <h3>🔐 Authentication Test</h3>
            </div>
            <div class="card-body">
              <!-- Login Form -->
              <div class="mb-4" *ngIf="!isAuthenticated">
                <h5>Login Test</h5>
                <form (ngSubmit)="testLogin()" #loginForm="ngForm">
                  <div class="mb-3">
                    <label for="username" class="form-label">Username</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      id="username" 
                      name="username"
                      [(ngModel)]="loginCredentials.username"
                      required>
                  </div>
                  <div class="mb-3">
                    <label for="password" class="form-label">Password</label>
                    <input 
                      type="password" 
                      class="form-control" 
                      id="password" 
                      name="password"
                      [(ngModel)]="loginCredentials.password"
                      required>
                  </div>
                  <button type="submit" class="btn btn-primary" [disabled]="isLoading">
                    {{ isLoading ? 'Logging in...' : 'Test Login' }}
                  </button>
                </form>
              </div>

              <!-- Authentication Status -->
              <div class="mb-4" *ngIf="isAuthenticated">
                <h5>✅ Authentication Status</h5>
                <div class="alert alert-success">
                  <strong>Logged in as:</strong> {{ currentUser?.name }} ({{ currentUser?.username }})
                </div>
                <div class="mb-3">
                  <strong>Token:</strong> 
                  <code class="text-break">{{ authToken?.substring(0, 50) }}...</code>
                </div>
                <button class="btn btn-secondary me-2" (click)="testPayments()" [disabled]="isLoadingPayments">
                  {{ isLoadingPayments ? 'Loading...' : 'Test Payments API' }}
                </button>
                <button class="btn btn-info me-2" (click)="testEarnings()" [disabled]="isLoadingEarnings">
                  {{ isLoadingEarnings ? 'Loading...' : 'Test Earnings API' }}
                </button>
                <button class="btn btn-warning" (click)="logout()">
                  Logout
                </button>
              </div>

              <!-- Test Results -->
              <div class="mt-4" *ngIf="testResults.length > 0">
                <h5>🧪 Test Results</h5>
                <div class="list-group">
                  <div 
                    class="list-group-item" 
                    *ngFor="let result of testResults"
                    [class]="result.success ? 'list-group-item-success' : 'list-group-item-danger'">
                    <div class="d-flex justify-content-between align-items-center">
                      <strong>{{ result.test }}</strong>
                      <span class="badge" [class]="result.success ? 'bg-success' : 'bg-danger'">
                        {{ result.success ? 'PASS' : 'FAIL' }}
                      </span>
                    </div>
                    <small class="text-muted">{{ result.message }}</small>
                  </div>
                </div>
              </div>

              <!-- Error Messages -->
              <div class="mt-4" *ngIf="errorMessage">
                <div class="alert alert-danger">
                  <strong>Error:</strong> {{ errorMessage }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .text-break {
      word-break: break-all;
    }
  `]
})
export class TestAuthComponent implements OnInit {
  isAuthenticated = false;
  currentUser: any = null;
  authToken: string | null = null;
  loginCredentials = {
    username: 'H99217547',
    password: 'Kishor@1'
  };
  isLoading = false;
  isLoadingPayments = false;
  isLoadingEarnings = false;
  testResults: Array<{test: string, success: boolean, message: string}> = [];
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private paymentService: PaymentService,
    private earningsService: EarningsService
  ) {}

  ngOnInit(): void {
    this.checkAuthStatus();
  }

  checkAuthStatus(): void {
    this.isAuthenticated = this.authService.isAuthenticated();
    this.currentUser = this.authService.getCurrentUser();
    this.authToken = this.authService.getAuthToken();
  }

  testLogin(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.testResults = [];

    this.authService.login(this.loginCredentials).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.checkAuthStatus();
        
        if (response.success) {
          this.testResults.push({
            test: 'Login',
            success: true,
            message: `Successfully logged in as ${response.user?.name}`
          });
        } else {
          this.testResults.push({
            test: 'Login',
            success: false,
            message: response.message
          });
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Login failed';
        this.testResults.push({
          test: 'Login',
          success: false,
          message: error.message || 'Login failed'
        });
      }
    });
  }

  testPayments(): void {
    this.isLoadingPayments = true;
    this.errorMessage = '';

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.errorMessage = 'No authenticated user found';
      return;
    }

    this.paymentService.getPendingPayments(currentUser.id).subscribe({
      next: (response) => {
        this.isLoadingPayments = false;
        this.testResults.push({
          test: 'Payments API',
          success: response.success,
          message: response.success 
            ? `Found ${response.payments?.length || 0} pending payments` 
            : response.message
        });
      },
      error: (error) => {
        this.isLoadingPayments = false;
        this.errorMessage = error.message || 'Payments API failed';
        this.testResults.push({
          test: 'Payments API',
          success: false,
          message: error.message || 'Payments API failed'
        });
      }
    });
  }

  testEarnings(): void {
    this.isLoadingEarnings = true;
    this.errorMessage = '';

    this.earningsService.getEarningsOverview().subscribe({
      next: (overview) => {
        this.isLoadingEarnings = false;
        this.testResults.push({
          test: 'Earnings API',
          success: true,
          message: `Total earnings: ₹${overview.totalEarnings}`
        });
      },
      error: (error) => {
        this.isLoadingEarnings = false;
        this.errorMessage = error.message || 'Earnings API failed';
        this.testResults.push({
          test: 'Earnings API',
          success: false,
          message: error.message || 'Earnings API failed'
        });
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.checkAuthStatus();
    this.testResults = [];
    this.errorMessage = '';
  }
} 