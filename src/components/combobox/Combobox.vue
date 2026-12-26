<script setup lang="ts" generic="T extends ComboboxOption">
/**
 * A select whose list can be searched. Given `options`, it filters them locally as the user
 * types; given `search`, it asks that function for results instead, debounced and with stale
 * requests aborted. Closed, it looks and behaves like the select's trigger.
 *
 * `v-model` holds the whole selected option, so the trigger can show it even after a remote
 * search has moved on to other results. The `option` and `value` slots replace how an option
 * looks in the list and in the trigger.
 */
import { ChevronDown, LoaderCircle, Search } from '@lucide/vue'
import { unrefElement } from '@vueuse/core'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
  useFilter
} from 'reka-ui'
import { type HTMLAttributes, computed, nextTick, ref, useTemplateRef, watch } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { selectTriggerClasses } from '../select/SelectTrigger'
import {
  type ComboboxAccessor,
  type ComboboxOption,
  type ComboboxSearch,
  comboboxContentClasses,
  comboboxInputClasses,
  comboboxItemClasses,
  comboboxMessageClasses,
  comboboxSearchClasses,
  comboboxValueClasses,
  comboboxViewportClasses,
  defaultOptionKey,
  defaultOptionLabel,
  readOption
} from './Combobox'
import { useComboboxSearch } from './useComboboxSearch'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(
  defineProps<{
    /** The options to search locally. Ignored when `search` is given. */
    options?: readonly T[],
    /** Fetches options for a query; turns the combobox into a remote search. */
    search?: ComboboxSearch<T>,
    /** Replaces the local match test, which looks for the query in the label. */
    filter?: (option: T, query: string) => boolean,
    /** The text of an option; defaults to the primitive itself or `label`, `name`, `value`. */
    optionLabel?: ComboboxAccessor<T, string>,
    /** The identity of an option; defaults to the primitive itself or `value`, `id`. */
    optionKey?: ComboboxAccessor<T, string | number>,
    /** Marks options that are listed but cannot be picked. */
    optionDisabled?: ComboboxAccessor<T, boolean>,
    placeholder?: string,
    searchPlaceholder?: string,
    emptyText?: string,
    /** Shown in remote mode while the query is shorter than `minQueryLength`. */
    promptText?: string,
    /** Shown in remote mode while the first results are on their way. */
    loadingText?: string,
    errorText?: string,
    /** Milliseconds to wait after the last keystroke before a remote search. */
    debounce?: number,
    /** Characters a remote query needs before it is sent; 0 searches on open. */
    minQueryLength?: number,
    size?: 'sm' | 'default',
    disabled?: boolean,
    name?: string,
    required?: boolean,
    class?: HTMLAttributes['class'],
    contentClass?: HTMLAttributes['class']
  }>(),
  {
    placeholder: 'Select an option',
    searchPlaceholder: 'Search…',
    emptyText: 'No results',
    promptText: 'Type to search',
    loadingText: 'Searching…',
    errorText: 'The search failed',
    debounce: 250,
    minQueryLength: 1,
    size: 'default'
  }
)

const model = defineModel<T | null>({ default: null })
const open = defineModel<boolean>('open', { default: false })

defineSlots<{
  /**
   * One option in the list. `selected` is true for the option in `v-model`; `highlighted` for the
   * one the keyboard or the pointer is on, which Enter would pick.
   */
  option?: (props: {
    option: T,
    label: string,
    selected: boolean,
    highlighted: boolean,
    query: string
  }) => unknown,
  /** The selected option inside the trigger. */
  value?: (props: { option: T, label: string }) => unknown,
  /** The trigger's content while nothing is selected. */
  placeholder?: () => unknown,
  /** Shown when the query matches nothing. */
  empty?: (props: { query: string }) => unknown,
  /** Shown in remote mode before the query is long enough. */
  prompt?: (props: { query: string, minQueryLength: number }) => unknown,
  /** Shown in remote mode while a search runs and no earlier results are on screen. */
  loading?: (props: { query: string }) => unknown,
  /** Shown when a remote search fails. */
  error?: (props: { error: unknown, retry: () => void }) => unknown
}>()

const query = ref('')
const highlightedKey = ref<string | number>()
const { contains } = useFilter({ sensitivity: 'base' })

/**
 * The text of `option`.
 */
function labelOf(option: T): string {
  return readOption(option, props.optionLabel, defaultOptionLabel)
}

/**
 * The identity of `option`, used for list keys and to recognise the selected one.
 */
function keyOf(option: T): string | number {
  return readOption(option, props.optionKey, defaultOptionKey)
}

/**
 * Whether `option` is listed but cannot be picked.
 */
function isDisabled(option: T): boolean {
  return readOption(option, props.optionDisabled, () => false) === true
}

/**
 * Compares two options by identity, so a fresh object from a new search still matches the
 * selected one.
 */
function sameOption(a: T | null | undefined, b: T | null | undefined): boolean {
  if (a == null || b == null) {
    return a === b
  }
  return keyOf(a) === keyOf(b)
}

const remote = useComboboxSearch<T>({
  search: () => props.search,
  query,
  open,
  debounce: () => props.debounce,
  minQueryLength: () => props.minQueryLength
})

const isRemote = computed(() => props.search !== undefined)

const visibleOptions = computed<readonly T[]>(() => {
  if (isRemote.value) {
    return remote.results.value
  }

  const options = props.options ?? []
  const term = query.value.trim()
  if (!term) {
    return options
  }
  return options.filter((option) => (props.filter ? props.filter(option, term) : contains(labelOf(option), term)))
})

const showPrompt = computed(
  () => isRemote.value && remote.status.value === 'idle' && query.value.trim().length < props.minQueryLength
)
const showEmpty = computed(
  () => visibleOptions.value.length === 0 && !showPrompt.value && remote.status.value !== 'loading' && remote.status.value !== 'error'
)

