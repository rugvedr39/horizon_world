import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { PaymentService } from '../services/payment.service';
import { NotificationService } from '../services/notification.service';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

// Functional guard for payment verification
export const paymentGuard = () => {
  const authService = inject(AuthService);
  const paymentService = inject(PaymentService);
  const notificationService = inject(NotificationService);
  const router = inject(Router);
  
  const currentUser = authService.getCurrentUser();
  const adminLoginInProgress = localStorage.getItem('adminLoginInProgress');
  
  console.log('🔍 Payment Guard - Current User:', currentUser);
  console.log('🔍 Payment Guard - Admin login in progress:', adminLoginInProgress);
  
  if (!currentUser && !adminLoginInProgress) {
    console.log('❌ Payment Guard - No user found and no admin login in progress, redirecting to login');
    router.navigate(['/auth/login']);
    return false;
  }
  
  if (!currentUser && adminLoginInProgress) {
    console.log('⏳ Payment Guard - Admin login in progress, allowing access temporarily');
    return true;
  }

  // At this point, currentUser should not be null, but add explicit check for TypeScript
  if (!currentUser) {
    console.log('❌ Payment Guard - Unexpected: currentUser is null after checks');
    router.navigate(['/auth/login']);
    return false;
  }

  // Check if user has payments (any status)
  return paymentService.getPendingPayments(currentUser.id).pipe(
    map(response => {
      console.log('🔍 Payment Guard - API Response:', response);
      
      if (response.success && response.payments && response.payments.length > 0) {
        // Check if all payments are approved
        const allPaymentsApproved = response.payments.every(payment => payment.status === 'approved');
        
        if (allPaymentsApproved) {
          console.log('✅ Payment Guard - All payments approved, allowing access to dashboard');
          return true;
        } else {
          console.log('❌ Payment Guard - User has pending payments, redirecting to payment page');
          // If payments found but not all approved, redirect to payment page
          notificationService.showPaymentRequired();
          router.navigate(['/payment']);
          return false;
        }
      } else {
        console.log('✅ Payment Guard - No payments found, allowing access to dashboard');
        // If no payments found, allow access to dashboard
        return true;
      }
    }),
    catchError((error) => {
      console.error('❌ Payment Guard - Error:', error);
      // On error, redirect to payment page
      notificationService.showPaymentRequired();
      router.navigate(['/payment']);
      return of(false);
    })
  );
};

// Class-based guard for backward compatibility
@Injectable({
  providedIn: 'root'
})
export class PaymentGuard {
  constructor(
    private authService: AuthService,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    // For now, return true and let the functional guard handle the async check
    // This is a fallback for synchronous checks
    return true;
  }
} 