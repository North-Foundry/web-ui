<script setup lang="ts">
/**
 * The button of an action on the selected rows: its label, an icon before it, or the icon alone with
 * the label in a tooltip. While the action runs the icon gives way to a spinner. An action's own
 * `component` can wrap it to change its look.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Button, type ButtonVariants } from '../button'
import { Spinner } from '../spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip'
import type { DataTableBulkScope } from './core/bulk'
import { dataTableBulkActionClasses } from './DataTable'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<
    Pick<DataTableBulkScope, 'label' | 'busy' | 'running' | 'run'> &
      Partial<Pick<DataTableBulkScope, 'icon' | 'iconOnly'>> & {
        variant?: ButtonVariants['variant'],
        /**
         * Names the spinner; the label of the action when left out.
         */
        busyLabel?: string,
        class?: HTMLAttributes['class']
      }
  >(),
  { variant: 'ghost' }
)
</script>

<template>
  <Tooltip :disabled="!props.iconOnly">
    <TooltipTrigger as-child>
      <Button
        type="button"
        :variant="props.variant"
        :size="props.iconOnly ? 'icon-sm' : 'sm'"
        data-slot="button"
        :aria-label="props.iconOnly ? props.label : undefined"
        :aria-disabled="props.busy || undefined"
        :class="cn(dataTableBulkActionClasses, props.class)"
        @click="props.run"
      >
        <Spinner
          v-if="props.running"
          :label="props.busyLabel ?? props.label"
        />
        <component
          :is="props.icon"
          v-else-if="props.icon"
          aria-hidden="true"
        />
        <template v-if="!props.iconOnly">{{ props.label }}</template>
      </Button>
    </TooltipTrigger>
    <TooltipContent>{{ props.label }}</TooltipContent>
  </Tooltip>
</template>
