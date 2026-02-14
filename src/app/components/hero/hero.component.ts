import {
  Component,
  ChangeDetectionStrategy,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { AnimationService } from '../../services/animation.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('heroSection', { static: true }) heroSection!: ElementRef<HTMLElement>;
  @ViewChild('heroText', { static: true }) heroText!: ElementRef<HTMLElement>;

  private animationService = inject(AnimationService);
  private scrollTrigger: import('gsap/ScrollTrigger').ScrollTrigger | null = null;

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.scrollTrigger = this.animationService.createHeroPinAnimation(
        this.heroSection.nativeElement,
        this.heroText.nativeElement,
      );
    });
  }

  ngOnDestroy(): void {
    this.scrollTrigger?.kill();
    this.scrollTrigger = null;
  }
}
