<script setup lang="ts">
/**
 * A numeric keypad: the digits, and the keys that delete, clear and step. It holds no number, only
 * reports each key in `press`; inside a number field, `NumberFieldNumpad` turns those into edits.
 *
 * The keys are one Tab stop, among which the arrow keys, Home and End move. Pressing one with a
 * pointer leaves the focus where it was, so a text box being filled keeps its caret.
 */
import { Delete, Diff, Minus, Plus } from '@lucide/vue'
import type { HTMLAttributes } from 'vue'
import { computed, nextTick, ref, useTemplateRef } from 'vue'

import { cn } from '../../lib/utils'
import { Button } from '../button'
import {
  type NumpadKey,
  type NumpadLabels,
  type NumpadSize,
  nextNumpadKey,
  numpadClasses,
  numpadLabels,
  numpadRows,
  numpadSizeClasses,
  useNumpadPress
} from './Numpad'

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'],
    /** The legend of the decimal key; without it the pad has none. */
    decimal?: string,
    /** The ten digits as the locale writes them. */
    digits?: string[],
    disabled?: boolean,
    /** Keys that would do nothing now. They stay reachable, so the focus is not lost on them. */
    idleKeys?: NumpadKey[],
    labels?: Partial<NumpadLabels>,
    /** Adds the key that changes the sign. */
    signed?: boolean,
    /** `lg` suits a pad in a dialog of its own. */
    size?: NumpadSize
  }>(),
  {
    digits: () => [...'0123456789'],
    idleKeys: () => [],
    size: 'default'
  }
)

const emit = defineEmits<{ press: [key: NumpadKey] }>()

const grid = useTemplateRef<HTMLElement>('grid')
const current = ref<NumpadKey>('1')

const text = computed(() => ({ ...numpadLabels, ...props.labels }))
const rows = computed(() => numpadRows(Boolean(props.decimal), props.signed))

/** The key Tab reaches: the last one focused, while the pad still has it. */
const tabStop = computed(() =>
  rows.value.some((row) => row.some((cell) => cell.key === current.value)) ? current.value : '1'
)

const { click, hold, release } = useNumpadPress((key) => {
  if (!props.disabled && !props.idleKeys.includes(key)) {
    emit('press', key)
  }
})

/**
 * Returns the name of an action, or nothing for a digit, which its legend names.
 */
function nameOf(key: NumpadKey): string | undefined {
  return key in numpadLabels ? text.value[key as keyof NumpadLabels] : undefined
}

/**
 * Moves the focus to a key, by default the one Tab would reach.
 */
async function focus(key: NumpadKey = tabStop.value): Promise<void> {
  current.value = key
  await nextTick()
  grid.value?.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus()
}

/**
 * Moves among the keys with the arrows, Home and End.
 */
function onKeydown(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return
  }
  const next = nextNumpadKey(rows.value, tabStop.value, event.key)
  if (next) {
    event.preventDefault()
    void focus(next)
  }
}

defineExpose({ focus })
</script>

<template>
  <div
    ref="grid"
    role="group"
    data-slot="numpad"
    dir="ltr"
    :aria-label="text.pad"
    :class="cn(numpadClasses.root, numpadSizeClasses[size].root, props.class)"
    @keydown="onKeydown"
    @mousedown.prevent
  >
    <template
      v-for="row in rows"
      :key="row[0]?.key"
    >
      <Button
        v-for="cell in row"
        :key="cell.key"
        type="button"
        size="icon"
        :variant="nameOf(cell.key) && cell.key !== 'decimal' ? 'secondary' : 'outline'"
        :data-key="cell.key"
        :aria-label="nameOf(cell.key)"
        :aria-disabled="idleKeys.includes(cell.key) || undefined"
        :disabled="disabled"
        :tabindex="cell.key === tabStop ? 0 : -1"
        :style="{ gridColumn: `span ${cell.span}` }"
        :class="cn(numpadClasses.key, numpadSizeClasses[size].key)"
        @focus="current = cell.key"
        @click="click(cell.key)"
        @pointerdown="hold(cell.key, $event)"
        @pointerup="release"
        @pointerleave="release"
        @pointercancel="release"
        @contextmenu.prevent
      >
        <Delete
          v-if="cell.key === 'backspace'"
          :class="numpadSizeClasses[size].icon"
        />
        <Plus
          v-else-if="cell.key === 'increase'"
          :class="numpadSizeClasses[size].icon"
        />
        <Minus
          v-else-if="cell.key === 'decrease'"
          :class="numpadSizeClasses[size].icon"
        />
        <Diff
          v-else-if="cell.key === 'sign'"
          :class="numpadSizeClasses[size].icon"
        />
        <template v-else-if="cell.key === 'clear'">{{ text.clearKey }}</template>
        <template v-else-if="cell.key === 'decimal'">{{ decimal }}</template>
        <template v-else>{{ digits[Number(cell.key)] }}</template>
      </Button>
    </template>
  </div>
</template>
