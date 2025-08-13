import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  avatar?: string;
  created_at?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  upi_id: string;
  phone: string;
  referrer_username: string; // Made required
  epin_code: string; // E-PIN required for registration
}

export interface ApiResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data?: {
    username: string;
    description: string;
  };
  user_id?: number;
  username?: string;
  payments?: {
    direct: {
      title: string;
      amount: number;
      upi_id: string;
      recipient_name: string;
      description: string;
    };
    upline: {
      title: string;
      amount: number;
      upi_id: string;
      recipient_name: string;
      description: string;
    };
    company: {
      title: string;
      amount: number;
      upi_id: string;
      recipient_name: string;
      description: string;
    };
  };
  total_amount?: number;
  payment_status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public readonly API_URL = environment.apiUrl;
  public readonly apiUrl = environment.apiUrl; // Add this for compatibility

  constructor(private http: HttpClient, private router: Router) {
    // Check for existing session
    const savedUser = localStorage.getItem('currentUser');
    const token = localStorage.getItem('authToken');
    const adminLoginInProgress = localStorage.getItem('adminLoginInProgress');
    
    console.log('AuthService Constructor - savedUser:', savedUser);
    console.log('AuthService Constructor - token:', !!token);
    console.log('AuthService Constructor - adminLoginInProgress:', adminLoginInProgress);
    
    if (savedUser && token) {
      const user = JSON.parse(savedUser);
      this.currentUserSubject.next(user);
      console.log('AuthService Constructor - User restored:', user);
      
      // Clear admin login flag if it exists
      if (adminLoginInProgress) {
        localStorage.removeItem('adminLoginInProgress');
        console.log('AuthService Constructor - Cleared adminLoginInProgress flag');
      }
    }
  }

  login(credentials: LoginCredentials): Observable<{ success: boolean; message: string; user?: User }> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        map(response => {
          if (response.success) {
            // Store token and user data
            localStorage.setItem('authToken', response.token);
            const userWithAvatar: User = {
              ...response.user,
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(response.user.name)}&background=667eea&color=fff`,
              role: response.user.username === 'admin' ? 'admin' : 'user'
            };
            this.setCurrentUser(userWithAvatar);
            return { 
              success: true, 
              message: response.message, 
              user: userWithAvatar 
            };
          } else {
            return { 
              success: false, 
              message: response.message 
            };
          }
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => new Error(error.error?.message || 'Login failed'));
        })
      );
  }

  register(credentials: RegisterCredentials): Observable<{ success: boolean; message: string; data?: { username: string; description: string }; user?: User }> {
    return this.http.post<RegisterResponse>(`${this.API_URL}/auth/register`, credentials)
      .pipe(
        map(response => {
          if (response.success) {
            // For registration, we don't store the user immediately since they need to complete payments
            // The user will be stored after login
            return { 
              success: true, 
              message: response.message,
              data: response.data
            };
          } else {
            return { 
              success: false, 
              message: response.message 
            };
          }
        }),
        catchError(error => {
          console.error('Registration error:', error);
          return throwError(() => new Error(error.error?.message || 'Registration failed'));
        })
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  adminLogin(credentials: { username: string; password: string }): Observable<{ success: boolean; message: string; user?: User }> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/admin-login`, credentials)
      .pipe(
        map(response => {
          if (response.success && response.token && response.user) {
            localStorage.setItem('authToken', response.token);
            const userWithAvatar: User = {
              ...response.user,
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(response.user.name)}&background=667eea&color=fff`,
              role: 'admin'
            };
            this.setCurrentUser(userWithAvatar);
            return {
              success: true,
              message: response.message,
              user: userWithAvatar
            };
          } else {
            return {
              success: false,
              message: response.message || 'Admin login failed'
            };
          }
        }),
        catchError(error => {
          console.error('Admin login error:', error);
          return throwError(() => new Error(error.error?.message || 'Admin login failed'));
        })
      );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    // Check both the subject value and localStorage for immediate verification
    const hasUserInSubject = this.currentUserSubject.value !== null;
    const hasTokenInStorage = !!localStorage.getItem('authToken');
    const hasUserInStorage = !!localStorage.getItem('currentUser');
    
    return hasUserInSubject || (hasTokenInStorage && hasUserInStorage);
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'admin';
  }

  isUser(): boolean {
    return this.currentUserSubject.value?.role === 'user';
  }

  // Check if user has completed all payments
  hasCompletedPayments(): Observable<boolean> {
    const currentUser = this.getCurrentUser();
    if (!currentUser) {
      return of(false);
    }

    // This would need to be implemented with actual API call
    // For now, return true to avoid blocking access
    return of(true);
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isTokenValid(): boolean {
    const token = this.getAuthToken();
    if (!token) return false;
    
    try {
      // Basic token validation - check if it's not expired
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch (error) {
      return false;
    }
  }

  refreshTokenIfNeeded(): void {
    if (!this.isTokenValid()) {
      this.logout();
    }
  }

  private setCurrentUser(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  // Public methods for admin login as user functionality
  public setToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  public setUser(user: User): void {
    console.log('AuthService: Setting user', user);
    this.setCurrentUser(user);
    
    // Force immediate synchronization - ensure the observable is updated synchronously
    if (this.currentUserSubject.value === null) {
      console.warn('AuthService: currentUserSubject is still null after setCurrentUser, forcing update');
      this.currentUserSubject.next(user);
    }
    
    console.log('AuthService: Current user after set:', this.currentUserSubject.value);
    console.log('AuthService: Is authenticated after set:', this.isAuthenticated());
  }

  // Mock user data for admin panel
  getUsers(): Observable<User[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const users: User[] = [
          {
            id: 1,
            name: 'Admin User',
            email: 'admin@horizonworld.com',
            username: 'admin',
            role: 'admin',
            avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=667eea&color=fff'
          },
          {
            id: 2,
            name: 'John Doe',
            email: 'john@example.com',
            username: 'H12345678',
            role: 'user',
            avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=764ba2&color=fff'
          },
          {
            id: 3,
            name: 'Jane Smith',
            email: 'jane@example.com',
            username: 'H87654321',
            role: 'user',
            avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=28a745&color=fff'
          },
          {
            id: 4,
            name: 'Mike Johnson',
            email: 'mike@example.com',
            username: 'H11111111',
            role: 'user',
            avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=ffc107&color=000'
          },
          {
            id: 5,
            name: 'Sarah Wilson',
            email: 'sarah@example.com',
            username: 'H22222222',
            role: 'user',
            avatar: 'https://ui-avatars.com/api/?name=Sarah+Wilson&background=dc3545&color=fff'
          }
        ];
        observer.next(users);
        observer.complete();
      }, 500);
    });
  }
} 