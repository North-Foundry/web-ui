import { type ComputedRef, inject, type InjectionKey, provide, type Ref, shallowReactive } from 'vue'

import type { Translate } from '../../../lib/i18n'
import { type DataTableFilterOption, describeFilter, type FilterState } from '../core/filter'
import type { DataTableColumn, DataTableFilterScope } from '../core/model'

/**
 * What the filters and the search know about the table they filter.
 */
export interface DataTableFilterContext {
  /**
   * The columns that can be filtered, with their names.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the filters do not know the type of the items
  headings: ComputedRef<readonly { column: DataTableColumn<any>, header: string }[]>,
  /**
   * The filters that do something.
   */
  values: ComputedRef<FilterState>,
  search: Readonly<Ref<string>>,
  compact: ComputedRef<boolean>,
  locale: ComputedRef<string>,
  translate: Translate,
  /**
   * The slot that draws the control of a column's filter, if the table has one.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the filters do not know the type of the items
  presenter: (column: string) => ((scope: DataTableFilterScope<any>) => unknown) | undefined,
  setFilter: (column: string, value: unknown) => void,
  setSearch: (text: string) => void,
  clearFilters: () => void
}

/**
 * The same, with what the filters share among them.
 */
interface SharedFilterContext extends DataTableFilterContext {
  /**
   * Keeps the options that a filter fetched, to name the chosen ones wherever they are shown.
   */
  keepOptions: (column: string, options: readonly DataTableFilterOption[]) => void,
  /**
   * What a column's filter lets through, in a few words; empty when it does nothing.
   */
  describe: (column: string) => string
}

const filtersKey: InjectionKey<SharedFilterContext> = Symbol('data-table-filters')

/**
 * Gives a table's filters to its buttons and its search.
 */
export function provideDataTableFilters(context: DataTableFilterContext): void {
  const fetched = shallowReactive(new Map<string, readonly DataTableFilterOption[]>())

  /**
   * Keeps the options of a column's filter.
   */
  function keepOptions(column: string, options: readonly DataTableFilterOption[]): void {
    fetched.set(column, options)
  }

  /**
   * Writes the value of a column's filter.
   */
  function describe(id: string): string {
    const heading = context.headings.value.find(({ column }) => column.id === id)
    const value = context.values.value[id]
    return heading && value !== undefined
      ? describeFilter(heading.column, value, context.locale.value, fetched.get(id))
      : ''
  }

  provide(filtersKey, { ...context, keepOptions, describe })
}

/**
 * The filters of the table around.
 */
export function useDataTableFilters(): SharedFilterContext {
  const context = inject(filtersKey)
  if (!context) {
    throw new Error('The filters work only inside a DataTable.')
  }
  return context
}
