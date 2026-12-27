import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PollResponse, PollService } from '../../services/poll.service';
import { ToastService } from '../../core/services/toast.service';
import { calculateRemainingTime } from '../poll/poll.component';
import { ThumbprintComponent } from '../../shared/thumbprint.component';
import { CountUpComponent } from '../../shared/count-up.component';
import { isClosed, leader, stateLabel } from '../../shared/poll-utils';

@Component({
  selector: 'app-poll-details',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ThumbprintComponent, CountUpComponent],
  template: `
    <div class="page">
      <a class="back" routerLink="/polls">← All polls</a>

      @if (loading()) {
        <div class="skeleton h-40 mb-4"></div><div class="skeleton h-72"></div>
      } @else if (error()) {
        <p class="card p-6" role="alert">{{ error() }}</p>
      } @else if (poll(); as poll) {
        <div class="flex flex-wrap gap-2 mb-3">
          <span class="chip" [class.chip-open]="!closed()">{{ closed() ? 'Closed' : timeLeft() }}</span>
          <span class="chip">{{ state() }}</span>
        </div>
        <h1 class="title max-w-3xl" [style.view-transition-name]="'poll-' + poll.id">{{ poll.title }}</h1>
        <p class="text-muted text-lg mt-4 max-w-2xl">{{ poll.description }}</p>

        <div class="grid gap-6 mt-10 lg:grid-cols-2 items-start">
          <section class="card p-5 sm:p-7" aria-labelledby="ballot">
            <h2 id="ballot" class="text-2xl font-bold mb-5">
              {{ mine() ? 'Your ballot' : closed() ? 'Voting has ended' : 'Your ballot paper' }}
            </h2>
            <div class="space-y-3" role="radiogroup" aria-labelledby="ballot">
              @for (option of poll.options; track option.id) {
                <button type="button" role="radio" class="ballot-row"
                  [attr.aria-checked]="(mine() ?? choice()) === option.id"
                  [disabled]="!!mine() || closed() || isVoting()"
                  (click)="choice.set(option.id)">
                  <span>{{ option.label }}</span>
                  <span class="ballot-box">
                    @if (mine() === option.id) { <app-thumbprint [stamp]="true" /> }
                    @else if (!mine() && choice() === option.id) { <app-thumbprint class="opacity-30" /> }
                  </span>
                </button>
              }
            </div>
            @if (mine()) {
              <p class="mt-5 font-semibold text-thumb rise" role="status">Your vote is counted.</p>
            } @else if (!closed()) {
              <button type="button" class="btn btn-primary w-full mt-5" [disabled]="!choice() || isVoting()" (click)="vote()">
                {{ isVoting() ? 'Casting your vote' : 'Cast vote' }}
              </button>
              <p class="text-sm text-muted mt-3 text-center">You cannot change your vote afterwards.</p>
            }
          </section>

          <section class="card p-5 sm:p-7" aria-labelledby="count">
            <h2 id="count" class="text-2xl font-bold">{{ closed() ? 'Result' : 'The count so far' }}</h2>
            <p class="mt-1 text-muted"><app-count-up class="font-display text-4xl font-bold text-ink" [value]="poll.totalVoteCount" /> votes</p>
            <ul class="mt-4">
              @for (option of ranked(); track option.id; let i = $index) {
                <li class="mt-5">
                  <div class="flex justify-between gap-3 mb-2">
                    <span class="font-semibold">{{ option.label }} @if (i === top()) { <span class="chip ml-1">{{ closed() ? 'Most votes' : 'Leading' }}</span> }</span>
                    <span class="font-semibold tabular-nums">{{ option.percentage | number: '1.0-1' }}%</span>
                  </div>
                  <div class="bar-track !h-3"><div class="bar-fill" [class.lead]="i === top()" [class.mine]="mine() === option.id" [style.width.%]="option.percentage"></div></div>
                  <p class="text-sm text-muted mt-1">{{ option.voteCount | number }} votes</p>
                </li>
              }
            </ul>
            <p class="text-sm text-muted mt-6">{{ closed() ? 'Closed' : 'Closes' }} {{ poll.expiresAt | date: 'd MMMM y, h:mm a' }}</p>
          </section>
        </div>
      }
    </div>
  `,
})
export class PollDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pollService = inject(PollService);
  private readonly toastService = inject(ToastService);

  pollId!: string;
  readonly poll = signal<PollResponse | null>(null);
  readonly mine = signal<string | null>(null);
  readonly choice = signal<string | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly isVoting = signal(false);
  readonly closed = computed(() => !!this.poll() && isClosed(this.poll()!));
  readonly timeLeft = computed(() => (this.poll() ? calculateRemainingTime(this.poll()!.expiresAt) : ''));
  readonly state = computed(() => stateLabel(this.poll()?.state));
  readonly ranked = computed(() => [...(this.poll()?.options ?? [])].sort((a, b) => b.voteCount - a.voteCount));
  readonly top = computed(() => leader(this.ranked()));

  ngOnInit(): void {
    this.pollId = this.route.snapshot.paramMap.get('id')!;
    this.fetchPollDetails();
  }

  fetchPollDetails(): void {
    forkJoin([this.pollService.getPoll(this.pollId), this.pollService.getUserVote(this.pollId)]).subscribe({
      next: ([poll, mine]) => {
        this.poll.set(poll);
        this.mine.set(mine);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('This poll did not load. It may have been removed.');
        this.loading.set(false);
      },
    });
  }

  vote(): void {
    const optionId = this.choice();
    if (!optionId || this.isVoting() || this.closed()) return;
    this.isVoting.set(true);
    this.pollService.vote(this.pollId, optionId).subscribe({
      next: () => {
        this.mine.set(optionId);
        this.isVoting.set(false);
        this.fetchPollDetails(); // refresh the count
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Your vote was not recorded. Try again.');
        this.isVoting.set(false);
        this.fetchPollDetails();
      },
    });
  }
}
