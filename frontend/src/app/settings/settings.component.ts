import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container mt-5">
      <div class="row">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 class="display-4 text-white mb-2">⚙️ Settings</h1>
              <p class="lead text-white-75">Manage your account settings and preferences</p>
            </div>
            <button class="btn btn-primary" routerLink="/dashboard">
              <i class="bi bi-arrow-left me-2"></i>Back to Dashboard
            </button>
          </div>

          <div class="row">
            <!-- Profile Settings -->
            <div class="col-lg-6 mb-4">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Profile Settings</h5>
                </div>
                <div class="card-body">
                  <form (ngSubmit)="updateProfile()" #profileForm="ngForm">
                    <div class="mb-3">
                      <label for="name" class="form-label">Full Name *</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        id="name" 
                        [(ngModel)]="profile.name" 
                        name="name"
                        required
                        minlength="2"
                        [disabled]="isLoading"
                        readonly
                      >
                    </div>
                    <div class="mb-3">
                      <label for="email" class="form-label">Email Address</label>
                      <input 
                        type="email" 
                        class="form-control" 
                        id="email" 
                        [(ngModel)]="profile.email" 
                        name="email"
                        readonly
                      >
                      <small class="text-muted">Email cannot be changed</small>
                    </div>
                    <div class="mb-3">
                      <label for="username" class="form-label">Username</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        id="username" 
                        [(ngModel)]="profile.username" 
                        name="username"
                        readonly
                      >
                      <small class="text-muted">Username cannot be changed</small>
                    </div>
                    <div class="mb-3">
                      <label for="phone" class="form-label">Phone Number</label>
                      <input 
                        type="tel" 
                        class="form-control" 
                        id="phone" 
                        [(ngModel)]="profile.phone" 
                        name="phone"
                        [disabled]="isLoading"
                        placeholder="+91-9876543210"
                        readonly
                      >
                    </div>
                    <div class="mb-3 d-none">
                      <label for="address" class="form-label">Address</label>
                      <textarea 
                        class="form-control" 
                        id="address" 
                        [(ngModel)]="profile.address" 
                        name="address"
                        rows="3"
                        [disabled]="isLoading"
                        placeholder="Your full address"
                      ></textarea>
                    </div>
                    <div class="mb-3">
                      <label for="upi_id" class="form-label">UPI ID</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        id="upi_id" 
                        [(ngModel)]="profile.upi_id" 
                        name="upi_id"
                        [disabled]="isLoading"
                        placeholder="yourname@upi"
                        readonly
                      >
                      <small class="text-muted">For help purposes</small>
                    </div>
                    
                    <div *ngIf="profileError" class="alert alert-danger">
                      <i class="bi bi-exclamation-triangle me-2"></i>{{ profileError }}
                    </div>
                    
                    <div *ngIf="profileSuccess" class="alert alert-success">
                      <i class="bi bi-check-circle me-2"></i>{{ profileSuccess }}
                    </div>
                    
                    <button type="submit" class="btn btn-primary" [disabled]="isLoading || !profileForm.valid">
                      <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                      <i *ngIf="!isLoading" class="bi bi-check me-2"></i>Update Profile
                    </button>
                  </form>
                </div>
              </div>
            </div>



            <!-- Security Settings -->
            <div class="col-lg-6 mb-4">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Security Settings</h5>
                </div>
                <div class="card-body">
                  <form (ngSubmit)="changePassword()" #passwordForm="ngForm">
                    <div class="mb-3">
                      <label for="currentPassword" class="form-label">Current Password *</label>
                      <input 
                        type="password" 
                        class="form-control" 
                        id="currentPassword" 
                        [(ngModel)]="security.currentPassword" 
                        name="currentPassword"
                        required
                        [disabled]="isPasswordLoading"
                      >
                    </div>
                    <div class="mb-3">
                      <label for="newPassword" class="form-label">New Password *</label>
                      <input 
                        type="password" 
                        class="form-control" 
                        id="newPassword" 
                        [(ngModel)]="security.newPassword" 
                        name="newPassword"
                        required
                        minlength="6"
                        [disabled]="isPasswordLoading"
                      >
                      <small class="text-muted">Minimum 6 characters</small>
                    </div>
                    <div class="mb-3">
                      <label for="confirmPassword" class="form-label">Confirm New Password *</label>
                      <input 
                        type="password" 
                        class="form-control" 
                        id="confirmPassword" 
                        [(ngModel)]="security.confirmPassword" 
                        name="confirmPassword"
                        required
                        [disabled]="isPasswordLoading"
                        [class.is-invalid]="security.newPassword && security.confirmPassword && security.newPassword !== security.confirmPassword"
                      >
                      <div *ngIf="security.newPassword && security.confirmPassword && security.newPassword !== security.confirmPassword" class="invalid-feedback">
                        Passwords do not match
                      </div>
                    </div>
                    
                    <div *ngIf="passwordError" class="alert alert-danger">
                      <i class="bi bi-exclamation-triangle me-2"></i>{{ passwordError }}
                    </div>
                    
                    <div *ngIf="passwordSuccess" class="alert alert-success">
                      <i class="bi bi-check-circle me-2"></i>{{ passwordSuccess }}
                    </div>
                    
                    <button type="submit" class="btn btn-warning" [disabled]="isPasswordLoading || !passwordForm.valid || !isPasswordFormValid()">
                      <span *ngIf="isPasswordLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                      <i *ngIf="!isPasswordLoading" class="bi bi-shield-lock me-2"></i>Change Password
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <!-- Notification Settings -->
            <div class="col-lg-6 mb-4">
              <div class="card">
                <div class="card-header">
                  <h5 class="mb-0">Notification Settings</h5>
                </div>
                <div class="card-body">
                  <div class="mb-3">
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="checkbox" 
                        id="emailNotifications" 
                        [(ngModel)]="notifications.email" 
                        name="emailNotifications"
                      >
                      <label class="form-check-label" for="emailNotifications">
                        Email Notifications
                      </label>
                    </div>
                  </div>
                  <div class="mb-3">
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="checkbox" 
                        id="smsNotifications" 
                        [(ngModel)]="notifications.sms" 
                        name="smsNotifications"
                      >
                      <label class="form-check-label" for="smsNotifications">
                        SMS Notifications
                      </label>
                    </div>
                  </div>
                  <div class="mb-3">
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="checkbox" 
                        id="paymentNotifications" 
                        [(ngModel)]="notifications.payments" 
                        name="paymentNotifications"
                      >
                      <label class="form-check-label" for="paymentNotifications">
                        Payment Notifications
                      </label>
                    </div>
                  </div>
                  <button type="button" class="btn btn-info">
                    <i class="bi bi-bell me-2"></i>Save Notifications
                  </button>
                </div>
              </div>
            </div>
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

    .form-control {
      border-radius: 10px;
      border: 1px solid #dee2e6;
    }

    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .form-check-input:checked {
      background-color: #667eea;
      border-color: #667eea;
    }
  `]
})
export class SettingsComponent implements OnInit {
  
  profile = {
    id: 0,
    name: '',
    email: '',
    username: '',
    phone: '',
    address: '',
    upi_id: '',
    created_at: ''
  };

  security = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  notifications = {
    email: true,
    sms: false,
    payments: true
  };

  // Loading states
  isLoading = false;
  isPasswordLoading = false;
  
  // Error and success messages
  profileError = '';
  profileSuccess = '';
  passwordError = '';
  passwordSuccess = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.isLoading = true;
    this.profileError = '';
    
    this.http.get<{success: boolean, data: any, message?: string}>
      (`${environment.apiUrl}/users/profile`).subscribe({
      next: (response) => {
        if (response.success) {
          this.profile = response.data;
        } else {
          this.profileError = response.message || 'Failed to load profile';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Load profile error:', error);
        this.profileError = error.error?.message || 'Failed to load profile';
        this.isLoading = false;
      }
    });
  }

  updateProfile(): void {
    this.isLoading = true;
    this.profileError = '';
    this.profileSuccess = '';
    
    const updateData = {
      name: this.profile.name,
      phone: this.profile.phone,
      address: this.profile.address,
      upi_id: this.profile.upi_id
    };
    
    this.http.put<{success: boolean, message: string, data?: any}>
      (`${environment.apiUrl}/users/profile`, updateData).subscribe({
      next: (response) => {
        if (response.success) {
          this.profileSuccess = response.message;
          
          // Update the current user in auth service if name changed
          const currentUser = this.authService.getCurrentUser();
          if (currentUser) {
            currentUser.name = this.profile.name;
            this.authService.setUser(currentUser);
          }
          
          // Clear success message after 3 seconds
          setTimeout(() => {
            this.profileSuccess = '';
          }, 3000);
        } else {
          this.profileError = response.message;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Update profile error:', error);
        this.profileError = error.error?.message || 'Failed to update profile';
        this.isLoading = false;
      }
    });
  }

  changePassword(): void {
    if (!this.isPasswordFormValid()) {
      this.passwordError = 'Please check all fields';
      return;
    }
    
    this.isPasswordLoading = true;
    this.passwordError = '';
    this.passwordSuccess = '';
    
    const passwordData = {
      currentPassword: this.security.currentPassword,
      newPassword: this.security.newPassword
    };
    
    this.http.post<{success: boolean, message: string}>
      (`${environment.apiUrl}/users/change-password`, passwordData).subscribe({
      next: (response) => {
        if (response.success) {
          this.passwordSuccess = response.message;
          
          // Clear form
          this.security = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          };
          
          // Clear success message after 3 seconds
          setTimeout(() => {
            this.passwordSuccess = '';
          }, 3000);
        } else {
          this.passwordError = response.message;
        }
        this.isPasswordLoading = false;
      },
      error: (error) => {
        console.error('Change password error:', error);
        this.passwordError = error.error?.message || 'Failed to change password';
        this.isPasswordLoading = false;
      }
    });
  }

  isPasswordFormValid(): boolean {
    return this.security.currentPassword.length > 0 &&
           this.security.newPassword.length >= 6 &&
           this.security.confirmPassword.length >= 6 &&
           this.security.newPassword === this.security.confirmPassword;
  }
} 