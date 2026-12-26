<script setup lang="ts">
/**
 * A numpad for the number field it is placed in. It opens in a popover when the field is clicked or
 * touched, or with Alt+Down from the keyboard, and writes in the field with the field's own range,
 * step and format.
 *
 * The field's limits hold while typing: a digit that would take the number past them, or that the
 * format has no room for, is refused, and its key is dimmed. OK and Enter take the number, but not
 * one that still breaks a rule. The numpad then marks the field as invalid and shows no message of
 * its own: the `error` event hands over the reason, and the `error` slot is a place for it over the
 * keys. Cancel and Escape put the first number back.
 *
 * Opened by a pointer it leaves the focus in the field, so the pad and the keyboard can be mixed;
 * opened from the keyboard it takes the focus and gives it back. A click elsewhere takes the number
 * as the field would, corrected to its rules.
 *
 * With `modal` it opens in a dialog instead, with somewhat larger keys. The field is then out of
 * reach, so the number is repeated over the keys and holds the focus, and closing the dialog
 * without OK puts the first number back.
 */
import { useId } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { computed, onScopeDispose, ref, useTemplateRef, watch } from 'vue'

import { cn } from '../../lib/utils'
import { Button } from '../button'
import { Dialog } from '../dialog'
import { inputClasses } from '../input/Input'
import { Numpad } from '../numpad'
import { Popover } from '../popover'
import { useAnnouncement } from './composables/useAnnouncement'
import { useNumberEdit } from './composables/useNumberEdit'
import { useNumberRules } from './composables/useNumberRules'
import { useNumpadInput } from './composables/useNumpadInput'
import { useNumpadKeys } from './composables/useNumpadKeys'
import { useNumpadPanel } from './composables/useNumpadPanel'
import { atEnd } from './core/text'
import { injectNumberFieldSettings } from './NumberField'
import {
  type NumberFieldNumpadError,
  type NumberFieldNumpadLabels,
  numberFieldNumpadClasses,
  numberFieldNumpadDialogClasses,
  numberFieldNumpadLabels
} from './NumberFieldNumpad'
import NumberFieldNumpadDialog from './NumberFieldNumpadDialog.vue'
import NumberFieldNumpadMessage from './NumberFieldNumpadMessage.vue'
import NumberFieldNumpadPanel from './NumberFieldNumpadPanel.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'],
    labels?: Partial<NumberFieldNumpadLabels>,
    /** Opens in a modal dialog instead of beside the field. */
    modal?: boolean,
    /** What opens the numpad: a press on the field, or only its button and Alt+Down. */
    openOn?: 'press' | 'button',
    /** Whether the first digit takes the place of the number already there. */
    replaceOnType?: boolean,
    /** Lets the popover scroll where the page is too low for it, instead of passing its edge. */
    scrollable?: boolean
  }>(),
  { openOn: 'press', replaceOnType: true }
)

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  /** Tells why OK did not take the number, and with nothing that this no longer holds. */
  error: [error: NumberFieldNumpadError | undefined]
}>()

defineSlots<{
  /** A place in the panel to say why OK did not take the number, there for as long as it holds. */
  error?: (error: NumberFieldNumpadError) => unknown
}>()

const { numpad } = injectNumberFieldSettings()

const id = useId(undefined, 'numpad')
const pad = useTemplateRef<InstanceType<typeof Numpad>>('pad')
const content = useTemplateRef<HTMLElement>('content')
const readout = useTemplateRef<HTMLInputElement>('readout')

const label = computed(() => ({ ...numberFieldNumpadLabels, ...props.labels }))

const { announce, announcement } = useAnnouncement()
const edit = useNumberEdit(() => props.replaceOnType)
const rules = useNumberRules(edit, label)
const { idleKeys, keyFor, press } = useNumpadKeys(edit, rules, label, announce)
const panel = useNumpadPanel({
  announce,
  edit,
  focusKeys,
  labels: label,
  modal: () => props.modal,
  open,
  panel: content,
  readout,
  rules
})
useNumpadInput({
  announce,
  edit,
  focusKeys,
  open,
  opensOnPress: () => props.openOn === 'press',
  panel,
  rules
})

const { fresh, input, notation, text } = edit
const { fractionLimit, isSigned } = rules
const { cancel, confirm, error, fieldName } = panel

const box = computed(
  () => input.value?.closest<HTMLElement>('[data-slot="number-field-content"]') ?? input.value
)

/** Whether an error takes room in the panel, also while it comes and goes. */
const hasErrorRoom = ref(false)

