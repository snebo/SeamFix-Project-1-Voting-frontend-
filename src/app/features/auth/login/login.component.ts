import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

interface DemoAccount {
  role: string;
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly demoAccounts = signal<DemoAccount[]>([]);
  readonly submitting = signal(false);
  readonly waking = signal(false);
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    // The free server sleeps when idle, so say why nothing is happening yet.
    const timer = setTimeout(() => this.waking.set(true), 4000);
    const done = () => {
      clearTimeout(timer);
      this.waking.set(false);
    };
    this.http.get<{ accounts: DemoAccount[] }>(`${environment.apiUrl}/demo`).subscribe({
      next: ({ accounts }) => {
        done();
        this.demoAccounts.set(accounts);
      },
      error: done,
    });
  }

  signInAs({ email, password }: DemoAccount): void {
    this.loginForm.setValue({ email, password });
    this.onSubmit();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.submitting()) return;
    this.submitting.set(true);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (response) => {
        this.tokenService.saveTokens(response.access_token, response.refresh_token);
        this.toastService.success('Login successful!');

        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.submitting.set(false);
        const errorMessage = err.error?.message || 'Login failed. Please check your credentials.';
        this.toastService.error(errorMessage);
      },
    });
  }
}
