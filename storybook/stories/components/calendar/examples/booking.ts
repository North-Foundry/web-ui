/** The payload the custom editor example stores in each entry's `data`. */
export interface Booking {
  room: 'North room' | 'Workshop' | 'Library';
  guests: number;
}

export const ROOMS: readonly Booking['room'][] = ['North room', 'Workshop', 'Library'];

export const ROOM_COLORS: Record<Booking['room'], string> = {
  'North room': 'var(--signal)',
  Workshop: 'var(--destructive)',
  Library: 'var(--annotation)',
};