const actionClasses = computed(() =>
  cn(numberFieldNumpadClasses.action, props.modal && numberFieldNumpadDialogClasses.action)
)

numpad.value = {
  id,
  invalid: computed(() => error.value !== undefined),
  open,
  replacesKeyboard: computed(() => props.openOn === 'press' || open.value),
  toggle: panel.toggle
}
onScopeDispose(() => {
  numpad.value = undefined
})

/**
 * Moves the focus to the keys.
 */
function focusKeys(): void {
  void pad.value?.focus()
}

/**
 * Lets the digits and editing keys of the keyboard work while the focus is on the pad. On the
 * number over the keys, Enter takes the number and the arrows lead to the keys.
 */
function onPanelKeydown(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return
  }
  const isOnReadout = event.target === readout.value
  const key = keyFor(event.key)
  if (isOnReadout && event.key === 'Enter') {
    event.preventDefault()
    confirm()
  }
  else if (isOnReadout && event.key.startsWith('Arrow')) {
    event.preventDefault()
    focusKeys()
  }
  else if (key) {
    event.preventDefault()
    void press(key)
  }
}

watch(error, (reason) => emit('error', reason))

/* The number over the keys shows what the next digit does: replaces it, or goes at its end. */
watch(
  [readout, text, fresh],
  () => {
    const element = readout.value
    if (element && fresh.value) {
      element.setSelectionRange(0, element.value.length)
    }
    else if (element) {
      const { start, end } = atEnd(element.value, notation.value)
      element.setSelectionRange(start, end)
    }
  },
  { flush: 'post' }
)
</script>

<template>
  <!-- `aria-live` is spelled out because it keeps a modal numpad from hiding the messages. -->
  <span
    role="status"
    aria-live="polite"
    class="sr-only"
  >{{ announcement }}</span>
  <component
    :is="modal ? Dialog : Popover"
    v-model:open="open"
  >
    <component
      :is="modal ? NumberFieldNumpadDialog : NumberFieldNumpadPanel"
      :id="id"
      v-bind="{
        ...$attrs,
        ...(modal
          ? { closeLabel: label.close, title: fieldName }
          : { 'aria-label': label.pad, reserveLine: Boolean($slots.error) && !hasErrorRoom }),
      }"
      :field="box"
      :class="
        cn(
          !modal && numberFieldNumpadClasses.panel,
          !modal && scrollable && numberFieldNumpadClasses.scrollable,
          props.class,
        )
      "
      data-numpad-panel=""
      @escape-key-down="cancel"
      @interact-outside="panel.onInteractOutside"
      @open-auto-focus="panel.onOpenAutoFocus"
      @close-auto-focus="panel.onCloseAutoFocus"
      @keydown="onPanelKeydown"
    >
      <div
        ref="content"
        class="contents"
        @mousedown.prevent
      >
        <div :class="modal ? 'flex flex-col' : 'contents'">
          <input
            v-if="modal"
            ref="readout"
            readonly
            inputmode="none"
            data-slot="numpad-readout"
            :value="text"
            :aria-label="fieldName"
            :aria-invalid="error ? true : undefined"
            :aria-describedby="error && $slots.error ? `${id}-error` : undefined"
            :class="cn(inputClasses, numberFieldNumpadDialogClasses.readout)"
          >
          <NumberFieldNumpadMessage
            v-if="$slots.error"
            :id="`${id}-error`"
            v-model:has-room="hasErrorRoom"
            :error="error"
            :placement="modal ? 'under' : 'over'"
          >
            <template #default="reason">
              <slot
                name="error"
                v-bind="reason"
              />
            </template>
          </NumberFieldNumpadMessage>
        </div>
        <Numpad
          ref="pad"
          :size="modal ? 'lg' : 'default'"
          :decimal="fractionLimit > 0 ? notation.decimal : undefined"
          :digits="notation.digits"
          :idle-keys="idleKeys"
          :labels="label"
          :signed="isSigned"
          :class="modal && numberFieldNumpadDialogClasses.pad"
          @press="press"
        />
        <div
          data-slot="numpad-actions"
          :class="
            cn(numberFieldNumpadClasses.actions, modal && numberFieldNumpadDialogClasses.actions)
          "
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            data-key="cancel"
            :class="actionClasses"
            @click="cancel"
          >
            {{ label.cancel }}
          </Button>
          <Button
            type="button"
            size="icon"
            data-key="ok"
            :class="actionClasses"
            @click="confirm"
          >
            {{ label.ok }}
          </Button>
        </div>
      </div>
    </component>
  </component>
</template>
