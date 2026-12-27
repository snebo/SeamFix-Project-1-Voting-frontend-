import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const token = tokenService.getAccessToken();
  if (!token) return next(req);

  // Resolved lazily: AuthService needs HttpClient, which runs this interceptor.
  const authService = inject(AuthService);
  const cloned = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      // An expired or reset session sends the visitor back to sign in.
      if (error.status === 401 && !req.url.includes('/auth/sign-out')) {
        authService.clearSession();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
