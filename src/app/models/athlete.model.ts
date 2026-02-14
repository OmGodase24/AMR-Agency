export interface PlayerStats {
  ppg?: number;       // Points Per Game
  rpg?: number;       // Rebounds Per Game
  apg?: number;       // Assists Per Game
  threePt?: number;   // 3-Point %
  contract?: string;  // Contract value
  [key: string]: string | number | undefined;
}

export interface PlayerRatings {
  scoring: number;
  playmaking: number;
  defense: number;
  iq: number;
  rebounding: number;
  potential: number;
}

export interface Player {
  id: number;
  name: string;
  team: string;
  archetype: string;
  tagline: string;
  jerseyNumber: number;
  stats: PlayerStats;
  ratings: PlayerRatings;
  image_url: string;
  accolades?: string[];
  isFeatured?: boolean;
}
