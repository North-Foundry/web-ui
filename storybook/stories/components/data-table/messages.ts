import type {
  DataTableMessageCode,
  MessageParams,
  PaginationMessageCode,
  Translate,
} from '@north-foundry/web-ui';

/**
 * The words of the stories themselves, beside those of the table: the columns, the caption and an
 * error of the pretend backend.
 */
type InvoiceMessageCode =
  | 'invoices.caption'
  | 'invoices.id'
  | 'invoices.customer'
  | 'invoices.status'
  | 'invoices.due'
  | 'invoices.amount'
  | 'invoices.asleep';

/**
 * A sentence for every code. Leaving one out is a type error.
 */
type Catalog = Record<
  DataTableMessageCode | PaginationMessageCode | InvoiceMessageCode,
  string
>;

export type Language = 'en' | 'it';

/**
 * The catalogs, as an application would keep them. The Italian one is not in English on purpose:
 * the Translation story needs a second language to switch to.
 */
const catalogs: Record<Language, Catalog> = {
  en: {
    'dataTable.loading': 'Loading…',
    'dataTable.empty': 'No results.',
    'dataTable.error': 'The data could not be loaded.',
    'dataTable.retry': 'Try again',
    'dataTable.noValue': 'No value',
    'dataTable.sorted': 'Sorted by {columns}',
    'dataTable.sortedAscending': '{column} ascending',
    'dataTable.sortedDescending': '{column} descending',
    'dataTable.unsorted': 'Not sorted',
    'dataTable.positionAscending': 'sorted ascending, position {position}',
    'dataTable.positionDescending': 'sorted descending, position {position}',
    'dataTable.multiSortHint': 'Hold Shift to sort by several columns.',
    'dataTable.pageRange': '{from}–{to} of {total}',
    'dataTable.pageRangeOpen': '{from}–{to}',
    'dataTable.pageSize': 'Rows per page',
    'dataTable.details': 'Details',
    'dataTable.detailsOf': 'Details of {row}',
    'dataTable.sort': 'Sort',
    'pagination.label': 'Pages',
    'pagination.previous': 'Previous page',
    'pagination.next': 'Next page',
    'pagination.page': 'Page',
    'pagination.count': 'of {pageCount}',
    'invoices.caption': 'Invoices, December 2026',
    'invoices.id': 'Invoice',
    'invoices.customer': 'Customer',
    'invoices.status': 'Status',
    'invoices.due': 'Due date',
    'invoices.amount': 'Amount',
    'invoices.asleep': 'The invoice service is asleep. It wakes up in {seconds} seconds.',
  },
  it: {
    'dataTable.loading': 'Caricamento…',
    'dataTable.empty': 'Nessun risultato.',
    'dataTable.error': 'Impossibile caricare i dati.',
    'dataTable.retry': 'Riprova',
    'dataTable.noValue': 'Nessun valore',
    'dataTable.sorted': 'Ordinato per {columns}',
    'dataTable.sortedAscending': '{column} crescente',
    'dataTable.sortedDescending': '{column} decrescente',
    'dataTable.unsorted': 'Nessun ordinamento',
    'dataTable.positionAscending': 'ordine crescente, posizione {position}',
    'dataTable.positionDescending': 'ordine decrescente, posizione {position}',
    'dataTable.multiSortHint': 'Tieni premuto Maiusc per ordinare per più colonne.',
    'dataTable.pageRange': '{from}–{to} di {total}',
    'dataTable.pageRangeOpen': '{from}–{to}',
    'dataTable.pageSize': 'Righe per pagina',
    'dataTable.details': 'Dettagli',
    'dataTable.detailsOf': 'Dettagli di {row}',
    'dataTable.sort': 'Ordina',
    'pagination.label': 'Pagine',
    'pagination.previous': 'Pagina precedente',
    'pagination.next': 'Pagina successiva',
    'pagination.page': 'Pagina',
    'pagination.count': 'di {pageCount}',
    'invoices.caption': 'Fatture, dicembre 2026',
    'invoices.id': 'Fattura',
    'invoices.customer': 'Cliente',
    'invoices.status': 'Stato',
    'invoices.due': 'Scadenza',
    'invoices.amount': 'Importo',
    'invoices.asleep': 'Il servizio fatture dorme. Si sveglia tra {seconds} secondi.',
  },
};

/**
 * Puts the parameters in the places a sentence keeps for them.
 */
function fill(sentence: string, params: MessageParams): string {
  return sentence.replace(/\{(\w+)\}/g, (place, name: string) => String(params[name] ?? place));
}

/**
 * Makes a translator that reads the language at every call, as the `t` of an i18n library does. A
 * code that no catalog knows is shown as it is.
 */
export function createTranslate(language: () => Language): Translate {
  return (code, params) => {
    const catalog: Record<string, string> = catalogs[language()];
    return fill(catalog[code] ?? code, params);
  };
}