const root = useTemplateRef<{ highlightFirstItem?: () => void }>('root')
const trigger = useTemplateRef('trigger')
const scheme = useScheme(() => unrefElement(trigger) as HTMLElement | undefined, open)
useExposedLayer('layer')

watch(visibleOptions, async () => {
  if (!query.value.trim()) {
    return
  }
  await nextTick()
  root.value?.highlightFirstItem?.()
})

watch(open, (isOpen) => {
  if (!isOpen) {
    query.value = ''
  }
})

/**
 * Lets the closed trigger act like a select's: arrow keys open the list, and a printable key
 * opens it with that character already typed into the search.
 */
function onTriggerKeydown(event: KeyboardEvent): void {
  if (open.value || props.disabled) {
    return
  }

  const target = event.currentTarget as HTMLElement
  const printable = event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    target.click()
  }
  else if (printable) {
    event.preventDefault()
    query.value = event.key
    target.click()
  }
}

/**
 * Remembers which option is highlighted, since Reka marks it only with an attribute and the
 * `option` slot needs it as a value.
 */
function onHighlight(payload: { value: unknown } | undefined): void {
  highlightedKey.value = payload ? keyOf(payload.value as T) : undefined
}

/**
 * Keeps the search field showing the query rather than the selected option's text, which the
 * trigger already shows.
 */
function displayQuery(): string {
  return query.value
}

/**
 * The name given to the trigger, bound even when there is none: Reka would call it "Show popup",
 * which hides its label and the chosen option from assistive technology.
 */
function triggerLabel(attrs: Record<string, unknown>): string | undefined {
  return attrs['aria-label'] as string | undefined
}
</script>

<template>
  <ComboboxRoot
    ref="root"
    v-model="model"
    v-model:open="open"
    data-slot="combobox"
    class="contents"
    :by="sameOption"
    :disabled="disabled"
    :name="name"
    :required="required"
    ignore-filter
    :reset-search-term-on-blur="false"
    @highlight="onHighlight"
  >
    <ComboboxAnchor as-child>
      <ComboboxTrigger
        ref="trigger"
        data-slot="combobox-trigger"
        :data-size="size"
        :data-placeholder="model == null ? '' : undefined"
        tabindex="0"
        :aria-label="triggerLabel($attrs)"
        v-bind="$attrs"
        :class="cn(selectTriggerClasses, props.class)"
        @keydown="onTriggerKeydown"
      >
        <span
          data-slot="combobox-value"
          :class="comboboxValueClasses"
        >
          <slot
            v-if="model != null"
            name="value"
            :option="model"
            :label="labelOf(model)"
          >
            {{ labelOf(model) }}
          </slot>
          <slot
            v-else
            name="placeholder"
          >{{ placeholder }}</slot>
        </span>
        <ChevronDown class="size-4 opacity-50" />
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxPortal>
      <div
        ref="layer"
        :class="scheme"
        class="contents"
      >
        <ComboboxContent
          data-slot="combobox-content"
          position="popper"
          :side-offset="4"
          :class="cn(comboboxContentClasses, contentClass)"
        >
          <div
            data-slot="combobox-search"
            :class="comboboxSearchClasses"
          >
            <Search />
            <ComboboxInput
              v-model="query"
              data-slot="combobox-input"
              :display-value="displayQuery"
              :placeholder="searchPlaceholder"
              auto-focus
              :class="comboboxInputClasses"
            />
            <LoaderCircle
              v-if="remote.status.value === 'loading'"
              class="animate-spin"
            />
          </div>

          <ComboboxViewport
            data-slot="combobox-viewport"
            :class="comboboxViewportClasses"
          >
            <!--
              Reka memoises each item's render on its attributes, so `data-highlighted-key` makes
              the item render again, and the `option` slot see the new state, when the highlight
              moves.
            -->
            <ComboboxItem
              v-for="option in visibleOptions"
              :key="keyOf(option)"
              data-slot="combobox-item"
              :value="option"
              :text-value="labelOf(option)"
              :disabled="isDisabled(option)"
              :data-highlighted-key="highlightedKey"
              :class="comboboxItemClasses"
            >
              <slot
                name="option"
                :option="option"
                :label="labelOf(option)"
                :selected="sameOption(option, model)"
                :highlighted="highlightedKey === keyOf(option)"
                :query="query"
              >
                {{ labelOf(option) }}
              </slot>
            </ComboboxItem>

            <div
              v-if="showPrompt"
              data-slot="combobox-prompt"
              :class="comboboxMessageClasses"
            >
              <slot
                name="prompt"
                :query="query"
                :min-query-length="minQueryLength"
              >
                {{ promptText }}
              </slot>
            </div>
            <div
              v-else-if="remote.status.value === 'loading' && visibleOptions.length === 0"
              data-slot="combobox-loading"
              role="status"
              :class="comboboxMessageClasses"
            >
              <slot
                name="loading"
                :query="query"
              >
                {{ loadingText }}
              </slot>
            </div>
            <div
              v-else-if="remote.status.value === 'error'"
              data-slot="combobox-error"
              role="alert"
              :class="comboboxMessageClasses"
            >
              <slot
                name="error"
                :error="remote.error.value"
                :retry="remote.retry"
              >
                {{ errorText }}
              </slot>
            </div>
            <div
              v-else-if="showEmpty"
              data-slot="combobox-empty"
              :class="comboboxMessageClasses"
            >
              <slot
                name="empty"
                :query="query"
              >
                {{ emptyText }}
              </slot>
            </div>
          </ComboboxViewport>
        </ComboboxContent>
      </div>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
