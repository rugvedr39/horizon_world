import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { KYCService, KYCData } from '../services/kyc.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-kyc-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="kyc-container">
      <div class="kyc-header">
        <h2><i class="bi bi-shield-check"></i> KYC Verification</h2>
        <p class="text-muted">Please complete your Know Your Customer verification to access all features</p>
      </div>

      <div class="kyc-form-container">
        <form [formGroup]="kycForm" (ngSubmit)="onSubmit()" class="kyc-form">
          <!-- Personal Information -->
          <div class="form-section">
            <h4 class="section-title">
              <i class="bi bi-person-circle"></i> Personal Information
            </h4>
            
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label for="full_name">Full Name *</label>
                  <input 
                    type="text" 
                    id="full_name" 
                    formControlName="full_name" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('full_name')?.invalid && kycForm.get('full_name')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('full_name')?.invalid && kycForm.get('full_name')?.touched">
                    Full name is required
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label for="date_of_birth">Date of Birth *</label>
                  <input 
                    type="date" 
                    id="date_of_birth" 
                    formControlName="date_of_birth" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('date_of_birth')?.invalid && kycForm.get('date_of_birth')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('date_of_birth')?.invalid && kycForm.get('date_of_birth')?.touched">
                    Date of birth is required
                  </div>
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label for="gender">Gender *</label>
                  <select 
                    id="gender" 
                    formControlName="gender" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('gender')?.invalid && kycForm.get('gender')?.touched"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <div class="invalid-feedback" *ngIf="kycForm.get('gender')?.invalid && kycForm.get('gender')?.touched">
                    Gender is required
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Identity Documents -->
          <div class="form-section">
            <h4 class="section-title">
              <i class="bi bi-card-text"></i> Identity Documents
            </h4>
            
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label for="aadhaar_number">Aadhaar Number *</label>
                  <input 
                    type="text" 
                    id="aadhaar_number" 
                    formControlName="aadhaar_number" 
                    class="form-control"
                    placeholder="12-digit Aadhaar number"
                    maxlength="12"
                    [class.is-invalid]="kycForm.get('aadhaar_number')?.invalid && kycForm.get('aadhaar_number')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('aadhaar_number')?.invalid && kycForm.get('aadhaar_number')?.touched">
                    <span *ngIf="kycForm.get('aadhaar_number')?.errors?.['required']">Aadhaar number is required</span>
                    <span *ngIf="kycForm.get('aadhaar_number')?.errors?.['pattern']">Please enter a valid 12-digit Aadhaar number</span>
                  </div>
                  <small class="form-text text-muted">Enter 12-digit Aadhaar number without spaces or dashes</small>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label for="pan_number">PAN Number *</label>
                  <input 
                    type="text" 
                    id="pan_number" 
                    formControlName="pan_number" 
                    class="form-control"
                    placeholder="10-character PAN number"
                    maxlength="10"
                    [class.is-invalid]="kycForm.get('pan_number')?.invalid && kycForm.get('pan_number')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('pan_number')?.invalid && kycForm.get('pan_number')?.touched">
                    <span *ngIf="kycForm.get('pan_number')?.errors?.['required']">PAN number is required</span>
                    <span *ngIf="kycForm.get('pan_number')?.errors?.['pattern']">Please enter a valid PAN number</span>
                  </div>
                  <small class="form-text text-muted">Enter 10-character PAN number (e.g., ABCDE1234F)</small>
                </div>
              </div>
            </div>
          </div>

          <!-- Address Information -->
          <div class="form-section">
            <h4 class="section-title">
              <i class="bi bi-geo-alt"></i> Address Information
            </h4>
            
            <div class="form-group">
              <label for="address">Complete Address *</label>
              <textarea 
                id="address" 
                formControlName="address" 
                class="form-control" 
                rows="3"
                placeholder="Enter your complete residential address"
                [class.is-invalid]="kycForm.get('address')?.invalid && kycForm.get('address')?.touched"
              ></textarea>
              <div class="invalid-feedback" *ngIf="kycForm.get('address')?.invalid && kycForm.get('address')?.touched">
                Address is required
              </div>
            </div>

            <div class="row">
              <div class="col-md-4">
                <div class="form-group">
                  <label for="city">City *</label>
                  <input 
                    type="text" 
                    id="city" 
                    formControlName="city" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('city')?.invalid && kycForm.get('city')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('city')?.invalid && kycForm.get('city')?.touched">
                    City is required
                  </div>
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label for="state">State *</label>
                  <input 
                    type="text" 
                    id="state" 
                    formControlName="state" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('state')?.invalid && kycForm.get('state')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('state')?.invalid && kycForm.get('state')?.touched">
                    State is required
                  </div>
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label for="pincode">Pincode *</label>
                  <input 
                    type="text" 
                    id="pincode" 
                    formControlName="pincode" 
                    class="form-control"
                    maxlength="6"
                    [class.is-invalid]="kycForm.get('pincode')?.invalid && kycForm.get('pincode')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('pincode')?.invalid && kycForm.get('pincode')?.touched">
                    <span *ngIf="kycForm.get('pincode')?.errors?.['required']">Pincode is required</span>
                    <span *ngIf="kycForm.get('pincode')?.errors?.['pattern']">Please enter a valid 6-digit pincode</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Bank Information -->
          <div class="form-section">
            <h4 class="section-title">
              <i class="bi bi-bank"></i> Bank Information
            </h4>
            
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label for="bank_name">Bank Name *</label>
                  <input 
                    type="text" 
                    id="bank_name" 
                    formControlName="bank_name" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('bank_name')?.invalid && kycForm.get('bank_name')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('bank_name')?.invalid && kycForm.get('bank_name')?.touched">
                    Bank name is required
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label for="account_number">Account Number *</label>
                  <input 
                    type="text" 
                    id="account_number" 
                    formControlName="account_number" 
                    class="form-control"
                    [class.is-invalid]="kycForm.get('account_number')?.invalid && kycForm.get('account_number')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('account_number')?.invalid && kycForm.get('account_number')?.touched">
                    Account number is required
                  </div>
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label for="ifsc_code">IFSC Code *</label>
                  <input 
                    type="text" 
                    id="ifsc_code" 
                    formControlName="ifsc_code" 
                    class="form-control"
                    maxlength="11"
                    [class.is-invalid]="kycForm.get('ifsc_code')?.invalid && kycForm.get('ifsc_code')?.touched"
                  >
                  <div class="invalid-feedback" *ngIf="kycForm.get('ifsc_code')?.invalid && kycForm.get('ifsc_code')?.touched">
                    <span *ngIf="kycForm.get('ifsc_code')?.errors?.['required']">IFSC code is required</span>
                    <span *ngIf="kycForm.get('ifsc_code')?.errors?.['pattern']">Please enter a valid IFSC code</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Nominee Information (Optional) -->
          <div class="form-section">
            <h4 class="section-title">
              <i class="bi bi-person-heart"></i> Nominee Information (Optional)
            </h4>
            
            <div class="row">
              <div class="col-md-4">
                <div class="form-group">
                  <label for="nominee_name">Nominee Name</label>
                  <input 
                    type="text" 
                    id="nominee_name" 
                    formControlName="nominee_name" 
                    class="form-control"
                  >
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label for="nominee_relationship">Relationship</label>
                  <input 
                    type="text" 
                    id="nominee_relationship" 
                    formControlName="nominee_relationship" 
                    class="form-control"
                    placeholder="e.g., Spouse, Father, Son"
                  >
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label for="nominee_phone">Phone Number</label>
                  <input 
                    type="tel" 
                    id="nominee_phone" 
                    formControlName="nominee_phone" 
                    class="form-control"
                    placeholder="10-digit mobile number"
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="form-actions">
            <button 
              type="submit" 
              class="btn btn-primary btn-lg"
              [disabled]="kycForm.invalid || isSubmitting"
            >
              <span *ngIf="!isSubmitting">
                <i class="bi bi-check-circle"></i> Submit KYC
              </span>
              <span *ngIf="isSubmitting">
                <i class="bi bi-hourglass-split"></i> Submitting...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .kyc-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    .kyc-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .kyc-header h2 {
      color: #495057;
      margin-bottom: 0.5rem;
    }

    .kyc-header i {
      color: #667eea;
      margin-right: 0.5rem;
    }

    .kyc-form-container {
      background: white;
      border-radius: 15px;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .kyc-form {
      padding: 2rem;
    }

    .form-section {
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid #e9ecef;
    }

    .form-section:last-child {
      border-bottom: none;
    }

    .section-title {
      color: #495057;
      margin-bottom: 1.5rem;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .section-title i {
      color: #667eea;
      margin-right: 0.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #495057;
      margin-bottom: 0.5rem;
    }

    .form-control {
      border: 2px solid #e9ecef;
      border-radius: 8px;
      padding: 0.75rem;
      transition: all 0.3s ease;
    }

    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .form-control.is-invalid {
      border-color: #dc3545;
    }

    .invalid-feedback {
      display: block;
      margin-top: 0.25rem;
    }

    .form-text {
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      text-align: center;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e9ecef;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      padding: 0.75rem 2rem;
      border-radius: 25px;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .kyc-container {
        padding: 1rem;
      }
      
      .kyc-form {
        padding: 1.5rem;
      }
    }
  `]
})
export class KYCFormComponent implements OnInit {
  kycForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private kycService: KYCService,
    private authService: AuthService,
    private router: Router
  ) {
    this.kycForm = this.fb.group({
      aadhaar_number: ['', [Validators.required, Validators.pattern(/^\d{12}$/)]],
      pan_number: ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      full_name: ['', Validators.required],
      date_of_birth: ['', Validators.required],
      gender: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      bank_name: ['', Validators.required],
      account_number: ['', Validators.required],
      ifsc_code: ['', [Validators.required, Validators.pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)]],
      nominee_name: [''],
      nominee_relationship: [''],
      nominee_phone: ['']
    });
  }

  ngOnInit(): void {
    // Check if user already has KYC submitted
    this.kycService.getKYCStatus().subscribe({
      next: (response) => {
        if (response.success && response.data.kyc_status !== 'pending') {
          // Redirect to dashboard if KYC already submitted
          this.router.navigate(['/dashboard']);
        }
      },
      error: () => {
        // Handle error
      }
    });
  }

  onSubmit(): void {
    if (this.kycForm.valid) {
      this.isSubmitting = true;
      
      const kycData: KYCData = this.kycForm.value;
      
      this.kycService.submitKYC(kycData).subscribe({
        next: (response) => {
          if (response.success) {
            // Show success message and redirect
            alert('KYC submitted successfully! Please wait for admin approval.');
            this.router.navigate(['/dashboard']);
          } else {
            alert(response.message || 'Failed to submit KYC');
          }
        },
        error: (error) => {
          console.error('KYC submission error:', error);
          if (error.error?.message) {
            alert(error.error.message);
          } else {
            alert('Failed to submit KYC. Please try again.');
          }
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.kycForm.controls).forEach(key => {
        const control = this.kycForm.get(key);
        control?.markAsTouched();
      });
    }
  }
}
