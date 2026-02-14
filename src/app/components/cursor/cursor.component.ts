import {
  Component,
  ChangeDetectionStrategy,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject,
  NgZone,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';

/**
 * CursorComponent - Premium magnetic cursor effect
 * 
 * Features:
 * - Small neon-green dot cursor by default
 * - Scales 3x and becomes ring on hover over interactive elements
 * - Uses gsap.quickTo for 60fps performance
 * - Runs entirely outside Angular's Zone to prevent lag
 */
@Component({
  selector: 'app-cursor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cursor.component.html',
  styleUrls: ['./cursor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CursorComponent implements AfterViewInit, OnDestroy {
  @ViewChild('cursorDot', { static: true }) cursorDot!: ElementRef<HTMLDivElement>;
  @ViewChild('cursorRing', { static: true }) cursorRing!: ElementRef<HTMLDivElement>;

  private ngZone = inject(NgZone);
  private platformId = inject(PLATFORM_ID);

  private quickX!: gsap.QuickToFunc;
  private quickY!: gsap.QuickToFunc;
  private quickRingX!: gsap.QuickToFunc;
  private quickRingY!: gsap.QuickToFunc;

  private isHovering = false;
  private magnetTarget: HTMLElement | null = null;
  private rafId: number | null = null;

  // Bound event handlers for proper cleanup
  private boundMouseMove!: (e: MouseEvent) => void;
  private boundMouseEnter!: (e: MouseEvent) => void;
  private boundMouseLeave!: (e: MouseEvent) => void;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Run ALL cursor logic outside Angular's Zone for maximum performance
    this.ngZone.runOutsideAngular(() => {
      this.initCursor();
      this.setupEventListeners();
    });
  }

  private initCursor(): void {
    const dot = this.cursorDot.nativeElement;
    const ring = this.cursorRing.nativeElement;

    // Set initial position off-screen
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });

    // Create quickTo functions for smooth 60fps cursor movement
    // quickTo is more performant than regular gsap.to for frequent updates
    this.quickX = gsap.quickTo(dot, 'x', { duration: 0.2, ease: 'power3.out' });
    this.quickY = gsap.quickTo(dot, 'y', { duration: 0.2, ease: 'power3.out' });
    this.quickRingX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3.out' });
    this.quickRingY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3.out' });
  }

  private setupEventListeners(): void {
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundMouseEnter = this.onElementEnter.bind(this);
    this.boundMouseLeave = this.onElementLeave.bind(this);

    // Global mouse move listener
    document.addEventListener('mousemove', this.boundMouseMove, { passive: true });

    // Set up hover detection for interactive elements in roster section
    // Using MutationObserver to catch dynamically added elements
    this.observeInteractiveElements();
  }

  private observeInteractiveElements(): void {
    // Query all interactive elements in the roster section
    const attachListeners = () => {
      const interactiveElements = document.querySelectorAll<HTMLElement>(
        '#roster .player-card, #roster img, #roster h3, #roster .stat-number, ' +
        '#roster [data-cursor-magnetic], .glass-card, nav a, button'
      );

      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', this.boundMouseEnter);
        el.removeEventListener('mouseleave', this.boundMouseLeave);
        el.addEventListener('mouseenter', this.boundMouseEnter, { passive: true });
        el.addEventListener('mouseleave', this.boundMouseLeave, { passive: true });
      });
    };

    // Initial attachment
    setTimeout(attachListeners, 500);

    // Re-attach after potential DOM changes (e.g., route navigation)
    const observer = new MutationObserver(() => {
      attachListeners();
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  private onMouseMove(e: MouseEvent): void {
    const { clientX, clientY } = e;

    if (this.isHovering && this.magnetTarget) {
      // Magnetic effect: cursor sticks to element center with slight offset
      const rect = this.magnetTarget.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Calculate magnetic pull (stronger near center)
      const deltaX = clientX - centerX;
      const deltaY = clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const maxDistance = Math.max(rect.width, rect.height) * 0.6;
      const pull = Math.max(0, 1 - distance / maxDistance);

      // Interpolate between mouse position and element center
      const magnetX = clientX - deltaX * pull * 0.4;
      const magnetY = clientY - deltaY * pull * 0.4;

      this.quickX(magnetX);
      this.quickY(magnetY);
      this.quickRingX(magnetX);
      this.quickRingY(magnetY);
    } else {
      // Normal cursor following
      this.quickX(clientX);
      this.quickY(clientY);
      this.quickRingX(clientX);
      this.quickRingY(clientY);
    }
  }

  private onElementEnter(e: MouseEvent): void {
    this.isHovering = true;
    this.magnetTarget = e.currentTarget as HTMLElement;

    const dot = this.cursorDot.nativeElement;
    const ring = this.cursorRing.nativeElement;

    // Scale up and transform to ring mode
    gsap.to(dot, {
      scale: 0.3,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.out',
    });

    gsap.to(ring, {
      scale: 1,
      opacity: 1,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  private onElementLeave(): void {
    this.isHovering = false;
    this.magnetTarget = null;

    const dot = this.cursorDot.nativeElement;
    const ring = this.cursorRing.nativeElement;

    // Scale back to dot mode
    gsap.to(dot, {
      scale: 1,
      opacity: 1,
      duration: 0.25,
      ease: 'power2.out',
    });

    gsap.to(ring, {
      scale: 0.5,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Clean up event listeners
    document.removeEventListener('mousemove', this.boundMouseMove);

    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }

    // Kill any ongoing GSAP animations
    gsap.killTweensOf([
      this.cursorDot?.nativeElement,
      this.cursorRing?.nativeElement,
    ]);
  }
}
