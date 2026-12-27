import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { PollResponse, PollService } from '../../services/poll.service';
import { UserService } from '../../services/user.service';
import { PollComponent } from '../poll/poll.component';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { isClosed, stateLabel } from '../../shared/poll-utils';

type Filter = 'all' | 'open' | 'closed';

@Component({
  selector: 'app-all-polls',
  standalone: true,
  imports: [RouterLink, PollComponent, RevealDirective],
  template: `
    <div class="page">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h1 class="title">Polls in {{ state() || 'your state' }}</h1>
        @if (isAdmin()) { <a routerLink="/polls/create" class="btn btn-primary">New poll</a> }
      </div>

      <div class="tools">
        <label class="flex-1 min-w-52">
          <span class="sr-only">Search polls</span>
          <input class="input !mt-0" type="search" placeholder="Search by question" [value]="term()" (input)="term.set($any($event.target).value)" />
        </label>
        <div class="seg" role="group" aria-label="Filter polls">
          @for (f of filters; track f) {
            <button type="button" [class.on]="filter() === f" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">{{ f }}</button>
          }
        </div>
      </div>

      @if (loading()) {
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3"><div class="skeleton h-64"></div><div class="skeleton h-64"></div><div class="skeleton h-64"></div></div>
      } @else if (error()) {
        <p class="card p-6" role="alert">{{ error() }} <button class="btn btn-light ml-3" (click)="loadPolls()">Try again</button></p>
      } @else if (!shown().length) {
        <p class="card p-8 text-muted">No polls match. Clear the search or choose another filter.</p>
      } @else {
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          @for (poll of shown(); track poll.id) {
            <div appReveal class="flex flex-col gap-2">
              <app-poll class="flex-1" [poll]="poll" [voted]="votedIds().has(poll.id)" />
              @if (isAdmin()) {
                <div class="flex gap-2 justify-end text-sm">
                  @if (!closed(poll)) {
                    <a class="chip" [routerLink]="['/polls', poll.id, 'edit']">Edit</a>
                    <button type="button" class="chip" (click)="closePoll(poll)">Close voting</button>
                  }
                  <button type="button" class="chip !text-danger" (click)="deletePoll(poll.id)">Delete</button>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .tools { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1.5rem 0; }
    .seg { display: flex; padding: .25rem; background: #fff; border: 1px solid var(--color-line); border-radius: 999px; }
    .seg button { padding: .5rem 1.1rem; border-radius: 999px; font-weight: 600; text-transform: capitalize; transition: background-color .2s; }
    .seg button.on { background: var(--color-forest); color: #fff; }
  `,
})
export class AllPollsComponent implements OnInit {
  private readonly pollService = inject(PollService);
  protected readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);

  readonly filters: Filter[] = ['all', 'open', 'closed'];
  readonly closed = isClosed;
  readonly polls = signal<PollResponse[]>([]);
  readonly votedIds = signal(new Set<string>());
  readonly term = signal('');
  readonly filter = signal<Filter>('all');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly isAdmin = computed(() => !!this.userService.currentUser()?.roles.includes('admin'));
  readonly state = computed(() => stateLabel(this.userService.currentUser()?.state));
  readonly shown = computed(() => {
    const term = this.term().trim().toLowerCase();
    const filter = this.filter();
    return this.polls().filter(
      (p) =>
        p.title.toLowerCase().includes(term) &&
        (filter === 'all' || (filter === 'closed') === isClosed(p)),
    );
  });

  ngOnInit(): void {
    this.loadPolls();
  }

  loadPolls(): void {
    // On a page refresh the profile has not arrived yet, so ask for it.
    const current = this.userService.currentUser();
    const user$ = current ? of(current) : this.userService.getProfile();
    this.error.set('');
    user$
      .pipe(switchMap((user) => forkJoin([this.pollService.getPolls(user.state), this.pollService.getUserVotes()])))
      .subscribe({
        next: ([polls, votes]) => {
          this.polls.set(polls);
          this.votedIds.set(new Set(votes.map((v) => v.poll.id)));
          this.loading.set(false);
        },
        error: () => {
          this.error.set('The polls did not load.');
          this.loading.set(false);
        },
      });
  }

  deletePoll(id: string): void {
    if (!confirm('Delete this poll? This cannot be undone.')) return;
    this.pollService.deletePoll(id).subscribe({
      next: () => {
        this.toastService.success('Poll deleted');
        this.loadPolls();
      },
      error: () => this.toastService.error('The poll was not deleted'),
    });
  }

  closePoll(poll: PollResponse): void {
    // A closed poll cannot be reopened, so ask first.
    if (!confirm('Close voting on this poll? It cannot be reopened.')) return;
    this.pollService.togglePollStatus(poll.id, false).subscribe({
      next: () => {
        this.toastService.success('Voting closed');
        this.loadPolls();
      },
      error: (err) => this.toastService.error(err.error?.message || 'The poll was not closed'),
    });
  }
}
