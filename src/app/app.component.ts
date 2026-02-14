import { Component, AfterViewInit, OnDestroy, NgZone, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CursorComponent } from './components/cursor/cursor.component';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CursorComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'AMR Agency';

  private lenis!: Lenis;
  private ngZone = inject(NgZone);
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.registerPlugin(ScrollTrigger);

      // ── Prevent browser from restoring stale scroll position on refresh ──
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }
      window.scrollTo(0, 0);
      ScrollTrigger.clearScrollMemory();

      // Initialize Lenis smooth scroll
      this.lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      // Sync Lenis scroll position with GSAP ScrollTrigger
      this.lenis.on('scroll', ScrollTrigger.update);

      // Use GSAP ticker to drive Lenis (better than rAF loop)
      gsap.ticker.add((time: number) => {
        this.lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      // ── Global recalculation after ALL components have created their ScrollTriggers ──
      // This sorts all pins by DOM order and recalculates start/end positions.
      this.refreshTimer = setTimeout(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh(true);
      }, 600);
    });
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.lenis?.destroy();
  }
}
