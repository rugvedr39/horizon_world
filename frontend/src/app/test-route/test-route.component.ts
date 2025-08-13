import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-test-route',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card card-custom">
            <div class="card-body text-center p-5">
              <h1 class="text-gradient mb-4">🔧 Route Test Page</h1>
              <p class="lead mb-4">This page confirms that routing is working correctly.</p>
              
              <div class="row g-3">
                <div class="col-md-6">
                  <a routerLink="/auth/login" class="btn btn-custom btn-lg w-100">
                    <i class="bi bi-box-arrow-in-right me-2"></i>Test Login
                  </a>
                </div>
                <div class="col-md-6">
                  <a routerLink="/auth/register" class="btn btn-custom btn-lg w-100">
                    <i class="bi bi-person-plus me-2"></i>Test Register
                  </a>
                </div>
              </div>
              
              <div class="mt-4">
                <a routerLink="/home" class="btn btn-outline-primary">
                  <i class="bi bi-house me-2"></i>Back to Home
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .text-gradient {
      background: linear-gradient(135deg, #6f42c1, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  `]
})
export class TestRouteComponent {} 