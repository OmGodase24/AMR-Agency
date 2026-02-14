import { Injectable } from '@angular/core';
import { Player } from '../models/athlete.model';
import { AMR_ROSTER } from '../data/athletes.data';

@Injectable({
  providedIn: 'root',
})
export class AthleteService {
  private readonly roster: Player[] = AMR_ROSTER;

  getAthletes(): Player[] {
    return this.roster;
  }

  getAthleteById(id: number): Player | undefined {
    return this.roster.find((p) => p.id === id);
  }

  getFeaturedAthlete(): Player | undefined {
    return this.roster.find((p) => p.isFeatured);
  }

  getTotalContractValue(): string {
    return '$200,000,000+';
  }
}
