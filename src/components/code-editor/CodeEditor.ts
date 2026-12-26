import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  toggleTabFocusMode
} from '@codemirror/commands'
import { bracketMatching } from '@codemirror/language'
import type { Diagnostic } from '@codemirror/lint'
import { EditorState, type Extension } from '@codemirror/state'
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  type KeyBinding,
  keymap,
  lineNumbers
} from '@codemirror/view'

import { codeEditorHighlighting, codeEditorTheme } from './theme'

/**
 * Where the main cursor is, both counted from 1.
 */
export interface CodeEditorCursor {
  line: number,
  column: number
}

/**
 * Classes the editor adds to the input group that draws its field.
 */
export const codeEditorClasses = `
  flex-col
  items-stretch

  h-auto

  text-foreground

  data-disabled:cursor-not-allowed
`

/**
 * Classes of the element that holds CodeMirror.
 */
export const codeEditorHostClasses = `
  w-full
  min-w-0

  text-control-touch
  md:text-control

  selection:bg-selection
  selection:text-selection-foreground
`

/**
 * Classes of the line under the code. The group's addon has room for buttons; this one is only text.
 */
export const codeEditorStatusClasses = `
  gap-3

  min-h-7
  px-2.5
  py-1

  rounded-b-[inherit]
  border-t
  border-current/15

  bg-muted/50

  text-micro
  font-normal

  group-has-[>input]/input-group:pb-1
  [.border-t]:pt-1
`

/**
 * Tells the theme how far the text has moved sideways, so it can cut what is behind the line numbers.
 */
export function followSideScroll(scroller: Pick<HTMLElement, 'scrollLeft' | 'style'>): void {
  /* Safari reports a negative offset while the text bounces past its start. */
  scroller.style.setProperty('--code-editor-scrolled', `${Math.max(0, scroller.scrollLeft)}px`)
}

/**
 * What every editor does whatever its language: undo, brackets, the current line and the usual keys.
 */
export const baseExtensions: Extension = [
  history(),
  closeBrackets(),
  bracketMatching(),
  highlightActiveLine(),
  codeEditorHighlighting,
  codeEditorTheme,
  EditorView.domEventObservers({ scroll: (_, view) => followSideScroll(view.scrollDOM) }),
  keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap])
]

/**
 * The way out of an editor where Tab indents. CodeMirror's own key on a Mac is Option Shift M, which
 * types a letter there and never reaches it.
 */
const leaveWithTab: KeyBinding = { key: 'Ctrl-m', run: toggleTabFocusMode, preventDefault: true }

/**
 * The extensions behind the layout props.
 */
export function layoutExtensions(options: {
  lineNumbers: boolean,
  lineWrapping: boolean,
  indentWithTab: boolean
}): Extension {
  return [
    options.lineNumbers ? [lineNumbers(), highlightActiveLineGutter()] : [],
    options.lineWrapping ? EditorView.lineWrapping : [],
    options.indentWithTab ? keymap.of([indentWithTab, leaveWithTab]) : []
  ]
}

/**
 * Whether the text can change. A read-only editor still takes focus, a disabled one does not.
 */
export function editabilityExtensions(disabled: boolean, readonly: boolean): Extension {
  return [
    EditorView.editable.of(!disabled),
    EditorState.readOnly.of(disabled || readonly),
    disabled ? EditorView.editorAttributes.of({ class: 'cm-disabled' }) : []
  ]
}

/**
 * Turns Vue attributes into the ones of the editable element, which takes only text. Missing values
 * are left out; `false` stays only where it means something, as in `aria-invalid`.
 */
export function editableAttributes(attributes: Record<string, unknown>): Record<string, string> {
  const result: Record<string, string> = {}

  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || typeof value === 'function') {
      continue
    }
    else if (value === false && !name.startsWith('aria-')) {
      continue
    }

    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- attributes are plain values
    result[name] = String(value)
  }

  return result
}

/**
 * Keeps the problems within the text: they may come late, for a text that has since got shorter.
 */
export function clampDiagnostics(
  diagnostics: readonly Diagnostic[],
  length: number
): Diagnostic[] {
  return diagnostics.map((diagnostic) => {
    const from = Math.min(Math.max(0, diagnostic.from), length)

    return { ...diagnostic, from, to: Math.min(Math.max(from, diagnostic.to), length) }
  })
}

/**
 * The line and column of the main cursor.
 */
export function cursorOf(state: EditorState): CodeEditorCursor {
  const { head } = state.selection.main
  const line = state.doc.lineAt(head)

  return { line: line.number, column: head - line.from + 1 }
}
