import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <section class="section-hero">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <h1 class="display-3 fw-bold mb-4">About Horizon World</h1>
            <p class="lead">Building the future, one innovation at a time.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-10">
            <div class="card card-custom">
              <div class="card-body p-5">
                <h2 class="card-title display-6 fw-bold text-center mb-4">Our Mission</h2>
                <p class="card-text lead text-center">
                  At Horizon World, we believe in pushing the boundaries of what's possible. Our mission is to create innovative digital solutions that empower businesses and individuals to achieve their full potential.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5">
      <div class="container">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold text-white mb-3">Our Values</h2>
            <p class="lead text-white-50">The principles that guide everything we do.</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-lg-6 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="mb-3">
                  <i class="bi bi-lightbulb display-4 text-primary"></i>
                </div>
                <h3 class="card-title h4 mb-3">💡 Innovation</h3>
                <p class="card-text">We constantly explore new technologies and approaches to solve complex problems, always staying ahead of the curve.</p>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="mb-3">
                  <i class="bi bi-people display-4 text-primary"></i>
                </div>
                <h3 class="card-title h4 mb-3">🤝 Collaboration</h3>
                <p class="card-text">We believe in the power of teamwork and partnership to achieve great results that exceed expectations.</p>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="mb-3">
                  <i class="bi bi-award display-4 text-primary"></i>
                </div>
                <h3 class="card-title h4 mb-3">🎯 Excellence</h3>
                <p class="card-text">We strive for excellence in everything we do, from code quality to user experience and customer satisfaction.</p>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="mb-3">
                  <i class="bi bi-graph-up display-4 text-primary"></i>
                </div>
                <h3 class="card-title h4 mb-3">🌱 Growth</h3>
                <p class="card-text">We are committed to continuous learning and personal development, both as individuals and as a company.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5 bg-light">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h2 class="display-6 fw-bold mb-4">Our Story</h2>
            <p class="lead mb-4">Founded with a vision to transform the digital landscape, Horizon World has grown from a small startup to a trusted partner for businesses NationWide.</p>
            <p class="mb-4">Our journey began with a simple belief: technology should make life better, not more complicated. Today, we continue to uphold this principle in every project we undertake.</p>
            <div class="row text-center">
              <div class="col-4">
                <div class="border-end">
                  <h3 class="h2 fw-bold text-primary">14+</h3>
                  <p class="text-muted">Projects Completed</p>
                </div>
              </div>
              <div class="col-4">
                <div class="border-end">
                  <h3 class="h2 fw-bold text-primary">50+</h3>
                  <p class="text-muted">Team Members</p>
                </div>
              </div>
              <div class="col-4">
                <h3 class="h2 fw-bold text-primary">99%</h3>
                <p class="text-muted">Client Satisfaction</p>
              </div>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="card card-custom">
              <div class="card-body p-5">
                <h3 class="card-title h4 mb-4">Join Our Team</h3>
                <p class="card-text mb-4">We're always looking for talented individuals who share our passion for innovation and excellence.</p>
                <div class="d-grid gap-2">
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .section-hero {
      background: linear-gradient(135deg, var(--bs-primary), var(--bs-secondary));
      padding: 8rem 0;
      position: relative;
    }
    
    .section-hero::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      opacity: 0.3;
    }
    
    .section-hero .container {
      position: relative;
      z-index: 1;
    }
    
    .bg-light {
      background: rgba(255, 255, 255, 0.1) !important;
      backdrop-filter: blur(10px);
    }
    
    .border-end {
      border-right: 2px solid var(--bs-primary) !important;
    }
    
    @media (max-width: 768px) {
      .border-end {
        border-right: none !important;
        border-bottom: 2px solid var(--bs-primary) !important;
        padding-bottom: 1rem;
        margin-bottom: 1rem;
      }
    }
  `]
})
export class AboutComponent {} 