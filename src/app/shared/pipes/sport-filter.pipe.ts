import { Pipe, PipeTransform } from '@angular/core';
import { Player } from '../../models/athlete.model';

@Pipe({
  name: 'sportFilter',
  standalone: true,
})
export class SportFilterPipe implements PipeTransform {
  transform(players: Player[], searchTerm: string): Player[] {
    if (!players || !searchTerm) {
      return players;
    }
    const term = searchTerm.toLowerCase();
    return players.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.team.toLowerCase().includes(term) ||
        p.archetype.toLowerCase().includes(term),
    );
  }
}
