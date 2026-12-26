<script setup lang="ts">
/**
 * One button that opens a list of the table's filters, with how many are in use. Each line says
 * what its filter lets through and opens its control, one at a time.
 */
import { ChevronDown, Funnel } from '@lucide/vue'
import { computed, ref, useId } from 'vue'

import { Button } from '../button'
import { useDataTableFilters } from './composables/useDataTableFilters'
import {
  dataTableFilterActiveClasses,
  dataTableFilterChevronClasses,
  dataTableFilterOpenClasses,
  dataTableFilterRowClasses,
  dataTableFilterRowsClasses,
  dataTableSortedByClasses
} from './DataTable'
import DataTableFilter from './DataTableFilter.vue'
import DataTableFilterPanel from './DataTableFilterPanel.vue'

const props = defineProps<{
  /**
   * Draws it plain, next to the sort of a compact table.
   */
  inToolbar?: boolean
}>()

const {
  headings,
  values,
  locale,
  translate,
  presenter,
  setFilter,
  clearFilters,
  keepOptions,
  describe
} = useDataTableFilters()

const panelId = useId()

/**
 * The column whose control is open.
 */
const current = ref<string>()

const used = computed(() => Object.keys(values.value).length)
</script>

<template>
  <DataTableFilterPanel
    v-if="headings.length > 0"
    :label="translate('dataTable.filter', {})"
    :clear-label="translate('dataTable.clearFilters', {})"
    :active="used > 0"
    @update:open="current = undefined"
    @clear="clearFilters"
  >
    <template #trigger>
      <Button
        type="button"
        :variant="props.inToolbar ? 'ghost' : 'outline'"
        size="sm"
        data-slot="button"
      >
        <Funnel
          aria-hidden="true"
          data-slot="data-table-filter-icon"
          :class="used > 0 ? dataTableFilterActiveClasses : undefined"
        />
        {{ translate('dataTable.filter', {}) }}
        <span
          v-if="used > 0"
          :class="dataTableSortedByClasses"
        >{{ used }}</span>
      </Button>
    </template>
    <template #default="{ close }">
      <div :class="dataTableFilterRowsClasses">
        <div
          v-for="{ column, header } in headings"
          :key="column.id"
        >
          <button
            type="button"
            data-slot="data-table-filter-row"
            :aria-expanded="current === column.id"
            :aria-controls="current === column.id ? `${panelId}-${column.id}` : undefined"
            :class="dataTableFilterRowClasses"
            @click="current = current === column.id ? undefined : column.id"
          >
            <span class="shrink-0">{{ header }}</span>
            <span class="flex-1 truncate text-end font-semibold">{{ describe(column.id) }}</span>
            <ChevronDown
              aria-hidden="true"
              :class="[dataTableFilterChevronClasses, current === column.id && 'rotate-180']"
            />
          </button>
          <div
            v-if="current === column.id"
            :id="`${panelId}-${column.id}`"
            :class="dataTableFilterOpenClasses"
          >
            <component
              :is="presenter(column.id)"
              v-if="presenter(column.id)"
              :column="column"
              :header="header"
              :value="values[column.id]"
              :set-value="(next: unknown) => setFilter(column.id, next)"
            />
            <DataTableFilter
              v-else
              :column="column"
              :value="values[column.id]"
              :translate="translate"
              :locale="locale"
              @change="setFilter(column.id, $event)"
              @options="keepOptions(column.id, $event)"
              @done="close"
            />
          </div>
        </div>
      </div>
    </template>
  </DataTableFilterPanel>
</template>
