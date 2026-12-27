import { Component, inject } from '@angular/core';

import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="stack" aria-live="polite">
      @for (toast of toastService.activeToasts(); track toast.id) {
        <div class="toast rise" [class]="toast.type">
          <span>{{ toast.message }}</span>
          <button (click)="toastService.remove(toast.id)" aria-label="Dismiss">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    .stack { position: fixed; left: 50%; transform: translateX(-50%); bottom: 5.5rem; z-index: 1000; display: flex; flex-direction: column; gap: .5rem; width: min(26rem, calc(100vw - 2rem)); }
    .toast { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .8rem 1.1rem; border-radius: 1rem; color: #fff; background: var(--color-forest); box-shadow: 0 16px 32px -16px #000a; font-weight: 500; }
    .error { background: var(--color-danger); }
    button { font-size: 1.4rem; line-height: 1; }
  `,
})
export class ToastComponent {
  protected readonly toastService = inject(ToastService);
}
