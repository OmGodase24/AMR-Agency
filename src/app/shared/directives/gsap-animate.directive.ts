import {
  Directive,
  ElementRef,
  Input,
  AfterViewInit,
  OnDestroy,
  inject,
  NgZone,
} from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Directive({
  selector: '[appGsapAnimate]',
  standalone: true,
})
export class GsapAnimateDirective implements AfterViewInit, OnDestroy {
  @Input() animationType: 'fade-in' | 'slide-in' | 'slide-up' | 'zoom-in' = 'fade-in';
  @Input() animationDuration = 1;
  @Input() animationDelay = 0;

  private el = inject(ElementRef);
  private ngZone = inject(NgZone);
  private tween: gsap.core.Tween | null = null;

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      const element = this.el.nativeElement;

      const fromVars: gsap.TweenVars = { opacity: 0 };
      const toVars: gsap.TweenVars = {
        opacity: 1,
        duration: this.animationDuration,
        delay: this.animationDelay,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      };

      switch (this.animationType) {
        case 'slide-in':
          fromVars['x'] = -60;
          toVars['x'] = 0;
          break;
        case 'slide-up':
          fromVars['y'] = 40;
          toVars['y'] = 0;
          break;
        case 'zoom-in':
          fromVars['scale'] = 0.8;
          toVars['scale'] = 1;
          break;
      }

      this.tween = gsap.fromTo(element, fromVars, toVars);
    });
  }

  ngOnDestroy(): void {
    this.tween?.scrollTrigger?.kill();
    this.tween?.kill();
  }
}
