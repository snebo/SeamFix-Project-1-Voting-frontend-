import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PollService, UserVote } from '../../services/poll.service';
import { CountUpComponent } from '../../shared/count-up.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { ThumbprintComponent } from '../../shared/thumbprint.component';
import { isClosed } from '../../shared/poll-utils';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [DatePipe, RouterLink, CountUpComponent, RevealDirective, ThumbprintComponent],
  template: `
    <div class="page !max-w-3xl">
      <h1 class="title">My votes</h1>
      @if (loading()) {
        <div class="skeleton h-72 mt-8"></div>
      } @else if (error()) {
        <p class="card p-6 mt-8" role="alert">{{ error() }}</p>
      } @else if (!userVotes().length) {
        <div class="card p-10 mt-8 text-center">
          <app-thumbprint class="opacity-30" />
          <h2 class="text-2xl font-bold mt-3">No votes yet</h2>
          <p class="text-muted mt-1">Your ballots will appear here once you vote.</p>
          <a routerLink="/polls" class="btn btn-primary mt-5">Find a poll</a>
        </div>
      } @else {
        <p class="text-muted mt-3 text-lg">
          <app-count-up class="font-bold text-ink" [value]="userVotes().length" /> cast,
          {{ activeVotesCount() }} in polls that are still open.
        </p>
        <ol class="line">
          @for (vote of userVotes(); track vote.id) {
            <li appReveal>
              <app-thumbprint class="dot" />
              <a class="card block p-5 hover:border-thumb" [routerLink]="['/poll', vote.poll.id]">
                <p class="text-sm text-muted">{{ vote.created_at | date: 'd MMMM y, h:mm a' }}</p>
                <h2 class="text-xl font-bold my-1">{{ vote.poll.title }}</h2>
                <div class="flex flex-wrap gap-2 mt-2">
                  <span class="chip chip-done">You chose {{ getSelectedOptionLabel(vote) }}</span>
                  <span class="chip" [class.chip-open]="open(vote)">{{ open(vote) ? 'Still open' : 'Closed' }}</span>
                </div>
              </a>
            </li>
          }
        </ol>
      }
    </div>
  `,
  styles: `
    .line { position: relative; margin-top: 2rem; }
    .line::before { content: ''; position: absolute; left: 1.05rem; top: 1rem; bottom: 1rem; width: 2px; background: var(--color-line); }
    li { position: relative; padding-left: 3.25rem; margin-bottom: 1rem; }
    .dot { position: absolute; left: 0; top: 1.1rem; width: 2.2rem; padding: .2rem; background: var(--color-paper); }
  `,
})
export class AnalyticsComponent implements OnInit {
  userVotes = signal<UserVote[]>([]);
  loading = signal(true);
  error = signal('');
  activeVotesCount = computed(() => this.userVotes().filter((v) => this.open(v)).length);
  private readonly pollService = inject(PollService);

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading.set(true);
    this.pollService.getUserVotes().subscribe({
      next: (votes) => {
        this.userVotes.set(votes);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load your voting history.');
        this.loading.set(false);
        console.error(err);
      },
    });
  }

  open(vote: UserVote): boolean {
    return !!vote.poll.isActive && !isClosed(vote.poll);
  }

  getSelectedOptionLabel(vote: UserVote): string {
    const option = vote.poll.options.find((o) => o.id === vote.pollOption?.id);
    return option ? option.label : 'Unknown Option';
  }
}
