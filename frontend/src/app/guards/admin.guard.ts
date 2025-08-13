import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Check if user is authenticated
  if (!authService.isAuthenticated()) {
    router.navigate(['/admin/login']);
    return false;
  }
  
  // Check if user is admin
  if (!authService.isAdmin()) {
    router.navigate(['/auth/login']);
    return false;
  }
  
  return true;
};

@Injectable({
  providedIn: 'root'
})
export class AdminGuard {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/admin-login']);
      return false;
    }
    
    // Check if user is admin
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/auth/login']);
      return false;
    }
    
    return true;
  }
} 