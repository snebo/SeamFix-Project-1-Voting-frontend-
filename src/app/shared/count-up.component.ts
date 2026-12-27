import { Component, effect, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-count-up',
  imports: [DecimalPipe],
  template: `{{ shown() | number: '1.0-0' }}`,
})
export class CountUpComponent {
  readonly value = input.required<number>();
  readonly shown = signal(0);

  constructor() {
    effect((onCleanup) => {
      const target = this.value();
      if (typeof requestAnimationFrame === 'undefined' || matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        this.shown.set(target);
        return;
      }
      const start = performance.now();
      let frame = 0;
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 900));
        this.shown.set(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
