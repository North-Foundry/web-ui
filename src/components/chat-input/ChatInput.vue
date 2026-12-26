<script setup lang="ts">
/**
 * A message composer: one textarea that grows with its text, optional controls before and after
 * it, and a send button that turns into a stop button while a reply is being generated.
 *
 * It is a composition of `InputGroup`, `InputGroupTextarea`, `InputGroupAddon` and
 * `InputGroupButton`, which keep drawing the field and every state. The chat input adds the
 * layout, the sizing, the keyboard rules and the submit and stop events. It never clears its own
 * value: the application does that once it has accepted the message.
 */
import { ArrowUp, Square } from '@lucide/vue'
import { unrefElement, useMediaQuery } from '@vueuse/core'
import { type HTMLAttributes, computed, onMounted, ref, useSlots, useTemplateRef, watch } from 'vue'

import { cn } from '../../lib/utils'
import { Icon } from '../icon'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '../input-group'
import {
  CHAT_INPUT_DEFAULT_MAX_ROWS,
  type ChatInputLayoutMode,
  canSubmitMessage,
  chatInputAddonVariants,
  chatInputClasses,
  chatInputTextareaVariants,
  isSubmitKey,
  resolveRows
} from './ChatInput'
import { useChatInputSize } from './useChatInputSize'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(
  defineProps<{
    placeholder?: string,
    /** The textarea's accessible name. `aria-labelledby` on the component takes precedence. */
    label?: string,
    /** The accessible name of the default send button. */
    submitLabel?: string,
    /** The accessible name of the default stop button. */
    stopLabel?: string,
    /** `auto` follows the text; `expanded` pins the expanded layout, even when empty. */
    layout?: ChatInputLayoutMode,
    /**
     * Starts the automatic layout expanded. It then collapses only once the text has needed
     * several rows and fits on one again; ignored while `layout` is `expanded`.
     */
    defaultExpanded?: boolean,
    /** Rows the textarea shows at least in the expanded layout. The compact layout has one. */
    minRows?: number,
    /** Rows the textarea grows to before it scrolls. */
    maxRows?: number,
    disabled?: boolean,
    readonly?: boolean,
    /**
     * A reply is being generated: submitting is blocked and the send button becomes a stop
     * button. Typing stays possible; add `readonly` or `disabled` to prevent it.
     */
    loading?: boolean,
    /**
     * Whether Enter submits. `auto` turns it on unless the device's main input is touch, where
     * Enter on the on-screen keyboard inserts a new line and the send button submits.
     */
    submitOnEnter?: boolean | 'auto',
    /** Allows submitting with no text, for example when the application holds attachments. */
    allowEmptySubmit?: boolean,
    /** Focuses the textarea when the component mounts. */
    autofocus?: boolean,
    class?: HTMLAttributes['class']
  }>(),
  {
    placeholder: 'Write a message…',
    label: 'Message',
    submitLabel: 'Send message',
    stopLabel: 'Stop generating',
    layout: 'auto',
    defaultExpanded: false,
    minRows: 1,
    maxRows: CHAT_INPUT_DEFAULT_MAX_ROWS,
    submitOnEnter: 'auto'
  }
)

const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  /** The user asked to send the current text. The component does not clear it. */
  submit: [value: string],
  /** The user asked to stop the reply being generated. */
  stop: []
}>()

defineSlots<{
  /** Controls before the text, such as an attachment or tools menu. */
  leading?: (props: { disabled: boolean }) => unknown,
  /** Controls before the send button, such as a model picker or a voice button. */
  trailing?: (props: { disabled: boolean, loading: boolean }) => unknown,
  /** Replaces the default send and stop button. */
  submit?: (props: {
    canSubmit: boolean,
    loading: boolean,
    disabled: boolean,
    submit: () => void,
    stop: () => void
  }) => unknown
}>()

const slots = useSlots()
const groupRef = useTemplateRef<InstanceType<typeof InputGroup>>('group')
const textareaRef = useTemplateRef<InstanceType<typeof InputGroupTextarea>>('textarea')
const leadingRef = useTemplateRef<InstanceType<typeof InputGroupAddon>>('leading')
const trailingRef = useTemplateRef<InstanceType<typeof InputGroupAddon>>('trailing')

const mounted = ref(false)
const touchFirst = useMediaQuery('(hover: none) and (pointer: coarse)')

const hasLeading = computed(() => Boolean(slots.leading))
const rows = computed(() => resolveRows(props.minRows, props.maxRows))
const textarea = computed(() => unrefElement(textareaRef) as HTMLTextAreaElement | undefined)

