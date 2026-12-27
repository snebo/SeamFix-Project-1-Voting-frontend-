import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../services/user.service';
import { initials, stateLabel } from '../../shared/poll-utils';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="top">
      <a routerLink="/home" class="font-display text-xl font-bold">SeamFix Voting</a>
      <nav class="links" aria-label="Main">
        @for (link of links(); track link.path) {
          <a [routerLink]="link.path" routerLinkActive="on">{{ link.label }}</a>
        }
      </nav>
      <div class="flex items-center gap-3">
        @if (user(); as me) {
          <span class="hidden sm:inline text-sm text-white/70">{{ state() }} {{ user()?.roles?.includes('admin') ? 'admin' : 'voter' }}</span>
          <a routerLink="/profile" class="avatar" aria-label="Your profile">{{ letters() }}</a>
        }
        <button type="button" class="text-sm font-semibold text-white/80 hover:text-white" (click)="logout()">Sign out</button>
      </div>
    </header>

    <main><router-outlet></router-outlet></main>

    <nav class="tabs" aria-label="Main">
      @for (link of links(); track link.path) {
        <a [routerLink]="link.path" routerLinkActive="on">{{ link.label }}</a>
      }
    </nav>
  `,
  styles: `
    :host { display: block; min-height: 100vh; }
    .top { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .8rem 1.25rem; background: #0b2e22f2; color: #fff; backdrop-filter: blur(10px); view-transition-name: topbar; }
    .links { display: none; gap: .25rem; }
    .links a { padding: .45rem .95rem; border-radius: 999px; font-weight: 600; color: #ffffffb8; transition: background-color .2s, color .2s; }
    .links a:hover { color: #fff; }
    .links a.on { background: #fff; color: var(--color-forest); }
    .avatar { display: grid; place-items: center; width: 2.3rem; height: 2.3rem; border-radius: 999px; background: var(--color-marigold); color: #2b1c00; font-weight: 700; font-size: .85rem; }
    .tabs { position: fixed; inset: auto .75rem .75rem; z-index: 50; display: flex; justify-content: space-around; padding: .35rem; border-radius: 999px; background: var(--color-forest); box-shadow: 0 16px 32px -12px #0008; view-transition-name: tabs; }
    .tabs a { flex: 1; text-align: center; padding: .6rem .2rem; border-radius: 999px; color: #ffffffb8; font-weight: 600; font-size: .85rem; }
    .tabs a.on { background: #fff; color: var(--color-forest); }
    @media (min-width: 900px) { .links { display: flex; } .tabs { display: none; } }
  `,
})
export class MainLayoutComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.userService.currentUser;
  readonly state = computed(() => stateLabel(this.user()?.state));
  readonly name = signal('');
  readonly letters = computed(() => initials(this.name() || this.user()?.email || '?'));
  readonly links = computed(() => [
    { path: '/home', label: 'Home' },
    { path: '/polls', label: 'Polls' },
    { path: '/analytics', label: 'My votes' },
    ...(this.user()?.roles.includes('admin') ? [{ path: '/users', label: 'People' }] : []),
  ]);

  ngOnInit(): void {
    this.userService.getProfile().subscribe();
    this.userService.getUserProfile().subscribe({ next: (p) => this.name.set(p.name), error: () => {} });
  }

  logout(): void {
    this.authService.logout();
    this.userService.clearUser();
    this.router.navigate(['/login']);
  }
}
