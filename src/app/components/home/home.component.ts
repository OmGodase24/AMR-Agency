import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { HeroComponent } from '../hero/hero.component';
import { MarqueeComponent } from '../marquee/marquee.component';
import { ReavesJourneyComponent } from '../reaves-journey/reaves-journey.component';
import { RosterComponent } from '../roster/roster.component';
import { VaultComponent } from '../vault/vault.component';
import { AboutSectionComponent } from '../about-section/about-section.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NavbarComponent,
    HeroComponent,
    MarqueeComponent,
    ReavesJourneyComponent,
    RosterComponent,
    VaultComponent,
    AboutSectionComponent,
    FooterComponent,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
