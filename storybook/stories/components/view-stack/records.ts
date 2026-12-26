/** The drawing on a record's cover. */
export type CoverArt = 'harbour' | 'foundry' | 'atlas' | 'static' | 'tower';

export interface VinylRecord {
  id: CoverArt;
  title: string;
  artist: string;
  year: number;
  tracks: string[];
}

/** The records on the shelf of the stories. */
export const records: VinylRecord[] = [
  {
    id: 'harbour',
    title: 'Harbour Lights',
    artist: 'The Low Tide',
    year: 1978,
    tracks: ['Slack Water', 'Lamp Room', 'Foghorn', 'Last Ferry'],
  },
  {
    id: 'foundry',
    title: 'Night Shift',
    artist: 'Iron & Ember',
    year: 1984,
    tracks: ['Clock In', 'Slag', 'Blue Flame', 'Whistle'],
  },
  {
    id: 'atlas',
    title: 'Folded Maps',
    artist: 'Meridian',
    year: 1991,
    tracks: ['Legend', 'Contour', 'Here Be Dragons', 'Compass Rose'],
  },
  {
    id: 'static',
    title: 'Between Stations',
    artist: 'Longwave',
    year: 1996,
    tracks: ['Dial', 'Carrier', 'Shortwave', 'Sign-off'],
  },
];
