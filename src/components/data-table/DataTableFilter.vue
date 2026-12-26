<script setup lang="ts" generic="T">
/**
 * The control of a column's filter: a text, a list of options, or the two ends of a range. What is
 * typed counts after a short pause, or at once with Enter; an option counts at once.
 */
import { type DateValue, parseDate } from '@internationalized/date'
import { onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'

import { type Translate, useUiI18n } from '../../lib/i18n'
import { Checkbox } from '../checkbox'
import { DatePicker } from '../date-picker'
import { Input } from '../input'
import { Label } from '../label'
import { Spinner } from '../spinner'
import {
  type DataTableFilterOption,
  type FilterRange,
  isEmptyFilter,
  readFilter,
  readOption,
  TYPING_PAUSE
} from './core/filter'
import { type DataTableColumn, readHeader } from './core/model'
import { dataTableFilterOptionClasses, dataTableFilterRangeClasses } from './DataTable'

const props = defineProps<{
  column: DataTableColumn<T>,
  value: unknown,
  translate?: Translate,
  /**
   * The language that days are written in.
   */
  locale?: string
}>()

const emit = defineEmits<{
  /**
   * The new value, `undefined` when it is empty.
   */
  change: [value: unknown],
  /**
   * The options are known, fetched or not.
   */
  options: [options: readonly DataTableFilterOption[]],
  /**
   * Enter was pressed: there is nothing more to type.
   */
  done: []
}>()

const fieldId = useId()
const { translate } = useUiI18n({ translate: () => props.translate, locale: () => undefined })
const filter = readFilter(props.column)

/**
 * What the control shows, ahead of the table while someone types.
 */
const draft = shallowRef(props.value)
let timer: ReturnType<typeof setTimeout> | undefined

/**
 * Filters by what the control shows, if the table does not already.
 */
function commit(): void {
  if (timer !== undefined) {
    clearTimeout(timer)
    timer = undefined
    emit('change', isEmptyFilter(draft.value) ? undefined : draft.value)
  }
}

/**
 * Shows a value and filters by it after a pause.
 */
function change(value: unknown, pause = TYPING_PAUSE): void {
  draft.value = value
  clearTimeout(timer)
  timer = setTimeout(commit, pause)
  if (pause === 0) {
    commit()
  }
}

/**
 * Filters at once by what was typed.
 */
function finish(): void {
  commit()
  emit('done')
}

/**
 * One end of the range, as its field shows it.
 */
function readEnd(end: 'from' | 'to'): string | number {
  return (draft.value as FilterRange | undefined)?.[end] ?? ''
}

/**
 * One end of a range of days, for the calendar.
 */
function readDate(end: 'from' | 'to'): DateValue | undefined {
  const day = readEnd(end)
  return day ? parseDate(String(day)) : undefined
}

/**
 * Changes one end of the range. An empty field leaves it open. A day is picked and not typed, so it
 * counts at once.
 */
function changeEnd(end: 'from' | 'to', typed: string | number): void {
  const isNumber = filter?.type === 'number'
  const value = typed === '' ? null : isNumber ? Number(typed) : typed
  change(
    { ...(draft.value as FilterRange | undefined), [end]: value },
    isNumber ? TYPING_PAUSE : 0
  )
}

const options = shallowRef<readonly { value: string | number | boolean, label: string }[]>([])
const status = ref<'loading' | 'ready' | 'error'>('ready')

/**
 * Whether an option is chosen.
 */
function isChosen(value: unknown): boolean {
  return Array.isArray(draft.value) && draft.value.includes(value)
}

/**
 * Chooses an option or leaves it, keeping the chosen ones in the order they are listed.
 */
function toggleOption(value: unknown): void {
  const chosen = options.value
    .map((option) => option.value)
    .filter((other) => (other === value ? !isChosen(other) : isChosen(other)))
  change(chosen, 0)
}

/**
 * Lists the options with their words, asking for them when they come from a function.
 */
async function loadOptions(): Promise<void> {
  const source = filter?.options ?? []
  try {
    let found: readonly DataTableFilterOption[]
    if (typeof source === 'function') {
      status.value = 'loading'
      found = await source()
    }
    else {
      found = source
    }
    options.value = found.map(readOption)
    emit('options', found)
    status.value = 'ready'
  }
  catch {
    status.value = 'error'
  }
}

onMounted(loadOptions)

/**
 * Follows a value set from outside, such as when the filter is cleared.
 */
watch(
  () => props.value,
  (value) => {
    clearTimeout(timer)
    timer = undefined
    draft.value = value
  }
)

onBeforeUnmount(commit)
</script>

<template>
  <Input
    v-if="filter?.type === 'text'"
    type="text"
    autocomplete="off"
    :aria-label="translate('dataTable.filterColumn', { column: readHeader(props.column) })"
    :model-value="String(draft ?? '')"
    @update:model-value="change($event)"
    @keydown.enter.prevent="finish"
  />
  <div
    v-else-if="filter?.type === 'number' || filter?.type === 'date'"
    role="group"
    :aria-label="translate('dataTable.filterColumn', { column: readHeader(props.column) })"
    :class="dataTableFilterRangeClasses"
  >
    <template
      v-for="end in ['from', 'to'] as const"
      :key="end"
    >
      <Label
        :id="`${fieldId}-${end}-label`"
        :for="`${fieldId}-${end}`"
      >
        {{ translate(end === 'from' ? 'dataTable.filterFrom' : 'dataTable.filterTo', {}) }}
      </Label>
      <DatePicker
        v-if="filter.type === 'date'"
        :id="`${fieldId}-${end}`"
        class="w-full min-w-0"
        :aria-labelledby="`${fieldId}-${end}-label ${fieldId}-${end}`"
        :locale="props.locale"
        :model-value="readDate(end)"
        :min-value="end === 'to' ? readDate('from') : undefined"
        :max-value="end === 'from' ? readDate('to') : undefined"
        :placeholder="translate('dataTable.filterAny', {})"
        :today-label="translate('dataTable.today', {})"
        @update:model-value="changeEnd(end, $event?.toString() ?? '')"
      />
      <Input
        v-else
        :id="`${fieldId}-${end}`"
        type="number"
        step="any"
        :placeholder="translate('dataTable.filterAny', {})"
        :model-value="readEnd(end)"
        @update:model-value="changeEnd(end, $event)"
        @keydown.enter.prevent="finish"
      />
    </template>
  </div>
  <div
    v-else-if="filter?.type === 'options'"
    role="group"
    :aria-label="translate('dataTable.filterColumn', { column: readHeader(props.column) })"
  >
    <Spinner
      v-if="status === 'loading'"
      :label="translate('dataTable.loading', {})"
    />
    <p
      v-else-if="status === 'error'"
      role="alert"
    >
      {{ translate('dataTable.error', {}) }}
    </p>
    <template v-else>
      <label
        v-for="option in options"
        :key="String(option.value)"
        :class="dataTableFilterOptionClasses"
      >
        <Checkbox
          :model-value="isChosen(option.value)"
          @update:model-value="toggleOption(option.value)"
        />
        {{ option.label }}
      </label>
    </template>
  </div>
</template>
