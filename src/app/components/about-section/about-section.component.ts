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

interface ContentBlock {
  label: string;
  title: string;
  body: string;
  accent: 'gold' | 'green';
}

interface Leader {
  name: string;
  role: string;
  description: string;
  initial: string;
}

@Component({
  selector: 'app-about-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about-section.component.html',
  styleUrls: ['./about-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutSectionComponent implements AfterViewInit, OnDestroy {
  @ViewChild('aboutSection', { static: true }) aboutSection!: ElementRef<HTMLElement>;
  @ViewChildren('contentBlock') contentBlocks!: QueryList<ElementRef<HTMLElement>>;
  @ViewChild('signatureBlock') signatureBlock!: ElementRef<HTMLElement>;
  @ViewChild('signaturePath1') signaturePath1!: ElementRef<SVGPathElement>;
  @ViewChild('signaturePath2') signaturePath2!: ElementRef<SVGPathElement>;

  private ngZone = inject(NgZone);
  private platformId = inject(PLATFORM_ID);
  private scrollTriggers: ScrollTrigger[] = [];

  readonly blocks: ContentBlock[] = [
    {
      label: 'The Mission',
      title: 'QUALITY > QUANTITY',
      body: "We don't have a roster of 50. We have a family of 5. In an industry of volume, we chose value. Every client gets the full force of our attention, our network, and our fight. No exceptions.",
      accent: 'gold',
    },
    {
      label: 'The Origin',
      title: 'FROM ZERO',
      body: "Founded by Aaron Reilly with no money and no contacts. We built this agency the same way our clients build their careers: The Hard Way. No shortcuts. No silver spoons. Just relentless belief in people the world overlooked.",
      accent: 'green',
    },
  ];

  readonly leaders: Leader[] = [
    {
      name: 'Aaron Reilly',
      role: 'CEO',
      description: 'The fierce advocate. The voice. Aaron built AMR from a phone and a promise into a powerhouse that represents nine-figure contracts.',
      initial: 'AR',
    },
    {
      name: 'Reggie Berry',
      role: 'Partner',
      description: 'The strategist. The dealmaker. Reggie turns potential into profit and turns athletes into brands that outlast their playing days.',
      initial: 'RB',
    },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        this.setupBlockReveals();
        this.setupSignatureAnimation();
      });
    });
  }

  /** Staggered fade-in / slide-up for each content block */
  private setupBlockReveals(): void {
    this.contentBlocks.toArray().forEach((blockRef, index) => {
      const el = blockRef.nativeElement;
      gsap.set(el, { opacity: 0, y: 80 });

      const tween = gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        delay: index * 0.05,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });

      if (tween.scrollTrigger) this.scrollTriggers.push(tween.scrollTrigger);
    });
  }

  /** Draw the signature SVG paths when scrolled into view */
  private setupSignatureAnimation(): void {
    const sig1 = this.signaturePath1?.nativeElement;
    const sig2 = this.signaturePath2?.nativeElement;
    const sigBlock = this.signatureBlock?.nativeElement;
    if (!sig1 || !sig2 || !sigBlock) return;

    [sig1, sig2].forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    });

    gsap.set(sigBlock, { opacity: 0, y: 30 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sigBlock,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });

    tl.to(sigBlock, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
    tl.to(sig1, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '-=0.2');
    tl.to(sig2, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, '-=0.9');

    if (tl.scrollTrigger) this.scrollTriggers.push(tl.scrollTrigger);
  }

  ngOnDestroy(): void {
    this.scrollTriggers.forEach((st) => st.kill());
    this.scrollTriggers = [];
  }
}
