import {
  Component,
  ChangeDetectionStrategy,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
  inject,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerRatings } from '../../models/athlete.model';
import { gsap } from 'gsap';

interface RadarPoint {
  label: string;
  value: number;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
}

@Component({
  selector: 'app-radar-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './radar-chart.component.html',
  styleUrls: ['./radar-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadarChartComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) ratings!: PlayerRatings;
  @Input() animate = true;

  @ViewChild('radarPolygon') radarPolygon!: ElementRef<SVGPolygonElement>;
  @ViewChild('radarSvg') radarSvg!: ElementRef<SVGSVGElement>;

  private ngZone = inject(NgZone);

  readonly cx = 150;
  readonly cy = 150;
  readonly maxRadius = 110;
  readonly labels = ['Scoring', 'Playmaking', 'Defense', 'IQ', 'Rebounding', 'Potential'];
  readonly ratingKeys: (keyof PlayerRatings)[] = [
    'scoring', 'playmaking', 'defense', 'iq', 'rebounding', 'potential',
  ];

  points: RadarPoint[] = [];
  polygonPoints = '';
  gridRings: string[] = [];
  axisLines: { x1: number; y1: number; x2: number; y2: number }[] = [];

  ngAfterViewInit(): void {
    this.buildGrid();
    this.calculatePoints();
    if (this.animate) {
      this.animateIn();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['ratings'] && !changes['ratings'].firstChange) {
      this.calculatePoints();
      if (this.animate) {
        this.animateIn();
      }
    }
  }

  private buildGrid(): void {
    // 5 concentric hexagons at 20%, 40%, 60%, 80%, 100%
    this.gridRings = [0.2, 0.4, 0.6, 0.8, 1.0].map((scale) => {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
        const r = this.maxRadius * scale;
        pts.push(`${this.cx + r * Math.cos(angle)},${this.cy + r * Math.sin(angle)}`);
      }
      return pts.join(' ');
    });

    // 6 axis lines from center to each vertex
    this.axisLines = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      this.axisLines.push({
        x1: this.cx,
        y1: this.cy,
        x2: this.cx + this.maxRadius * Math.cos(angle),
        y2: this.cy + this.maxRadius * Math.sin(angle),
      });
    }
  }

  private calculatePoints(): void {
    this.points = this.ratingKeys.map((key, i) => {
      const value = this.ratings[key];
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const r = (value / 100) * this.maxRadius;
      const labelR = this.maxRadius + 22;
      return {
        label: this.labels[i],
        value,
        x: this.cx + r * Math.cos(angle),
        y: this.cy + r * Math.sin(angle),
        labelX: this.cx + labelR * Math.cos(angle),
        labelY: this.cy + labelR * Math.sin(angle),
      };
    });

    this.polygonPoints = this.points.map((p) => `${p.x},${p.y}`).join(' ');
  }

  private animateIn(): void {
    this.ngZone.runOutsideAngular(() => {
      const polygon = this.radarPolygon?.nativeElement;
      if (!polygon) return;

      // Start from center, expand outward
      const centerPoints = this.ratingKeys
        .map(() => `${this.cx},${this.cy}`)
        .join(' ');

      gsap.fromTo(
        polygon,
        { attr: { points: centerPoints }, opacity: 0 },
        {
          attr: { points: this.polygonPoints },
          opacity: 1,
          duration: 1.2,
          ease: 'elastic.out(1, 0.6)',
          delay: 0.3,
        },
      );

      // Animate value labels
      const svg = this.radarSvg?.nativeElement;
      if (svg) {
        const valueTexts = svg.querySelectorAll('.radar-value');
        gsap.fromTo(
          valueTexts,
          { opacity: 0, scale: 0 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            stagger: 0.08,
            delay: 0.8,
            ease: 'back.out(2)',
          },
        );
      }
    });
  }
}
