import { environment } from '../../../../../environments/environment';
import { Component } from '@angular/core';
import { ToastService } from 'src/app/shared/toast/toast.service';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Role } from 'src/app/core/constants/roles.constants';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  isLoading = false;
  errorMsg = '';
  showPassword = false;

  demoMode = window.nirapodConfig?.demoMode ?? environment.production;
  demoPassword = window.nirapodConfig?.demoPassword || '';
  demoAccounts = [
    { label: 'Super Admin', email: 'admin@nirapod.example', task: 'Open User Management and check the demo staff roles.' },
    { label: 'Tax Commissioner', email: 'commissioner@nirapod.example', task: 'Review the filed appeal for Demo Paper Trader and inspect revenue reports.' },
    { label: 'Tax Officer', email: 'officer@nirapod.example', task: 'Review the assigned import AIT record and the pending payment.' },
    { label: 'Supervisor', email: 'supervisor@nirapod.example', task: 'Review the proposed assessment in DEMO-AUD-REVIEW.' },
    { label: 'Auditor', email: 'auditor@nirapod.example', task: 'Open DEMO-AUD-OPEN and follow up on the purchase query.' },
    { label: 'Data Entry Operator', email: 'operator@nirapod.example', task: 'Open Demo Paper Traders and review its business registration.' },
    { label: 'Taxpayer One', email: 'taxpayer@nirapod.example', task: 'Check your profile and TIN status before and after the Tax Officer issues your TIN.' },
    { label: 'Taxpayer Two', email: 'taxpayer2@nirapod.example', task: 'Open your welcome notice and send a reply.' },
    { label: 'Paper Trader', email: 'trader@nirapod.example', task: 'Review your draft VAT return, respond to the audit query and track your appeal.' },
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private toast: ToastService,
  ) {
    if (this.authService.isLoggedIn) {
      const role = this.authService.userRole;
      if (role === Role.TAXPAYER) {
        this.router.navigate(['/my-portal']);
      } else {
        this.router.navigate(['/dashboard']);
      }
    }
  }

  fillDemo(email: string): void {
    this.email = email;
    this.password = this.demoPassword;
    this.errorMsg = '';
  }

  get selectedDemoTask(): string | undefined {
    return this.demoAccounts.find(account => account.email === this.email)?.task;
  }

  login(): void {
    if (!this.email || !this.password) {
      this.errorMsg = 'Please enter email and password.';
      this.toast.error('Please enter email and password.');
      return;
    }

    this.isLoading = true;
    this.errorMsg = '';

    this.authService
      .login({ email: this.email, password: this.password })
      .subscribe({
        next: () => {
          const role = this.authService.userRole;
          if (role === Role.TAXPAYER) {
            this.router.navigate(['/my-portal']);
          } else {
            this.router.navigate(['/dashboard']);
          }

          // const returnUrl =
          //   this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
          // this.router.navigateByUrl(returnUrl);
        },
        error: (err) => {
          this.isLoading = false;
          if (err?.error?.requiresVerification) {
            this.toast.warning('Please verify your email first.');
            this.router.navigate(['/auth/verify-otp'], {
              queryParams: { email: err.error.email }
            });
          } else {
            this.toast.error(err?.error?.message || 'Login failed.');
          }
        },
      });
  }
}
