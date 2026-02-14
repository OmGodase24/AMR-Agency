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

interface Milestone {
  year: string;
  title: string;
  value: number; // 0–100 vertical scale
  description: string;
}

@Component({
  selector: 'app-reaves-journey',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reaves-journey.component.html',
  styleUrls: ['./reaves-journey.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReavesJourneyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('journeySection', { static: true }) journeySection!: ElementRef<HTMLElement>;
  @ViewChild('graphContainer', { static: true }) graphContainer!: ElementRef<HTMLElement>;
  @ViewChildren('milestoneCard') milestoneCards!: QueryList<ElementRef<HTMLDivElement>>;

  private ngZone = inject(NgZone);
  private platformId = inject(PLATFORM_ID);
  private scrollTriggers: ScrollTrigger[] = [];

  readonly milestones: Milestone[] = [
    { year: '2021', title: 'Undrafted', value: 10, description: 'Passed by 30 teams. Signed Two-Way.' },
    { year: '2022', title: 'The Rotation', value: 40, description: 'Cracked the starting lineup.' },
    { year: '2023', title: 'The Bag', value: 70, description: 'Signed $54M Max Extension.' },
    { year: '2026', title: 'The Third Star', value: 100, description: 'Leading the Lakers with Bron & Luka.' },
  ];

  // ── SVG coordinate system ──
  readonly svgW = 1200;
  readonly svgH = 400;
  readonly padL = 120;
  readonly padR = 180;
  readonly padT = 80;
  readonly padB = 80;

  /** Compute x/y for each milestone inside the viewBox */
  get points(): { x: number; y: number; m: Milestone }[] {
    const w = this.svgW - this.padL - this.padR;
    const h = this.svgH - this.padT - this.padB;
    const n = this.milestones.length;
    return this.milestones.map((m, i) => ({
      x: this.padL + (i / (n - 1)) * w,
      y: this.padT + h - (m.value / 100) * h,
      m,
    }));
  }

  /** Smooth cubic bézier path through all points */
  get pathD(): string {
    const pts = this.points;
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const cur = pts[i];
      const nxt = pts[i + 1];
      const dx = (nxt.x - cur.x) * 0.4;
      d += ` C ${cur.x + dx},${cur.y} ${nxt.x - dx},${nxt.y} ${nxt.x},${nxt.y}`;
    }
    return d;
  }

  /** Faint horizontal grid lines */
  get gridLines(): { y: number }[] {
    const h = this.svgH - this.padT - this.padB;
    return [0, 25, 50, 75, 100].map((p) => ({
      y: this.padT + h - (p / 100) * h,
    }));
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        this.setupSimpleFadeIn();
      });
    });
  }

  /** Simple fade-in for graph and cards when section enters viewport */
  private setupSimpleFadeIn(): void {
    const graphEl = this.graphContainer.nativeElement;

    // Fade in the graph container
    gsap.set(graphEl, { opacity: 0, y: 40 });
    const graphTween = gsap.to(graphEl, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: graphEl,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
    if (graphTween.scrollTrigger) this.scrollTriggers.push(graphTween.scrollTrigger);

    // Staggered fade-in for milestone cards
    const cards = this.milestoneCards.toArray();
    cards.forEach((cardRef, i) => {
      const card = cardRef.nativeElement;
      gsap.set(card, { opacity: 0, y: 20 });
      const cardTween = gsap.to(card, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        delay: 0.3 + i * 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: graphEl,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
      if (cardTween.scrollTrigger) this.scrollTriggers.push(cardTween.scrollTrigger);
    });
  }

  /** CSS left % for milestone card overlay */
  cardLeft(i: number): number {
    const w = this.svgW - this.padL - this.padR;
    return ((this.padL + (i / (this.milestones.length - 1)) * w) / this.svgW) * 100;
  }

  /** CSS top % for milestone card overlay */
  cardTop(i: number): number {
    const h = this.svgH - this.padT - this.padB;
    const y = this.padT + h - (this.milestones[i].value / 100) * h;
    return (y / this.svgH) * 100;
  }

  ngOnDestroy(): void {
    this.scrollTriggers.forEach((st) => st.kill());
    this.scrollTriggers = [];
  }
}
