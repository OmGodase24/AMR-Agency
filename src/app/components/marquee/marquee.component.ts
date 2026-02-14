import {
  Component,
  ChangeDetectionStrategy,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';

@Component({
  selector: 'app-marquee',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './marquee.component.html',
  styleUrls: ['./marquee.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarqueeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('marqueeTrack', { static: true }) marqueeTrack!: ElementRef<HTMLDivElement>;

  private ngZone = inject(NgZone);
  private tween: gsap.core.Tween | null = null;

  readonly phrases = [
    'QUALITY > QUANTITY',
    'LOS ANGELES',
    'NEW YORK',
    'EST. 2026',
  ];

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => this.initMarquee());
    });
  }

  private initMarquee(): void {
    const track = this.marqueeTrack.nativeElement;

    // Track has two identical copies of content side-by-side.
    // Shifting xPercent: -50 moves exactly one copy width left,
    // so repeat: -1 resets seamlessly with zero jump.
    this.tween = gsap.to(track, {
      xPercent: -50,
      duration: 20,
      ease: 'none',
      repeat: -1,
    });
  }

  ngOnDestroy(): void {
    this.tween?.kill();
    this.tween = null;
  }
}
