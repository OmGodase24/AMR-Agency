export interface Sport {
  id: number;
  name: string;
  league: string;
  icon?: string;
}

export type SportFilter = 'all' | 'nba' | 'featured';
