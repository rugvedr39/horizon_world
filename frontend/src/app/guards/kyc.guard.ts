import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { KYCService } from '../services/kyc.service';
import { NotificationService } from '../services/notification.service';
import { Observable, map, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class kycGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private kycService: KYCService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    // Check if user is authenticated first
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return of(false);
    }

    // Check KYC status
    return this.kycService.getKYCStatus().pipe(
      map(response => {
        if (response.success) {
          const kycStatus = response.data;
          
          // Allow access if KYC is approved
          if (kycStatus.kyc_status === 'approved') {
            return true;
          }
          
          // Allow access if within grace period (24 hours from registration)
          if (kycStatus.grace_period_active && kycStatus.hours_left > 0) {
            return true;
          }
          
          // Block access and redirect to dashboard with KYC notification
          this.notificationService.show({
            type: 'warning',
            message: 'KYC verification required to access this feature. Please complete your KYC verification first.',
            duration: 5000
          });
          this.router.navigate(['/dashboard']);
          return false;
        }
        
        // If KYC service fails, block access
        this.notificationService.show({
          type: 'error',
          message: 'Unable to verify KYC status. Please try again later.',
          duration: 3000
        });
        this.router.navigate(['/dashboard']);
        return false;
      }),
      catchError(error => {
        console.error('KYC guard error:', error);
        // On error, block access and redirect to dashboard
        this.notificationService.show({
          type: 'error',
          message: 'Error checking KYC status. Please try again later.',
          duration: 3000
        });
        this.router.navigate(['/dashboard']);
        return of(false);
      })
    );
  }
}
