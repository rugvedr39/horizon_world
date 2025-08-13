import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mt-5">
      <div class="row">
        <div class="col-12">
          <h1 class="display-4 text-white mb-4">🎯 Dashboard</h1>
          <p class="lead text-white-75">Welcome to your Horizon World dashboard</p>
          
          <div class="row g-4 mt-4">
            <div class="col-md-4">
              <div class="card">
                <div class="card-body text-center">
                  <i class="bi bi-people display-4 text-primary"></i>
                  <h5 class="card-title mt-3">My TeamWork</h5>
                  <p class="card-text">View and manage your helping TeamWork</p>
                  <button class="btn btn-primary" (click)="viewNetwork()">View Teamwork</button>
                </div>
              </div>
            </div>
            
            <div class="col-md-4">
              <div class="card">
                <div class="card-body text-center">
                  <i class="bi bi-cash-coin display-4 text-success"></i>
                  <h5 class="card-title mt-3">Helps</h5>
                  <p class="card-text">Track your Helps</p>
                  <button class="btn btn-success" (click)="viewEarnings()">View Helps</button>
                </div>
              </div>
            </div>
            
            <div class="col-md-4">
              <div class="card">
                <div class="card-body text-center">
                  <i class="bi bi-receipt display-4 text-warning"></i>
                  <h5 class="card-title mt-3">Helps History</h5>
                  <p class="card-text">View all payment transactions</p>
                  <button class="btn btn-warning" (click)="viewPaymentHistory()">Helps History</button>
                </div>
              </div>
            </div>
            
            <div class="col-md-4">
              <div class="card">
                <div class="card-body text-center">
                  <i class="bi bi-gear display-4 text-info"></i>
                  <h5 class="card-title mt-3">Settings</h5>
                  <p class="card-text">Manage your account settings</p>
                  <button class="btn btn-info" (click)="viewSettings()">Settings</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Payment Approval Section -->
          <div class="row mt-5">
            <div class="col-12">
              <div class="card">
                <div class="card-body text-center">
                  <i class="bi bi-check-circle display-4 text-warning"></i>
                  <h5 class="card-title mt-3">Helps Approvals</h5>
                  <p class="card-text">Review and approve incoming Helps from your Teamworks</p>
                  <button class="btn btn-warning" (click)="viewPaymentApprovals()">View Approvals</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Stats -->
          <div class="row mt-5">
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-primary">0</h3>
                  <p class="mb-0">Direct Referrals</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-success">₹0</h3>
                  <p class="mb-0">Total helps</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-info">Level 0</h3>
                  <p class="mb-0">Current Level</p>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-center">
                <div class="card-body">
                  <h3 class="text-warning">0</h3>
                  <p class="mb-0">Pending Approvals</p>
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
  `]
})
export class DashboardComponent {
  
  constructor(private router: Router) {}

  viewNetwork(): void {
    this.router.navigate(['/network']);
  }

  viewEarnings(): void {
    this.router.navigate(['/earnings']);
  }

  viewSettings(): void {
    this.router.navigate(['/settings']);
  }

  viewPaymentApprovals(): void {
    this.router.navigate(['/payment/approval']);
  }

  viewPaymentHistory(): void {
    this.router.navigate(['/payment/history']);
  }
} 