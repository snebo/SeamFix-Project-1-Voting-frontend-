import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { ToastService } from '../../core/services/toast.service';
import { NIGERIAN_STATES } from '../../core/constants/nigerian-states.constant';

@Component({
  selector: 'app-poll-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page !max-w-3xl">
      <a class="back" routerLink="/polls">← All polls</a>
      <h1 class="title">{{ isEditMode() ? 'Edit poll' : 'New poll' }}</h1>
      <p class="text-muted mt-3">
        {{ isEditMode() ? 'You can change the question, description and closing date. Options are fixed.' : 'Ask one clear question and give at least two options.' }}
      </p>

      <form class="card p-5 sm:p-8 mt-8 space-y-5 rise" (ngSubmit)="onSubmit()" [formGroup]="pollForm">
        <label class="field">Question
          <input formControlName="title" placeholder="Which road should be repaired first?" />
          @if (pollForm.controls.title.touched && pollForm.controls.title.invalid) {
            <span class="error-text">Write at least 5 characters.</span>
          }
        </label>
        <label class="field">Description
          <textarea formControlName="description" rows="3" placeholder="What should voters know?"></textarea>
        </label>
        <div class="grid gap-5 sm:grid-cols-2">
          <label class="field">State
            <select formControlName="state">
              <option disabled value="">Choose a state</option>
              @for (state of nigerianStates; track state.value) {
                <option [value]="state.value">{{ state.label }}</option>
              }
            </select>
          </label>
          <label class="field">Closing date
            <input type="date" formControlName="expiresAt" />
          </label>
        </div>

        <fieldset formArrayName="options" class="space-y-3">
          <legend class="font-semibold mb-2">Options</legend>
          @for (option of options.controls; track option; let i = $index) {
            <div [formGroupName]="i" class="flex gap-2 items-center rise">
              <input class="input !mt-0" formControlName="label" [placeholder]="'Option ' + (i + 1)" [attr.aria-label]="'Option ' + (i + 1)" />
              @if (!isEditMode()) {
                <button type="button" class="btn btn-light !px-4" (click)="removeOption(i)" [attr.aria-label]="'Remove option ' + (i + 1)">×</button>
              }
            </div>
          }
          @if (!isEditMode()) {
            <button type="button" class="font-semibold text-thumb" (click)="addOption()">+ Add option</button>
          }
        </fieldset>

        <button type="submit" class="btn btn-primary w-full" [disabled]="pollForm.invalid || loading()">
          {{ loading() ? 'Saving' : isEditMode() ? 'Save changes' : 'Publish poll' }}
        </button>
      </form>
    </div>
  `,
})
export class PollFormComponent implements OnInit {
  pollId = signal<string | null>(null);
  isEditMode = signal(false);
  loading = signal(false);
  readonly nigerianStates = NIGERIAN_STATES;
  private readonly fb = inject(FormBuilder);
  pollForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required]],
    state: ['', [Validators.required]],
    expiresAt: ['', [Validators.required]],
    options: this.fb.array([], [Validators.required, Validators.minLength(2)]),
  });
  private readonly pollService = inject(PollService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  get options() {
    return this.pollForm.get('options') as FormArray;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.pollId.set(id);
      this.isEditMode.set(true);
      this.loadPollData(id);
    } else {
      // Add two empty options by default for new polls
      this.addOption();
      this.addOption();
    }
  }

  loadPollData(id: string): void {
    this.loading.set(true);
    this.pollService.getPoll(id).subscribe({
      next: (poll) => {
        this.pollForm.patchValue({
          title: poll.title,
          description: poll.description,
          state: poll.state,
          expiresAt: new Date(poll.expiresAt).toISOString().split('T')[0],
        });

        // Clear and populate options
        while (this.options.length) {
          this.options.removeAt(0);
        }
        poll.options.forEach((opt) => this.addOption(opt.label));
        // The server keeps a poll's options once people can vote on them.
        this.options.disable();
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error('Failed to load poll data');
        this.router.navigate(['/polls']);
      },
    });
  }

  addOption(label: string = ''): void {
    this.options.push(
      this.fb.group({
        label: [label, [Validators.required]],
      }),
    );
  }

  removeOption(index: number): void {
    if (this.options.length > 2) {
      this.options.removeAt(index);
    } else {
      this.toastService.error('A poll must have at least 2 options');
    }
  }

  onSubmit(): void {
    if (this.pollForm.invalid) {
      this.pollForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formData = this.pollForm.value;
    const requestData = {
      ...formData,
      expiresAt: new Date(formData.expiresAt!).toISOString(),
    };

    const action = this.isEditMode()
      ? this.pollService.updatePoll(this.pollId()!, requestData)
      : this.pollService.createPoll(requestData);

    action.subscribe({
      next: () => {
        this.toastService.success(this.isEditMode() ? 'Changes saved' : 'Poll published');
        this.router.navigate(['/polls']);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to save poll');
        this.loading.set(false);
      },
    });
  }
}
