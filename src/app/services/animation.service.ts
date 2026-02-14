import { Injectable, NgZone } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Injectable({
  providedIn: 'root',
})
export class AnimationService {
  private initialized = false;

  constructor(private ngZone: NgZone) {
    this.registerPlugins();
  }

  private registerPlugins(): void {
    gsap.registerPlugin(ScrollTrigger);
  }

  /**
   * Run GSAP animations outside Angular's NgZone to prevent
   * unnecessary change detection cycles and improve performance.
   */
  runOutsideAngular(animationFn: () => void): void {
    this.ngZone.runOutsideAngular(() => {
      animationFn();
    });
  }

  /**
   * Animate a counter from `start` to `end` on a target element.
   */
  animateCounter(
    element: HTMLElement,
    start: number,
    end: number,
    duration: number = 3,
    prefix: string = '$',
    suffix: string = '',
  ): void {
    this.ngZone.runOutsideAngular(() => {
      const obj = { value: start };
      gsap.to(obj, {
        value: end,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          element.textContent =
            prefix + Math.floor(obj.value).toLocaleString() + suffix;
        },
        scrollTrigger: {
          trigger: element,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    });
  }

  /**
   * Create a pinned horizontal scroll section.
   */
  createHorizontalScroll(
    container: HTMLElement,
    scrollContent: HTMLElement,
  ): ScrollTrigger {
    let trigger!: ScrollTrigger;

    this.ngZone.runOutsideAngular(() => {
      const totalWidth = scrollContent.scrollWidth - container.clientWidth;

      const tween = gsap.to(scrollContent, {
        x: -totalWidth,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          pin: true,
          scrub: 1,
          end: () => `+=${totalWidth}`,
          invalidateOnRefresh: true,
        },
      });

      trigger = tween.scrollTrigger!;
    });

    return trigger;
  }

  /**
   * Pin the hero section and animate:
   *  Text scales up + fades out, then pin releases.
   *  Returns the ScrollTrigger instance for cleanup.
   */
  createHeroPinAnimation(
    heroSection: HTMLElement,
    heroText: HTMLElement,
  ): ScrollTrigger | null {
    let st: ScrollTrigger | null = null;

    this.ngZone.runOutsideAngular(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: '+=80%',
          pin: true,
          scrub: 1.5,
        },
      });

      // Text scales up + fades out
      tl.to(
        heroText,
        {
          scale: 1.4,
          opacity: 0,
          duration: 1,
          ease: 'power2.inOut',
        },
        0,
      );

      st = tl.scrollTrigger ?? null;
    });

    return st;
  }

  /** Refresh all ScrollTriggers (call after view init). */
  refreshScrollTriggers(): void {
    this.ngZone.runOutsideAngular(() => {
      ScrollTrigger.refresh();
    });
  }

  /** Kill all ScrollTriggers (call on destroy). */
  killAllScrollTriggers(): void {
    this.ngZone.runOutsideAngular(() => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    });
  }
}
