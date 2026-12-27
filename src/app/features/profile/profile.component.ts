import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { UserProfile, UserService } from '../../services/user.service';
import { RouterLink } from '@angular/router';
import { CountUpComponent } from '../../shared/count-up.component';
import { ThumbprintComponent } from '../../shared/thumbprint.component';
import { initials, stateLabel } from '../../shared/poll-utils';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [DatePipe, RouterLink, CountUpComponent, ThumbprintComponent],
  template: `
    <div class="page !max-w-3xl">
      @if (loading()) {
        <div class="skeleton h-80"></div>
      } @else if (error()) {
        <p class="card p-6" role="alert">{{ error() }}</p>
      } @else if (userProfile(); as me) {
        <section class="id rise">
          <app-thumbprint class="mark" />
          <div class="who">{{ letters(me.name) }}</div>
          <h1>{{ me.name }}</h1>
          <p class="text-white/70 break-all">{{ me.email }}</p>
          <dl>
            <div><dt>State</dt><dd>{{ label(me.state) }}</dd></div>
            <div><dt>Role</dt><dd class="capitalize">{{ me.roles.includes('admin') ? 'Admin' : 'Voter' }}</dd></div>
            <div><dt>Member since</dt><dd>{{ me.created_at | date: 'MMMM y' }}</dd></div>
          </dl>
        </section>
        <a routerLink="/analytics" class="card flex items-center justify-between p-6 mt-4 hover:border-thumb">
          <span class="font-semibold text-lg">Polls you have voted in</span>
          <app-count-up class="font-display text-5xl font-bold text-thumb" [value]="me.votes.length" />
        </a>
      }
    </div>
  `,
  styles: `
    .id { position: relative; overflow: hidden; border-radius: 1.75rem; padding: 2rem; color: #fff; background: var(--color-forest); }
    .mark { position: absolute; right: -2rem; top: -1rem; width: 14rem; color: #ffffff17; }
    .who { display: grid; place-items: center; width: 4.5rem; height: 4.5rem; border-radius: 999px; background: var(--color-marigold); color: #2b1c00; font-weight: 700; font-size: 1.4rem; margin-bottom: 1.25rem; }
    h1 { font-size: 2.4rem; font-weight: 700; line-height: 1.1; }
    dl { display: flex; flex-wrap: wrap; gap: 2.5rem; margin-top: 2rem; }
    dt { font-size: .85rem; color: #ffffffa0; }
    dd { font-weight: 700; font-size: 1.15rem; }
  `,
})
export class MyProfileComponent implements OnInit {
  readonly letters = initials;
  readonly label = stateLabel;
  userProfile = signal<UserProfile | null>(null);
  loading = signal(true);
  error = signal('');
  private readonly userService = inject(UserService);

  ngOnInit(): void {
    this.userService.getUserProfile().subscribe({
      next: (profile) => {
        this.userProfile.set(profile);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load profile information.');
        this.loading.set(false);
        console.error(err);
      },
    });
  }
}
