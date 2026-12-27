import { Component, input } from '@angular/core';

/** The inked thumb that marks a Nigerian ballot. It presses on when `stamp` is true. */
@Component({
  selector: 'app-thumbprint',
  template: `
    <svg viewBox="0 0 64 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
      <path d="M32 40c0 9-1 17-5 25" />
      <path d="M26 41c0-4 2-7 6-7s6 3 6 7c0 11-1 20-5 29" />
      <path d="M20 58c1-5 0-11 0-17 0-8 5-13 12-13s12 5 12 13c0 9 0 16-3 25" />
      <path d="M14 53v-12c0-12 8-20 18-20s18 8 18 20c0 7 0 12-1 17" />
      <path d="M10 33c3-11 11-18 22-18 13 0 23 10 24 24" />
      <path d="M13 62c2-4 1-8 1-12M19 70c2-3 3-5 3-8" />
      <path d="M15 17c5-5 10-8 17-8 10 0 17 4 22 11" />
    </svg>
  `,
  host: { '[class.stamp]': 'stamp()' },
  styles: `
    :host { display: inline-block; width: 2.6rem; color: var(--color-thumb); }
    svg { display: block; width: 100%; }
    :host(.stamp) { animation: press .55s cubic-bezier(.3,1.5,.5,1) both; }
    @keyframes press { from { opacity: 0; transform: scale(2.4) rotate(-18deg); } to { opacity: 1; transform: rotate(-6deg); } }
  `,
})
export class ThumbprintComponent {
  readonly stamp = input(false);
}
