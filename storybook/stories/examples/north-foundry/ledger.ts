/**
 * The sample books behind the Ledgerline example: accounts, their entries and past balances, and
 * the sums the screen shows. Dates are fixed so the example looks the same every day.
 */

export type Period = 'week' | 'month' | 'year';

export interface Entry {
  id: number;
  account: string;
  title: string;
  date: string;
  category: string;
  amount: number;
  /** Where the bank stands on it; nothing for an entry it settled on its own. */
  status?: 'matched' | 'review';
}

export interface Rule {
  name: string;
  detail: string;
  active: boolean;
}

export interface Account {
  id: string;
  name: string;
  /** What the account held before the entries listed. */
  opening: number;
  /** What was spent this month before the entries listed, and the month's limit. */
  spent: number;
  limit: number;
  /** Past balances, oldest first; the current balance follows them. */
  history: Record<Period, number[]>;
}

export interface BalancePoint {
  label: string;
  value: number;
}

/** The day of a new entry and of the last point of every chart. */
export const TODAY = '23 Dec';

export const CATEGORIES = ['Income', 'Infrastructure', 'Tools', 'Travel', 'Office'] as const;

/** The labels of a chart's points before today's, one for each past balance. */
const PAST_LABELS: Record<Period, string[]> = {
  week: ['17 Dec', '18 Dec', '19 Dec', '20 Dec', '21 Dec', '22 Dec'],
  month: Array.from({ length: 30 }, (_, day) => (day < 8 ? `${23 + day} Nov` : `${day - 7} Dec`)),
  year: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
};

export const accounts: Account[] = [
  {
    id: 'studio',
    name: 'Studio',
    opening: 10248.5,
    spent: 652,
    limit: 1000,
    history: {
      week: [12390, 12355, 12410, 12325, 12340, 12280],
      month: [
        11977, 11912, 11872, 11869, 11900, 11947, 11988, 12013, 12025, 12041, 12077, 12143, 12229,
        12313, 12371, 12386, 12362, 12315, 12272, 12249, 12249, 12261, 12267, 12254, 12224, 12195,
        12189, 12222, 12295, 12390,
      ],
      year: [8120, 7840, 8630, 9410, 9150, 9980, 10720, 10460, 10910, 11740, 11980],
    },
  },
  {
    id: 'savings',
    name: 'Savings',
    opening: 23900,
    spent: 0,
    limit: 500,
    history: {
      week: [23900, 23900, 23900, 23900, 23900, 23900],
      month: [
        23400, 23400, 23400, 23400, 23400, 23400, 23400, 23400, 23650, 23650, 23650, 23650, 23650,
        23650, 23650, 23650, 23650, 23650, 23900, 23900, 23900, 23900, 23900, 23900, 23900, 23900,
        23900, 23900, 23900, 23900,
      ],
      year: [18200, 18900, 19300, 19900, 20300, 20800, 21400, 21900, 22300, 22900, 23400],
    },
  },
];

export const firstEntries: Entry[] = [
  {
    id: 1,
    account: 'studio',
    title: 'Hosting',
    date: '12 Dec',
    category: 'Infrastructure',
    amount: -48,
  },
  {
    id: 2,
    account: 'studio',
    title: 'Client invoice 041',
    date: '10 Dec',
    category: 'Income',
    amount: 2400,
    status: 'matched',
  },
  {
    id: 3,
    account: 'studio',
    title: 'Type licences',
    date: '8 Dec',
    category: 'Tools',
    amount: -120,
    status: 'review',
  },
  {
    id: 4,
    account: 'savings',
    title: 'Monthly transfer',
    date: '22 Dec',
    category: 'Income',
    amount: 250,
    status: 'matched',
  },
];

/** What the bank statement brings in, all still to review. */
export const bankEntries: Omit<Entry, 'id'>[] = [
  {
    account: 'studio',
    title: 'Train to Milan',
    date: '21 Dec',
    category: 'Travel',
    amount: -39.8,
    status: 'review',
  },
  {
    account: 'studio',
    title: 'Paper samples',
    date: '20 Dec',
    category: 'Office',
    amount: -26.4,
    status: 'review',
  },
];

/** What Ledgerline does on its own as entries come in. */
export const firstRules: Rule[] = [
  { name: 'File hosting under Infrastructure', detail: 'Title contains Hosting', active: true },
  { name: 'File licences under Tools', detail: 'Title contains licence', active: true },
  { name: 'File trains under Travel', detail: 'Title contains Train', active: true },
  { name: 'Match client invoices', detail: 'Same amount within five days', active: true },
  { name: 'Set aside a tenth of income', detail: 'Moves it to Savings', active: true },
  { name: 'Ask about large expenses', detail: 'Above €500.00', active: true },
  { name: 'Warn near the budget', detail: 'At 90% of the month', active: true },
  { name: 'Round up small expenses', detail: 'To the next euro', active: false },
];

/**
 * Adds up an account's entries of one sign, or all of them.
 */
function total(entries: Entry[], account: string, keep: (amount: number) => boolean): number {
  return entries
    .filter((entry) => entry.account === account && keep(entry.amount))
    .reduce((sum, entry) => sum + entry.amount, 0);
}

/**
 * What the given accounts hold together once their entries are counted.
 */
export function balanceOf(shown: Account[], entries: Entry[]): number {
  return shown.reduce(
    (sum, account) => sum + account.opening + total(entries, account.id, () => true),
    0,
  );
}

/**
 * The share of the accounts' monthly limits already spent, as a whole percentage up to 100.
 */
export function budgetUsed(shown: Account[], entries: Entry[]): number {
  const limit = shown.reduce((sum, account) => sum + account.limit, 0);
  const spent = shown.reduce(
    (sum, account) => sum + account.spent - total(entries, account.id, (amount) => amount < 0),
    0,
  );
  return Math.min(100, Math.round((spent / limit) * 100));
}

/**
 * The accounts' joint balances over a period, ending with today's.
 */
export function balancePoints(shown: Account[], entries: Entry[], period: Period): BalancePoint[] {
  const past = PAST_LABELS[period].map((label, index) => ({
    label,
    value: shown.reduce((sum, account) => sum + account.history[period][index], 0),
  }));
  return [...past, { label: TODAY, value: balanceOf(shown, entries) }];
}

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const signedEuro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  signDisplay: 'exceptZero',
});
const signedPercent = new Intl.NumberFormat('en-IE', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

/**
 * Writes a balance in euros.
 */
export function formatBalance(value: number): string {
  return euro.format(value);
}

/**
 * Writes an entry's amount in euros, always with its sign and with a true minus.
 */
export function formatAmount(value: number): string {
  return signedEuro.format(value).replace('-', '−');
}

/**
 * Writes how much a balance moved from the first point to the last, as a signed percentage.
 */
export function formatChange(points: BalancePoint[]): string {
  const first = points[0].value;
  return signedPercent
    .format((points[points.length - 1].value - first) / first)
    .replace('-', '−');
}
