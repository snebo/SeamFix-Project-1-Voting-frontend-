import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../auth-frame.component';

interface DemoAccount {
  role: string;
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthFrameComponent],
  template: `
    <app-auth-frame>
      <h1 class="title">Welcome back</h1>
      <p class="text-muted mt-2">New here? <a routerLink="/signup" class="font-semibold text-thumb">Create an account</a></p>

      @if (demoAccounts().length) {
        <div class="mt-8 card p-4 rise">
          <p class="font-semibold mb-3">Look around with sample data</p>
          <div class="grid grid-cols-2 gap-2">
            @for (account of demoAccounts(); track account.role) {
              <button type="button" class="btn btn-light" [disabled]="submitting()" (click)="signInAs(account)">
                Sign in as {{ account.role }}
              </button>
            }
          </div>
          <p class="text-sm text-muted mt-3">The data resets every day.</p>
        </div>
      }
      @if (waking()) {
        <p class="mt-6 text-muted" role="status">Waking the server. This can take up to a minute.</p>
      }

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="mt-8 space-y-4" novalidate>
        <label class="field">Email
          <input type="email" formControlName="email" autocomplete="email" />
          @if (loginForm.controls.email.touched && loginForm.controls.email.invalid) {
            <span class="error-text">Enter a valid email address.</span>
          }
        </label>
        <label class="field">Password
          <input [type]="show() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
          @if (loginForm.controls.password.touched && loginForm.controls.password.invalid) {
            <span class="error-text">Enter your password.</span>
          }
        </label>
        <label class="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" (change)="show.set(!show())" /> Show password
        </label>
        <button type="submit" class="btn btn-primary w-full" [disabled]="submitting()">
          {{ submitting() ? 'Signing in' : 'Sign in' }}
        </button>
      </form>
    </app-auth-frame>
  `,
})
export class LoginComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly demoAccounts = signal<DemoAccount[]>([]);
  readonly submitting = signal(false);
  readonly waking = signal(false);
  readonly show = signal(false);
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
        this.toastService.success('You are signed in');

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
