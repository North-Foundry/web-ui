import type {
  DataTableMessageCode,
  MessageParams,
  PaginationMessageCode,
  Translate,
} from '@north-foundry/web-ui';

/**
 * The words of the stories themselves, beside those of the table: the columns, the caption, the
 * actions on the selected invoices and the errors of the pretend backend.
 */
type InvoiceMessageCode =
  | 'invoices.caption'
  | 'invoices.id'
  | 'invoices.customer'
  | 'invoices.status'
  | 'invoices.due'
  | 'invoices.amount'
  | 'invoices.asleep'
  | 'invoices.markPaid'
  | 'invoices.delete'
  | 'invoices.locked';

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
    'dataTable.selectRow': 'Select {row}',
    'dataTable.selectPage': 'Select every row of the page',
    'dataTable.selected': '{count} selected',
    'dataTable.unselected': 'Nothing selected',
    'dataTable.clearSelection': 'Clear the selection',
    'dataTable.bulkActions': 'Actions on the selected rows',
    'dataTable.bulkError': 'The action failed. The rows are still selected.',
    'dataTable.filterColumn': 'Filter {column}',
    'dataTable.filters': 'Filters',
    'dataTable.search': 'Search',
    'dataTable.clearSearch': 'Clear the search',
    'dataTable.filter': 'Filter',
    'dataTable.filterFrom': 'From',
    'dataTable.filterTo': 'To',
    'dataTable.filterAny': 'Any',
    'dataTable.today': 'Today',
    'dataTable.clearFilter': 'Clear',
    'dataTable.clearFilters': 'Clear filters',
    'dataTable.noMatches': 'No row matches the filters.',
    'dataTable.filtered': '{count} matches',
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
    'invoices.markPaid': 'Mark as paid',
    'invoices.delete': 'Delete',
    'invoices.locked': '{count} invoices are locked by the accountant. Try again later.',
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
    'dataTable.selectRow': 'Seleziona {row}',
    'dataTable.selectPage': 'Seleziona tutte le righe della pagina',
    'dataTable.selected': 'Selezionate: {count}',
    'dataTable.unselected': 'Nessuna selezione',
    'dataTable.clearSelection': 'Annulla la selezione',
    'dataTable.bulkActions': 'Azioni sulle righe selezionate',
    'dataTable.bulkError': 'Azione non riuscita. Le righe sono ancora selezionate.',
    'dataTable.filterColumn': 'Filtra {column}',
    'dataTable.filters': 'Filtri',
    'dataTable.search': 'Cerca',
    'dataTable.clearSearch': 'Svuota la ricerca',
    'dataTable.filter': 'Filtra',
    'dataTable.filterFrom': 'Da',
    'dataTable.filterTo': 'A',
    'dataTable.filterAny': 'Qualsiasi',
    'dataTable.today': 'Oggi',
    'dataTable.clearFilter': 'Annulla',
    'dataTable.clearFilters': 'Annulla i filtri',
    'dataTable.noMatches': 'Nessuna riga corrisponde ai filtri.',
    'dataTable.filtered': 'Corrispondenze: {count}',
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
    'invoices.markPaid': 'Segna come pagate',
    'invoices.delete': 'Elimina',
    'invoices.locked': 'Fatture bloccate dal contabile: {count}. Riprova più tardi.',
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
