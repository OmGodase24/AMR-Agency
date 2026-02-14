import {
  Component,
  ChangeDetectionStrategy,
  Input,
  signal,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Player } from '../../models/athlete.model';
import { RadarChartComponent } from '../radar-chart/radar-chart.component';

@Component({
  selector: 'app-athlete-card',
  standalone: true,
  imports: [CommonModule, RadarChartComponent],
  templateUrl: './athlete-card.component.html',
  styleUrls: ['./athlete-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AthleteCardComponent implements AfterViewInit {
  @Input({ required: true }) player!: Player;
  @Input() isActive = false;

  @ViewChild('playerImage') playerImage!: ElementRef<HTMLImageElement>;
  @ViewChild('imageContainer') imageContainer!: ElementRef<HTMLDivElement>;

  private ngZone = inject(NgZone);

  /** Signal to track image load failure */
  imageError = signal(false);

  /** Signal to track card flip state */
  isFlipped = signal(false);

  /** Overall rating = average of 6 attributes, rounded */
  get overallRating(): number {
    const r = this.player.ratings;
    return Math.round(
      (r.scoring + r.playmaking + r.defense + r.iq + r.rebounding + r.potential) / 6,
    );
  }

  /** Element reference for external parallax setup */
  get parallaxImageElement(): HTMLImageElement | null {
    return this.playerImage?.nativeElement ?? null;
  }

  get parallaxContainerElement(): HTMLDivElement | null {
    return this.imageContainer?.nativeElement ?? null;
  }

  ngAfterViewInit(): void {
    // Image element is now available for parallax setup by parent
  }

  /** Toggle card flip */
  toggleFlip(event: Event): void {
    event.stopPropagation();
    this.isFlipped.update((v) => !v);
  }

  /** Handle image load error - show silhouette fallback */
  onImageError(): void {
    this.ngZone.run(() => {
      this.imageError.set(true);
    });
  }

  /** Reset error state if image eventually loads */
  onImageLoad(): void {
    this.ngZone.run(() => {
      this.imageError.set(false);
    });
  }

  get statEntries(): { label: string; value: string }[] {
    const map: Record<string, string> = {
      ppg: 'PPG',
      rpg: 'RPG',
      apg: 'APG',
      threePt: '3PT%',
      contract: 'CONTRACT',
    };
    return Object.entries(this.player.stats)
      .filter(([, v]) => v !== undefined)
      .map(([key, val]) => ({
        label: map[key] ?? key.toUpperCase(),
        value: typeof val === 'number' && key === 'threePt' ? `${val}%` : String(val),
      }));
  }
}
