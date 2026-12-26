<script setup lang="ts">
/**
 * Moves between pages. The current page is a field: it says where you are, and takes the number of
 * the page to go to. Without `pageCount` nobody knows which pages exist, so it is plain text and
 * only the buttons move. Its words come from `translate`, or from the translator given with
 * `provideUiI18n`.
 */
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed, nextTick, ref, useId, watch } from 'vue'

import { type Translate, useUiI18n } from '../../lib/i18n'
import { Button } from '../button'
import { Input } from '../input'
import {
  paginationClasses,
  paginationCountClasses,
  paginationFieldClasses,
  type PaginationMessageCode,
  type PaginationMessages,
  paginationStepClasses,
  readTypedPage
} from './Pagination'

const props = defineProps<{
  /**
   * How many pages there are; left out when nobody knows.
   */
  pageCount?: number,
  /**
   * Whether a page follows, for when `pageCount` is left out.
   */
  hasNext?: boolean,
  /**
   * The language that numbers are written in; the provided one when left out.
   */
  locale?: string,
  /**
   * Writes the messages from their codes; the provided translator when left out.
   */
  translate?: Translate
}>()

/**
 * The current page, from 1.
 */
const page = defineModel<number>('page', { default: 1 })

defineSlots<{
  /**
   * The content of the button that goes back.
   */
  previous?: () => unknown,
  /**
   * The content of the button that goes on.
   */
  next?: () => unknown
}>()

const countId = useId()
const { translate, locale } = useUiI18n({
  translate: () => props.translate,
  locale: () => props.locale
})

const canGoBack = computed(() => page.value > 1)
const canGoOn = computed(() =>
  props.pageCount === undefined ? props.hasNext : page.value < props.pageCount
)

/**
 * Room for the digits of the last page, and never less than two.
 */
const fieldWidth = computed(() => {
  const digits = Math.max(2, String(props.pageCount ?? '').length)
  return `calc(${digits}ch + 1.5rem)`
})

/**
 * What the field shows: the current page, or what is being typed over it.
 */
const draft = ref(String(page.value))

/**
 * Drops what was typed and shows the current page.
 */
function resetDraft(): void {
  draft.value = String(page.value)
}

watch(page, resetDraft)

/**
 * Writes one of the pagination's messages, checking that it gets the parameters it needs.
 */
function say<TCode extends PaginationMessageCode>(
  code: TCode,
  ...[params]: Record<never, never> extends PaginationMessages[TCode]
    ? []
    : [params: PaginationMessages[TCode]]
): string {
  return translate(code, { ...params })
}

/**
 * Writes a number in the current language.
 */
function formatNumber(value: number): string {
  return new Intl.NumberFormat(locale.value).format(value)
}

/**
 * Moves by one page, unless the button leads nowhere.
 */
function step(by: number, allowed: boolean | undefined): void {
  if (allowed) {
    page.value += by
  }
}

/**
 * Keeps anything but digits out of the field, typed or pasted.
 */
function refuseLetters(event: Event): void {
  const { data } = event as InputEvent
  if (data && /\D/.test(data)) {
    event.preventDefault()
  }
}

/**
 * Selects the current page, so that typing replaces it.
 */
function selectField(event: Event): void {
  (event.target as HTMLInputElement).select()
}

/**
 * Goes to the typed page. A number past the last page goes to the last, and an empty field gets the
 * current page back.
 */
function commit(): void {
  const target = readTypedPage(draft.value, props.pageCount)
  if (target !== undefined && target !== page.value) {
    page.value = target
  }
  resetDraft()
}

/**
 * Goes to the typed page and leaves the number selected, ready for another one.
 */
async function commitAndSelect(event: Event): Promise<void> {
  commit()
  await nextTick()
  selectField(event)
}
</script>

<template>
  <nav
    data-slot="pagination"
    :aria-label="say('pagination.label')"
    :class="paginationClasses"
  >
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="say('pagination.previous')"
      :aria-disabled="!canGoBack || undefined"
      :class="paginationStepClasses"
      @click="step(-1, canGoBack)"
    >
      <slot name="previous"><ChevronLeft aria-hidden="true" /></slot>
    </Button>
    <template v-if="props.pageCount !== undefined">
      <Input
        :model-value="draft"
        inputmode="numeric"
        enterkeyhint="go"
        autocomplete="off"
        :aria-label="say('pagination.page')"
        :aria-describedby="countId"
        :class="paginationFieldClasses"
        :style="{ width: fieldWidth }"
        @update:model-value="draft = String($event)"
        @beforeinput="refuseLetters"
        @focus="selectField"
        @blur="commit"
        @keydown.enter.prevent="commitAndSelect"
        @keydown.esc="resetDraft"
      />
      <span
        :id="countId"
        :class="paginationCountClasses"
      >
        {{ say('pagination.count', { pageCount: formatNumber(props.pageCount) }) }}
      </span>
    </template>
    <span
      v-else
      :class="paginationCountClasses"
    >
      {{ say('pagination.page') }} {{ formatNumber(page) }}
    </span>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="say('pagination.next')"
      :aria-disabled="!canGoOn || undefined"
      :class="paginationStepClasses"
      @click="step(1, canGoOn)"
    >
      <slot name="next"><ChevronRight aria-hidden="true" /></slot>
    </Button>
  </nav>
</template>
