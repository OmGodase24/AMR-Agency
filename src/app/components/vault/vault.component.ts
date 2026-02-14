import {
  Component,
  ChangeDetectionStrategy,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  inject,
  NgZone,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface VaultImage {
  src: string;
  alt: string;
  size: 'tall' | 'wide' | 'square'; // Grid span variants
  position?: string; // object-position override for cropping
}

@Component({
  selector: 'app-vault',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vault.component.html',
  styleUrls: ['./vault.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VaultComponent implements AfterViewInit, OnDestroy {
  @ViewChild('vaultSection', { static: true }) vaultSection!: ElementRef<HTMLElement>;
  @ViewChildren('vaultItem') vaultItems!: QueryList<ElementRef<HTMLElement>>;

  private ngZone = inject(NgZone);
  private platformId = inject(PLATFORM_ID);
  private scrollTriggers: ScrollTrigger[] = [];

  /**
   * Vault images — swap these paths with real lifestyle photos.
   * Recommended: 1200px+ width, JPG/WebP, ~200KB each.
   * Size hints control grid placement:
   *   'tall'   → spans 2 rows (portrait shots)
   *   'wide'   → spans 2 columns (landscape shots)
   *   'square' → 1×1 cell
   */
  readonly images: VaultImage[] = [
    { src: 'assets/images/vault/reaves-golf.jpg', alt: 'Austin Reaves golfing', size: 'square', position: 'center top' },
    { src: 'assets/images/vault/laravia-fashion.jpg', alt: 'Jake LaRavia fashion', size: 'square', position: 'center 15%' },
    { src: 'assets/images/vault/sharpe-workout.jpg', alt: "Day'Ron Sharpe workout", size: 'square', position: 'center top' },
    { src: 'assets/images/vault/holmes-court.jpg', alt: 'DaRon Holmes II courtside', size: 'square', position: 'center top' },
    { src: 'assets/images/vault/smith-court.jpg', alt: 'Dru Smith on the court', size: 'square', position: 'center 30%' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => this.setupRevealAnimations());
    });
  }

  private setupRevealAnimations(): void {
    this.vaultItems.toArray().forEach((itemRef, index) => {
      const el = itemRef.nativeElement;

      gsap.set(el, { opacity: 0, y: 60, scale: 0.95 });

      const tween = gsap.to(el, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: 'power3.out',
        delay: index * 0.08,
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });

      if (tween.scrollTrigger) this.scrollTriggers.push(tween.scrollTrigger);
    });
  }

  ngOnDestroy(): void {
    this.scrollTriggers.forEach((st) => st.kill());
    this.scrollTriggers = [];
  }
}
