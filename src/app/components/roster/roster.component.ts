import {
  Component,
  ChangeDetectionStrategy,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject,
  signal,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AthleteCardComponent } from '../athlete-card/athlete-card.component';
import { AthleteService } from '../../services/athlete.service';
import { AnimationService } from '../../services/animation.service';
import { Player } from '../../models/athlete.model';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-roster',
  standalone: true,
  imports: [CommonModule, AthleteCardComponent],
  templateUrl: './roster.component.html',
  styleUrls: ['./roster.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RosterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('rosterContainer', { static: true }) rosterContainer!: ElementRef<HTMLElement>;
  @ViewChild('rosterTrack', { static: true }) rosterTrack!: ElementRef<HTMLElement>;
  @ViewChild('bgGlow', { static: true }) bgGlow!: ElementRef<HTMLElement>;

  private athleteService = inject(AthleteService);
  private animationService = inject(AnimationService);
  private ngZone = inject(NgZone);
  private ownScrollTriggers: ScrollTrigger[] = [];

  players: Player[] = this.athleteService.getAthletes();
  activePlayerId = signal<number | null>(null);

  ngAfterViewInit(): void {
    requestAnimationFrame(() => this.setupHorizontalScroll());
  }

  private setupHorizontalScroll(): void {
    this.ngZone.runOutsideAngular(() => {
      const container = this.rosterContainer.nativeElement;
      const track = this.rosterTrack.nativeElement;
      const glow = this.bgGlow.nativeElement;

      // Calculate how far to scroll: full track minus what's already visible
      const getScrollDistance = () => track.scrollWidth - container.clientWidth;

      // Main horizontal scroll
      const scrollTween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          pin: true,
          scrub: 1,
          end: () => `+=${getScrollDistance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Detect which card is in the center
            const progress = self.progress;
            const cardCount = this.players.length;
            const activeIndex = Math.round(progress * (cardCount - 1));
            const activePlayer = this.players[activeIndex];

            // If Austin Reaves is in view, enable gold/purple glow
            if (activePlayer?.name === 'Austin Reaves') {
              gsap.to(glow, {
                opacity: 1,
                duration: 0.5,
                overwrite: true,
              });
              this.activePlayerId.set(activePlayer.id);
            } else {
              gsap.to(glow, {
                opacity: 0,
                duration: 0.5,
                overwrite: true,
              });
              this.activePlayerId.set(activePlayer?.id ?? null);
            }
          },
        },
      });

      if (scrollTween.scrollTrigger) {
        this.ownScrollTriggers.push(scrollTween.scrollTrigger);
      }

      // Parallax effect on player images - subtle horizontal shift
      const parallaxImages = track.querySelectorAll('.parallax-image');
      parallaxImages.forEach((img) => {
        const parallax = gsap.to(img, {
          xPercent: 15,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            scrub: 0.5,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
          },
        });
        if (parallax.scrollTrigger) {
          this.ownScrollTriggers.push(parallax.scrollTrigger);
        }
      });
    });
  }

  isCardActive(player: Player): boolean {
    return this.activePlayerId() === player.id;
  }

  ngOnDestroy(): void {
    this.ownScrollTriggers.forEach((st) => st.kill());
    this.ownScrollTriggers = [];
  }
}
