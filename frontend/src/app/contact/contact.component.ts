import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="section-hero">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <h1 class="display-3 fw-bold mb-4">Get In Touch</h1>
            <p class="lead">We'd love to hear from you</p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5">
      <div class="container">
        <div class="row g-5">
          <div class="col-lg-6">
            <div class="card card-custom h-100">
              <div class="card-body p-5">
                <h2 class="card-title h3 fw-bold mb-4">Contact Information</h2>
                <div class="row g-4">
                  <div class="col-12">

                  </div>
                  
                  <div class="col-12">
                    <div class="d-flex align-items-center">
                      <div class="flex-shrink-0">
                        <i class="bi bi-envelope-fill text-primary fs-4"></i>
                      </div>
                      <div class="flex-grow-1 ms-3">
                        <h5 class="mb-1">Email</h5>
                        <p class="text-muted mb-0">care&#64;horizonworld.online</p>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-12">
                    <div class="d-flex align-items-center">
                      <div class="flex-shrink-0">
                        <i class="bi bi-telephone-fill text-primary fs-4"></i>
                      </div>
                      <div class="flex-grow-1 ms-3">
                        <h5 class="mb-1">📞 Phone</h5>
                        <p class="text-muted mb-0">+91 7507319155</p>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-12">
                    <div class="d-flex align-items-center">
                      <div class="flex-shrink-0">
                        <i class="bi bi-clock-fill text-primary fs-4"></i>
                      </div>
                      <div class="flex-grow-1 ms-3">
                        <h5 class="mb-1">⏰ Hours</h5>
                        <p class="text-muted mb-0">Monday - Friday: 9AM - 6PM<br>Saturday: 10AM - 4PM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="card card-custom h-100">
              <div class="card-body p-5">
                <h2 class="card-title h3 fw-bold mb-4">Send us a Message</h2>
                <form (ngSubmit)="onSubmit()" #contactForm="ngForm">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label for="name" class="form-label">Name *</label>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="name" 
                        name="name" 
                        [(ngModel)]="formData.name" 
                        required
                        placeholder="Your full name"
                      >
                    </div>
                    
                    <div class="col-md-6">
                      <label for="email" class="form-label">Email *</label>
                      <input 
                        type="email" 
                        class="form-control form-control-custom" 
                        id="email" 
                        name="email" 
                        [(ngModel)]="formData.email" 
                        required
                        placeholder="your.email@example.com"
                      >
                    </div>
                    
                    <div class="col-12">
                      <label for="subject" class="form-label">Subject *</label>
                      <input 
                        type="text" 
                        class="form-control form-control-custom" 
                        id="subject" 
                        name="subject" 
                        [(ngModel)]="formData.subject" 
                        required
                        placeholder="What's this about?"
                      >
                    </div>
                    
                    <div class="col-12">
                      <label for="message" class="form-label">Message *</label>
                      <textarea 
                        class="form-control form-control-custom" 
                        id="message" 
                        name="message" 
                        [(ngModel)]="formData.message" 
                        required
                        rows="5"
                        placeholder="Tell us more about your inquiry..."
                      ></textarea>
                    </div>
                    
                    <div class="col-12">
                      <button type="submit" class="btn btn-custom w-100" [disabled]="!contactForm.form.valid">
                        <i class="bi bi-send me-2"></i>Send Message
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5 bg-light">
      <div class="container">
        <div class="row text-center">
          <div class="col-12">
            <h2 class="display-6 fw-bold mb-4">Connect With Us</h2>
            <p class="lead mb-5">Follow us on social media for the latest updates and insights</p>
          </div>
        </div>
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="row g-3 text-center">
              <div class="col-md-3 col-6">
                <div class="card card-custom">
                  <div class="card-body p-4">
                    <i class="bi bi-facebook display-6 text-primary mb-3"></i>
                    <h5 class="card-title">Facebook</h5>
                    <p class="card-text small">Follow us for updates</p>
                  </div>
                </div>
              </div>
              <div class="col-md-3 col-6">
                <div class="card card-custom">
                  <div class="card-body p-4">
                    <i class="bi bi-twitter display-6 text-primary mb-3"></i>
                    <h5 class="card-title">Twitter</h5>
                    <p class="card-text small">Get real-time updates</p>
                  </div>
                </div>
              </div>
              <div class="col-md-3 col-6">
                <div class="card card-custom">
                  <div class="card-body p-4">
                    <i class="bi bi-linkedin display-6 text-primary mb-3"></i>
                    <h5 class="card-title">LinkedIn</h5>
                    <p class="card-text small">Professional network</p>
                  </div>
                </div>
              </div>
              <div class="col-md-3 col-6">
                <div class="card card-custom">
                  <div class="card-body p-4">
                    <i class="bi bi-instagram display-6 text-primary mb-3"></i>
                    <h5 class="card-title">Instagram</h5>
                    <p class="card-text small">Visual stories</p>
                  </div>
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
    
    .form-control-custom {
      background: rgba(255, 255, 255, 0.9);
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 10px;
      padding: 0.75rem 1rem;
      transition: all 0.3s ease;
    }
    
    .form-control-custom:focus {
      background: rgba(255, 255, 255, 0.95);
      border-color: var(--bs-primary);
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `]
})
export class ContactComponent {
  formData = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  onSubmit() {
    console.log('Form submitted:', this.formData);
    // Here you would typically send the data to your backend
    alert('Thank you for your message! We\'ll get back to you soon.');
    
    // Reset form
    this.formData = {
      name: '',
      email: '',
      subject: '',
      message: ''
    };
  }
} 