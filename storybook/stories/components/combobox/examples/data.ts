/**
 * A country option with the fields shown by the custom-template example.
 */
export interface Country {
  code: string;
  name: string;
  flag: string;
  region: string;
  dial: string;
}

/**
 * A person returned by the fake remote directory.
 */
export interface Person {
  id: number;
  name: string;
  email: string;
  team: string;
}

export const materials = ['Graphite', 'Steel', 'Cobalt', 'Paper', 'Copper', 'Brass', 'Titanium', 'Walnut'];

export const countries: Country[] = [
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', region: 'South America', dial: '+54' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Oceania', dial: '+61' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', region: 'Europe', dial: '+43' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', region: 'Europe', dial: '+32' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'South America', dial: '+55' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America', dial: '+1' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', region: 'South America', dial: '+56' },
  { code: 'CN', name: 'China', flag: '🇨🇳', region: 'Asia', dial: '+86' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', region: 'Europe', dial: '+45' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'Africa', dial: '+20' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', region: 'Europe', dial: '+358' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe', dial: '+33' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe', dial: '+49' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', region: 'Europe', dial: '+30' },
  { code: 'IS', name: 'Iceland', flag: '🇮🇸', region: 'Europe', dial: '+354' },
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'Asia', dial: '+91' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', region: 'Europe', dial: '+353' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe', dial: '+39' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', region: 'Asia', dial: '+81' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Africa', dial: '+254' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'North America', dial: '+52' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe', dial: '+31' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', region: 'Oceania', dial: '+64' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', region: 'Europe', dial: '+47' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe', dial: '+351' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', region: 'Asia', dial: '+82' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe', dial: '+34' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe', dial: '+46' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', region: 'Europe', dial: '+41' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe', dial: '+44' },
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America', dial: '+1' },
];

const firstNames = ['Ada', 'Bruno', 'Chiara', 'Dmitri', 'Elena', 'Farah', 'Giulio', 'Hana', 'Ivo', 'Jonas'];
const lastNames = ['Rossi', 'Lindqvist', 'Okafor', 'Moreau', 'Tanaka', 'Novak'];
const teams = ['Design', 'Platform', 'Research', 'Operations'];

/**
 * The directory the fake API searches: every first name paired with every last name.
 */
const people: Person[] = firstNames.flatMap((first, i) =>
  lastNames.map((last, j) => ({
    id: i * lastNames.length + j + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}@northfoundry.test`.toLowerCase(),
    team: teams[(i + j) % teams.length]!,
  })),
);

/**
 * The initials shown in a person's avatar.
 */
export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('');
}

/**
 * Builds a fake people search that answers after `latency` milliseconds, fails with probability
 * `failureRate`, honours the abort signal and records every request in `log`.
 */
export function createPeopleSearch(
  settings: () => { latency: number; failureRate: number },
  log: { sent: number; aborted: number; last: string },
) {
  return (query: string, { signal }: { signal: AbortSignal }) =>
    new Promise<Person[]>((resolve, reject) => {
      log.sent++;
      log.last = query;
      const { latency, failureRate } = settings();
      const timer = setTimeout(() => {
        if (Math.random() < failureRate) {
          reject(new Error('The directory is unavailable'));
          return;
        }
        const term = query.toLowerCase();
        resolve(people.filter((person) => `${person.name} ${person.email} ${person.team}`.toLowerCase().includes(term)));
      }, latency);
      signal.addEventListener('abort', () => {
        log.aborted++;
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
}
