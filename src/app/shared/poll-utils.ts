import { NIGERIAN_STATES } from '../core/constants/nigerian-states.constant';
import { PollResponse } from '../services/poll.service';

export function isClosed(poll: Pick<PollResponse, 'status' | 'expiresAt'>): boolean {
  const status = poll.status as string | undefined;
  return status === 'CLOSED' || status === 'EXPIRED' || new Date(poll.expiresAt).getTime() <= Date.now();
}

export function stateLabel(value: string | undefined): string {
  return NIGERIAN_STATES.find((s) => s.value === value)?.label ?? value ?? '';
}

export function initials(name: string): string {
  return name.split(/[\s@._]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

/** Index of the option with most votes, or -1 when nobody has voted. */
export function leader(options: { voteCount: number }[]): number {
  const top = Math.max(0, ...options.map((o) => o.voteCount));
  return top === 0 ? -1 : options.findIndex((o) => o.voteCount === top);
}
