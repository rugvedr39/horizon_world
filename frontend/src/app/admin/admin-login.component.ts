import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface AdminCredentials {
  username: string;
  password: string;
}

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-login-container">
      <div class="admin-login-card">
        <div class="admin-header">
          <div class="admin-icon">
            <i class="bi bi-shield-lock"></i>
          </div>
          <h1>Admin Panel</h1>
          <p>Access the system administration panel</p>
        </div>

        <form (ngSubmit)="onSubmit()" #adminForm="ngForm" class="admin-form">
          <div class="form-group">
            <label for="username">Admin Username</label>
            <input 
              type="text" 
              id="username" 
              name="username"
              [(ngModel)]="credentials.username"
              class="form-control"
              placeholder="Enter admin username"
              required
              [class.is-invalid]="showError && !credentials.username"
            >
            <div class="invalid-feedback" *ngIf="showError && !credentials.username">
              Username is required
            </div>
          </div>

          <div class="form-group">
            <label for="password">Admin Password</label>
            <input 
              type="password" 
              id="password" 
              name="password"
              [(ngModel)]="credentials.password"
              class="form-control"
              placeholder="Enter admin password"
              required
              [class.is-invalid]="showError && !credentials.password"
            >
            <div class="invalid-feedback" *ngIf="showError && !credentials.password">
              Password is required
            </div>
          </div>

          <div class="admin-credentials">
            <h6>Default Admin Credentials:</h6>
            <p><strong>Username:</strong> admin</p>
            <p><strong>Password:</strong> admin</p>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary admin-login-btn" [disabled]="loading">
              <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
              {{ loading ? 'Logging in...' : 'Login as Admin' }}
            </button>
          </div>

          <div *ngIf="errorMessage" class="alert alert-danger mt-3">
            {{ errorMessage }}
          </div>

          <div *ngIf="successMessage" class="alert alert-success mt-3">
            {{ successMessage }}
          </div>
        </form>

        <div class="admin-footer">
          <a routerLink="/login" class="text-decoration-none">
            <i class="bi bi-arrow-left me-2"></i>Back to User Login
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-login-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }

    .admin-login-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      padding: 3rem;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      max-width: 500px;
      width: 100%;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .admin-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .admin-icon {
      font-size: 4rem;
      color: #667eea;
      margin-bottom: 1rem;
    }

    .admin-header h1 {
      color: #333;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .admin-header p {
      color: #666;
      margin-bottom: 0;
    }

    .admin-form {
      margin-bottom: 2rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #333;
      margin-bottom: 0.5rem;
      display: block;
    }

    .form-control {
      border-radius: 10px;
      border: 2px solid #e9ecef;
      padding: 0.75rem 1rem;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.9);
    }

    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
      outline: none;
    }

    .form-control.is-invalid {
      border-color: #dc3545;
    }

    .invalid-feedback {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .admin-credentials {
      background: linear-gradient(145deg, #f8f9fa, #e9ecef);
      border-radius: 10px;
      padding: 1rem;
      margin-bottom: 1.5rem;
      border: 1px solid #dee2e6;
    }

    .admin-credentials h6 {
      color: #495057;
      margin-bottom: 0.5rem;
      font-weight: 600;
    }

    .admin-credentials p {
      margin-bottom: 0.25rem;
      color: #6c757d;
      font-size: 0.9rem;
    }

    .admin-credentials strong {
      color: #495057;
    }

    .form-actions {
      text-align: center;
    }

    .admin-login-btn {
      background: linear-gradient(145deg, #667eea, #764ba2);
      border: none;
      border-radius: 10px;
      padding: 0.75rem 2rem;
      font-weight: 600;
      font-size: 1rem;
      transition: all 0.3s ease;
      min-width: 200px;
    }

    .admin-login-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
    }

    .admin-login-btn:disabled {
      opacity: 0.7;
      transform: none;
    }

    .admin-footer {
      text-align: center;
      margin-top: 2rem;
    }

    .admin-footer a {
      color: #667eea;
      font-weight: 500;
      transition: color 0.3s ease;
    }

    .admin-footer a:hover {
      color: #764ba2;
    }

    .alert {
      border-radius: 10px;
      border: none;
      padding: 1rem;
    }

    .alert-danger {
      background: linear-gradient(145deg, rgba(220, 53, 69, 0.1), rgba(220, 53, 69, 0.05));
      color: #721c24;
      border: 1px solid rgba(220, 53, 69, 0.2);
    }

    .alert-success {
      background: linear-gradient(145deg, rgba(40, 167, 69, 0.1), rgba(40, 167, 69, 0.05));
      color: #155724;
      border: 1px solid rgba(40, 167, 69, 0.2);
    }

    @media (max-width: 768px) {
      .admin-login-container {
        padding: 1rem;
      }
      
      .admin-login-card {
        padding: 2rem;
      }
      
      .admin-icon {
        font-size: 3rem;
      }
    }
  `]
})
export class AdminLoginComponent {
  credentials: AdminCredentials = { username: '', password: '' };
  loading = false;
  showError = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.showError = false;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.credentials.username || !this.credentials.password) {
      this.showError = true;
      return;
    }

    this.loading = true;

    this.authService.adminLogin(this.credentials).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.successMessage = 'Admin login successful! Redirecting...';
          setTimeout(() => {
            this.router.navigate(['/admin']);
          }, 1000);
        } else {
          this.errorMessage = response.message || 'Admin login failed';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Admin login failed';
      }
    });
  }
} 