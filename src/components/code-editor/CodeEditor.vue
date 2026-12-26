<script setup lang="ts">
/**
 * A field for code, with line numbers, undo and highlighting in the theme's colours. The language,
 * its completions and anything else CodeMirror can do come in `extensions`.
 *
 * Attributes such as `id`, `aria-invalid` and `aria-describedby` go to the editable element, as on a
 * textarea. A `<label for>` with its `id` names the editor and focuses it.
 */
import { setDiagnostics, type Diagnostic } from '@codemirror/lint'
import { Compartment, type Extension } from '@codemirror/state'
import { EditorView, placeholder as placeholderExtension, tooltips } from '@codemirror/view'
import {
  computed,
  effectScope,
  type HTMLAttributes,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useAttrs,
  useId,
  watch
} from 'vue'

import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { InputGroup, InputGroupAddon } from '../input-group'
import {
  baseExtensions,
  clampDiagnostics,
  type CodeEditorCursor,
  codeEditorClasses,
  codeEditorHostClasses,
  codeEditorStatusClasses,
  cursorOf,
  editabilityExtensions,
  editableAttributes,
  layoutExtensions
} from './CodeEditor'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** The language, its completions, hover help and more. Keep the same array between renders. */
    extensions?: Extension,
    /** The problems to underline, each with its message. */
    diagnostics?: readonly Diagnostic[],
    placeholder?: string,
    disabled?: boolean,
    readonly?: boolean,
    /** The name the text is sent with in a form. */
    name?: string,
    /** How many lines the empty editor has room for. */
    rows?: number,
    /** How many lines it grows to before it scrolls; it never scrolls when left out. */
    maxRows?: number,
    lineNumbers?: boolean,
    /** Breaks long lines instead of scrolling sideways. */
    lineWrapping?: boolean,
    /** Tab indents instead of moving to the next control. */
    indentWithTab?: boolean,
    /** Tells screen readers how to leave an editor where Tab indents. */
    tabHint?: string,
    class?: HTMLAttributes['class']
  }>(),
  {
    extensions: () => [],
    diagnostics: () => [],
    rows: 5,
    lineNumbers: true,
    tabHint: 'Tab indents the text. Press Control M to make it move to the next control.'
  }
)

const model = defineModel<string>({ default: '' })

defineSlots<{
  /**
   * A line under the code, for its state and the position of the cursor.
   */
  status?: (cursor: CodeEditorCursor) => unknown
}>()

const attrs = useAttrs()
const hintId = useId()
const host = ref<HTMLElement>()
const mounted = ref(false)
const focused = ref(false)
const cursor = ref<CodeEditorCursor>({ line: 1, column: 1 })
const labelId = ref<string>()
const view = shallowRef<EditorView>()

/*
 * Forms and dialogs clip what overflows, so tooltips have a layer of their own at the end of the
 * body. A dialog takes a later `data-dismissable-layer` as nested in it, so picking a completion
 * neither closes the dialog nor is blocked by it.
 */
const layer = ref<HTMLElement>()
const scheme = useScheme(host, focused)

/* The editor is created after setup, so what follows the props is stopped through this scope. */
const scope = effectScope()

let label: HTMLLabelElement | null = null

/** The listeners given to the editor, which its frame hears from the editable element inside. */
const listeners = computed(() => {
  return Object.fromEntries(
    Object.entries(attrs).filter(([, value]) => typeof value === 'function' || Array.isArray(value))
  )
})

const contentAttributes = computed(() => {
  const given = Object.fromEntries(
    Object.entries(attrs).filter(([name]) => !(name in listeners.value) && name !== 'style')
  )
  const described = [given['aria-describedby'], props.indentWithTab ? hintId : undefined]

  return editableAttributes({
    'data-slot': 'input-group-control',
    spellcheck: 'false',
    autocapitalize: 'off',
    autocorrect: 'off',
    /* A dialog that keeps the focus inside looks for it, and would skip the editor. */
    tabindex: props.disabled ? undefined : 0,
    'aria-labelledby': given['aria-label'] ? undefined : labelId.value,
    'aria-disabled': props.disabled || undefined,
    ...given,
    'aria-describedby': described.filter(Boolean).join(' ') || undefined
  })
})

const size = computed(() => ({
  '--code-editor-min-height': heightOf(props.rows),
  '--code-editor-max-height': props.maxRows ? heightOf(props.maxRows) : 'none'
}))

/**
 * The height of a number of lines with the space above and below them.
 */
function heightOf(rows: number): string {
  return `calc(${rows} * 1.625em + 1rem)`
}

