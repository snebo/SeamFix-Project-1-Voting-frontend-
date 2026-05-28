import { Component, inject } from '@angular/core';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router, RouterLink } from '@angular/router';
import { NIGERIAN_STATES } from '../../../core/constants/nigerian-states.constant';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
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

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.authService.signUp(this.signupForm.getRawValue()).subscribe({
      next: (response) => {
        this.tokenService.saveTokens(response.access_token, response.refresh_token);
        this.toastService.success('Sign up successful!');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        const errorMessage = err.error?.message || 'Sign up failed. Please try again.';
        this.toastService.error(errorMessage);
      },
    });
  }
}
