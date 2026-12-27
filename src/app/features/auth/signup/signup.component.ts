import { Component, inject, signal } from '@angular/core';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router, RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../auth-frame.component';
import { stateLabel } from '../../../shared/poll-utils';
import { NIGERIAN_STATES } from '../../../core/constants/nigerian-states.constant';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthFrameComponent],
  template: `
    <app-auth-frame>
      <p class="text-muted">Step {{ step() + 1 }} of 3</p>
      <div class="bar-track mt-2 mb-8"><div class="bar-fill mine" [style.width.%]="((step() + 1) / 3) * 100"></div></div>

      <form [formGroup]="signupForm" (ngSubmit)="step() < 2 ? next() : onSubmit()" novalidate>
        @switch (step()) {
          @case (0) {
            <div class="rise space-y-4">
              <h1 class="title">What is your name?</h1>
              <label class="field">First name
                <input formControlName="firstName" autocomplete="given-name" />
                @if (invalid('firstName')) { <span class="error-text">Enter your first name.</span> }
              </label>
              <label class="field">Last name
                <input formControlName="lastName" autocomplete="family-name" />
                @if (invalid('lastName')) { <span class="error-text">Enter your last name.</span> }
              </label>
            </div>
          }
          @case (1) {
            <div class="rise">
              <h1 class="title">Where do you vote?</h1>
              <p class="text-muted mt-2 mb-4">You will see the polls for this state.</p>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[45svh] overflow-y-auto p-1" role="radiogroup" aria-label="State">
                @for (state of nigerianStates; track state.value) {
                  <button type="button" role="radio" class="ballot-row !p-3 !text-base hover:!translate-x-0"
                    [attr.aria-checked]="signupForm.controls.state.value === state.value"
                    (click)="signupForm.controls.state.setValue(state.value)">{{ state.label }}</button>
                }
              </div>
              @if (invalid('state')) { <span class="error-text">Choose your state.</span> }
            </div>
          }
          @default {
            <div class="rise space-y-4">
              <h1 class="title">Secure your account</h1>
              <p class="text-muted">Registering to vote in {{ label(signupForm.controls.state.value) }}.</p>
              <label class="field">Email
                <input type="email" formControlName="email" autocomplete="email" />
                @if (invalid('email')) { <span class="error-text">Enter a valid email address.</span> }
              </label>
              <label class="field">Password
                <input type="password" formControlName="password" autocomplete="new-password" />
                <span class="text-sm font-normal text-muted">At least 8 characters.</span>
                @if (invalid('password')) { <span class="error-text">Use at least 8 characters.</span> }
              </label>
              <label class="flex items-start gap-2 text-sm">
                <input type="checkbox" formControlName="agreeToTerms" class="mt-1" />
                <span>I agree to take part honestly, with one account.</span>
              </label>
              @if (invalid('agreeToTerms')) { <span class="error-text">Tick the box to continue.</span> }
            </div>
          }
        }
        <div class="flex gap-3 mt-8">
          @if (step() > 0) { <button type="button" class="btn btn-light" (click)="step.set(step() - 1)">Back</button> }
          <button type="submit" class="btn btn-primary flex-1" [disabled]="submitting()">
            {{ step() < 2 ? 'Continue' : submitting() ? 'Creating account' : 'Create account' }}
          </button>
        </div>
      </form>
      <p class="text-muted mt-6">Already registered? <a routerLink="/login" class="font-semibold text-thumb">Sign in</a></p>
    </app-auth-frame>
  `,
})
export class SignupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly nigerianStates = NIGERIAN_STATES;

  readonly signupForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    state: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    agreeToTerms: [false, [Validators.requiredTrue]],
  });

  readonly step = signal(0);
  readonly submitting = signal(false);
  readonly label = stateLabel;
  private readonly stepFields = [['firstName', 'lastName'], ['state']] as const;

  invalid(name: keyof typeof this.signupForm.controls): boolean {
    const control = this.signupForm.controls[name];
    return control.touched && control.invalid;
  }

  next(): void {
    const controls = this.stepFields[this.step()].map((name) => this.signupForm.controls[name]);
    controls.forEach((c) => c.markAsTouched());
    if (controls.every((c) => c.valid)) this.step.update((s) => s + 1);
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    if (this.submitting()) return;
    this.submitting.set(true);

    this.authService.signUp(this.signupForm.getRawValue()).subscribe({
      next: (response) => {
        this.tokenService.saveTokens(response.access_token, response.refresh_token);
        this.toastService.success('Your account is ready');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.submitting.set(false);
        const errorMessage = err.error?.message || 'Sign up failed. Please try again.';
        this.toastService.error(errorMessage);
      },
    });
  }
}
