import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, LoginCredentials } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  template: `
    <div class="login-container">
      <div class="container">
        <div class="row justify-content-center align-items-center min-vh-100">
          <div class="col-lg-5 col-md-7 col-sm-9">
            <div class="card card-custom shadow-lg">
              <div class="card-body p-5">
                <div class="text-center mb-4">
                  <div class="mb-3">
                    <i class="bi bi-shield-lock display-1 text-primary"></i>
                  </div>
                  <h2 class="h3 fw-bold text-gradient">Welcome Back</h2>
                  <p class="text-muted">Sign in to your account</p>
                </div>

                <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
                  <div class="mb-3">
                    <label for="username" class="form-label">Username</label>
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-person"></i>
                      </span>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="username" 
                        name="username" 
                        [(ngModel)]="credentials.username" 
                        required
                        placeholder="Enter your username"
                        [class.is-invalid]="showError && !credentials.username"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.username">
                      Username is required
                    </div>
                  </div>

                  <div class="mb-4">
                    <label for="password" class="form-label">Password</label>
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-lock"></i>
                      </span>
                      <input 
                        [type]="showPassword ? 'text' : 'password'" 
                        class="form-control form-control-custom" 
                        id="password" 
                        name="password" 
                        [(ngModel)]="credentials.password" 
                        required
                        placeholder="Enter your password"
                        [class.is-invalid]="showError && !credentials.password"
                      >
                      <button 
                        type="button" 
                        class="btn btn-outline-secondary" 
                        (click)="togglePassword()"
                      >
                        <i class="bi" [class.bi-eye]="!showPassword" [class.bi-eye-slash]="showPassword"></i>
                      </button>
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.password">
                      Password is required
                    </div>
                  </div>

                  <div class="d-grid mb-3">
                    <button 
                      type="submit" 
                      class="btn btn-custom btn-lg" 
                      [disabled]="isLoading"
                    >
                      <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      <i *ngIf="!isLoading" class="bi bi-box-arrow-in-right me-2"></i>
                      {{ isLoading ? 'Signing In...' : 'Sign In' }}
                    </button>
                  </div>

                  <div class="alert alert-danger" *ngIf="errorMessage">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    {{ errorMessage }}
                  </div>

                  <div class="alert alert-success" *ngIf="successMessage">
                    <i class="bi bi-check-circle me-2"></i>
                    {{ successMessage }}
                  </div>
                </form>

                <hr class="my-4">

                <div class="text-center">
                  <p class="mb-0">
                    Don't have an account? 
                    <a routerLink="/auth/register" class="text-decoration-none fw-bold">Sign Up</a>
                  </p>

                </div>

                <div class="text-center mt-4">
                  <a href="/" class="text-decoration-none">
                    <i class="bi bi-arrow-left me-1"></i>
                    Back to Home
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      min-height: 100vh;
      position: relative;
    }
    
    .login-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      opacity: 0.3;
    }
    
    .card-custom {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: none;
      border-radius: 20px;
    }
    
    .form-control-custom {
      background: rgba(255, 255, 255, 0.9);
      border: 2px solid rgba(0, 0, 0, 0.1);
      border-radius: 10px;
      padding: 0.75rem 1rem;
      transition: all 0.3s ease;
    }
    
    .form-control-custom:focus {
      background: rgba(255, 255, 255, 0.95);
      border-color: var(--bs-primary);
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }
    
    .input-group-text {
      background: rgba(255, 255, 255, 0.9);
      border: 2px solid rgba(0, 0, 0, 0.1);
      border-right: none;
      border-radius: 10px 0 0 10px;
    }
    
    .input-group .form-control {
      border-left: none;
      border-radius: 0 10px 10px 0;
    }
    
    .input-group .btn {
      border: 2px solid rgba(0, 0, 0, 0.1);
      border-left: none;
      border-radius: 0 10px 10px 0;
    }
    
    .text-gradient {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  `]
})
export class LoginComponent {
  credentials: LoginCredentials = {
    username: '',
    password: ''
  };

  isLoading = false;
  showError = false;
  showPassword = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.showError = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.credentials.username || !this.credentials.password) {
      return;
    }

    this.isLoading = true;

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = response.message;
          // Auto-navigate to appropriate page based on user role
          setTimeout(() => {
            this.goToDashboard();
          }, 1000);
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'An error occurred. Please try again.';
      }
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  goToDashboard(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser?.role === 'admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
} 