/**
 * Whether Enter submits; `auto` is decided only after mount, so the server and the first client
 * render agree.
 */
const enterSubmits = computed(() => {
  if (props.submitOnEnter === 'auto') {
    return !(mounted.value && touchFirst.value)
  }
  return props.submitOnEnter
})

const canSubmit = computed(() =>
  canSubmitMessage({
    value: model.value,
    disabled: props.disabled,
    readonly: props.readonly,
    loading: props.loading,
    allowEmptySubmit: props.allowEmptySubmit
  })
)

const { expanded, overflowing, update } = useChatInputSize(
  {
    group: () => unrefElement(groupRef) as HTMLElement | undefined,
    textarea: () => textarea.value,
    addons: () =>
      [unrefElement(leadingRef), unrefElement(trailingRef)].filter(
        (element): element is HTMLElement => element instanceof HTMLElement
      )
  },
  {
    value: () => model.value,
    placeholder: () => props.placeholder,
    pinned: () => props.layout === 'expanded',
    defaultExpanded: props.defaultExpanded,
    rows: () => rows.value
  }
)

const shownLayout = computed(() => (expanded.value ? 'expanded' : 'compact'))

/**
 * Emits `submit` with the current text when it can be sent.
 */
function submit(): void {
  if (canSubmit.value) {
    emit('submit', model.value)
  }
}

/**
 * Emits `stop` while a reply is being generated.
 */
function stop(): void {
  if (props.loading && !props.disabled) {
    emit('stop')
  }
}

/**
 * Turns Enter, or Ctrl or Cmd with Enter, into a submit; every other key keeps its native
 * behaviour. A submitting Enter never inserts a new line, even when the message cannot be sent.
 */
function onKeydown(event: KeyboardEvent): void {
  if (isSubmitKey(event, enterSubmits.value)) {
    event.preventDefault()
    submit()
  }
}

/**
 * Keeps the caret in the textarea when the send or stop button is pressed with a pointer, so the
 * on-screen keyboard stays open and the next message can be typed straight away. Keyboard users
 * still reach the button with Tab.
 */
function keepTextFocus(event: MouseEvent): void {
  if (textarea.value && document.activeElement === textarea.value) {
    event.preventDefault()
  }
}

/**
 * Moves focus to the textarea.
 */
function focus(options?: FocusOptions): void {
  textarea.value?.focus(options)
}

watch(model, () => update(), { flush: 'post' })
watch(
  () => [props.layout, props.placeholder, rows.value.min, rows.value.max],
  () => update(),
  { flush: 'post' }
)

onMounted(() => {
  mounted.value = true
  if (props.autofocus) {
    focus()
  }
})

defineExpose({ focus, textarea })
</script>

<template>
  <InputGroup
    ref="group"
    data-slot="chat-input"
    :data-layout="shownLayout"
    :class="cn(chatInputClasses, props.class)"
  >
    <InputGroupTextarea
      ref="textarea"
      v-model="model"
      :aria-label="label"
      v-bind="$attrs"
      :autosize="false"
      :rows="expanded ? rows.min : 1"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :enterkeyhint="enterSubmits ? 'send' : undefined"
      :class="chatInputTextareaVariants({ layout: shownLayout, leading: hasLeading, overflowing })"
      @keydown="onKeydown"
    />
    <InputGroupAddon
      v-if="hasLeading"
      ref="leading"
      align="inline-start"
      :class="chatInputAddonVariants({ side: 'leading', layout: shownLayout })"
    >
      <slot
        name="leading"
        :disabled="disabled"
      />
    </InputGroupAddon>
    <InputGroupAddon
      ref="trailing"
      align="inline-end"
      :class="chatInputAddonVariants({ side: 'trailing', layout: shownLayout })"
    >
      <slot
        name="trailing"
        :disabled="disabled"
        :loading="loading"
      />
      <slot
        name="submit"
        :can-submit="canSubmit"
        :loading="loading"
        :disabled="disabled"
        :submit="submit"
        :stop="stop"
      >
        <InputGroupButton
          data-slot="chat-input-submit"
          size="icon-sm"
          variant="default"
          :aria-label="loading ? stopLabel : submitLabel"
          :disabled="loading ? disabled : !canSubmit"
          @mousedown="keepTextFocus"
          @click="loading ? stop() : submit()"
        >
          <Icon
            v-if="loading"
            :icon="Square"
            size="sm"
            class="fill-current"
          />
          <Icon
            v-else
            :icon="ArrowUp"
          />
        </InputGroupButton>
      </slot>
    </InputGroupAddon>
  </InputGroup>
</template>
