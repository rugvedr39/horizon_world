import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService, RegisterCredentials } from '../../services/auth.service';
import { EpinService } from '../../services/epin.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

interface ReferrerInfo {
  name: string;
  username: string;
  posting_name?: string;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  template: `
    <div class="register-container">
      <div class="container">
        <div class="row justify-content-center align-items-center min-vh-100">
          <div class="col-lg-5 col-md-7 col-sm-9">
            <div class="card card-custom shadow-lg">
              <div class="card-body p-5">
                <div class="text-center mb-4">
                  <div class="mb-3">
                    <i class="bi bi-person-plus display-1 text-primary"></i>
                  </div>
                  <h2 class="h3 fw-bold text-gradient">Create Account</h2>
                  <p class="text-muted">Join Horizon World today</p>
                  <div class="alert alert-info">
                    <i class="bi bi-info-circle me-2"></i>
                    Your unique username (H + 8 digits) will be automatically generated
                  </div>

                <form (ngSubmit)="onSubmit()" #registerForm="ngForm">
                  <div class="mb-3">
                    <!-- <label for="name" class="form-label">Full Name</label> -->
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-person"></i>
                      </span>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="name" 
                        name="name" 
                        [(ngModel)]="credentials.name" 
                        required
                        placeholder="Enter your full name"
                        [class.is-invalid]="showError && !credentials.name"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.name">
                      Full name is required
                    </div>
                  </div>

                  <div class="mb-3">
                    <!-- <label for="email" class="form-label">Email Address</label> -->
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-envelope"></i>
                      </span>
                      <input 
                        type="email" 
                        class="form-control form-control-custom" 
                        id="email" 
                        name="email" 
                        [(ngModel)]="credentials.email" 
                        required
                        placeholder="Enter your email"
                        [class.is-invalid]="showError && !credentials.email"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.email">
                      Email is required
                    </div>
                  </div>

                  <div class="mb-4">
                    <!-- <label for="password" class="form-label">Password</label> -->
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
                        minlength="6"
                        placeholder="Enter your password"
                        [class.is-invalid]="showError && (!credentials.password || credentials.password.length < 6)"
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
                    <div class="invalid-feedback" *ngIf="showError && credentials.password && credentials.password.length < 6">
                      Password must be at least 6 characters long
                    </div>
                  </div>

                  <div class="mb-3">
                    <!-- <label for="upi_id" class="form-label">UPI ID</label> -->
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-credit-card"></i>
                      </span>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="upi_id" 
                        name="upi_id" 
                        [(ngModel)]="credentials.upi_id" 
                        required
                        placeholder="Enter your UPI ID"
                        [class.is-invalid]="showError && !credentials.upi_id"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.upi_id">
                      UPI ID is required
                    </div>
                  </div>

                  <div class="mb-3">
                    <!-- <label for="phone" class="form-label">Phone Number</label> -->
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-telephone"></i>
                      </span>
                      <input 
                        type="tel" 
                        class="form-control form-control-custom" 
                        id="phone" 
                        name="phone" 
                        [(ngModel)]="credentials.phone" 
                        required
                        maxlength="10"
                        placeholder="Enter your 10-digit phone number"
                        [class.is-invalid]="showError && (!credentials.phone || !isValidPhone(credentials.phone))"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.phone">
                      Phone number is required
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && credentials.phone && !isValidPhone(credentials.phone)">
                      Please enter a valid 10-digit phone number
                    </div>
                  </div>

                  <div class="mb-3">
                    <!-- <label for="epin_code" class="form-label">E-PIN Code *</label> -->
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-ticket-perforated"></i>
                      </span>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="epin_code" 
                        name="epin_code" 
                        [(ngModel)]="credentials.epin_code" 
                        required
                        placeholder="e.g., EP12345678"
                        pattern="EP[0-9]{8}"
                        (input)="onEpinCodeChange($event)"
                        [class.is-invalid]="showError && (!credentials.epin_code || !isValidEpinCode(credentials.epin_code))"
                        [class.is-valid]="epinInfo && !showError"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.epin_code">
                      E-PIN code is required
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && credentials.epin_code && !isValidEpinCode(credentials.epin_code)">
                      Please enter a valid E-PIN code (EP + 8 digits)
                    </div>
                    
                    <!-- E-PIN Info Display -->
                    <div class="mt-2" *ngIf="epinInfo">
                      <div class="alert alert-success">
                        <div class="d-flex align-items-center">
                          <i class="bi bi-check-circle-fill me-2"></i>
                          <div>
                            <strong>E-PIN Valid!</strong><br>
                            <strong>Status:</strong> {{ epinInfo.status | titlecase }}<br>
                            <strong>Created:</strong> {{ epinInfo.created_at | date:'short' }}<br>
                            <strong>Expires:</strong> {{ epinInfo.expires_at ? (epinInfo.expires_at | date:'short') : 'Never' }}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Loading indicator -->
                    <div class="mt-2" *ngIf="isCheckingEpin">
                      <div class="d-flex align-items-center text-primary">
                        <div class="spinner-border spinner-border-sm me-2"></div>
                        <small>Validating E-PIN...</small>
                      </div>
                    </div>
                    
                    <!-- Error message for invalid E-PIN -->
                    <div class="mt-2" *ngIf="epinError">
                      <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        {{ epinError }}
                      </div>
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="referrer_username" class="form-label">Referrer Username *</label>
                    
                    <!-- Auto-filled indicator -->
                    <div class="alert alert-info alert-sm mb-2" *ngIf="isReferrerAutoFilled && credentials.referrer_username">
                      <i class="bi bi-link-45deg me-2"></i>
                      <strong>Auto-filled from referral link:</strong> {{ credentials.referrer_username }}
                      <small class="d-block mt-1">You can change this if needed</small>
                    </div>
                    
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-share"></i>
                      </span>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="referrer_username" 
                        name="referrer_username" 
                        [(ngModel)]="credentials.referrer_username" 
                        required
                        placeholder="e.g., H12345678"
                        pattern="H[0-9]{8}"
                        (input)="onReferrerUsernameChange($event)"
                        [class.is-invalid]="showError && (!credentials.referrer_username || !isValidReferrerUsername(credentials.referrer_username))"
                        [class.is-valid]="referrerInfo && !showError"
                      >
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && !credentials.referrer_username">
                      Referrer username is required
                    </div>
                    <div class="invalid-feedback" *ngIf="showError && credentials.referrer_username && !isValidReferrerUsername(credentials.referrer_username)">
                      Please enter a valid referrer username (H + 8 digits)
                    </div>
                    
                    <!-- Referrer Info Display -->
                    <div class="mt-2" *ngIf="referrerInfo">
                      <div class="alert alert-success">
                        <div class="d-flex align-items-center">
                          <i class="bi bi-check-circle-fill me-2"></i>
                          <div>
                            <strong>Referrer Found:</strong><br>
                            <strong>Name:</strong> {{ referrerInfo.name }}<br>
                            <strong>Username:</strong> {{ referrerInfo.username }}<br>
                            <strong>Posting Name:</strong> {{ referrerInfo.posting_name || 'Not specified' }}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Loading indicator -->
                    <div class="mt-2" *ngIf="isCheckingReferrer">
                      <div class="d-flex align-items-center text-primary">
                        <div class="spinner-border spinner-border-sm me-2"></div>
                        <small>Checking referrer...</small>
                      </div>
                    </div>
                    
                    <!-- Error message for invalid referrer -->
                    <div class="mt-2" *ngIf="referrerError">
                      <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        {{ referrerError }}
                      </div>
                    </div>
                  </div>

                  <div class="d-grid mb-3">
                    <button 
                      type="submit" 
                      class="btn btn-custom btn-lg" 
                      [disabled]="isLoading || !referrerInfo || !epinInfo"
                    >
                      <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      <i *ngIf="!isLoading" class="bi bi-person-plus me-2"></i>
                      {{ isLoading ? 'Creating Account...' : 'Create Account' }}
                    </button>
                  </div>

                  <div class="alert alert-danger" *ngIf="errorMessage">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    {{ errorMessage }}
                  </div>

                  <div class="alert alert-success" *ngIf="successMessage">
                    <i class="bi bi-check-circle me-2"></i>
                    {{ successMessage }}
                    <div class="mt-3" *ngIf="generatedUsername">
                      <strong>Your Username:</strong> 
                      <span class="badge bg-primary ms-2">{{ generatedUsername }}</span>
                    </div>
                    <div class="mt-3" *ngIf="showDashboardButton">
                      <button 
                        class="btn btn-success btn-lg w-100" 
                        (click)="goToDashboard()"
                      >
                        <i class="bi bi-speedometer2 me-2"></i>
                        Go to Dashboard
                      </button>
                    </div>
                  </div>
                </form>

                <hr class="my-4">

                <div class="text-center">
                  <p class="mb-0">
                    Already have an account? 
                    <a routerLink="/auth/login" class="text-decoration-none fw-bold">Sign In</a>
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

    <!-- Success Modal -->
    <div class="modal fade" [class.show]="showSuccessModal" [style.display]="showSuccessModal ? 'block' : 'none'" tabindex="-1" *ngIf="showSuccessModal" data-bs-backdrop="static" data-bs-keyboard="false">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-success text-white">
            <h5 class="modal-title">
              <i class="bi bi-check-circle me-2"></i>
              Registration Successful!
            </h5>
            <button type="button" class="btn-close btn-close-white" (click)="closeSuccessModal()"></button>
          </div>
          <div class="modal-body text-center">
            <div class="mb-4">
              <i class="bi bi-person-check display-1 text-success mb-3"></i>
              <h4 class="mb-3">Welcome to Horizon World!</h4>
              <p class="lead mb-4">Your account has been created successfully.</p>
            </div>
            
            <div class="alert alert-info">
              <h5 class="mb-2">
                <i class="bi bi-person-badge me-2"></i>
                Your Username
              </h5>
              <div class="d-flex align-items-center justify-content-center mb-2">
                <span class="badge bg-primary fs-5 px-3 py-2 me-2">{{ generatedUsername }}</span>
                <button type="button" class="btn btn-outline-primary btn-sm" (click)="copyUsernameToClipboard()" title="Copy username">
                  <i class="bi bi-clipboard"></i>
                </button>
              </div>
              <small class="text-muted mt-2 d-block">
                Please save this username for future logins
              </small>
            </div>

            <div class="alert alert-warning">
              <h6 class="mb-2">
                <i class="bi bi-exclamation-triangle me-2"></i>
                Next Steps
              </h6>
              <ul class="list-unstyled mb-0">
                <li><i class="bi bi-1-circle me-2"></i>Complete your payments</li>
                <li><i class="bi bi-2-circle me-2"></i>Build your network</li>
                <li><i class="bi bi-3-circle me-2"></i>Start earning!</li>
              </ul>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-success btn-lg w-100" (click)="closeSuccessModal()">
              <i class="bi bi-arrow-right me-2"></i>
              Continue to Payment
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    <div class="modal-backdrop fade show" *ngIf="showSuccessModal"></div>
  `,
  styles: [`
    .register-container {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      min-height: 100vh;
      position: relative;
    }
    
    .register-container::before {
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

    /* Modal Styles */
    .modal.show {
      display: block !important;
    }

    .modal-backdrop.show {
      opacity: 0.5;
    }

    .modal-content {
      border-radius: 15px;
      border: none;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      border-radius: 15px 15px 0 0;
    }

    .badge {
      font-family: 'Courier New', monospace;
      letter-spacing: 1px;
    }

    .alert-sm {
      padding: 0.5rem 0.75rem;
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }

    .alert-info {
      background-color: rgba(13, 202, 240, 0.1);
      border-color: rgba(13, 202, 240, 0.2);
      color: #0dcaf0;
    }

    .debug-section {
      border: 1px dashed #6c757d;
      border-radius: 8px;
      padding: 0.75rem;
      background: rgba(108, 117, 125, 0.05);
    }

    .debug-section .btn {
      font-size: 0.8rem;
    }
  `]
})
export class RegisterComponent implements OnInit {
  credentials: RegisterCredentials = {
    name: '',
    email: '',
    password: '',
    upi_id: '',
    phone: '',
    referrer_username: '',
    epin_code: ''
  };

