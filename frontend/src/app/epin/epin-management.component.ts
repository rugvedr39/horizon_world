import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EpinService, UserEpin, EpinTransferRequest } from '../services/epin.service';
import { AuthService } from '../services/auth.service';

interface TransferForm {
  selectedEpins: string[];
  targetUserId: number | null;
  targetUsername: string;
  notes: string;
}

@Component({
  selector: 'app-epin-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="row">
        <div class="col-12">
          <!-- Header -->
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2><i class="bi bi-ticket-perforated me-2"></i>E-PIN Management</h2>
              <p class="text-muted">Manage your E-PINs and transfer them to other users</p>
            </div>
            <button class="btn btn-outline-primary" (click)="refreshEpins()">
              <i class="bi bi-arrow-clockwise me-2"></i>Refresh
            </button>
          </div>

          <!-- Stats Cards -->
          <div class="row mb-4" *ngIf="epinData">
            <div class="col-md-3 col-sm-6 mb-3">
              <div class="card bg-primary text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinData.total_epins }}</h4>
                      <p class="mb-0">Total E-PINs</p>
                    </div>
                    <i class="bi bi-ticket-perforated display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-md-3 col-sm-6 mb-3">
              <div class="card bg-success text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinData.unused_epins }}</h4>
                      <p class="mb-0">Available</p>
                    </div>
                    <i class="bi bi-check-circle display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-md-3 col-sm-6 mb-3">
              <div class="card bg-secondary text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ epinData.used_epins }}</h4>
                      <p class="mb-0">Used</p>
                    </div>
                    <i class="bi bi-check-circle-fill display-6"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-md-3 col-sm-6 mb-3">
              <div class="card bg-info text-white">
                <div class="card-body">
                  <div class="d-flex justify-content-between">
                    <div>
                      <h4 class="mb-0">{{ getSelectedCount() }}</h4>
                      <p class="mb-0">Selected</p>
                    </div>
                    <i class="bi bi-check2-square display-6"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Transfer Section -->
          <div class="card mb-4" *ngIf="getUnusedEpins().length > 0">
            <div class="card-header">
              <h5 class="mb-0"><i class="bi bi-arrow-right-circle me-2"></i>Transfer E-PINs</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <label class="form-label">Target Username</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    [(ngModel)]="transferForm.targetUsername"
                    placeholder="e.g., H12345678"
                    pattern="H[0-9]{8}"
                  >
                </div>
                <div class="col-md-6">
                  <label class="form-label">Notes (Optional)</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    [(ngModel)]="transferForm.notes"
                    placeholder="Transfer notes"
                  >
                </div>
              </div>
              <div class="mt-3">
                <button 
                  class="btn btn-primary me-2" 
                  [disabled]="!canTransfer() || isLoading"
                  (click)="transferSelectedEpins()"
                >
                  <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <i *ngIf="!isLoading" class="bi bi-send me-2"></i>
                  Transfer Selected ({{ getSelectedCount() }})
                </button>
                <button class="btn btn-outline-secondary" (click)="selectAllUnused()">
                  <i class="bi bi-check-all me-2"></i>Select All Unused
                </button>
                <button class="btn btn-outline-warning ms-2" (click)="clearSelection()">
                  <i class="bi bi-x-square me-2"></i>Clear Selection
                </button>
              </div>
            </div>
          </div>

          <!-- E-PINs List -->
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0"><i class="bi bi-list-ul me-2"></i>Your E-PINs</h5>
              <div class="btn-group" role="group">
                <input type="radio" class="btn-check" name="statusFilter" id="all" [(ngModel)]="statusFilter" value="all" (change)="filterEpins()">
                <label class="btn btn-outline-primary" for="all">All</label>
                
                <input type="radio" class="btn-check" name="statusFilter" id="unused" [(ngModel)]="statusFilter" value="unused" (change)="filterEpins()">
                <label class="btn btn-outline-success" for="unused">Unused</label>
                
                <input type="radio" class="btn-check" name="statusFilter" id="used" [(ngModel)]="statusFilter" value="used" (change)="filterEpins()">
                <label class="btn btn-outline-secondary" for="used">Used</label>
              </div>
            </div>
            <div class="card-body">
              <!-- Loading -->
              <div *ngIf="isLoading && !epinData" class="text-center py-4">
                <div class="spinner-border text-primary me-2"></div>
                <span>Loading E-PINs...</span>
              </div>

              <!-- Empty State -->
              <div *ngIf="!isLoading && (!epinData || epinData.epins.length === 0)" class="text-center py-5">
                <i class="bi bi-ticket-perforated display-1 text-muted mb-3"></i>
                <h5 class="text-muted">No E-PINs Found</h5>
                <p class="text-muted">You don't have any E-PINs yet.</p>
              </div>

              <!-- E-PINs Table -->
              <div class="table-responsive" *ngIf="filteredEpins.length > 0">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th width="50">
                        <input 
                          type="checkbox" 
                          class="form-check-input"
                          [checked]="isAllUnusedSelected()"
                          [indeterminate]="isSomeUnusedSelected()"
                          (change)="toggleAllUnused($event)"
                        >
                      </th>
                      <th>E-PIN Code</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Used By</th>
                      <th>Used At</th>
                      <th>Expires</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let epin of filteredEpins" [class.table-success]="epin.status === 'unused'" [class.table-secondary]="epin.status === 'used'">
                      <td>
                        <input 
                          type="checkbox" 
                          class="form-check-input"
                          [value]="epin.epin_code"
                          [checked]="transferForm.selectedEpins.includes(epin.epin_code)"
                          [disabled]="epin.status !== 'unused'"
                          (change)="toggleEpinSelection(epin.epin_code, $event)"
                        >
                      </td>
                      <td>
                        <span class="badge bg-dark font-monospace">{{ epin.epin_code }}</span>
                      </td>
                      <td>
                        <span 
                          class="badge"
                          [class.bg-success]="epin.status === 'unused'"
                          [class.bg-secondary]="epin.status === 'used'"
                          [class.bg-warning]="epin.status === 'expired'"
                          [class.bg-danger]="epin.status === 'blocked'"
                        >
                          <i [class]="epinService.getEpinStatusIcon(epin.status)" class="me-1"></i>
                          {{ epin.status | titlecase }}
                        </span>
                      </td>
                      <td>{{ epin.created_at | date:'short' }}</td>
                      <td>{{ epin.used_by_name || '-' }}</td>
                      <td>{{ epin.used_at ? (epin.used_at | date:'short') : '-' }}</td>
                      <td>{{ epin.expires_at ? (epin.expires_at | date:'short') : 'Never' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- No Filtered Results -->
              <div *ngIf="epinData && epinData.epins.length > 0 && filteredEpins.length === 0" class="text-center py-4">
                <i class="bi bi-funnel display-4 text-muted mb-3"></i>
                <h6 class="text-muted">No E-PINs match the selected filter</h6>
                <button class="btn btn-outline-primary btn-sm" (click)="statusFilter = 'all'; filterEpins()">
                  Show All E-PINs
                </button>
              </div>
            </div>
          </div>

          <!-- Success/Error Messages -->
          <div class="alert alert-success mt-3" *ngIf="successMessage">
            <i class="bi bi-check-circle me-2"></i>{{ successMessage }}
          </div>
          
          <div class="alert alert-danger mt-3" *ngIf="errorMessage">
            <i class="bi bi-exclamation-triangle me-2"></i>{{ errorMessage }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      border-radius: 15px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .badge {
      font-size: 0.85em;
    }

    .font-monospace {
      font-family: 'Courier New', monospace;
      letter-spacing: 1px;
    }

    .table th {
      border-top: none;
      font-weight: 600;
      color: #495057;
    }

    .table-hover tbody tr:hover {
      background-color: rgba(0, 123, 255, 0.05);
    }

    .btn-check:checked + .btn {
      background-color: var(--bs-primary);
      border-color: var(--bs-primary);
      color: white;
    }

    .display-6 {
      opacity: 0.7;
    }
  `]
})
export class EpinManagementComponent implements OnInit {
  epinData: any = null;
  filteredEpins: UserEpin[] = [];
  isLoading = false;
  statusFilter = 'all';
  successMessage = '';
  errorMessage = '';

  transferForm: TransferForm = {
    selectedEpins: [],
    targetUserId: null,
    targetUsername: '',
    notes: ''
  };

  constructor(
    public epinService: EpinService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserEpins();
  }

  loadUserEpins(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.epinService.getUserEpins().subscribe({
      next: (response) => {
        if (response.success) {
          this.epinData = response.data;
          this.filterEpins();
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load E-PINs';
        this.isLoading = false;
      }
    });
  }

  refreshEpins(): void {
    this.loadUserEpins();
  }

  filterEpins(): void {
    if (!this.epinData) return;

    switch (this.statusFilter) {
      case 'unused':
        this.filteredEpins = this.epinData.epins.filter((epin: UserEpin) => epin.status === 'unused');
        break;
      case 'used':
        this.filteredEpins = this.epinData.epins.filter((epin: UserEpin) => epin.status === 'used');
        break;
      default:
        this.filteredEpins = this.epinData.epins;
    }
  }

  getUnusedEpins(): UserEpin[] {
    return this.epinData ? this.epinData.epins.filter((epin: UserEpin) => epin.status === 'unused') : [];
  }

  getSelectedCount(): number {
    return this.transferForm.selectedEpins.length;
  }

  toggleEpinSelection(epinCode: string, event: any): void {
    if (event.target.checked) {
      if (!this.transferForm.selectedEpins.includes(epinCode)) {
        this.transferForm.selectedEpins.push(epinCode);
      }
    } else {
      this.transferForm.selectedEpins = this.transferForm.selectedEpins.filter(code => code !== epinCode);
    }
  }

  selectAllUnused(): void {
    const unusedEpins = this.getUnusedEpins();
    this.transferForm.selectedEpins = unusedEpins.map(epin => epin.epin_code);
  }

  clearSelection(): void {
    this.transferForm.selectedEpins = [];
  }

  isAllUnusedSelected(): boolean {
    const unusedEpins = this.getUnusedEpins();
    return unusedEpins.length > 0 && unusedEpins.every(epin => this.transferForm.selectedEpins.includes(epin.epin_code));
  }

  isSomeUnusedSelected(): boolean {
    const unusedEpins = this.getUnusedEpins();
    const selectedCount = unusedEpins.filter(epin => this.transferForm.selectedEpins.includes(epin.epin_code)).length;
    return selectedCount > 0 && selectedCount < unusedEpins.length;
  }

  toggleAllUnused(event: any): void {
    if (event.target.checked) {
      this.selectAllUnused();
    } else {
      this.clearSelection();
    }
  }

  canTransfer(): boolean {
    return this.transferForm.selectedEpins.length > 0 && 
           this.transferForm.targetUsername.trim() !== '' &&
           /^H[0-9]{8}$/.test(this.transferForm.targetUsername);
  }

  transferSelectedEpins(): void {
    if (!this.canTransfer()) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // First, resolve the username to get user ID
    this.epinService.resolveUsername(this.transferForm.targetUsername.trim()).subscribe({
      next: (userResponse) => {
        if (userResponse.success && userResponse.data) {
          // Username resolved successfully, now perform the transfer
          const transferData: EpinTransferRequest = {
            epin_codes: this.transferForm.selectedEpins,
            to_user_id: userResponse.data.id,
            notes: this.transferForm.notes
          };

          this.epinService.transferEpins(transferData).subscribe({
            next: (response) => {
              this.isLoading = false;
              if (response.success) {
                this.successMessage = `Successfully transferred ${response.data.transferred_count} E-PINs to ${response.data.target_user}`;
                if (response.data.failed_count > 0) {
                  this.successMessage += `. ${response.data.failed_count} transfers failed.`;
                }
                this.transferForm.selectedEpins = [];
                this.transferForm.targetUsername = '';
                this.transferForm.notes = '';
                this.loadUserEpins(); // Refresh the list
              }
            },
            error: (error) => {
              this.isLoading = false;
              this.errorMessage = error.error?.message || 'Transfer failed';
            }
          });
        } else {
          this.isLoading = false;
          this.errorMessage = userResponse.message || 'User not found';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 404) {
          if (error.error?.message?.includes('completed 3 people')) {
            this.errorMessage = 'This user has reached the maximum limit. Please use a different username.';
          } else if (error.error?.message?.includes('not found')) {
            this.errorMessage = 'Username not found. Please check and try again.';
          } else {
            this.errorMessage = error.error?.message || 'User not found';
          }
        } else if (error.status === 0) {
          this.errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          this.errorMessage = error.error?.message || 'Unable to verify username. Please try again.';
        }
      }
    });
  }
}
