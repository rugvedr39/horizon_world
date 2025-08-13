import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PaymentService, Payment } from '../services/payment.service';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <!-- Payment Header -->
          <div class="text-center mb-5">
            <h1 class="display-4 text-white mb-3">💰 Complete Your Payments</h1>
            <p class="lead text-white-75">Please complete all 3 payments to activate your account</p>
            <div class="payment-summary">
              <div class="summary-content">
                <span class="summary-label">Total Amount:</span>
                <span class="summary-amount">₹{{ formatAmount(totalAmount) }}</span>
                <span class="summary-separator">|</span>
                <span class="summary-label">Status:</span>
                <span class="status-badge" [class]="getStatusBadgeClass()">{{ paymentStatus }}</span>
              </div>
            </div>
            <div class="alert alert-warning" *ngIf="totalAmount !== 599">
              <small>
                <i class="bi bi-exclamation-triangle me-1"></i>
                <strong>Note:</strong> This account was created with old payment amounts. 
                Current joining fee is ₹599 (Direct: ₹200, Upline: ₹300, Company: ₹99). 
                Consider creating a new account for updated amounts.
              </small>
            </div>
          </div>

          <!-- Payment Cards -->
          <div class="payment-grid" *ngIf="payments.length > 0">
            <div class="payment-card" *ngFor="let payment of payments" [class]="getPaymentCardClass(payment)">
              <!-- Card Header -->
              <div class="card-header">
                <div class="payment-type">
                  <i class="bi" [class]="getPaymentIcon(payment.payment_type)"></i>
                  <span>{{ getPaymentTitle(payment) }}</span>
                </div>
                <div class="amount-display">
                  <span class="currency">₹</span>
                  <span class="amount">{{ payment.amount }}</span>
                </div>
              </div>

                              <!-- QR Code Section -->
                <div class="qr-section">
                  <div class="qr-wrapper" (click)="downloadQrCode(payment)">
                    <img 
                      [src]="generateUpiQrCode(payment.upi_id, payment.amount)" 
                      alt="UPI QR Code"
                      class="qr-code"
                      (error)="onQrCodeError($event, payment)"
                      (load)="onQrCodeLoad($event, payment)"
                    >
                    <div class="qr-overlay">
                      <i class="bi bi-download"></i>
                      <span>Click to Download</span>
                    </div>
                    <div class="qr-loading" *ngIf="payment.qrLoading">
                      <i class="bi bi-arrow-clockwise spin"></i>
                      <span>Loading QR...</span>
                    </div>
                  </div>
                  <p class="qr-hint">Click QR code to download • Scan with any UPI app</p>
                </div>

              <!-- Payment Info -->
              <div class="payment-info">
                <div class="info-row">
                  <span class="label">Recipient:</span>
                  <span class="value">{{ payment.recipient_name }}</span>
                </div>
                <div class="info-row">
                  <span class="label">UPI ID:</span>
                  <span class="value upi-id clickable" 
                        (click)="copyUpiId(payment.upi_id)" 
                        [title]="'Click to copy: ' + payment.upi_id">
                    {{ payment.upi_id }}
                    <i class="bi bi-clipboard ms-2"></i>
                  </span>
                </div>
                <div class="info-row">
                  <span class="label">Description:</span>
                  <span class="value">{{ payment.description }}</span>
                </div>
              </div>

              <!-- Status Section -->
              <div class="status-section">
                <div class="status-indicator" [class]="getStatusClass(payment.status)">
                  <i class="bi" [class]="getStatusIcon(payment.status)"></i>
                  <span>{{ payment.status.toUpperCase() }}</span>
                </div>
              </div>

              <!-- Action Section -->
              <div class="action-section">
                <!-- Pending Status Actions -->
                <div *ngIf="payment.status === 'pending'" class="pending-actions">
                  <div class="payment-instructions">
                    <i class="bi bi-info-circle"></i>
                    <span>Scan QR code or pay ₹{{ payment.amount }} to {{ payment.recipient_name }}</span>
                  </div>
                  
                  <div class="utr-input-group">
                    <input 
                      type="text" 
                      class="utr-input" 
                      placeholder="Enter UTR Number after payment"
                      [(ngModel)]="payment.utr_number"
                    >
                    <button 
                      class="submit-btn"
                      (click)="submitUtr(payment)"
                      [disabled]="!payment.utr_number || payment.utr_number.trim() === ''"
                    >
                      <i class="bi bi-check-circle"></i>
                      Submit UTR
                    </button>
                  </div>

                  <button 
                    class="pay-btn"
                    (click)="makePayment(payment)"
                  >
                    <i class="bi bi-credit-card"></i>
                    Pay ₹{{ payment.amount }}
                  </button>
                </div>

                <!-- Paid Status Actions -->
                <div *ngIf="payment.status === 'paid'" class="paid-actions">
                  <input 
                    type="text" 
                    class="utr-input" 
                    placeholder="Enter UTR Number"
                    [(ngModel)]="payment.utr_number"
                    (blur)="submitUtr(payment)"
                  >
                </div>

                <!-- Approved Status Display -->
                <div *ngIf="payment.status === 'approved'" class="approved-display">
                  <i class="bi bi-check-circle-fill"></i>
                  <span>UTR: {{ payment.utr_number }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Payment Instructions -->
          <div class="card mt-4">
            <div class="card-body">
              <h5 class="card-title">📋 Payment Instructions</h5>
              <ol class="mb-0">
                <li>Scan the QR code with any UPI app (Google Pay, PhonePe, Paytm, etc.)</li>
                <li>The amount and UPI ID are pre-filled in the QR code</li>
                <li>Complete the payment in your UPI app</li>
                <li>After payment, you'll receive a UTR (Unique Transaction Reference) number</li>
                <li>Enter the UTR number in the input field and click "Submit UTR"</li>
                <li>Wait for the recipient to approve your payment</li>
                <li>Once all payments are approved, your account will be activated</li>
              </ol>
            </div>
          </div>

          <!-- Account Activation Status -->
          <div class="card mt-4" *ngIf="allPaymentsApproved">
            <div class="card-body text-center">
              <div class="alert alert-success">
                <h4><i class="bi bi-check-circle"></i> Account Activated!</h4>
                <p>All payments have been approved. Your account is now active.</p>
                <button class="btn btn-success" (click)="goToDashboard()">
                  <i class="bi bi-arrow-right me-2"></i>Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Payment Summary */
    .payment-summary {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05));
      border-radius: 20px;
      padding: 1.5rem 2rem;
      margin: 2rem auto;
      max-width: 500px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      box-shadow: 0 10px 30px rgba(111, 66, 193, 0.3);
    }

    .summary-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .summary-label {
      font-weight: 700;
      color: white;
      opacity: 0.9;
      font-size: 1rem;
    }

    .summary-amount {
      font-weight: 800;
      color: white;
      font-size: 1.2rem;
      text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
    }

    .summary-separator {
      color: white;
      opacity: 0.6;
      font-weight: 600;
      margin: 0 0.5rem;
    }

    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 700;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border: 2px solid;
      transition: all 0.3s ease;
    }

    .status-badge.pending {
      background: linear-gradient(145deg, rgba(255, 193, 7, 0.2), rgba(255, 193, 7, 0.1));
      color: #ffc107;
      border-color: rgba(255, 193, 7, 0.5);
      box-shadow: 0 5px 15px rgba(255, 193, 7, 0.3);
    }

    .status-badge.paid {
      background: linear-gradient(145deg, rgba(40, 167, 69, 0.2), rgba(40, 167, 69, 0.1));
      color: #28a745;
      border-color: rgba(40, 167, 69, 0.5);
      box-shadow: 0 5px 15px rgba(40, 167, 69, 0.3);
    }

    .status-badge.approved {
      background: linear-gradient(145deg, rgba(40, 167, 69, 0.2), rgba(40, 167, 69, 0.1));
      color: #28a745;
      border-color: rgba(40, 167, 69, 0.5);
      box-shadow: 0 5px 15px rgba(40, 167, 69, 0.3);
    }

    .payment-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
      gap: 3rem;
      margin-top: 2rem;
      padding: 1rem;
    }

    @media (max-width: 768px) {
      .payment-summary {
        margin: 1.5rem auto;
        padding: 1rem 1.5rem;
      }

      .summary-content {
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
      }

      .summary-separator {
        display: none;
      }

      .payment-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
        padding: 0.5rem;
      }
      
      .payment-card {
        min-height: auto;
        padding: 2rem;
      }
      
      .qr-code {
        width: 150px;
        height: 150px;
      }
      
      .amount {
        font-size: 2rem;
      }
      
      .payment-type {
        font-size: 1rem;
      }

      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.75rem;
      }

      .info-row .label {
        min-width: auto;
        font-size: 0.8rem;
        padding-top: 0;
      }

      .info-row .value {
        text-align: left;
        width: 100%;
        margin-top: 0;
      }

      .upi-id {
        min-width: auto;
        width: 100%;
        font-size: 0.9rem;
        padding: 0.5rem 1rem;
        margin-top: 0;
      }
    }

    .payment-card {
      background: linear-gradient(145deg, #6f42c1 0%, #8b5cf6 50%, #a855f7 100%);
      border-radius: 25px;
      padding: 2.5rem;
      color: white;
      position: relative;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 
        0 20px 40px rgba(111, 66, 193, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.1);
      min-height: 600px;
      display: flex;
      flex-direction: column;
    }

    .payment-card::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: conic-gradient(
        from 0deg,
        transparent,
        rgba(255, 255, 255, 0.1),
        transparent,
        rgba(255, 255, 255, 0.05),
        transparent
      );
      animation: rotate 8s linear infinite;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .payment-card:hover::before {
      opacity: 1;
    }

    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .payment-card::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 70% 80%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
      border-radius: 25px;
      pointer-events: none;
    }

    .payment-card:hover {
      transform: translateY(-15px) scale(1.02);
      box-shadow: 
        0 30px 60px rgba(111, 66, 193, 0.4),
        0 0 0 1px rgba(255, 255, 255, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    .payment-card > * {
      position: relative;
      z-index: 2;
    }

    /* Card Header */
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid rgba(255, 255, 255, 0.3);
      position: relative;
      flex-shrink: 0;
    }

    .card-header::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 50px;
      height: 2px;
      background: linear-gradient(90deg, white, transparent);
      border-radius: 1px;
    }

    .payment-type {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.2rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .payment-type i {
      font-size: 1.5rem;
      color: white;
      text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    .amount-display {
      display: flex;
      align-items: baseline;
      gap: 0.25rem;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      padding: 0.75rem 1.5rem;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      backdrop-filter: blur(10px);
    }

    .currency {
      font-size: 1.2rem;
      opacity: 0.9;
      font-weight: 600;
    }

    .amount {
      font-size: 2.5rem;
      font-weight: 800;
      color: white;
      text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
    }

    /* QR Section */
    .qr-section {
      text-align: center;
      margin-bottom: 2rem;
      position: relative;
      flex-shrink: 0;
    }

    .qr-wrapper {
      position: relative;
      display: inline-block;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      border-radius: 20px;
      padding: 1rem;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .qr-wrapper:hover {
      transform: scale(1.05);
      box-shadow: 0 15px 35px rgba(111, 66, 193, 0.4);
      border-color: rgba(255, 255, 255, 0.5);
    }

    .qr-code {
      width: 200px;
      height: 200px;
      border-radius: 20px;
      border: 3px solid rgba(255, 255, 255, 0.5);
      background: white;
      box-shadow: 
        0 10px 30px rgba(0, 0, 0, 0.3),
        0 0 0 1px rgba(255, 255, 255, 0.2);
      transition: all 0.3s ease;
    }

    .qr-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(145deg, rgba(111, 66, 193, 0.9), rgba(139, 92, 246, 0.7));
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: 20px;
      opacity: 0;
      transition: all 0.3s ease;
      gap: 0.75rem;
      backdrop-filter: blur(5px);
    }

    .qr-wrapper:hover .qr-overlay {
      opacity: 1;
    }

    .qr-overlay i {
      font-size: 2rem;
      color: white;
      animation: bounce 1s ease-in-out infinite;
    }

    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    .qr-hint {
      margin-top: 1rem;
      font-size: 0.95rem;
      opacity: 0.9;
      font-weight: 500;
      color: white;
    }

    .qr-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      color: white;
      background: rgba(111, 66, 193, 0.9);
      padding: 1rem;
      border-radius: 12px;
      backdrop-filter: blur(10px);
    }

    .qr-loading i {
      font-size: 1.5rem;
      animation: spin 1s linear infinite;
    }

    .qr-loading span {
      font-size: 0.8rem;
      font-weight: 500;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Payment Info */
    .payment-info {
      margin-bottom: 2rem;
      flex: 1;
    }

    .info-row {
      display: flex;
      align-items: flex-start;
      margin-bottom: 1rem;
      padding: 1.2rem;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
      min-height: 60px;
      gap: 1.5rem;
    }

    .info-row .label {
      flex-shrink: 0;
      min-width: 120px;
      font-size: 0.9rem;
      font-weight: 700;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding-top: 0.5rem;
    }

    .info-row .value {
      flex: 1;
      text-align: left;
      word-break: break-word;
      min-width: 0;
      line-height: 1.4;
    }

    .info-row .value.upi-id {
      text-align: left;
      justify-content: flex-start;
    }

    .info-row:hover {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      transform: translateX(5px);
    }

    .label {
      font-weight: 700;
      opacity: 0.9;
      color: white;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .value {
      font-weight: 600;
      color: white;
    }

    .upi-id {
      font-family: 'Courier New', monospace;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      padding: 0.75rem 1.2rem;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      font-weight: 600;
      transition: all 0.3s ease;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 250px;
      word-break: break-all;
      white-space: normal;
      line-height: 1.2;
      margin-top: 0.25rem;
    }

    .upi-id.clickable {
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .upi-id.clickable:hover {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.2));
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(255, 255, 255, 0.2);
    }

    .upi-id.clickable i {
      font-size: 0.9rem;
      opacity: 0.8;
      transition: all 0.3s ease;
    }

    .upi-id.clickable:hover i {
      opacity: 1;
      transform: scale(1.1);
    }

    /* Status Section */
    .status-section {
      margin-bottom: 2rem;
      text-align: center;
      margin-top: auto;
    }

    .status-indicator {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 2rem;
      border-radius: 30px;
      font-weight: 700;
      font-size: 1rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      position: relative;
      overflow: hidden;
    }

    .status-indicator::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s ease;
    }

    .status-indicator:hover::before {
      left: 100%;
    }

    .status-indicator.pending {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 5px 15px rgba(255, 255, 255, 0.3);
    }

    .status-indicator.paid {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 5px 15px rgba(255, 255, 255, 0.3);
    }

    .status-indicator.approved {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 5px 15px rgba(255, 255, 255, 0.3);
    }

    /* Action Section */
    .action-section {
      margin-top: 1.5rem;
      margin-top: auto;
    }

    .pending-actions {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .payment-instructions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      border-radius: 12px;
      font-size: 0.95rem;
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
    }

    .utr-input-group {
      display: flex;
      gap: 1rem;
    }

    .utr-input {
      flex: 1;
      padding: 1rem;
      border: none;
      border-radius: 12px;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.9));
      color: #333;
      font-size: 1rem;
      font-weight: 600;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .utr-input:focus {
      outline: none;
      box-shadow: 0 0 0 3px rgba(111, 66, 193, 0.5), 0 10px 25px rgba(0, 0, 0, 0.2);
      transform: translateY(-2px);
    }

    .submit-btn {
      padding: 1rem 1.5rem;
      border: none;
      border-radius: 12px;
      background: linear-gradient(145deg, #6f42c1, #8b5cf6);
      color: white;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 5px 15px rgba(111, 66, 193, 0.3);
    }

    .submit-btn:hover:not(:disabled) {
      background: linear-gradient(145deg, #5a32a3, #7c3aed);
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(111, 66, 193, 0.4);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .pay-btn {
      width: 100%;
      padding: 1.25rem;
      border: none;
      border-radius: 15px;
      background: linear-gradient(145deg, white, #f8f9fa, white);
      background-size: 200% 200%;
      color: #6f42c1;
      font-weight: 800;
      font-size: 1.1rem;
      cursor: pointer;
      transition: all 0.4s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      box-shadow: 0 10px 30px rgba(255, 255, 255, 0.4);
      animation: gradientShift 3s ease-in-out infinite;
    }

    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }

    .pay-btn:hover {
      transform: translateY(-5px) scale(1.02);
      box-shadow: 0 15px 40px rgba(255, 255, 255, 0.6);
      animation: none;
      background-position: 100% 50%;
    }

    .paid-actions {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .approved-display {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 1.5rem;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      border-radius: 15px;
      color: white;
      font-weight: 700;
      border: 2px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 5px 15px rgba(255, 255, 255, 0.3);
    }

    .approved-display i {
      font-size: 1.5rem;
      animation: pulse 2s ease-in-out infinite;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .payment-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
        padding: 0.5rem;
      }

      .payment-card {
        padding: 2rem;
      }

      .qr-code {
        width: 180px;
        height: 180px;
      }

      .amount {
        font-size: 2rem;
      }

      .utr-input-group {
        flex-direction: column;
      }
    }

    @media (max-width: 576px) {
      .payment-card {
        padding: 1.5rem;
      }

      .qr-code {
        width: 160px;
        height: 160px;
      }

      .card-header {
        flex-direction: column;
        gap: 1.5rem;
        text-align: center;
      }

      .payment-type {
        font-size: 1rem;
      }

      .amount {
        font-size: 1.75rem;
      }
    }

    /* Legacy card styles for other cards */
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

    .alert {
      border-radius: 10px;
      border: none;
    }
  `]
})
export class PaymentComponent implements OnInit {
  payments: Payment[] = [];
  totalAmount = 0;
  paymentStatus = 'pending';
  allPaymentsApproved = false;

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.paymentService.getPendingPayments(currentUser.id).subscribe({
      next: (response) => {
        if (response.success && response.payments) {
          this.payments = response.payments.map(payment => ({
            ...payment,
            qrLoading: true
          }));
          this.calculateTotalAmount();
          this.updatePaymentStatus();
        }
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        if (error.status === 401) {
          // Token expired or invalid, redirect to login
          this.authService.logout();
          this.router.navigate(['/auth/login']);
        }
      }
    });
  }

  calculateTotalAmount(): void {
    // Ensure all amounts are numbers and calculate total
    this.totalAmount = this.payments.reduce((sum, payment) => {
      const amount = typeof payment.amount === 'string' ? parseFloat(payment.amount) : payment.amount;
      return sum + amount;
    }, 0);
    
    console.log('Payment amounts:', this.payments.map(p => ({ type: p.payment_type, amount: p.amount, amountType: typeof p.amount })));
    console.log('Total amount:', this.totalAmount);
  }

  updatePaymentStatus(): void {
    const approvedCount = this.payments.filter(p => p.status === 'approved').length;
    const totalCount = this.payments.length;

    if (approvedCount === totalCount) {
      this.paymentStatus = 'completed';
      this.allPaymentsApproved = true;
      // Show success notification when all payments are completed
      this.notificationService.showPaymentCompleted();
    } else if (approvedCount > 0) {
      this.paymentStatus = 'partial';
    } else {
      this.paymentStatus = 'pending';
    }
  }

  getPaymentTitle(payment: Payment): string {
    switch (payment.payment_type) {
      case 'direct': return 'Direct Referrer';
      case 'upline': 
        // Check if the upline payment is going to company (no upline found)
        if (payment.recipient_name && payment.recipient_name.includes('Company')) {
          return 'Upline Payment (Company Default)';
        }
        return 'Upline Payment';
      case 'company': return 'Company Fee';
      default: return 'Payment';
    }
  }

  getPaymentIcon(paymentType: string): string {
    switch (paymentType) {
      case 'direct': return 'bi-person-check-fill';
      case 'upline': return 'bi-arrow-up-circle-fill';
      case 'company': return 'bi-building-fill';
      default: return 'bi-credit-card-fill';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending': return 'bi-clock-fill';
      case 'paid': return 'bi-hourglass-split';
      case 'approved': return 'bi-check-circle-fill';
      case 'rejected': return 'bi-x-circle-fill';
      default: return 'bi-question-circle-fill';
    }
  }

  getPaymentCardClass(payment: Payment): string {
    return `payment-card ${payment.status}`;
  }

  getStatusClass(status: string): string {
    return `status-badge ${status}`;
  }

  getStatusBadgeClass(): string {
    if (this.allPaymentsApproved) {
      return 'approved';
    } else if (this.paymentStatus === 'paid') {
      return 'paid';
    } else {
      return 'pending';
    }
  }

  formatAmount(amount: number): string {
    return amount.toFixed(2);
  }

  generateUpiQrCode(upiId: string, amount: number): string {
    // Generate UPI QR code URL with amount and UPI ID
    const upiUrl = `upi://pay?pa=${upiId}&am=${amount}&cu=INR&tn=HorizonWorld`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUrl)}&format=png&margin=10`;
    
    // Debug: Log the generated URL
    console.log('Generated QR URL:', qrUrl);
    console.log('UPI ID:', upiId, 'Amount:', amount);
    
    return qrUrl;
  }

  downloadQrCode(payment: Payment): void {
    const qrCodeUrl = this.generateUpiQrCode(payment.upi_id, payment.amount);
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `payment_${payment.payment_type}_${payment.amount}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success notification
    this.notificationService.show({
      type: 'success',
      message: 'QR code downloaded successfully!',
      duration: 3000
    });
  }

  copyUpiId(upiId: string): void {
    navigator.clipboard.writeText(upiId).then(() => {
      // Show success notification
      this.notificationService.show({
        type: 'success',
        message: 'UPI ID copied to clipboard!',
        duration: 3000
      });
    }).catch(err => {
      console.error('Failed to copy UPI ID:', err);
      this.notificationService.show({
        type: 'error',
        message: 'Failed to copy UPI ID',
        duration: 3000
      });
    });
  }

  onQrCodeLoad(event: Event, payment: Payment): void {
    payment.qrLoading = false;
  }

  onQrCodeError(event: Event, payment: Payment): void {
    payment.qrLoading = false;
    console.error('QR code failed to load for payment:', payment.id);
    
    // Try alternative QR code service
    const img = event.target as HTMLImageElement;
    const upiUrl = `upi://pay?pa=${payment.upi_id}&am=${payment.amount}&cu=INR&tn=HorizonWorld`;
    const alternativeUrl = `https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=${encodeURIComponent(upiUrl)}`;
    
    console.log('Trying alternative QR service:', alternativeUrl);
    img.src = alternativeUrl;
    
    this.notificationService.show({
      type: 'warning',
      message: 'QR code loading, please wait...',
      duration: 2000
    });
  }

  makePayment(payment: Payment): void {
    // In P2P system, user makes payment externally and then enters UTR
    // Show instructions for external payment
    const message = `Please make payment of ₹${payment.amount} to ${payment.recipient_name} (${payment.upi_id}) using your UPI app (Google Pay, PhonePe, etc.) and then enter the UTR number below.`;
    alert(message);
    
    // Focus on UTR input field
    setTimeout(() => {
      const utrInput = document.querySelector(`input[placeholder="Enter UTR Number after payment"]`) as HTMLInputElement;
      if (utrInput) {
        utrInput.focus();
      }
    }, 100);
  }

  submitUtr(payment: Payment): void {
    if (!payment.utr_number || payment.utr_number.trim() === '') {
      alert('Please enter a valid UTR number');
      return;
    }

    this.paymentService.submitUtr(payment.id, payment.utr_number).subscribe({
      next: (response) => {
        if (response.success) {
          payment.status = 'paid';
          payment.payment_date = new Date().toISOString();
          this.updatePaymentStatus();
          alert('UTR number submitted successfully. Waiting for approval.');
        } else {
          alert('Failed to submit UTR number: ' + response.message);
        }
      },
      error: (error) => {
        console.error('Error submitting UTR:', error);
        alert('Failed to submit UTR number');
      }
    });
  }

  goToDashboard(): void {
    console.log('🚀 Navigating to dashboard...');
    this.router.navigate(['/dashboard']).then(success => {
      if (success) {
        console.log('✅ Successfully navigated to dashboard');
      } else {
        console.log('❌ Failed to navigate to dashboard');
        // If navigation fails, try to reload the page
        window.location.href = '/dashboard';
      }
    }).catch(error => {
      console.error('❌ Navigation error:', error);
      // Fallback: redirect to dashboard
      window.location.href = '/dashboard';
    });
  }
} 