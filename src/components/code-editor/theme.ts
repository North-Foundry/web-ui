import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

/**
 * The colours of the words, from the theme's `--syntax-*` tokens. Keywords are also heavier, since
 * some themes have a single ink.
 */
export const codeEditorHighlighting = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.tagName], color: 'var(--syntax-keyword)', fontWeight: '500' },
    {
      tag: [tags.propertyName, tags.attributeName, tags.typeName, tags.function(tags.variableName)],
      color: 'var(--syntax-property)',
    },
    { tag: tags.operator, color: 'var(--syntax-operator)' },
    { tag: [tags.string, tags.regexp], color: 'var(--syntax-string)' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: 'var(--syntax-number)' },
    { tag: [tags.punctuation, tags.meta], color: 'var(--muted-foreground)' },
    { tag: tags.comment, color: 'var(--muted-foreground)', fontStyle: 'italic' },
  ]),
);

/**
 * A veil of the field's own ink, which suits any ground a theme gives it.
 */
function ink(share: number): string {
  return `color-mix(in oklab, currentColor ${share}%, transparent)`;
}

/**
 * The tooltips are outside the editor's element, so their rules must not start from it.
 */
const TOOLTIP = '& .cm-tooltip';

/**
 * How the inside of the field and its tooltips look. The frame, the ground, the text colour and the
 * caret are those of the input group around it, so every theme draws the editor as its other fields.
 */
export const codeEditorTheme = EditorView.theme({
  '&': { color: 'inherit', backgroundColor: 'transparent', maxHeight: 'var(--code-editor-max-height)' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-disabled .cm-line *, &.cm-disabled .cm-gutters': { color: 'inherit' },
  '.cm-scroller': { fontFamily: 'var(--font-family-mono)', lineHeight: '1.625' },
  '.cm-content': {
    /* Themes pad the control of a group, which here would part the lines from their numbers. */
    padding: '0.5rem 0 !important',
    minHeight: 'var(--code-editor-min-height)',
    caretColor: 'inherit',
    /*
     * The line numbers stay in place while the text scrolls behind them. A ground of their own would
     * not match fields that are see-through or patterned, so the text is cut where they end.
     */
    clipPath: 'inset(0 0 0 var(--code-editor-scrolled, 0px))',
  },
  '.cm-line': { padding: '0 0.75rem 0 0.625rem' },
  '.cm-gutters': {
    /* CodeMirror writes the height of the lines on the element, short of an editor with few. */
    minHeight: 'var(--code-editor-min-height) !important',
    borderRight: `1px solid ${ink(15)}`,
    backgroundColor: 'transparent',
    color: 'var(--muted-foreground)',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    minWidth: '2.25rem',
    padding: '0 0.625rem 0 0.75rem',
    fontSize: '0.92em',
    fontVariantNumeric: 'tabular-nums',
  },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: ink(4) },
  '&.cm-focused .cm-activeLineGutter': { color: 'var(--foreground)' },
  '&:not(.cm-focused) .cm-activeLine, &:not(.cm-focused) .cm-activeLineGutter': {
    backgroundColor: 'transparent',
    color: 'inherit',
  },
  /* A rule under each line. A shadow draws it without changing the height CodeMirror measures. */
  '.cm-line, .cm-lineNumbers .cm-gutterElement': { boxShadow: `inset 0 -1px 0 ${ink(10)}` },
  '.cm-placeholder': { color: 'var(--muted-foreground)' },
  '&.cm-focused .cm-matchingBracket': { outline: `1px solid ${ink(35)}`, backgroundColor: ink(10) },
  '&.cm-focused .cm-nonmatchingBracket': {
    backgroundColor: 'color-mix(in oklab, var(--destructive) 18%, transparent)',
  },
  '.cm-lintRange-error, .cm-lintRange-warning, .cm-lintRange-info': {
    backgroundImage: 'none',
    textDecorationLine: 'underline',
    textDecorationStyle: 'wavy',
    textUnderlineOffset: '3px',
  },
  '.cm-lintRange-error': { textDecorationColor: 'var(--destructive-ink, var(--destructive))' },
  '.cm-lintRange-warning': { textDecorationColor: 'var(--warning)' },
  '.cm-lintRange-info': { textDecorationColor: 'var(--muted-foreground)' },

  [TOOLTIP]: {
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    backgroundColor: 'var(--popover)',
    color: 'var(--popover-foreground)',
    boxShadow: 'var(--float-shadow)',
    fontFamily: 'var(--font-family-sans)',
    fontSize: 'var(--text-micro)',
  },
  [`${TOOLTIP}.cm-tooltip-autocomplete > ul`]: {
    minWidth: '16rem',
    maxHeight: '16rem',
    padding: '0.25rem',
    fontFamily: 'inherit',
  },
  [`${TOOLTIP}.cm-tooltip-autocomplete > ul > li`]: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: 'calc(var(--radius) / 2)',
    lineHeight: '1.4',
  },
  [`${TOOLTIP}.cm-tooltip-autocomplete > ul > li[aria-selected]`]: {
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-foreground)',
  },
  '.cm-completionLabel': { fontFamily: 'var(--font-family-mono)' },
  '.cm-completionMatchedText': { fontWeight: '600', textDecoration: 'none' },
  '.cm-completionDetail': {
    marginLeft: 'auto',
    color: 'var(--muted-foreground)',
    fontStyle: 'normal',
  },
  /* A theme may fill the picked row with a solid colour, so all its text takes the row's own. */
  '& .cm-tooltip-autocomplete li[aria-selected] > *': { color: 'inherit' },
  [`${TOOLTIP}.cm-completionInfo`]: {
    maxWidth: '18rem',
    padding: '0.375rem 0.5rem',
    color: 'var(--muted-foreground)',
    lineHeight: '1.45',
  },
  [`${TOOLTIP}.cm-tooltip-lint`]: { padding: '0.125rem 0' },
  '.cm-diagnostic': { marginLeft: '0', padding: '0.25rem 0.5rem', borderLeftWidth: '3px' },
  '.cm-diagnostic-error': { borderLeftColor: 'var(--destructive-ink, var(--destructive))' },
  '.cm-diagnostic-warning': { borderLeftColor: 'var(--warning)' },
  '.cm-diagnostic-info': { borderLeftColor: 'var(--muted-foreground)' },
});
