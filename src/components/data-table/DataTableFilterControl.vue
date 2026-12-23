<script setup lang="ts">
/**
 * The filter in the heading of its column: an icon that opens the control. It shows while the
 * headings are pointed at or the column is filtered.
 */
import { Funnel } from '@lucide/vue';
import { computed } from 'vue';

import { Button } from '../button';
import { useDataTableFilters } from './composables/useDataTableFilters';
import { dataTableFilterActiveClasses, dataTableFilterIconClasses } from './DataTable';
import DataTableFilter from './DataTableFilter.vue';
import DataTableFilterPanel from './DataTableFilterPanel.vue';

const props = defineProps<{
  /**
   * The `id` of the column, which has a `filter`.
   */
  column: string;
}>();

const { headings, values, locale, translate, presenter, setFilter, keepOptions, describe } =
  useDataTableFilters();

const heading = computed(() => headings.value.find(({ column }) => column.id === props.column));
const value = computed(() => values.value[props.column]);

const summary = computed(() => describe(props.column));

/**
 * The button's name, with what the filter lets through.
 */
const name = computed(() => {
  const own = translate('dataTable.filterColumn', { column: heading.value?.header ?? '' });
  return summary.value ? `${own}: ${summary.value}` : own;
});
</script>

<template>
  <DataTableFilterPanel
    v-if="heading"
    align="center"
    :label="translate('dataTable.filterColumn', { column: heading.header })"
    :clear-label="translate('dataTable.clearFilter', {})"
    :active="value !== undefined"
    @clear="setFilter(props.column, undefined)"
  >
    <template #trigger>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        data-slot="button"
        :data-filtered="value !== undefined || undefined"
        :aria-label="name"
        :class="dataTableFilterIconClasses"
      >
        <Funnel
          aria-hidden="true"
          data-slot="data-table-filter-icon"
          :class="value !== undefined ? dataTableFilterActiveClasses : 'text-muted-foreground'"
        />
      </Button>
    </template>
    <template #default="{ close }">
      <div class="p-3">
        <component
          :is="presenter(props.column)"
          v-if="presenter(props.column)"
          :column="heading.column"
          :header="heading.header"
          :value="value"
          :set-value="(next: unknown) => setFilter(props.column, next)"
        />
        <DataTableFilter
          v-else
          :column="heading.column"
          :value="value"
          :translate="translate"
          :locale="locale"
          @change="setFilter(props.column, $event)"
          @options="keepOptions(props.column, $event)"
          @done="close"
        />
      </div>
    </template>
  </DataTableFilterPanel>
</template>
