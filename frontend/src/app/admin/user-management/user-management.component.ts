import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="user-management">
      <!-- Header -->
      <div class="bg-white shadow-sm border-bottom">
        <div class="container-fluid">
          <div class="row align-items-center py-3">
            <div class="col">
              <h1 class="h3 mb-0 text-gradient">User Management</h1>
              <p class="text-muted mb-0">Manage all users in the system</p>
            </div>
            <div class="col-auto">
              <button class="btn btn-custom" (click)="showAddUserModal = true">
                <i class="bi bi-person-plus me-2"></i>
                Add New User
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="container-fluid py-4">
        <!-- Search and Filters -->
        <div class="card card-custom mb-4">
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <div class="input-group">
                  <span class="input-group-text">
                    <i class="bi bi-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search users..."
                    [(ngModel)]="searchTerm"
                    (input)="filterUsers()"
                  >
                </div>
              </div>
              <div class="col-md-3">
                <select class="form-select" [(ngModel)]="roleFilter" (change)="filterUsers()">
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>
              </div>
              <div class="col-md-3">
                <select class="form-select" [(ngModel)]="statusFilter" (change)="filterUsers()">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Users Table -->
        <div class="card card-custom">
          <div class="card-header bg-transparent border-bottom">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">
                <i class="bi bi-people me-2"></i>
                Users ({{ filteredUsers.length }})
              </h5>
              <div class="btn-group" role="group">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="exportUsers()">
                  <i class="bi bi-download me-1"></i>Export
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="bulkDelete()">
                  <i class="bi bi-trash me-1"></i>Delete Selected
                </button>
              </div>
            </div>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th width="50">
                      <input type="checkbox" class="form-check-input" (change)="selectAll($event)">
                    </th>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th width="150">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let user of filteredUsers">
                    <td>
                      <input 
                        type="checkbox" 
                        class="form-check-input" 
                        [checked]="selectedUsers.includes(user.id)"
                        (change)="toggleUserSelection(user.id)"
                      >
                    </td>
                    <td>
                      <div class="d-flex align-items-center">
                        <img [src]="user.avatar" alt="Avatar" class="rounded-circle me-3" width="40" height="40">
                        <div>
                          <h6 class="mb-0">{{ user.name }}</h6>
                          <small class="text-muted">ID: {{ user.id }}</small>
                        </div>
                      </div>
                    </td>
                    <td>{{ user.email }}</td>
                    <td>
                      <span class="badge" [class]="user.role === 'admin' ? 'bg-primary' : 'bg-secondary'">
                        {{ user.role }}
                      </span>
                    </td>
                    <td>
                      <span class="badge bg-success">Active</span>
                    </td>
                    <td>{{ getRandomDate() }}</td>
                    <td>
                      <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary" (click)="editUser(user)">
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-info" (click)="viewUser(user)">
                          <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-outline-danger" (click)="deleteUser(user)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <nav aria-label="User pagination" class="mt-4">
          <ul class="pagination justify-content-center">
            <li class="page-item disabled">
              <a class="page-link" href="#" tabindex="-1">Previous</a>
            </li>
            <li class="page-item active"><a class="page-link" href="#">1</a></li>
            <li class="page-item"><a class="page-link" href="#">2</a></li>
            <li class="page-item"><a class="page-link" href="#">3</a></li>
            <li class="page-item">
              <a class="page-link" href="#">Next</a>
            </li>
          </ul>
        </nav>
      </div>

      <!-- Add User Modal -->
      <div class="modal fade" [class.show]="showAddUserModal" [style.display]="showAddUserModal ? 'block' : 'none'" tabindex="-1">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Add New User</h5>
              <button type="button" class="btn-close" (click)="showAddUserModal = false"></button>
            </div>
            <div class="modal-body">
              <form>
                <div class="mb-3">
                  <label class="form-label">Full Name</label>
                  <input type="text" class="form-control" [(ngModel)]="newUser.name" name="name">
                </div>
                <div class="mb-3">
                  <label class="form-label">Email</label>
                  <input type="email" class="form-control" [(ngModel)]="newUser.email" name="email">
                </div>
                <div class="mb-3">
                  <label class="form-label">Role</label>
                  <select class="form-select" [(ngModel)]="newUser.role" name="role">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label">Password</label>
                  <input type="password" class="form-control" [(ngModel)]="newUser.password" name="password">
                </div>
              </form>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="showAddUserModal = false">Cancel</button>
              <button type="button" class="btn btn-custom" (click)="addUser()">Add User</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop fade show" *ngIf="showAddUserModal"></div>
    </div>
  `,
  styles: [`
    .user-management {
      background: #f8f9fa;
      min-height: 100vh;
    }
    
    .text-gradient {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .table th {
      border-top: none;
      font-weight: 600;
      color: #6c757d;
    }
    
    .table td {
      vertical-align: middle;
    }
    
    .btn-group-sm .btn {
      padding: 0.25rem 0.5rem;
    }
  `]
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUsers: number[] = [];
  
  searchTerm = '';
  roleFilter = '';
  statusFilter = '';
  
  showAddUserModal = false;
  newUser = {
    name: '',
    email: '',
    role: 'user' as 'user' | 'admin',
    password: ''
  };

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.authService.getUsers().subscribe(users => {
      this.users = users;
      this.filteredUsers = users;
    });
  }

  filterUsers(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchTerm || 
        user.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesRole = !this.roleFilter || user.role === this.roleFilter;
      
      return matchesSearch && matchesRole;
    });
  }

  selectAll(event: any): void {
    if (event.target.checked) {
      this.selectedUsers = this.filteredUsers.map(user => user.id);
    } else {
      this.selectedUsers = [];
    }
  }

  toggleUserSelection(userId: number): void {
    const index = this.selectedUsers.indexOf(userId);
    if (index > -1) {
      this.selectedUsers.splice(index, 1);
    } else {
      this.selectedUsers.push(userId);
    }
  }

  editUser(user: User): void {
    console.log('Edit user:', user);
    // Implement edit functionality
  }

  viewUser(user: User): void {
    console.log('View user:', user);
    // Implement view functionality
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      console.log('Delete user:', user);
      // Implement delete functionality
    }
  }

  addUser(): void {
    if (this.newUser.name && this.newUser.email && this.newUser.password) {
      console.log('Add user:', this.newUser);
      // Implement add functionality
      this.showAddUserModal = false;
      this.newUser = { name: '', email: '', role: 'user', password: '' };
    }
  }

  exportUsers(): void {
    console.log('Export users');
    // Implement export functionality
  }

  bulkDelete(): void {
    if (this.selectedUsers.length > 0) {
      if (confirm(`Are you sure you want to delete ${this.selectedUsers.length} users?`)) {
        console.log('Bulk delete users:', this.selectedUsers);
        // Implement bulk delete functionality
      }
    }
  }

  getRandomDate(): string {
    const dates = ['2024-01-15', '2024-02-20', '2024-03-10', '2024-04-05', '2024-05-12'];
    return dates[Math.floor(Math.random() * dates.length)];
  }
} 