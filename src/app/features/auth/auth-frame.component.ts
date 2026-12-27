import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThumbprintComponent } from '../../shared/thumbprint.component';

@Component({
  selector: 'app-auth-frame',
  imports: [RouterLink, ThumbprintComponent],
  template: `
    <aside>
      <a routerLink="/" class="font-display text-xl font-bold">SeamFix Voting</a>
      <app-thumbprint class="mark" [stamp]="true" />
      <p class="font-display">One person.<br />One vote.</p>
    </aside>
    <main><div class="w-full max-w-md rise"><ng-content /></div></main>
  `,
  styles: `
    :host { display: grid; min-height: 100svh; }
    aside { display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.25rem 1.5rem; background: var(--color-forest); color: #fff; }
    .mark, p { display: none; }
    main { display: grid; place-items: center; padding: 2rem 1.25rem 5rem; }
    @media (min-width: 900px) {
      :host { grid-template-columns: 2fr 3fr; }
      aside { padding: 2.5rem; }
      .mark { display: block; width: min(16rem, 60%); align-self: center; color: #b79cff; }
      p { display: block; font-size: 2.6rem; line-height: 1.05; font-weight: 700; }
    }
  `,
})
export class AuthFrameComponent {}
