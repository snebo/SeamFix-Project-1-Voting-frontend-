import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';

import { PollResponse, PollService } from '../../services/poll.service';
import { UserService } from '../../services/user.service';
import { PollComponent } from '../poll/poll.component';
import { CountUpComponent } from '../../shared/count-up.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { isClosed, stateLabel } from '../../shared/poll-utils';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, PollComponent, CountUpComponent, RevealDirective],
  template: `
    <div class="page">
      @if (loading()) {
        <div class="skeleton h-56 mb-6"></div>
        <div class="grid gap-4 md:grid-cols-2"><div class="skeleton h-64"></div><div class="skeleton h-64"></div></div>
      } @else if (error()) {
        <p class="card p-6" role="alert">{{ error() }} <button class="btn btn-light ml-3" (click)="load()">Try again</button></p>
      } @else {
        <section class="hero rise">
          <div>
            <p class="text-white/70">Hello{{ firstName() ? ', ' + firstName() : '' }}. {{ state() }} is voting.</p>
            @if (next(); as poll) {
              <h1>{{ waiting().length }} {{ waiting().length === 1 ? 'ballot is' : 'ballots are' }} waiting for you</h1>
              <p class="mt-3 text-white/80 max-w-lg">Next to close: {{ poll.title }}</p>
              <a class="btn btn-sun mt-6" [routerLink]="['/poll', poll.id]">Vote now</a>
            } @else {
              <h1>You are all caught up</h1>
              <p class="mt-3 text-white/80">There is nothing left to vote on. See how the polls stand below.</p>
            }
          </div>
          <dl>
            <div><dt>Open polls</dt><dd><app-count-up [value]="open().length" /></dd></div>
            <div><dt>You voted in</dt><dd><app-count-up [value]="votedIds().size" /></dd></div>
            <div><dt>Votes counted</dt><dd><app-count-up [value]="totalVotes()" /></dd></div>
          </dl>
        </section>

        <div class="flex items-end justify-between mt-12 mb-5">
          <h2 class="text-2xl font-bold">Open now</h2>
          <a routerLink="/polls" class="font-semibold text-thumb">See all polls</a>
        </div>
        @if (open().length) {
          <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            @for (poll of open(); track poll.id) {
              <app-poll appReveal [poll]="poll" [voted]="votedIds().has(poll.id)" />
            }
          </div>
        } @else {
          <p class="card p-8 text-muted">No polls are open in {{ state() }} right now.</p>
        }
      }
    </div>
  `,
  styles: `
    .hero { display: grid; gap: 2rem; padding: 2rem 1.5rem; border-radius: 1.75rem; color: #fff; background: radial-gradient(40rem 20rem at 100% 0%, #5a2ed6aa, transparent 65%), var(--color-forest); }
    h1 { font-size: clamp(2rem, 5vw, 3.3rem); line-height: 1.04; font-weight: 700; margin-top: .4rem; }
    dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; }
    dl div { background: #ffffff14; border-radius: 1.1rem; padding: 1rem; }
    dt { font-size: .85rem; color: #ffffffb0; }
    dd { font-family: var(--font-display); font-size: 2.2rem; font-weight: 700; }
    @media (min-width: 900px) { .hero { grid-template-columns: 1.4fr 1fr; padding: 3rem; align-items: center; } dl { grid-template-columns: 1fr; } dl div { display: flex; justify-content: space-between; align-items: center; } }
  `,
})
export class HomeComponent implements OnInit {
  private readonly pollService = inject(PollService);
  private readonly userService = inject(UserService);

  readonly polls = signal<PollResponse[]>([]);
  readonly votedIds = signal(new Set<string>());
  readonly firstName = signal('');
  readonly state = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly open = computed(() =>
    this.polls()
      .filter((p) => !isClosed(p))
      .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()),
  );
  readonly waiting = computed(() => this.open().filter((p) => !this.votedIds().has(p.id)));
  readonly next = computed(() => this.waiting()[0]);
  readonly totalVotes = computed(() => this.polls().reduce((sum, p) => sum + (p.totalVoteCount || 0), 0));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.userService
      .getUserProfile()
      .pipe(
        switchMap((me) => {
          this.firstName.set(me.name?.split(' ')[0] ?? '');
          this.state.set(stateLabel(me.state));
          return forkJoin([this.pollService.getPolls(me.state), this.pollService.getUserVotes()]);
        }),
      )
      .subscribe({
        next: ([polls, votes]) => {
          this.polls.set(polls);
          this.votedIds.set(new Set(votes.map((v) => v.poll.id)));
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Your polls did not load.');
          this.loading.set(false);
        },
      });
  }
}
