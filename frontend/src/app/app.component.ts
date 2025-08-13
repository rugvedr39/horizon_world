import { Component, OnInit, AfterViewInit, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, User } from './services/auth.service';

declare var bootstrap: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-custom fixed-top">
      <div class="container">
        <a class="navbar-brand" href="#">🌍 Horizon World</a>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="closeNavbar()">Home</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/about" routerLinkActive="active" (click)="closeNavbar()">About</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/contact" routerLinkActive="active" (click)="closeNavbar()">Contact</a>
            </li>
            <li class="nav-item" *ngIf="!currentUser">
              <a class="nav-link" routerLink="/auth/login" routerLinkActive="active" (click)="closeNavbar()">Login</a>
            </li>
            <li class="nav-item" *ngIf="currentUser">
              <a class="nav-link" [routerLink]="currentUser.role === 'admin' ? '/admin' : '/dashboard'" routerLinkActive="active" (click)="closeNavbar()">
                <i class="bi bi-speedometer2 me-1"></i>Dashboard
              </a>
            </li>
            <li class="nav-item" *ngIf="currentUser">
              <a class="nav-link" routerLink="/network" routerLinkActive="active" (click)="closeNavbar()">
                TeamWork
              </a>
            </li>
            <li class="nav-item" *ngIf="currentUser?.role === 'user'">
              <a class="nav-link" routerLink="/epins" routerLinkActive="active" (click)="closeNavbar()">
                <i class="bi bi-ticket-perforated me-1"></i>E-PINs
              </a>
            </li>
            <li class="nav-item dropdown" *ngIf="currentUser">
              <div class="dropdown-container">
                <a class="nav-link dropdown-toggle" href="#" role="button" (click)="toggleDropdown($event)">
                  <img [src]="currentUser.avatar || 'assets/default-avatar.png'" alt="Avatar" class="rounded-circle me-1" width="24" height="24">
                  {{ currentUser.name }}
                  <i class="bi bi-chevron-down ms-1"></i>
                </a>
                <ul class="dropdown-menu" [class.show]="isDropdownOpen">
                  <li *ngIf="currentUser?.role === 'admin'">
                    <a class="dropdown-item" routerLink="/admin" (click)="closeDropdown()">
                      <i class="bi bi-speedometer2 me-2"></i>Admin Dashboard
                    </a>
                  </li>
                  <li *ngIf="currentUser?.role === 'admin'">
                    <a class="dropdown-item" routerLink="/admin/epins" (click)="closeDropdown()">
                      <i class="bi bi-ticket-perforated me-2"></i>E-PIN Management
                    </a>
                  </li>
                  <li *ngIf="currentUser?.role === 'admin'">
                    <a class="dropdown-item" routerLink="/admin/users" (click)="closeDropdown()">
                      <i class="bi bi-people me-2"></i>User Management
                    </a>
                  </li>
                  <li *ngIf="currentUser?.role === 'user'">
                    <a class="dropdown-item" routerLink="/dashboard" (click)="closeDropdown()">
                      <i class="bi bi-person me-2"></i>My Dashboard
                    </a>
                  </li>
                  <li *ngIf="currentUser?.role === 'user'">
                    <a class="dropdown-item" routerLink="/epins" (click)="closeDropdown()">
                      <i class="bi bi-ticket-perforated me-2"></i>My E-PINs
                    </a>
                  </li>
                  <li *ngIf="currentUser?.role === 'user'">
                    <a class="dropdown-item" routerLink="/settings" (click)="closeDropdown()">
                      <i class="bi bi-gear me-2"></i>Settings
                    </a>
                  </li>
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <a class="dropdown-item" href="#" (click)="logout(); closeDropdown()">
                      <i class="bi bi-box-arrow-right me-2"></i>Logout
                    </a>
                  </li>
                </ul>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <main style="padding-top: 76px;">
      <router-outlet></router-outlet>
    </main>

    <footer class="bg-dark text-light py-4 mt-5">
      <div class="container text-center">
        <p class="mb-0">&copy; 2025 Horizon World. All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    .navbar-custom {
      background: linear-gradient(135deg, #6f42c1, #a855f7);
      box-shadow: 0 2px 20px rgba(111, 66, 193, 0.3);
    }
    
    .navbar-custom .navbar-brand {
      color: white !important;
      font-weight: 700;
      font-size: 1.5rem;
    }
    
    .navbar-custom .nav-link {
      color: rgba(255, 255, 255, 0.9) !important;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    
    .navbar-custom .nav-link:hover {
      color: white !important;
      transform: translateY(-1px);
    }
    
    .navbar-custom .nav-link.active {
      color: white !important;
      font-weight: 600;
    }
    
    .navbar-custom .navbar-toggler {
      border-color: rgba(255, 255, 255, 0.5);
    }
    
    .navbar-custom .navbar-toggler-icon {
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%28255, 255, 255, 0.9%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
    }
    
    /* Dropdown Styles */
    .dropdown-container {
      position: relative;
    }
    
    .dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      z-index: 1000;
      display: none;
      min-width: 200px;
      padding: 0.5rem 0;
      margin: 0.125rem 0 0;
      font-size: 0.875rem;
      color: #212529;
      text-align: left;
      list-style: none;
      background-color: #fff;
      background-clip: padding-box;
      border: 1px solid rgba(0, 0, 0, 0.15);
      border-radius: 0.375rem;
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.175);
      opacity: 0;
      transform: translateY(-10px);
      transition: all 0.3s ease;
    }
    
    .dropdown-menu.show {
      display: block !important;
      opacity: 1;
      transform: translateY(0);
    }
    
    .dropdown-item {
      display: block;
      width: 100%;
      padding: 0.5rem 1rem;
      clear: both;
      font-weight: 400;
      color: #212529;
      text-align: inherit;
      text-decoration: none;
      white-space: nowrap;
      background-color: transparent;
      border: 0;
      transition: all 0.3s ease;
    }
    
    .dropdown-item:hover {
      color: #1e2125;
      background-color: #f8f9fa;
      transform: translateX(5px);
    }
    
    .dropdown-divider {
      height: 0;
      margin: 0.5rem 0;
      overflow: hidden;
      border-top: 1px solid #e9ecef;
    }
    
    .dropdown-toggle {
      cursor: pointer;
    }
    
    .dropdown-toggle .bi-chevron-down {
      transition: transform 0.3s ease;
    }
    
    .dropdown-container:hover .dropdown-toggle .bi-chevron-down {
      transform: rotate(180deg);
    }
  `]
})
export class AppComponent implements OnInit {
  currentUser: User | null = null;
  isDropdownOpen = false;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown-container')) {
      this.isDropdownOpen = false;
    }
  }

  toggleDropdown(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  logout(): void {
    this.authService.logout();
  }

  closeNavbar(): void {
    const navbar = document.getElementById('navbarNav');
    if (navbar && navbar.classList.contains('show')) {
      const collapse = bootstrap.Collapse.getInstance(navbar) || new bootstrap.Collapse(navbar);
      collapse.hide();
    }
  }
} 