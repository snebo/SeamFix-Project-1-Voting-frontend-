import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PollResponse } from '../../services/poll.service';
import { isClosed, leader } from '../../shared/poll-utils';

/** A poll in a list: the question, the current spread and how long is left. */
@Component({
  selector: 'app-poll',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <a class="card tile" [routerLink]="['/poll', poll().id]">
      <div class="flex flex-wrap gap-2 mb-3">
        @if (closed()) { <span class="chip">Closed</span> }
        @else { <span class="chip chip-open">{{ timeLeft() }}</span> }
        @if (voted()) { <span class="chip chip-done">You voted</span> }
      </div>
      <h3 [style.view-transition-name]="'poll-' + poll().id">{{ poll().title }}</h3>
      <ul>
        @for (option of poll().options; track option.id; let i = $index) {
          <li>
            <div class="flex justify-between gap-3 text-sm mb-1">
              <span>{{ option.label }}</span>
              <span class="font-semibold tabular-nums">{{ option.percentage | number: '1.0-0' }}%</span>
            </div>
            <div class="bar-track"><div class="bar-fill" [class.lead]="i === top()" [style.width.%]="option.percentage"></div></div>
          </li>
        }
      </ul>
      <p class="text-sm text-muted mt-auto pt-4">{{ poll().totalVoteCount | number }} {{ poll().totalVoteCount === 1 ? 'vote' : 'votes' }}</p>
    </a>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .tile { display: flex; flex-direction: column; height: 100%; padding: 1.4rem; transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s, border-color .25s; }
    .tile:hover { transform: translateY(-4px); border-color: var(--color-moss); box-shadow: 0 24px 40px -28px #0b2e2280; }
    h3 { font-size: 1.3rem; line-height: 1.2; font-weight: 700; margin-bottom: 1rem; }
    li { margin-top: .7rem; }
  `,
})
export class PollComponent {
  readonly poll = input.required<PollResponse>();
  readonly voted = input(false);
  readonly closed = computed(() => isClosed(this.poll()));
  readonly top = computed(() => leader(this.poll().options));
  readonly timeLeft = computed(() => calculateRemainingTime(this.poll().expiresAt));
}

export function calculateRemainingTime(expiryDate: Date | string): string {
  const diffMs = new Date(expiryDate).getTime() - Date.now();
  if (diffMs <= 0) return 'Closed';
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'} left`;
  if (hours > 0) return `${hours} ${hours === 1 ? 'hour' : 'hours'} left`;
  return mins > 0 ? `${mins} min left` : 'Closing now';
}