/**
 * Moves the focus to the text.
 */
function focus(): void {
  view.value?.focus()
}

/**
 * Leaves the label the editor was named by.
 */
function releaseLabel(): void {
  label?.removeEventListener('click', focus)
  label = null
  labelId.value = undefined
}

/**
 * Finds the label of the editor. The browser ties a `<label for>` only to native controls, so its
 * name and its click are carried over by hand.
 */
function findLabel(): void {
  releaseLabel()

  if (typeof attrs.id !== 'string') {
    return
  }

  label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(attrs.id)}"]`)

  if (label) {
    label.id ||= `${attrs.id}-label`
    label.addEventListener('click', focus)
    labelId.value = label.id
  }
}

/**
 * An extension that follows the props it reads. Each has a compartment of its own, so a change to
 * one, such as `aria-invalid` while typing, leaves the others and their state alone.
 */
function following(extension: () => Extension): Extension {
  const compartment = new Compartment()

  watch(extension, (next) => {
    view.value?.dispatch({ effects: compartment.reconfigure(next) })
  })

  return compartment.of(extension())
}

/**
 * Creates the editor in its element, with its tooltips in the layer.
 */
function createView(parent: HTMLElement, tooltipLayer: HTMLElement): EditorView {
  return new EditorView({
    parent,
    doc: model.value,
    extensions: [
      following(() => props.extensions),
      baseExtensions,
      following(() => layoutExtensions(props)),
      following(() => editabilityExtensions(props.disabled, props.readonly)),
      following(() => (props.placeholder ? placeholderExtension(props.placeholder) : [])),
      following(() => EditorView.contentAttributes.of(contentAttributes.value)),
      tooltips({ parent: tooltipLayer }),
      EditorView.updateListener.of((update) => {
        /*
         * A dialog that opens hides from assistive technology everything outside it, this layer
         * included. While its editor has the focus, the completions must be readable.
         */
        if (update.view.hasFocus) {
          tooltipLayer.removeAttribute('aria-hidden')
        }

        if (update.docChanged) {
          model.value = update.state.doc.toString()
        }

        if (update.docChanged || update.selectionSet) {
          cursor.value = cursorOf(update.state)
        }

        if (update.focusChanged) {
          focused.value = update.view.hasFocus
        }
      })
    ]
  })
}

/**
 * Underlines the current problems.
 */
function showDiagnostics(): void {
  if (view.value) {
    const { state } = view.value

    view.value.dispatch(setDiagnostics(state, clampDiagnostics(props.diagnostics, state.doc.length)))
  }
}

onMounted(() => {
  mounted.value = true
  findLabel()
})

/* The editor waits for the layer, which only exists in a browser. */
watch(
  layer,
  (element) => {
    if (element && host.value && !view.value) {
      view.value = scope.run(() => createView(host.value!, element))
      showDiagnostics()
    }
  },
  { flush: 'post' }
)

watch(model, (text) => {
  const doc = view.value?.state.doc

  if (doc && text !== doc.toString()) {
    view.value!.dispatch({ changes: { from: 0, to: doc.length, insert: text } })
  }
})

watch(() => props.diagnostics, showDiagnostics, { flush: 'post' })
watch(() => attrs.id, findLabel, { flush: 'post' })

onBeforeUnmount(() => {
  releaseLabel()
  view.value?.destroy()
  view.value = undefined
})

defineExpose({
  focus,
  /** The CodeMirror view, once mounted, for what the props do not cover. */
  view
})
</script>

<template>
  <InputGroup
    v-bind="listeners"
    :data-disabled="props.disabled ? '' : undefined"
    :class="cn(codeEditorClasses, props.class)"
  >
    <div
      ref="host"
      data-slot="code-editor"
      :class="codeEditorHostClasses"
      :style="size"
    />
    <InputGroupAddon
      v-if="$slots.status"
      align="block-end"
      :class="codeEditorStatusClasses"
    >
      <slot
        name="status"
        v-bind="cursor"
      />
    </InputGroupAddon>
    <!-- Sends the text with a form and tells themes that the field is disabled. -->
    <input
      type="hidden"
      data-slot="input-group-control"
      :name="props.name"
      :value="model"
      :disabled="props.disabled"
    >
    <span
      v-if="props.indentWithTab"
      :id="hintId"
      class="sr-only"
    >{{ props.tabHint }}</span>
    <Teleport
      v-if="mounted"
      to="body"
    >
      <div
        ref="layer"
        data-dismissable-layer
        class="pointer-events-auto relative z-60"
        :class="scheme"
      />
    </Teleport>
  </InputGroup>
</template>
