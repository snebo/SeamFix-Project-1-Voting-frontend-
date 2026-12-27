import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThumbprintComponent } from '../../shared/thumbprint.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, ThumbprintComponent],
  template: `
    <main class="min-h-screen grid place-content-center justify-items-center text-center gap-4 p-6">
      <app-thumbprint class="opacity-40" />
      <h1 class="title">This page does not exist</h1>
      <a routerLink="/" class="btn btn-primary">Go to the start</a>
    </main>
  `,
})
export class NotFoundComponent {}
