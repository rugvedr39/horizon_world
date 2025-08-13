import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <!-- Hero Section -->
    <section class="section-hero">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-10 text-center">
            <h1 class="display-3 fw-bold mb-4 text-white">
              🌍 Welcome to Horizon World
            </h1>
            <p class="lead mb-5 text-white-75">
              Join the revolutionary 5-Level Helping Plan and unlock unlimited helping potential &
              Build your TeamWork.
            </p>
            <div class="d-flex justify-content-center gap-3 flex-wrap">
              <a routerLink="/auth/register" class="btn btn-custom btn-lg">
                <i class="bi bi-person-plus me-2"></i>Join Now
              </a>
              <a routerLink="/auth/login" class="btn btn-outline-light btn-lg">
                <i class="bi bi-box-arrow-in-right me-2"></i>Login
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Helping Plan Overview -->
    <section class="py-5 d-none">
      <div class="container">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold text-white mb-3">🎯 Our 5-Level Helping Plan</h2>
            <p class="lead text-white-50">A proven system designed for maximum earnings and growth</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Level 1</div>
                <h3 class="card-title h4 mb-3">Direct Referrals</h3>
                <p class="card-text mb-3">Earn ₹200 for each direct referral</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">3</span>
                    <span class="stat-label">People Required</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹600</span>
                    <span class="stat-label">Total Potential</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Level 2</div>
                <h3 class="card-title h4 mb-3">Second Level</h3>
                <p class="card-text mb-3">Earn ₹300 for each level 2 member</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">9</span>
                    <span class="stat-label">People Required</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹2,700</span>
                    <span class="stat-label">Total Potential</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Level 3</div>
                <h3 class="card-title h4 mb-3">Third Level</h3>
                <p class="card-text mb-3">Earn ₹1,500 for each level 3 member</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">27</span>
                    <span class="stat-label">People Required</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹40,500</span>
                    <span class="stat-label">Total Potential</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Level 4</div>
                <h3 class="card-title h4 mb-3">Fourth Level</h3>
                <p class="card-text mb-3">Earn ₹15,000 for each level 4 member</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">81</span>
                    <span class="stat-label">People Required</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹12.15L</span>
                    <span class="stat-label">Total Potential</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Level 5</div>
                <h3 class="card-title h4 mb-3">Fifth Level</h3>
                <p class="card-text mb-3">Earn ₹55,500 for each level 5 member</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">243</span>
                    <span class="stat-label">People Required</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹1.35Cr</span>
                    <span class="stat-label">Total Potential</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="card card-custom h-100 text-center p-4">
              <div class="card-body">
                <div class="level-badge mb-3">Total</div>
                <h3 class="card-title h4 mb-3">Complete Network</h3>
                <p class="card-text mb-3">Your complete earning potential</p>
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-number">363</span>
                    <span class="stat-label">Total Network</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-number">₹1.48Cr</span>
                    <span class="stat-label">Total Earnings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="py-5 bg-light">
      <div class="container">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold mb-3 text-light">🚀 How It Works</h2>
            <p class="lead text-light">Simple steps to start helping with Horizon World</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-lg-4 col-md-6">
            <div class="step-card text-center">
              <div class="step-number">1</div>
              <h4 class="mt-3 mb-3">Join & Register</h4>
              <p>Create your account with ₹99 joining fee. Get your unique H-number username automatically.</p>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="step-card text-center">
              <div class="step-number">2</div>
              <h4 class="mt-3 mb-3">Invite volenteer</h4>
              <p>Share your referral link and invite people to join your Team. Recive Help from each direct referral.</p>
            </div>
          </div>
          
          <div class="col-lg-4 col-md-6">
            <div class="step-card text-center">
              <div class="step-number">3</div>
                              <h4 class="mt-3 mb-3">Build Your TeamWork</h4>
                <p>As your TeamWork grows, you recive help from multiple levels.</p>
            </div>
          </div>
          

        </div>
      </div>
    </section>

    <!-- Payment Structure -->
    <section class="py-5">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h2 class="display-6 fw-bold mb-4 text-white">Helping Structure</h2>
            <p class="lead mb-4 text-white-75">Transparent and fair system</p>
            
            <div class="payment-details">
              <div class="payment-item">
                <div class="payment-icon">
                  <i class="bi bi-currency-rupee"></i>
                </div>
                <div class="payment-content">
                  <h5>Joining Fee</h5>
                  <p>₹99 one-time payment to join the system</p>
                </div>
              </div>
              
             
              
              <div class="payment-item">
                <div class="payment-icon">
                  <i class="bi bi-credit-card"></i>
                </div>
                <div class="payment-content">
                  <h5>UPI Payments</h5>
                  <p>All payments processed through secure UPI transactions</p>
                </div>
              </div>
              
              <div class="payment-item">
                <div class="payment-icon">
                  <i class="bi bi-calendar-check"></i>
                </div>
                <div class="payment-content">
                  <h5>Transparent System</h5>
                  <p>Higher levels helps for working volenteers</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="card card-custom">
              <div class="card-body p-5">
                <h3 class="card-title h4 mb-4">Ready to Start Helping?</h3>
                <p class="card-text mb-4">Join thousands of members who are already helping with our proven helping system.</p>
                
                <div class="features-list mb-4">
                  <div class="feature-item">
                    <i class="bi bi-check-circle-fill text-success me-2"></i>
                    <span>Automatic username generation</span>
                  </div>
                  <div class="feature-item">
                    <i class="bi bi-check-circle-fill text-success me-2"></i>
                    <span>Real-time helps tracking</span>
                  </div>
                  <div class="feature-item">
                    <i class="bi bi-check-circle-fill text-success me-2"></i>
                    <span>Secure UPI payment system</span>
                  </div>
                  <div class="feature-item">
                    <i class="bi bi-check-circle-fill text-success me-2"></i>
                    <span>24/7 support system</span>
                  </div>
                  <div class="feature-item">
                    <i class="bi bi-check-circle-fill text-success me-2"></i>
                    <span>Mobile-friendly dashboard</span>
                  </div>
                </div>
                
                <div class="d-grid gap-2">
                  <a routerLink="/auth/register" class="btn btn-custom btn-lg">
                    <i class="bi bi-rocket-takeoff me-2"></i>Start Your Journey
                  </a>
                  <a routerLink="/about" class="btn btn-outline-primary">
                    <i class="bi bi-info-circle me-2"></i>Learn More
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Network Visualization -->
    <section class="py-5 bg-light d-none">
      <div class="container">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold mb-3">📊 Network Structure</h2>
            <p class="lead">Visual representation of our 5-level helping system</p>
          </div>
        </div>
        
        <div class="matrix-visualization">
          <div class="matrix-level" *ngFor="let level of matrixLevels; let i = index">
            <div class="level-label">Level {{ i + 1 }}</div>
            <div class="matrix-nodes">
              <div class="matrix-node" *ngFor="let node of level">
                <div class="node-content">
                  <i class="bi bi-person"></i>
                  <small>{{ node.label }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-4">
          <p class="text-muted">Network fills from top to bottom, left to right</p>
          <a routerLink="/auth/register" class="btn btn-custom btn-lg">
            <i class="bi bi-person-plus me-2"></i>Join the Network
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .section-hero {
      padding: 8rem 0;
      position: relative;
      overflow: hidden;
    }
    
    .section-hero::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 75% 75%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      opacity: 0.4;
      animation: shimmer 3s ease-in-out infinite;
    }
    
    .section-hero::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 30%),
        radial-gradient(circle at 80% 20%, rgba(111, 66, 193, 0.1) 0%, transparent 30%),
        radial-gradient(circle at 40% 40%, rgba(168, 85, 247, 0.05) 0%, transparent 40%);
      animation: float 15s ease-in-out infinite;
    }
    
    @keyframes shimmer {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.6; }
    }
    
    .section-hero .container {
      position: relative;
      z-index: 1;
    }
    
    .bg-light {
      background: rgba(255, 255, 255, 0.1) !important;
      backdrop-filter: blur(10px);
    }
    
    .level-badge {
      display: inline-block;
      background: linear-gradient(135deg, #6f42c1, #8b5cf6, #a855f7);
      background-size: 200% 200%;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.9rem;
      box-shadow: 0 4px 15px rgba(111, 66, 193, 0.3);
      transition: all 0.3s ease;
      animation: gradientShift 3s ease-in-out infinite;
    }
    
    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
    
    .stats {
      display: flex;
      justify-content: space-around;
      margin-top: 1rem;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-number {
      display: block;
      font-size: 1.5rem;
      font-weight: 700;
      color: #6f42c1;
    }
    
    .stat-label {
      display: block;
      font-size: 0.8rem;
      color: var(--bs-muted);
      margin-top: 0.25rem;
    }
    
    .step-card {
      padding: 2rem 1rem;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 10px 30px rgba(111, 66, 193, 0.1);
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      position: relative;
      overflow: hidden;
    }
    
    .step-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #6f42c1, #8b5cf6, #a855f7);
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }
    
    .step-card:hover {
      transform: translateY(-5px) scale(1.02);
      box-shadow: 0 20px 40px rgba(111, 66, 193, 0.2);
    }
    
    .step-card:hover::before {
      transform: scaleX(1);
    }
    
    .step-number {
      width: 70px;
      height: 70px;
      background: linear-gradient(135deg, #6f42c1, #8b5cf6, #a855f7);
      background-size: 200% 200%;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0 auto;
      box-shadow: 0 8px 25px rgba(111, 66, 193, 0.4);
      transition: all 0.3s ease;
      animation: pulse 2s ease-in-out infinite;
    }
    
    .step-number:hover {
      transform: scale(1.1);
      box-shadow: 0 12px 35px rgba(111, 66, 193, 0.6);
    }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    
    .payment-details {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    
    .payment-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 15px;
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.3s ease;
      box-shadow: 0 5px 20px rgba(111, 66, 193, 0.1);
    }
    
    .payment-item:hover {
      transform: translateX(5px);
      background: rgba(255, 255, 255, 0.2);
      box-shadow: 0 8px 25px rgba(111, 66, 193, 0.2);
    }
    
    .payment-icon {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #6f42c1, #8b5cf6);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      box-shadow: 0 4px 15px rgba(111, 66, 193, 0.3);
      transition: all 0.3s ease;
    }
    
    .payment-icon:hover {
      transform: scale(1.1) rotate(5deg);
      box-shadow: 0 6px 20px rgba(111, 66, 193, 0.4);
    }
    
    .payment-content h5 {
      margin: 0;
      color: white;
      font-weight: 600;
    }
    
    .payment-content p {
      margin: 0;
      color: rgba(255, 255, 255, 0.8);
      font-size: 0.9rem;
    }
    
    .features-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    
    .feature-item {
      display: flex;
      align-items: center;
      font-size: 1rem;
    }
    
    .matrix-visualization {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
    }
    
    .matrix-level {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .level-label {
      width: 80px;
      font-weight: 600;
      color: #6f42c1;
      text-align: right;
    }
    
    .matrix-nodes {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    
    .matrix-node {
      width: 60px;
      height: 60px;
      border: 2px solid #6f42c1;
      border-radius: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.95);
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(111, 66, 193, 0.1);
    }
    
    .matrix-node::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(111, 66, 193, 0.1), rgba(139, 92, 246, 0.1));
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    .matrix-node:hover {
      transform: scale(1.15) rotate(2deg);
      box-shadow: 0 8px 25px rgba(111, 66, 193, 0.3);
      border-color: #8b5cf6;
    }
    
    .matrix-node:hover::before {
      opacity: 1;
    }
    
    .node-content {
      text-align: center;
    }
    
    .node-content i {
      font-size: 1.25rem;
      color: #6f42c1;
    }
    
    .node-content small {
      display: block;
      font-size: 0.6rem;
      color: var(--bs-muted);
      margin-top: 0.25rem;
    }
    
    @media (max-width: 768px) {
      .matrix-level {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .level-label {
        width: auto;
        text-align: left;
      }
      
      .matrix-nodes {
        justify-content: center;
      }
    }
    
    /* Animation delays for cards */
    .card-custom:nth-child(1) { transition-delay: 0.1s; }
    .card-custom:nth-child(2) { transition-delay: 0.2s; }
    .card-custom:nth-child(3) { transition-delay: 0.3s; }
    .card-custom:nth-child(4) { transition-delay: 0.4s; }
    .card-custom:nth-child(5) { transition-delay: 0.5s; }
    .card-custom:nth-child(6) { transition-delay: 0.6s; }
    
    .step-card:nth-child(1) { transition-delay: 0.1s; }
    .step-card:nth-child(2) { transition-delay: 0.2s; }
    .step-card:nth-child(3) { transition-delay: 0.3s; }
    .step-card:nth-child(4) { transition-delay: 0.4s; }
  `]
})
export class HomeComponent implements OnInit {
  matrixLevels = [
    [
      { label: 'You' },
      { label: 'Direct 1' },
      { label: 'Direct 2' }
    ],
    [
      { label: 'L2-1' },
      { label: 'L2-2' },
      { label: 'L2-3' },
      { label: 'L2-4' },
      { label: 'L2-5' },
      { label: 'L2-6' },
      { label: 'L2-7' },
      { label: 'L2-8' },
      { label: 'L2-9' }
    ],
    [
      { label: 'L3-1' },
      { label: 'L3-2' },
      { label: 'L3-3' },
      { label: 'L3-4' },
      { label: 'L3-5' },
      { label: 'L3-6' },
      { label: 'L3-7' },
      { label: 'L3-8' },
      { label: 'L3-9' },
      { label: 'L3-10' },
      { label: 'L3-11' },
      { label: 'L3-12' },
      { label: 'L3-13' },
      { label: 'L3-14' },
      { label: 'L3-15' },
      { label: 'L3-16' },
      { label: 'L3-17' },
      { label: 'L3-18' },
      { label: 'L3-19' },
      { label: 'L3-20' },
      { label: 'L3-21' },
      { label: 'L3-22' },
      { label: 'L3-23' },
      { label: 'L3-24' },
      { label: 'L3-25' },
      { label: 'L3-26' },
      { label: 'L3-27' }
    ]
  ];
  
  ngOnInit(): void {
    this.animateOnScroll();
  }
  
  private animateOnScroll(): void {
    // Ensure content is visible by default
    setTimeout(() => {
      document.querySelectorAll('.card-custom, .step-card, .payment-item').forEach(el => {
        (el as HTMLElement).style.opacity = '1';
        (el as HTMLElement).style.transform = 'translateY(0)';
      });
    }, 50);

    // Add intersection observer for animations
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });
    
    // Observe all cards and sections
    setTimeout(() => {
      document.querySelectorAll('.card-custom, .step-card, .payment-item').forEach(el => {
        observer.observe(el);
      });
    }, 100);
  }
} 