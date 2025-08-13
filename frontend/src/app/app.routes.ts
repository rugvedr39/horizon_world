import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserDashboardComponent } from './dashboard/user-dashboard/user-dashboard.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { AdminLoginComponent } from './admin/admin-login.component';
import { AdminComponent } from './admin/admin.component';
import { AdminEpinManagementComponent } from './admin/admin-epin-management.component';
import { AdminUserManagementComponent } from './admin/admin-user-management.component';
import { CompanyPaymentApprovalComponent } from './admin/company-payment-approval.component';
import { AdminKYCManagementComponent } from './admin/admin-kyc-management.component';
import { EpinManagementComponent } from './epin/epin-management.component';
import { EarningsComponent } from './earnings/earnings.component';
import { NetworkComponent } from './network/network.component';
import { PaymentComponent } from './payment/payment.component';
import { PaymentApprovalComponent } from './payment/payment-approval.component';
import { PaymentHistoryComponent } from './payment/payment-history.component';
import { SettingsComponent } from './settings/settings.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { MlmDashboardComponent } from './mlm/mlm-dashboard/mlm-dashboard.component';
import { TestAuthComponent } from './test-auth/test-auth.component';
import { TestRouteComponent } from './test-route/test-route.component';
import { KYCFormComponent } from './kyc/kyc-form.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { paymentGuard } from './guards/payment.guard';
import { kycGuard } from './guards/kyc.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'kyc', component: KYCFormComponent, canActivate: [authGuard] },
  { path: 'dashboard', component: UserDashboardComponent, canActivate: [authGuard,paymentGuard] },
  { path: 'earnings', component: EarningsComponent, canActivate: [authGuard,paymentGuard, kycGuard] },
  { path: 'network', component: NetworkComponent, canActivate: [authGuard,paymentGuard, kycGuard] },
  { path: 'payment', component: PaymentComponent, canActivate: [authGuard] },
  { path: 'payment/approval', component: PaymentApprovalComponent, canActivate: [authGuard, paymentGuard, kycGuard] },
  { path: 'payment/history', component: PaymentHistoryComponent, canActivate: [authGuard, paymentGuard, kycGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [authGuard] },
  { path: 'epins', component: EpinManagementComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: 'admin/epins', component: AdminEpinManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/users', component: AdminUserManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/kyc', component: AdminKYCManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/company-payments', component: CompanyPaymentApprovalComponent, canActivate: [adminGuard] },
  { path: 'mlm', component: MlmDashboardComponent, canActivate: [authGuard] },
  { path: 'test-auth', component: TestAuthComponent },
  { path: 'test-route', component: TestRouteComponent },
  { path: '**', redirectTo: '' }
]; 