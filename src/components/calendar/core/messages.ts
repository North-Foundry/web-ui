import type { BuiltInCalendarView } from './model';

export const DEFAULT_CALENDAR_LOCALE = 'en-US';

export interface CalendarMessages {
  /** View menu labels by view id; custom views may add their own. */
  views: Record<BuiltInCalendarView, string> & Record<string, string>;
  /** Label of a time grid view with several days; `{count}` is replaced by the number. */
  days: string;
  today: string;
  previous: string;
  next: string;
  view: string;
  /** Shown when the all-day row is collapsed; `{count}` is replaced by the hidden entries. */
  showMore: string;
  showLess: string;
  moreOptions: string;
  actions: string;
  allDay: string;
  time: string;
  more: string;
  close: string;
  empty: string;
  location: string;
  status: string;
  statuses: Record<string, string>;
  categories: string;
  timeZone: string;
  website: string;
  newEvent: string;
  untitled: string;
  edit: string;
  delete: string;
  save: string;
  cancel: string;
  title: string;
  description: string;
  starts: string;
  ends: string;
  invalidRange: string;
  /** Describes the keyboard controls of an editable entry. */
  editHint: string;
  /** Announced after a change; `{title}` and `{when}` are replaced. */
  changed: string;
}

export type CalendarMessageOverrides = Partial<Omit<CalendarMessages, 'views' | 'statuses'>> & {
  views?: Record<string, string>;
  statuses?: CalendarMessages['statuses'];
};

const english: CalendarMessages = {
  views: { month: 'Month', week: 'Week', day: 'Day', agenda: 'Agenda', 'work-week': 'Work week' },
  days: '{count} days',
  today: 'Today',
  previous: 'Previous period',
  next: 'Next period',
  view: 'Calendar view',
  showMore: 'Show {count} more',
  showLess: 'Show less',
  moreOptions: 'More options',
  actions: 'More actions',
  allDay: 'All day',
  time: 'Local time',
  more: 'more',
  close: 'Close',
  empty: 'No events in this period',
  location: 'Location',
  status: 'Status',
  statuses: {
    CONFIRMED: 'Confirmed',
    TENTATIVE: 'Tentative',
    CANCELLED: 'Cancelled',
  },
  categories: 'Categories',
  timeZone: 'Source time zone',
  website: 'Open event link',
  newEvent: 'New event',
  untitled: '(No title)',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  cancel: 'Cancel',
  title: 'Title',
  description: 'Description',
  starts: 'Starts',
  ends: 'Ends',
  invalidRange: 'The end must be after the start.',
  editHint: 'Alt and arrow keys move the event; add Shift to change its end.',
  changed: '{title}: {when}',
};

// Built-in Italian localization of the product copy, selected by an `it` locale.
const italian: CalendarMessages = {
  views: {
    month: 'Mese',
    week: 'Settimana',
    day: 'Giorno',
    agenda: 'Agenda',
    'work-week': 'Settimana lavorativa',
  },
  days: '{count} giorni',
  today: 'Oggi',
  previous: 'Periodo precedente',
  next: 'Periodo successivo',
  view: 'Vista calendario',
  showMore: 'Mostra altri {count}',
  showLess: 'Mostra meno',
  moreOptions: 'Altre opzioni',
  actions: 'Altre azioni',
  allDay: 'Tutto il giorno',
  time: 'Ora locale',
  more: 'altri',
  close: 'Chiudi',
  empty: 'Nessun evento nel periodo',
  location: 'Luogo',
  status: 'Stato',
  statuses: {
    CONFIRMED: 'Confermato',
    TENTATIVE: 'Provvisorio',
    CANCELLED: 'Annullato',
  },
  categories: 'Categorie',
  timeZone: 'Fuso orario della sorgente',
  website: 'Apri il link dell’evento',
  newEvent: 'Nuovo evento',
  untitled: '(Senza titolo)',
  edit: 'Modifica',
  delete: 'Elimina',
  save: 'Salva',
  cancel: 'Annulla',
  title: 'Titolo',
  description: 'Descrizione',
  starts: 'Inizio',
  ends: 'Fine',
  invalidRange: 'La fine deve essere successiva all’inizio.',
  editHint: 'Alt e le frecce spostano l’evento; aggiungi Maiusc per cambiarne la fine.',
  changed: '{title}: {when}',
};

/**
 * Resolves the built-in messages and any custom strings provided by the host app.
 */
export function calendarMessages(
  locale = DEFAULT_CALENDAR_LOCALE,
  overrides?: CalendarMessageOverrides,
): CalendarMessages {
  const defaults = /^it(?:-|$)/i.test(locale) ? italian : english;
  if (!overrides) {
    return defaults;
  }
  return {
    ...defaults,
    ...overrides,
    views: { ...defaults.views, ...overrides.views },
    statuses: { ...defaults.statuses, ...overrides.statuses },
  };
}
