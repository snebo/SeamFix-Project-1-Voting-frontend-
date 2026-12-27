import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { ThumbprintComponent } from '../../shared/thumbprint.component';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, RevealDirective, ThumbprintComponent],
  template: `
    <header class="bar">
      <span class="font-display text-xl font-bold">SeamFix Voting</span>
      <a routerLink="/login" class="btn btn-sun !py-2">Sign in</a>
    </header>

    <section class="hero">
      <div class="rise intro">
        <h1>Your state.<br />Your thumbprint.<br />One vote.</h1>
        <p>Polls on the roads, drains, markets and libraries where you live. Vote once, then watch where your state stands.</p>
        <div class="flex flex-wrap gap-3 mt-8">
          <a routerLink="/login" class="btn btn-sun">Try the demo</a>
          <a routerLink="/signup" class="btn !border !border-white/40 text-white">Create an account</a>
        </div>
      </div>
      <div class="paper" aria-hidden="true">
        <p class="font-display text-xl font-bold mb-4">Which project comes first?</p>
        @for (row of sample; track row; let i = $index) {
          <div class="sample" [style.animation-delay.ms]="250 + i * 120">
            <span>{{ row }}</span>
            <span class="ballot-box">@if (i === 0) { <app-thumbprint [stamp]="true" class="late" /> }</span>
          </div>
        }
      </div>
    </section>

    <!-- The stage stays put while the page scrolls through the three steps. -->
    <section class="story" #story aria-label="How voting works">
      <div class="stage">
        <div class="steps">
          @for (step of steps; track step.title; let i = $index) {
            <article [class.on]="active() === i">
              <span class="num">{{ i + 1 }}</span>
              <h2>{{ step.title }}</h2>
              <p>{{ step.text }}</p>
            </article>
          }
          <div class="meter"><i [style.transform]="'scaleX(' + progress() + ')'"></i></div>
        </div>

        <div class="screen" aria-hidden="true">
          <div class="view" [class.on]="active() === 0">
            <p class="font-display text-2xl font-bold mb-4">Where do you vote?</p>
            <div class="states">
              @for (s of states; track s) { <span [class.pick]="s === 'Lagos' && progress() > 0.14">{{ s }}</span> }
            </div>
          </div>
          <div class="view" [class.on]="active() === 1">
            <p class="font-display text-2xl font-bold mb-4">Mark your ballot</p>
            @for (row of sample; track row; let i = $index) {
              <div class="sample">
                <span>{{ row }}</span>
                <span class="ballot-box">@if (i === 0 && progress() > 0.48) { <app-thumbprint [stamp]="true" /> }</span>
              </div>
            }
          </div>
          <div class="view" [class.on]="active() === 2">
            <p class="font-display text-2xl font-bold mb-4">See where it stands</p>
            @for (row of sample; track row; let i = $index) {
              <div class="mb-4">
                <div class="flex justify-between font-semibold mb-1"><span>{{ row }}</span><span>{{ result(i) }}%</span></div>
                <div class="bar-track !h-4"><div class="bar-fill" [class.lead]="i === 0" [style.width.%]="result(i)"></div></div>
              </div>
            }
            <p class="text-sm text-muted">Sample figures</p>
          </div>
        </div>
      </div>
    </section>

    <section class="rules">
      <h2 appReveal class="title">Simple rules, kept by the server</h2>
      <div class="grid gap-4 md:grid-cols-3 mt-10">
        <div appReveal class="card p-6"><h3>One vote per poll</h3><p>A second attempt is refused, even if two arrive at once.</p></div>
        <div appReveal class="card p-6"><h3>Your state only</h3><p>You can vote in polls for the state on your account.</p></div>
        <div appReveal class="card p-6"><h3>Deadlines count</h3><p>When a poll reaches its closing date, voting stops.</p></div>
      </div>
      <div appReveal class="text-center mt-16">
        <a routerLink="/login" class="btn btn-primary">Try it with one click</a>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .bar { position: absolute; inset: 0 0 auto; z-index: 5; display: flex; justify-content: space-between; align-items: center; padding: 1.1rem 1.5rem; color: #fff; }
    .hero { min-height: 100svh; display: grid; align-content: center; gap: 3rem; padding: 6rem 1.5rem 4rem; color: #fff; background: radial-gradient(90rem 40rem at 85% 0%, #1d6a4d, transparent 60%), var(--color-forest); }
    h1 { font-size: clamp(2.6rem, 6vw, 4.8rem); line-height: .96; font-weight: 800; }
    .intro p { margin-top: 1.5rem; max-width: 34rem; font-size: 1.15rem; color: #ffffffc7; }
    .paper { background: #fff; color: var(--color-ink); border-radius: 1.5rem; padding: 1.5rem; max-width: 26rem; width: 100%; transform: rotate(2.5deg); box-shadow: 0 40px 70px -30px #000b; }
    .sample { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .7rem 0; border-top: 1px solid var(--color-line); font-weight: 600; }
    .paper .sample { animation: rise .6s both; }
    .late { animation-delay: 1s !important; }
    .story { height: 320vh; }
    .stage { position: sticky; top: 0; height: 100svh; display: grid; align-content: center; gap: 1.5rem; padding: 1.5rem; overflow: hidden; }
    .steps { position: relative; min-height: 13rem; }
    .steps article { position: absolute; inset: 0 0 auto; opacity: 0; transform: translateY(24px); transition: opacity .45s, transform .45s; }
    .steps article.on { opacity: 1; transform: none; }
    .num { display: inline-grid; place-items: center; width: 2.4rem; height: 2.4rem; border-radius: 999px; background: var(--color-thumb); color: #fff; font-weight: 700; }
    .steps h2 { font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.05; margin: .8rem 0 .5rem; font-weight: 700; }
    .steps p { color: var(--color-muted); font-size: 1.1rem; max-width: 28rem; }
    .meter { position: absolute; inset: auto 0 -.5rem; height: 4px; background: var(--color-line); border-radius: 4px; overflow: hidden; }
    .meter i { display: block; height: 100%; background: var(--color-thumb); transform-origin: left; }
    .screen { position: relative; min-height: 22rem; }
    .view { position: absolute; inset: 0; background: #fff; border: 1px solid var(--color-line); border-radius: 1.5rem; padding: 1.5rem; opacity: 0; transform: scale(.94) translateY(30px); transition: opacity .45s, transform .55s cubic-bezier(.2,.8,.2,1); }
    .view.on { opacity: 1; transform: none; }
    .states { display: flex; flex-wrap: wrap; gap: .5rem; }
    .states span { padding: .5rem 1rem; border-radius: 999px; border: 1.5px solid var(--color-line); font-weight: 600; transition: all .3s; }
    .states span.pick { background: var(--color-thumb); border-color: var(--color-thumb); color: #fff; transform: scale(1.12); }
    .rules { max-width: 68rem; margin-inline: auto; padding: 5rem 1.5rem 7rem; }
    .rules h3 { font-size: 1.35rem; font-weight: 700; margin-bottom: .4rem; }
    .rules p { color: var(--color-muted); }
    @media (min-width: 900px) {
      .hero { grid-template-columns: 1.3fr 1fr; align-items: center; justify-items: center; padding-inline: max(2rem, calc(50vw - 36rem)); }
      .intro { justify-self: start; }
      .stage { grid-template-columns: 1fr 1fr; align-items: center; gap: 4rem; padding-inline: max(2rem, calc(50vw - 34rem)); }
    }
  `,
})
export class LandingComponent {
  readonly sample = ['Fix the drains', 'More bus lanes', 'New ferry jetty'];
  readonly states = ['Abia', 'Anambra', 'Edo', 'Enugu', 'Kaduna', 'Kano', 'Lagos', 'Ogun', 'Oyo', 'Rivers', 'and more'];
  readonly steps = [
    { title: 'Pick your state', text: 'Your account belongs to one state, and you see the polls for it.' },
    { title: 'Mark your ballot', text: 'Choose an option and confirm. A vote cannot be changed.' },
    { title: 'Watch the count', text: 'Every poll shows how the votes are spread.' },
  ];
  readonly progress = signal(0);
  readonly active = signal(0);
  private readonly story = viewChild.required<ElementRef<HTMLElement>>('story');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const update = () => {
        const box = this.story().nativeElement.getBoundingClientRect();
        const travel = box.height - innerHeight;
        const p = travel > 0 ? Math.min(1, Math.max(0, -box.top / travel)) : 0;
        this.progress.set(p);
        this.active.set(Math.min(2, Math.floor(p * 3)));
      };
      addEventListener('scroll', update, { passive: true });
      addEventListener('resize', update);
      update();
      destroyRef.onDestroy(() => {
        removeEventListener('scroll', update);
        removeEventListener('resize', update);
      });
    });
  }

  result(i: number): number {
    return this.progress() > 0.72 ? [54, 31, 15][i] : 0;
  }
}