  isLoading = false;
  showError = false;
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  showDashboardButton = false;

  referrerInfo: ReferrerInfo | null = null;
  isCheckingReferrer = false;
  referrerError: string | null = null;
  showSuccessModal = false;
  generatedUsername = '';

  // E-PIN validation properties
  epinInfo: any = null;
  isCheckingEpin = false;
  epinError: string | null = null;

  // Track if referrer was auto-filled from URL
  isReferrerAutoFilled = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    public route: ActivatedRoute,
    private http: HttpClient,
    private epinService: EpinService
  ) {}

  ngOnInit(): void {
    // Extract referrer username from URL query parameter
    this.route.queryParams.subscribe(params => {
      console.log('All query parameters:', params);
      
      if (params['ref']) {
        const refUsername = params['ref'];
        console.log('Referrer username from URL:', refUsername);
        
        // Validate the format before setting
        if (this.isValidReferrerUsername(refUsername)) {
          console.log('Valid referrer username format, setting credentials');
          this.credentials.referrer_username = refUsername;
          this.isReferrerAutoFilled = true;
          
          // Automatically validate the referrer
          this.onReferrerUsernameChange({ target: { value: refUsername } } as any);
        } else {
          console.warn('Invalid referrer username format from URL:', refUsername);
          // Still set it but mark as invalid
          this.credentials.referrer_username = refUsername;
          this.isReferrerAutoFilled = true;
        }
      } else {
        console.log('No ref parameter found in URL');
      }
    });
  }

  // Method to manually test referrer extraction (for debugging)
  testReferrerExtraction(): void {
    console.log('Current route query params:', this.route.snapshot.queryParams);
    console.log('Current credentials.referrer_username:', this.credentials.referrer_username);
    console.log('isReferrerAutoFilled:', this.isReferrerAutoFilled);
  }

  onSubmit(): void {
    this.showError = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.credentials.name || !this.credentials.email || !this.credentials.password || 
        !this.credentials.upi_id || !this.credentials.phone || !this.credentials.referrer_username || 
        !this.credentials.epin_code) {
      return;
    }

    if (this.credentials.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long';
      return;
    }

    if (!this.isValidPhone(this.credentials.phone)) {
      this.errorMessage = 'Please enter a valid 10-digit phone number';
      return;
    }

    if (!this.isValidReferrerUsername(this.credentials.referrer_username)) {
      this.errorMessage = 'Please enter a valid referrer username (H + 8 digits)';
      return;
    }

    if (!this.referrerInfo) {
      this.errorMessage = 'Please select a valid referrer username.';
      return;
    }

    if (!this.isValidEpinCode(this.credentials.epin_code)) {
      this.errorMessage = 'Please enter a valid E-PIN code (EP + 8 digits)';
      return;
    }

    if (!this.epinInfo) {
      this.errorMessage = 'Please enter a valid E-PIN code.';
      return;
    }

    this.isLoading = true;

    this.authService.register(this.credentials).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.generatedUsername = response.data.username;
          this.showSuccessModal = true;
          this.successMessage = `Registration successful! Your username is: ${response.data.username}`;
          // Don't redirect immediately, let user see the popup first
        } else if (response.success) {
          // Fallback if data is not available
          this.successMessage = response.message;
          this.router.navigate(['/payment']);
        } else {
          this.errorMessage = response.message || 'Registration failed';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Registration error:', error);
        this.errorMessage = error.message || 'Registration failed. Please try again.';
      }
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/payment']);
  }

  onModalBackdropClick(): void {
    // Don't close on backdrop click - require user to click the button
  }

  copyUsernameToClipboard(): void {
    navigator.clipboard.writeText(this.generatedUsername).then(() => {
      // You could add a toast notification here
      console.log('Username copied to clipboard');
    });
  }

  isValidPhone(phone: string): boolean {
    return /^[0-9]{10}$/.test(phone);
  }

  onReferrerUsernameChange(event: Event): void {
    const username = (event.target as HTMLInputElement).value;
    this.referrerInfo = null;
    this.referrerError = null;
    this.isCheckingReferrer = true;

    // Reset auto-filled flag if user manually changes the username
    if (this.isReferrerAutoFilled && username !== this.route.snapshot.queryParams['ref']) {
      this.isReferrerAutoFilled = false;
    }

    if (username.length < 8 || username.charAt(0) !== 'H') {
      this.isCheckingReferrer = false;
      return;
    }

    // Send the full username including the H prefix
    this.http.get<any>(`${this.authService.apiUrl}/users/referrer/${username}`).subscribe({
      next: (response) => {
        console.log('Referrer lookup success:', response);
        if (response.success && response.data) {
          this.referrerInfo = response.data;
          this.referrerError = null;
        } else {
          this.referrerError = response.message || 'Referrer not found';
        }
        this.isCheckingReferrer = false;
      },
      error: (error) => {
        console.error('Referrer lookup error:', error);
        if (error.status === 404) {
          // Handle both "not found" and business logic errors under 404
          if (error.error?.message) {
            if (error.error.message.includes('completed 3 people')) {
              this.referrerError = 'This referrer has reached the maximum limit of 3 direct referrals. Please use a different referrer username.';
            } else if (error.error.message.includes('not found') || error.error.message.includes('Not found')) {
              this.referrerError = 'Referrer username not found. Please check and try again.';
            } else {
              this.referrerError = error.error.message;
            }
          } else {
            this.referrerError = 'Referrer username not found. Please check and try again.';
          }
        } else if (error.status === 0) {
          this.referrerError = 'Network error. Please check your connection and try again.';
        } else if (error.error?.message) {
          this.referrerError = error.error.message;
        } else {
          this.referrerError = 'Unable to verify referrer. Please try again.';
        }
        this.referrerInfo = null;
        this.isCheckingReferrer = false;
      }
    });
  }

  isValidReferrerUsername(username: string): boolean {
    return /^H[0-9]{8}$/.test(username);
  }

  onEpinCodeChange(event: Event): void {
    const epinCode = (event.target as HTMLInputElement).value;
    this.epinInfo = null;
    this.epinError = null;
    this.isCheckingEpin = true;

    if (epinCode.length < 10 || !epinCode.startsWith('EP')) {
      this.isCheckingEpin = false;
      return;
    }

    this.epinService.validateEpin(epinCode).subscribe({
      next: (response) => {
        console.log('E-PIN validation success:', response);
        if (response.success && response.data) {
          this.epinInfo = response.data;
          this.epinError = null;
        } else {
          this.epinError = response.message || 'Invalid E-PIN code';
          this.epinInfo = null;
        }
        this.isCheckingEpin = false;
      },
      error: (error) => {
        console.error('E-PIN validation error:', error);
        if (error.status === 404) {
          this.epinError = 'E-PIN code not found. Please check and try again.';
        } else if (error.status === 400) {
          this.epinError = error.error?.message || 'Invalid E-PIN code';
        } else if (error.status === 0) {
          this.epinError = 'Network error. Please check your connection and try again.';
        } else if (error.error?.message) {
          this.epinError = error.error.message;
        } else {
          this.epinError = 'Unable to validate E-PIN. Please try again.';
        }
        this.epinInfo = null;
        this.isCheckingEpin = false;
      }
    });
  }

  isValidEpinCode(epinCode: string): boolean {
    return /^EP[0-9]{8}$/.test(epinCode);
  }
} 