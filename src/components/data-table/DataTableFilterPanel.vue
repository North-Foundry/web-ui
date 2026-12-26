<script setup lang="ts">
/**
 * The panel that a filter button opens, with the button that takes the filters in it away. The
 * trigger slot holds the button, the default one the controls.
 */
import { Button } from '../button'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import {
  dataTableBulkActionClasses,
  dataTableFilterFootClasses,
  dataTableFilterListClasses,
  dataTableFilterPanelClasses
} from './DataTable'

const props = withDefaults(
  defineProps<{
    label: string,
    clearLabel: string,
    /**
     * Which part of the button the panel lines up with.
     */
    align?: 'start' | 'center',
    /**
     * Whether there is anything to clear.
     */
    active: boolean
  }>(),
  { align: 'start' }
)

const emit = defineEmits<{ clear: [] }>()

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverContent
      :align="props.align"
      :collision-padding="8"
      :aria-label="props.label"
      :class="dataTableFilterPanelClasses"
    >
      <div
        data-slot="data-table-filter-list"
        :class="dataTableFilterListClasses"
      >
        <slot :close="() => (open = false)" />
      </div>
      <div :class="dataTableFilterFootClasses">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          :aria-disabled="!props.active || undefined"
          :class="dataTableBulkActionClasses"
          @click="props.active && emit('clear')"
        >
          {{ props.clearLabel }}
        </Button>
      </div>
    </PopoverContent>
  </Popover>
</template>
