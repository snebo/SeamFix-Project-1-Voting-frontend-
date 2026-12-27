import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { User, UserService } from '../../services/user.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { initials, stateLabel } from '../../shared/poll-utils';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <div class="page">
      <h1 class="title">People</h1>
      <p class="text-muted mt-3">{{ users().length }} registered</p>
      <label class="block my-6 max-w-md">
        <span class="sr-only">Search people</span>
        <input class="input !mt-0" type="search" placeholder="Search by name, email or state" (input)="term.set($any($event.target).value)" />
      </label>
      @if (loading()) {
        <div class="skeleton h-72"></div>
      } @else if (error()) {
        <p class="card p-6" role="alert">{{ error() }}</p>
      } @else {
        <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          @for (user of shown(); track user.email) {
            <li appReveal class="card p-4 flex items-center gap-3">
              <span class="who">{{ letters(user.name || user.email) }}</span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold truncate">{{ user.name || user.email }}</span>
                <span class="block text-sm text-muted truncate">{{ user.email }}</span>
              </span>
              <span class="text-right">
                <span class="chip">{{ label(user.state) }}</span>
                @if (user.roles.includes('admin')) { <span class="chip chip-done mt-1">Admin</span> }
              </span>
            </li>
          } @empty {
            <li class="card p-6 text-muted">Nobody matches that search.</li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .who { display: grid; place-items: center; flex: none; width: 2.75rem; height: 2.75rem; border-radius: 999px; background: var(--color-thumb-soft); color: var(--color-thumb); font-weight: 700; }
  `,
})
export class UsersComponent implements OnInit {
  readonly letters = initials;
  readonly label = stateLabel;
  readonly term = signal('');
  users = signal<User[]>([]);
  readonly shown = computed(() => {
    const term = this.term().trim().toLowerCase();
    return this.users().filter((u) => `${u.name} ${u.email} ${u.state}`.toLowerCase().includes(term));
  });
  loading = signal(true);
  error = signal('');
  private readonly userService = inject(UserService);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load users. You might not have permission.');
        this.loading.set(false);
        console.error(err);
      },
    });
  }
}
